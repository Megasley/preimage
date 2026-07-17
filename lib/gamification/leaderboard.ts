export type LeaderboardEntry = {
  id: string
  name: string
  xp: number
  isYou?: boolean
  completedCount?: number
  badgesCount?: number
  activityDates?: string[]
  roleTitle?: string | null
  countryCode?: string | null
  partTrail?: boolean[]
}

const COMMUNITY_BUILDERS: Omit<LeaderboardEntry, 'isYou'>[] = [
  { id: 'ghost', name: 'SatoshisGhost', xp: 1490 },
  { id: 'runner', name: 'NodeRunner', xp: 1180 },
  { id: 'spark', name: 'LightningSpark', xp: 980 },
  { id: 'hash', name: 'HashPilot', xp: 820 },
  { id: 'channel', name: 'ChannelOps', xp: 640 },
  { id: 'mempool', name: 'MempoolMaven', xp: 420 },
]

export function buildSampleLeaderboard(userXp: number): LeaderboardEntry[] {
  const you: LeaderboardEntry = { id: 'you', name: 'You', xp: userXp, isYou: true }
  const entries = [...COMMUNITY_BUILDERS, you].sort((a, b) => b.xp - a.xp)
  return entries
}

/** @deprecated use buildSampleLeaderboard */
export function buildLeaderboard(userXp: number): LeaderboardEntry[] {
  return buildSampleLeaderboard(userXp)
}

export function getLeaderboardRank(entries: LeaderboardEntry[]): number {
  const index = entries.findIndex((e) => e.isYou)
  return index === -1 ? entries.length : index + 1
}

export function getLeaderboardPercentile(rank: number, total: number): number {
  if (total <= 1) return 100
  return Math.round(((total - rank) / (total - 1)) * 100)
}
