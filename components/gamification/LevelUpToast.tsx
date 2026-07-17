'use client'

import { useEffect } from 'react'
import {
  getLevelProgress,
  getLevelTitle,
  getXpInCurrentLevel,
  XP_PER_LEVEL,
} from '@/lib/gamification/levels'
import { useProgressStore } from '@/lib/store/progress'

type LevelUpToastProps = {
  level: number
  onDismiss: () => void
}

export function LevelUpToast({ level, onDismiss }: LevelUpToastProps) {
  const xp = useProgressStore((s) => s.xp)
  const progressInLevel = getLevelProgress(xp)
  const xpInLevel = getXpInCurrentLevel(xp)
  const xpToNext = XP_PER_LEVEL - xpInLevel

  useEffect(() => {
    const timer = setTimeout(onDismiss, 8000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div
      data-testid="level-up-toast"
      role="alert"
      className="celebration-backdrop"
      onClick={onDismiss}
    >
      <div className="celebration-rays" aria-hidden="true" />
      <div
        className="celebration-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative mb-8 flex justify-center">
          <div
            className="absolute inset-0 scale-150 rounded-full opacity-60"
            style={{
              background:
                'radial-gradient(circle, rgba(167,139,250,0.15) 0%, rgba(62,230,255,0.1) 40%, transparent 70%)',
              filter: 'blur(40px)',
            }}
            aria-hidden="true"
          />
          <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-2 border-preimage-border-strong bg-preimage-surface/80 shadow-glow backdrop-blur-md">
            <div className="flex flex-col items-center">
              <span className="font-mono text-micro font-bold uppercase tracking-widest text-preimage-accent">
                Level
              </span>
              <span className="font-display text-display leading-none text-preimage-accent">{level}</span>
            </div>
            <div className="absolute inset-[-8px] animate-pulse rounded-full border border-preimage-accent/20" />
          </div>
        </div>

        <h2 className="mb-2 font-display text-title">
          <span className="gradient-text">
            Level {level}: {getLevelTitle(level)}
          </span>
        </h2>
        <p className="mb-8 text-body text-preimage-muted-light">
          Master of complex logic and structural elegance
        </p>

        <div className="mb-8 w-full max-w-sm">
          <div className="mb-2 flex items-end justify-between">
            <span className="label-caps text-preimage-accent">Level progress</span>
            <span className="text-small text-preimage-muted">
              {xpToNext} XP to level {level + 1}
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-pill border border-preimage-border bg-preimage-elevated">
            <div
              className="progress-fill h-full"
              style={{ transform: `scaleX(${progressInLevel})` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="lesson-run-btn w-full justify-center py-4 font-display text-small font-bold normal-case tracking-normal"
        >
          Keep going →
        </button>
      </div>
    </div>
  )
}
