import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const REQUIRED_FLAGS = ['regtest=1', 'server=1', 'rpcuser=dev', 'rpcpassword=devpass']
export const STARTUP_ORDER = ['install', 'configure', 'start-daemon', 'generate-blocks']
export const REGTEST_CLI = [
  'bitcoin-cli -regtest getblockchaininfo',
  'bitcoin-cli -regtest generatetoaddress 101 $(bitcoin-cli -regtest getnewaddress)',
  'bitcoin-cli -regtest getbalance',
] as const

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

export function validateBitcoinCore(_code: string, result: unknown): ValidatorResult {
  if (!isRecord(result)) {
    return { passed: false, message: 'Return { configFlags, startupOrder, regtestCommands }.' }
  }
  const { configFlags, startupOrder, regtestCommands } = result as {
    configFlags?: string[]
    startupOrder?: string[]
    regtestCommands?: string[]
  }

  if (!Array.isArray(configFlags)) {
    return { passed: false, message: 'Return configFlags as an array of bitcoin.conf lines.' }
  }
  for (const flag of REQUIRED_FLAGS) {
    if (!configFlags.includes(flag)) {
      return { passed: false, message: `Missing required flag: ${flag}` }
    }
  }
  if (!Array.isArray(startupOrder) || startupOrder.join(',') !== STARTUP_ORDER.join(',')) {
    return { passed: false, message: 'startupOrder: install → configure → start-daemon → generate-blocks.' }
  }

  if (!Array.isArray(regtestCommands) || regtestCommands.length !== REGTEST_CLI.length) {
    return {
      passed: false,
      message: 'regtestCommands should list three bitcoin-cli -regtest recipes (info, mine 101 blocks, balance).',
    }
  }
  for (let i = 0; i < REGTEST_CLI.length; i++) {
    if (regtestCommands[i] !== REGTEST_CLI[i]) {
      return {
        passed: false,
        message: `regtestCommands[${i}] should be: ${REGTEST_CLI[i]}`,
      }
    }
  }

  return {
    passed: true,
    message: 'Nice work! Regtest config, startup flow, and the classic 101-block coinbase maturity recipe.',
  }
}

export const bitcoinCoreExercise: ExerciseConfig = {
  id: 'ch05-bitcoin-core',
  chapterSlug: 'bitcoin-core',
  starterCode: `// Mastering Bitcoin: local regtest node setup
const configFlags = [
  "regtest=1",
  // add: server, rpcuser, rpcpassword
]

const startupOrder = [
  "install",
  // order: configure, start-daemon, generate-blocks
]

// After bitcoind is running, which CLI commands unlock spendable regtest coins?
const regtestCommands = [
  "", // getblockchaininfo
  "", // generatetoaddress 101 blocks
  "", // getbalance
]

return { configFlags, startupOrder, regtestCommands }`,
  validator: validateBitcoinCore,
  hints: [
    'You need regtest mode, RPC server enabled, and credentials: server=1, rpcuser=dev, rpcpassword=devpass.',
    'After install, configure bitcoin.conf, start bitcoind, then generate blocks to get regtest coins.',
    'CLI: bitcoin-cli -regtest getblockchaininfo; generatetoaddress 101 $(getnewaddress); getbalance.',
  ],
  xpValue: 120,
}
