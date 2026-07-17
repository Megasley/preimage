import { describe, it, expect } from 'vitest'
import {
  validateHtlcs,
  evaluateAllHtlcs,
  HTLC_SCENARIOS,
  toyHash,
} from '@/content/chapters/htlcs.exercise'

const VALID_RESULT = {
  evaluations: evaluateAllHtlcs(HTLC_SCENARIOS),
}

describe('Chapter 17: HTLCs validator', () => {
  it('passes when all HTLC scenarios are evaluated correctly', () => {
    const result = validateHtlcs('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails when valid-claim is marked unclaimable', () => {
    const evaluations = evaluateAllHtlcs(HTLC_SCENARIOS)
    evaluations[0] = { ...evaluations[0], claimable: false }
    const result = validateHtlcs('code', { evaluations })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/valid-claim/i)
  })

  it('fails gracefully on empty code', () => {
    const result = validateHtlcs('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects wrong evaluation count', () => {
    const result = validateHtlcs('code', { evaluations: [] })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/3 entries/i)
  })

  it('toyHash produces expected digest for secret42', () => {
    expect(toyHash('secret42')).toBe('3862692e')
  })
})
