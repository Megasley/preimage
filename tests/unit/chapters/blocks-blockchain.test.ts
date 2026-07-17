import { describe, it, expect } from 'vitest'
import {
  validateBlocksBlockchain,
  verifyChain,
  BLOCK_CHAIN,
  MERKLE_TXIDS,
  DEMO_HEADER,
  EXPECTED_MERKLE_ROOT,
  EXPECTED_HEADER_HASH,
  EXPECTED_MEETS_TARGET,
} from '@/content/chapters/blocks-blockchain.exercise'

const VALID_RESULT = {
  ...verifyChain(BLOCK_CHAIN),
  merkleRoot: EXPECTED_MERKLE_ROOT,
  headerHash: EXPECTED_HEADER_HASH,
  meetsTarget: EXPECTED_MEETS_TARGET,
}

describe('Chapter 9: Blocks & blockchain validator', () => {
  it('passes when chain, merkle, and header checks are correct', () => {
    const result = validateBlocksBlockchain('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message when isValid is wrong', () => {
    const result = validateBlocksBlockchain('code', {
      ...VALID_RESULT,
      isValid: true,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/isValid/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateBlocksBlockchain('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect brokenAtHeight', () => {
    const result = validateBlocksBlockchain('code', {
      ...VALID_RESULT,
      brokenAtHeight: 1,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/brokenAtHeight/i)
  })

  it('rejects wrong tipHash', () => {
    const result = validateBlocksBlockchain('code', {
      ...VALID_RESULT,
      tipHash: '0000',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/tipHash/i)
  })

  it('rejects wrong merkleRoot', () => {
    const result = validateBlocksBlockchain('code', {
      ...VALID_RESULT,
      merkleRoot: 'aa'.repeat(32),
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/merkleRoot/i)
  })

  it('rejects wrong headerHash', () => {
    const result = validateBlocksBlockchain('code', {
      ...VALID_RESULT,
      headerHash: 'bb'.repeat(32),
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/headerHash/i)
  })

  it('rejects wrong meetsTarget', () => {
    const result = validateBlocksBlockchain('code', {
      ...VALID_RESULT,
      meetsTarget: !EXPECTED_MEETS_TARGET,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/meetsTarget/i)
  })
})
