'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { requestEmailSignIn } from '@/lib/auth/client'
import { CheckIcon, KeyboardIcon, LightbulbIcon } from '@/components/icons/Icons'

const STEPS = [
  {
    title: 'Learn a concept',
    body: 'Master Bitcoin and Lightning fundamentals: UTXOs, channels, HTLCs, and more.',
    Icon: LightbulbIcon,
  },
  {
    title: 'Write real code',
    body: 'Solve exercises in the browser IDE with instant validators. No node install required.',
    Icon: KeyboardIcon,
  },
  {
    title: 'Get instant feedback',
    body: 'Automated tests validate your logic in real time. Use hints when you get stuck.',
    Icon: CheckIcon,
  },
] as const

export function JoinView() {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'sent' | 'error'>('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const authError = params.get('error')
    if (!authError?.startsWith('github')) return

    const messages: Record<string, string> = {
      github_not_configured: 'GitHub OAuth is not configured on this server.',
      github_denied: 'GitHub sign-in was cancelled.',
      github_token: 'GitHub token exchange failed. Check your callback URL in GitHub app settings.',
      github_user: 'Could not load your GitHub profile.',
      github_state: 'GitHub sign-in session expired. Please try again.',
    }
    setStatus('error')
    setError(messages[authError] ?? 'GitHub sign-in failed.')
    window.history.replaceState({}, '', APP_ROUTES.join)
  }, [])

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setError('')
    try {
      if (fullName.trim()) {
        sessionStorage.setItem('preimage-pending-full-name', fullName.trim())
      }
      await requestEmailSignIn(email.trim())
      setStatus('sent')
    } catch (err) {
      setStatus('error')
      setError(err instanceof Error ? err.message : 'Could not send magic link')
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-12 px-6 pb-16 pt-28 md:grid-cols-2 md:items-center">
      <section>
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-preimage-accent">
          The Expert Mentor Who Loves to Play
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-preimage-text">Welcome to Preimage</h1>
        <p className="mt-3 text-preimage-muted-light">No payment required. Start building the future of Bitcoin today.</p>

        <div className="mt-10 space-y-6">
          {STEPS.map((step, i) => (
            <div key={step.title} className="flex gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-preimage-elevated text-preimage-accent">
                <step.Icon size={22} />
              </span>
              <div>
                <h3 className="font-bold text-preimage-text">
                  {i + 1}. {step.title}
                </h3>
                <p className="text-sm text-preimage-muted-light">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="glass-panel rounded-2xl p-8">
        {status === 'sent' ? (
          <div className="text-center">
            <h2 className="font-display text-xl font-bold text-preimage-text">Check your email</h2>
            <p className="mt-3 text-preimage-muted-light">
              We sent a sign-in link to <strong>{email}</strong>. Click it to save progress across
              devices.
            </p>
            <Link href={APP_ROUTES.dashboard} className="btn-primary mt-8 inline-block no-underline">
              Continue learning
            </Link>
          </div>
        ) : (
          <form onSubmit={handleEmailSubmit} className="space-y-5">
            <a
              href="/api/auth/github"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-preimage-elevated py-3.5 font-bold text-preimage-text no-underline transition hover:bg-preimage-surface-hover"
            >
              Connect GitHub
            </a>
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-preimage-border" />
              <span className="font-mono text-xs uppercase text-preimage-muted">or use email</span>
              <div className="h-px flex-1 bg-preimage-border" />
            </div>
            <div>
              <label htmlFor="fullName" className="mb-1 block font-mono text-xs uppercase text-preimage-muted-light">
                Full Name
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Satoshi Nakamoto"
                className="w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3"
              />
            </div>
            <div>
              <label htmlFor="email" className="mb-1 block font-mono text-xs uppercase text-preimage-muted-light">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="dev@example.com"
                className="w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3"
              />
            </div>
            {error && <p className="text-sm text-preimage-error">{error}</p>}
            <button type="submit" disabled={status === 'loading'} className="btn-primary w-full py-3.5">
              {status === 'loading' ? 'Sending…' : 'Create My Account'}
            </button>
            <p className="text-center text-xs text-preimage-muted-light">
              By joining, you agree to our{' '}
              <Link href={APP_ROUTES.terms} className="text-preimage-accent hover:underline">
                Terms
              </Link>
              .
            </p>
          </form>
        )}
      </section>
    </div>
  )
}
