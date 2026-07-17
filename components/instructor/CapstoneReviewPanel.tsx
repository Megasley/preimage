'use client'

import { useCallback, useEffect, useState } from 'react'
import type { CapstoneSubmission } from '@/lib/db/types'

type CapstoneReviewPanelProps = {
  instructorKey: string
}

export function CapstoneReviewPanel({ instructorKey }: CapstoneReviewPanelProps) {
  const [submissions, setSubmissions] = useState<CapstoneSubmission[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!instructorKey) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/instructor/capstone', {
        headers: { 'x-instructor-key': instructorKey },
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to load submissions')
      setSubmissions(data.submissions ?? [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load submissions')
    } finally {
      setLoading(false)
    }
  }, [instructorKey])

  useEffect(() => {
    void load()
  }, [load])

  async function markShipped(id: string) {
    setError(null)
    try {
      const res = await fetch('/api/instructor/capstone', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-instructor-key': instructorKey,
        },
        body: JSON.stringify({ submissionId: id, status: 'shipped' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Failed to update submission')
      await load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark shipped')
    }
  }

  if (loading) {
    return <p className="text-small text-preimage-muted-light">Loading capstone queue…</p>
  }

  if (error) {
    return <p className="text-small text-preimage-error">{error}</p>
  }

  if (submissions.length === 0) {
    return (
      <p className="text-small text-preimage-muted-light">
        No pending capstone submissions. Learners submit from the Capstone page after completing Part 4.
      </p>
    )
  }

  return (
    <ul className="space-y-4">
      {submissions.map((sub) => (
        <li
          key={sub.id}
          className="flex flex-col gap-3 rounded-xl border border-preimage-border bg-preimage-surface/40 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-display text-small text-preimage-text">{sub.projectName}</p>
            <p className="text-caption text-preimage-muted">
              Status: {sub.status}
              {sub.githubUrl ? ` · ${sub.githubUrl}` : ''}
            </p>
          </div>
          <button type="button" onClick={() => markShipped(sub.id)} className="btn-primary shrink-0">
            Mark shipped
          </button>
        </li>
      ))}
    </ul>
  )
}
