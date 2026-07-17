import { cookies } from 'next/headers'
import { clearSessionCookieOptions } from '@/lib/auth/session'
import { requireAuthEnabled } from '@/lib/auth/api-helpers'

export async function POST() {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  cookies().set(clearSessionCookieOptions())
  return Response.json({ ok: true })
}

export const dynamic = 'force-dynamic'
