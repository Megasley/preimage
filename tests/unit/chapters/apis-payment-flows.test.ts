import { describe, it, expect } from 'vitest'
import {
  validateApisPaymentFlows,
  PAYMENT_FLOW,
  isValidPaymentFlow,
  stepsBefore,
} from '@/content/chapters/apis-payment-flows.exercise'

const VALID_RESULT = {
  paymentFlow: [...PAYMENT_FLOW],
  verificationSteps: ['verify-preimage', 'fulfill-order-idempotent'],
  idempotencyStep: 'fulfill-order-idempotent',
}

describe('Chapter 25: APIs & payment flows validator', () => {
  it('passes when payment flow and verification steps are correct', () => {
    const result = validateApisPaymentFlows('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong payment flow', () => {
    const result = validateApisPaymentFlows('code', {
      ...VALID_RESULT,
      paymentFlow: ['emit-webhook', 'create-invoice'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/paymentFlow/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateApisPaymentFlows('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects missing verification checkpoints', () => {
    const result = validateApisPaymentFlows('code', {
      ...VALID_RESULT,
      verificationSteps: ['verify-preimage'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/verificationSteps/i)
  })

  it('stepsBefore returns prior steps for fulfill-order-idempotent', () => {
    expect(stepsBefore('fulfill-order-idempotent')).toEqual([
      'create-invoice',
      'present-payment-request',
      'await-settlement',
      'verify-preimage',
    ])
    expect(isValidPaymentFlow([...PAYMENT_FLOW])).toBe(true)
  })
})
