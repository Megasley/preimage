'use client'

import { getLevel, getLevelTitle } from '@/lib/gamification/levels'
import type { ChapterStatus } from '@/lib/exercise/types'
import { ALL_CHAPTERS } from '@/lib/store/gamification-rules'
import { useProgressStore } from '@/lib/store/progress'
import { useProgressHydrated } from '@/lib/store/use-progress-hydrated'
import { useWorkshopUnlockActive } from '@/lib/workshop/use-workshop-unlock'

/** Matches the persisted store's initial SSR snapshot. */
export const SSR_PROGRESS_SNAPSHOT = {
  xp: 0,
  streak: 0,
  completedChapters: [] as string[],
  badges: [] as ReturnType<typeof useProgressStore.getState>['badges'],
  claimedBadgeIds: [] as string[],
  activityDates: [] as string[],
  level: 1,
  levelTitle: getLevelTitle(1),
  resumeChapter: ALL_CHAPTERS[0],
  completedCount: 0,
}

export function useProgressHydratedSafe() {
  return useProgressHydrated()
}

export function useProgressDisplay() {
  const hydrated = useProgressHydrated()
  const xp = useProgressStore((s) => s.xp)
  const streak = useProgressStore((s) => s.streak)
  const completedChapters = useProgressStore((s) => s.completedChapters)
  const badges = useProgressStore((s) => s.badges)
  const claimedBadgeIds = useProgressStore((s) => s.claimedBadgeIds)
  const activityDates = useProgressStore((s) => s.activityDates)
  const getResumeChapter = useProgressStore((s) => s.getResumeChapter)

  if (!hydrated) {
    return { ...SSR_PROGRESS_SNAPSHOT, hydrated: false as const }
  }

  const level = getLevel(xp)
  return {
    xp,
    streak,
    completedChapters,
    badges,
    claimedBadgeIds,
    activityDates,
    level,
    levelTitle: getLevelTitle(level),
    resumeChapter: getResumeChapter(),
    completedCount: completedChapters.length,
    hydrated: true as const,
  }
}

export function useChapterStatus(slug: string): ChapterStatus {
  const hydrated = useProgressHydrated()
  useWorkshopUnlockActive()
  const getChapterStatus = useProgressStore((s) => s.getChapterStatus)

  if (!hydrated) {
    if (slug === ALL_CHAPTERS[0].slug) return 'unlocked'
    return 'locked'
  }

  return getChapterStatus(slug)
}

export function useUnclaimedBadgeCount(): number {
  const hydrated = useProgressHydrated()
  const badges = useProgressStore((s) => s.badges)
  const claimedBadgeIds = useProgressStore((s) => s.claimedBadgeIds)

  if (!hydrated) return 0

  return badges.filter((b) => !claimedBadgeIds.includes(b.id)).length
}

export function usePartHasAccess(part: number): boolean {
  const hydrated = useProgressHydrated()
  useWorkshopUnlockActive()
  const getChapterStatus = useProgressStore((s) => s.getChapterStatus)

  return ALL_CHAPTERS.filter((c) => c.part === part).some((c) => {
    if (!hydrated) return c.slug === ALL_CHAPTERS[0].slug
    return getChapterStatus(c.slug) !== 'locked'
  })
}
