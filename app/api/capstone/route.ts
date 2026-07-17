import { getSessionUser } from '@/lib/auth/session'
import { getReadyStore } from '@/lib/db/index'
import { requireAuthEnabled, badRequest } from '@/lib/auth/api-helpers'

export async function GET() {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) return Response.json({ error: 'Sign in required.' }, { status: 401 })

  const store = await getReadyStore()
  const capstone = await store.getCapstoneByUser(session.id)
  return Response.json({ capstone })
}

export async function POST(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) return Response.json({ error: 'Sign in required.' }, { status: 401 })

  let body: {
    projectName?: string
    elevatorPitch?: string
    githubUrl?: string
    details?: string
  }
  try {
    body = await request.json()
  } catch {
    return badRequest('Invalid JSON body.')
  }

  const projectName = body.projectName?.trim()
  if (!projectName) return badRequest('Project name is required.')

  const store = await getReadyStore()
  const submission = await store.saveCapstoneSubmission({
    id: crypto.randomUUID(),
    userId: session.id,
    projectName,
    elevatorPitch: body.elevatorPitch?.trim() ?? null,
    githubUrl: body.githubUrl?.trim() ?? null,
    details: body.details?.trim() ?? null,
    status: 'reviewing',
  })

  return Response.json({ capstone: submission })
}

export const dynamic = 'force-dynamic'
