import { requireAuthEnabled } from '@/lib/auth/api-helpers'
import { getSessionUser } from '@/lib/auth/session'
import { resolveSessionUserRecord } from '@/lib/auth/users'
import { getReadyStore } from '@/lib/db/index'
import { fetchReposForUser } from '@/lib/github/user-repos'
import type { GithubReposResponse } from '@/lib/github/types'

export async function GET() {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  const session = await getSessionUser()
  if (!session) {
    return Response.json({ error: 'Sign in required.' }, { status: 401 })
  }

  const user = await resolveSessionUserRecord(session)
  if (!user) {
    return Response.json({ error: 'Session expired.' }, { status: 401 })
  }

  if (!user.githubUsername) {
    const body: GithubReposResponse = {
      connected: false,
      username: null,
      repos: [],
    }
    return Response.json(body)
  }

  try {
    const store = await getReadyStore()
    const { repos, needsReconnect } = await fetchReposForUser(user, store)
    const body: GithubReposResponse = {
      connected: true,
      username: user.githubUsername,
      repos,
      needsReconnect,
    }
    return Response.json(body)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Could not load GitHub repositories.'
    return Response.json({ error: message }, { status: 502 })
  }
}

export const dynamic = 'force-dynamic'
