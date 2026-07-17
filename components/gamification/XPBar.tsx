'use client'

import { useProgressStore } from '@/lib/store/progress'
import {
  getLevel,
  getLevelProgress,
  getLevelTitle,
  getXpInCurrentLevel,
  XP_PER_LEVEL,
} from '@/lib/gamification/levels'

export function XPBar() {
  const xp = useProgressStore((s) => s.xp)
  const level = getLevel(xp)
  const progressInLevel = getLevelProgress(xp)
  const xpInLevel = getXpInCurrentLevel(xp)
  const levelTitle = getLevelTitle(level)

  return (
    <div className="flex min-w-[9rem] flex-col gap-2 sm:min-w-[11rem]" data-testid="xp-bar">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div
            className="flex h-7 w-7 items-center justify-center rounded-lg bg-preimage-accent-muted text-micro font-bold text-preimage-accent"
            aria-hidden="true"
          >
            {level}
          </div>
          <div className="hidden flex-col sm:flex">
            <span className="text-micro font-semibold uppercase tracking-wider text-preimage-muted">
              Level {level}
            </span>
            <span className="text-caption font-medium text-preimage-text-secondary">
              {levelTitle}
            </span>
          </div>
        </div>
        <span
          className="font-mono text-small font-semibold tabular-nums text-preimage-accent"
          data-testid="xp-value"
        >
          {xp} XP
        </span>
      </div>

      <div className="progress-track" role="progressbar" aria-valuenow={xpInLevel} aria-valuemin={0} aria-valuemax={XP_PER_LEVEL} aria-label={`Level ${level} progress`}>
        <div
          className="progress-fill"
          style={{ transform: `scaleX(${progressInLevel})` }}
        />
      </div>

      <span className="hidden text-micro text-preimage-muted sm:block">
        {xpInLevel} / {XP_PER_LEVEL} to next level
      </span>
    </div>
  )
}
