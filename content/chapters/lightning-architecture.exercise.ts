import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

/** Lightning stack layers from bottom (Bitcoin) to top (applications). */
export const LN_STACK_LAYERS = [
  'bitcoin-blockchain',
  'funding-transaction',
  'commitment-transactions',
  'htlc-scripts',
  'routing-protocol',
  'bolt-payments',
  'lightning-apps',
] as const

export type LnLayer = (typeof LN_STACK_LAYERS)[number]

export type LightningArchitectureResult = {
  stackOrder?: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates LN stack layer ordering. */
export function validateLightningArchitecture(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with stackOrder, an array of layer names bottom to top.',
    }
  }

  const { stackOrder } = executionResult as LightningArchitectureResult

  if (!Array.isArray(stackOrder) || stackOrder.length === 0) {
    return {
      passed: false,
      message: 'Return stackOrder, order the seven Lightning layers from Bitcoin base to apps.',
    }
  }

  if (stackOrder.length !== LN_STACK_LAYERS.length) {
    return {
      passed: false,
      message: `stackOrder should have ${LN_STACK_LAYERS.length} layers, one for each level of the stack.`,
    }
  }

  if (!arraysEqual(stackOrder, LN_STACK_LAYERS)) {
    return {
      passed: false,
      message:
        'stackOrder should run: bitcoin-blockchain → funding-transaction → commitment-transactions → htlc-scripts → routing-protocol → bolt-payments → lightning-apps.',
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You ordered the Lightning stack from on-chain settlement up to user-facing apps.',
  }
}

export const lightningArchitectureExercise: ExerciseConfig = {
  id: 'ch14-lightning-architecture',
  chapterSlug: 'lightning-architecture',
  starterCode: `// Order the Lightning Network stack from bottom (Bitcoin) to top (apps).
// Use exactly these layer ids, rearrange into the correct order.
const layers = [
  "bolt-payments",
  "htlc-scripts",
  "lightning-apps",
  "bitcoin-blockchain",
  "routing-protocol",
  "funding-transaction",
  "commitment-transactions",
]

// TODO: bottom = Bitcoin enforcement, top = wallets & merchants
const stackOrder = []

return { stackOrder }`,
  validator: validateLightningArchitecture,
  hints: [
    'Lightning is built on Bitcoin: the base chain is always the bottom layer. Funding opens the channel; commitment updates move balances off-chain.',
    'HTLC scripts sit above commitment state so payments can hop. Routing gossips the graph; BOLT messages define invoices and wire formats; apps sit on top.',
    'Full solution: stackOrder = ["bitcoin-blockchain", "funding-transaction", "commitment-transactions", "htlc-scripts", "routing-protocol", "bolt-payments", "lightning-apps"].',
  ],
  xpValue: 100,
}
