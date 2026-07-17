import { describe, it, expect } from 'vitest'
import { validateBitcoinCore, REGTEST_CLI } from '@/content/chapters/bitcoin-core.exercise'

const VALID = {
  configFlags: ['regtest=1', 'server=1', 'rpcuser=dev', 'rpcpassword=devpass'],
  startupOrder: ['install', 'configure', 'start-daemon', 'generate-blocks'],
  regtestCommands: [...REGTEST_CLI],
}

describe('Chapter 5: Bitcoin Core validator', () => {
  it('passes with correct regtest config', () => {
    expect(validateBitcoinCore('code', VALID).passed).toBe(true)
  })

  it('fails when missing server flag', () => {
    const result = validateBitcoinCore('code', {
      ...VALID,
      configFlags: ['regtest=1'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/server/i)
  })

  it('fails on wrong startup order', () => {
    const result = validateBitcoinCore('code', {
      ...VALID,
      startupOrder: ['start-daemon', 'install', 'configure', 'generate-blocks'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/startupOrder/i)
  })

  it('fails on wrong regtest CLI recipe', () => {
    const result = validateBitcoinCore('code', {
      ...VALID,
      regtestCommands: ['bitcoin-cli getbalance'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/regtestCommands/i)
  })
})
