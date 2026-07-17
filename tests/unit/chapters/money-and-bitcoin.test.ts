import { describe, it, expect } from 'vitest'
import {
  validateMoneyAndBitcoin,
  scoreForm,
  propertiesWhereBitcoinBeatsFiat,
  weakestProperty,
} from '@/content/chapters/money-and-bitcoin.exercise'

const VALID_RESULT = {
  evolutionOrder: ['barter', 'commodity', 'representative', 'fiat', 'bitcoin'],
  scores: { fiat: scoreForm('fiat'), bitcoin: scoreForm('bitcoin') },
  bitcoinBeatsFiatOn: propertiesWhereBitcoinBeatsFiat(),
  weakestFiatProperty: weakestProperty('fiat'),
}

describe('Chapter 1: Money & Bitcoin validator', () => {
  it('passes when evolution, scores, and comparisons are correct', () => {
    const result = validateMoneyAndBitcoin('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong evolution order', () => {
    const result = validateMoneyAndBitcoin('code', {
      ...VALID_RESULT,
      evolutionOrder: ['bitcoin', 'fiat', 'barter'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/evolution/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateMoneyAndBitcoin('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect fiat score', () => {
    const result = validateMoneyAndBitcoin('code', {
      ...VALID_RESULT,
      scores: { fiat: 0, bitcoin: scoreForm('bitcoin') },
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/fiat/i)
  })

  it('rejects missing bitcoin advantage properties', () => {
    const result = validateMoneyAndBitcoin('code', {
      ...VALID_RESULT,
      bitcoinBeatsFiatOn: ['portable'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/bitcoinBeatsFiatOn|missing/i)
  })
})
