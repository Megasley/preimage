export type CapstoneStatus = 'draft' | 'submitted' | 'reviewing' | 'shipped'

export type CapstoneSubmission = {
  id: string
  userId: string
  projectName: string
  elevatorPitch: string | null
  githubUrl: string | null
  details: string | null
  status: CapstoneStatus
  shippedAt: string | null
  createdAt: string
}

export type UserRecord = {
  id: string
  email: string | null
  nostrPubkey: string | null
  displayName: string | null
  fullName: string | null
  bio: string | null
  roleTitle: string | null
  githubId: string | null
  githubUsername: string | null
  avatarUrl: string | null
  countryCode: string | null
  publicProfileOptIn: boolean
  leaderboardOptIn: boolean
  createdAt: string
}

export type LeaderboardRow = {
  id: string
  name: string
  xp: number
  completedCount?: number
  badgesCount?: number
  activityDates?: string[]
  avatarUrl?: string | null
  roleTitle?: string | null
  countryCode?: string | null
  partTrail?: boolean[]
}

export type PublicProfile = {
  id: string
  displayName: string
  fullName: string | null
  bio: string | null
  roleTitle: string | null
  githubUsername: string | null
  avatarUrl: string | null
  createdAt: string
  xp: number
  completedCount: number
  completedChapters: string[]
  badges: Array<{ id: string; name: string; description: string; unlockedAt: string }>
  partTrail: boolean[]
  rank: number | null
  shippedCapstones: CapstoneSubmission[]
}

export type CohortRecord = {
  id: string
  code: string
  name: string
  ownerId: string
  createdAt: string
}

export type CohortMemberRole = 'instructor' | 'learner'

export type CohortMembership = {
  cohortId: string
  userId: string
  role: CohortMemberRole
  joinedAt: string
}

export type CohortRosterRow = {
  userId: string
  displayName: string
  avatarUrl: string | null
  githubUsername: string | null
  role: CohortMemberRole
  joinedAt: string
  xp: number
  completedCount: number
  completedChapters: string[]
  partTrail: boolean[]
  lastActiveDate: string | null
}

export type CohortSummary = CohortRecord & {
  memberCount: number
  role: CohortMemberRole
}

export interface DataStore {
  ensureSchema(): Promise<void>

  createUser(input: {
    email?: string | null
    nostrPubkey?: string | null
    githubId?: string | null
    githubUsername?: string | null
    avatarUrl?: string | null
    fullName?: string | null
    displayName?: string | null
  }): Promise<UserRecord>
  findUserById(id: string): Promise<UserRecord | null>
  findUserByEmail(email: string): Promise<UserRecord | null>
  findUserByNostrPubkey(pubkey: string): Promise<UserRecord | null>
  findUserByGithubId(githubId: string): Promise<UserRecord | null>
  linkUserEmail(userId: string, email: string): Promise<UserRecord>
  linkUserNostr(userId: string, pubkey: string): Promise<UserRecord>
  linkUserGithub(
    userId: string,
    input: { githubId: string; githubUsername: string; avatarUrl?: string | null; accessToken?: string | null }
  ): Promise<UserRecord>
  saveGithubAccessToken(userId: string, accessToken: string): Promise<void>
  getGithubAccessToken(userId: string): Promise<string | null>
  updateUserProfile(
    userId: string,
    patch: {
      displayName?: string | null
      fullName?: string | null
      bio?: string | null
      roleTitle?: string | null
      countryCode?: string | null
      publicProfileOptIn?: boolean
      leaderboardOptIn?: boolean
    }
  ): Promise<UserRecord>
  deleteUser(userId: string): Promise<void>

  saveEmailToken(
    tokenHash: string,
    userId: string,
    expiresAt: Date,
    pendingEmail?: string | null
  ): Promise<void>
  consumeEmailToken(tokenHash: string): Promise<{ userId: string; pendingEmail: string | null } | null>

  saveNostrChallenge(challenge: string, expiresAt: Date): Promise<void>
  consumeNostrChallenge(challenge: string): Promise<boolean>

  getProgress(userId: string): Promise<import('@/lib/progress/types').SyncProgressPayload | null>
  saveProgress(userId: string, payload: import('@/lib/progress/types').SyncProgressPayload): Promise<void>

  getLeaderboard(limit: number): Promise<LeaderboardRow[]>

  getCapstoneByUser(userId: string): Promise<CapstoneSubmission | null>
  saveCapstoneSubmission(input: Omit<CapstoneSubmission, 'createdAt' | 'shippedAt'> & { shippedAt?: string | null }): Promise<CapstoneSubmission>
  updateCapstoneStatus(id: string, status: CapstoneStatus): Promise<CapstoneSubmission>
  listShippedCapstones(userId: string): Promise<CapstoneSubmission[]>
  listPendingCapstones(): Promise<CapstoneSubmission[]>
  getPublicProfile(userId: string): Promise<PublicProfile | null>

  createCohort(input: { name: string; ownerId: string }): Promise<CohortRecord>
  findCohortByCode(code: string): Promise<CohortRecord | null>
  findCohortById(id: string): Promise<CohortRecord | null>
  joinCohort(code: string, userId: string): Promise<CohortRecord>
  listCohortsForUser(userId: string): Promise<CohortSummary[]>
  getCohortRoster(cohortId: string): Promise<CohortRosterRow[]>
  getCohortMembership(cohortId: string, userId: string): Promise<CohortMembership | null>
}
