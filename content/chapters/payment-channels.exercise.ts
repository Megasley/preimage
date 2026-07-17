import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export type ChannelSide = 'alice' | 'bob'

export type ChannelBalances = {
  alice: number
  bob: number
}

export type ChannelPayment = {
  from: ChannelSide
  amount: number
}

export const OPENING_BALANCES: ChannelBalances = { alice: 800_000, bob: 200_000 }

export const CHANNEL_PAYMENTS: ChannelPayment[] = [
  { from: 'alice', amount: 50_000 },
  { from: 'bob', amount: 30_000 },
  { from: 'alice', amount: 100_000 },
]

export function channelCapacity(balances: ChannelBalances): number {
  return balances.alice + balances.bob
}

export function applyChannelPayments(
  opening: ChannelBalances,
  payments: ChannelPayment[]
): ChannelBalances {
  const state = { ...opening }
  for (const payment of payments) {
    const to: ChannelSide = payment.from === 'alice' ? 'bob' : 'alice'
    state[payment.from] -= payment.amount
    state[to] += payment.amount
  }
  return state
}

export function aliceNetChange(opening: ChannelBalances, final: ChannelBalances): number {
  return final.alice - opening.alice
}

export type PaymentChannelsResult = {
  finalBalances?: { alice?: number; bob?: number }
  capacity?: number
  aliceNetChange?: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Exported for unit tests, validates channel balance updates. */
export function validatePaymentChannels(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with finalBalances, capacity, and aliceNetChange.',
    }
  }

  const { finalBalances, capacity, aliceNetChange: netChange } =
    executionResult as PaymentChannelsResult
  const expectedFinal = applyChannelPayments(OPENING_BALANCES, CHANNEL_PAYMENTS)
  const expectedCapacity = channelCapacity(OPENING_BALANCES)
  const expectedNetChange = aliceNetChange(OPENING_BALANCES, expectedFinal)

  if (!isRecord(finalBalances)) {
    return { passed: false, message: 'Return finalBalances with alice and bob amounts.' }
  }

  if (finalBalances.alice !== expectedFinal.alice) {
    return {
      passed: false,
      message: `finalBalances.alice should be ${expectedFinal.alice} after three off-chain payments.`,
    }
  }

  if (finalBalances.bob !== expectedFinal.bob) {
    return {
      passed: false,
      message: `finalBalances.bob should be ${expectedFinal.bob}, capacity is conserved on every update.`,
    }
  }

  if (capacity !== expectedCapacity) {
    return {
      passed: false,
      message: `capacity should stay ${expectedCapacity}, off-chain payments redistribute sats but never create or destroy them.`,
    }
  }

  if (netChange !== expectedNetChange) {
    return {
      passed: false,
      message: `aliceNetChange should be ${expectedNetChange} (Alice sent 150,000 and received 30,000).`,
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You updated channel balances correctly, capacity conserved, sats moved off-chain.',
  }
}

export const paymentChannelsExercise: ExerciseConfig = {
  id: 'ch15-payment-channels',
  chapterSlug: 'payment-channels',
  starterCode: `// Opening channel: Alice 800,000 sats, Bob 200,000 sats (1M capacity).
const opening = { alice: 800000, bob: 200000 }

const payments = [
  { from: "alice", amount: 50000 },
  { from: "bob", amount: 30000 },
  { from: "alice", amount: 100000 },
]

function applyPayments(balances, paymentList) {
  const state = { ...balances }
  for (const p of paymentList) {
    const to = p.from === "alice" ? "bob" : "alice"
    state[p.from] -= p.amount
    state[to] += p.amount
  }
  return state
}

// TODO: apply all payments and compute capacity + Alice's net change
const finalBalances = applyPayments(opening, payments)
const capacity = 0
const aliceNetChange = 0

return { finalBalances, capacity, aliceNetChange }`,
  validator: validatePaymentChannels,
  hints: [
    'Apply each payment in order: subtract from sender, add to receiver. Capacity = alice + bob and never changes off-chain.',
    'After all three payments Alice sent 150,000 and received 30,000, net change is −120,000. Bob ends with the opposite shift.',
    'Full solution: finalBalances = applyPayments(opening, payments); capacity = opening.alice + opening.bob; aliceNetChange = finalBalances.alice - opening.alice.',
  ],
  xpValue: 120,
}
