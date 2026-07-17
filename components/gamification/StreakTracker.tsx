'use client'

import { useEffect } from 'react'
import { useProgressStore } from '@/lib/store/progress'

function FlameIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-preimage-streak"
    >
      <path
        d="M12 22c4.418 0 8-3.134 8-7 0-2.761-1.5-5.182-3.75-6.5C15.5 6.5 14 4 12 2 10 4 8.5 6.5 7.75 8.5 5.5 9.818 4 12.239 4 15c0 3.866 3.582 7 8 7z"
        fill="currentColor"
        fillOpacity="0.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M12 22V12M12 12c-1.5 0-3-1-3-3s1.5-3 3-3 3 1 3 3-1.5 3-3 3z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function StreakTracker() {
  const streak = useProgressStore((s) => s.streak)
  const recordActivity = useProgressStore((s) => s.recordActivity)

  useEffect(() => {
    recordActivity()
  }, [recordActivity])

  const isActive = streak > 0

  return (
    <div
      className={`stat-pill transition-all duration-300 ${
        isActive
          ? 'border-preimage-streak bg-preimage-streak-muted'
          : 'border-preimage-border'
      }`}
      data-testid="streak-tracker"
    >
      <FlameIcon />
      <span className="text-small text-preimage-text-secondary">
        <span className={`font-semibold tabular-nums ${isActive ? 'text-preimage-streak' : 'text-preimage-text'}`}>
          {streak}
        </span>
        <span className="hidden text-preimage-muted sm:inline"> day streak</span>
      </span>
    </div>
  )
}
