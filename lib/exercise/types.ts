export type ValidatorResult = {
  passed: boolean
  message: string
  partialCredit?: number
  comparison?: { label: string; expected: string; actual: string }
  verifiedChecks?: string[]
}

export type ExerciseSandbox = {
  durationMinutes?: number
  nodeLogs?: string[]
  rewardXp?: number
}

export type ExerciseConfig = {
  id: string
  chapterSlug: string
  starterCode: string
  validator: (userCode: string, executionResult: unknown) => ValidatorResult
  hints: [string, string, string]
  xpValue: number
  sandbox?: ExerciseSandbox
  /** Shown only after the learner passes. */
  referenceSolution?: {
    code: string
    note: string
  }
}

export type ExecutionResult =
  | { success: true; result: unknown; logs: string[] }
  | { success: false; error: string; logs: string[] }

export type ChapterMeta = {
  slug: string
  number: number
  title: string
  part: 1 | 2 | 3 | 4 | 5
}

export type ChapterStatus = 'locked' | 'unlocked' | 'completed'

export type Badge = {
  id: string
  name: string
  description: string
}

export type BadgeUnlock = Badge & {
  unlockedAt: string
}

export type StoredChallengeResult = {
  slug: string
  outcome: 'passed' | 'failed'
  message: string
  xpEarned: number
  comparison?: ValidatorResult['comparison']
  verifiedChecks?: string[]
  efficiency: number
  tierLabel: string
  code: string
  approachNote?: string
  referenceCode?: string
}
