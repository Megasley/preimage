import { decryptGithubToken } from '@/lib/github/token-crypto'
import { fetchAuthenticatedGithubRepos, fetchPublicGithubRepos } from '@/lib/github/repos'
import type { GithubRepoSummary } from '@/lib/github/types'
import type { DataStore, UserRecord } from '@/lib/db/types'

export async function fetchReposForUser(
  user: UserRecord,
  store: DataStore
): Promise<{ repos: GithubRepoSummary[]; needsReconnect: boolean }> {
  const encrypted = await store.getGithubAccessToken(user.id)
  if (encrypted) {
    const token = decryptGithubToken(encrypted)
    if (token) {
      const repos = await fetchAuthenticatedGithubRepos(token)
      if (repos.length > 0) {
        return { repos, needsReconnect: false }
      }
      if (user.githubUsername) {
        const publicRepos = await fetchPublicGithubRepos(user.githubUsername)
        return { repos: publicRepos, needsReconnect: publicRepos.length === 0 }
      }
      return { repos: [], needsReconnect: true }
    }
  }

  if (user.githubUsername) {
    const repos = await fetchPublicGithubRepos(user.githubUsername)
    return { repos, needsReconnect: false }
  }

  return { repos: [], needsReconnect: false }
}
