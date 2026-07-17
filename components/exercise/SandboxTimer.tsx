'use client'

import { useEffect, useState } from 'react'

type SandboxTimerProps = {
  durationMinutes: number
  onExpire?: () => void
  resetKey?: number
}

export function SandboxTimer({ durationMinutes, onExpire, resetKey = 0 }: SandboxTimerProps) {
  const totalSeconds = durationMinutes * 60
  const [remaining, setRemaining] = useState(totalSeconds)

  useEffect(() => {
    setRemaining(totalSeconds)
  }, [totalSeconds, resetKey])

  useEffect(() => {
    if (remaining <= 0) {
      onExpire?.()
      return
    }
    const id = window.setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1))
    }, 1000)
    return () => window.clearInterval(id)
  }, [remaining, onExpire])

  const mins = Math.floor(remaining / 60)
  const secs = remaining % 60
  const urgent = remaining <= 60

  return (
    <span
      data-testid="sandbox-timer"
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest ${
        urgent
          ? 'bg-preimage-error-muted text-preimage-error'
          : 'bg-preimage-accent-muted text-preimage-accent'
      }`}
    >
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-current" />
      Sandbox {mins}:{secs.toString().padStart(2, '0')}
    </span>
  )
}
