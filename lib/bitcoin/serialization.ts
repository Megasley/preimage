import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, hexToBytes } from '@noble/hashes/utils.js'

/** Encode an integer as little-endian hex (Programming Bitcoin style). */
export function toLittleEndian(value: number, byteLength: number): string {
  const bytes = new Uint8Array(byteLength)
  let n = value
  for (let i = 0; i < byteLength; i++) {
    bytes[i] = n & 0xff
    n >>>= 8
  }
  return bytesToHex(bytes)
}

/** Bitcoin varint encoding as hex. */
export function encodeVarInt(n: number): string {
  if (n < 0) throw new RangeError('varint must be non-negative')
  if (n < 0xfd) return n.toString(16).padStart(2, '0')
  if (n <= 0xffff) return `fd${toLittleEndian(n, 2)}`
  if (n <= 0xffffffff) return `fe${toLittleEndian(n, 4)}`
  return `ff${toLittleEndian(n, 8)}`
}

/** Double SHA-256 over hex bytes, used for txids, merkle nodes, block headers. */
export function doubleSha256Hex(hex: string): string {
  const first = sha256(hexToBytes(hex))
  return bytesToHex(sha256(first))
}

/** Concatenate hex parts and hash256 the result. */
export function hash256Concat(...parts: string[]): string {
  const joined = parts.join('').replace(/^0x/, '')
  return doubleSha256Hex(joined)
}
