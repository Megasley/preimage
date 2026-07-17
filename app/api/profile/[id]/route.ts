import { getSessionUser } from '@/lib/auth/session'
import { getReadyStore } from '@/lib/db/index'
import { requireAuthEnabled } from '@/lib/auth/api-helpers'

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const store = await getReadyStore()
  const profile = await store.getPublicProfile(params.id)
  if (!profile) {
    return Response.json({ error: 'Profile not found or not public.' }, { status: 404 })
  }
  return Response.json(profile)
}

export const dynamic = 'force-dynamic'
