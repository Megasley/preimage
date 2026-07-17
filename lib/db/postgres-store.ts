import type {
  CapstoneSubmission,
  CapstoneStatus,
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
import { sanitizeProgress } from '@/lib/progress/merge'
import { publicDisplayName } from '@/lib/auth/display-name'
import { computePartTrail } from '@/lib/gamification/part-trail'
import { generateCohortCode, normalizeCohortCode, progressFields } from '@/lib/cohorts/helpers'
import { getPostgresClient } from '@/lib/db/postgres-client'

type UserRow = {
  id: string
  email: string | null
  nostr_pubkey: string | null
  display_name: string | null
  full_name: string | null
  bio: string | null
  role_title: string | null
  github_id: string | null
  github_username: string | null
  avatar_url: string | null
  country_code: string | null
  public_profile_opt_in: boolean
  leaderboard_opt_in: boolean
  created_at: string | Date
}

function rowToUser(row: UserRow): UserRecord {
  return {
    id: row.id,
    email: row.email,
    nostrPubkey: row.nostr_pubkey,
    displayName: row.display_name,
    fullName: row.full_name,
    bio: row.bio,
    roleTitle: row.role_title,
    githubId: row.github_id,
    githubUsername: row.github_username,
    avatarUrl: row.avatar_url,
    countryCode: row.country_code,
    publicProfileOptIn: row.public_profile_opt_in ?? false,
    leaderboardOptIn: row.leaderboard_opt_in ?? false,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  }
}

function rowToCapstone(row: {
  id: string
  user_id: string
  project_name: string
  elevator_pitch: string | null
  github_url: string | null
  details: string | null
  status: string
  shipped_at: string | Date | null
  created_at: string | Date
}): CapstoneSubmission {
  return {
    id: row.id,
    userId: row.user_id,
    projectName: row.project_name,
    elevatorPitch: row.elevator_pitch,
    githubUrl: row.github_url,
    details: row.details,
    status: row.status as CapstoneStatus,
    shippedAt: row.shipped_at
      ? row.shipped_at instanceof Date
        ? row.shipped_at.toISOString()
        : String(row.shipped_at)
      : null,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  }
}

export class PostgresStore implements DataStore {
  private get sql() {
    return getPostgresClient()
  }

  async ensureSchema(): Promise<void> {
    await this.sql`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE,
        nostr_pubkey TEXT UNIQUE,
        display_name TEXT,
        leaderboard_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `
    await this.sql`
      CREATE TABLE IF NOT EXISTS email_login_tokens (
        token_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        pending_email TEXT,
        expires_at TIMESTAMPTZ NOT NULL
      )
    `
    await this.sql`
      CREATE TABLE IF NOT EXISTS nostr_challenges (
        challenge TEXT PRIMARY KEY,
        expires_at TIMESTAMPTZ NOT NULL
      )
    `
    await this.sql`
      CREATE TABLE IF NOT EXISTS user_progress (
        user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
        payload JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS display_name TEXT`
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS leaderboard_opt_in BOOLEAN NOT NULL DEFAULT FALSE`
    await this.sql`ALTER TABLE email_login_tokens ADD COLUMN IF NOT EXISTS pending_email TEXT`
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS github_id TEXT UNIQUE`
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS github_username TEXT`
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT`
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name TEXT`
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT`
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS role_title TEXT`
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS public_profile_opt_in BOOLEAN NOT NULL DEFAULT FALSE`
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS country_code TEXT`
    await this.sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS github_access_token_enc TEXT`
    await this.sql`
      CREATE TABLE IF NOT EXISTS capstone_submissions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        project_name TEXT NOT NULL,
        elevator_pitch TEXT,
        github_url TEXT,
        details TEXT,
        status TEXT NOT NULL DEFAULT 'draft',
        shipped_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `
    await this.sql`
      CREATE TABLE IF NOT EXISTS cohorts (
        id TEXT PRIMARY KEY,
        code TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `
    await this.sql`
      CREATE TABLE IF NOT EXISTS cohort_members (
        cohort_id TEXT NOT NULL REFERENCES cohorts(id) ON DELETE CASCADE,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        role TEXT NOT NULL DEFAULT 'learner',
        joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (cohort_id, user_id)
      )
    `
  }

  async createUser(input: {
    email?: string | null
    nostrPubkey?: string | null
    githubId?: string | null
    githubUsername?: string | null
    avatarUrl?: string | null
    fullName?: string | null
    displayName?: string | null
  }): Promise<UserRecord> {
    const id = crypto.randomUUID()
    const rows = await this.sql`
      INSERT INTO users (id, email, nostr_pubkey, github_id, github_username, avatar_url, full_name, display_name)
      VALUES (
        ${id}, ${input.email ?? null}, ${input.nostrPubkey ?? null},
        ${input.githubId ?? null}, ${input.githubUsername ?? null}, ${input.avatarUrl ?? null},
        ${input.fullName ?? null}, ${input.displayName ?? null}
      )
      RETURNING *
    `
    return rowToUser(rows[0] as UserRow)
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    const rows = await this.sql`SELECT * FROM users WHERE id = ${id}`
    if (rows.length === 0) return null
    return rowToUser(rows[0] as UserRow)
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const rows = await this.sql`SELECT * FROM users WHERE email = ${email}`
    if (rows.length === 0) return null
    return rowToUser(rows[0] as UserRow)
  }

  async findUserByNostrPubkey(pubkey: string): Promise<UserRecord | null> {
    const rows = await this.sql`SELECT * FROM users WHERE nostr_pubkey = ${pubkey}`
    if (rows.length === 0) return null
    return rowToUser(rows[0] as UserRow)
  }

  async findUserByGithubId(githubId: string): Promise<UserRecord | null> {
    const rows = await this.sql`SELECT * FROM users WHERE github_id = ${githubId}`
    if (rows.length === 0) return null
    return rowToUser(rows[0] as UserRow)
  }

  async linkUserEmail(userId: string, email: string): Promise<UserRecord> {
    const rows = await this.sql`
      UPDATE users SET email = ${email} WHERE id = ${userId}
      RETURNING *
    `
    if (rows.length === 0) throw new Error('User not found')
    return rowToUser(rows[0] as UserRow)
  }

  async linkUserNostr(userId: string, pubkey: string): Promise<UserRecord> {
    const rows = await this.sql`
      UPDATE users SET nostr_pubkey = ${pubkey} WHERE id = ${userId}
      RETURNING *
    `
    if (rows.length === 0) throw new Error('User not found')
    return rowToUser(rows[0] as UserRow)
  }

  async linkUserGithub(
    userId: string,
    input: { githubId: string; githubUsername: string; avatarUrl?: string | null; accessToken?: string | null }
  ): Promise<UserRecord> {
    const rows = await this.sql`
      UPDATE users
      SET github_id = ${input.githubId},
          github_username = ${input.githubUsername},
          avatar_url = COALESCE(${input.avatarUrl ?? null}, avatar_url)
      WHERE id = ${userId}
      RETURNING *
    `
    if (rows.length === 0) throw new Error('User not found')
    if (input.accessToken) {
      await this.saveGithubAccessToken(userId, input.accessToken)
    }
    return rowToUser(rows[0] as UserRow)
  }

  async saveGithubAccessToken(userId: string, accessToken: string): Promise<void> {
    const rows = await this.sql`
      UPDATE users SET github_access_token_enc = ${accessToken} WHERE id = ${userId}
      RETURNING id
    `
    if (rows.length === 0) throw new Error('User not found')
  }

  async getGithubAccessToken(userId: string): Promise<string | null> {
    const rows = await this.sql`
      SELECT github_access_token_enc FROM users WHERE id = ${userId}
    `
    if (rows.length === 0) return null
    const token = (rows[0] as { github_access_token_enc: string | null }).github_access_token_enc
    return token ?? null
  }

  async updateUserProfile(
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
  ): Promise<UserRecord> {
    const user = await this.findUserById(userId)
    if (!user) throw new Error('User not found')

    const rows = await this.sql`
      UPDATE users SET
        display_name = ${patch.displayName !== undefined ? patch.displayName : user.displayName},
        full_name = ${patch.fullName !== undefined ? patch.fullName : user.fullName},
        bio = ${patch.bio !== undefined ? patch.bio : user.bio},
        role_title = ${patch.roleTitle !== undefined ? patch.roleTitle : user.roleTitle},
        country_code = ${patch.countryCode !== undefined ? patch.countryCode : user.countryCode},
        public_profile_opt_in = ${patch.publicProfileOptIn !== undefined ? patch.publicProfileOptIn : user.publicProfileOptIn},
        leaderboard_opt_in = ${patch.leaderboardOptIn !== undefined ? patch.leaderboardOptIn : user.leaderboardOptIn}
      WHERE id = ${userId}
      RETURNING *
    `
    return rowToUser(rows[0] as UserRow)
  }

  async deleteUser(userId: string): Promise<void> {
    await this.sql`DELETE FROM users WHERE id = ${userId}`
  }

  async saveEmailToken(
    tokenHash: string,
    userId: string,
    expiresAt: Date,
    pendingEmail: string | null = null
  ): Promise<void> {
    await this.sql`
      INSERT INTO email_login_tokens (token_hash, user_id, pending_email, expires_at)
      VALUES (${tokenHash}, ${userId}, ${pendingEmail}, ${expiresAt.toISOString()})
    `
  }

  async consumeEmailToken(
    tokenHash: string
  ): Promise<{ userId: string; pendingEmail: string | null } | null> {
    const rows = await this.sql`
      DELETE FROM email_login_tokens
      WHERE token_hash = ${tokenHash} AND expires_at > NOW()
      RETURNING user_id, pending_email
    `
    if (rows.length === 0) return null
    const row = rows[0] as { user_id: string; pending_email: string | null }
    return { userId: String(row.user_id), pendingEmail: row.pending_email }
  }

  async saveNostrChallenge(challenge: string, expiresAt: Date): Promise<void> {
    await this.sql`
      INSERT INTO nostr_challenges (challenge, expires_at)
      VALUES (${challenge}, ${expiresAt.toISOString()})
      ON CONFLICT (challenge) DO UPDATE SET expires_at = EXCLUDED.expires_at
    `
  }

  async consumeNostrChallenge(challenge: string): Promise<boolean> {
    const rows = await this.sql`
      DELETE FROM nostr_challenges
      WHERE challenge = ${challenge} AND expires_at > NOW()
      RETURNING challenge
    `
    return rows.length > 0
  }

  async getProgress(userId: string): Promise<SyncProgressPayload | null> {
    const rows = await this.sql`
      SELECT payload FROM user_progress WHERE user_id = ${userId}
    `
    if (rows.length === 0) return null
    return sanitizeProgress((rows[0] as { payload: unknown }).payload)
  }

  async saveProgress(userId: string, payload: SyncProgressPayload): Promise<void> {
    await this.sql`
      INSERT INTO user_progress (user_id, payload, updated_at)
      VALUES (${userId}, ${this.sql.json(payload)}, NOW())
      ON CONFLICT (user_id) DO UPDATE
      SET payload = EXCLUDED.payload, updated_at = NOW()
    `
  }

  async getLeaderboard(limit: number): Promise<LeaderboardRow[]> {
    const rows = await this.sql`
      SELECT u.id, u.email, u.nostr_pubkey, u.display_name, u.avatar_url, u.role_title, u.country_code,
             COALESCE((p.payload->>'xp')::int, 0) AS xp,
             COALESCE(jsonb_array_length(p.payload->'completedChapters'), 0) AS completed_count,
             COALESCE(jsonb_array_length(p.payload->'badges'), 0) AS badges_count,
             p.payload->'activityDates' AS activity_dates,
             p.payload->'completedChapters' AS completed_slugs
      FROM users u
      INNER JOIN user_progress p ON p.user_id = u.id
      WHERE u.leaderboard_opt_in = TRUE
      ORDER BY xp DESC
      LIMIT ${limit}
    `

    return rows.map((row) => {
      const r = row as {
        id: string
        email: string | null
        nostr_pubkey: string | null
        display_name: string | null
        avatar_url: string | null
        role_title: string | null
        country_code: string | null
        xp: number
        completed_count: number
        badges_count: number
        activity_dates: string[] | null
        completed_slugs: string[] | null
      }
      const completedSlugs = Array.isArray(r.completed_slugs) ? r.completed_slugs : []
      return {
        id: r.id,
        name: publicDisplayName({
          id: r.id,
          email: r.email,
          nostrPubkey: r.nostr_pubkey,
          displayName: r.display_name,
        }),
        xp: Number(r.xp) || 0,
        completedCount: Number(r.completed_count) || 0,
        badgesCount: Number(r.badges_count) || 0,
        activityDates: Array.isArray(r.activity_dates) ? r.activity_dates : [],
        avatarUrl: r.avatar_url,
        roleTitle: r.role_title,
        countryCode: r.country_code,
        partTrail: computePartTrail(completedSlugs),
      }
    })
  }

  async getCapstoneByUser(userId: string): Promise<CapstoneSubmission | null> {
    const rows = await this.sql`
      SELECT * FROM capstone_submissions WHERE user_id = ${userId} ORDER BY created_at DESC LIMIT 1
    `
    if (rows.length === 0) return null
    return rowToCapstone(rows[0] as Parameters<typeof rowToCapstone>[0])
  }

  async saveCapstoneSubmission(
    input: Omit<CapstoneSubmission, 'createdAt' | 'shippedAt'> & { shippedAt?: string | null }
  ): Promise<CapstoneSubmission> {
    const rows = await this.sql`
      INSERT INTO capstone_submissions (id, user_id, project_name, elevator_pitch, github_url, details, status, shipped_at)
      VALUES (
        ${input.id}, ${input.userId}, ${input.projectName}, ${input.elevatorPitch},
        ${input.githubUrl}, ${input.details}, ${input.status}, ${input.shippedAt ?? null}
      )
      ON CONFLICT (id) DO UPDATE SET
        project_name = EXCLUDED.project_name,
        elevator_pitch = EXCLUDED.elevator_pitch,
        github_url = EXCLUDED.github_url,
        details = EXCLUDED.details,
        status = EXCLUDED.status,
        shipped_at = EXCLUDED.shipped_at
      RETURNING *
    `
    return rowToCapstone(rows[0] as Parameters<typeof rowToCapstone>[0])
  }

  async updateCapstoneStatus(id: string, status: CapstoneStatus): Promise<CapstoneSubmission> {
    const shippedAt = status === 'shipped' ? new Date().toISOString() : null
    const rows = await this.sql`
      UPDATE capstone_submissions
      SET status = ${status}, shipped_at = COALESCE(${shippedAt}, shipped_at)
      WHERE id = ${id}
      RETURNING *
    `
    if (rows.length === 0) throw new Error('Capstone not found')
    return rowToCapstone(rows[0] as Parameters<typeof rowToCapstone>[0])
  }

  async listShippedCapstones(userId: string): Promise<CapstoneSubmission[]> {
    const rows = await this.sql`
      SELECT * FROM capstone_submissions
      WHERE user_id = ${userId} AND status = 'shipped'
      ORDER BY shipped_at DESC
    `
    return rows.map((r) => rowToCapstone(r as Parameters<typeof rowToCapstone>[0]))
  }

  async listPendingCapstones(): Promise<CapstoneSubmission[]> {
    const rows = await this.sql`
      SELECT * FROM capstone_submissions
      WHERE status IN ('submitted', 'reviewing')
      ORDER BY created_at ASC
    `
    return rows.map((r) => rowToCapstone(r as Parameters<typeof rowToCapstone>[0]))
  }

  async getPublicProfile(userId: string): Promise<PublicProfile | null> {
    const user = await this.findUserById(userId)
    if (!user || !user.publicProfileOptIn) return null

    const progress = await this.getProgress(userId)
    const fields = progressFields(progress)
    const shippedCapstones = await this.listShippedCapstones(userId)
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
      shippedCapstones,
    }
  }

  async createCohort(input: { name: string; ownerId: string }): Promise<CohortRecord> {
    const owner = await this.findUserById(input.ownerId)
    if (!owner) throw new Error('User not found')

    for (let attempt = 0; attempt < 8; attempt++) {
      const code = generateCohortCode()
      const id = crypto.randomUUID()
      try {
        const rows = await this.sql`
          INSERT INTO cohorts (id, code, name, owner_id)
          VALUES (${id}, ${code}, ${input.name.trim().slice(0, 64) || 'Workshop cohort'}, ${input.ownerId})
          RETURNING id, code, name, owner_id, created_at
        `
        await this.sql`
          INSERT INTO cohort_members (cohort_id, user_id, role)
          VALUES (${id}, ${input.ownerId}, 'instructor')
        `
        const row = rows[0] as {
          id: string
          code: string
          name: string
          owner_id: string
          created_at: string | Date
        }
        return {
          id: row.id,
          code: row.code,
          name: row.name,
          ownerId: row.owner_id,
          createdAt:
            typeof row.created_at === 'string' ? row.created_at : row.created_at.toISOString(),
        }
      } catch {
        // retry on unique code collision
      }
    }
    throw new Error('Could not allocate a cohort code')
  }

  async findCohortByCode(code: string): Promise<CohortRecord | null> {
    const rows = await this.sql`
      SELECT id, code, name, owner_id, created_at FROM cohorts WHERE code = ${normalizeCohortCode(code)}
    `
    if (rows.length === 0) return null
    const row = rows[0] as {
      id: string
      code: string
      name: string
      owner_id: string
      created_at: string | Date
    }
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      ownerId: row.owner_id,
      createdAt: typeof row.created_at === 'string' ? row.created_at : row.created_at.toISOString(),
    }
  }

  async findCohortById(id: string): Promise<CohortRecord | null> {
    const rows = await this.sql`
      SELECT id, code, name, owner_id, created_at FROM cohorts WHERE id = ${id}
    `
    if (rows.length === 0) return null
    const row = rows[0] as {
      id: string
      code: string
      name: string
      owner_id: string
      created_at: string | Date
    }
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      ownerId: row.owner_id,
      createdAt: typeof row.created_at === 'string' ? row.created_at : row.created_at.toISOString(),
    }
  }

  async joinCohort(code: string, userId: string): Promise<CohortRecord> {
    const cohort = await this.findCohortByCode(code)
    if (!cohort) throw new Error('Cohort not found')
    const user = await this.findUserById(userId)
    if (!user) throw new Error('User not found')
    const role = cohort.ownerId === userId ? 'instructor' : 'learner'
    await this.sql`
      INSERT INTO cohort_members (cohort_id, user_id, role)
      VALUES (${cohort.id}, ${userId}, ${role})
      ON CONFLICT (cohort_id, user_id) DO NOTHING
    `
    return cohort
  }

  async listCohortsForUser(userId: string): Promise<CohortSummary[]> {
    const rows = await this.sql`
      SELECT c.id, c.code, c.name, c.owner_id, c.created_at, m.role,
        (SELECT COUNT(*)::int FROM cohort_members cm WHERE cm.cohort_id = c.id) AS member_count
      FROM cohort_members m
      JOIN cohorts c ON c.id = m.cohort_id
      WHERE m.user_id = ${userId}
      ORDER BY c.created_at DESC
    `
    return rows.map((row) => {
      const r = row as {
        id: string
        code: string
        name: string
        owner_id: string
        created_at: string | Date
        role: 'instructor' | 'learner'
        member_count: number
      }
      return {
        id: r.id,
        code: r.code,
        name: r.name,
        ownerId: r.owner_id,
        createdAt: typeof r.created_at === 'string' ? r.created_at : r.created_at.toISOString(),
        memberCount: r.member_count,
        role: r.role,
      }
    })
  }

  async getCohortMembership(cohortId: string, userId: string): Promise<CohortMembership | null> {
    const rows = await this.sql`
      SELECT cohort_id, user_id, role, joined_at
      FROM cohort_members
      WHERE cohort_id = ${cohortId} AND user_id = ${userId}
    `
    if (rows.length === 0) return null
    const row = rows[0] as {
      cohort_id: string
      user_id: string
      role: 'instructor' | 'learner'
      joined_at: string | Date
    }
    return {
      cohortId: row.cohort_id,
      userId: row.user_id,
      role: row.role,
      joinedAt: typeof row.joined_at === 'string' ? row.joined_at : row.joined_at.toISOString(),
    }
  }

  async getCohortRoster(cohortId: string): Promise<CohortRosterRow[]> {
    const rows = await this.sql`
      SELECT m.user_id, m.role, m.joined_at, u.display_name, u.full_name, u.github_username, u.avatar_url, u.email,
             p.payload
      FROM cohort_members m
      JOIN users u ON u.id = m.user_id
      LEFT JOIN user_progress p ON p.user_id = m.user_id
      WHERE m.cohort_id = ${cohortId}
    `

    return rows
      .map((row) => {
        const r = row as {
          user_id: string
          role: 'instructor' | 'learner'
          joined_at: string | Date
          display_name: string | null
          full_name: string | null
          github_username: string | null
          avatar_url: string | null
          email: string | null
          payload: SyncProgressPayload | null
        }
        const fields = progressFields(r.payload)
        const userLike: UserRecord = {
          id: r.user_id,
          email: r.email,
          nostrPubkey: null,
          displayName: r.display_name,
          fullName: r.full_name,
          bio: null,
          roleTitle: null,
          githubId: null,
          githubUsername: r.github_username,
          avatarUrl: r.avatar_url,
          countryCode: null,
          publicProfileOptIn: false,
          leaderboardOptIn: false,
          createdAt: '',
        }
        return {
          userId: r.user_id,
          displayName: publicDisplayName(userLike),
          avatarUrl: r.avatar_url,
          githubUsername: r.github_username,
          role: r.role,
          joinedAt: typeof r.joined_at === 'string' ? r.joined_at : r.joined_at.toISOString(),
          xp: fields.xp,
          completedCount: fields.completedCount,
          completedChapters: fields.completedChapters,
          partTrail: fields.partTrail,
          lastActiveDate: fields.lastActiveDate,
        }
      })
      .sort((a, b) => b.xp - a.xp)
  }
}

let singleton: PostgresStore | null = null

export function getPostgresStore(): PostgresStore {
  if (!singleton) singleton = new PostgresStore()
  return singleton
}
