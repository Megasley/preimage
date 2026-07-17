import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const APP_FLOW = [
  'init-wallet',
  'enter-amount',
  'create-invoice',
  'render-qr',
  'poll-payment-status',
  'confirm-and-receipt',
] as const

export type AppStep = (typeof APP_FLOW)[number]

export const STEP_LABELS: Record<AppStep, string> = {
  'init-wallet': 'Connect wallet and verify sync',
  'enter-amount': 'Merchant enters amount in sats',
  'create-invoice': 'Create BOLT11 invoice tied to order ID',
  'render-qr': 'Display QR and payment string',
  'poll-payment-status': 'Poll or subscribe until paid or timeout',
  'confirm-and-receipt': 'Store preimage and show receipt',
}

export function isValidAppFlow(steps: string[]): boolean {
  return (
    steps.length === APP_FLOW.length && APP_FLOW.every((step, i) => steps[i] === step)
  )
}

export function invoiceStepIndex(): number {
  return APP_FLOW.indexOf('create-invoice')
}

export type BuildLightningAppResult = {
  appFlow?: string[]
  invoiceStep?: string
  finalStep?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates capstone POS app flow pseudocode. */
export function validateBuildLightningApp(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with appFlow, invoiceStep, and finalStep.',
    }
  }

  const result = executionResult as BuildLightningAppResult
  const { appFlow, invoiceStep, finalStep } = result

  if (!Array.isArray(appFlow) || appFlow.length === 0) {
    return {
      passed: false,
      message: 'Return appFlow, the six capstone POS steps in order.',
    }
  }

  if (!arraysEqual(appFlow, [...APP_FLOW])) {
    return {
      passed: false,
      message:
        'appFlow should be: init-wallet → enter-amount → create-invoice → render-qr → poll-payment-status → confirm-and-receipt.',
    }
  }

  if (invoiceStep !== 'create-invoice') {
    return {
      passed: false,
      message: 'invoiceStep should be "create-invoice", after amount entry, before QR display.',
    }
  }

  if (finalStep !== 'confirm-and-receipt') {
    return {
      passed: false,
      message: 'finalStep should be "confirm-and-receipt", settlement confirmation ends the sale.',
    }
  }

  return {
    passed: true,
    message: 'Nice work! You ordered the capstone Lightning POS application flow.',
  }
}

export const buildLightningAppExercise: ExerciseConfig = {
  id: 'ch27-build-lightning-app',
  chapterSlug: 'build-lightning-app',
  starterCode: `// Order the POS capstone pseudocode steps.
const steps = {
  initWallet: "init-wallet",
  enterAmount: "enter-amount",
  createInvoice: "create-invoice",
  renderQr: "render-qr",
  pollStatus: "poll-payment-status",
  confirmReceipt: "confirm-and-receipt",
}

// TODO: build appFlow in the correct order
const appFlow = []

return {
  appFlow,
  invoiceStep: steps.createInvoice,
  finalStep: appFlow[appFlow.length - 1],
}`,
  validator: validateBuildLightningApp,
  hints: [
    'Wallet init first, merchant enters amount, then invoice + QR, poll for payment, confirm with receipt.',
    'appFlow = [steps.initWallet, steps.enterAmount, steps.createInvoice, steps.renderQr, steps.pollStatus, steps.confirmReceipt].',
    'Full solution: const appFlow = ["init-wallet", "enter-amount", "create-invoice", "render-qr", "poll-payment-status", "confirm-and-receipt"]; return { appFlow, invoiceStep: "create-invoice", finalStep: "confirm-and-receipt" }.',
  ],
  xpValue: 200,
}
