import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const WALLET_FLOW = [
  'load-keys',
  'connect-node',
  'sync-state',
  'create-or-pay-invoice',
  'handle-settlement',
  'persist-backup',
] as const

export type WalletStep = (typeof WALLET_FLOW)[number]

export const STEP_DESCRIPTIONS: Record<WalletStep, string> = {
  'load-keys': 'Generate or restore wallet keys and node identity',
  'connect-node': 'Connect to a peer, LSP, or hosted Lightning backend',
  'sync-state': 'Sync channel balances and pending HTLC state',
  'create-or-pay-invoice': 'Issue a BOLT11 invoice or pay an outgoing invoice',
  'handle-settlement': 'Capture preimage on receive or confirm payment on send',
  'persist-backup': 'Persist wallet state and channel backups safely',
}

export function isValidWalletFlow(steps: string[]): boolean {
  return (
    steps.length === WALLET_FLOW.length &&
    WALLET_FLOW.every((step, i) => steps[i] === step)
  )
}

export function stepIndex(step: WalletStep): number {
  return WALLET_FLOW.indexOf(step)
}

export type WalletsIntegrationsResult = {
  integrationFlow?: string[]
  firstStep?: string
  settlementStep?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates wallet integration flow ordering. */
export function validateWalletsIntegrations(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with integrationFlow, firstStep, and settlementStep.',
    }
  }

  const result = executionResult as WalletsIntegrationsResult
  const { integrationFlow, firstStep, settlementStep } = result

  if (!Array.isArray(integrationFlow) || integrationFlow.length === 0) {
    return {
      passed: false,
      message: 'Return integrationFlow, the six wallet integration steps in order.',
    }
  }

  if (!arraysEqual(integrationFlow, [...WALLET_FLOW])) {
    return {
      passed: false,
      message:
        'integrationFlow should be: load-keys → connect-node → sync-state → create-or-pay-invoice → handle-settlement → persist-backup.',
    }
  }

  if (firstStep !== WALLET_FLOW[0]) {
    return {
      passed: false,
      message: `firstStep should be "${WALLET_FLOW[0]}", keys come before networking.`,
    }
  }

  if (settlementStep !== 'handle-settlement') {
    return {
      passed: false,
      message: 'settlementStep should be "handle-settlement", after creating or paying an invoice.',
    }
  }

  return {
    passed: true,
    message: 'Nice work! You ordered the wallet integration flow correctly.',
  }
}

export const walletsIntegrationsExercise: ExerciseConfig = {
  id: 'ch24-wallets-integrations',
  chapterSlug: 'wallets-integrations',
  starterCode: `// Order the six wallet integration steps (strings provided).
const steps = {
  loadKeys: "load-keys",
  connectNode: "connect-node",
  syncState: "sync-state",
  createOrPay: "create-or-pay-invoice",
  handleSettlement: "handle-settlement",
  persistBackup: "persist-backup",
}

// TODO: build integrationFlow in the correct order
const integrationFlow = []

return {
  integrationFlow,
  firstStep: integrationFlow[0],
  settlementStep: "handle-settlement",
}`,
  validator: validateWalletsIntegrations,
  hints: [
    'Keys first, then connect, then sync, you cannot invoice accurately before state is current.',
    'integrationFlow = [steps.loadKeys, steps.connectNode, steps.syncState, steps.createOrPay, steps.handleSettlement, steps.persistBackup].',
    'Full solution: const integrationFlow = ["load-keys", "connect-node", "sync-state", "create-or-pay-invoice", "handle-settlement", "persist-backup"]; return { integrationFlow, firstStep: integrationFlow[0], settlementStep: "handle-settlement" }.',
  ],
  xpValue: 120,
}
