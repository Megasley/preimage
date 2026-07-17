import { sha256 } from '@noble/hashes/sha2.js'
import { schnorr } from '@noble/curves/secp256k1.js'
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js'

/** NIP-01 event shape for client-auth (kind 22242). */
export type NostrAuthEvent = {
  id?: string
  pubkey: string
  created_at: number
  kind: number
  tags: string[][]
  content: string
  sig: string
}

function serializeEventForHash(event: Omit<NostrAuthEvent, 'id' | 'sig'>): string {
  return JSON.stringify([
    0,
    event.pubkey,
    event.created_at,
    event.kind,
    event.tags,
    event.content,
  ])
}

export function getEventHashHex(event: Omit<NostrAuthEvent, 'id' | 'sig'>): string {
  return bytesToHex(sha256(utf8ToBytes(serializeEventForHash(event))))
}

export function verifyNostrAuthEvent(
  event: NostrAuthEvent,
  expectedChallenge: string,
  maxAgeSec = 300
): { ok: true; pubkey: string } | { ok: false; reason: string } {
  if (event.kind !== 22242) {
    return { ok: false, reason: 'Expected kind 22242 client auth event.' }
  }

  if (event.content !== expectedChallenge) {
    return { ok: false, reason: 'Challenge mismatch.' }
  }

  const now = Math.floor(Date.now() / 1000)
  if (Math.abs(now - event.created_at) > maxAgeSec) {
    return { ok: false, reason: 'Auth event expired.' }
  }

  if (!/^[0-9a-f]{64}$/i.test(event.pubkey)) {
    return { ok: false, reason: 'Invalid pubkey.' }
  }

  if (!/^[0-9a-f]{128}$/i.test(event.sig)) {
    return { ok: false, reason: 'Invalid signature.' }
  }

  const hash = hexToBytes(getEventHashHex(event))
  if (event.id && event.id.toLowerCase() !== bytesToHex(hash)) {
    return { ok: false, reason: 'Event id mismatch.' }
  }

  try {
    const valid = schnorr.verify(hexToBytes(event.sig), hash, hexToBytes(event.pubkey))
    if (!valid) return { ok: false, reason: 'Signature verification failed.' }
  } catch {
    return { ok: false, reason: 'Signature verification failed.' }
  }

  return { ok: true, pubkey: event.pubkey.toLowerCase() }
}

export function generateChallenge(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32))
  return bytesToHex(bytes)
}
