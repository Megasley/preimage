import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

/** End-to-end Lightning payment flow steps in correct order. */
export const PAYMENT_FLOW_STEPS = [
  'decode-invoice',
  'find-route',
  'create-outgoing-htlc',
  'forward-htlcs',
  'reveal-preimage',
  'settle-balances',
] as const

export type PaymentFlowStep = (typeof PAYMENT_FLOW_STEPS)[number]

export type LightningPaymentsResult = {
  flowOrder?: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates Lightning payment flow ordering. */
export function validateLightningPayments(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with flowOrder, payment steps from QR scan to settlement.',
    }
  }

  const { flowOrder } = executionResult as LightningPaymentsResult

  if (!Array.isArray(flowOrder) || flowOrder.length === 0) {
    return {
      passed: false,
      message: 'Return flowOrder, an array of six payment-flow step ids in sequence.',
    }
  }

  if (flowOrder.length !== PAYMENT_FLOW_STEPS.length) {
    return {
      passed: false,
      message: `flowOrder should have ${PAYMENT_FLOW_STEPS.length} steps, decode through settle.`,
    }
  }

  if (!arraysEqual(flowOrder, PAYMENT_FLOW_STEPS)) {
    return {
      passed: false,
      message:
        'flowOrder should be: decode-invoice → find-route → create-outgoing-htlc → forward-htlcs → reveal-preimage → settle-balances.',
    }
  }

  return {
    passed: true,
    message: 'Nice work! You ordered the full Lightning payment lifecycle correctly.',
  }
}

export const lightningPaymentsExercise: ExerciseConfig = {
  id: 'ch21-lightning-payments',
  chapterSlug: 'lightning-payments',
  starterCode: `// Order the Lightning payment flow from first action to final settlement.
const steps = [
  "reveal-preimage",
  "decode-invoice",
  "settle-balances",
  "forward-htlcs",
  "find-route",
  "create-outgoing-htlc",
]

// TODO: rearrange into the correct payment sequence
const flowOrder = []

return { flowOrder }`,
  validator: validateLightningPayments,
  hints: [
    'Start by decoding the invoice, then find a route before any HTLC is created.',
    'Create the outgoing HTLC, forward through intermediaries, recipient reveals preimage, then all hops settle balances.',
    'Full solution: flowOrder = ["decode-invoice", "find-route", "create-outgoing-htlc", "forward-htlcs", "reveal-preimage", "settle-balances"].',
  ],
  xpValue: 140,
}
