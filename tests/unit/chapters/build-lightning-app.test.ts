import { describe, it, expect } from 'vitest'
import {
  validateBuildLightningApp,
  APP_FLOW,
  isValidAppFlow,
  invoiceStepIndex,
} from '@/content/chapters/build-lightning-app.exercise'

const VALID_RESULT = {
  appFlow: [...APP_FLOW],
  invoiceStep: 'create-invoice',
  finalStep: 'confirm-and-receipt',
}

describe('Chapter 27: Build Lightning app validator', () => {
  it('passes when capstone app flow is correctly ordered', () => {
    const result = validateBuildLightningApp('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong app flow', () => {
    const result = validateBuildLightningApp('code', {
      ...VALID_RESULT,
      appFlow: ['render-qr', 'init-wallet', 'enter-amount'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/appFlow/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateBuildLightningApp('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects wrong finalStep', () => {
    const result = validateBuildLightningApp('code', {
      ...VALID_RESULT,
      finalStep: 'poll-payment-status',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/finalStep/i)
  })

  it('invoiceStepIndex points to create-invoice', () => {
    expect(invoiceStepIndex()).toBe(2)
    expect(isValidAppFlow([...APP_FLOW])).toBe(true)
  })
})
