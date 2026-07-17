import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js'
import * as secp from '@noble/secp256k1'
import { hmac } from '@noble/hashes/hmac.js'
import { toLittleEndian, encodeVarInt, hash256Concat } from '@/lib/bitcoin/serialization'
import { identifyScriptType } from '@/lib/bitcoin/addresses'
import { PRIVATE_KEY_HEX } from '@/content/chapters/keys-signatures.exercise'

secp.etc.hmacSha256Sync = (key, ...msgs) => hmac(sha256, key, secp.etc.concatBytes(...msgs))

export const SPEND_TXID =
  'a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456'
export const RECIPIENT_SCRIPT = '76a91489abcdefabbaabbaabbaabbaabbaabbaabbaabba88ac'
export const CHANGE_SCRIPT = '76a91411deadbeefdeadbeefdeadbeefdeadbeefdead88ac'

export const EXPECTED_OUTPUTS = [
  { value: 45_000, scriptPubKey: RECIPIENT_SCRIPT },
  { value: 4_500, scriptPubKey: CHANGE_SCRIPT },
] as const

export const SIGHASH_PREIMAGE =
  toLittleEndian(2, 4) +
  encodeVarInt(1) +
  SPEND_TXID +
  toLittleEndian(0, 4) +
  toLittleEndian(0xffffffff, 4) +
  encodeVarInt(2) +
  toLittleEndian(45_000, 8) +
  RECIPIENT_SCRIPT +
  toLittleEndian(4_500, 8) +
  CHANGE_SCRIPT +
  toLittleEndian(0, 4)

export const EXPECTED_SIGHASH = hash256Concat(SIGHASH_PREIMAGE)
export const EXPECTED_SIGNATURE = secp.sign(hexToBytes(EXPECTED_SIGHASH), PRIVATE_KEY_HEX).toCompactHex()
export const EXPECTED_VERSION_HEX = toLittleEndian(2, 4)
export const EXPECTED_INPUT_COUNT_VARINT = encodeVarInt(1)

export type TransactionsResult = {
  version?: number
  locktime?: number
  inputs?: { txid?: string; vout?: number; sequence?: number }[]
  outputs?: { value?: number; scriptPubKey?: string }[]
  inputCount?: number
  outputCount?: number
  totalOutput?: number
  versionHex?: string
  inputCountVarInt?: string
  sighashHex?: string
  signature?: string
  recipientScriptType?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function validateTransactions(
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
        'Return version, locktime, inputs, outputs, serialization fields, sighashHex, signature, and recipientScriptType.',
    }
  }

  const result = executionResult as TransactionsResult
  const {
    version,
    locktime,
    inputs,
    outputs,
    inputCount,
    outputCount,
    totalOutput,
    versionHex,
    inputCountVarInt,
    sighashHex,
    signature,
    recipientScriptType,
  } = result

  if (version !== 2) {
    return { passed: false, message: 'version should be 2, the standard transaction version.' }
  }

  if (locktime !== 0) {
    return { passed: false, message: 'locktime should be 0, the transaction is valid immediately.' }
  }

  if (!Array.isArray(inputs) || inputs.length !== 1) {
    return { passed: false, message: 'inputs should be an array with one entry referencing the spendable UTXO.' }
  }

  const input = inputs[0]
  if (input.txid !== SPEND_TXID || input.vout !== 0 || input.sequence !== 0xffffffff) {
    return {
      passed: false,
      message: 'The input should reference SPEND_TXID at vout 0 with sequence 0xffffffff.',
    }
  }

  if (!Array.isArray(outputs) || outputs.length !== 2) {
    return { passed: false, message: 'outputs should have two entries, payment to recipient and change.' }
  }

  const expectedTotal = EXPECTED_OUTPUTS.reduce((s, o) => s + o.value, 0)
  for (let i = 0; i < EXPECTED_OUTPUTS.length; i++) {
    const out = outputs[i]
    const exp = EXPECTED_OUTPUTS[i]
    if (out.value !== exp.value || out.scriptPubKey !== exp.scriptPubKey) {
      return {
        passed: false,
        message: `outputs[${i}] should be { value: ${exp.value}, scriptPubKey: "${exp.scriptPubKey}" }.`,
      }
    }
  }

  if (inputCount !== 1 || outputCount !== 2 || totalOutput !== expectedTotal) {
    return { passed: false, message: 'Check inputCount, outputCount, and totalOutput.' }
  }

  if (versionHex?.toLowerCase() !== EXPECTED_VERSION_HEX) {
    return {
      passed: false,
      message: `versionHex should be ${EXPECTED_VERSION_HEX}, little-endian 4-byte version 2.`,
    }
  }

  if (inputCountVarInt?.toLowerCase() !== EXPECTED_INPUT_COUNT_VARINT) {
    return {
      passed: false,
      message: `inputCountVarInt should be ${EXPECTED_INPUT_COUNT_VARINT}, varint encoding of 1 input.`,
    }
  }

  if (sighashHex?.toLowerCase() !== EXPECTED_SIGHASH) {
    return {
      passed: false,
      message: 'sighashHex should be hash256 of the simplified signing preimage (Programming Bitcoin style).',
    }
  }

  if (signature?.toLowerCase() !== EXPECTED_SIGNATURE.toLowerCase()) {
    return {
      passed: false,
      message: 'signature should sign sighashHex with the provided private key via signHashHex.',
    }
  }

  if (recipientScriptType !== identifyScriptType(RECIPIENT_SCRIPT)) {
    return {
      passed: false,
      message: 'recipientScriptType should be "p2pkh" for the legacy payment output.',
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You serialized fields, built a sighash, and signed, the heart of Programming Bitcoin ch. 7–8.',
  }
}

export const transactionsExercise: ExerciseConfig = {
  id: 'ch08-transactions',
  chapterSlug: 'transactions',
  starterCode: `// Serialization + signing helpers:
//   toLittleEndian, encodeVarInt, hash256Concat, signHashHex, identifyScriptType

const spendTxid = "${SPEND_TXID}"
const recipientScript = "${RECIPIENT_SCRIPT}"
const changeScript = "${CHANGE_SCRIPT}"
const privateKey = "${PRIVATE_KEY_HEX}"

const paymentSats = 45000
const changeSats = 4500

const inputs = [{ txid: spendTxid, vout: 0, sequence: 0xffffffff }]
const outputs = [
  { value: paymentSats, scriptPubKey: recipientScript },
  { value: changeSats, scriptPubKey: changeScript },
]

const versionHex = toLittleEndian(2, 4)
const inputCountVarInt = encodeVarInt(inputs.length)

// Simplified signing preimage (do not edit field order)
const sighashPreimage =
  versionHex +
  inputCountVarInt +
  spendTxid +
  toLittleEndian(0, 4) +
  toLittleEndian(0xffffffff, 4) +
  encodeVarInt(outputs.length) +
  toLittleEndian(paymentSats, 8) +
  recipientScript +
  toLittleEndian(changeSats, 8) +
  changeScript +
  toLittleEndian(0, 4)

const sighashHex = hash256Concat(sighashPreimage)
const signature = signHashHex(privateKey, sighashHex)
const recipientScriptType = identifyScriptType(recipientScript)

return {
  version: 2,
  locktime: 0,
  inputs,
  outputs,
  inputCount: inputs.length,
  outputCount: outputs.length,
  totalOutput: paymentSats + changeSats,
  versionHex,
  inputCountVarInt,
  sighashHex,
  signature,
  recipientScriptType,
}`,
  validator: validateTransactions,
  hints: [
    'Use the provided preimage string as-is, then sighashHex = hash256Concat(sighashPreimage) and signature = signHashHex(privateKey, sighashHex).',
    'versionHex = toLittleEndian(2, 4). inputCountVarInt = encodeVarInt(1). recipientScriptType = identifyScriptType(recipientScript).',
    'Return all structure fields plus versionHex, inputCountVarInt, sighashHex, signature, and recipientScriptType.',
  ],
  xpValue: 120,
}
