'use client'

import Link from 'next/link'
import { ALL_CHAPTERS, PART_LABELS } from '@/lib/store/gamification-rules'
import { useProgressStore } from '@/lib/store/progress'
import { useProgressDisplay } from '@/lib/store/use-progress-display'
import { APP_ROUTES, CAPSTONE_MIN_COMPLETED } from '@/lib/navigation/routes'
import { useCapstoneUnlocked } from '@/lib/workshop/use-capstone-unlocked'
import {
  BoltIcon,
  CheckIcon,
  FlameIcon,
  LockIcon,
  TrophyIcon,
} from '@/components/icons/Icons'
import type { ChapterStatus } from '@/lib/exercise/types'

const PART_MILESTONES = [1, 2, 3, 4, 5] as const

function chapterTone(status: ChapterStatus, isResume: boolean): string {
  if (status === 'completed') {
    return 'border-preimage-completed/40 bg-preimage-completed/15 text-preimage-completed'
  }
  if (isResume || status === 'unlocked') {
    return 'border-preimage-accent/50 bg-preimage-accent/20 text-preimage-accent shadow-[0_0_20px_rgba(167,139,250,0.25)]'
  }
  return 'border-preimage-border bg-preimage-elevated/60 text-preimage-muted'
}

export function SkillTreeDashboard() {
  const getChapterStatus = useProgressStore((s) => s.getChapterStatus)
  const completedChapters = useProgressStore((s) => s.completedChapters)
  const getResumeChapter = useProgressStore((s) => s.getResumeChapter)
  const { xp, streak, level, levelTitle } = useProgressDisplay()
  const resume = getResumeChapter()
  const capstoneUnlocked = useCapstoneUnlocked()

  const total = ALL_CHAPTERS.length
  const completedCount = completedChapters.length
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0

  return (
    <div className="pb-20">
      <header className="mb-12 animate-fade-in-up">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-preimage-muted-light">
          Your curriculum
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-preimage-text md:text-4xl">
          Developer roadmap
        </h1>
        <p className="mt-3 max-w-xl text-body text-preimage-muted-light">
          Five modules from Bitcoin foundations to shipping on Lightning. Track progress, resume where
          you left off, and unlock the capstone.
        </p>
      </header>

      <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Progress', value: `${percent}%`, detail: `${completedCount} of ${total}` },
          { label: 'Level', value: String(level), detail: levelTitle },
          { label: 'XP', value: xp.toLocaleString(), detail: 'Total earned' },
          {
            label: 'Streak',
            value: String(streak),
            detail: 'Days active',
            icon: <FlameIcon size={16} className="text-preimage-streak" />,
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-preimage-border/80 bg-preimage-surface/50 px-5 py-4 backdrop-blur-sm"
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
              {stat.label}
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-display text-2xl font-bold text-preimage-text">{stat.value}</span>
              {'icon' in stat ? stat.icon : null}
            </div>
            <p className="mt-0.5 text-caption text-preimage-muted-light">{stat.detail}</p>
          </div>
        ))}
      </div>

      {resume && (
        <div className="magic-border mb-12 flex flex-col gap-5 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-preimage-accent/20 text-preimage-accent">
                <BoltIcon size={14} />
              </span>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-secondary">
                Continue learning
              </p>
            </div>
            <p className="mt-2 font-display text-xl font-bold text-preimage-text">
              Chapter {resume.number}: {resume.title}
            </p>
            <p className="mt-1 text-sm text-preimage-muted-light">
              {PART_LABELS[resume.part].subtitle}
            </p>
          </div>
          <Link
            href={APP_ROUTES.chapter(resume.slug)}
            className="btn-primary shrink-0 no-underline"
          >
            Resume chapter
          </Link>
        </div>
      )}

      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-preimage-text">Learning path</h2>
          <p className="mt-1 text-sm text-preimage-muted-light">
            Modules unlock as you complete prior chapters
          </p>
        </div>
        <div className="hidden h-1.5 w-32 overflow-hidden rounded-full bg-preimage-elevated sm:block">
          <div
            className="shimmer-progress h-full rounded-full transition-all duration-700"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <ol className="relative space-y-0">
        <div
          className="absolute bottom-8 left-[19px] top-8 w-px bg-gradient-to-b from-preimage-accent via-preimage-border to-transparent md:left-[23px]"
          aria-hidden="true"
        />

        {PART_MILESTONES.map((part, index) => {
          const partChapters = ALL_CHAPTERS.filter((c) => c.part === part)
          const doneCount = partChapters.filter((c) => getChapterStatus(c.slug) === 'completed').length
          const allDone = doneCount === partChapters.length
          const inProgress = !allDone && partChapters.some((c) => getChapterStatus(c.slug) !== 'locked')
          const locked = !allDone && !inProgress
          const partPercent = Math.round((doneCount / partChapters.length) * 100)
          const entrySlug =
            partChapters.find((c) => getChapterStatus(c.slug) === 'unlocked')?.slug ??
            partChapters[0].slug

          return (
            <li
              key={part}
              className="relative grid grid-cols-[40px_1fr] gap-4 py-5 md:grid-cols-[48px_1fr] md:gap-6"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <div className="relative z-10 flex justify-center pt-1">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition md:h-12 md:w-12 ${
                    allDone
                      ? 'border-preimage-completed bg-preimage-completed text-preimage-bg'
                      : inProgress
                        ? 'border-preimage-accent bg-preimage-accent text-white shadow-[0_0_28px_rgba(167,139,250,0.45)]'
                        : 'border-preimage-border bg-preimage-elevated text-preimage-muted'
                  }`}
                >
                  {allDone ? (
                    <CheckIcon size={20} />
                  ) : locked ? (
                    <LockIcon size={18} />
                  ) : (
                    <span className="font-display text-sm font-bold">{part}</span>
                  )}
                </div>
              </div>

              <div
                className={`rounded-2xl border px-5 py-5 transition md:px-6 ${
                  inProgress
                    ? 'border-preimage-accent/35 bg-gradient-to-br from-preimage-accent/10 via-preimage-surface/80 to-preimage-surface/40'
                    : allDone
                      ? 'border-preimage-completed/25 bg-preimage-surface/40'
                      : 'border-preimage-border/70 bg-preimage-surface/30 opacity-75'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted-light">
                        {PART_LABELS[part].title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider ${
                          allDone
                            ? 'bg-preimage-completed/15 text-preimage-completed'
                            : inProgress
                              ? 'bg-preimage-accent/20 text-preimage-accent'
                              : 'bg-preimage-elevated text-preimage-muted'
                        }`}
                      >
                        {allDone ? 'Complete' : inProgress ? 'In progress' : 'Locked'}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-bold text-preimage-text md:text-xl">
                      {PART_LABELS[part].subtitle}
                    </h3>
                  </div>

                  {!locked && (
                    <Link
                      href={APP_ROUTES.chapter(entrySlug)}
                      className="text-sm font-semibold text-preimage-accent no-underline transition hover:text-preimage-accent-hover"
                    >
                      {allDone ? 'Review' : 'Enter'} →
                    </Link>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <div className="h-1 flex-1 overflow-hidden rounded-full bg-preimage-elevated">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        allDone
                          ? 'bg-preimage-completed'
                          : inProgress
                            ? 'shimmer-progress'
                            : 'bg-preimage-border'
                      }`}
                      style={{ width: `${partPercent}%` }}
                    />
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-preimage-muted-light">
                    {doneCount}/{partChapters.length}
                  </span>
                </div>

                <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {partChapters.map((chapter) => {
                    const status = getChapterStatus(chapter.slug)
                    const isResume = resume?.slug === chapter.slug
                    const isLocked = status === 'locked'
                    const chip = (
                      <span
                        data-testid={`chapter-node-${String(chapter.number).padStart(2, '0')}`}
                        data-locked={isLocked ? 'true' : 'false'}
                        data-completed={status === 'completed' ? 'true' : 'false'}
                        className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${chapterTone(
                          status,
                          isResume
                        )} ${!isLocked ? 'hover:border-preimage-accent/60 hover:bg-preimage-accent/10' : ''}`}
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-black/20 font-mono text-[11px] font-bold">
                          {status === 'completed' ? (
                            <CheckIcon size={14} />
                          ) : isLocked ? (
                            <LockIcon size={12} />
                          ) : (
                            String(chapter.number).padStart(2, '0')
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium leading-snug text-preimage-text">
                            {chapter.title}
                          </span>
                          {isResume && (
                            <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-wider text-preimage-secondary">
                              Resume here
                            </span>
                          )}
                        </span>
                      </span>
                    )

                    return (
                      <li key={chapter.slug}>
                        {isLocked ? (
                          chip
                        ) : (
                          <Link href={APP_ROUTES.chapter(chapter.slug)} className="block no-underline">
                            {chip}
                          </Link>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </li>
          )
        })}

        <li className="relative grid grid-cols-[40px_1fr] gap-4 py-5 md:grid-cols-[48px_1fr] md:gap-6">
          <div className="relative z-10 flex justify-center pt-1">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-full border-2 md:h-12 md:w-12 ${
                capstoneUnlocked
                  ? 'border-preimage-accent bg-preimage-accent/20 text-preimage-accent shadow-[0_0_28px_rgba(167,139,250,0.4)]'
                  : 'border-dashed border-preimage-border bg-preimage-elevated text-preimage-muted'
              }`}
            >
              <TrophyIcon size={20} />
            </div>
          </div>

          <div
            className={`rounded-2xl border px-5 py-6 md:px-6 ${
              capstoneUnlocked
                ? 'magic-border'
                : 'border-dashed border-preimage-border bg-preimage-surface/20'
            }`}
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted-light">
              Final milestone
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-preimage-text">Capstone project</h3>
            <p className="mt-2 max-w-lg text-sm text-preimage-muted-light">
              {capstoneUnlocked
                ? 'Ship a real Lightning or Bitcoin project and submit it for review.'
                : 'Complete the curriculum to unlock your capstone submission.'}
            </p>
            {capstoneUnlocked ? (
              <Link href={APP_ROUTES.capstone} className="btn-primary mt-5 no-underline">
                Submit capstone
              </Link>
            ) : (
              <p className="mt-4 font-mono text-[11px] text-preimage-muted">
                {Math.max(0, CAPSTONE_MIN_COMPLETED - completedCount)} chapters remaining
              </p>
            )}
          </div>
        </li>
      </ol>
    </div>
  )
}
