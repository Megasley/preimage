import { describe, it, expect } from 'vitest'
import {
  validateUtxoModel,
  selectLargestFirst,
  totalInputValue,
  WALLET_UTXOS,
  PAYMENT_SATS,
  FEE_SATS,
  TARGET_SATS,
  EXPECTED_FEE_RATE,
  TX_VBYTES,
} from '@/content/chapters/utxo-model.exercise'
import { isDustOutput } from '@/lib/bitcoin/fees'

const expectedIds = selectLargestFirst(WALLET_UTXOS, TARGET_SATS)
const expectedInput = totalInputValue(WALLET_UTXOS, expectedIds)
const expectedChange = expectedInput - PAYMENT_SATS - FEE_SATS

const VALID_RESULT = {
  selectedIds: expectedIds,
  totalInput: expectedInput,
  change: expectedChange,
  fee: FEE_SATS,
  feeRateSatVb: EXPECTED_FEE_RATE,
  changeIsDust: isDustOutput(expectedChange),
}

describe('Chapter 7: UTXO model validator', () => {
  it('passes when coin selection and totals are correct', () => {
    const result = validateUtxoModel('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong selected UTXOs', () => {
    const result = validateUtxoModel('code', {
      ...VALID_RESULT,
      selectedIds: ['utxo-d'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/selectedIds/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateUtxoModel('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect change amount', () => {
    const result = validateUtxoModel('code', {
      ...VALID_RESULT,
      change: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/change/i)
  })

  it('rejects wrong totalInput sum', () => {
    const result = validateUtxoModel('code', {
      ...VALID_RESULT,
      totalInput: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/totalInput/i)
  })

  it('rejects wrong fee rate', () => {
    const result = validateUtxoModel('code', {
      ...VALID_RESULT,
      feeRateSatVb: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/feeRateSatVb/i)
  })

  it('rejects wrong dust flag', () => {
    const result = validateUtxoModel('code', {
      ...VALID_RESULT,
      changeIsDust: !VALID_RESULT.changeIsDust,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/changeIsDust/i)
  })
})
