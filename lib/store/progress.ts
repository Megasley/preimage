import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { recordActivityDate } from '@/lib/gamification/activity'
import { getResumeChapter } from '@/lib/gamification/resume'
import {
  ALL_CHAPTERS,
  BADGE_CONDITIONS,
  BADGES,
  getNextChapterSlug,
  getXpForChapter,
} from '@/lib/store/gamification-rules'
import type { BadgeUnlock } from '@/lib/exercise/types'
import { isWorkshopUnlockEnabled } from '@/lib/workshop/mode'

export type ProgressState = {
  completedChapters: string[]
  unlockedChapters: string[]
  xp: number
  streak: number
  lastActiveDate: string | null
  activityDates: string[]
  badges: BadgeUnlock[]
  claimedBadgeIds: string[]
  chapterAttempts: Record<string, number>
  chapterHintsUsed: Record<string, number>
  chapterBestEfficiency: Record<string, number>
  completeChapter: (slug: string) => { newBadges: BadgeUnlock[]; xpEarned: number }
  recordAttempt: (slug: string) => number
  recordHintUsed: (slug: string) => number
  recordEfficiency: (slug: string, score: number) => void
  grantBadge: (badgeId: string) => BadgeUnlock | null
  isChapterUnlocked: (slug: string) => boolean
  isChapterCompleted: (slug: string) => boolean
  getChapterStatus: (slug: string) => 'locked' | 'unlocked' | 'completed'
  getResumeChapter: () => (typeof ALL_CHAPTERS)[number] | null
  getUnclaimedBadges: () => BadgeUnlock[]
  claimRewards: () => BadgeUnlock[]
  recordActivity: () => void
  resetProgress: () => void
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10)
}

function yesterdayISO(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

function computeStreak(lastActiveDate: string | null, currentStreak: number): number {
  const today = todayISO()
  if (lastActiveDate === today) return currentStreak
  if (lastActiveDate === yesterdayISO()) return currentStreak + 1
  return 1
}

function findNewBadges(
  completedChapters: string[],
  existingBadgeIds: Set<string>,
  justCompletedChapter: string
): BadgeUnlock[] {
  const ctx = { completedChapters, justCompletedChapter }
  const unlocked: BadgeUnlock[] = []

  for (const condition of BADGE_CONDITIONS) {
    if (existingBadgeIds.has(condition.badgeId)) continue
    if (condition.check(ctx)) {
      const badge = BADGES.find((b) => b.id === condition.badgeId)
      if (badge) {
        unlocked.push({ ...badge, unlockedAt: new Date().toISOString() })
      }
    }
  }

  return unlocked
}

function isUnlockAllEnabled(): boolean {
  if (process.env.NEXT_PUBLIC_UNLOCK_ALL_CHAPTERS === 'true') return true
  if (typeof window !== 'undefined') return isWorkshopUnlockEnabled()
  return false
}

const INITIAL_UNLOCKED = [ALL_CHAPTERS[0].slug]

export const useProgressStore = create<ProgressState>()(
  persist(
    (set, get) => ({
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

      recordAttempt: (slug: string) => {
        const count = (get().chapterAttempts[slug] ?? 0) + 1
        set((state) => ({
          chapterAttempts: { ...state.chapterAttempts, [slug]: count },
        }))
        return count
      },

      recordHintUsed: (slug: string) => {
        const count = (get().chapterHintsUsed[slug] ?? 0) + 1
        set((state) => ({
          chapterHintsUsed: { ...state.chapterHintsUsed, [slug]: count },
        }))
        return count
      },

      recordEfficiency: (slug: string, score: number) => {
        const prev = get().chapterBestEfficiency[slug] ?? 0
        if (score <= prev) return
        set((state) => ({
          chapterBestEfficiency: { ...state.chapterBestEfficiency, [slug]: score },
        }))
      },

      grantBadge: (badgeId: string) => {
        const state = get()
        if (state.badges.some((b) => b.id === badgeId)) return null
        const badge = BADGES.find((b) => b.id === badgeId)
        if (!badge) return null
        const unlock: BadgeUnlock = { ...badge, unlockedAt: new Date().toISOString() }
        set({ badges: [...state.badges, unlock] })
        return unlock
      },

      completeChapter: (slug: string) => {
        const state = get()
        if (state.completedChapters.includes(slug)) {
          return { newBadges: [], xpEarned: 0 }
        }

        const xpEarned = getXpForChapter(slug)
        const completedChapters = [...state.completedChapters, slug]
        const nextSlug = getNextChapterSlug(slug)
        const unlockedChapters = nextSlug
          ? Array.from(new Set([...state.unlockedChapters, nextSlug]))
          : state.unlockedChapters

        const existingBadgeIds = new Set(state.badges.map((b) => b.id))
        const newBadges = findNewBadges(completedChapters, existingBadgeIds, slug)
        const today = todayISO()
        const streak = computeStreak(state.lastActiveDate, state.streak)

        set({
          completedChapters,
          unlockedChapters,
          xp: state.xp + xpEarned,
          streak,
          lastActiveDate: today,
          activityDates: recordActivityDate(state.activityDates),
          badges: [...state.badges, ...newBadges],
        })

        return { newBadges, xpEarned }
      },

      isChapterUnlocked: (slug: string) =>
        isUnlockAllEnabled() || get().unlockedChapters.includes(slug),

      isChapterCompleted: (slug: string) => get().completedChapters.includes(slug),

      getChapterStatus: (slug: string) => {
        const state = get()
        if (state.completedChapters.includes(slug)) return 'completed'
        if (isUnlockAllEnabled() || state.unlockedChapters.includes(slug)) return 'unlocked'
        return 'locked'
      },

      getResumeChapter: () => getResumeChapter(get().getChapterStatus),

      getUnclaimedBadges: () => {
        const { badges, claimedBadgeIds } = get()
        return badges.filter((b) => !claimedBadgeIds.includes(b.id))
      },

      claimRewards: () => {
        const unclaimed = get().getUnclaimedBadges()
        if (unclaimed.length === 0) return []

        set((state) => ({
          claimedBadgeIds: [
            ...state.claimedBadgeIds,
            ...unclaimed.map((b) => b.id),
          ],
        }))

        return unclaimed
      },

      recordActivity: () => {
        const state = get()
        const today = todayISO()
        if (state.lastActiveDate === today) return
        set({
          lastActiveDate: today,
          streak: computeStreak(state.lastActiveDate, state.streak),
          activityDates: recordActivityDate(state.activityDates),
        })
      },

      resetProgress: () => {
        set({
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
        })
      },
    }),
    {
      name: 'preimage-progress',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        completedChapters: state.completedChapters,
        unlockedChapters: state.unlockedChapters,
        xp: state.xp,
        streak: state.streak,
        lastActiveDate: state.lastActiveDate,
        activityDates: state.activityDates,
        badges: state.badges,
        claimedBadgeIds: state.claimedBadgeIds,
        chapterAttempts: state.chapterAttempts,
        chapterHintsUsed: state.chapterHintsUsed,
        chapterBestEfficiency: state.chapterBestEfficiency,
      }),
    }
  )
)
