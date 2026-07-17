'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  deleteAccount,
  fetchSession,
  requestEmailSignIn,
  signInWithNostr,
  signOut,
  updateAccountProfile,
  type AuthUser,
} from '@/lib/auth/client'
import { triggerAuthSync } from '@/components/providers/ProgressSyncHydrator'
import { AuthIdentityCard } from '@/components/auth/AuthIdentityCard'
import { APP_ROUTES } from '@/lib/navigation/routes'

type AccountSectionProps = {
  onAuthChange?: () => void
}

export function AccountSection({ onAuthChange }: AccountSectionProps) {
  const [available, setAvailable] = useState<boolean | null>(null)
  const [storage, setStorage] = useState<'postgres' | 'memory' | null>(null)
  const [postgresFallback, setPostgresFallback] = useState(false)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [fullName, setFullName] = useState('')
  const [bio, setBio] = useState('')
  const [roleTitle, setRoleTitle] = useState('')
  const [countryCode, setCountryCode] = useState('')
  const [publicProfileOptIn, setPublicProfileOptIn] = useState(false)
  const [leaderboardOptIn, setLeaderboardOptIn] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const session = await fetchSession()
      if (!session.available) {
        setAvailable(false)
        setUser(null)
        return
      }
      setAvailable(true)
      setStorage(session.storage === 'postgres' ? 'postgres' : 'memory')
      setPostgresFallback(Boolean(session.postgresFallback))
      if (session.authenticated && session.user) {
        setUser(session.user)
        setDisplayName(session.user.displayName ?? '')
        setFullName(session.user.fullName ?? '')
        setBio(session.user.bio ?? '')
        setRoleTitle(session.user.roleTitle ?? '')
        setCountryCode(session.user.countryCode ?? '')
        setPublicProfileOptIn(session.user.publicProfileOptIn)
        setLeaderboardOptIn(session.user.leaderboardOptIn)
      } else {
        setUser(null)
        if ('staleSession' in session && session.staleSession) {
          setMessage('Your sign-in expired after a server restart. Connect GitHub again to continue cloud save.')
        }
      }
    } catch {
      setAvailable(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const githubStatus = params.get('github')
    const error = params.get('error')

    if (githubStatus === 'connected') {
      setMessage('Signed in with GitHub. Cloud save is active for this browser session.')
      triggerAuthSync()
      window.history.replaceState({}, '', APP_ROUTES.settings)
      void refresh()
    } else if (error?.startsWith('github')) {
      const messages: Record<string, string> = {
        github_not_configured: 'GitHub OAuth is not configured on this server.',
        github_denied: 'GitHub sign-in was cancelled.',
        github_token: 'GitHub token exchange failed. Check your callback URL matches GitHub app settings.',
        github_user: 'Could not load your GitHub profile.',
        github_state: 'GitHub sign-in session expired. Please try again.',
      }
      setError(messages[error] ?? 'GitHub sign-in failed.')
      window.history.replaceState({}, '', APP_ROUTES.settings)
    }
  }, [refresh])

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setMessage(null)
    setBusy('email')
    try {
      const result = await requestEmailSignIn(email)
      setMessage(result.devHint ? `${result.message} ${result.devHint}` : result.message)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send link')
    } finally {
      setBusy(null)
    }
  }

  async function handleNostrSignIn(linkOnly = false) {
    setError(null)
    setMessage(null)
    setBusy(linkOnly ? 'link-nostr' : 'nostr')
    try {
      const signedIn = await signInWithNostr()
      setUser(signedIn)
      setDisplayName(signedIn.displayName ?? '')
      setLeaderboardOptIn(signedIn.leaderboardOptIn)
      setMessage(linkOnly ? 'Nostr linked to your account.' : 'Signed in with Nostr. Syncing progress…')
      triggerAuthSync()
      onAuthChange?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nostr sign-in failed')
    } finally {
      setBusy(null)
    }
  }

  async function handleSignOut() {
    setBusy('logout')
    await signOut()
    setUser(null)
    setMessage('Signed out. Local progress remains in this browser.')
    setBusy(null)
    onAuthChange?.()
  }

  async function handleSaveProfile() {
    if (!user) return
    setBusy('profile')
    setError(null)
    try {
      const updated = await updateAccountProfile({
        displayName: displayName.trim() || null,
        fullName: fullName.trim() || null,
        bio: bio.trim() || null,
        roleTitle: roleTitle.trim() || null,
        countryCode: countryCode.trim() || null,
        publicProfileOptIn,
        leaderboardOptIn,
      })
      setUser(updated)
      setMessage('Profile updated.')
      onAuthChange?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save profile')
    } finally {
      setBusy(null)
    }
  }

  async function handleDeleteAccount() {
    setBusy('delete')
    try {
      await deleteAccount()
      setUser(null)
      setConfirmDelete(false)
      setMessage('Account deleted. Local progress in this browser was not removed.')
      onAuthChange?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete account')
    } finally {
      setBusy(null)
    }
  }

  if (available === null) {
    return (
      <section className="glass-panel mb-6 rounded-card-lg p-6">
        <h2 className="mb-2 font-display text-heading text-preimage-text">Cloud save</h2>
        <p className="text-small text-preimage-muted-light">Loading account options…</p>
      </section>
    )
  }

  if (!available) {
    return (
      <section className="glass-panel mb-6 rounded-card-lg p-6">
        <h2 className="mb-2 font-display text-heading text-preimage-text">Cloud save</h2>
        <p className="text-small text-preimage-muted-light">
          Optional sign-in is not enabled on this deployment. Set <code className="text-preimage-accent">AUTH_SECRET</code>{' '}
          and <code className="text-preimage-accent">DATABASE_URL</code> (Supabase Postgres) to enable it.
        </p>
      </section>
    )
  }

  return (
    <section className="glass-panel mb-6 rounded-card-lg p-6">
      <h2 className="mb-2 font-display text-heading text-preimage-text">Cloud save</h2>
      <p className="mb-4 text-small text-preimage-muted-light">
        Sign in to sync progress across devices. Anonymous play still works, no account required.
        {storage === 'postgres' && (
          <span className="mt-1 block text-caption text-preimage-secondary">Connected to Supabase Postgres.</span>
        )}
        {storage === 'memory' && postgresFallback && (
          <span className="mt-1 block text-caption text-amber-400/90">
            Supabase connection failed, so this dev session is using in-memory storage. Check{' '}
            <code className="text-preimage-accent">DATABASE_URL</code> (use the pooler URI on port 6543).
          </span>
        )}
        {storage === 'memory' && !postgresFallback && (
          <span className="mt-1 block text-caption text-preimage-muted">
            Dev mode: in-memory database (add DATABASE_URL for Supabase).
          </span>
        )}
      </p>

      {message && (
        <p className="mb-4 rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small text-preimage-text">
          {message}
        </p>
      )}
      {error && (
        <p className="mb-4 rounded-xl border border-preimage-error/40 bg-preimage-error-muted px-4 py-3 text-small text-preimage-error">
          {error}
        </p>
      )}

      {user ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-preimage-secondary/30 bg-preimage-secondary-muted/40 px-4 py-4">
            <p className="label-caps text-preimage-secondary">Signed in</p>
            <div className="mt-3">
              <AuthIdentityCard user={user} />
            </div>
          </div>

          <div className="space-y-3 border-t border-preimage-border pt-6">
            <h3 className="font-display text-small text-preimage-text">Profile & leaderboard</h3>
            <label className="block text-small text-preimage-text">
              Display name
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={32}
                placeholder="Optional public name"
                className="mt-2 w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small"
              />
            </label>
            <label className="block text-small text-preimage-text">
              Full name
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={64}
                className="mt-2 w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small"
              />
            </label>
            <label className="block text-small text-preimage-text">
              Bio
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={280}
                rows={3}
                className="mt-2 w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small"
              />
            </label>
            <label className="block text-small text-preimage-text">
              Role title
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                maxLength={48}
                placeholder="Lightning Builder"
                className="mt-2 w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small"
              />
            </label>
            <label className="block text-small text-preimage-text">
              Country code (leaderboard filter)
              <input
                type="text"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value.toUpperCase())}
                maxLength={2}
                placeholder="US"
                className="mt-2 w-full max-w-[8rem] rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <span>
                <span className="block text-small text-preimage-text">Public developer profile</span>
                <span className="text-caption text-preimage-muted">Show stats at /profile/your-id</span>
              </span>
              <input
                type="checkbox"
                checked={publicProfileOptIn}
                onChange={(e) => setPublicProfileOptIn(e.target.checked)}
                className="h-5 w-5 accent-preimage-accent"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-4">
              <span>
                <span className="block text-small text-preimage-text">Show on leaderboard</span>
                <span className="text-caption text-preimage-muted">Opt in to public XP rankings</span>
              </span>
              <input
                type="checkbox"
                checked={leaderboardOptIn}
                onChange={(e) => setLeaderboardOptIn(e.target.checked)}
                className="h-5 w-5 accent-preimage-accent"
              />
            </label>
            <button
              type="button"
              onClick={handleSaveProfile}
              disabled={busy === 'profile'}
              className="btn-primary"
            >
              {busy === 'profile' ? 'Saving…' : 'Save profile'}
            </button>
          </div>

          {(!user.email || !user.nostrPubkey) && (
            <div className="space-y-4 border-t border-preimage-border pt-6">
              <h3 className="font-display text-small text-preimage-text">Link another sign-in</h3>
              {!user.email && (
                <form onSubmit={handleEmailSubmit} className="space-y-3">
                  <label className="block text-small text-preimage-text">
                    Link email
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      required
                      className="mt-2 w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small"
                    />
                  </label>
                  <button type="submit" disabled={busy === 'email'} className="btn-secondary">
                    {busy === 'email' ? 'Sending…' : 'Send link to verify email'}
                  </button>
                </form>
              )}
              {!user.nostrPubkey && (
                <button
                  type="button"
                  onClick={() => handleNostrSignIn(true)}
                  disabled={busy === 'link-nostr'}
                  className="btn-secondary"
                >
                  {busy === 'link-nostr' ? 'Waiting for signer…' : 'Link Nostr extension'}
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap gap-3 border-t border-preimage-border pt-6">
            <button type="button" onClick={handleSignOut} disabled={busy === 'logout'} className="btn-secondary">
              {busy === 'logout' ? 'Signing out…' : 'Sign out'}
            </button>
          </div>

          <div className="border-t border-preimage-border pt-6">
            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="rounded-xl border border-preimage-error/40 px-4 py-2 text-small text-preimage-error hover:bg-preimage-error-muted"
              >
                Delete cloud account
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-small text-preimage-error">
                  Deletes your server progress and sign-in methods. Local browser data stays until you reset it.
                </p>
                <div className="flex gap-3">
                  <button type="button" onClick={handleDeleteAccount} disabled={busy === 'delete'} className="btn-primary">
                    {busy === 'delete' ? 'Deleting…' : 'Yes, delete account'}
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className="btn-secondary">
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <a
            href="/api/auth/github"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-preimage-elevated py-3.5 font-bold text-preimage-text no-underline transition hover:bg-preimage-surface-hover"
          >
            Connect GitHub
          </a>

          <div className="flex items-center gap-4">
            <div className="h-px flex-1 bg-preimage-border" />
            <span className="font-mono text-xs uppercase text-preimage-muted">or use email</span>
            <div className="h-px flex-1 bg-preimage-border" />
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-3">
            <label className="block text-small text-preimage-text">
              Email magic link
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="mt-2 w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small text-preimage-text"
              />
            </label>
            <button type="submit" disabled={busy === 'email'} className="btn-primary">
              {busy === 'email' ? 'Sending…' : 'Email me a sign-in link'}
            </button>
          </form>

          <div className="border-t border-preimage-border pt-6">
            <p className="mb-3 text-small text-preimage-muted-light">
              Or sign in with a Nostr browser extension (NIP-07).
            </p>
            <button
              type="button"
              onClick={() => handleNostrSignIn(false)}
              disabled={busy === 'nostr'}
              className="btn-secondary"
            >
              {busy === 'nostr' ? 'Waiting for signer…' : 'Sign in with Nostr'}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
