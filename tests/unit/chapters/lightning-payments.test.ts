import { describe, it, expect } from 'vitest'
import {
  validateLightningPayments,
  PAYMENT_FLOW_STEPS,
} from '@/content/chapters/lightning-payments.exercise'

const VALID_RESULT = {
  flowOrder: [...PAYMENT_FLOW_STEPS],
}

describe('Chapter 21: Lightning payments validator', () => {
  it('passes when payment flow steps are ordered correctly', () => {
    const result = validateLightningPayments('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with helpful message on wrong step order', () => {
    const result = validateLightningPayments('code', {
      flowOrder: ['settle-balances', 'decode-invoice'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/flowOrder/i)
  })

  it('fails gracefully on empty code', () => {
    const result = validateLightningPayments('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects wrong number of steps', () => {
    const result = validateLightningPayments('code', {
      flowOrder: ['decode-invoice', 'find-route'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/6 steps/i)
  })

  it('rejects missing flowOrder', () => {
    const result = validateLightningPayments('code', {})
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/flowOrder/i)
  })
})
