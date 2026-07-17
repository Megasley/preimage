import { cookies } from 'next/headers'
import {
  createSessionToken,
  getSessionUser,
  sessionCookieOptions,
} from '@/lib/auth/session'
import { hashToken } from '@/lib/auth/tokens'
import { linkAuthMethod, toApiUser, toSessionUser } from '@/lib/auth/users'
import { getReadyStore } from '@/lib/db/index'
import { badRequest, requireAuthEnabled } from '@/lib/auth/api-helpers'

export async function POST(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  let body: { token?: string }
  try {
    body = await request.json()
  } catch {
    return badRequest('Invalid JSON body.')
  }

  const token = typeof body.token === 'string' ? body.token.trim() : ''
  if (!token) return badRequest('Missing token.')

  const store = await getReadyStore()
  const consumed = await store.consumeEmailToken(hashToken(token))
  if (!consumed) return badRequest('Link expired or invalid.')

  let user = await store.findUserById(consumed.userId)
  if (!user) return badRequest('User not found.')

  if (consumed.pendingEmail) {
    user = await store.linkUserEmail(user.id, consumed.pendingEmail)
  }

  const existingSession = await getSessionUser()
  let sessionUser = user

  if (existingSession && existingSession.id !== user.id) {
    if (user.email) {
      sessionUser = await linkAuthMethod(existingSession, { email: user.email })
    }
  } else if (!existingSession && !user.email && consumed.pendingEmail) {
    sessionUser = user
  }

  const jwt = await createSessionToken(toSessionUser(sessionUser))
  cookies().set(sessionCookieOptions(jwt))

  return Response.json({
    ok: true,
    user: toApiUser(sessionUser),
  })
}

export const dynamic = 'force-dynamic'
