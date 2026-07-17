import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export const RPC_METHOD = 'getblockchaininfo'
export const RPC_ID = 'preimage-ch13'
export const RPC_PARAMS: unknown[] = []

export type CoreRpcResult = {
  jsonrpc?: string
  id?: string
  method?: string
  params?: unknown[]
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Exported for unit tests, validates the JSON-RPC request exercise. */
export function validateCoreRpcScripts(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return a JSON-RPC object with jsonrpc, id, method, and params.',
    }
  }

  const result = executionResult as CoreRpcResult

  if (result.jsonrpc !== '2.0') {
    return {
      passed: false,
      message: 'jsonrpc must be "2.0", the JSON-RPC version Bitcoin Core expects.',
    }
  }

  if (result.id !== RPC_ID) {
    return {
      passed: false,
      message: `id should be "${RPC_ID}", use the provided request id constant.`,
    }
  }

  if (result.method !== RPC_METHOD) {
    return {
      passed: false,
      message: `method should be "${RPC_METHOD}", fetch chain summary state from Core.`,
    }
  }

  if (!Array.isArray(result.params)) {
    return {
      passed: false,
      message: 'params must be an array (empty for getblockchaininfo).',
    }
  }

  if (result.params.length !== 0) {
    return {
      passed: false,
      message: 'params should be [], getblockchaininfo takes no arguments.',
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You built a valid JSON-RPC request ready to POST to Bitcoin Core.',
  }
}

export const coreRpcScriptsExercise: ExerciseConfig = {
  id: 'ch13-core-rpc-scripts',
  chapterSlug: 'core-rpc-scripts',
  starterCode: `// Build a JSON-RPC 2.0 request for Bitcoin Core
const requestId = "preimage-ch13"
const method = "getblockchaininfo"

// TODO: return the full RPC envelope
return {
  jsonrpc: "",
  id: "",
  method: "",
  params: null,
}`,
  validator: validateCoreRpcScripts,
  hints: [
    'JSON-RPC requests always include jsonrpc: "2.0", an id, a method string, and a params array.',
    'getblockchaininfo takes no parameters, params should be an empty array [].',
    'Full solution: return { jsonrpc: "2.0", id: requestId, method, params: [] }.',
  ],
  xpValue: 150,
}
