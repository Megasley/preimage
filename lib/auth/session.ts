import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { SESSION_COOKIE, SESSION_MAX_AGE_SEC, getAuthSecret } from '@/lib/auth/config'

export type SessionUser = {
  id: string
  email: string | null
  nostrPubkey: string | null
}

type SessionPayload = {
  sub: string
  email?: string
  nostr?: string
}

function secretKey(): Uint8Array {
  return new TextEncoder().encode(getAuthSecret())
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  const payload: SessionPayload = { sub: user.id }
  if (user.email) payload.email = user.email
  if (user.nostrPubkey) payload.nostr = user.nostrPubkey

  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SEC}s`)
    .sign(secretKey())
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey())
    const sub = payload.sub
    if (typeof sub !== 'string') return null

    return {
      id: sub,
      email: typeof payload.email === 'string' ? payload.email : null,
      nostrPubkey: typeof payload.nostr === 'string' ? payload.nostr : null,
    }
  } catch {
    return null
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = cookies().get(SESSION_COOKIE)?.value
  if (!token) return null
  return verifySessionToken(token)
}

export function sessionCookieOptions(token: string) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC,
  }
}

export function clearSessionCookieOptions() {
  return {
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: 0,
  }
}
