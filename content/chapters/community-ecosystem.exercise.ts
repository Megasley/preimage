import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const ECOSYSTEM_MATCHES = {
  'mobile-lsp-wallet': 'breez',
  'self-custodial-mobile': 'phoenix',
  'remote-node-console': 'zeus',
  'lnd-web-dashboard': 'rtl',
  'block-explorer': 'mempool',
  'lightweight-accounts': 'lnbits',
  'submarine-swaps': 'boltz',
} as const

export type EcosystemCategory = keyof typeof ECOSYSTEM_MATCHES
export type EcosystemProject = (typeof ECOSYSTEM_MATCHES)[EcosystemCategory]

export const PROJECT_DESCRIPTIONS: Record<EcosystemProject, string> = {
  breez: 'Mobile Lightning wallet with LSP-backed inbound liquidity',
  phoenix: 'Self-custodial mobile wallet without running your own node',
  zeus: 'Remote control console for an LND node from mobile',
  rtl: 'Ride The Lightning, web dashboard for LND operators',
  mempool: 'Block explorer and mempool visualizer used by developers',
  lnbits: 'Lightweight accounts system for merchants and hack projects',
  boltz: 'Submarine swaps between on-chain Bitcoin and Lightning',
}

export function matchProject(category: EcosystemCategory): EcosystemProject {
  return ECOSYSTEM_MATCHES[category]
}

export function projectsByType(type: 'wallet' | 'infra' | 'tooling'): EcosystemProject[] {
  const groups: Record<string, EcosystemProject[]> = {
    wallet: ['breez', 'phoenix', 'zeus'],
    infra: ['mempool', 'boltz'],
    tooling: ['rtl', 'lnbits'],
  }
  return groups[type] ?? []
}

export type CommunityEcosystemResult = {
  matches?: Record<string, string>
  walletProjects?: string[]
  infraProjects?: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates ecosystem project matching. */
export function validateCommunityEcosystem(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with matches, walletProjects, and infraProjects.',
    }
  }

  const result = executionResult as CommunityEcosystemResult
  const { matches, walletProjects, infraProjects } = result

  if (!isRecord(matches)) {
    return {
      passed: false,
      message: 'Return matches, an object mapping each category to an ecosystem project.',
    }
  }

  const expectedKeys = Object.keys(ECOSYSTEM_MATCHES)
  const missing = expectedKeys.filter((key) => typeof matches[key] !== 'string')
  if (missing.length > 0) {
    return {
      passed: false,
      message: `matches is missing keys: ${missing.join(', ')}.`,
    }
  }

  const wrong = expectedKeys.filter(
    (key) => matches[key] !== ECOSYSTEM_MATCHES[key as EcosystemCategory]
  )
  if (wrong.length > 0) {
    return {
      passed: false,
      message: `Incorrect project for: ${wrong.join(', ')}. Match each description to the right tool.`,
    }
  }

  const expectedWallets = projectsByType('wallet').sort()
  const walletsSorted = [...(walletProjects ?? [])].sort()
  if (!Array.isArray(walletProjects) || !arraysEqual(walletsSorted, expectedWallets)) {
    return {
      passed: false,
      message: `walletProjects should be ${JSON.stringify(expectedWallets)}, Breez, Phoenix, and Zeus.`,
    }
  }

  const expectedInfra = projectsByType('infra').sort()
  const infraSorted = [...(infraProjects ?? [])].sort()
  if (!Array.isArray(infraProjects) || !arraysEqual(infraSorted, expectedInfra)) {
    return {
      passed: false,
      message: `infraProjects should be ${JSON.stringify(expectedInfra)}, Mempool and Boltz.`,
    }
  }

  return {
    passed: true,
    message: 'Nice work! You mapped Lightning ecosystem projects to their roles.',
  }
}

export const communityEcosystemExercise: ExerciseConfig = {
  id: 'ch29-community-ecosystem',
  chapterSlug: 'community-ecosystem',
  starterCode: `// Match each category to the right project (data provided, do not edit).
const categories = {
  "mobile-lsp-wallet": "breez",
  "self-custodial-mobile": "phoenix",
  "remote-node-console": "zeus",
  "lnd-web-dashboard": "rtl",
  "block-explorer": "mempool",
  "lightweight-accounts": "lnbits",
  "submarine-swaps": "boltz",
}

function projectsByType(type) {
  const groups = {
    wallet: ["breez", "phoenix", "zeus"],
    infra: ["mempool", "boltz"],
    tooling: ["rtl", "lnbits"],
  }
  return groups[type] ?? []
}

// TODO: copy categories into matches; derive walletProjects and infraProjects
const matches = {}
const walletProjects = []
const infraProjects = []

return { matches, walletProjects, infraProjects }`,
  validator: validateCommunityEcosystem,
  hints: [
    'Breez = LSP mobile, Phoenix = self-custodial mobile, Zeus = remote LND, RTL = LND dashboard, Mempool = explorer, LNBits = accounts, Boltz = swaps.',
    'matches = { ...categories }. walletProjects = projectsByType("wallet").sort(). infraProjects = projectsByType("infra").sort().',
    'Full solution: const matches = { ...categories }; const walletProjects = projectsByType("wallet").sort(); const infraProjects = projectsByType("infra").sort(); return { matches, walletProjects, infraProjects }.',
  ],
  xpValue: 80,
}
