'use client'

import Link from 'next/link'
import { BADGES, ALL_CHAPTERS } from '@/lib/store/gamification-rules'
import { useProgressDisplay } from '@/lib/store/use-progress-display'
import { getLevel, getLevelProgress, getLevelTitle, XP_PER_LEVEL } from '@/lib/gamification/levels'
import { getRecentWeekActivity, WEEKDAY_LABELS } from '@/lib/gamification/activity'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { BadgeIcon, CalendarIcon, FlameIcon, LockIcon } from '@/components/icons/Icons'

function BadgeEmblem({ badgeId, unlocked }: { badgeId: string; unlocked: boolean }) {
  return (
    <div className="relative mb-4 flex h-24 w-24 items-center justify-center">
      <div
        className={`absolute inset-0 rounded-full blur-xl transition-all ${
          unlocked ? 'bg-preimage-accent/25' : 'bg-preimage-surface'
        }`}
      />
      <div
        className={`relative z-10 flex h-20 w-20 items-center justify-center rounded-full border-2 ${
          unlocked
            ? 'border-preimage-accent bg-preimage-accent-muted text-preimage-accent shadow-glow'
            : 'border-preimage-border bg-preimage-elevated text-preimage-muted'
        }`}
      >
        <BadgeIcon badgeId={badgeId} size={32} />
      </div>
    </div>
  )
}

export function AchievementsView() {
  const {
    badges,
    xp,
    completedChapters,
    streak,
    activityDates,
    resumeChapter,
  } = useProgressDisplay()

  const unlockedIds = new Set(badges.map((b) => b.id))
  const level = getLevel(xp)
  const levelTitle = getLevelTitle(level)
  const levelProgress = getLevelProgress(xp)
  const total = ALL_CHAPTERS.length
  const completed = completedChapters.length
  const chapterPercent = total > 0 ? Math.round((completed / total) * 100) : 0
  const allComplete = completed === total

  const nextLockedBadge = BADGES.find((b) => !unlockedIds.has(b.id))
  const weekActivity = getRecentWeekActivity(activityDates)

  return (
    <div className="animate-fade-in-up pb-section">
      <div className="mb-8">
        <p className="label-caps text-preimage-accent">Trophy room</p>
        <h1 className="mt-2 font-display text-title">
          <span className="gradient-text">Achievements</span>
        </h1>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="glass-panel flex items-center gap-5 rounded-card p-6 shadow-glow">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="45" fill="none" stroke="var(--color-elevated)" strokeWidth="6" />
              <circle
                cx="50"
                cy="50"
                r="45"
                fill="none"
                stroke="url(#achievementXpGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={283}
                strokeDashoffset={283 * (1 - levelProgress)}
              />
              <defs>
                <linearGradient id="achievementXpGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="var(--color-accent)" />
                  <stop offset="100%" stopColor="var(--color-secondary)" />
                </linearGradient>
              </defs>
            </svg>
            <span className="absolute font-display text-heading font-bold text-preimage-accent">{level}</span>
          </div>
          <div>
            <h2 className="font-display text-heading text-preimage-accent">Level {level}</h2>
            <p className="label-caps text-preimage-muted">{levelTitle} status</p>
            <p className="mt-1 font-mono text-small font-bold text-preimage-accent">
              {xp.toLocaleString()} / {(level * XP_PER_LEVEL).toLocaleString()} XP
            </p>
          </div>
        </div>

        <div className="glass-panel flex flex-col items-center justify-center rounded-card p-6 text-center">
          <div className="flame-pulse mb-2 text-preimage-streak" aria-hidden="true">
            <FlameIcon size={48} />
          </div>
          <h2 className="font-display text-display leading-none tracking-tight text-preimage-text">
            {streak} {streak === 1 ? 'Day' : 'Days'}
          </h2>
          <p className="label-caps mt-1 tracking-widest text-preimage-muted">Current streak</p>
        </div>

        <div className="glass-panel flex flex-col justify-center rounded-card p-6">
          <div className="mb-3 flex items-end justify-between">
            <h2 className="font-display text-heading text-preimage-text">
              {completed} / {total}
            </h2>
            <span className="label-caps text-preimage-accent">Progress</span>
          </div>
          <div className="h-3 overflow-hidden rounded-pill bg-preimage-elevated">
            <div className="shimmer-progress h-full rounded-pill" style={{ width: `${chapterPercent}%` }} />
          </div>
          <p className="mt-3 text-small italic text-preimage-muted-light">
            {chapterPercent > 0
              ? 'Keep going. You are building real Lightning skills.'
              : 'Start your first chapter to begin earning badges.'}
          </p>
        </div>
      </div>

      <div className="glass-panel mb-8 flex flex-col items-center justify-between gap-4 rounded-card p-5 md:flex-row">
        <div className="flex items-center gap-3">
          <CalendarIcon size={20} className="text-preimage-accent" />
          <span className="label-caps text-preimage-text">Weekly activity</span>
        </div>
        <div className="flex gap-4">
          {WEEKDAY_LABELS.map((day, i) => (
            <div key={day} className="flex flex-col items-center gap-2">
              <div
                className={`h-6 w-6 rounded-full ${
                  weekActivity[i]
                    ? 'bg-preimage-streak shadow-[0_0_10px_rgba(251,191,36,0.6)]'
                    : 'border-2 border-preimage-border bg-preimage-surface'
                }`}
              />
              <span className="font-mono text-[10px] font-bold uppercase text-preimage-muted">{day}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-title text-preimage-text">Badge gallery</h2>
          <span className="label-caps text-preimage-muted">{BADGES.length} total achievements</span>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {BADGES.map((badge) => {
            const unlocked = unlockedIds.has(badge.id)
            const unlockedAt = badges.find((b) => b.id === badge.id)?.unlockedAt

            return (
              <div
                key={badge.id}
                data-testid={`badge-card-${badge.id}`}
                data-unlocked={unlocked ? 'true' : 'false'}
                className={unlocked ? 'badge-gallery-card' : 'badge-gallery-locked'}
              >
                {!unlocked && (
                  <span className="absolute right-4 top-4 text-preimage-muted">
                    <LockIcon />
                  </span>
                )}
                <BadgeEmblem badgeId={badge.id} unlocked={unlocked} />
                <h3 className="text-center font-display text-small leading-tight text-preimage-text">
                  {badge.name}
                </h3>
                <p className="mt-2 text-center text-[10px] text-preimage-muted-light">
                  {unlocked && unlockedAt
                    ? `Earned ${new Date(unlockedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`
                    : badge.description}
                </p>
              </div>
            )
          })}
        </div>
      </div>

      {nextLockedBadge && (
        <div className="magic-border rounded-card-lg p-px">
          <div className="milestone-card flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-preimage-border bg-preimage-accent-muted text-3xl text-preimage-accent">
                ✦
              </div>
              <div>
                <h3 className="font-display text-heading text-preimage-text">
                  Next up: {nextLockedBadge.name}
                </h3>
                <p className="text-body text-preimage-muted-light">{nextLockedBadge.description}</p>
              </div>
            </div>
            <div className="w-full md:w-64">
              <div className="mb-2 flex items-center justify-between">
                <span className="label-caps text-preimage-secondary">Milestone progress</span>
                <span className="label-caps text-preimage-text">{chapterPercent}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-pill bg-preimage-elevated">
                <div
                  className="h-full rounded-pill bg-gradient-accent"
                  style={{ width: `${chapterPercent}%` }}
                />
              </div>
              <Link
                href={resumeChapter ? APP_ROUTES.chapter(resumeChapter.slug) : APP_ROUTES.dashboard}
                className="btn-primary mt-4 block w-full rounded-xl py-2 text-center font-mono text-micro uppercase tracking-widest no-underline"
              >
                Resume journey
              </Link>
            </div>
          </div>
        </div>
      )}

      {allComplete && (
        <div className="mt-8 text-center">
          <Link href="/certificate" className="btn-primary inline-flex no-underline">
            View your completion certificate
          </Link>
        </div>
      )}
    </div>
  )
}
