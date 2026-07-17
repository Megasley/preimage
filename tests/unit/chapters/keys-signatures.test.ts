import { describe, it, expect } from 'vitest'
import { sha256 } from '@noble/hashes/sha2.js'
import { utf8ToBytes, bytesToHex } from '@noble/hashes/utils.js'
import { hmac } from '@noble/hashes/hmac.js'
import * as secp from '@noble/secp256k1'
import {
  validateKeysSignatures,
  PRIVATE_KEY_HEX,
  MESSAGE,
  EXPECTED_PUBKEY_HASH,
  EXPECTED_P2WPKH_SCRIPT,
} from '@/content/chapters/keys-signatures.exercise'

secp.etc.hmacSha256Sync = (key, ...msgs) => hmac(sha256, key, secp.etc.concatBytes(...msgs))

const digest = sha256(utf8ToBytes(MESSAGE))
const publicKey = bytesToHex(secp.getPublicKey(PRIVATE_KEY_HEX, true))
const signature = secp.sign(digest, PRIVATE_KEY_HEX).toCompactHex()

const VALID = {
  publicKey,
  signature,
  verified: true,
  pubKeyHash160: EXPECTED_PUBKEY_HASH,
  p2wpkhScriptPubKey: EXPECTED_P2WPKH_SCRIPT,
  scriptType: 'p2wpkh',
}

describe('Chapter 3: Keys & signatures validator (real secp256k1)', () => {
  it('passes with a genuine ECDSA signature', () => {
    const result = validateKeysSignatures('code', VALID)
    expect(result.passed).toBe(true)
  })

  it('fails on wrong public key', () => {
    const result = validateKeysSignatures('code', { ...VALID, publicKey: '02' + '00'.repeat(32) })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/publicKey/i)
  })

  it('fails on a forged signature', () => {
    const result = validateKeysSignatures('code', { ...VALID, signature: 'ab'.repeat(64) })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/verify|signature/i)
  })

  it('fails when verified is false', () => {
    expect(validateKeysSignatures('code', { ...VALID, verified: false }).passed).toBe(false)
  })

  it('fails gracefully on non-object result', () => {
    expect(validateKeysSignatures('code', null).passed).toBe(false)
  })
})
