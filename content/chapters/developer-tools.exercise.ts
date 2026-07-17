import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const LIGHTNING_STACKS = ['ldk', 'lnd', 'cln'] as const
export type LightningStack = (typeof LIGHTNING_STACKS)[number]

export const USE_CASES = {
  'embedded-mobile-wallet': 'ldk',
  'production-grpc-api': 'lnd',
  'plugin-extensible-node': 'cln',
  'rust-embedded-payments': 'ldk',
  'merchant-microservice': 'lnd',
  'low-resource-vps-node': 'cln',
} as const

export type UseCase = keyof typeof USE_CASES

export const STACK_PROFILES: Record<
  LightningStack,
  { language: string; deployment: string; apiStyle: string }
> = {
  ldk: { language: 'Rust', deployment: 'embedded', apiStyle: 'library' },
  lnd: { language: 'Go', deployment: 'server', apiStyle: 'grpc' },
  cln: { language: 'C', deployment: 'server', apiStyle: 'unix-socket' },
}

export function matchStack(useCase: UseCase): LightningStack {
  return USE_CASES[useCase]
}

export function stacksForDeployment(deployment: string): LightningStack[] {
  return LIGHTNING_STACKS.filter((stack) => STACK_PROFILES[stack].deployment === deployment)
}

export type DeveloperToolsResult = {
  matches?: Record<string, string>
  embeddedStacks?: string[]
  serverStacks?: string[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates LDK/LND/CLN use-case matching. */
export function validateDeveloperTools(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with matches, embeddedStacks, and serverStacks.',
    }
  }

  const result = executionResult as DeveloperToolsResult
  const { matches, embeddedStacks, serverStacks } = result

  if (!isRecord(matches)) {
    return {
      passed: false,
      message: 'Return matches, an object mapping each use case to ldk, lnd, or cln.',
    }
  }

  const expectedKeys = Object.keys(USE_CASES)
  const missing = expectedKeys.filter((key) => typeof matches[key] !== 'string')
  if (missing.length > 0) {
    return {
      passed: false,
      message: `matches is missing keys: ${missing.join(', ')}.`,
    }
  }

  const wrong = expectedKeys.filter((key) => matches[key] !== USE_CASES[key as UseCase])
  if (wrong.length > 0) {
    return {
      passed: false,
      message: `Incorrect stack for: ${wrong.join(', ')}. LDK embeds, LND serves APIs, CLN plugins lean.`,
    }
  }

  const expectedEmbedded = stacksForDeployment('embedded')
  if (!Array.isArray(embeddedStacks) || !arraysEqual(embeddedStacks, expectedEmbedded)) {
    return {
      passed: false,
      message: `embeddedStacks should be ${JSON.stringify(expectedEmbedded)}, stacks with deployment "embedded".`,
    }
  }

  const expectedServer = stacksForDeployment('server').sort()
  const serverSorted = [...(serverStacks ?? [])].sort()
  if (!Array.isArray(serverStacks) || !arraysEqual(serverSorted, expectedServer)) {
    return {
      passed: false,
      message: `serverStacks should be ${JSON.stringify(expectedServer)}, full-node daemons.`,
    }
  }

  return {
    passed: true,
    message: 'Nice work! You matched Lightning stacks to the right integration use cases.',
  }
}

export const developerToolsExercise: ExerciseConfig = {
  id: 'ch23-developer-tools',
  chapterSlug: 'developer-tools',
  starterCode: `// Match each use case to "ldk", "lnd", or "cln" (data provided, do not edit).
const useCases = {
  "embedded-mobile-wallet": "ldk",
  "production-grpc-api": "lnd",
  "plugin-extensible-node": "cln",
  "rust-embedded-payments": "ldk",
  "merchant-microservice": "lnd",
  "low-resource-vps-node": "cln",
}

const profiles = {
  ldk: { language: "Rust", deployment: "embedded", apiStyle: "library" },
  lnd: { language: "Go", deployment: "server", apiStyle: "grpc" },
  cln: { language: "C", deployment: "server", apiStyle: "unix-socket" },
}

function stacksForDeployment(deployment) {
  return Object.keys(profiles).filter((s) => profiles[s].deployment === deployment)
}

// TODO: copy useCases into matches, then derive embeddedStacks and serverStacks
const matches = {}
const embeddedStacks = []
const serverStacks = []

return { matches, embeddedStacks, serverStacks }`,
  validator: validateDeveloperTools,
  hints: [
    'LDK is a library for embedding in apps; LND is the Go daemon with gRPC/REST; CLN is the lean C node with plugins.',
    'Set matches = { ...useCases }. embeddedStacks = stacksForDeployment("embedded"). serverStacks = stacksForDeployment("server").sort().',
    'Full solution: const matches = { ...useCases }; const embeddedStacks = stacksForDeployment("embedded"); const serverStacks = stacksForDeployment("server").sort(); return { matches, embeddedStacks, serverStacks }.',
  ],
  xpValue: 100,
}
