import { describe, it, expect } from 'vitest'
import {
  validateCommitmentRevocation,
  analyzeBroadcast,
  CHANNEL_HISTORY,
  BROADCAST_VERSION,
} from '@/content/chapters/commitment-revocation.exercise'

const expected = analyzeBroadcast(CHANNEL_HISTORY, BROADCAST_VERSION)

const VALID_RESULT = {
  broadcastVersion: BROADCAST_VERSION,
  isRevoked: expected.isRevoked,
  penaltyEligible: expected.penaltyEligible,
  honestVersion: expected.honestVersion,
}

describe('Chapter 16: Commitment revocation validator', () => {
  it('passes when revoked broadcast is detected correctly', () => {
    const result = validateCommitmentRevocation('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails when isRevoked is false for a revoked state', () => {
    const result = validateCommitmentRevocation('code', {
      ...VALID_RESULT,
      isRevoked: false,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/revoked/i)
  })

  it('fails gracefully on empty code', () => {
    const result = validateCommitmentRevocation('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects wrong honest version', () => {
    const result = validateCommitmentRevocation('code', {
      ...VALID_RESULT,
      honestVersion: 1,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/honestVersion/i)
  })

  it('rejects missing penalty eligibility', () => {
    const result = validateCommitmentRevocation('code', {
      ...VALID_RESULT,
      penaltyEligible: false,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/penalty/i)
  })
})
