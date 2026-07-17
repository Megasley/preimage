import type { SessionUser } from '@/lib/auth/session'
import type { UserRecord } from '@/lib/db/types'

export type ApiUser = {
  id: string
  email: string | null
  nostrPubkey: string | null
  displayName: string | null
  fullName: string | null
  bio: string | null
  roleTitle: string | null
  githubUsername: string | null
  avatarUrl: string | null
  countryCode: string | null
  publicProfileOptIn: boolean
  leaderboardOptIn: boolean
}

export function toApiUser(user: UserRecord): ApiUser {
  return {
    id: user.id,
    email: user.email,
    nostrPubkey: user.nostrPubkey,
    displayName: user.displayName,
    fullName: user.fullName,
    bio: user.bio,
    roleTitle: user.roleTitle,
    githubUsername: user.githubUsername,
    avatarUrl: user.avatarUrl,
    countryCode: user.countryCode,
    publicProfileOptIn: user.publicProfileOptIn,
    leaderboardOptIn: user.leaderboardOptIn,
  }
}

export function toSessionUser(user: UserRecord): SessionUser {
  return {
    id: user.id,
    email: user.email,
    nostrPubkey: user.nostrPubkey,
  }
}

export async function findOrCreateUserByEmail(email: string): Promise<UserRecord> {
  const { getReadyStore } = await import('@/lib/db/index')
  const store = await getReadyStore()
  const existing = await store.findUserByEmail(email)
  if (existing) return existing
  return store.createUser({ email })
}

export async function findOrCreateUserByNostr(pubkey: string): Promise<UserRecord> {
  const { getReadyStore } = await import('@/lib/db/index')
  const store = await getReadyStore()
  const existing = await store.findUserByNostrPubkey(pubkey)
  if (existing) return existing
  return store.createUser({ nostrPubkey: pubkey })
}

export async function resolveSessionUserRecord(session: SessionUser): Promise<UserRecord | null> {
  const { getReadyStore } = await import('@/lib/db/index')
  const store = await getReadyStore()
  return store.findUserById(session.id)
}

/** Link a second auth method to the signed-in account when unclaimed. */
export async function linkAuthMethod(
  session: SessionUser,
  method: { email?: string; nostrPubkey?: string }
): Promise<UserRecord> {
  const { getReadyStore } = await import('@/lib/db/index')
  const store = await getReadyStore()
  const user = await store.findUserById(session.id)
  if (!user) throw new Error('User not found')

  if (method.email) {
    const owner = await store.findUserByEmail(method.email)
    if (owner && owner.id !== user.id) throw new Error('Email belongs to another account')
    if (!user.email) return store.linkUserEmail(user.id, method.email)
  }

  if (method.nostrPubkey) {
    const owner = await store.findUserByNostrPubkey(method.nostrPubkey)
    if (owner && owner.id !== user.id) throw new Error('Nostr key belongs to another account')
    if (!user.nostrPubkey) return store.linkUserNostr(user.id, method.nostrPubkey)
  }

  return user
}
