/**
 * Sandboxed exercise runner, bundled as a module worker so it can use real
 * crypto libraries. Learner code runs off the main thread with a curated set
 * of helpers injected; console.log output is captured and streamed back.
 */
import { sha256 } from '@noble/hashes/sha2.js'
import { ripemd160 } from '@noble/hashes/legacy.js'
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js'
import { hmac } from '@noble/hashes/hmac.js'
import * as secp from '@noble/secp256k1'
import {
  toLittleEndian,
  encodeVarInt,
  doubleSha256Hex,
  hash256Concat,
} from '@/lib/bitcoin/serialization'
import { merkleRoot } from '@/lib/bitcoin/merkle'
import {
  identifyScriptType,
  p2pkhScriptPubKey,
  p2wpkhScriptPubKey,
  pubKeyHash160,
} from '@/lib/bitcoin/addresses'
import { evaluateBitcoinScript } from '@/lib/bitcoin/script'
import { serializeBlockHeader, hashBlockHeader, meetsTarget } from '@/lib/bitcoin/headers'
import { feeRateSatVb, isDustOutput } from '@/lib/bitcoin/fees'

secp.etc.hmacSha256Sync = (key, ...msgs) => hmac(sha256, key, secp.etc.concatBytes(...msgs))

async function hash(text: string): Promise<string> {
  return bytesToHex(sha256(utf8ToBytes(String(text))))
}

function sha256hex(hexInput: string): string {
  return bytesToHex(sha256(hexToBytes(hexInput)))
}

function hash160(hexInput: string): string {
  return bytesToHex(ripemd160(sha256(hexToBytes(hexInput))))
}

function getPublicKey(privateKeyHex: string): string {
  return bytesToHex(secp.getPublicKey(privateKeyHex, true))
}

function signMessage(privateKeyHex: string, message: string): string {
  const digest = sha256(utf8ToBytes(String(message)))
  return secp.sign(digest, privateKeyHex).toCompactHex()
}

function signHashHex(privateKeyHex: string, hashHex: string): string {
  return secp.sign(hexToBytes(hashHex), privateKeyHex).toCompactHex()
}

function verifySignature(signatureHex: string, message: string, publicKeyHex: string): boolean {
  try {
    const digest = sha256(utf8ToBytes(String(message)))
    return secp.verify(signatureHex, digest, publicKeyHex)
  } catch {
    return false
  }
}

self.onmessage = async (event: MessageEvent<{ code: string }>) => {
  const { code } = event.data
  const logs: string[] = []

  const sandboxConsole = {
    log: (...args: unknown[]) => {
      logs.push(
        args
          .map((a) => {
            if (typeof a === 'string') return a
            try {
              return JSON.stringify(a)
            } catch {
              return String(a)
            }
          })
          .join(' ')
      )
    },
  }

  try {
    const runner = new Function(
      'hash',
      'sha256hex',
      'hash160',
      'getPublicKey',
      'signMessage',
      'signHashHex',
      'verifySignature',
      'toLittleEndian',
      'encodeVarInt',
      'doubleSha256',
      'hash256Concat',
      'merkleRoot',
      'identifyScriptType',
      'p2pkhScriptPubKey',
      'p2wpkhScriptPubKey',
      'pubKeyHash160',
      'evaluateBitcoinScript',
      'serializeBlockHeader',
      'hashBlockHeader',
      'meetsTarget',
      'feeRateSatVb',
      'isDustOutput',
      'console',
      'crypto',
      'TextEncoder',
      '"use strict"; return (async () => {\n' + code + '\n})()'
    )

    const result = await runner(
      hash,
      sha256hex,
      hash160,
      getPublicKey,
      signMessage,
      signHashHex,
      verifySignature,
      toLittleEndian,
      encodeVarInt,
      doubleSha256Hex,
      hash256Concat,
      merkleRoot,
      identifyScriptType,
      p2pkhScriptPubKey,
      p2wpkhScriptPubKey,
      pubKeyHash160,
      evaluateBitcoinScript,
      serializeBlockHeader,
      hashBlockHeader,
      meetsTarget,
      feeRateSatVb,
      isDustOutput,
      sandboxConsole,
      crypto,
      TextEncoder
    )
    self.postMessage({ success: true, result, logs })
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    self.postMessage({ success: false, error: message, logs })
  }
}
