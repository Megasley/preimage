import { describe, it, expect } from 'vitest'
import {
  validateMiningRewards,
  blockSubsidySats,
  halvingsAtHeight,
  HALVING_INTERVAL,
  MAX_HALVINGS,
} from '@/content/chapters/mining-rewards.exercise'

const VALID_RESULT = {
  subsidyAtGenesis: blockSubsidySats(0),
  subsidyAtFirstHalving: blockSubsidySats(210_000),
  subsidyAtThirdHalving: blockSubsidySats(630_000),
  halvingsAt630000: halvingsAtHeight(630_000),
  subsidyExhausted: blockSubsidySats(HALVING_INTERVAL * MAX_HALVINGS) === 0,
}

describe('Chapter 10: Mining rewards validator', () => {
  it('passes when halving calculations are correct', () => {
    const result = validateMiningRewards('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong genesis subsidy', () => {
    const result = validateMiningRewards('code', {
      ...VALID_RESULT,
      subsidyAtGenesis: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/subsidyAtGenesis/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateMiningRewards('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect first halving subsidy', () => {
    const result = validateMiningRewards('code', {
      ...VALID_RESULT,
      subsidyAtFirstHalving: 5_000_000_000,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/subsidyAtFirstHalving/i)
  })

  it('rejects wrong halvingsAt630000', () => {
    const result = validateMiningRewards('code', {
      ...VALID_RESULT,
      halvingsAt630000: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/halvingsAt630000/i)
  })
})
