import { NOSTR_CHALLENGE_TTL_MS } from '@/lib/auth/config'
import { generateChallenge } from '@/lib/auth/nostr'
import { getReadyStore } from '@/lib/db/index'
import { requireAuthEnabled, storeErrorResponse } from '@/lib/auth/api-helpers'

export async function POST() {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  try {
    const challenge = generateChallenge()
    const expiresAt = new Date(Date.now() + NOSTR_CHALLENGE_TTL_MS)
    const store = await getReadyStore()
    await store.saveNostrChallenge(challenge, expiresAt)

    return Response.json({ challenge, expiresAt: expiresAt.toISOString() })
  } catch (err) {
    const response = storeErrorResponse(err)
    if (response) return response
    throw err
  }
}

export const dynamic = 'force-dynamic'
