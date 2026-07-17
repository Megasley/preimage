import { describe, it, expect } from 'vitest'
import { validateNodeInteraction } from '@/content/chapters/node-interaction.exercise'

const VALID = {
  getNewAddressRpc: {
    jsonrpc: '2.0',
    method: 'getnewaddress',
    params: ['preimage'],
    id: 1,
  },
  getBlockchainInfoRpc: {
    jsonrpc: '2.0',
    method: 'getblockchaininfo',
    params: [],
    id: 2,
  },
}

describe('Chapter 6: Node interaction validator', () => {
  it('passes with valid JSON-RPC requests', () => {
    expect(validateNodeInteraction('code', VALID).passed).toBe(true)
  })

  it('fails on wrong getnewaddress method', () => {
    const result = validateNodeInteraction('code', {
      ...VALID,
      getNewAddressRpc: { ...VALID.getNewAddressRpc, method: 'getbalance' },
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/getnewaddress/i)
  })

  it('fails on wrong getnewaddress params', () => {
    const result = validateNodeInteraction('code', {
      ...VALID,
      getNewAddressRpc: { ...VALID.getNewAddressRpc, params: [] },
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/getNewAddressRpc/i)
  })

  it('fails on wrong getblockchaininfo method', () => {
    const result = validateNodeInteraction('code', {
      ...VALID,
      getBlockchainInfoRpc: { ...VALID.getBlockchainInfoRpc, method: 'getnetworkinfo' },
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/getblockchaininfo/i)
  })
})
