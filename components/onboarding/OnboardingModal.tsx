'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { CheckCircleIcon, RefreshIcon, TargetIcon } from '@/components/icons/Icons'

const ONBOARDING_KEY = 'preimage-onboarding-complete'

const STEPS = [
  {
    title: 'Learn by building',
    body: 'Preimage is a hands-on learning tool for Bitcoin and Lightning developers. Each chapter pairs a short lesson with a coding exercise you run in the browser. No installs required.',
    Icon: TargetIcon,
  },
  {
    title: 'Exercises are graded',
    body: 'Write JavaScript in the editor, hit Run, and pass the validator to earn XP. Use hints if you get stuck. You must pass before moving to the next lesson.',
    Icon: CheckCircleIcon,
  },
  {
    title: 'Pick up where you left off',
    body: 'Your progress saves in this browser. The dashboard shows your resume point, streak, and badges. Export progress anytime from Settings before switching devices.',
    Icon: RefreshIcon,
  },
] as const

export function OnboardingModal() {
  const [visible, setVisible] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    if (localStorage.getItem(ONBOARDING_KEY) === 'true') return
    setVisible(true)
  }, [])

  function finish() {
    localStorage.setItem(ONBOARDING_KEY, 'true')
    setVisible(false)
  }

  if (!visible) return null

  const current = STEPS[step]
  const isLast = step === STEPS.length - 1

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center p-4 sm:items-center" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-black/70"
        aria-label="Dismiss onboarding"
        onClick={finish}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
        className="relative w-full max-w-lg rounded-2xl border border-preimage-border p-6 shadow-soft sm:p-8"
        style={{ background: 'rgba(31, 31, 49, 0.98)' }}
      >
        <div className="mb-6 flex items-center justify-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-preimage-accent-muted text-preimage-accent">
            <current.Icon size={32} />
          </span>
        </div>

        <p className="label-caps text-center text-preimage-accent">
          Step {step + 1} of {STEPS.length}
        </p>
        <h2 id="onboarding-title" className="mt-2 text-center font-display text-title text-preimage-text">
          {current.title}
        </h2>
        <p className="mt-4 text-center text-body leading-relaxed text-preimage-muted-light">
          {current.body}
        </p>

        <div className="mt-6 flex justify-center gap-2">
          {STEPS.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-8 rounded-pill transition-colors ${
                i === step ? 'bg-preimage-accent' : 'bg-preimage-elevated'
              }`}
              aria-hidden="true"
            />
          ))}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {step > 0 && (
            <button type="button" onClick={() => setStep((s) => s - 1)} className="btn-secondary flex-1">
              Back
            </button>
          )}
          {isLast ? (
            <>
              <Link href={APP_ROUTES.chapter('money-and-bitcoin')} className="btn-primary flex-1 text-center no-underline" onClick={finish}>
                Start Chapter 1
              </Link>
              <Link href={APP_ROUTES.dashboard} className="btn-secondary flex-1 text-center no-underline" onClick={finish}>
                Explore dashboard
              </Link>
            </>
          ) : (
            <button type="button" onClick={() => setStep((s) => s + 1)} className="btn-primary flex-1">
              Next
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={finish}
          className="mt-4 w-full text-center text-caption text-preimage-muted hover:text-preimage-accent"
        >
          Skip intro
        </button>
      </div>
    </div>
  )
}

export function resetOnboardingForTests(): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(ONBOARDING_KEY)
  }
}
