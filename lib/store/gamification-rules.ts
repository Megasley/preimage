import type { Badge, ChapterMeta } from '@/lib/exercise/types'

export const PART_LABELS: Record<number, { title: string; subtitle: string }> = {
  1: { title: 'Part 1', subtitle: 'Money & Bitcoin foundations' },
  2: { title: 'Part 2', subtitle: 'Bitcoin protocol deep dive' },
  3: { title: 'Part 3', subtitle: 'Lightning Network' },
  4: { title: 'Part 4', subtitle: 'Building on Lightning' },
  5: { title: 'Part 5', subtitle: 'Open source & community' },
}

/**
 * Full curriculum: covers workshop topics without day-based framing.
 * Slug `01-hashing` is the reference implementation (Chapter 2).
 */
export const ALL_CHAPTERS: ChapterMeta[] = [
  // Part 1: Money & Bitcoin foundations
  { slug: 'money-and-bitcoin', number: 1, title: 'Money & why Bitcoin matters', part: 1 },
  { slug: '01-hashing', number: 2, title: 'Hashing & fingerprints', part: 1 },
  { slug: 'keys-signatures', number: 3, title: 'Keys & signatures', part: 1 },
  { slug: 'bitcoin-architecture', number: 4, title: 'Bitcoin architecture', part: 1 },
  { slug: 'bitcoin-core', number: 5, title: 'Running Bitcoin Core', part: 1 },
  { slug: 'node-interaction', number: 6, title: 'Interacting with Bitcoin nodes', part: 1 },

  // Part 2: Bitcoin protocol
  { slug: 'utxo-model', number: 7, title: 'UTXOs', part: 2 },
  { slug: 'transactions', number: 8, title: 'Bitcoin transactions', part: 2 },
  { slug: 'blocks-blockchain', number: 9, title: 'Blocks & the blockchain', part: 2 },
  { slug: 'mining-rewards', number: 10, title: 'Mining & block rewards', part: 2 },
  { slug: 'block-size', number: 11, title: 'Block size & throughput', part: 2 },
  { slug: 'script-basics', number: 12, title: 'Bitcoin scripting', part: 2 },
  { slug: 'core-rpc-scripts', number: 13, title: 'Scripts that talk to Bitcoin Core', part: 2 },

  // Part 3: Lightning Network
  { slug: 'lightning-architecture', number: 14, title: 'Lightning Network architecture', part: 3 },
  { slug: 'payment-channels', number: 15, title: 'Payment channels', part: 3 },
  { slug: 'commitment-revocation', number: 16, title: 'Commitment & revocation', part: 3 },
  { slug: 'htlcs', number: 17, title: 'HTLCs', part: 3 },
  { slug: 'routing', number: 18, title: 'Routing', part: 3 },
  { slug: 'liquidity', number: 19, title: 'Liquidity', part: 3 },
  { slug: 'invoices', number: 20, title: 'Invoices', part: 3 },
  { slug: 'lightning-payments', number: 21, title: 'Lightning payments', part: 3 },
  { slug: 'lightning-practical', number: 22, title: 'Practical Lightning exercises', part: 3 },

  // Part 4: Building on Lightning
  { slug: 'developer-tools', number: 23, title: 'Lightning developer tools', part: 4 },
  { slug: 'wallets-integrations', number: 24, title: 'Wallet integrations', part: 4 },
  { slug: 'apis-payment-flows', number: 25, title: 'APIs & payment flows', part: 4 },
  { slug: 'ln-infrastructure', number: 26, title: 'Lightning infrastructure', part: 4 },
  { slug: 'build-lightning-app', number: 27, title: 'Build a Lightning application', part: 4 },

  // Part 5: Open source & community
  { slug: 'open-source-git', number: 28, title: 'Open source & Git workflows', part: 5 },
  { slug: 'community-ecosystem', number: 29, title: 'Community & the ecosystem', part: 5 },
]

/** XP awarded per chapter: tune as difficulty increases. */
export const CHAPTER_XP: Record<string, number> = {
  'money-and-bitcoin': 80,
  '01-hashing': 100,
  'keys-signatures': 100,
  'bitcoin-architecture': 100,
  'bitcoin-core': 120,
  'node-interaction': 120,
  'utxo-model': 120,
  transactions: 120,
  'blocks-blockchain': 130,
  'mining-rewards': 130,
  'block-size': 100,
  'script-basics': 120,
  'core-rpc-scripts': 150,
  'lightning-architecture': 100,
  'payment-channels': 120,
  'commitment-revocation': 150,
  htlcs: 150,
  routing: 130,
  liquidity: 120,
  invoices: 130,
  'lightning-payments': 140,
  'lightning-practical': 160,
  'developer-tools': 100,
  'wallets-integrations': 120,
  'apis-payment-flows': 130,
  'ln-infrastructure': 130,
  'build-lightning-app': 200,
  'open-source-git': 100,
  'community-ecosystem': 80,
}

export const BADGES: Badge[] = [
  {
    id: 'money-mind',
    name: 'Monetary Historian',
    description: 'Complete Chapter 1: Money & why Bitcoin matters',
  },
  {
    id: 'first-hash',
    name: 'Hash Master',
    description: 'Complete the hashing exercise',
  },
  {
    id: 'bitcoin-foundations',
    name: 'Bitcoin Foundations',
    description: 'Complete Part 1: Money & Bitcoin foundations',
  },
  {
    id: 'protocol-complete',
    name: 'Protocol Native',
    description: 'Complete Part 2: Bitcoin protocol deep dive',
  },
  {
    id: 'lightning-spark',
    name: 'Lightning Spark',
    description: 'Complete your first Lightning Network chapter',
  },
  {
    id: 'lightning-builder',
    name: 'Lightning Builder',
    description: 'Complete Part 4: Building on Lightning',
  },
  {
    id: 'open-contributor',
    name: 'Open Contributor',
    description: 'Complete Part 5: Open source & community',
  },
  {
    id: 'master-architect',
    name: 'Master Architect',
    description: 'Ship your capstone Lightning project',
  },
]

export type BadgeCondition = {
  badgeId: string
  check: (ctx: BadgeCheckContext) => boolean
}

export type BadgeCheckContext = {
  completedChapters: string[]
  justCompletedChapter?: string
}

function partSlugs(part: number): string[] {
  return ALL_CHAPTERS.filter((c) => c.part === part).map((c) => c.slug)
}

function partComplete(part: number, completed: string[]): boolean {
  return partSlugs(part).every((slug) => completed.includes(slug))
}

export const BADGE_CONDITIONS: BadgeCondition[] = [
  {
    badgeId: 'money-mind',
    check: (ctx) =>
      ctx.justCompletedChapter === 'money-and-bitcoin' ||
      ctx.completedChapters.includes('money-and-bitcoin'),
  },
  {
    badgeId: 'first-hash',
    check: (ctx) =>
      ctx.justCompletedChapter === '01-hashing' ||
      ctx.completedChapters.includes('01-hashing'),
  },
  {
    badgeId: 'bitcoin-foundations',
    check: (ctx) => partComplete(1, ctx.completedChapters),
  },
  {
    badgeId: 'protocol-complete',
    check: (ctx) => partComplete(2, ctx.completedChapters),
  },
  {
    badgeId: 'lightning-spark',
    check: (ctx) =>
      ctx.justCompletedChapter === 'lightning-architecture' ||
      ctx.completedChapters.includes('lightning-architecture'),
  },
  {
    badgeId: 'lightning-builder',
    check: (ctx) => partComplete(4, ctx.completedChapters),
  },
  {
    badgeId: 'open-contributor',
    check: (ctx) => partComplete(5, ctx.completedChapters),
  },
]

export function getNextChapterSlug(slug: string): string | null {
  const index = ALL_CHAPTERS.findIndex((c) => c.slug === slug)
  if (index === -1 || index === ALL_CHAPTERS.length - 1) return null
  return ALL_CHAPTERS[index + 1].slug
}

export function getXpForChapter(slug: string): number {
  return CHAPTER_XP[slug] ?? 100
}
