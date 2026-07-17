export type AuthUser = {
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

export type SessionResponse =
  | { available: false }
  | {
      available: true
      authenticated: false
      user: null
      staleSession?: boolean
      storage?: string
      postgresFallback?: boolean
    }
  | {
      available: true
      authenticated: true
      user: AuthUser
      storage?: string
      postgresFallback?: boolean
    }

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

export type LeaderboardResponse = {
  entries: LeaderboardEntry[]
  you: {
    id: string
    name: string
    xp: number
    rank: number | null
    optedIn: boolean
  } | null
  live: boolean
}

export async function fetchSession(): Promise<SessionResponse> {
  const res = await fetch('/api/auth/session', { credentials: 'include' })
  if (res.status === 503) return { available: false }
  if (!res.ok) throw new Error('Failed to load session')
  const data = await res.json()
  return { available: true, ...data }
}

export async function requestEmailSignIn(email: string): Promise<{ message: string; devHint?: string }> {
  const res = await fetch('/api/auth/email', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Failed to send sign-in link')
  return data
}

export async function verifyEmailToken(token: string): Promise<AuthUser> {
  const res = await fetch('/api/auth/email/verify', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Invalid sign-in link')
  return data.user
}

export async function signInWithNostr(): Promise<AuthUser> {
  if (!window.nostr?.signEvent) {
    throw new Error('No Nostr extension found. Install Alby, nos2x, or another NIP-07 signer.')
  }

  const challengeRes = await fetch('/api/auth/nostr/challenge', {
    method: 'POST',
    credentials: 'include',
  })
  const challengeData = await challengeRes.json()
  if (!challengeRes.ok) throw new Error(challengeData.error ?? 'Failed to get auth challenge')

  const event = await window.nostr.signEvent({
    kind: 22242,
    created_at: Math.floor(Date.now() / 1000),
    tags: [],
    content: challengeData.challenge,
  })

  const verifyRes = await fetch('/api/auth/nostr/verify', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event }),
  })
  const verifyData = await verifyRes.json()
  if (!verifyRes.ok) throw new Error(verifyData.error ?? 'Nostr sign-in failed')
  return verifyData.user
}

export async function signOut(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
}

export async function updateAccountProfile(input: {
  displayName?: string | null
  fullName?: string | null
  bio?: string | null
  roleTitle?: string | null
  countryCode?: string | null
  publicProfileOptIn?: boolean
  leaderboardOptIn?: boolean
}): Promise<AuthUser> {
  const res = await fetch('/api/account', {
    method: 'PATCH',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Failed to update profile')
  return data.user
}

export async function deleteAccount(): Promise<void> {
  const res = await fetch('/api/account', { method: 'DELETE', credentials: 'include' })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error ?? 'Failed to delete account')
  }
}

export async function fetchLeaderboard(): Promise<LeaderboardResponse | null> {
  const res = await fetch('/api/leaderboard', { credentials: 'include' })
  if (res.status === 503) return null
  if (!res.ok) throw new Error('Failed to load leaderboard')
  return res.json()
}

export async function pullRemoteProgress(): Promise<import('@/lib/progress/types').SyncProgressPayload | null> {
  const res = await fetch('/api/progress', { credentials: 'include' })
  if (res.status === 401) return null
  if (!res.ok) throw new Error('Failed to load cloud progress')
  const data = await res.json()
  return data.progress
}

export async function pushProgress(
  progress: import('@/lib/progress/types').SyncProgressPayload
): Promise<import('@/lib/progress/types').SyncProgressPayload> {
  const res = await fetch('/api/progress', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ progress }),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.error ?? 'Failed to save progress')
  }
  const data = await res.json()
  return data.progress
}

export async function fetchGithubRepos(): Promise<import('@/lib/github/types').GithubReposResponse> {
  const res = await fetch('/api/auth/github/repos', { credentials: 'include' })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Failed to load GitHub repositories')
  return data
}
