import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'
import { merkleRoot } from '@/lib/bitcoin/merkle'
import { hashBlockHeader, meetsTarget, type BlockHeaderFields } from '@/lib/bitcoin/headers'

export const BLOCK_CHAIN = [
  {
    height: 0,
    hash: '0000000000000000000abc1111111111111111111111111111111111111111',
    prevHash: '0000000000000000000000000000000000000000000000000000000000000000',
  },
  {
    height: 1,
    hash: '0000000000000000000def2222222222222222222222222222222222222222',
    prevHash: '0000000000000000000abc1111111111111111111111111111111111111111',
  },
  {
    height: 2,
    hash: '0000000000000000000fed3333333333333333333333333333333333333333',
    prevHash: '0000000000000000000def2222222222222222222222222222222222222222',
  },
  {
    height: 3,
    hash: '0000000000000000000bad4444444444444444444444444444444444444444',
    prevHash: '0000000000000000000abc1111111111111111111111111111111111111111',
  },
] as const

export const MERKLE_TXIDS = [
  'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  'cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc',
  'dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd',
] as const

export const EXPECTED_MERKLE_ROOT = merkleRoot(MERKLE_TXIDS)

export const DEMO_HEADER: BlockHeaderFields = {
  version: 1,
  prevHash: BLOCK_CHAIN[2].hash,
  merkleRoot: EXPECTED_MERKLE_ROOT,
  timestamp: 1_700_000_000,
  bits: '1d00ffff',
  nonce: 13_949_180,
}

export const EXPECTED_HEADER_HASH = hashBlockHeader(DEMO_HEADER)
export const EXPECTED_MEETS_TARGET = meetsTarget(EXPECTED_HEADER_HASH)

export type ChainVerifyResult = {
  isValid?: boolean
  brokenAtHeight?: number | null
  validChainLength?: number
  tipHash?: string
  merkleRoot?: string
  headerHash?: string
  meetsTarget?: boolean
}

export function verifyChain(
  blocks: readonly { height: number; hash: string; prevHash: string }[]
): Omit<ChainVerifyResult, 'merkleRoot' | 'headerHash' | 'meetsTarget'> {
  if (blocks.length === 0) {
    return { isValid: true, brokenAtHeight: null, validChainLength: 0, tipHash: '' }
  }

  for (let i = 1; i < blocks.length; i++) {
    if (blocks[i].prevHash !== blocks[i - 1].hash) {
      return {
        isValid: false,
        brokenAtHeight: blocks[i].height,
        validChainLength: i,
        tipHash: blocks[i - 1].hash,
      }
    }
  }

  const tip = blocks[blocks.length - 1]
  return {
    isValid: true,
    brokenAtHeight: null,
    validChainLength: blocks.length,
    tipHash: tip.hash,
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function validateBlocksBlockchain(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message:
        'Return isValid, brokenAtHeight, validChainLength, tipHash, merkleRoot, headerHash, and meetsTarget.',
    }
  }

  const expectedChain = verifyChain(BLOCK_CHAIN)
  const result = executionResult as ChainVerifyResult

  if (result.isValid !== expectedChain.isValid) {
    return { passed: false, message: `isValid should be ${expectedChain.isValid}.` }
  }
  if (result.brokenAtHeight !== expectedChain.brokenAtHeight) {
    return { passed: false, message: 'brokenAtHeight should be 3, prevHash mismatch at height 3.' }
  }
  if (result.validChainLength !== expectedChain.validChainLength) {
    return { passed: false, message: 'validChainLength should be 3.' }
  }
  if (result.tipHash !== expectedChain.tipHash) {
    return { passed: false, message: 'tipHash should be the hash of block 2.' }
  }

  if (result.merkleRoot?.toLowerCase() !== EXPECTED_MERKLE_ROOT) {
    return {
      passed: false,
      message: 'merkleRoot should hash pairs of txids with duplicate-last rule (Programming Bitcoin ch. 9).',
    }
  }

  if (result.headerHash?.toLowerCase() !== EXPECTED_HEADER_HASH) {
    return {
      passed: false,
      message: 'headerHash should be hash256 of the 80-byte serialized header.',
    }
  }

  if (result.meetsTarget !== EXPECTED_MEETS_TARGET) {
    return {
      passed: false,
      message: `meetsTarget should be ${EXPECTED_MEETS_TARGET} for this demo header difficulty.`,
    }
  }

  return {
    passed: true,
    message:
      'Nice work! Chain links, merkle root, and block header PoW check, the block story end-to-end.',
  }
}

export const blocksBlockchainExercise: ExerciseConfig = {
  id: 'ch09-blocks-blockchain',
  chapterSlug: 'blocks-blockchain',
  starterCode: `// Helpers: merkleRoot, hashBlockHeader, meetsTarget

const blocks = ${JSON.stringify(BLOCK_CHAIN, null, 2)}

const txids = ${JSON.stringify(MERKLE_TXIDS, null, 2)}

const header = {
  version: 1,
  prevHash: blocks[2].hash,
  merkleRoot: "", // TODO
  timestamp: 1700000000,
  bits: "1d00ffff",
  nonce: 13949180,
}

function verifyChain(chain) {
  // TODO: walk prevHash links
  return { isValid: false, brokenAtHeight: null, validChainLength: 0, tipHash: "" }
}

const chain = verifyChain(blocks)
const root = merkleRoot(txids)
header.merkleRoot = root
const headerHash = hashBlockHeader(header)
const targetOk = meetsTarget(headerHash)

return { ...chain, merkleRoot: root, headerHash, meetsTarget: targetOk }`,
  validator: validateBlocksBlockchain,
  hints: [
    'Chain walk: for i=1..n, if chain[i].prevHash !== chain[i-1].hash, break at chain[i].height.',
    'merkleRoot(txids) then set header.merkleRoot. headerHash = hashBlockHeader(header). meetsTarget(headerHash).',
    'Height 3 breaks because prevHash points to genesis. validChainLength=3, tipHash=block[2].hash.',
  ],
  xpValue: 130,
}
