export type Resource = {
  id: number
  title: string
  url: string
  blurb: string
  tier: 'must' | 'strong'
  groups: Array<'bitcoin' | 'lightning' | 'building' | 'community' | 'setup'>
}

/** A resource linked from a Preimage chapter, optionally scoped to book sections. */
export type ChapterResourceRef = {
  id: number
  /** Book chapters or sections to read for this lesson */
  focus?: string
  /** Optional deep link (e.g. a specific book chapter file) */
  url?: string
}

export type ChapterResource = Resource & {
  focus?: string
  href: string
}

const MB = 'https://github.com/bitcoinbook/bitcoinbook/blob/develop'
const ML = 'https://github.com/lnbook/lnbook/blob/develop'

/** Must-have + strong-add catalog. Primary Lightning stack is LND. */
export const RESOURCES: Record<number, Resource> = {
  1: {
    id: 1,
    title: 'Bitcoin Core (GitHub)',
    url: 'https://github.com/bitcoin/bitcoin',
    blurb: 'Reference full node implementation and source of truth for consensus.',
    tier: 'must',
    groups: ['bitcoin', 'setup'],
  },
  2: {
    id: 2,
    title: 'Bitcoin Core download',
    url: 'https://bitcoincore.org/en/download/',
    blurb: 'Official binaries and install instructions for Bitcoin Core.',
    tier: 'must',
    groups: ['bitcoin', 'setup'],
  },
  3: {
    id: 3,
    title: 'Bitcoin Core RPC reference',
    url: 'https://developer.bitcoin.org/reference/rpc/',
    blurb: 'Method-by-method docs for bitcoin-cli and JSON-RPC.',
    tier: 'must',
    groups: ['bitcoin'],
  },
  4: {
    id: 4,
    title: 'Bitcoin Developer Reference',
    url: 'https://developer.bitcoin.org/',
    blurb: 'Official developer guide covering P2P, transactions, wallets, and testing.',
    tier: 'must',
    groups: ['bitcoin'],
  },
  7: {
    id: 7,
    title: 'Mastering Bitcoin (3rd ed.)',
    url: `${MB}/BOOK.md`,
    blurb: 'Open-source book on Bitcoin fundamentals, keys, transactions, and scripts.',
    tier: 'must',
    groups: ['bitcoin'],
  },
  8: {
    id: 8,
    title: 'learnmeabitcoin.com',
    url: 'https://learnmeabitcoin.com/',
    blurb: 'Visual explainers for hashing, keys, UTXOs, blocks, and more.',
    tier: 'strong',
    groups: ['bitcoin'],
  },
  9: {
    id: 9,
    title: 'mempool.space',
    url: 'https://mempool.space/',
    blurb: 'Block explorer and mempool visualizer used daily by Bitcoin developers.',
    tier: 'strong',
    groups: ['bitcoin', 'community'],
  },
  10: {
    id: 10,
    title: 'Bitcoin Optech',
    url: 'https://bitcoinops.org/',
    blurb: 'Technical explainers and newsletters on scaling, fees, and protocol upgrades.',
    tier: 'must',
    groups: ['bitcoin', 'community'],
  },
  11: {
    id: 11,
    title: 'Transactions developer guide',
    url: 'https://developer.bitcoin.org/devguide/transactions.html',
    blurb: 'Official walkthrough of inputs, outputs, fees, and serialization.',
    tier: 'strong',
    groups: ['bitcoin'],
  },
  12: {
    id: 12,
    title: 'Bitcoin Script (wiki)',
    url: 'https://en.bitcoin.it/wiki/Script',
    blurb: "Opcode reference for Bitcoin's stack-based locking language.",
    tier: 'strong',
    groups: ['bitcoin'],
  },
  13: {
    id: 13,
    title: 'SegWit (BIP-141) & Taproot (BIP-341)',
    url: 'https://github.com/bitcoin/bips/blob/master/bip-0141.mediawiki',
    blurb: 'Consensus changes behind witness weight discounts and Taproot scripts.',
    tier: 'strong',
    groups: ['bitcoin'],
  },
  14: {
    id: 14,
    title: 'Bitcoin Core testing / regtest',
    url: 'https://developer.bitcoin.org/examples/testing.html',
    blurb: 'How to run a private regtest chain for safe local experimentation.',
    tier: 'must',
    groups: ['bitcoin', 'setup'],
  },
  17: {
    id: 17,
    title: 'BOLTs (Lightning specs)',
    url: 'https://github.com/lightning/bolts',
    blurb: 'Base Layer Open Protocols: the wire-level Lightning specifications.',
    tier: 'must',
    groups: ['lightning'],
  },
  18: {
    id: 18,
    title: 'LND (GitHub)',
    url: 'https://github.com/lightningnetwork/lnd',
    blurb: 'Lightning Network Daemon. Primary stack used in this curriculum.',
    tier: 'must',
    groups: ['lightning', 'building'],
  },
  19: {
    id: 19,
    title: 'LND documentation',
    url: 'https://docs.lightning.engineering/',
    blurb: "Install, configure, and use LND's gRPC/REST APIs.",
    tier: 'must',
    groups: ['lightning', 'building', 'setup'],
  },
  22: {
    id: 22,
    title: 'LDK (GitHub)',
    url: 'https://github.com/lightningdevkit/rust-lightning',
    blurb: 'Lightning Dev Kit for embedding Lightning in custom wallets and apps.',
    tier: 'must',
    groups: ['lightning', 'building'],
  },
  23: {
    id: 23,
    title: 'LDK documentation',
    url: 'https://lightningdevkit.org/',
    blurb: 'Guides and language bindings for building with LDK.',
    tier: 'must',
    groups: ['lightning', 'building'],
  },
  24: {
    id: 24,
    title: 'LDK sample apps',
    url: 'https://github.com/lightningdevkit',
    blurb: 'Example projects and bindings across the Lightning Dev Kit org.',
    tier: 'strong',
    groups: ['building'],
  },
  25: {
    id: 25,
    title: 'Mastering the Lightning Network',
    url: `${ML}/README.md`,
    blurb: 'Open-source book covering channels, HTLCs, routing, and invoices.',
    tier: 'must',
    groups: ['lightning'],
  },
  26: {
    id: 26,
    title: 'Polar',
    url: 'https://lightningpolar.com/',
    blurb: 'Local Lightning lab with bitcoind + LND/CLN nodes in Docker.',
    tier: 'must',
    groups: ['lightning', 'setup'],
  },
  28: {
    id: 28,
    title: 'Boltz',
    url: 'https://docs.boltz.exchange/',
    blurb: 'Submarine swaps between on-chain Bitcoin and Lightning.',
    tier: 'strong',
    groups: ['lightning', 'community'],
  },
  29: {
    id: 29,
    title: 'Ride The Lightning (RTL)',
    url: 'https://github.com/Ride-The-Lightning/RTL',
    blurb: 'Web dashboard for operating LND, CLN, and Eclair nodes.',
    tier: 'strong',
    groups: ['building', 'community'],
  },
  31: {
    id: 31,
    title: 'Alby',
    url: 'https://getalby.com/',
    blurb: 'Browser Lightning wallet and Nostr Wallet Connect tooling for apps.',
    tier: 'strong',
    groups: ['building'],
  },
  33: {
    id: 33,
    title: 'LNBits',
    url: 'https://lnbits.com/',
    blurb: 'Lightweight Lightning accounts and extensions for hacks and merchants.',
    tier: 'strong',
    groups: ['building', 'community'],
  },
  36: {
    id: 36,
    title: 'Bitcoin Design Guide',
    url: 'https://bitcoin.design/',
    blurb: 'UX patterns and research for Bitcoin and Lightning product design.',
    tier: 'strong',
    groups: ['building'],
  },
  37: {
    id: 37,
    title: 'Bitcoin Core CONTRIBUTING.md',
    url: 'https://github.com/bitcoin/bitcoin/blob/master/CONTRIBUTING.md',
    blurb: 'How maintainers expect patches, reviews, and PRs to look.',
    tier: 'must',
    groups: ['community'],
  },
  39: {
    id: 39,
    title: 'Bitcoin Optech Newsletter',
    url: 'https://bitcoinops.org/en/newsletters/',
    blurb: 'Weekly digest of protocol work, wallets, and Lightning developments.',
    tier: 'strong',
    groups: ['community'],
  },
  40: {
    id: 40,
    title: 'Delving Bitcoin',
    url: 'https://delvingbitcoin.org/',
    blurb: 'Research forum for Bitcoin protocol discussion and design notes.',
    tier: 'strong',
    groups: ['community'],
  },
}

function ref(id: number, focus?: string, url?: string): ChapterResourceRef {
  return focus || url ? { id, focus, url } : { id }
}

/**
 * Per-chapter further reading (3–5 links). Book entries include the relevant
 * Mastering Bitcoin / Mastering Lightning chapters. LND is the primary stack.
 */
export const CHAPTER_RESOURCES: Record<string, ChapterResourceRef[]> = {
  'money-and-bitcoin': [
    ref(7, 'Ch. 1 Introduction', `${MB}/ch01_intro.adoc`),
    ref(10),
  ],
  '01-hashing': [
    ref(7, 'Ch. 2 Overview (hashing & fingerprints)', `${MB}/ch02_overview.adoc`),
    ref(8),
  ],
  'keys-signatures': [
    ref(7, 'Ch. 4 Keys and Addresses, Ch. 8 Signatures', `${MB}/ch04_keys.adoc`),
    ref(8),
  ],
  'bitcoin-architecture': [ref(1), ref(4), ref(8)],
  'bitcoin-core': [ref(1), ref(2), ref(14)],
  'node-interaction': [ref(3), ref(14)],
  'utxo-model': [
    ref(7, 'Ch. 6 Transactions (UTXOs & change)', `${MB}/ch06_transactions.adoc`),
    ref(4),
    ref(8),
  ],
  transactions: [ref(9), ref(11), ref(13)],
  'blocks-blockchain': [ref(4), ref(8), ref(9)],
  'mining-rewards': [ref(9), ref(10)],
  'block-size': [ref(10), ref(13)],
  'script-basics': [ref(11), ref(12), ref(13)],
  'core-rpc-scripts': [ref(1), ref(3), ref(14)],
  'lightning-architecture': [
    ref(17),
    ref(
      25,
      'Ch. 3 How LN Works, Ch. 6 Lightning Network Architecture',
      `${ML}/03_how_ln_works.asciidoc`
    ),
  ],
  'payment-channels': [
    ref(17),
    ref(25, 'Ch. 7 Payment Channels', `${ML}/07_payment_channels.asciidoc`),
  ],
  'commitment-revocation': [
    ref(17),
    ref(
      25,
      'Ch. 7 Payment Channels, Ch. 9 Channel Operation and Payment Forwarding',
      `${ML}/07_payment_channels.asciidoc`
    ),
  ],
  htlcs: [
    ref(17),
    ref(
      25,
      'Ch. 8 Routing on a Network of Payment Channels (HTLCs)',
      `${ML}/08_routing_htlcs.asciidoc`
    ),
  ],
  routing: [
    ref(17),
    ref(
      25,
      'Ch. 10 Onion Routing, Ch. 11 Gossip, Ch. 12 Pathfinding',
      `${ML}/12_path_finding.asciidoc`
    ),
  ],
  liquidity: [
    ref(
      25,
      'Ch. 5 Operating a Lightning Network Node, Ch. 9 Channel Operation',
      `${ML}/05_node_operations.asciidoc`
    ),
    ref(28),
  ],
  invoices: [
    ref(17),
    ref(19),
    ref(25, 'Ch. 15 Lightning Payment Requests', `${ML}/15_payment_requests.asciidoc`),
  ],
  'lightning-payments': [
    ref(17),
    ref(18),
    ref(19),
    ref(
      25,
      'Ch. 3 How LN Works, Ch. 12 Pathfinding and Payment Delivery',
      `${ML}/12_path_finding.asciidoc`
    ),
  ],
  'lightning-practical': [ref(18), ref(19), ref(26)],
  'developer-tools': [ref(18), ref(19), ref(22), ref(23)],
  'wallets-integrations': [ref(22), ref(23), ref(24), ref(31), ref(36)],
  'apis-payment-flows': [ref(19), ref(33)],
  'ln-infrastructure': [ref(18), ref(19), ref(29)],
  'build-lightning-app': [ref(19), ref(24), ref(31), ref(33), ref(36)],
  'open-source-git': [ref(1), ref(18), ref(37)],
  'community-ecosystem': [ref(9), ref(28), ref(29), ref(39), ref(40)],
}

export const DOCS_SECTIONS: Array<{
  id: string
  title: string
  description: string
  resourceIds: number[]
}> = [
  {
    id: 'setup',
    title: 'Install & local setup',
    description: 'Get Bitcoin Core, regtest, Polar, and LND running locally.',
    resourceIds: [2, 14, 26, 19, 1],
  },
  {
    id: 'bitcoin',
    title: 'Bitcoin protocol',
    description: 'Core reference material for nodes, transactions, scripts, and explorers.',
    resourceIds: [4, 3, 7, 8, 9, 10, 11, 12, 13],
  },
  {
    id: 'lightning',
    title: 'Lightning Network',
    description:
      'Specs and books. LND is the primary stack in this course; LDK is covered for embedded wallets.',
    resourceIds: [17, 25, 18, 19, 22, 23, 28],
  },
  {
    id: 'building',
    title: 'Building apps',
    description: 'Wallets, APIs, dashboards, and UX resources for shipping Lightning products.',
    resourceIds: [24, 29, 31, 33, 36],
  },
  {
    id: 'community',
    title: 'Open source & community',
    description: 'Contribution guides, research forums, and ecosystem projects.',
    resourceIds: [37, 39, 40, 9, 28, 29, 33],
  },
]

export function getResourcesByIds(ids: number[]): Resource[] {
  return ids.map((id) => RESOURCES[id]).filter(Boolean)
}

export function getChapterResources(slug: string): ChapterResource[] {
  const refs = CHAPTER_RESOURCES[slug] ?? []
  const out: ChapterResource[] = []
  for (const item of refs) {
    const resource = RESOURCES[item.id]
    if (!resource) continue
    out.push({
      ...resource,
      focus: item.focus,
      href: item.url ?? resource.url,
    })
  }
  return out
}
