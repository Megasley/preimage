import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export type CommitmentSnapshot = {
  version: number
  alice: number
  bob: number
  revoked: boolean
}

export const CHANNEL_HISTORY: CommitmentSnapshot[] = [
  { version: 1, alice: 500_000, bob: 500_000, revoked: true },
  { version: 2, alice: 400_000, bob: 600_000, revoked: true },
  { version: 3, alice: 350_000, bob: 650_000, revoked: false },
]

export const BROADCAST_VERSION = 2

export function latestHonestVersion(history: CommitmentSnapshot[]): number {
  return history.reduce((max, s) => (s.version > max ? s.version : max), 0)
}

export function analyzeBroadcast(
  history: CommitmentSnapshot[],
  broadcastVersion: number
): {
  isRevoked: boolean
  penaltyEligible: boolean
  honestVersion: number
  broadcastAlice: number | null
} {
  const snapshot = history.find((s) => s.version === broadcastVersion)
  const honestVersion = latestHonestVersion(history)
  const isRevoked = snapshot?.revoked ?? false
  return {
    isRevoked,
    penaltyEligible: isRevoked,
    honestVersion,
    broadcastAlice: snapshot?.alice ?? null,
  }
}

export type CommitmentRevocationResult = {
  broadcastVersion?: number
  isRevoked?: boolean
  penaltyEligible?: boolean
  honestVersion?: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Exported for unit tests, validates revoked-state detection. */
export function validateCommitmentRevocation(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message:
        'Return an object with broadcastVersion, isRevoked, penaltyEligible, and honestVersion.',
    }
  }

  const result = executionResult as CommitmentRevocationResult
  const expected = analyzeBroadcast(CHANNEL_HISTORY, BROADCAST_VERSION)

  if (result.broadcastVersion !== BROADCAST_VERSION) {
    return {
      passed: false,
      message: `broadcastVersion should be ${BROADCAST_VERSION}, the state someone tried to publish on-chain.`,
    }
  }

  if (result.isRevoked !== expected.isRevoked) {
    return {
      passed: false,
      message:
        'isRevoked should be true, version 2 was superseded when both parties signed version 3.',
    }
  }

  if (result.penaltyEligible !== expected.penaltyEligible) {
    return {
      passed: false,
      message:
        'penaltyEligible should be true when a revoked commitment is broadcast, the honest party can claim all funds.',
    }
  }

  if (result.honestVersion !== expected.honestVersion) {
    return {
      passed: false,
      message: `honestVersion should be ${expected.honestVersion}, the highest signed commitment in the history.`,
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You spotted a revoked broadcast and identified the current honest state.',
  }
}

export const commitmentRevocationExercise: ExerciseConfig = {
  id: 'ch16-commitment-revocation',
  chapterSlug: 'commitment-revocation',
  starterCode: `// Channel commitment history (version, balances, revoked flag)
const history = [
  { version: 1, alice: 500000, bob: 500000, revoked: true },
  { version: 2, alice: 400000, bob: 600000, revoked: true },
  { version: 3, alice: 350000, bob: 650000, revoked: false },
]

// Someone broadcast this old state on-chain:
const broadcastVersion = 2

function getSnapshot(version) {
  return history.find((s) => s.version === version)
}

function latestVersion(hist) {
  return hist.reduce((max, s) => (s.version > max ? s.version : max), 0)
}

// TODO: was the broadcast revoked? can the honest party penalize? what's the latest honest version?
const snapshot = getSnapshot(broadcastVersion)
const isRevoked = false
const penaltyEligible = false
const honestVersion = 0

return { broadcastVersion, isRevoked, penaltyEligible, honestVersion }`,
  validator: validateCommitmentRevocation,
  hints: [
    'Look up broadcastVersion in history and check its revoked flag. Versions 1 and 2 were revoked when version 3 was signed.',
    'penaltyEligible matches isRevoked, publishing a revoked state forfeits the cheater\'s funds. honestVersion is the highest version number in history.',
    'Full solution: isRevoked = snapshot.revoked; penaltyEligible = isRevoked; honestVersion = latestVersion(history).',
  ],
  xpValue: 150,
}
