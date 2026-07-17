import { describe, it, expect } from 'vitest'
import {
  validateCoreRpcScripts,
  RPC_ID,
  RPC_METHOD,
} from '@/content/chapters/core-rpc-scripts.exercise'

const VALID_RESULT = {
  jsonrpc: '2.0',
  id: RPC_ID,
  method: RPC_METHOD,
  params: [],
}

describe('Chapter 13: Core RPC scripts validator', () => {
  it('passes when JSON-RPC request is correct', () => {
    const result = validateCoreRpcScripts('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong jsonrpc version', () => {
    const result = validateCoreRpcScripts('code', {
      ...VALID_RESULT,
      jsonrpc: '1.0',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/jsonrpc/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateCoreRpcScripts('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect method name', () => {
    const result = validateCoreRpcScripts('code', {
      ...VALID_RESULT,
      method: 'getblock',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/method/i)
  })

  it('rejects non-empty params for getblockchaininfo', () => {
    const result = validateCoreRpcScripts('code', {
      ...VALID_RESULT,
      params: ['verbose'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/params/i)
  })
})
