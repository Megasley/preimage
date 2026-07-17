/** Progress payload synced to the server (matches localStorage shape). */
export type SyncProgressPayload = {
  completedChapters: string[]
  unlockedChapters: string[]
  xp: number
  streak: number
  lastActiveDate: string | null
  activityDates: string[]
  badges: import('@/lib/exercise/types').BadgeUnlock[]
  claimedBadgeIds: string[]
  chapterAttempts?: Record<string, number>
  chapterHintsUsed?: Record<string, number>
  chapterBestEfficiency?: Record<string, number>
}

export type ChallengeAttemptMeta = {
  attemptCount: number
  hintsUsed: number
  bestEfficiency: number
  lastResult?: import('@/lib/exercise/types').ValidatorResult
}
