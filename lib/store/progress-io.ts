import { ALL_CHAPTERS } from '@/lib/store/gamification-rules'
import { useProgressStore } from '@/lib/store/progress'
import type { BadgeUnlock } from '@/lib/exercise/types'
import type { SyncProgressPayload } from '@/lib/progress/types'
import { sanitizeProgress } from '@/lib/progress/merge'

export type ProgressExport = SyncProgressPayload & {
  version: 1
  exportedAt: string
  app: 'preimage'
}

const INITIAL_UNLOCKED = [ALL_CHAPTERS[0].slug]

export function progressToPayload(state: {
  completedChapters: string[]
  unlockedChapters: string[]
  xp: number
  streak: number
  lastActiveDate: string | null
  activityDates: string[]
  badges: BadgeUnlock[]
  claimedBadgeIds: string[]
  chapterAttempts?: Record<string, number>
  chapterHintsUsed?: Record<string, number>
  chapterBestEfficiency?: Record<string, number>
}): SyncProgressPayload {
  return {
    completedChapters: state.completedChapters,
    unlockedChapters: state.unlockedChapters,
    xp: state.xp,
    streak: state.streak,
    lastActiveDate: state.lastActiveDate,
    activityDates: state.activityDates,
    badges: state.badges,
    claimedBadgeIds: state.claimedBadgeIds,
    chapterAttempts: state.chapterAttempts ?? {},
    chapterHintsUsed: state.chapterHintsUsed ?? {},
    chapterBestEfficiency: state.chapterBestEfficiency ?? {},
  }
}

export function applyProgressPayload(payload: SyncProgressPayload): void {
  useProgressStore.setState({
    completedChapters: payload.completedChapters.filter((s) =>
      ALL_CHAPTERS.some((c) => c.slug === s)
    ),
    unlockedChapters:
      payload.unlockedChapters.length > 0 ? payload.unlockedChapters : INITIAL_UNLOCKED,
    xp: Math.max(0, payload.xp),
    streak: Math.max(0, payload.streak),
    lastActiveDate: payload.lastActiveDate,
    activityDates: Array.isArray(payload.activityDates) ? payload.activityDates : [],
    badges: Array.isArray(payload.badges) ? payload.badges : [],
    claimedBadgeIds: Array.isArray(payload.claimedBadgeIds) ? payload.claimedBadgeIds : [],
    chapterAttempts: payload.chapterAttempts ?? {},
    chapterHintsUsed: payload.chapterHintsUsed ?? {},
    chapterBestEfficiency: payload.chapterBestEfficiency ?? {},
  })
}

export function exportProgress(): ProgressExport {
  const state = useProgressStore.getState()
  return {
    version: 1,
    app: 'preimage',
    exportedAt: new Date().toISOString(),
    ...progressToPayload(state),
  }
}

function isValidExport(data: unknown): data is ProgressExport {
  const sanitized = sanitizeProgress(data)
  if (!sanitized) return false
  const d = data as Record<string, unknown>
  return d.version === 1
}

export function importProgress(data: unknown): { ok: true } | { ok: false; error: string } {
  if (!isValidExport(data)) {
    return { ok: false, error: 'Invalid progress file format.' }
  }

  const sanitized = sanitizeProgress(data)
  if (!sanitized) {
    return { ok: false, error: 'Invalid progress file format.' }
  }

  applyProgressPayload(sanitized)
  return { ok: true }
}

export function downloadProgressFile(): void {
  const payload = exportProgress()
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `preimage-progress-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  URL.revokeObjectURL(url)
}
