export function isGithubOAuthConfigured(): boolean {
  return Boolean(
    process.env.GITHUB_CLIENT_ID?.trim() && process.env.GITHUB_CLIENT_SECRET?.trim()
  )
}

export function getGithubRedirectUri(): string {
  return (
    process.env.GITHUB_OAUTH_REDIRECT_URI?.trim() ??
    `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/api/auth/github/callback`
  )
}

export function getGithubClientId(): string {
  const id = process.env.GITHUB_CLIENT_ID?.trim()
  if (!id) throw new Error('GITHUB_CLIENT_ID is not configured')
  return id
}

export function getGithubClientSecret(): string {
  const secret = process.env.GITHUB_CLIENT_SECRET?.trim()
  if (!secret) throw new Error('GITHUB_CLIENT_SECRET is not configured')
  return secret
}
