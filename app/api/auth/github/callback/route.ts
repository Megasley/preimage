import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getSessionUser } from '@/lib/auth/session'
import { getReadyStore } from '@/lib/db/index'
import { requireAuthEnabled } from '@/lib/auth/api-helpers'
import {
  getGithubClientId,
  getGithubClientSecret,
  getGithubRedirectUri,
  isGithubOAuthConfigured,
} from '@/lib/auth/github-config'
import { getSiteUrl } from '@/lib/auth/config'
import { createSessionToken, sessionCookieOptions } from '@/lib/auth/session'
import { toSessionUser } from '@/lib/auth/users'
import { encryptGithubToken } from '@/lib/github/token-crypto'

type GithubUser = {
  id: number
  login: string
  avatar_url: string
  name: string | null
}

export async function GET(request: Request) {
  const disabled = requireAuthEnabled()
  if (disabled) return disabled

  if (!isGithubOAuthConfigured()) {
    return NextResponse.redirect(`${getSiteUrl()}/join?error=github_not_configured`)
  }

  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  if (!code) {
    return NextResponse.redirect(`${getSiteUrl()}/join?error=github_denied`)
  }

  const state = url.searchParams.get('state')
  const expectedState = cookies().get('preimage_github_state')?.value
  cookies().set({
    name: 'preimage_github_state',
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  if (!state || !expectedState || state !== expectedState) {
    return NextResponse.redirect(`${getSiteUrl()}/join?error=github_state`)
  }

  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({
      client_id: getGithubClientId(),
      client_secret: getGithubClientSecret(),
      code,
      redirect_uri: getGithubRedirectUri(),
    }),
  })

  const tokenData = (await tokenRes.json()) as { access_token?: string; error?: string }
  if (!tokenData.access_token) {
    return NextResponse.redirect(`${getSiteUrl()}/join?error=github_token`)
  }

  const userRes = await fetch('https://api.github.com/user', {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
      Accept: 'application/vnd.github+json',
    },
  })
  if (!userRes.ok) {
    return NextResponse.redirect(`${getSiteUrl()}/join?error=github_user`)
  }

  const gh = (await userRes.json()) as GithubUser
  const store = await getReadyStore()
  const githubId = String(gh.id)
  const session = await getSessionUser()
  const encryptedToken = encryptGithubToken(tokenData.access_token)

  let user =
    (await store.findUserByGithubId(githubId)) ??
    (session ? await store.findUserById(session.id) : null)

  if (user) {
    user = await store.linkUserGithub(user.id, {
      githubId,
      githubUsername: gh.login,
      avatarUrl: gh.avatar_url,
      accessToken: encryptedToken,
    })
    if (!user.fullName && gh.name) {
      user = await store.updateUserProfile(user.id, { fullName: gh.name })
    }
  } else {
    user = await store.createUser({
      githubId,
      githubUsername: gh.login,
      avatarUrl: gh.avatar_url,
      fullName: gh.name,
      displayName: gh.login,
    })
    await store.saveGithubAccessToken(user.id, encryptedToken)
  }

  const token = await createSessionToken(toSessionUser(user))
  cookies().set(sessionCookieOptions(token))

  const nextPath = cookies().get('preimage_github_next')?.value
  if (nextPath?.startsWith('/') && !nextPath.startsWith('//')) {
    cookies().set({
      name: 'preimage_github_next',
      value: '',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    })
    const separator = nextPath.includes('?') ? '&' : '?'
    return NextResponse.redirect(`${getSiteUrl()}${nextPath}${separator}github=connected`)
  }

  return NextResponse.redirect(`${getSiteUrl()}/settings?github=connected`)
}

export const dynamic = 'force-dynamic'
