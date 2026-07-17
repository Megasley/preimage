import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const BLOCK_TXS = [
  { baseSize: 180, witnessSize: 108 },
  { baseSize: 142, witnessSize: 107 },
  { baseSize: 210, witnessSize: 165 },
] as const

export const MAX_BLOCK_WEIGHT = 4_000_000

export function txWeight(baseSize: number, witnessSize: number): number {
  return baseSize * 4 + witnessSize
}

export function txVsize(weight: number): number {
  return Math.ceil(weight / 4)
}

export function blockWeight(
  txs: readonly { baseSize: number; witnessSize: number }[]
): number {
  return txs.reduce((sum, tx) => sum + txWeight(tx.baseSize, tx.witnessSize), 0)
}

export type BlockSizeResult = {
  txWeights?: number[]
  blockWeight?: number
  blockVsize?: number
  fitsInBlock?: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqualNumbers(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates the block weight exercise. */
export function validateBlockSize(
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
        'Return an object with txWeights, blockWeight, blockVsize, and fitsInBlock.',
    }
  }

  const result = executionResult as BlockSizeResult
  const expectedWeights = BLOCK_TXS.map((tx) => txWeight(tx.baseSize, tx.witnessSize))
  const expectedBlockWeight = blockWeight(BLOCK_TXS)
  const expectedVsize = txVsize(expectedBlockWeight)
  const expectedFits = expectedBlockWeight <= MAX_BLOCK_WEIGHT

  if (!Array.isArray(result.txWeights) || result.txWeights.length === 0) {
    return {
      passed: false,
      message:
        'Return txWeights, each entry is baseSize * 4 + witnessSize for that transaction.',
    }
  }

  if (!arraysEqualNumbers(result.txWeights, expectedWeights)) {
    return {
      passed: false,
      message: `txWeights should be [${expectedWeights.join(', ')}], weight = baseSize * 4 + witnessSize.`,
    }
  }

  if (result.blockWeight !== expectedBlockWeight) {
    return {
      passed: false,
      message: `blockWeight should be ${expectedBlockWeight}, sum all transaction weights.`,
    }
  }

  if (result.blockVsize !== expectedVsize) {
    return {
      passed: false,
      message: `blockVsize should be ${expectedVsize}, Math.ceil(blockWeight / 4).`,
    }
  }

  if (result.fitsInBlock !== expectedFits) {
    return {
      passed: false,
      message: `fitsInBlock should be ${expectedFits}, compare blockWeight to ${MAX_BLOCK_WEIGHT}.`,
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You calculated transaction weight, block vsize, and the consensus limit check.',
  }
}

export const blockSizeExercise: ExerciseConfig = {
  id: 'ch11-block-size',
  chapterSlug: 'block-size',
  starterCode: `const txs = [
  { baseSize: 180, witnessSize: 108 },
  { baseSize: 142, witnessSize: 107 },
  { baseSize: 210, witnessSize: 165 },
]

const MAX_WEIGHT = 4000000

function weight(tx) {
  return tx.baseSize * 4 + tx.witnessSize
}

// TODO: compute per-tx weights, block total, vsize, and limit check
const txWeights = []
const blockWeight = 0
const blockVsize = 0

return {
  txWeights,
  blockWeight,
  blockVsize,
  fitsInBlock: false,
}`,
  validator: validateBlockSize,
  hints: [
    'Per-transaction weight = baseSize * 4 + witnessSize. Sum them for blockWeight.',
    'blockVsize = Math.ceil(blockWeight / 4). fitsInBlock = blockWeight <= 4000000.',
    'Full solution: const txWeights = txs.map(weight); const blockWeight = txWeights.reduce((a,b)=>a+b,0); return { txWeights, blockWeight, blockVsize: Math.ceil(blockWeight/4), fitsInBlock: blockWeight <= MAX_WEIGHT }.',
  ],
  xpValue: 100,
}
