import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'
import { feeRateSatVb, isDustOutput, DUST_LIMIT_SATS } from '@/lib/bitcoin/fees'

export const WALLET_UTXOS = [
  { id: 'utxo-a', value: 80_000 },
  { id: 'utxo-b', value: 50_000 },
  { id: 'utxo-c', value: 30_000 },
  { id: 'utxo-d', value: 15_000 },
] as const

export const PAYMENT_SATS = 55_000
export const FEE_SATS = 1_000
export const TARGET_SATS = PAYMENT_SATS + FEE_SATS
export const TX_VBYTES = 250
export const EXPECTED_FEE_RATE = feeRateSatVb(FEE_SATS, TX_VBYTES)

export function selectLargestFirst(
  utxos: readonly { id: string; value: number }[],
  target: number
): string[] {
  const sorted = [...utxos].sort((a, b) => b.value - a.value)
  const selected: string[] = []
  let total = 0
  for (const utxo of sorted) {
    if (total >= target) break
    selected.push(utxo.id)
    total += utxo.value
  }
  return selected
}

export function totalInputValue(
  utxos: readonly { id: string; value: number }[],
  selectedIds: string[]
): number {
  const idSet = new Set(selectedIds)
  return utxos.filter((u) => idSet.has(u.id)).reduce((sum, u) => sum + u.value, 0)
}

export type UtxoModelResult = {
  selectedIds?: string[]
  totalInput?: number
  change?: number
  fee?: number
  feeRateSatVb?: number
  changeIsDust?: boolean
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates the UTXO coin selection exercise. */
export function validateUtxoModel(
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
        'Return selectedIds, totalInput, change, fee, feeRateSatVb, and changeIsDust.',
    }
  }

  const result = executionResult as UtxoModelResult
  const { selectedIds, totalInput, change, fee, feeRateSatVb: rate, changeIsDust } = result

  const expectedIds = selectLargestFirst(WALLET_UTXOS, TARGET_SATS)
  const expectedInput = totalInputValue(WALLET_UTXOS, expectedIds)
  const expectedChange = expectedInput - PAYMENT_SATS - FEE_SATS
  const expectedDust = isDustOutput(expectedChange)

  if (!Array.isArray(selectedIds) || selectedIds.length === 0) {
    return {
      passed: false,
      message:
        'Return selectedIds, UTXO ids chosen largest-first until payment plus fee is covered.',
    }
  }

  if (!arraysEqual(selectedIds, expectedIds)) {
    return {
      passed: false,
      message: `selectedIds should be [${expectedIds.join(', ')}], sort by value descending and accumulate until you reach ${TARGET_SATS} sats.`,
    }
  }

  if (totalInput !== expectedInput) {
    return {
      passed: false,
      message: `totalInput should be ${expectedInput}, sum the values of your selected UTXOs.`,
    }
  }

  if (fee !== FEE_SATS) {
    return {
      passed: false,
      message: `fee should be ${FEE_SATS}, use the provided fee constant.`,
    }
  }

  if (change !== expectedChange) {
    return {
      passed: false,
      message: `change should be ${expectedChange}, totalInput minus payment minus fee.`,
    }
  }

  if (rate !== EXPECTED_FEE_RATE) {
    return {
      passed: false,
      message: `feeRateSatVb should be ${EXPECTED_FEE_RATE}, fee divided by estimated tx size (${TX_VBYTES} vB).`,
    }
  }

  if (changeIsDust !== expectedDust) {
    return {
      passed: false,
      message: `changeIsDust should be ${expectedDust}, outputs below ${DUST_LIMIT_SATS} sats are uneconomical.`,
    }
  }

  return {
    passed: true,
    message:
      'Nice work! Coin selection, change, fee rate, and dust check, wallet economics from Mastering Bitcoin.',
  }
}

export const utxoModelExercise: ExerciseConfig = {
  id: 'ch07-utxo-model',
  chapterSlug: 'utxo-model',
  starterCode: `// Wallet UTXOs (do not edit), values in satoshis
// Helpers: feeRateSatVb, isDustOutput

const utxos = [
  { id: "utxo-a", value: 80000 },
  { id: "utxo-b", value: 50000 },
  { id: "utxo-c", value: 30000 },
  { id: "utxo-d", value: 15000 },
]

const paymentSats = 55000
const feeSats = 1000
const txVbytes = ${TX_VBYTES}
const target = paymentSats + feeSats

function selectLargestFirst(coins, amount) {
  const sorted = [...coins].sort((a, b) => b.value - a.value)
  const picked = []
  let sum = 0
  for (const u of sorted) {
    if (sum >= amount) break
    picked.push(u.id)
    sum += u.value
  }
  return picked
}

function sumSelected(coins, ids) {
  const set = new Set(ids)
  return coins.filter((u) => set.has(u.id)).reduce((s, u) => s + u.value, 0)
}

// TODO: select UTXOs, compute change, fee rate, dust check
const selectedIds = []
const totalInput = 0
const change = 0

return {
  selectedIds,
  totalInput,
  change,
  fee: feeSats,
  feeRateSatVb: 0,
  changeIsDust: false,
}`,
  validator: validateUtxoModel,
  hints: [
    'Largest-first: selectLargestFirst(utxos, target) until you cover 56,000 sats.',
    'change = totalInput - paymentSats - feeSats. feeRateSatVb(feeSats, txVbytes). changeIsDust = isDustOutput(change).',
    'return { selectedIds, totalInput, change, fee: feeSats, feeRateSatVb: feeRateSatVb(feeSats, txVbytes), changeIsDust: isDustOutput(change) }.',
  ],
  xpValue: 120,
}
