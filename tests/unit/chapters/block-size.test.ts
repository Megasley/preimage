import { describe, it, expect } from 'vitest'
import {
  validateBlockSize,
  blockWeight,
  txWeight,
  txVsize,
  BLOCK_TXS,
  MAX_BLOCK_WEIGHT,
} from '@/content/chapters/block-size.exercise'

const expectedWeights = BLOCK_TXS.map((tx) => txWeight(tx.baseSize, tx.witnessSize))
const expectedBlockWeight = blockWeight(BLOCK_TXS)

const VALID_RESULT = {
  txWeights: expectedWeights,
  blockWeight: expectedBlockWeight,
  blockVsize: txVsize(expectedBlockWeight),
  fitsInBlock: expectedBlockWeight <= MAX_BLOCK_WEIGHT,
}

describe('Chapter 11: Block size validator', () => {
  it('passes when block weight math is correct', () => {
    const result = validateBlockSize('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong txWeights', () => {
    const result = validateBlockSize('code', {
      ...VALID_RESULT,
      txWeights: [0, 0, 0],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/txWeights/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateBlockSize('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect blockWeight total', () => {
    const result = validateBlockSize('code', {
      ...VALID_RESULT,
      blockWeight: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/blockWeight/i)
  })

  it('rejects wrong blockVsize', () => {
    const result = validateBlockSize('code', {
      ...VALID_RESULT,
      blockVsize: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/blockVsize/i)
  })
})
