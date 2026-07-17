import { describe, it, expect } from 'vitest'
import {
  validatePaymentChannels,
  applyChannelPayments,
  OPENING_BALANCES,
  CHANNEL_PAYMENTS,
  channelCapacity,
  aliceNetChange,
} from '@/content/chapters/payment-channels.exercise'

const expectedFinal = applyChannelPayments(OPENING_BALANCES, CHANNEL_PAYMENTS)

const VALID_RESULT = {
  finalBalances: expectedFinal,
  capacity: channelCapacity(OPENING_BALANCES),
  aliceNetChange: aliceNetChange(OPENING_BALANCES, expectedFinal),
}

describe('Chapter 15: Payment channels validator', () => {
  it('passes when balances, capacity, and net change are correct', () => {
    const result = validatePaymentChannels('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails on incorrect alice balance', () => {
    const result = validatePaymentChannels('code', {
      ...VALID_RESULT,
      finalBalances: { alice: 0, bob: expectedFinal.bob },
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/alice/i)
  })

  it('fails gracefully on empty code', () => {
    const result = validatePaymentChannels('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects wrong capacity', () => {
    const result = validatePaymentChannels('code', {
      ...VALID_RESULT,
      capacity: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/capacity/i)
  })

  it('rejects incorrect alice net change', () => {
    const result = validatePaymentChannels('code', {
      ...VALID_RESULT,
      aliceNetChange: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/aliceNetChange/i)
  })
})
