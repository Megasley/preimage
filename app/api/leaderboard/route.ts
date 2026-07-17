import { getSessionUser } from '@/lib/auth/session'
import { getReadyStore } from '@/lib/db/index'
import { requireAuthEnabled } from '@/lib/auth/api-helpers'
import { publicDisplayName } from '@/lib/auth/display-name'
import { resolveSessionUserRecord } from '@/lib/auth/users'

const LEADERBOARD_LIMIT = 25

export async function GET() {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const store = await getReadyStore()
  const entries = await store.getLeaderboard(LEADERBOARD_LIMIT)
  const session = await getSessionUser()
  let you: { id: string; name: string; xp: number; rank: number | null; optedIn: boolean } | null =
    null

  if (session) {
    const record = await resolveSessionUserRecord(session)
    const progress = await store.getProgress(session.id)
    if (record && progress) {
      const rankIndex = entries.findIndex((e) => e.id === session.id)
      you = {
        id: session.id,
        name: publicDisplayName(record),
        xp: progress.xp,
        rank: rankIndex >= 0 ? rankIndex + 1 : null,
        optedIn: record.leaderboardOptIn,
      }
    }
  }

  return Response.json({
    entries,
    you,
    live: entries.length > 0,
  })
}

export const dynamic = 'force-dynamic'
