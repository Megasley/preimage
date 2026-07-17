import { cookies } from 'next/headers'
import { clearSessionCookieOptions, getSessionUser } from '@/lib/auth/session'
import { toApiUser } from '@/lib/auth/users'
import { getReadyStore } from '@/lib/db/index'
import { badRequest, requireAuthEnabled, unauthorized } from '@/lib/auth/api-helpers'

export async function PATCH(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) return unauthorized()

  let body: {
    displayName?: string | null
    fullName?: string | null
    bio?: string | null
    roleTitle?: string | null
    countryCode?: string | null
    publicProfileOptIn?: boolean
    leaderboardOptIn?: boolean
  }
  try {
    body = await request.json()
  } catch {
    return badRequest('Invalid JSON body.')
  }

  const store = await getReadyStore()
  const user = await store.updateUserProfile(session.id, {
    displayName:
      body.displayName === undefined
        ? undefined
        : typeof body.displayName === 'string'
          ? body.displayName.trim().slice(0, 32) || null
          : null,
    fullName:
      body.fullName === undefined
        ? undefined
        : typeof body.fullName === 'string'
          ? body.fullName.trim().slice(0, 64) || null
          : null,
    bio:
      body.bio === undefined
        ? undefined
        : typeof body.bio === 'string'
          ? body.bio.trim().slice(0, 280) || null
          : null,
    roleTitle:
      body.roleTitle === undefined
        ? undefined
        : typeof body.roleTitle === 'string'
          ? body.roleTitle.trim().slice(0, 48) || null
          : null,
    countryCode:
      body.countryCode === undefined
        ? undefined
        : typeof body.countryCode === 'string'
          ? body.countryCode.trim().slice(0, 2).toUpperCase() || null
          : null,
    publicProfileOptIn:
      typeof body.publicProfileOptIn === 'boolean' ? body.publicProfileOptIn : undefined,
    leaderboardOptIn:
      typeof body.leaderboardOptIn === 'boolean' ? body.leaderboardOptIn : undefined,
  })

  return Response.json({ user: toApiUser(user) })
}

export async function DELETE() {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) return unauthorized()

  const store = await getReadyStore()
  await store.deleteUser(session.id)
  cookies().set(clearSessionCookieOptions())

  return Response.json({ ok: true })
}

export const dynamic = 'force-dynamic'
