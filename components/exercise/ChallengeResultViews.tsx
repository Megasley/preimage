'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { loadChallengeResult, clearChallengeResult } from '@/lib/exercise/result-store'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { getNextChapterSlug } from '@/lib/store/gamification-rules'
import { AlertIcon, CheckCircleIcon, CheckIcon } from '@/components/icons/Icons'

type Props = {
  slug: string
  outcome: 'passed' | 'failed'
}

export function ChallengeAttemptedView({ slug, outcome }: Props) {
  const [result, setResult] = useState(loadChallengeResult(slug))

  useEffect(() => {
    setResult(loadChallengeResult(slug))
  }, [slug])

  if (!result || result.outcome !== outcome) {
    return (
      <div className="mx-auto max-w-lg py-24 text-center">
        <p className="text-preimage-muted-light">No recent result for this chapter.</p>
        <Link href={APP_ROUTES.chapter(slug)} className="btn-primary mt-6 inline-block no-underline">
          Back to challenge
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-24">
      <div className="glass-panel rounded-2xl p-8 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-preimage-accent-muted text-preimage-accent">
          <AlertIcon size={40} />
        </div>
        <h1 className="font-display text-3xl font-bold text-preimage-text">Almost there!</h1>
        <p role="status" className="mt-3 text-preimage-muted-light">
          {result.message}
        </p>

        {result.comparison && (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl bg-preimage-surface p-4">
              <p className="font-mono text-xs uppercase text-preimage-muted-light">Expected</p>
              <p className="mt-2 font-bold text-preimage-text">{result.comparison.expected}</p>
            </div>
            <div className="rounded-xl bg-preimage-accent-muted p-4">
              <p className="font-mono text-xs uppercase text-preimage-accent">You sent</p>
              <p className="mt-2 font-bold text-preimage-accent">{result.comparison.actual}</p>
            </div>
          </div>
        )}

        <p className="mt-6 font-mono text-xs uppercase text-preimage-muted-light">{result.tierLabel}</p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href={APP_ROUTES.chapter(slug)} className="btn-primary no-underline">
            Try again
          </Link>
          <Link href={APP_ROUTES.chapter(slug)} className="btn-secondary no-underline">
            Get a hint
          </Link>
        </div>
      </div>
    </div>
  )
}

function CodeBlock({ title, code }: { title: string; code: string }) {
  return (
    <div className="rounded-xl border border-preimage-border bg-preimage-bg/60 text-left">
      <div className="border-b border-preimage-border px-4 py-2">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
          {title}
        </p>
      </div>
      <pre className="max-h-72 overflow-auto p-4 font-mono text-xs leading-relaxed text-preimage-text-secondary">
        <code>{code}</code>
      </pre>
    </div>
  )
}

export function ChallengePassedView({ slug, outcome }: Props) {
  const [result, setResult] = useState(loadChallengeResult(slug))
  const [displayXp, setDisplayXp] = useState(0)
  const [showReference, setShowReference] = useState(false)

  useEffect(() => {
    const loaded = loadChallengeResult(slug)
    setResult(loaded)
    if (loaded?.xpEarned) {
      let frame = 0
      const target = loaded.xpEarned
      const id = window.setInterval(() => {
        frame += 1
        setDisplayXp(Math.min(target, Math.round((frame / 30) * target)))
        if (frame >= 30) window.clearInterval(id)
      }, 40)
      return () => window.clearInterval(id)
    }
  }, [slug])

  const nextSlug = getNextChapterSlug(slug)

  if (!result || result.outcome !== outcome) {
    return (
      <div className="mx-auto max-w-lg py-24 text-center">
        <p className="text-preimage-muted-light">No recent result for this chapter.</p>
        <Link href={APP_ROUTES.chapter(slug)} className="btn-primary mt-6 inline-block no-underline">
          Back to challenge
        </Link>
      </div>
    )
  }

  const hasReference = Boolean(result.referenceCode || result.approachNote)

  return (
    <div className="mx-auto max-w-3xl px-6 py-16 md:py-24">
      <div className="glass-panel rounded-2xl p-8 text-center">
        <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-preimage-accent text-white">
          <CheckCircleIcon size={56} />
        </div>
        <h1 className="font-display text-4xl font-bold text-preimage-accent">You did it!</h1>
        <p role="status" className="mt-3 text-preimage-muted-light">
          {result.message}
        </p>

        <div className="mx-auto mt-8 max-w-xs rounded-xl border border-preimage-border bg-preimage-surface p-6">
          <p className="font-mono text-xs uppercase text-preimage-accent">Reward claimed</p>
          <p className="font-display text-3xl font-bold text-preimage-text">
            +{displayXp.toLocaleString()} XP
          </p>
        </div>

        {result.verifiedChecks && (
          <ul className="mx-auto mt-8 max-w-md space-y-2 text-left text-sm text-preimage-text">
            {result.verifiedChecks.map((check) => (
              <li key={check} className="flex items-center gap-2">
                <CheckIcon size={16} className="shrink-0 text-preimage-secondary" />
                {check}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-preimage-tertiary-muted p-4 text-left">
            <p className="font-mono text-xs uppercase text-preimage-tertiary">Quest mastery</p>
            <p className="font-bold">{result.efficiency}% efficient</p>
          </div>
          <div className="rounded-xl bg-preimage-secondary-muted p-4 text-left">
            <p className="font-mono text-xs uppercase text-preimage-secondary">Tier</p>
            <p className="font-bold">{result.tierLabel}</p>
          </div>
        </div>

        <div className="mt-10 space-y-4 text-left">
          <CodeBlock title="Your solution" code={result.code} />

          {hasReference && (
            <div className="rounded-xl border border-preimage-accent/30 bg-preimage-accent/5 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-accent">
                    Reference solution
                  </p>
                  <p className="mt-1 text-sm text-preimage-muted-light">
                    Unlocked because you passed. Compare approaches, then move on.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowReference((v) => !v)}
                  className="btn-secondary text-sm"
                >
                  {showReference ? 'Hide' : 'Show'} reference
                </button>
              </div>
              {showReference && (
                <div className="mt-4 space-y-4">
                  {result.approachNote && (
                    <p className="text-sm leading-relaxed text-preimage-text-secondary">
                      {result.approachNote}
                    </p>
                  )}
                  {result.referenceCode && (
                    <CodeBlock title="Reference code" code={result.referenceCode} />
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          {nextSlug ? (
            <Link
              href={APP_ROUTES.chapter(nextSlug)}
              onClick={() => clearChallengeResult()}
              className="btn-primary no-underline"
            >
              Next challenge
            </Link>
          ) : (
            <Link href={APP_ROUTES.dashboard} className="btn-primary no-underline">
              Back to roadmap
            </Link>
          )}
          <Link
            href={`${APP_ROUTES.chapter(slug)}?review=1`}
            className="btn-secondary no-underline"
          >
            Open in editor
          </Link>
        </div>
      </div>
    </div>
  )
}
