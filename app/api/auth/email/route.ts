import { getSessionUser } from '@/lib/auth/session'
import { isValidEmail, normalizeEmail } from '@/lib/auth/tokens'
import { findOrCreateUserByEmail, resolveSessionUserRecord, toApiUser } from '@/lib/auth/users'
import { getReadyStore } from '@/lib/db/index'
import { badRequest, requireAuthEnabled } from '@/lib/auth/api-helpers'
import { EMAIL_TOKEN_TTL_MS } from '@/lib/auth/config'
import { sendMagicLinkEmail } from '@/lib/auth/email-delivery'
import { generateToken, hashToken } from '@/lib/auth/tokens'

export async function POST(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  let body: { email?: string }
  try {
    body = await request.json()
  } catch {
    return badRequest('Invalid JSON body.')
  }

  const email = typeof body.email === 'string' ? normalizeEmail(body.email) : ''
  if (!isValidEmail(email)) return badRequest('Enter a valid email address.')

  const store = await getReadyStore()
  const session = await getSessionUser()
  let userId: string
  let pendingEmail: string | null = null

  if (session) {
    const current = await resolveSessionUserRecord(session)
    if (!current) return badRequest('Session invalid.')
    const owner = await store.findUserByEmail(email)
    if (owner && owner.id !== current.id) {
      return badRequest('That email is already linked to another account.')
    }
    userId = current.id
    if (!current.email) pendingEmail = email
  } else {
    const user = await findOrCreateUserByEmail(email)
    userId = user.id
  }

  const token = generateToken()
  const tokenHash = hashToken(token)
  const expiresAt = new Date(Date.now() + EMAIL_TOKEN_TTL_MS)
  await store.saveEmailToken(tokenHash, userId, expiresAt, pendingEmail)

  try {
    await sendMagicLinkEmail(email, token)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to send email'
    return Response.json({ error: message }, { status: 502 })
  }

  return Response.json({
    ok: true,
    message: session && pendingEmail ? 'Check your email to link this address.' : 'Check your email for a sign-in link.',
    devHint:
      process.env.NODE_ENV === 'development'
        ? 'In development the link is printed to the server console when email is not configured.'
        : undefined,
  })
}

export const dynamic = 'force-dynamic'
