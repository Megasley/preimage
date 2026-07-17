import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js'
import * as secp from '@noble/secp256k1'
import { hmac } from '@noble/hashes/hmac.js'
import {
  identifyScriptType,
  p2wpkhScriptPubKey,
  pubKeyHash160,
} from '@/lib/bitcoin/addresses'

secp.etc.hmacSha256Sync = (key, ...msgs) => hmac(sha256, key, secp.etc.concatBytes(...msgs))

export const PRIVATE_KEY_HEX =
  '1111111111111111111111111111111111111111111111111111111111111111'
export const MESSAGE = 'preimage-rules'

export const EXPECTED_PUBLIC_KEY = bytesToHex(secp.getPublicKey(PRIVATE_KEY_HEX, true))
export const EXPECTED_PUBKEY_HASH = pubKeyHash160(EXPECTED_PUBLIC_KEY)
export const EXPECTED_P2WPKH_SCRIPT = p2wpkhScriptPubKey(EXPECTED_PUBKEY_HASH)

export type KeysResult = {
  publicKey?: string
  signature?: string
  verified?: boolean
  pubKeyHash160?: string
  p2wpkhScriptPubKey?: string
  scriptType?: string
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null
}

export function validateKeysSignatures(_userCode: string, executionResult: unknown): ValidatorResult {
  if (!isRecord(executionResult)) {
    return { passed: false, message: 'Return { publicKey, signature, verified, pubKeyHash160, p2wpkhScriptPubKey, scriptType }.' }
  }
  const { publicKey, signature, verified, pubKeyHash160: pkHash, p2wpkhScriptPubKey: spk, scriptType } =
    executionResult as KeysResult

  if (typeof publicKey !== 'string' || publicKey.toLowerCase() !== EXPECTED_PUBLIC_KEY) {
    return {
      passed: false,
      message:
        'publicKey should be the compressed secp256k1 public key (66 hex chars, starts with 02 or 03) derived from the private key.',
    }
  }

  if (typeof signature !== 'string' || signature.length !== 128) {
    return {
      passed: false,
      message: 'signature should be a compact ECDSA signature, 128 hex characters.',
    }
  }

  const digest = sha256(utf8ToBytes(MESSAGE))
  let valid = false
  try {
    valid = secp.verify(signature, digest, publicKey)
  } catch {
    valid = false
  }
  if (!valid) {
    return {
      passed: false,
      message:
        'That signature does not verify against the message and public key. Sign SHA-256("preimage-rules") with the private key.',
    }
  }

  if (verified !== true) {
    return { passed: false, message: 'verified should be true, check your verifySignature call.' }
  }

  if (typeof pkHash !== 'string' || pkHash.toLowerCase() !== EXPECTED_PUBKEY_HASH) {
    return {
      passed: false,
      message: `pubKeyHash160 should be HASH160(compressed pubkey), expected ${EXPECTED_PUBKEY_HASH.slice(0, 8)}…`,
    }
  }

  if (typeof spk !== 'string' || spk.toLowerCase() !== EXPECTED_P2WPKH_SCRIPT) {
    return {
      passed: false,
      message: 'p2wpkhScriptPubKey should be 0014 + 20-byte pubkey hash (native SegWit v0).',
    }
  }

  if (scriptType !== 'p2wpkh') {
    return {
      passed: false,
      message: 'scriptType should be "p2wpkh", use identifyScriptType on your witness program.',
    }
  }

  return {
    passed: true,
    message:
      'Nice work! Real ECDSA signing plus P2WPKH address material, the same primitives wallets use.',
  }
}

export const keysSignaturesExercise: ExerciseConfig = {
  id: 'ch03-keys-signatures',
  chapterSlug: 'keys-signatures',
  starterCode: `// REAL secp256k1 + address helpers (Mastering Bitcoin / Programming Bitcoin):
//   getPublicKey, signMessage, verifySignature, pubKeyHash160,
//   p2wpkhScriptPubKey, identifyScriptType

const privateKey = "${PRIVATE_KEY_HEX}"
const message = "${MESSAGE}"

const publicKey = getPublicKey(privateKey)
const signature = signMessage(privateKey, message)
const verified = verifySignature(signature, message, publicKey)

// TODO: derive witness program + classify script type
const pkh = ""
const spk = ""
const scriptType = ""

return { publicKey, signature, verified, pubKeyHash160: pkh, p2wpkhScriptPubKey: spk, scriptType }`,
  validator: validateKeysSignatures,
  hints: [
    'After signing, use pubKeyHash160(publicKey), that 20-byte hash is what bc1 addresses commit to.',
    'const pkh = pubKeyHash160(publicKey); const spk = p2wpkhScriptPubKey(pkh); scriptType = identifyScriptType(spk).',
    'return { publicKey, signature, verified, pubKeyHash160: pkh, p2wpkhScriptPubKey: spk, scriptType }.',
  ],
  xpValue: 100,
}
