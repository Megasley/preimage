import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const PAYMENT_FLOW = [
  'create-invoice',
  'present-payment-request',
  'await-settlement',
  'verify-preimage',
  'fulfill-order-idempotent',
  'emit-webhook',
] as const

export type PaymentStep = (typeof PAYMENT_FLOW)[number]

export const VERIFICATION_CHECKPOINTS = ['verify-preimage', 'fulfill-order-idempotent'] as const

export function isValidPaymentFlow(steps: string[]): boolean {
  return (
    steps.length === PAYMENT_FLOW.length &&
    PAYMENT_FLOW.every((step, i) => steps[i] === step)
  )
}

export function stepsBefore(step: PaymentStep): PaymentStep[] {
  const index = PAYMENT_FLOW.indexOf(step)
  return PAYMENT_FLOW.slice(0, index) as PaymentStep[]
}

export type ApisPaymentFlowsResult = {
  paymentFlow?: string[]
  verificationSteps?: string[]
  idempotencyStep?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates API/webhook payment flow ordering. */
export function validateApisPaymentFlows(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with paymentFlow, verificationSteps, and idempotencyStep.',
    }
  }

  const result = executionResult as ApisPaymentFlowsResult
  const { paymentFlow, verificationSteps, idempotencyStep } = result

  if (!Array.isArray(paymentFlow) || paymentFlow.length === 0) {
    return {
      passed: false,
      message: 'Return paymentFlow, the six API payment handler steps in order.',
    }
  }

  if (!arraysEqual(paymentFlow, [...PAYMENT_FLOW])) {
    return {
      passed: false,
      message:
        'paymentFlow should be: create-invoice → present-payment-request → await-settlement → verify-preimage → fulfill-order-idempotent → emit-webhook.',
    }
  }

  if (
    !Array.isArray(verificationSteps) ||
    !arraysEqual(verificationSteps, [...VERIFICATION_CHECKPOINTS])
  ) {
    return {
      passed: false,
      message:
        'verificationSteps should be ["verify-preimage", "fulfill-order-idempotent"], never trust callbacks blindly.',
    }
  }

  if (idempotencyStep !== 'fulfill-order-idempotent') {
    return {
      passed: false,
      message:
        'idempotencyStep should be "fulfill-order-idempotent", webhooks and polls can retry.',
    }
  }

  return {
    passed: true,
    message: 'Nice work! You sequenced the API and webhook payment flow with proper verification.',
  }
}

export const apisPaymentFlowsExercise: ExerciseConfig = {
  id: 'ch25-apis-payment-flows',
  chapterSlug: 'apis-payment-flows',
  starterCode: `// Order the merchant payment API flow (six steps).
const steps = {
  createInvoice: "create-invoice",
  presentRequest: "present-payment-request",
  awaitSettlement: "await-settlement",
  verifyPreimage: "verify-preimage",
  fulfillOrder: "fulfill-order-idempotent",
  emitWebhook: "emit-webhook",
}

// TODO: build paymentFlow in the correct order
const paymentFlow = []

const verificationSteps = [
  steps.verifyPreimage,
  steps.fulfillOrder,
]

return {
  paymentFlow,
  verificationSteps,
  idempotencyStep: steps.fulfillOrder,
}`,
  validator: validateApisPaymentFlows,
  hints: [
    'Invoice first, present to user, wait for settlement, then verify before fulfilling, webhooks come last.',
    'paymentFlow = [steps.createInvoice, steps.presentRequest, steps.awaitSettlement, steps.verifyPreimage, steps.fulfillOrder, steps.emitWebhook].',
    'Full solution: const paymentFlow = ["create-invoice", "present-payment-request", "await-settlement", "verify-preimage", "fulfill-order-idempotent", "emit-webhook"]; return { paymentFlow, verificationSteps: ["verify-preimage", "fulfill-order-idempotent"], idempotencyStep: "fulfill-order-idempotent" }.',
  ],
  xpValue: 130,
}
