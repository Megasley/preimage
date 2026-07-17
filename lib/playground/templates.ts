export type PlaygroundTemplate = {
  id: string
  label: string
  description: string
  filename: string
  code: string
  chapterSlug?: string
}

export const DEFAULT_PLAYGROUND_TEMPLATE_ID = 'getting-started'

export const BUILTIN_PLAYGROUND_TEMPLATES: PlaygroundTemplate[] = [
  {
    id: 'getting-started',
    label: 'Getting started',
    description: 'Hash a message and log the digest. Bitcoin helpers: serialization, merkle, scripts, headers, fees.',
    filename: 'sandbox.js',
    code: `// Preimage sandbox. Experiment freely, nothing here is graded.
// Crypto: hash, sha256hex, hash160, getPublicKey, signMessage, signHashHex, verifySignature
// Bitcoin: toLittleEndian, encodeVarInt, doubleSha256, merkleRoot, evaluateBitcoinScript,
//           p2pkhScriptPubKey, p2wpkhScriptPubKey, identifyScriptType, hashBlockHeader,
//           meetsTarget, feeRateSatVb, isDustOutput

const message = 'hello, bitcoin'
const digest = await hash(message)

console.log('message:', message)
console.log('SHA-256 :', digest)

return { message, digest }`,
  },
  {
    id: 'hashing',
    label: 'Hashing lab',
    description: 'Compare digests and hunt for a partial collision.',
    filename: 'hashing.js',
    code: `const base = 'preimage'
const tweaked = 'preimage!'

const baseHash = await hash(base)
const changedHash = await hash(tweaked)

console.log('base   :', baseHash)
console.log('tweaked:', changedHash)

let collisionInput = ''
let collisionHash = ''
for (let i = 0; i < 100000; i++) {
  const candidate = 'preimage-' + i
  const h = await hash(candidate)
  if (h.startsWith('0000')) {
    collisionInput = candidate
    collisionHash = h
    break
  }
}

console.log('collision input:', collisionInput || '(none found in 100k tries)')

return { baseHash, changedHash, collisionInput, collisionHash }`,
    chapterSlug: '01-hashing',
  },
  {
    id: 'signatures',
    label: 'Signatures lab',
    description: 'Derive a pubkey, sign, and verify on secp256k1.',
    filename: 'signatures.js',
    code: `const privateKey =
  '1111111111111111111111111111111111111111111111111111111111111111'
const message = 'preimage-rules'

const publicKey = getPublicKey(privateKey)
const signature = signMessage(privateKey, message)
const verified = verifySignature(signature, message, publicKey)

console.log('pubkey   :', publicKey)
console.log('signature:', signature)
console.log('verified :', verified)

return { publicKey, signature, verified }`,
    chapterSlug: 'keys-signatures',
  },
  {
    id: 'merkle-header',
    label: 'Merkle & block header',
    description: 'Build a Merkle root and hash an 80-byte block header.',
    filename: 'merkle-header.js',
    code: `const txids = [
  'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
  'cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc',
  'dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd',
]

const root = merkleRoot(txids)
const header = {
  version: 1,
  prevHash: '0'.repeat(64),
  merkleRoot: root,
  timestamp: 1700000000,
  bits: '1d00ffff',
  nonce: 0,
}

const headerHash = hashBlockHeader(header)
console.log('merkle root :', root)
console.log('header hash :', headerHash)
console.log('meets target:', meetsTarget(headerHash))

return { root, headerHash }`,
    chapterSlug: 'blocks-blockchain',
  },
  {
    id: 'p2pkh-script',
    label: 'P2PKH script engine',
    description: 'Step through DUP HASH160 EQUALVERIFY CHECKSIG.',
    filename: 'p2pkh-script.js',
    code: `const privateKey =
  '1111111111111111111111111111111111111111111111111111111111111111'
const pubkey = getPublicKey(privateKey)
const pkh = pubKeyHash160(pubkey)
const digest = await hash('preimage-spend')
const sig = signHashHex(privateKey, digest)

const lockingScript = [
  { op: 'DUP' },
  { op: 'HASH160' },
  { op: 'PUSH', data: pkh },
  { op: 'EQUALVERIFY' },
  { op: 'CHECKSIG' },
]

const result = evaluateBitcoinScript(lockingScript, [sig, pubkey])
console.log('stack:', result.stack)
console.log('valid:', result.valid)

return { scriptType: identifyScriptType(p2pkhScriptPubKey(pkh)), ...result }`,
    chapterSlug: 'script-basics',
  },
]

export function getPlaygroundTemplate(id: string): PlaygroundTemplate {
  return (
    BUILTIN_PLAYGROUND_TEMPLATES.find((t) => t.id === id) ??
    BUILTIN_PLAYGROUND_TEMPLATES[0]
  )
}
