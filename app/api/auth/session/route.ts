import { resolveSessionUserRecord, toApiUser } from '@/lib/auth/users'
import { clearSessionCookieOptions, getSessionUser } from '@/lib/auth/session'
import { requireAuthEnabled } from '@/lib/auth/api-helpers'
import { activeStorage, isPostgresFallback } from '@/lib/db/index'
import { cookies } from 'next/headers'

export async function GET() {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) {
    return Response.json({
      authenticated: false,
      user: null,
      storage: activeStorage(),
      postgresFallback: isPostgresFallback(),
    })
  }

  const record = await resolveSessionUserRecord(session)
  if (!record) {
    cookies().set(clearSessionCookieOptions())
    return Response.json({
      authenticated: false,
      user: null,
      staleSession: true,
      storage: activeStorage(),
      postgresFallback: isPostgresFallback(),
    })
  }

  return Response.json({
    authenticated: true,
    user: toApiUser(record),
    storage: activeStorage(),
    postgresFallback: isPostgresFallback(),
  })
}

export const dynamic = 'force-dynamic'
