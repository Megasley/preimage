'use client'

import { useEffect } from 'react'
import type { BadgeUnlock } from '@/lib/exercise/types'

type BadgeToastProps = {
  badge: BadgeUnlock
  onDismiss: () => void
}

function BadgeIcon() {
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-preimage-secondary/20 bg-preimage-surface p-1 shadow-inner">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-preimage-secondary">
        <path
          d="M12 2l2.4 4.8L20 8l-4 3.9.9 5.5L12 15.8 7.1 17.4 8 11.9 4 8l5.6-1.2L12 2z"
          fill="currentColor"
          fillOpacity="0.9"
        />
      </svg>
    </div>
  )
}

export function BadgeToast({ badge, onDismiss }: BadgeToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 8000)
    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div
      data-testid="badge-toast"
      role="alert"
      className="fixed bottom-24 right-6 z-[70] w-[min(100vw-2rem,22rem)] animate-slide-in-right md:bottom-8"
    >
      <div className="badge-toast-panel">
        <BadgeIcon />
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
            New badge earned
          </p>
          <p className="mt-1 font-display text-heading text-preimage-secondary">{badge.name}</p>
          <p className="mt-1 text-small leading-relaxed text-preimage-muted-light">
            {badge.description}
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 text-preimage-muted transition-colors hover:text-preimage-text"
          aria-label="Dismiss"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
