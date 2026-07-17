'use client'

import type { ReactNode } from 'react'

type ChallengeActionBarProps = {
  rewardXp: number
  challengeLabel?: string
  timer?: ReactNode
  hintControl: ReactNode
  onReset: () => void
  onRun: () => void
  running: boolean
  disabled: boolean
}

export function ChallengeActionBar({
  rewardXp,
  challengeLabel,
  timer,
  hintControl,
  onReset,
  onRun,
  running,
  disabled,
}: ChallengeActionBarProps) {
  return (
    <div
      data-testid="challenge-action-bar"
      className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-preimage-border bg-preimage-surface/80 px-4 py-3"
    >
      <div className="flex flex-wrap items-center gap-3">
        {challengeLabel && (
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
            {challengeLabel}
          </span>
        )}
        {timer}
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-accent">
          +{rewardXp} XP
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {hintControl}
        <button
          type="button"
          onClick={onReset}
          className="btn-secondary rounded-pill text-xs"
          aria-label="Reset sandbox environment"
        >
          Reset environment
        </button>
        <button
          type="button"
          onClick={onRun}
          disabled={running || disabled}
          className="lesson-run-btn inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs"
        >
          {running ? 'Running…' : 'Run & submit'}
        </button>
      </div>
    </div>
  )
}
