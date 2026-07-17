import type { GithubRepoSummary } from '@/lib/github/types'

type GithubApiRepo = {
  id: number
  name: string
  full_name: string
  html_url: string
  description: string | null
  updated_at: string
  private: boolean
  default_branch?: string
  language?: string | null
}

const GITHUB_HEADERS = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'Preimage-Capstone',
} as const

export function mapGithubRepo(repo: GithubApiRepo): GithubRepoSummary {
  return {
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    url: repo.html_url,
    description: repo.description,
    updatedAt: repo.updated_at,
    isPrivate: repo.private,
    defaultBranch: repo.default_branch ?? null,
    language: repo.language ?? null,
  }
}

function parseRepoList(data: unknown): GithubRepoSummary[] {
  if (!Array.isArray(data)) return []
  return data.map((repo) => mapGithubRepo(repo as GithubApiRepo))
}

export async function fetchAuthenticatedGithubRepos(accessToken: string): Promise<GithubRepoSummary[]> {
  const url = new URL('https://api.github.com/user/repos')
  url.searchParams.set('affiliation', 'owner')
  url.searchParams.set('sort', 'updated')
  url.searchParams.set('per_page', '50')

  const res = await fetch(url, {
    headers: {
      ...GITHUB_HEADERS,
      Authorization: `Bearer ${accessToken}`,
    },
    cache: 'no-store',
  })

  if (res.status === 401 || res.status === 403) {
    return []
  }
  if (!res.ok) {
    throw new Error('Could not load GitHub repositories.')
  }

  return parseRepoList(await res.json())
}

export async function fetchPublicGithubRepos(username: string): Promise<GithubRepoSummary[]> {
  const url = new URL(`https://api.github.com/users/${encodeURIComponent(username)}/repos`)
  url.searchParams.set('sort', 'updated')
  url.searchParams.set('per_page', '50')
  url.searchParams.set('type', 'owner')

  const res = await fetch(url, {
    headers: GITHUB_HEADERS,
    cache: 'no-store',
  })

  if (!res.ok) {
    throw new Error('Could not load GitHub repositories.')
  }

  return parseRepoList(await res.json())
}

export function capstoneFieldsFromRepo(repo: GithubRepoSummary): {
  projectName: string
  githubUrl: string
  elevatorPitch: string
  details: string
} {
  const description = repo.description?.trim() ?? ''
  const pitch = description.length > 140 ? `${description.slice(0, 137)}…` : description
  const detailsParts = [description]
  if (repo.language) detailsParts.push(`Primary language: ${repo.language}`)
  detailsParts.push(`Repository: ${repo.fullName}`)

  return {
    projectName: repo.name,
    githubUrl: repo.url,
    elevatorPitch: pitch,
    details: detailsParts.filter(Boolean).join('\n\n'),
  }
}
