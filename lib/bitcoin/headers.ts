import { doubleSha256Hex, toLittleEndian } from '@/lib/bitcoin/serialization'

export type BlockHeaderFields = {
  version: number
  prevHash: string
  merkleRoot: string
  timestamp: number
  bits: string
  nonce: number
}

/** Serialize an 80-byte block header as hex (simplified mainnet layout). */
export function serializeBlockHeader(fields: BlockHeaderFields): string {
  return (
    toLittleEndian(fields.version, 4) +
    fields.prevHash.toLowerCase().padStart(64, '0').slice(0, 64) +
    fields.merkleRoot.toLowerCase().padStart(64, '0').slice(0, 64) +
    toLittleEndian(fields.timestamp, 4) +
    fields.bits.toLowerCase().padStart(8, '0').slice(0, 8) +
    toLittleEndian(fields.nonce, 4)
  )
}

export function hashBlockHeader(fields: BlockHeaderFields): string {
  return doubleSha256Hex(serializeBlockHeader(fields))
}

/** Demo difficulty: hash must start with this prefix (leading zeros). */
export function meetsTarget(hashHex: string, prefix = '000000'): boolean {
  return hashHex.toLowerCase().startsWith(prefix)
}
