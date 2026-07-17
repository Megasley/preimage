'use client'

import { useState } from 'react'

type HintPanelProps = {
  hints: [string, string, string]
  variant?: 'popover' | 'inline'
  onHintRevealed?: () => void
}

const HINT_LABELS = ['Nudge', 'Partial hint', 'Full solution']

export function HintPanel({ hints, variant = 'popover', onHintRevealed }: HintPanelProps) {
  const [level, setLevel] = useState(0)
  const [open, setOpen] = useState(false)

  function revealNext() {
    setOpen(true)
    setLevel((prev) => {
      const next = Math.min(prev + 1, hints.length)
      if (next > prev) onHintRevealed?.()
      return next
    })
  }

  const exhausted = level >= hints.length

  if (variant === 'inline') {
    return (
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onClick={revealNext}
          disabled={exhausted}
          className="inline-flex items-center gap-2 self-start rounded-pill border border-preimage-border-strong px-4 py-2 font-mono text-micro font-bold uppercase tracking-widest text-preimage-text-secondary transition-all hover:border-preimage-accent hover:bg-preimage-accent-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          {exhausted ? 'All hints shown' : 'Reveal next hint'}
        </button>

        {level > 0 && (
          <div data-testid="hint-panel" className="space-y-2">
            {hints.slice(0, level).map((hint, index) => (
              <div
                key={index}
                className={`glass-panel rounded-lg p-4 ${
                  index === 0 ? 'border-l-4 border-l-preimage-accent' : ''
                }`}
              >
                <p className="mb-2 font-mono text-micro font-bold uppercase tracking-wider text-preimage-accent">
                  Hint {index + 1}: {HINT_LABELS[index]}
                </p>
                <p className="text-small leading-relaxed text-preimage-muted-light">{hint}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={revealNext}
        disabled={exhausted}
        className="inline-flex items-center gap-2 rounded-pill border border-preimage-border-strong px-4 py-3 font-mono text-micro font-bold uppercase tracking-widest text-preimage-text-secondary transition-all hover:border-preimage-accent hover:bg-preimage-accent-muted disabled:cursor-not-allowed disabled:opacity-40"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12 8v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {exhausted ? 'All hints shown' : 'Get hint'}
      </button>

      {open && level > 0 && (
        <div
          data-testid="hint-panel"
          className="absolute bottom-full right-0 z-30 mb-3 w-[min(100vw-2rem,24rem)] animate-scale-in rounded-card-lg border border-preimage-border-strong bg-preimage-elevated p-card shadow-card"
        >
          <div className="mb-3 flex items-center gap-2">
            {HINT_LABELS.map((label, i) => (
              <span
                key={label}
                className={`rounded-pill px-2.5 py-1 text-micro font-medium transition-colors ${
                  i < level
                    ? 'bg-preimage-accent-muted text-preimage-accent'
                    : 'bg-preimage-surface text-preimage-muted'
                }`}
              >
                {label}
              </span>
            ))}
          </div>

          <div className="space-y-3">
            {hints.slice(0, level).map((hint, index) => (
              <div
                key={index}
                className="rounded-xl border border-preimage-border bg-preimage-surface p-3.5"
              >
                <p className="mb-1.5 text-micro font-semibold uppercase tracking-wider text-preimage-muted">
                  {HINT_LABELS[index]}
                </p>
                <p className="text-small leading-relaxed text-preimage-text-secondary">{hint}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
