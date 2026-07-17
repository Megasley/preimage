import type {
  CapstoneStatus,
  CapstoneSubmission,
  CohortMembership,
  CohortRecord,
  CohortRosterRow,
  CohortSummary,
  DataStore,
  LeaderboardRow,
  PublicProfile,
  UserRecord,
} from '@/lib/db/types'
import type { SyncProgressPayload } from '@/lib/progress/types'
import { publicDisplayName } from '@/lib/auth/display-name'
import { computePartTrail } from '@/lib/gamification/part-trail'
import { generateCohortCode, normalizeCohortCode, progressFields } from '@/lib/cohorts/helpers'
import {
  loadDevMemorySnapshot,
  saveDevMemorySnapshot,
  type DevMemorySnapshot,
} from '@/lib/db/dev-store-persistence'

function nowIso(): string {
  return new Date().toISOString()
}

function emptyUser(input: {
  email?: string | null
  nostrPubkey?: string | null
  githubId?: string | null
  githubUsername?: string | null
  avatarUrl?: string | null
  fullName?: string | null
  displayName?: string | null
}): UserRecord {
  return {
    id: crypto.randomUUID(),
    email: input.email ?? null,
    nostrPubkey: input.nostrPubkey ?? null,
    displayName: input.displayName ?? null,
    fullName: input.fullName ?? null,
    bio: null,
    roleTitle: null,
    githubId: input.githubId ?? null,
    githubUsername: input.githubUsername ?? null,
    avatarUrl: input.avatarUrl ?? null,
    countryCode: null,
    publicProfileOptIn: false,
    leaderboardOptIn: false,
    createdAt: nowIso(),
  }
}

export class MemoryStore implements DataStore {
  private users = new Map<string, UserRecord>()
  private emailIndex = new Map<string, string>()
  private nostrIndex = new Map<string, string>()
  private githubIndex = new Map<string, string>()
  private capstones = new Map<string, CapstoneSubmission>()
  private emailTokens = new Map<
    string,
    { userId: string; expiresAt: number; pendingEmail: string | null }
  >()
  private nostrChallenges = new Map<string, number>()
  private progress = new Map<string, SyncProgressPayload>()
  private githubTokens = new Map<string, string>()
  private cohorts = new Map<string, CohortRecord>()
  private cohortCodeIndex = new Map<string, string>()
  private cohortMembers = new Map<string, CohortMembership>()
  private persistTimer: ReturnType<typeof setTimeout> | null = null

  constructor(snapshot?: DevMemorySnapshot | null) {
    if (!snapshot) return
    for (const user of snapshot.users) {
      this.users.set(user.id, user)
      if (user.email) this.emailIndex.set(user.email, user.id)
      if (user.nostrPubkey) this.nostrIndex.set(user.nostrPubkey, user.id)
      if (user.githubId) this.githubIndex.set(user.githubId, user.id)
    }
    for (const [userId, payload] of snapshot.progress) {
      this.progress.set(userId, payload)
    }
    for (const [userId, token] of snapshot.githubTokens ?? []) {
      this.githubTokens.set(userId, token)
    }
    for (const cap of snapshot.capstones) {
      this.capstones.set(cap.id, cap)
    }
    for (const cohort of snapshot.cohorts ?? []) {
      this.cohorts.set(cohort.id, cohort)
      this.cohortCodeIndex.set(cohort.code, cohort.id)
    }
    for (const member of snapshot.cohortMembers ?? []) {
      this.cohortMembers.set(`${member.cohortId}:${member.userId}`, member)
    }
  }

  private schedulePersist(): void {
    if (this.persistTimer) clearTimeout(this.persistTimer)
    this.persistTimer = setTimeout(() => {
      saveDevMemorySnapshot({
        users: Array.from(this.users.values()),
        progress: Array.from(this.progress.entries()),
        capstones: Array.from(this.capstones.values()),
        githubTokens: Array.from(this.githubTokens.entries()),
        cohorts: Array.from(this.cohorts.values()),
        cohortMembers: Array.from(this.cohortMembers.values()),
      })
    }, 250)
  }

  private touch(): void {
    this.schedulePersist()
  }

  async ensureSchema(): Promise<void> {}

  async createUser(input: Parameters<DataStore['createUser']>[0]): Promise<UserRecord> {
    const user = emptyUser(input)
    this.users.set(user.id, user)
    if (user.email) this.emailIndex.set(user.email, user.id)
    if (user.nostrPubkey) this.nostrIndex.set(user.nostrPubkey, user.id)
    if (user.githubId) this.githubIndex.set(user.githubId, user.id)
    this.touch()
    return user
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    return this.users.get(id) ?? null
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const id = this.emailIndex.get(email)
    return id ? (this.users.get(id) ?? null) : null
  }

  async findUserByNostrPubkey(pubkey: string): Promise<UserRecord | null> {
    const id = this.nostrIndex.get(pubkey)
    return id ? (this.users.get(id) ?? null) : null
  }

  async findUserByGithubId(githubId: string): Promise<UserRecord | null> {
    const id = this.githubIndex.get(githubId)
    return id ? (this.users.get(id) ?? null) : null
  }

  async linkUserEmail(userId: string, email: string): Promise<UserRecord> {
    const user = this.users.get(userId)
    if (!user) throw new Error('User not found')
    if (user.email) this.emailIndex.delete(user.email)
    user.email = email
    this.emailIndex.set(email, userId)
    this.touch()
    return user
  }

  async linkUserNostr(userId: string, pubkey: string): Promise<UserRecord> {
    const user = this.users.get(userId)
    if (!user) throw new Error('User not found')
    if (user.nostrPubkey) this.nostrIndex.delete(user.nostrPubkey)
    user.nostrPubkey = pubkey
    this.nostrIndex.set(pubkey, userId)
    this.touch()
    return user
  }

  async linkUserGithub(
    userId: string,
    input: { githubId: string; githubUsername: string; avatarUrl?: string | null; accessToken?: string | null }
  ): Promise<UserRecord> {
    const user = this.users.get(userId)
    if (!user) throw new Error('User not found')
    if (user.githubId) this.githubIndex.delete(user.githubId)
    user.githubId = input.githubId
    user.githubUsername = input.githubUsername
    if (input.avatarUrl) user.avatarUrl = input.avatarUrl
    this.githubIndex.set(input.githubId, userId)
    if (input.accessToken) {
      this.githubTokens.set(userId, input.accessToken)
    }
    this.touch()
    return user
  }

  async saveGithubAccessToken(userId: string, accessToken: string): Promise<void> {
    if (!this.users.has(userId)) throw new Error('User not found')
    this.githubTokens.set(userId, accessToken)
    this.touch()
  }

  async getGithubAccessToken(userId: string): Promise<string | null> {
    return this.githubTokens.get(userId) ?? null
  }

  async updateUserProfile(
    userId: string,
    patch: Parameters<DataStore['updateUserProfile']>[1]
  ): Promise<UserRecord> {
    const user = this.users.get(userId)
    if (!user) throw new Error('User not found')
    if (patch.displayName !== undefined) user.displayName = patch.displayName
    if (patch.fullName !== undefined) user.fullName = patch.fullName
    if (patch.bio !== undefined) user.bio = patch.bio
    if (patch.roleTitle !== undefined) user.roleTitle = patch.roleTitle
    if (patch.countryCode !== undefined) user.countryCode = patch.countryCode
    if (patch.publicProfileOptIn !== undefined) user.publicProfileOptIn = patch.publicProfileOptIn
    if (patch.leaderboardOptIn !== undefined) user.leaderboardOptIn = patch.leaderboardOptIn
    this.touch()
    return user
  }

  async deleteUser(userId: string): Promise<void> {
    const user = this.users.get(userId)
    if (user?.email) this.emailIndex.delete(user.email)
    if (user?.nostrPubkey) this.nostrIndex.delete(user.nostrPubkey)
    if (user?.githubId) this.githubIndex.delete(user.githubId)
    this.users.delete(userId)
    this.progress.delete(userId)
    this.githubTokens.delete(userId)
    this.touch()
  }

  async saveEmailToken(
    tokenHash: string,
    userId: string,
    expiresAt: Date,
    pendingEmail: string | null = null
  ): Promise<void> {
    this.emailTokens.set(tokenHash, {
      userId,
      expiresAt: expiresAt.getTime(),
      pendingEmail,
    })
  }

  async consumeEmailToken(
    tokenHash: string
  ): Promise<{ userId: string; pendingEmail: string | null } | null> {
    const entry = this.emailTokens.get(tokenHash)
    if (!entry) return null
    this.emailTokens.delete(tokenHash)
    if (Date.now() > entry.expiresAt) return null
    return { userId: entry.userId, pendingEmail: entry.pendingEmail }
  }

  async saveNostrChallenge(challenge: string, expiresAt: Date): Promise<void> {
    this.nostrChallenges.set(challenge, expiresAt.getTime())
  }

  async consumeNostrChallenge(challenge: string): Promise<boolean> {
    const expiresAt = this.nostrChallenges.get(challenge)
    if (!expiresAt) return false
    this.nostrChallenges.delete(challenge)
    return Date.now() <= expiresAt
  }

  async getProgress(userId: string): Promise<SyncProgressPayload | null> {
    return this.progress.get(userId) ?? null
  }

  async saveProgress(userId: string, payload: SyncProgressPayload): Promise<void> {
    this.progress.set(userId, payload)
    this.touch()
  }

  async getLeaderboard(limit: number): Promise<LeaderboardRow[]> {
    const rows: LeaderboardRow[] = []
    for (const user of Array.from(this.users.values())) {
      if (!user.leaderboardOptIn) continue
      const payload = this.progress.get(user.id)
      if (!payload) continue
      rows.push({
        id: user.id,
        name: publicDisplayName(user),
        xp: payload.xp,
        completedCount: payload.completedChapters.length,
        badgesCount: payload.badges.length,
        activityDates: payload.activityDates,
        avatarUrl: user.avatarUrl,
        roleTitle: user.roleTitle,
        countryCode: user.countryCode,
        partTrail: computePartTrail(payload.completedChapters),
      })
    }
    return rows.sort((a, b) => b.xp - a.xp).slice(0, limit)
  }

  async getCapstoneByUser(userId: string): Promise<CapstoneSubmission | null> {
    return (
      Array.from(this.capstones.values()).find((cap) => cap.userId === userId) ?? null
    )
  }

  async saveCapstoneSubmission(
    input: Omit<CapstoneSubmission, 'createdAt' | 'shippedAt'> & { shippedAt?: string | null }
  ): Promise<CapstoneSubmission> {
    const record: CapstoneSubmission = {
      id: input.id,
      userId: input.userId,
      projectName: input.projectName,
      elevatorPitch: input.elevatorPitch,
      githubUrl: input.githubUrl,
      details: input.details,
      status: input.status,
      shippedAt: input.shippedAt ?? null,
      createdAt: nowIso(),
    }
    this.capstones.set(record.id, record)
    this.touch()
    return record
  }

  async updateCapstoneStatus(id: string, status: CapstoneStatus): Promise<CapstoneSubmission> {
    const cap = this.capstones.get(id)
    if (!cap) throw new Error('Capstone not found')
    cap.status = status
    if (status === 'shipped') cap.shippedAt = nowIso()
    this.touch()
    return cap
  }

  async listShippedCapstones(userId: string): Promise<CapstoneSubmission[]> {
    return Array.from(this.capstones.values()).filter(
      (c) => c.userId === userId && c.status === 'shipped'
    )
  }

  async listPendingCapstones(): Promise<CapstoneSubmission[]> {
    return Array.from(this.capstones.values())
      .filter((c) => c.status === 'submitted' || c.status === 'reviewing')
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  }

  async getPublicProfile(userId: string): Promise<PublicProfile | null> {
    const user = await this.findUserById(userId)
    if (!user?.publicProfileOptIn) return null
    const payload = this.progress.get(userId)
    const fields = progressFields(payload)
    const board = await this.getLeaderboard(100)
    const rankIndex = board.findIndex((e) => e.id === userId)
    return {
      id: user.id,
      displayName: publicDisplayName(user),
      fullName: user.fullName,
      bio: user.bio,
      roleTitle: user.roleTitle,
      githubUsername: user.githubUsername,
      avatarUrl: user.avatarUrl,
      createdAt: user.createdAt,
      xp: fields.xp,
      completedCount: fields.completedCount,
      completedChapters: fields.completedChapters,
      badges: fields.badges,
      partTrail: fields.partTrail,
      rank: rankIndex >= 0 ? rankIndex + 1 : null,
      shippedCapstones: await this.listShippedCapstones(userId),
    }
  }

  async createCohort(input: { name: string; ownerId: string }): Promise<CohortRecord> {
    if (!this.users.has(input.ownerId)) throw new Error('User not found')
    let code = generateCohortCode()
    while (this.cohortCodeIndex.has(code)) code = generateCohortCode()
    const cohort: CohortRecord = {
      id: crypto.randomUUID(),
      code,
      name: input.name.trim().slice(0, 64) || 'Workshop cohort',
      ownerId: input.ownerId,
      createdAt: nowIso(),
    }
    this.cohorts.set(cohort.id, cohort)
    this.cohortCodeIndex.set(cohort.code, cohort.id)
    this.cohortMembers.set(`${cohort.id}:${input.ownerId}`, {
      cohortId: cohort.id,
      userId: input.ownerId,
      role: 'instructor',
      joinedAt: nowIso(),
    })
    this.touch()
    return cohort
  }

  async findCohortByCode(code: string): Promise<CohortRecord | null> {
    const id = this.cohortCodeIndex.get(normalizeCohortCode(code))
    if (!id) return null
    return this.cohorts.get(id) ?? null
  }

  async findCohortById(id: string): Promise<CohortRecord | null> {
    return this.cohorts.get(id) ?? null
  }

  async joinCohort(code: string, userId: string): Promise<CohortRecord> {
    if (!this.users.has(userId)) throw new Error('User not found')
    const cohort = await this.findCohortByCode(code)
    if (!cohort) throw new Error('Cohort not found')
    const key = `${cohort.id}:${userId}`
    if (!this.cohortMembers.has(key)) {
      this.cohortMembers.set(key, {
        cohortId: cohort.id,
        userId,
        role: cohort.ownerId === userId ? 'instructor' : 'learner',
        joinedAt: nowIso(),
      })
      this.touch()
    }
    return cohort
  }

  async listCohortsForUser(userId: string): Promise<CohortSummary[]> {
    const memberships = Array.from(this.cohortMembers.values()).filter((m) => m.userId === userId)
    return memberships
      .map((m) => {
        const cohort = this.cohorts.get(m.cohortId)
        if (!cohort) return null
        const memberCount = Array.from(this.cohortMembers.values()).filter(
          (row) => row.cohortId === cohort.id
        ).length
        return { ...cohort, memberCount, role: m.role }
      })
      .filter((c): c is CohortSummary => c !== null)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  }

  async getCohortMembership(cohortId: string, userId: string): Promise<CohortMembership | null> {
    return this.cohortMembers.get(`${cohortId}:${userId}`) ?? null
  }

  async getCohortRoster(cohortId: string): Promise<CohortRosterRow[]> {
    if (!this.cohorts.has(cohortId)) return []
    const members = Array.from(this.cohortMembers.values()).filter((m) => m.cohortId === cohortId)
    return members
      .map((m) => {
        const user = this.users.get(m.userId)
        if (!user) return null
        const fields = progressFields(this.progress.get(m.userId))
        return {
          userId: user.id,
          displayName: publicDisplayName(user),
          avatarUrl: user.avatarUrl,
          githubUsername: user.githubUsername,
          role: m.role,
          joinedAt: m.joinedAt,
          xp: fields.xp,
          completedCount: fields.completedCount,
          completedChapters: fields.completedChapters,
          partTrail: fields.partTrail,
          lastActiveDate: fields.lastActiveDate,
        }
      })
      .filter((row): row is CohortRosterRow => row !== null)
      .sort((a, b) => b.xp - a.xp)
  }
}

let singleton: MemoryStore | null = null

export function getMemoryStore(): MemoryStore {
  if (!singleton) singleton = new MemoryStore(loadDevMemorySnapshot())
  return singleton
}

export function resetMemoryStore(): void {
  singleton = null
}
