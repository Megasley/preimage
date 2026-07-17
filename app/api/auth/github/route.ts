import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getGithubClientId, getGithubRedirectUri, isGithubOAuthConfigured } from '@/lib/auth/github-config'
import { getSiteUrl } from '@/lib/auth/config'

const GITHUB_NEXT_COOKIE = 'preimage_github_next'
const GITHUB_STATE_COOKIE = 'preimage_github_state'

export async function GET(request: Request) {
  if (!isGithubOAuthConfigured()) {
    return NextResponse.redirect(`${getSiteUrl()}/join?error=github_not_configured`)
  }

  const next = new URL(request.url).searchParams.get('next')
  if (next?.startsWith('/') && !next.startsWith('//')) {
    cookies().set({
      name: GITHUB_NEXT_COOKIE,
      value: next,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 10,
    })
  }

  const state = crypto.randomUUID()
  cookies().set({
    name: GITHUB_STATE_COOKIE,
    value: state,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10,
  })

  const params = new URLSearchParams({
    client_id: getGithubClientId(),
    redirect_uri: getGithubRedirectUri(),
    scope: 'read:user user:email public_repo',
    state,
  })

  return NextResponse.redirect(`https://github.com/login/oauth/authorize?${params}`)
}

export const dynamic = 'force-dynamic'
