import { getSessionUser } from '@/lib/auth/session'
import { getReadyStore } from '@/lib/db/index'
import { badRequest, requireAuthEnabled, unauthorized } from '@/lib/auth/api-helpers'

const INSTRUCTOR_HEADER = 'x-instructor-key'

function instructorKeyValid(provided: string | null): boolean {
  const expected =
    process.env.INSTRUCTOR_API_KEY?.trim() ??
    process.env.NEXT_PUBLIC_INSTRUCTOR_KEY?.trim()
  return Boolean(expected && provided && provided === expected)
}

export async function GET(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  if (!instructorKeyValid(request.headers.get(INSTRUCTOR_HEADER)?.trim() ?? null)) {
    return unauthorized('Invalid instructor credentials.')
  }

  const store = await getReadyStore()
  const submissions = await store.listPendingCapstones()
  return Response.json({ submissions })
}

export async function PATCH(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  if (!instructorKeyValid(request.headers.get(INSTRUCTOR_HEADER)?.trim() ?? null)) {
    return unauthorized('Invalid instructor credentials.')
  }

  let body: { submissionId?: string; status?: 'reviewing' | 'shipped' }
  try {
    body = await request.json()
  } catch {
    return badRequest('Invalid JSON body.')
  }

  if (!body.submissionId || !body.status) {
    return badRequest('submissionId and status are required.')
  }

  const store = await getReadyStore()
  const submission = await store.updateCapstoneStatus(body.submissionId, body.status)

  return Response.json({ capstone: submission })
}

export const dynamic = 'force-dynamic'
