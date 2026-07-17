import { doubleSha256Hex } from '@/lib/bitcoin/serialization'

/** Build a merkle root from txid hex strings (Programming Bitcoin ch. 9). */
export function merkleRoot(txids: readonly string[]): string {
  if (txids.length === 0) return doubleSha256Hex('')
  let layer = txids.map((id) => id.toLowerCase())

  while (layer.length > 1) {
    if (layer.length % 2 === 1) {
      layer = [...layer, layer[layer.length - 1]]
    }
    const next: string[] = []
    for (let i = 0; i < layer.length; i += 2) {
      next.push(doubleSha256Hex(layer[i] + layer[i + 1]))
    }
    layer = next
  }

  return layer[0]
}
