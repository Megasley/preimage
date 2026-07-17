'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { ALL_CHAPTERS, PART_LABELS } from '@/lib/store/gamification-rules'
import { useProgressStore } from '@/lib/store/progress'
import { APP_ROUTES } from '@/lib/navigation/routes'
import {
  buildWorkshopUrl,
  isWorkshopUnlockEnabled,
  setWorkshopUnlockEnabled,
} from '@/lib/workshop/mode'
import { CapstoneReviewPanel } from '@/components/instructor/CapstoneReviewPanel'
import { CohortSection } from '@/components/cohorts/CohortSection'

const INSTRUCTOR_AUTH_KEY = 'preimage-instructor-authed'
const INSTRUCTOR_CODE = process.env.NEXT_PUBLIC_INSTRUCTOR_KEY ?? ''

export function InstructorView() {
  const router = useRouter()
  const resetProgress = useProgressStore((s) => s.resetProgress)
  const [authed, setAuthed] = useState(false)
  const [codeInput, setCodeInput] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [unlockAll, setUnlockAll] = useState(false)
  const [selectedSlug, setSelectedSlug] = useState(ALL_CHAPTERS[0].slug)
  const [copied, setCopied] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  useEffect(() => {
    setAuthed(sessionStorage.getItem(INSTRUCTOR_AUTH_KEY) === 'true')
    setUnlockAll(isWorkshopUnlockEnabled())
  }, [])

  const copyLink = useCallback(async (url: string, label: string) => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(label)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      setCopied('Copy failed. Select the URL manually.')
    }
  }, [])

  function handleAuth(e: React.FormEvent) {
    e.preventDefault()
    if (!INSTRUCTOR_CODE) {
      setAuthError('Instructor access is not configured. Set NEXT_PUBLIC_INSTRUCTOR_KEY.')
      return
    }
    if (codeInput === INSTRUCTOR_CODE) {
      sessionStorage.setItem(INSTRUCTOR_AUTH_KEY, 'true')
      setAuthed(true)
      setAuthError(null)
    } else {
      setAuthError('Invalid instructor code.')
    }
  }

  function handleUnlockToggle(enabled: boolean) {
    setWorkshopUnlockEnabled(enabled)
    setUnlockAll(enabled)
    router.refresh()
  }

  if (!authed) {
    return (
      <div className="mx-auto max-w-md animate-fade-in-up pb-section pt-8">
        <h1 className="font-display text-title text-preimage-text">Instructor access</h1>
        <p className="mt-2 text-body text-preimage-muted-light">
          Enter the workshop instructor code to unlock facilitator controls.
        </p>
        <form onSubmit={handleAuth} className="glass-panel mt-8 space-y-4 rounded-card-lg p-6">
          <label className="block">
            <span className="label-caps text-preimage-muted">Instructor code</span>
            <input
              type="password"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              className="mt-2 w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-preimage-text outline-none focus:border-preimage-accent"
              autoComplete="off"
            />
          </label>
          {authError && <p className="text-small text-preimage-error">{authError}</p>}
          <button type="submit" className="btn-primary w-full">
            Unlock instructor panel
          </button>
        </form>
        <Link href={APP_ROUTES.dashboard} className="mt-6 block text-center text-small text-preimage-muted no-underline hover:text-preimage-accent">
          ← Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div className="animate-fade-in-up pb-section">
      <div className="mb-8">
        <p className="label-caps text-preimage-accent">Workshop</p>
        <h1 className="mt-2 font-display text-title">
          <span className="gradient-text">Instructor panel</span>
        </h1>
        <p className="mt-2 max-w-2xl text-body text-preimage-muted-light">
          Controls for live workshops. Unlock all chapters for demos, share join links, and reset between sessions.
        </p>
      </div>

      {copied && (
        <p className="mb-4 rounded-xl border border-preimage-secondary/30 bg-preimage-secondary-muted px-4 py-2 text-small text-preimage-secondary">
          Copied: {copied}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass-panel rounded-card-lg p-6">
          <h2 className="mb-4 font-display text-heading text-preimage-text">Session controls</h2>
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <span>
              <span className="block text-small font-semibold text-preimage-text">Unlock all chapters</span>
              <span className="text-caption text-preimage-muted">Bypass linear progression for this browser</span>
            </span>
            <input
              type="checkbox"
              checked={unlockAll}
              onChange={(e) => handleUnlockToggle(e.target.checked)}
              className="h-5 w-5 accent-preimage-accent"
              data-testid="instructor-unlock-all"
            />
          </label>

          <div className="mt-6 border-t border-preimage-border pt-6">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn-secondary w-full"
              >
                Reset learner progress
              </button>
            ) : (
              <div className="space-y-3">
                <p className="text-small text-preimage-muted-light">
                  Clears XP, badges, and completions in this browser.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    resetProgress()
                    setConfirmReset(false)
                  }}
                  className="btn-primary w-full"
                >
                  Confirm reset
                </button>
                <button type="button" onClick={() => setConfirmReset(false)} className="btn-secondary w-full">
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="glass-panel rounded-card-lg p-6">
          <h2 className="mb-4 font-display text-heading text-preimage-text">Workshop links</h2>
          <p className="mb-4 text-small text-preimage-muted-light">
            Share with attendees. Opens the app with all chapters unlocked in their browser.
          </p>
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => copyLink(buildWorkshopUrl(), 'Main workshop link')}
              className="btn-primary w-full"
            >
              Copy workshop link
            </button>
            {([1, 2, 3, 4, 5] as const).map((part) => (
              <button
                key={part}
                type="button"
                onClick={() =>
                  copyLink(buildWorkshopUrl(part), `${PART_LABELS[part].title} link`)
                }
                className="btn-secondary w-full text-left"
              >
                Copy link for {PART_LABELS[part].title}: {PART_LABELS[part].subtitle}
              </button>
            ))}
          </div>
        </section>

        <div className="lg:col-span-2">
          <CohortSection />
        </div>

        <section className="glass-panel rounded-card-lg p-6 lg:col-span-2">
          <h2 className="mb-4 font-display text-heading text-preimage-text">Capstone reviews</h2>
          <CapstoneReviewPanel instructorKey={INSTRUCTOR_CODE} />
        </section>

        <section className="glass-panel rounded-card-lg p-6 lg:col-span-2">
          <h2 className="mb-4 font-display text-heading text-preimage-text">Jump to chapter</h2>
          <div className="flex flex-col gap-4 sm:flex-row">
            <select
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="flex-1 rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-preimage-text outline-none focus:border-preimage-accent"
            >
              {ALL_CHAPTERS.map((ch) => (
                <option key={ch.slug} value={ch.slug}>
                  Ch {ch.number}: {ch.title}
                </option>
              ))}
            </select>
            <Link
              href={APP_ROUTES.chapter(selectedSlug)}
              className="btn-primary shrink-0 text-center no-underline"
            >
              Open chapter
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
