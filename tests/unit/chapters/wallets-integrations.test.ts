import { describe, it, expect } from 'vitest'
import {
  validateWalletsIntegrations,
  WALLET_FLOW,
  isValidWalletFlow,
  stepIndex,
} from '@/content/chapters/wallets-integrations.exercise'

const VALID_RESULT = {
  integrationFlow: [...WALLET_FLOW],
  firstStep: WALLET_FLOW[0],
  settlementStep: 'handle-settlement',
}

describe('Chapter 24: Wallet integrations validator', () => {
  it('passes when integration flow is correctly ordered', () => {
    const result = validateWalletsIntegrations('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong flow order', () => {
    const result = validateWalletsIntegrations('code', {
      ...VALID_RESULT,
      integrationFlow: ['sync-state', 'load-keys', 'connect-node'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/integrationFlow/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateWalletsIntegrations('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects wrong firstStep', () => {
    const result = validateWalletsIntegrations('code', {
      ...VALID_RESULT,
      firstStep: 'connect-node',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/firstStep/i)
  })

  it('isValidWalletFlow returns true for canonical order', () => {
    expect(isValidWalletFlow([...WALLET_FLOW])).toBe(true)
    expect(stepIndex('handle-settlement')).toBe(4)
  })
})
