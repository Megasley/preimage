import { describe, it, expect } from 'vitest'
import {
  validateLightningPractical,
  simulateLightningPayment,
} from '@/content/chapters/lightning-practical.exercise'

const expected = simulateLightningPayment()

const VALID_RESULT = {
  invoiceValid: expected.invoiceValid,
  amountSat: expected.amountSat,
  outboundChannel: expected.outboundChannel,
  route: expected.route,
  totalFee: expected.totalFee,
  paymentSucceeded: expected.paymentSucceeded,
  summary: expected.summary,
}

describe('Chapter 22: Lightning practical validator', () => {
  it('passes when capstone simulation reports correct failure', () => {
    const result = validateLightningPractical('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails when paymentSucceeded is incorrectly true', () => {
    const result = validateLightningPractical('code', {
      ...VALID_RESULT,
      paymentSucceeded: true,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/paymentSucceeded/i)
  })

  it('fails gracefully on empty code', () => {
    const result = validateLightningPractical('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects wrong route', () => {
    const result = validateLightningPractical('code', {
      ...VALID_RESULT,
      route: ['alice', 'dave'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/route/i)
  })

  it('simulateLightningPayment expects hash mismatch failure', () => {
    expect(expected.paymentSucceeded).toBe(false)
    expect(expected.route).toEqual(['alice', 'bob', 'carol', 'dave'])
    expect(expected.summary).toMatch(/failed/i)
  })
})
