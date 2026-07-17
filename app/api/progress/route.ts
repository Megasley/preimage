import { getSessionUser } from '@/lib/auth/session'
import { emptyProgress, mergeProgress, sanitizeProgress } from '@/lib/progress/merge'
import { getReadyStore } from '@/lib/db/index'
import type { SyncProgressPayload } from '@/lib/progress/types'
import { badRequest, requireAuthEnabled, unauthorized } from '@/lib/auth/api-helpers'

export async function GET() {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) return unauthorized()

  const store = await getReadyStore()
  const remote = (await store.getProgress(session.id)) ?? emptyProgress()

  return Response.json({ progress: remote })
}

export async function PUT(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) return unauthorized()

  let body: { progress?: SyncProgressPayload }
  try {
    body = await request.json()
  } catch {
    return badRequest('Invalid JSON body.')
  }

  const progress = sanitizeProgress(body.progress)
  if (!progress) return badRequest('Invalid progress payload.')

  const store = await getReadyStore()
  const existing = (await store.getProgress(session.id)) ?? emptyProgress()
  const merged = mergeProgress(progress, existing)
  await store.saveProgress(session.id, merged)

  return Response.json({ progress: merged })
}

export const dynamic = 'force-dynamic'
