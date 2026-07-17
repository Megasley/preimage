import { describe, it, expect } from 'vitest'
import {
  validateLightningArchitecture,
  LN_STACK_LAYERS,
} from '@/content/chapters/lightning-architecture.exercise'

const VALID_RESULT = {
  stackOrder: [...LN_STACK_LAYERS],
}

describe('Chapter 14: Lightning architecture validator', () => {
  it('passes when stack layers are ordered correctly', () => {
    const result = validateLightningArchitecture('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong layer order', () => {
    const result = validateLightningArchitecture('code', {
      stackOrder: ['lightning-apps', 'bitcoin-blockchain'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/stackOrder|bitcoin-blockchain/i)
  })

  it('fails gracefully on empty code', () => {
    const result = validateLightningArchitecture('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects wrong number of layers', () => {
    const result = validateLightningArchitecture('code', {
      stackOrder: ['bitcoin-blockchain', 'funding-transaction'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/7 layers/i)
  })

  it('rejects missing stackOrder array', () => {
    const result = validateLightningArchitecture('code', {})
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/stackOrder/i)
  })
})
