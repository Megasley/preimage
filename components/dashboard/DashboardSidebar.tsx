'use client'

import Link from 'next/link'
import { BADGES } from '@/lib/store/gamification-rules'
import { useProgressDisplay } from '@/lib/store/use-progress-display'
import {
  getLevel,
  getLevelProgress,
  getLevelTitle,
  getXpInCurrentLevel,
  XP_PER_LEVEL,
} from '@/lib/gamification/levels'
import { getRecentWeekActivity } from '@/lib/gamification/activity'
import {
  buildLeaderboard,
  getLeaderboardRank,
} from '@/lib/gamification/leaderboard'
import { APP_ROUTES } from '@/lib/navigation/routes'

function BoltIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function BadgeMedal({ unlocked }: { unlocked: boolean }) {
  return (
    <div
      className={`mb-2 flex h-10 w-10 items-center justify-center rounded-xl ${
        unlocked ? 'bg-gradient-accent shadow-glow' : 'bg-preimage-elevated'
      }`}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={unlocked ? 'text-white' : 'text-preimage-muted'}
      >
        <path
          d="M12 2l2.4 4.8L20 8l-4 3.9.9 5.5L12 15.8 7.1 17.4 8 11.9 4 8l5.6-1.2L12 2z"
          fill="currentColor"
          fillOpacity={unlocked ? 0.9 : 0.35}
        />
      </svg>
    </div>
  )
}

export function DashboardSidebar() {
  const { badges, xp, streak, completedChapters, activityDates } = useProgressDisplay()

  const level = getLevel(xp)
  const levelTitle = getLevelTitle(level)
  const nextLevelTitle = getLevelTitle(level + 1)
  const progressInLevel = getLevelProgress(xp)
  const xpInLevel = getXpInCurrentLevel(xp)
  const unlockedIds = new Set(badges.map((b) => b.id))
  const earnedBadges = BADGES.filter((b) => unlockedIds.has(b.id)).slice(0, 2)
  const displayBadges = earnedBadges.length > 0 ? earnedBadges : BADGES.slice(0, 2)
  const weekActivity = getRecentWeekActivity(activityDates)
  const leaderboardRank = getLeaderboardRank(buildLeaderboard(xp))

  return (
    <aside className="w-full shrink-0 md:w-80">
      <div className="sticky top-28 space-y-4">
        <div className="glass-panel rounded-card-lg p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-accent text-white">
              <BoltIcon />
            </div>
            <div>
              <h3 className="font-display text-heading text-preimage-text">
                {streak > 0 ? `${streak} day streak` : 'Start your streak'}
              </h3>
              <p className="label-caps text-preimage-muted">
                {completedChapters.length} chapters complete
              </p>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-7 gap-1.5">
            {weekActivity.map((active, i) => (
              <div
                key={i}
                className={`h-1 rounded-pill ${active ? 'bg-preimage-completed' : 'bg-preimage-elevated'}`}
              />
            ))}
          </div>

          <Link
            href={APP_ROUTES.dashboard}
            className="block w-full rounded-xl border border-preimage-border bg-preimage-surface py-3 text-center label-caps text-preimage-accent transition-colors hover:bg-preimage-accent-muted no-underline"
          >
            View roadmap
          </Link>
        </div>

        <div className="glass-panel space-y-3 rounded-card-lg p-6">
          <div className="flex items-end justify-between">
            <span className="label-caps text-preimage-muted">XP progress</span>
            <span className="font-display text-heading font-bold text-preimage-accent">
              {xp.toLocaleString()}{' '}
              <span className="text-body font-normal text-preimage-muted">/ {(level * XP_PER_LEVEL).toLocaleString()}</span>
            </span>
          </div>

          <div className="relative h-3 overflow-hidden rounded-pill bg-preimage-surface">
            <div
              className="progress-fill absolute inset-y-0 left-0"
              style={{ transform: `scaleX(${progressInLevel})` }}
              role="progressbar"
              aria-valuenow={xpInLevel}
              aria-valuemin={0}
              aria-valuemax={XP_PER_LEVEL}
            />
          </div>

          <p className="text-caption italic text-preimage-muted">
            Level {level} · {levelTitle} · next: {nextLevelTitle}
          </p>
        </div>

        <div className="glass-panel rounded-card-lg p-6">
          <h3 className="mb-4 label-caps text-preimage-muted">Badges earned</h3>
          <div className="grid grid-cols-2 gap-3">
            {displayBadges.map((badge) => {
              const unlocked = unlockedIds.has(badge.id)
              return (
                <div
                  key={badge.id}
                  className="flex flex-col items-center rounded-xl border border-preimage-border bg-preimage-surface/40 p-3"
                  data-testid={`badge-card-${badge.id}`}
                  data-unlocked={unlocked ? 'true' : 'false'}
                >
                  <BadgeMedal unlocked={unlocked} />
                  <span className="text-center text-[11px] font-bold leading-tight text-preimage-accent">
                    {badge.name}
                  </span>
                </div>
              )
            })}
          </div>
          <Link
            href={APP_ROUTES.achievements}
            className="mt-4 block text-center text-caption text-preimage-secondary hover:text-preimage-accent no-underline"
          >
            View all achievements →
          </Link>
        </div>

        <div className="glass-panel rounded-card-lg p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="label-caps text-preimage-text">Leaderboard</span>
            <Link
              href={APP_ROUTES.leaderboard}
              className="text-[11px] text-preimage-accent no-underline hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between rounded-lg border border-preimage-border bg-preimage-accent-muted p-2 text-small">
              <div className="flex items-center gap-2 font-bold">
                <span className="text-preimage-accent">You</span>
                <span className="text-caption text-preimage-muted">#{leaderboardRank}</span>
              </div>
              <span className="font-mono text-preimage-accent">{xp.toLocaleString()} XP</span>
            </div>
            <p className="text-caption text-preimage-muted">
              Level {level} {levelTitle} · {badges.length}/{BADGES.length} badges
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}
