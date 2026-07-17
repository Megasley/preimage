'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { useProgressStore } from '@/lib/store/progress'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { useCapstoneUnlocked } from '@/lib/workshop/use-capstone-unlocked'
import { fetchGithubRepos, fetchSession } from '@/lib/auth/client'
import { capstoneFieldsFromRepo } from '@/lib/github/repos'
import type { GithubRepoSummary } from '@/lib/github/types'
import { SparklesIcon } from '@/components/icons/Icons'
import { useAuthSession } from '@/lib/auth/use-auth-session'
import { triggerAuthSync } from '@/components/providers/ProgressSyncHydrator'

export function CapstoneView() {
  const completedCount = useProgressStore((s) => s.completedChapters.length)
  const grantBadge = useProgressStore((s) => s.grantBadge)
  const unlocked = useCapstoneUnlocked()
  const { authenticated, user } = useAuthSession()

  const [projectName, setProjectName] = useState('')
  const [pitch, setPitch] = useState('')
  const [githubUrl, setGithubUrl] = useState('')
  const [details, setDetails] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const [repos, setRepos] = useState<GithubRepoSummary[]>([])
  const [reposLoading, setReposLoading] = useState(false)
  const [reposError, setReposError] = useState<string | null>(null)
  const [needsReconnect, setNeedsReconnect] = useState(false)
  const [selectedRepoId, setSelectedRepoId] = useState<number | null>(null)

  const loadRepos = useCallback(async () => {
    if (!authenticated || !user?.githubUsername) {
      setRepos([])
      setNeedsReconnect(false)
      return
    }

    setReposLoading(true)
    setReposError(null)
    try {
      const data = await fetchGithubRepos()
      setRepos(data.repos)
      setNeedsReconnect(Boolean(data.needsReconnect))
    } catch (err) {
      setRepos([])
      setReposError(err instanceof Error ? err.message : 'Could not load GitHub repositories.')
    } finally {
      setReposLoading(false)
    }
  }, [authenticated, user?.githubUsername])

  useEffect(() => {
    void loadRepos()
  }, [loadRepos])

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('github') !== 'connected') return
    triggerAuthSync()
    window.history.replaceState({}, '', APP_ROUTES.capstone)
    void loadRepos()
  }, [loadRepos])

  useEffect(() => {
    void (async () => {
      try {
        const session = await fetchSession()
        if (!session.available || !session.authenticated) return
        const res = await fetch('/api/capstone', { credentials: 'include' })
        if (!res.ok) return
        const data = await res.json()
        if (data.capstone?.status === 'shipped') {
          grantBadge('master-architect')
        }
      } catch {
        // ignore
      }
    })()
  }, [grantBadge])

  function applyRepo(repo: GithubRepoSummary) {
    const fields = capstoneFieldsFromRepo(repo)
    setSelectedRepoId(repo.id)
    setProjectName(fields.projectName)
    setGithubUrl(fields.githubUrl)
    setPitch(fields.elevatorPitch)
    setDetails(fields.details)
    setMessage('')
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    setMessage('')
    try {
      const session = await fetchSession()
      if (!session.available || !session.authenticated) {
        throw new Error('Sign in to submit your capstone.')
      }
      const res = await fetch('/api/capstone', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectName, elevatorPitch: pitch, githubUrl, details }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Submission failed')
      setStatus('done')
      setMessage('Submitted for review! We will notify you when it ships.')
    } catch (err) {
      setStatus('error')
      setMessage(err instanceof Error ? err.message : 'Submission failed')
    }
  }

  if (!unlocked) {
    return (
      <div className="mx-auto max-w-lg py-24 text-center">
        <h1 className="font-display text-3xl font-bold">Capstone locked</h1>
        <p className="mt-4 text-preimage-muted-light">
          Complete Part 4 ({24 - completedCount} chapters to go) to unlock the final capstone submission.
        </p>
        <Link href={APP_ROUTES.dashboard} className="btn-primary mt-8 inline-block no-underline">
          Back to challenges
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl pb-16">
      <header className="mb-10 text-center">
        <span className="rounded-full bg-preimage-accent-muted px-4 py-1 font-mono text-xs uppercase text-preimage-accent">
          Final milestone
        </span>
        <h1 className="mt-4 font-display text-4xl font-bold">Submit your capstone project</h1>
        <p className="mt-3 text-preimage-muted-light">
          Import a repository from your connected GitHub account, or fill in the details manually.
        </p>
      </header>

      {status === 'done' ? (
        <div className="glass-panel rounded-2xl p-8 text-center">
          <p className="flex items-center justify-center gap-2 text-lg font-bold text-preimage-secondary">
            <SparklesIcon size={22} />
            Shipped path started
          </p>
          <p className="mt-2 text-preimage-muted-light">{message}</p>
          <Link href={APP_ROUTES.profile} className="btn-primary mt-6 inline-block no-underline">
            View profile
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6 glass-panel rounded-2xl p-8">
          {!authenticated && (
            <div className="rounded-xl border border-preimage-border bg-preimage-surface px-4 py-4 text-sm text-preimage-muted-light">
              <p>Sign in to import from GitHub and save your submission.</p>
              <Link href={APP_ROUTES.join} className="mt-3 inline-block font-bold text-preimage-accent no-underline">
                Sign in →
              </Link>
            </div>
          )}

          {authenticated && !user?.githubUsername && (
            <div className="rounded-xl border border-preimage-border bg-preimage-surface px-4 py-4 text-sm text-preimage-muted-light">
              <p>Connect GitHub to pick a repository and auto-fill this form.</p>
              <a
                href={`/api/auth/github?next=${encodeURIComponent(APP_ROUTES.capstone)}`}
                className="mt-3 inline-block font-bold text-preimage-accent no-underline"
              >
                Connect GitHub →
              </a>
            </div>
          )}

          {authenticated && user?.githubUsername && (
            <div className="rounded-xl border border-preimage-secondary/30 bg-preimage-secondary-muted/20 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs uppercase tracking-widest text-preimage-secondary">GitHub import</p>
                  <p className="text-sm text-preimage-muted-light">
                    Repositories for @{user.githubUsername}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadRepos()}
                  disabled={reposLoading}
                  className="btn-secondary py-2 text-xs"
                >
                  {reposLoading ? 'Refreshing…' : 'Refresh repos'}
                </button>
              </div>

              {needsReconnect && (
                <p className="mb-3 text-sm text-amber-400/90">
                  Reconnect GitHub to refresh repository access.{' '}
                  <a
                    href={`/api/auth/github?next=${encodeURIComponent(APP_ROUTES.capstone)}`}
                    className="font-bold text-preimage-accent no-underline"
                  >
                    Reconnect
                  </a>
                </p>
              )}

              {reposError && <p className="mb-3 text-sm text-preimage-error">{reposError}</p>}

              {reposLoading && repos.length === 0 ? (
                <p className="text-sm text-preimage-muted-light">Loading your repositories…</p>
              ) : repos.length === 0 ? (
                <p className="text-sm text-preimage-muted-light">
                  No public repositories found. You can still submit manually below.
                </p>
              ) : (
                <label className="block text-sm text-preimage-text">
                  Choose a repository
                  <select
                    value={selectedRepoId ?? ''}
                    onChange={(e) => {
                      const repo = repos.find((item) => item.id === Number(e.target.value))
                      if (repo) applyRepo(repo)
                    }}
                    className="mt-2 w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small"
                  >
                    <option value="">Select a repo to import…</option>
                    {repos.map((repo) => (
                      <option key={repo.id} value={repo.id}>
                        {repo.fullName}
                        {repo.isPrivate ? ' (private)' : ''}
                        {repo.language ? ` · ${repo.language}` : ''}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {selectedRepoId !== null && (
                <p className="mt-3 text-xs text-preimage-muted-light">
                  Imported from GitHub. Edit any field below before submitting.
                </p>
              )}
            </div>
          )}

          <div>
            <label className="mb-1 block font-mono text-xs uppercase text-preimage-muted-light">Project name</label>
            <input
              required
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-preimage-text"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-xs uppercase text-preimage-muted-light">Elevator pitch</label>
            <input
              value={pitch}
              onChange={(e) => setPitch(e.target.value)}
              className="w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-preimage-text"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-xs uppercase text-preimage-muted-light">GitHub repository</label>
            <input
              type="url"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/you/project"
              className="w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-preimage-text"
            />
          </div>
          <div>
            <label className="mb-1 block font-mono text-xs uppercase text-preimage-muted-light">Project details</label>
            <textarea
              rows={5}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-preimage-text"
            />
          </div>
          {message && status === 'error' && <p className="text-sm text-preimage-error">{message}</p>}
          <button type="submit" disabled={status === 'loading'} className="btn-primary w-full py-3">
            {status === 'loading' ? 'Submitting…' : 'Submit for review'}
          </button>
        </form>
      )}
    </div>
  )
}
