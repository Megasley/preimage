import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const EXPECTED_GETNEWADDRESS = {
  jsonrpc: '2.0',
  method: 'getnewaddress',
  params: ['preimage'],
  id: 1,
} as const

export const EXPECTED_GETBLOCKCHAININFO = {
  jsonrpc: '2.0',
  method: 'getblockchaininfo',
  params: [],
  id: 2,
} as const

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

function rpcMatches(
  actual: Record<string, unknown> | undefined,
  expected: { jsonrpc: string; method: string; params: readonly unknown[]; id: number }
): boolean {
  if (!actual) return false
  return (
    actual.jsonrpc === expected.jsonrpc &&
    actual.method === expected.method &&
    Array.isArray(actual.params) &&
    JSON.stringify(actual.params) === JSON.stringify(expected.params) &&
    actual.id === expected.id
  )
}

export function validateNodeInteraction(_code: string, result: unknown): ValidatorResult {
  if (!isRecord(result)) {
    return { passed: false, message: 'Return { getNewAddressRpc, getBlockchainInfoRpc }.' }
  }
  const { getNewAddressRpc, getBlockchainInfoRpc } = result as {
    getNewAddressRpc?: Record<string, unknown>
    getBlockchainInfoRpc?: Record<string, unknown>
  }

  if (!rpcMatches(getNewAddressRpc, EXPECTED_GETNEWADDRESS)) {
    return {
      passed: false,
      message: 'getNewAddressRpc: jsonrpc "2.0", method "getnewaddress", params ["preimage"], id 1.',
    }
  }

  if (!rpcMatches(getBlockchainInfoRpc, EXPECTED_GETBLOCKCHAININFO)) {
    return {
      passed: false,
      message: 'getBlockchainInfoRpc: jsonrpc "2.0", method "getblockchaininfo", params [], id 2.',
    }
  }

  return {
    passed: true,
    message: 'Nice work! Labeled address creation and chain sync status, core node RPC patterns.',
  }
}

export const nodeInteractionExercise: ExerciseConfig = {
  id: 'ch06-node-interaction',
  chapterSlug: 'node-interaction',
  starterCode: `// Build JSON-RPC requests for Bitcoin Core (Mastering Bitcoin ch. 3)
const getNewAddressRpc = {
  jsonrpc: "2.0",
  method: "",
  params: [],
  id: 1,
}

const getBlockchainInfoRpc = {
  jsonrpc: "2.0",
  method: "",
  params: [],
  id: 2,
}

return { getNewAddressRpc, getBlockchainInfoRpc }`,
  validator: validateNodeInteraction,
  hints: [
    'JSON-RPC needs jsonrpc "2.0", a method name, params array, and numeric id.',
    'getnewaddress with label "preimage". getblockchaininfo with empty params, returns chain, blocks, headers.',
    'getNewAddressRpc = { jsonrpc:"2.0", method:"getnewaddress", params:["preimage"], id:1 }; getBlockchainInfoRpc = { jsonrpc:"2.0", method:"getblockchaininfo", params:[], id:2 }.',
  ],
  xpValue: 120,
}
