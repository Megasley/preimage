import { getSessionUser } from '@/lib/auth/session'
import { requireAuthEnabled, unauthorized } from '@/lib/auth/api-helpers'
import { getReadyStore } from '@/lib/db/index'

type Params = { params: { id: string } }

function instructorKeyValid(provided: string | null): boolean {
  const expected =
    process.env.INSTRUCTOR_API_KEY?.trim() ?? process.env.NEXT_PUBLIC_INSTRUCTOR_KEY?.trim()
  return Boolean(expected && provided && provided === expected)
}

export async function GET(request: Request, { params }: Params) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const store = await getReadyStore()
  const cohort = await store.findCohortById(params.id)
  if (!cohort) {
    return Response.json({ error: 'Cohort not found.' }, { status: 404 })
  }

  const session = await getSessionUser()
  const membership = session ? await store.getCohortMembership(params.id, session.id) : null
  const hasInstructorKey = instructorKeyValid(request.headers.get('x-instructor-key')?.trim() ?? null)

  if (!membership && !hasInstructorKey) {
    return unauthorized('Join this cohort or use instructor credentials to view the roster.')
  }

  if (membership?.role !== 'instructor' && !hasInstructorKey) {
    return Response.json({
      cohort,
      role: membership?.role ?? 'learner',
      roster: null,
      message: 'Roster is visible to instructors only.',
    })
  }

  const roster = await store.getCohortRoster(params.id)
  return Response.json({
    cohort,
    role: membership?.role ?? 'instructor',
    roster,
  })
}

export const dynamic = 'force-dynamic'
