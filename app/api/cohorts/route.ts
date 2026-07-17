import { getSessionUser } from '@/lib/auth/session'
import { requireAuthEnabled, badRequest, unauthorized } from '@/lib/auth/api-helpers'
import { getReadyStore } from '@/lib/db/index'

export async function GET() {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) return unauthorized()

  const store = await getReadyStore()
  const cohorts = await store.listCohortsForUser(session.id)
  return Response.json({ cohorts })
}

export async function POST(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) return unauthorized()

  let body: { name?: string }
  try {
    body = await request.json()
  } catch {
    return badRequest('Invalid JSON body.')
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) return badRequest('Cohort name is required.')

  const store = await getReadyStore()
  const cohort = await store.createCohort({ name, ownerId: session.id })
  return Response.json({ cohort })
}

export const dynamic = 'force-dynamic'
