'use client'

import Link from 'next/link'
import type { ChapterMeta } from '@/lib/exercise/types'
import { APP_ROUTES } from '@/lib/navigation/routes'

type ChapterLockedProps = {
  meta: ChapterMeta
  resumeSlug: string | null
}

export function ChapterLocked({ meta, resumeSlug }: ChapterLockedProps) {
  return (
    <div className="mx-auto max-w-md py-section text-center animate-fade-in-up">
      <div className="glass-panel-elevated rounded-card-lg p-card-lg">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-preimage-elevated">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-preimage-muted">
            <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.75" />
            <path d="M8 11V8a4 4 0 018 0v3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </div>
        <p className="label-caps text-preimage-muted">Chapter locked</p>
        <h1 className="mt-2 font-display text-title text-preimage-text">
          Chapter {meta.number}: {meta.title}
        </h1>
        <p className="mt-3 text-body text-preimage-muted-light">
          Finish the chapters before this one to unlock the lesson and playground.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          {resumeSlug && (
            <Link
              href={APP_ROUTES.chapter(resumeSlug)}
              className="btn-primary inline-flex justify-center no-underline"
            >
              Go to your current lesson
            </Link>
          )}
          <Link href={APP_ROUTES.dashboard} className="btn-secondary inline-flex justify-center no-underline">
            Back to dashboard
          </Link>
        </div>
      </div>
    </div>
  )
}
