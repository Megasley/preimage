import { describe, it, expect } from 'vitest'
import { validateBitcoinArchitecture } from '@/content/chapters/bitcoin-architecture.exercise'

const VALID = {
  layerOrder: ['application', 'network', 'consensus', 'data'],
  componentLayers: {
    wallet: 'application',
    'p2p-gossip': 'network',
    proofOfWork: 'consensus',
    utxoSet: 'data',
    blockChain: 'data',
  },
}

describe('Chapter 4: Bitcoin architecture validator', () => {
  it('passes with correct layer mapping', () => {
    expect(validateBitcoinArchitecture('code', VALID).passed).toBe(true)
  })

  it('fails on wrong layer order', () => {
    const result = validateBitcoinArchitecture('code', {
      ...VALID,
      layerOrder: ['data', 'consensus', 'network', 'application'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/layerOrder/i)
  })

  it('fails when wallet mapped to wrong layer', () => {
    const result = validateBitcoinArchitecture('code', {
      ...VALID,
      componentLayers: { ...VALID.componentLayers, wallet: 'network' },
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/wallet/i)
  })
})
