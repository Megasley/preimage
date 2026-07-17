import { describe, it, expect } from 'vitest'
import {
  validateInvoices,
  decodeToyInvoice,
  TOY_INVOICE,
} from '@/content/chapters/invoices.exercise'

const expected = decodeToyInvoice(TOY_INVOICE)

const VALID_RESULT = {
  amountSat: expected.amountSat,
  paymentHash: expected.paymentHash,
  expirySeconds: expected.expirySeconds,
}

describe('Chapter 20: Invoices validator', () => {
  it('passes when invoice fields decode correctly', () => {
    const result = validateInvoices('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails on wrong amount', () => {
    const result = validateInvoices('code', {
      ...VALID_RESULT,
      amountSat: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/amountSat/i)
  })

  it('fails gracefully on empty code', () => {
    const result = validateInvoices('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect payment hash', () => {
    const result = validateInvoices('code', {
      ...VALID_RESULT,
      paymentHash: 'wrong',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/paymentHash/i)
  })

  it('decodeToyInvoice extracts 2500 sats and 3600s expiry', () => {
    expect(expected.amountSat).toBe(2500)
    expect(expected.expirySeconds).toBe(3600)
    expect(expected.paymentHash).toBe('deadbeef00000000')
  })
})
