'use client'

import Link from 'next/link'
import { ALL_CHAPTERS } from '@/lib/store/gamification-rules'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { useProgressDisplay } from '@/lib/store/use-progress-display'
import { FlameIcon } from '@/components/icons/Icons'

export function DashboardHero() {
  const {
    xp,
    streak,
    completedCount,
    level,
    levelTitle,
    resumeChapter: currentChapter,
  } = useProgressDisplay()

  const total = ALL_CHAPTERS.length
  const percent = total > 0 ? Math.round((completedCount / total) * 100) : 0

  const ringRadius = 70
  const circumference = 2 * Math.PI * ringRadius
  const strokeDashoffset = circumference * (1 - percent / 100)

  return (
    <div className="glass-panel-elevated mb-8 animate-fade-in-up rounded-card-lg p-card-lg">
      <div className="flex flex-col items-center gap-8 md:flex-row">
        <div className="relative shrink-0">
          <svg className="h-32 w-32 md:h-40 md:w-40" viewBox="0 0 160 160" aria-hidden="true">
            <circle
              cx="80"
              cy="80"
              r={ringRadius}
              fill="transparent"
              stroke="var(--color-elevated)"
              strokeWidth="8"
            />
            <circle
              cx="80"
              cy="80"
              r={ringRadius}
              fill="transparent"
              stroke="var(--color-accent)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              transform="rotate(-90 80 80)"
              className="transition-all duration-700 ease-spring"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-title leading-none text-preimage-accent">{percent}%</span>
            <span className="mt-1 font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
              Complete
            </span>
          </div>
        </div>

        <div className="grid flex-grow grid-cols-3 gap-6 border-y border-preimage-border px-0 py-4 md:border-x md:border-y-0 md:px-8 md:py-0">
          <div className="flex flex-col">
            <span className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
              Rank
            </span>
            <span className="font-display text-heading text-preimage-accent">Level {level}</span>
            <span className="text-caption text-preimage-secondary/70">{levelTitle} class</span>
          </div>
          <div className="flex flex-col">
            <span className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
              Experience
            </span>
            <span className="font-display text-heading text-preimage-accent">{xp.toLocaleString()}</span>
            <span className="text-caption text-preimage-secondary/70">Total XP</span>
          </div>
          <div className="flex flex-col">
            <span className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
              Active streak
            </span>
            <div className="flex items-center gap-1">
              <span className="font-display text-heading text-preimage-accent">{streak}</span>
              <FlameIcon size={18} className="text-preimage-streak" />
            </div>
            <span className="text-caption text-preimage-secondary/70">Days solid</span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-center md:items-start">
          <span className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
            Continue where you left off
          </span>
          {currentChapter ? (
            <>
              <h2 className="mb-4 font-display text-heading text-preimage-text">
                Chapter {currentChapter.number}: {currentChapter.title}
              </h2>
              <Link
                href={APP_ROUTES.chapter(currentChapter.slug)}
                className="btn-primary rounded-xl px-8 py-3 font-mono text-micro uppercase tracking-widest no-underline"
              >
                Resume journey
              </Link>
            </>
          ) : (
            <>
              <h2 className="mb-4 font-display text-heading text-preimage-text">Curriculum complete</h2>
              <Link
                href={APP_ROUTES.certificate}
                className="btn-primary rounded-xl px-8 py-3 font-mono text-micro uppercase tracking-widest no-underline"
              >
                View certificate
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
