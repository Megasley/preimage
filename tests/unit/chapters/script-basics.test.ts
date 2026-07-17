import { describe, it, expect } from 'vitest'
import {
  validateScriptBasics,
  P2PKH_LOCKING_SCRIPT,
  DEMO_SIG,
  DEMO_PUBKEY,
  DEMO_PUBKEY_HASH,
} from '@/content/chapters/script-basics.exercise'
import { evaluateBitcoinScript } from '@/lib/bitcoin/script'
import { identifyScriptType, p2pkhScriptPubKey } from '@/lib/bitcoin/addresses'

const expected = evaluateBitcoinScript(P2PKH_LOCKING_SCRIPT, [DEMO_SIG, DEMO_PUBKEY])

const VALID_RESULT = {
  finalStack: expected.stack,
  valid: expected.valid,
  stepsExecuted: P2PKH_LOCKING_SCRIPT.length,
  scriptType: identifyScriptType(p2pkhScriptPubKey(DEMO_PUBKEY_HASH)),
}

describe('Chapter 12: Script basics validator', () => {
  it('passes when P2PKH script evaluation is correct', () => {
    const result = validateScriptBasics('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong finalStack', () => {
    const result = validateScriptBasics('code', {
      ...VALID_RESULT,
      finalStack: [false],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/finalStack/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateScriptBasics('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects valid=false when script should pass', () => {
    const result = validateScriptBasics('code', {
      ...VALID_RESULT,
      valid: false,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/valid/i)
  })

  it('rejects incorrect stepsExecuted count', () => {
    const result = validateScriptBasics('code', {
      ...VALID_RESULT,
      stepsExecuted: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/stepsExecuted/i)
  })

  it('rejects wrong scriptType', () => {
    const result = validateScriptBasics('code', {
      ...VALID_RESULT,
      scriptType: 'p2wpkh',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/scriptType/i)
  })
})
