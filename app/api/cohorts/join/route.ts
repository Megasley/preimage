import { getSessionUser } from '@/lib/auth/session'
import { requireAuthEnabled, badRequest, unauthorized } from '@/lib/auth/api-helpers'
import { getReadyStore } from '@/lib/db/index'
import { normalizeCohortCode } from '@/lib/cohorts/helpers'

export async function POST(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) return unauthorized()

  let body: { code?: string }
  try {
    body = await request.json()
  } catch {
    return badRequest('Invalid JSON body.')
  }

  const code = typeof body.code === 'string' ? normalizeCohortCode(body.code) : ''
  if (code.length < 4) return badRequest('Enter a valid cohort code.')

  const store = await getReadyStore()
  try {
    const cohort = await store.joinCohort(code, session.id)
    return Response.json({ cohort })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not join cohort.'
    return Response.json({ error: message }, { status: 404 })
  }
}

export const dynamic = 'force-dynamic'
