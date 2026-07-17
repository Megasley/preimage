import { describe, it, expect } from 'vitest'
import {
  validateTransactions,
  SPEND_TXID,
  EXPECTED_OUTPUTS,
  EXPECTED_VERSION_HEX,
  EXPECTED_INPUT_COUNT_VARINT,
  EXPECTED_SIGHASH,
  EXPECTED_SIGNATURE,
  RECIPIENT_SCRIPT,
} from '@/content/chapters/transactions.exercise'
import { identifyScriptType } from '@/lib/bitcoin/addresses'

const VALID_RESULT = {
  version: 2,
  locktime: 0,
  inputs: [{ txid: SPEND_TXID, vout: 0, sequence: 0xffffffff }],
  outputs: [...EXPECTED_OUTPUTS],
  inputCount: 1,
  outputCount: 2,
  totalOutput: EXPECTED_OUTPUTS.reduce((s, o) => s + o.value, 0),
  versionHex: EXPECTED_VERSION_HEX,
  inputCountVarInt: EXPECTED_INPUT_COUNT_VARINT,
  sighashHex: EXPECTED_SIGHASH,
  signature: EXPECTED_SIGNATURE,
  recipientScriptType: identifyScriptType(RECIPIENT_SCRIPT),
}

describe('Chapter 8: Transactions validator', () => {
  it('passes when transaction structure is correct', () => {
    const result = validateTransactions('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong version', () => {
    const result = validateTransactions('code', {
      ...VALID_RESULT,
      version: 1,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/version/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateTransactions('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect input reference', () => {
    const result = validateTransactions('code', {
      ...VALID_RESULT,
      inputs: [{ txid: 'bad', vout: 0, sequence: 0xffffffff }],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/input/i)
  })

  it('rejects wrong totalOutput', () => {
    const result = validateTransactions('code', {
      ...VALID_RESULT,
      totalOutput: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/totalOutput/i)
  })
})
