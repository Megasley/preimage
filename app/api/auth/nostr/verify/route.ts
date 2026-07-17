import { cookies } from 'next/headers'
import { verifyNostrAuthEvent, type NostrAuthEvent } from '@/lib/auth/nostr'
import {
  createSessionToken,
  getSessionUser,
  sessionCookieOptions,
} from '@/lib/auth/session'
import {
  findOrCreateUserByNostr,
  linkAuthMethod,
  toApiUser,
  toSessionUser,
} from '@/lib/auth/users'
import { getReadyStore } from '@/lib/db/index'
import { badRequest, requireAuthEnabled } from '@/lib/auth/api-helpers'

export async function POST(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  let body: { event?: NostrAuthEvent }
  try {
    body = await request.json()
  } catch {
    return badRequest('Invalid JSON body.')
  }

  const event = body.event
  if (!event) return badRequest('Missing event.')

  const store = await getReadyStore()
  const challengeValid = await store.consumeNostrChallenge(event.content)
  if (!challengeValid) return badRequest('Challenge expired or invalid.')

  const verified = verifyNostrAuthEvent(event, event.content)
  if (!verified.ok) return badRequest(verified.reason)

  const pubkey = verified.pubkey
  const existingSession = await getSessionUser()
  let user

  if (existingSession) {
    user = await linkAuthMethod(existingSession, { nostrPubkey: pubkey })
  } else {
    user = await findOrCreateUserByNostr(pubkey)
  }

  const token = await createSessionToken(toSessionUser(user))
  cookies().set(sessionCookieOptions(token))

  return Response.json({
    ok: true,
    user: toApiUser(user),
  })
}

export const dynamic = 'force-dynamic'
