import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const INITIAL_SUBSIDY_SATS = 5_000_000_000
export const HALVING_INTERVAL = 210_000
export const MAX_HALVINGS = 64

export function halvingsAtHeight(height: number): number {
  return Math.floor(height / HALVING_INTERVAL)
}

export function blockSubsidySats(height: number): number {
  const halvings = halvingsAtHeight(height)
  if (halvings >= MAX_HALVINGS) return 0
  return INITIAL_SUBSIDY_SATS >> halvings
}

export type MiningRewardsResult = {
  subsidyAtGenesis?: number
  subsidyAtFirstHalving?: number
  subsidyAtThirdHalving?: number
  halvingsAt630000?: number
  subsidyExhausted?: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Exported for unit tests, validates the block subsidy halving exercise. */
export function validateMiningRewards(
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
        'Return an object with subsidyAtGenesis, subsidyAtFirstHalving, subsidyAtThirdHalving, halvingsAt630000, and subsidyExhausted.',
    }
  }

  const result = executionResult as MiningRewardsResult

  const expectedGenesis = blockSubsidySats(0)
  const expectedFirst = blockSubsidySats(210_000)
  const expectedThird = blockSubsidySats(630_000)
  const expectedHalvings = halvingsAtHeight(630_000)
  const expectedExhausted = blockSubsidySats(HALVING_INTERVAL * MAX_HALVINGS) === 0

  if (result.subsidyAtGenesis !== expectedGenesis) {
    return {
      passed: false,
      message: `subsidyAtGenesis should be ${expectedGenesis} sats (50 BTC).`,
    }
  }

  if (result.subsidyAtFirstHalving !== expectedFirst) {
    return {
      passed: false,
      message: `subsidyAtFirstHalving should be ${expectedFirst} sats, subsidy halves at block 210,000.`,
    }
  }

  if (result.subsidyAtThirdHalving !== expectedThird) {
    return {
      passed: false,
      message: `subsidyAtThirdHalving should be ${expectedThird} sats, three halvings by block 630,000.`,
    }
  }

  if (result.halvingsAt630000 !== expectedHalvings) {
    return {
      passed: false,
      message: `halvingsAt630000 should be ${expectedHalvings}, floor(height / 210000).`,
    }
  }

  if (result.subsidyExhausted !== expectedExhausted) {
    return {
      passed: false,
      message:
        'subsidyExhausted should be true, after 64 halvings the subsidy reaches zero.',
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You computed halving epochs and the block subsidy schedule correctly.',
  }
}

export const miningRewardsExercise: ExerciseConfig = {
  id: 'ch10-mining-rewards',
  chapterSlug: 'mining-rewards',
  starterCode: `const INITIAL_SUBSIDY = 5000000000 // 50 BTC in sats
const HALVING_INTERVAL = 210000
const MAX_HALVINGS = 64

function halvingsAt(height) {
  return Math.floor(height / HALVING_INTERVAL)
}

function subsidyAt(height) {
  const h = halvingsAt(height)
  if (h >= MAX_HALVINGS) return 0
  return INITIAL_SUBSIDY >> h
}

// TODO: compute subsidy at key heights and check exhaustion
return {
  subsidyAtGenesis: 0,
  subsidyAtFirstHalving: 0,
  subsidyAtThirdHalving: 0,
  halvingsAt630000: 0,
  subsidyExhausted: false,
}`,
  validator: validateMiningRewards,
  hints: [
    'subsidyAt(height) = INITIAL_SUBSIDY >> halvingsAt(height), but returns 0 once halvings >= 64.',
    'Genesis is height 0 (5B sats). First halving at 210000 (2.5B). Third halving at 630000 (1.25B). halvingsAt630000 = 3.',
    'Full solution: return { subsidyAtGenesis: subsidyAt(0), subsidyAtFirstHalving: subsidyAt(210000), subsidyAtThirdHalving: subsidyAt(630000), halvingsAt630000: halvingsAt(630000), subsidyExhausted: subsidyAt(210000 * 64) === 0 }.',
  ],
  xpValue: 130,
}
