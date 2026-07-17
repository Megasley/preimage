'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { ALL_CHAPTERS, PART_LABELS } from '@/lib/store/gamification-rules'
import { APP_ROUTES } from '@/lib/navigation/routes'
import type { CohortRosterRow, CohortSummary } from '@/lib/db/types'
import { useAuthSession } from '@/lib/auth/use-auth-session'
import { CheckIcon } from '@/components/icons/Icons'

type CohortDetail = {
  cohort: { id: string; code: string; name: string; ownerId: string }
  role: 'instructor' | 'learner'
  roster: CohortRosterRow[] | null
  message?: string
}

export function CohortSection() {
  const { authenticated, loading } = useAuthSession()
  const [cohorts, setCohorts] = useState<CohSummary[]>([])
  const [name, setName] = useState('')
  const [joinCode, setJoinCode] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [detail, setDetail] = useState<CohortDetail | null>(null)

  type CohSummary = CohortSummary

  const load = useCallback(async () => {
    if (!authenticated) {
      setCohorts([])
      return
    }
    try {
      const res = await fetch('/api/cohorts', { credentials: 'include' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to load cohorts')
      setCohorts(data.cohorts ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load cohorts')
    }
  }, [authenticated])

  useEffect(() => {
    void load()
  }, [load])

  async function createCohort(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      const res = await fetch('/api/cohorts', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not create cohort')
      setName('')
      setMessage(`Cohort created. Share code ${data.cohort.code} with learners.`)
      await load()
      setSelectedId(data.cohort.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create cohort')
    } finally {
      setBusy(false)
    }
  }

  async function joinCohort(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      const res = await fetch('/api/cohorts/join', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: joinCode }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Could not join cohort')
      setJoinCode('')
      setMessage(`Joined ${data.cohort.name}.`)
      await load()
      setSelectedId(data.cohort.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join cohort')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!selectedId || !authenticated) {
      setDetail(null)
      return
    }
    let cancelled = false
    void (async () => {
      try {
        const res = await fetch(`/api/cohorts/${selectedId}`, { credentials: 'include' })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? 'Failed to load cohort')
        if (!cancelled) setDetail(data)
      } catch (err) {
        if (!cancelled) {
          setDetail(null)
          setError(err instanceof Error ? err.message : 'Failed to load cohort')
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [selectedId, authenticated])

  if (loading) return null

  if (!authenticated) {
    return (
      <section className="glass-panel mb-6 rounded-card-lg p-6">
        <h2 className="font-display text-heading text-preimage-text">Cohorts</h2>
        <p className="mt-2 text-small text-preimage-muted-light">
          Sign in to create a classroom cohort or join one with a code.
        </p>
        <Link href={APP_ROUTES.join} className="btn-secondary mt-4 inline-flex no-underline">
          Sign in
        </Link>
      </section>
    )
  }

  return (
    <section className="glass-panel mb-6 rounded-card-lg p-6">
      <h2 className="font-display text-heading text-preimage-text">Cohorts</h2>
      <p className="mt-2 text-small text-preimage-muted-light">
        Create a class code for workshops, or join a mentor&apos;s cohort to share progress.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <form onSubmit={createCohort} className="rounded-xl border border-preimage-border/70 bg-preimage-surface/40 p-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
            Create cohort
          </p>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Lagos Lightning Workshop"
            className="mt-3 w-full rounded-xl border border-preimage-border bg-preimage-bg px-3 py-2.5 text-sm text-preimage-text outline-none focus:border-preimage-accent"
          />
          <button type="submit" disabled={busy || !name.trim()} className="btn-primary mt-3 w-full">
            Create & get code
          </button>
        </form>

        <form onSubmit={joinCohort} className="rounded-xl border border-preimage-border/70 bg-preimage-surface/40 p-4">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
            Join with code
          </p>
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="ABC123"
            className="mt-3 w-full rounded-xl border border-preimage-border bg-preimage-bg px-3 py-2.5 font-mono text-sm uppercase tracking-widest text-preimage-text outline-none focus:border-preimage-accent"
          />
          <button type="submit" disabled={busy || joinCode.trim().length < 4} className="btn-secondary mt-3 w-full">
            Join cohort
          </button>
        </form>
      </div>

      {message && <p className="mt-4 text-small text-preimage-secondary">{message}</p>}
      {error && <p className="mt-4 text-small text-preimage-error">{error}</p>}

      {cohorts.length > 0 && (
        <div className="mt-6">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
            Your cohorts
          </p>
          <ul className="mt-3 space-y-2">
            {cohorts.map((cohort) => (
              <li key={cohort.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(cohort.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition ${
                    selectedId === cohort.id
                      ? 'border-preimage-accent/40 bg-preimage-accent/10'
                      : 'border-preimage-border/70 bg-preimage-elevated/20 hover:border-preimage-accent/30'
                  }`}
                >
                  <span>
                    <span className="block font-semibold text-preimage-text">{cohort.name}</span>
                    <span className="font-mono text-[11px] text-preimage-muted-light">
                      {cohort.code} · {cohort.role} · {cohort.memberCount} members
                    </span>
                  </span>
                  <span className="text-sm text-preimage-accent">View</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {detail?.roster && (
        <div className="mt-6 overflow-x-auto rounded-xl border border-preimage-border/70">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-preimage-elevated/40 font-mono text-[10px] uppercase tracking-widest text-preimage-muted">
              <tr>
                <th className="px-4 py-3">Learner</th>
                <th className="px-4 py-3">XP</th>
                <th className="px-4 py-3">Chapters</th>
                {[1, 2, 3, 4, 5].map((part) => (
                  <th key={part} className="px-2 py-3" title={PART_LABELS[part as 1].subtitle}>
                    P{part}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {detail.roster.map((row) => (
                <tr key={row.userId} className="border-t border-preimage-border/50">
                  <td className="px-4 py-3">
                    <span className="font-semibold text-preimage-text">{row.displayName}</span>
                    <span className="mt-0.5 block font-mono text-[10px] uppercase text-preimage-muted">
                      {row.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-preimage-accent">{row.xp}</td>
                  <td className="px-4 py-3 font-mono text-preimage-muted-light">
                    {row.completedCount}/{ALL_CHAPTERS.length}
                  </td>
                  {row.partTrail.map((done, idx) => (
                    <td key={idx} className="px-2 py-3 text-center">
                      <span
                        className={`inline-flex justify-center ${done ? 'text-preimage-completed' : 'text-preimage-muted'}`}
                      >
                        {done ? <CheckIcon size={14} /> : '·'}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {detail && !detail.roster && detail.message && (
        <p className="mt-4 text-small text-preimage-muted-light">{detail.message}</p>
      )}
    </section>
  )
}
