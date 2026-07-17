import { ripemd160 } from '@noble/hashes/legacy.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { hexToBytes } from '@noble/hashes/utils.js'

export type ScriptType = 'p2pkh' | 'p2sh' | 'p2wpkh' | 'p2wsh' | 'unknown'

export function pubKeyHash160(compressedPubKeyHex: string): string {
  const sha = sha256(hexToBytes(compressedPubKeyHex))
  return Array.from(ripemd160(sha))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export function p2pkhScriptPubKey(pubKeyHash160: string): string {
  return `76a914${pubKeyHash160}88ac`
}

export function p2wpkhScriptPubKey(pubKeyHash160: string): string {
  return `0014${pubKeyHash160}`
}

/** Identify common script templates (Mastering Bitcoin script catalog). */
export function identifyScriptType(scriptPubKeyHex: string): ScriptType {
  const s = scriptPubKeyHex.toLowerCase()
  if (s.startsWith('0014') && s.length === 44) return 'p2wpkh'
  if (s.startsWith('0020') && s.length === 68) return 'p2wsh'
  if (s.startsWith('76a914') && s.endsWith('88ac') && s.length === 50) return 'p2pkh'
  if (s.startsWith('a914') && s.endsWith('87') && s.length === 46) return 'p2sh'
  return 'unknown'
}
