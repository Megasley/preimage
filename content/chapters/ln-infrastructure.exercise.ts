import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const OPS_CHECKLIST = [
  'secure-seed-backup',
  'harden-host-firewall',
  'open-balanced-channels',
  'monitor-peers-and-disk',
  'test-backup-restore',
  'rotate-macaroons',
] as const

export type OpsItem = (typeof OPS_CHECKLIST)[number]

export const OPS_PRIORITY: Record<OpsItem, number> = {
  'secure-seed-backup': 1,
  'harden-host-firewall': 2,
  'open-balanced-channels': 3,
  'monitor-peers-and-disk': 4,
  'test-backup-restore': 5,
  'rotate-macaroons': 6,
}

export function sortByPriority(items: OpsItem[]): OpsItem[] {
  return [...items].sort((a, b) => OPS_PRIORITY[a] - OPS_PRIORITY[b])
}

export function itemsBeforeLaunch(): OpsItem[] {
  return sortByPriority([
    'secure-seed-backup',
    'harden-host-firewall',
    'open-balanced-channels',
    'test-backup-restore',
  ])
}

export type LnInfrastructureResult = {
  opsChecklist?: string[]
  preLaunchItems?: string[]
  highestPriority?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates Lightning node ops checklist ordering. */
export function validateLnInfrastructure(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with opsChecklist, preLaunchItems, and highestPriority.',
    }
  }

  const result = executionResult as LnInfrastructureResult
  const { opsChecklist, preLaunchItems, highestPriority } = result

  if (!Array.isArray(opsChecklist) || opsChecklist.length === 0) {
    return {
      passed: false,
      message: 'Return opsChecklist, six node operations tasks in priority order.',
    }
  }

  const expectedChecklist = sortByPriority([...OPS_CHECKLIST])
  if (!arraysEqual(opsChecklist, expectedChecklist)) {
    return {
      passed: false,
      message:
        'opsChecklist should start with seed backup and firewall hardening, then channels, monitoring, restore tests, and credential rotation.',
    }
  }

  const expectedPreLaunch = itemsBeforeLaunch()
  if (!Array.isArray(preLaunchItems) || !arraysEqual(preLaunchItems, expectedPreLaunch)) {
    return {
      passed: false,
      message:
        'preLaunchItems should include backup, firewall, channels, and tested restore, before accepting payments.',
    }
  }

  if (highestPriority !== 'secure-seed-backup') {
    return {
      passed: false,
      message: 'highestPriority should be "secure-seed-backup", protect funds before anything else.',
    }
  }

  return {
    passed: true,
    message: 'Nice work! You prioritized the Lightning node operations checklist.',
  }
}

export const lnInfrastructureExercise: ExerciseConfig = {
  id: 'ch26-ln-infrastructure',
  chapterSlug: 'ln-infrastructure',
  starterCode: `// Priority ranks (lower = do first), sort items into opsChecklist.
const priority = {
  "secure-seed-backup": 1,
  "harden-host-firewall": 2,
  "open-balanced-channels": 3,
  "monitor-peers-and-disk": 4,
  "test-backup-restore": 5,
  "rotate-macaroons": 6,
}

const allItems = Object.keys(priority)

function sortByPriority(items) {
  return [...items].sort((a, b) => priority[a] - priority[b])
}

// TODO: sort allItems into opsChecklist; pick preLaunchItems (backup, firewall, channels, restore test)
const opsChecklist = []
const preLaunchItems = []

return {
  opsChecklist,
  preLaunchItems,
  highestPriority: opsChecklist[0],
}`,
  validator: validateLnInfrastructure,
  hints: [
    'Seed backup and firewall come before opening channels; test restore before going live.',
    'opsChecklist = sortByPriority(allItems). preLaunchItems = sortByPriority(["secure-seed-backup", "harden-host-firewall", "open-balanced-channels", "test-backup-restore"]).',
    'Full solution: const opsChecklist = sortByPriority(allItems); const preLaunchItems = sortByPriority(["secure-seed-backup", "harden-host-firewall", "open-balanced-channels", "test-backup-restore"]); return { opsChecklist, preLaunchItems, highestPriority: opsChecklist[0] }.',
  ],
  xpValue: 130,
}
