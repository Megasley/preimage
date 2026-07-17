export const SESSION_COOKIE = 'preimage_session'
export const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 30 // 30 days
export const EMAIL_TOKEN_TTL_MS = 15 * 60 * 1000
export const NOSTR_CHALLENGE_TTL_MS = 5 * 60 * 1000

export function isAuthConfigured(): boolean {
  return Boolean(process.env.AUTH_SECRET?.trim())
}

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim()
  if (!secret) {
    throw new Error('AUTH_SECRET is not configured')
  }
  return secret
}

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.AUTH_EMAIL_FROM?.trim())
}
