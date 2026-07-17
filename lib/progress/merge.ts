import { ALL_CHAPTERS } from '@/lib/store/gamification-rules'
import type { BadgeUnlock } from '@/lib/exercise/types'
import type { SyncProgressPayload } from '@/lib/progress/types'

const INITIAL_UNLOCKED = [ALL_CHAPTERS[0].slug]

function unionStrings(a: string[], b: string[]): string[] {
  return Array.from(new Set([...a, ...b]))
}

function mergeBadges(a: BadgeUnlock[], b: BadgeUnlock[]): BadgeUnlock[] {
  const byId = new Map<string, BadgeUnlock>()
  for (const badge of [...a, ...b]) {
    const existing = byId.get(badge.id)
    if (!existing) {
      byId.set(badge.id, badge)
      continue
    }
    const existingTime = Date.parse(existing.unlockedAt)
    const nextTime = Date.parse(badge.unlockedAt)
    if (Number.isFinite(nextTime) && (!Number.isFinite(existingTime) || nextTime < existingTime)) {
      byId.set(badge.id, badge)
    }
  }
  return Array.from(byId.values())
}

function latestDate(a: string | null, b: string | null): string | null {
  if (!a) return b
  if (!b) return a
  return a >= b ? a : b
}

/** Merge local and remote progress: union completions, max XP/streak, merged badges. */
export function mergeProgress(
  local: SyncProgressPayload,
  remote: SyncProgressPayload
): SyncProgressPayload {
  const completedChapters = unionStrings(local.completedChapters, remote.completedChapters)
  const unlockedChapters =
    unionStrings(local.unlockedChapters, remote.unlockedChapters).length > 0
      ? unionStrings(local.unlockedChapters, remote.unlockedChapters)
      : INITIAL_UNLOCKED

  return {
    completedChapters,
    unlockedChapters,
    xp: Math.max(local.xp, remote.xp),
    streak: Math.max(local.streak, remote.streak),
    lastActiveDate: latestDate(local.lastActiveDate, remote.lastActiveDate),
    activityDates: unionStrings(local.activityDates, remote.activityDates),
    badges: mergeBadges(local.badges, remote.badges),
    claimedBadgeIds: unionStrings(local.claimedBadgeIds, remote.claimedBadgeIds),
    chapterAttempts: { ...remote.chapterAttempts, ...local.chapterAttempts },
    chapterHintsUsed: { ...remote.chapterHintsUsed, ...local.chapterHintsUsed },
    chapterBestEfficiency: {
      ...remote.chapterBestEfficiency,
      ...Object.fromEntries(
        Object.entries(local.chapterBestEfficiency ?? {}).filter(([slug, score]) => {
          const remoteScore = remote.chapterBestEfficiency?.[slug] ?? 0
          return score > remoteScore
        })
      ),
    },
  }
}

export function emptyProgress(): SyncProgressPayload {
  return {
    completedChapters: [],
    unlockedChapters: INITIAL_UNLOCKED,
    xp: 0,
    streak: 0,
    lastActiveDate: null,
    activityDates: [],
    badges: [],
    claimedBadgeIds: [],
    chapterAttempts: {},
    chapterHintsUsed: {},
    chapterBestEfficiency: {},
  }
}

export function sanitizeProgress(data: unknown): SyncProgressPayload | null {
  if (!data || typeof data !== 'object') return null
  const d = data as Record<string, unknown>
  if (!Array.isArray(d.completedChapters) || !Array.isArray(d.unlockedChapters)) return null
  if (typeof d.xp !== 'number') return null

  const validSlugs = new Set(ALL_CHAPTERS.map((c) => c.slug))

  return {
    completedChapters: d.completedChapters.filter((s): s is string => typeof s === 'string' && validSlugs.has(s)),
    unlockedChapters:
      d.unlockedChapters.filter((s): s is string => typeof s === 'string' && validSlugs.has(s)).length > 0
        ? d.unlockedChapters.filter((s): s is string => typeof s === 'string' && validSlugs.has(s))
        : INITIAL_UNLOCKED,
    xp: Math.max(0, d.xp),
    streak: typeof d.streak === 'number' ? Math.max(0, d.streak) : 0,
    lastActiveDate: typeof d.lastActiveDate === 'string' ? d.lastActiveDate : null,
    activityDates: Array.isArray(d.activityDates)
      ? d.activityDates.filter((s): s is string => typeof s === 'string')
      : [],
    badges: Array.isArray(d.badges) ? (d.badges as BadgeUnlock[]) : [],
    claimedBadgeIds: Array.isArray(d.claimedBadgeIds)
      ? d.claimedBadgeIds.filter((s): s is string => typeof s === 'string')
      : [],
    chapterAttempts:
      d.chapterAttempts && typeof d.chapterAttempts === 'object'
        ? (d.chapterAttempts as Record<string, number>)
        : {},
    chapterHintsUsed:
      d.chapterHintsUsed && typeof d.chapterHintsUsed === 'object'
        ? (d.chapterHintsUsed as Record<string, number>)
        : {},
    chapterBestEfficiency:
      d.chapterBestEfficiency && typeof d.chapterBestEfficiency === 'object'
        ? (d.chapterBestEfficiency as Record<string, number>)
        : {},
  }
}
