import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export type NodeChannel = {
  peer: string
  localBalance: number
  remoteBalance: number
}

export const NODE_CHANNELS: NodeChannel[] = [
  { peer: 'bob', localBalance: 500_000, remoteBalance: 100_000 },
  { peer: 'carol', localBalance: 50_000, remoteBalance: 450_000 },
  { peer: 'dave', localBalance: 0, remoteBalance: 1_000_000 },
]

export const PAYMENT_AMOUNT = 80_000

export function outboundBalance(channel: NodeChannel): number {
  return channel.localBalance
}

export function inboundCapacity(channel: NodeChannel): number {
  return channel.remoteBalance
}

export function findOutboundChannel(
  channels: NodeChannel[],
  amount: number
): string | null {
  const match = channels.find((c) => outboundBalance(c) >= amount)
  return match?.peer ?? null
}

export function totalInbound(channels: NodeChannel[]): number {
  return channels.reduce((sum, c) => sum + inboundCapacity(c), 0)
}

export function totalOutbound(channels: NodeChannel[]): number {
  return channels.reduce((sum, c) => sum + outboundBalance(c), 0)
}

export type LiquidityResult = {
  paymentAmount?: number
  outboundChannel?: string | null
  totalOutbound?: number
  totalInbound?: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Exported for unit tests, validates inbound/outbound liquidity puzzle. */
export function validateLiquidity(userCode: string, executionResult: unknown): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message:
        'Return an object with paymentAmount, outboundChannel, totalOutbound, and totalInbound.',
    }
  }

  const result = executionResult as LiquidityResult
  const expectedChannel = findOutboundChannel(NODE_CHANNELS, PAYMENT_AMOUNT)
  const expectedOutbound = totalOutbound(NODE_CHANNELS)
  const expectedInbound = totalInbound(NODE_CHANNELS)

  if (result.paymentAmount !== PAYMENT_AMOUNT) {
    return {
      passed: false,
      message: `paymentAmount should be ${PAYMENT_AMOUNT}, the payment you need to send.`,
    }
  }

  if (result.outboundChannel !== expectedChannel) {
    return {
      passed: false,
      message: `outboundChannel should be "${expectedChannel}", only the bob channel has ≥ ${PAYMENT_AMOUNT} sats outbound (local balance).`,
    }
  }

  if (result.totalOutbound !== expectedOutbound) {
    return {
      passed: false,
      message: `totalOutbound should be ${expectedOutbound}, sum local balances across all channels.`,
    }
  }

  if (result.totalInbound !== expectedInbound) {
    return {
      passed: false,
      message: `totalInbound should be ${expectedInbound}, sum remote balances (what peers can send you).`,
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You matched outbound liquidity to a channel and totaled inbound capacity.',
  }
}

export const liquidityExercise: ExerciseConfig = {
  id: 'ch19-liquidity',
  chapterSlug: 'liquidity',
  starterCode: `// Your node's channels: local = outbound (you can send), remote = inbound (you can receive)
const channels = [
  { peer: "bob", localBalance: 500000, remoteBalance: 100000 },
  { peer: "carol", localBalance: 50000, remoteBalance: 450000 },
  { peer: "dave", localBalance: 0, remoteBalance: 1000000 },
]

const paymentAmount = 80000

function findChannel(amount) {
  // TODO: return peer name of first channel with localBalance >= amount, or null
  return null
}

function sumLocal(chs) {
  return chs.reduce((s, c) => s + c.localBalance, 0)
}

function sumRemote(chs) {
  return chs.reduce((s, c) => s + c.remoteBalance, 0)
}

const outboundChannel = findChannel(paymentAmount)
const totalOutbound = sumLocal(channels)
const totalInbound = sumRemote(channels)

return { paymentAmount, outboundChannel, totalOutbound, totalInbound }`,
  validator: validateLiquidity,
  hints: [
    'Outbound liquidity is localBalance, sats you can send. Carol has 50,000; only bob (500,000) can fund an 80,000-sat payment.',
    'totalOutbound = sum of all local balances. totalInbound = sum of all remote balances.',
    'Full solution: outboundChannel = "bob"; totalOutbound = 550000; totalInbound = 1550000.',
  ],
  xpValue: 120,
}
