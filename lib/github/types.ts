export type GithubRepoSummary = {
  id: number
  name: string
  fullName: string
  url: string
  description: string | null
  updatedAt: string
  isPrivate: boolean
  defaultBranch: string | null
  language: string | null
}

export type GithubReposResponse = {
  connected: boolean
  username: string | null
  repos: GithubRepoSummary[]
  needsReconnect?: boolean
}
