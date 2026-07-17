'use client'

import Link from 'next/link'
import { ALL_CHAPTERS, PART_LABELS } from '@/lib/store/gamification-rules'
import {
  useProgressDisplay,
  useChapterStatus,
  usePartHasAccess,
} from '@/lib/store/use-progress-display'
import type { ChapterStatus } from '@/lib/exercise/types'

function CheckIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12l5 5L19 7"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 5v14l11-7L8 5z" fill="currentColor" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M8 11V8a4 4 0 018 0v3"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ChapterNode({
  slug,
  number,
  title,
  status,
  isCurrent,
  isLast,
}: {
  slug: string
  number: number
  title: string
  status: ChapterStatus
  isCurrent: boolean
  isLast: boolean
}) {
  const isLocked = status === 'locked'
  const isCompleted = status === 'completed'
  const testId = `chapter-node-${String(number).padStart(2, '0')}`

  const node = (
    <div
      className={`group relative flex w-full max-w-md flex-col items-center transition-transform duration-200 sm:max-w-none ${
        isLocked ? 'opacity-40' : 'hover:scale-[1.02]'
      }`}
      data-testid={testId}
      data-locked={isLocked ? 'true' : 'false'}
      data-completed={isCompleted ? 'true' : 'false'}
    >
      <div
        className={`relative z-20 flex h-16 w-16 items-center justify-center rounded-full border-2 ${
          isCompleted
            ? 'border-preimage-completed bg-preimage-surface text-preimage-completed'
            : isCurrent
              ? 'active-pulse border-preimage-accent bg-preimage-accent text-preimage-bg'
              : isLocked
                ? 'border-preimage-locked bg-preimage-elevated text-preimage-muted'
                : 'border-preimage-accent bg-preimage-surface text-preimage-accent'
        }`}
      >
        {isCompleted ? <CheckIcon /> : isLocked ? <LockIcon /> : <PlayIcon />}
      </div>

      <span
        className={`mt-4 max-w-xs text-center label-caps sm:absolute sm:left-20 sm:top-1/2 sm:mt-0 sm:max-w-[12rem] sm:-translate-y-1/2 sm:text-left ${
          isCurrent
            ? 'font-display text-heading font-bold text-preimage-accent'
            : 'text-preimage-muted-light'
        }`}
      >
        Chapter {number}: {title}
      </span>

      {!isLast && <div className="chapter-line hidden sm:block" aria-hidden="true" />}
    </div>
  )

  if (isLocked) return node

  return (
    <Link href={`/chapters/${slug}`} className="no-underline">
      {node}
    </Link>
  )
}

function PathChapterNode({
  chapter,
  idx,
  isLast,
  currentSlug,
}: {
  chapter: (typeof ALL_CHAPTERS)[number]
  idx: number
  isLast: boolean
  currentSlug: string | undefined
}) {
  const status = useChapterStatus(chapter.slug)

  return (
    <ChapterNode
      slug={chapter.slug}
      number={chapter.number}
      title={chapter.title}
      status={status}
      isCurrent={currentSlug === chapter.slug}
      isLast={isLast}
    />
  )
}

function PartSection({ part }: { part: number }) {
  const accessible = usePartHasAccess(part)
  const { completedChapters, resumeChapter } = useProgressDisplay()
  const partInfo = PART_LABELS[part]
  const chapters = ALL_CHAPTERS.filter((c) => c.part === part)

  if (!accessible) {
    return (
      <section className="space-y-4 opacity-50" data-testid={`part-${part}-locked`}>
        <div className="glass-panel flex flex-col gap-2 rounded-card p-6">
          <span className="label-caps text-preimage-muted">{partInfo.title}</span>
          <h2 className="font-display text-title text-preimage-muted-light">{partInfo.subtitle}</h2>
          <p className="text-caption text-preimage-muted">Complete prior parts to unlock</p>
        </div>
      </section>
    )
  }

  return (
    <section className="space-y-4">
      <div className="glass-panel flex flex-col gap-2 rounded-card p-6">
        <span className="label-caps text-preimage-accent">{partInfo.title}</span>
        <h2 className="font-display text-title text-gradient-primary">{partInfo.subtitle}</h2>
        <p className="max-w-xl text-body text-preimage-muted-light">
          Build Bitcoin & Lightning developer skills, from on-chain fundamentals to shipping real apps.
        </p>
      </div>

      <div className="relative flex flex-col items-center py-8">
        <div className="flex w-full flex-col items-center space-y-24">
          {chapters.map((chapter, idx) => (
            <PathChapterNode
              key={chapter.slug}
              chapter={chapter}
              idx={idx}
              isLast={idx === chapters.length - 1}
              currentSlug={resumeChapter?.slug}
            />
          ))}
        </div>
      </div>

      <p className="text-center text-caption text-preimage-muted">
        {chapters.filter((c) => completedChapters.includes(c.slug)).length} of {chapters.length}{' '}
        chapters complete in this part
      </p>
    </section>
  )
}

export function LearningPath() {
  const parts = [1, 2, 3, 4, 5] as const

  return (
    <div className="flex-1 space-y-8">
      {parts.map((part) => (
        <PartSection key={part} part={part} />
      ))}
    </div>
  )
}
