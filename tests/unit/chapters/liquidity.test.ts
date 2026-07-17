import { describe, it, expect } from 'vitest'
import {
  validateLiquidity,
  findOutboundChannel,
  totalInbound,
  totalOutbound,
  NODE_CHANNELS,
  PAYMENT_AMOUNT,
} from '@/content/chapters/liquidity.exercise'

const VALID_RESULT = {
  paymentAmount: PAYMENT_AMOUNT,
  outboundChannel: findOutboundChannel(NODE_CHANNELS, PAYMENT_AMOUNT),
  totalOutbound: totalOutbound(NODE_CHANNELS),
  totalInbound: totalInbound(NODE_CHANNELS),
}

describe('Chapter 19: Liquidity validator', () => {
  it('passes when outbound channel and totals are correct', () => {
    const result = validateLiquidity('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails when wrong outbound channel is selected', () => {
    const result = validateLiquidity('code', {
      ...VALID_RESULT,
      outboundChannel: 'carol',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/outboundChannel/i)
  })

  it('fails gracefully on empty code', () => {
    const result = validateLiquidity('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect total outbound', () => {
    const result = validateLiquidity('code', {
      ...VALID_RESULT,
      totalOutbound: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/totalOutbound/i)
  })

  it('rejects incorrect total inbound', () => {
    const result = validateLiquidity('code', {
      ...VALID_RESULT,
      totalInbound: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/totalInbound/i)
  })
})
