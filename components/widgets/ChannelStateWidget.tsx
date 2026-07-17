'use client'

import { useState } from 'react'

const TOTAL_CAPACITY = 10_000

type Tone = 'normal' | 'danger' | 'success'

type ChannelStep = {
  title: string
  alice: number
  bob: number
  commitment: number
  revokedKeys: string[]
  tone: Tone
  explanation: string
}

const STEPS: ChannelStep[] = [
  {
    title: 'Channel opens',
    alice: 10_000,
    bob: 0,
    commitment: 0,
    revokedKeys: [],
    tone: 'normal',
    explanation:
      'Alice funds a channel with 10,000 sats. Commitment #0 records the starting split: Alice 10,000 / Bob 0.',
  },
  {
    title: 'Payment 1: Alice pays Bob 2,000',
    alice: 8_000,
    bob: 2_000,
    commitment: 1,
    revokedKeys: [],
    tone: 'normal',
    explanation:
      'Both parties sign commitment #1 with the new balances. For a moment, two valid commitments exist, so the old one must be revoked.',
  },
  {
    title: 'Revoke commitment #0',
    alice: 8_000,
    bob: 2_000,
    commitment: 1,
    revokedKeys: ['Revocation key for commitment #0'],
    tone: 'normal',
    explanation:
      'Alice hands Bob the revocation secret for commitment #0. If she ever broadcasts it, Bob can use this key to take everything.',
  },
  {
    title: 'Payment 2: Alice pays Bob 3,000',
    alice: 5_000,
    bob: 5_000,
    commitment: 2,
    revokedKeys: ['Revocation key for commitment #0'],
    tone: 'normal',
    explanation:
      'Another payment, another commitment. Commitment #2 splits the channel 5,000 / 5,000.',
  },
  {
    title: 'Revoke commitment #1',
    alice: 5_000,
    bob: 5_000,
    commitment: 2,
    revokedKeys: ['Revocation key for commitment #0', 'Revocation key for commitment #1'],
    tone: 'normal',
    explanation:
      'Commitment #1 is revoked too. Bob now holds revocation keys for every outdated state. Only commitment #2 is safe to broadcast.',
  },
  {
    title: 'Alice tries to cheat',
    alice: 8_000,
    bob: 2_000,
    commitment: 1,
    revokedKeys: ['Revocation key for commitment #0', 'Revocation key for commitment #1'],
    tone: 'danger',
    explanation:
      'Alice broadcasts revoked commitment #1, trying to claw back 3,000 sats. But Bob holds its revocation key, and a timelock gives him time to respond.',
  },
  {
    title: 'Justice: Bob claims everything',
    alice: 0,
    bob: 10_000,
    commitment: 1,
    revokedKeys: ['Revocation key for commitment #0', 'Revocation key for commitment #1'],
    tone: 'success',
    explanation:
      'Bob uses the revocation key to sweep the entire channel: all 10,000 sats, including Alice\u2019s side. Cheating risks everything, which is why nobody does it.',
  },
]

function formatSats(n: number) {
  return n.toLocaleString('en-US')
}

export function ChannelStateWidget() {
  const [step, setStep] = useState(0)
  const current = STEPS[step]

  const alicePct = (current.alice / TOTAL_CAPACITY) * 100
  const bobPct = (current.bob / TOTAL_CAPACITY) * 100

  return (
    <section className="glass-panel-elevated overflow-hidden rounded-card-lg" aria-label="Payment channel simulation">
      <div className="flex items-center gap-3 border-b border-preimage-border px-card py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-preimage-accent-muted">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-preimage-accent">
            <path d="M4 12h16M4 12l4-4M4 12l4 4M20 12l-4-4M20 12l-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <div>
          <h3 className="font-display text-heading text-preimage-text">Channel state machine</h3>
          <p className="text-caption text-preimage-muted">Step through payments, revocations, and a cheating attempt</p>
        </div>
      </div>

      <div className="p-card">
        <p className="text-small font-semibold text-preimage-text">{current.title}</p>

        <div className="mt-4 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-caption font-semibold text-preimage-accent">Alice</span>
              <span className="font-mono text-caption text-preimage-text-secondary">{formatSats(current.alice)} sats</span>
            </div>
            <div className="h-3 overflow-hidden rounded-pill bg-preimage-surface">
              <div
                className="h-full rounded-pill bg-preimage-accent transition-all duration-500 ease-spring"
                style={{ width: `${alicePct}%` }}
              />
            </div>
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-caption font-semibold text-preimage-secondary">Bob</span>
              <span className="font-mono text-caption text-preimage-text-secondary">{formatSats(current.bob)} sats</span>
            </div>
            <div className="h-3 overflow-hidden rounded-pill bg-preimage-surface">
              <div
                className="h-full rounded-pill bg-preimage-secondary transition-all duration-500 ease-spring"
                style={{ width: `${bobPct}%` }}
              />
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3">
            <p className="text-micro font-semibold uppercase tracking-widest text-preimage-muted">Current commitment</p>
            <p className="mt-1 font-mono text-heading text-preimage-text">#{current.commitment}</p>
          </div>
          <div className="rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3">
            <p className="text-micro font-semibold uppercase tracking-widest text-preimage-muted">
              Bob&apos;s revocation keys ({current.revokedKeys.length})
            </p>
            {current.revokedKeys.length === 0 ? (
              <p className="mt-1 text-caption text-preimage-muted">None yet</p>
            ) : (
              <ul className="mt-1 space-y-1">
                {current.revokedKeys.map((key) => (
                  <li key={key} className="flex items-center gap-1.5 font-mono text-caption text-preimage-text-secondary">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-preimage-secondary">
                      <path d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.74 5.74L9 19H7v2H3v-4l6.26-6.26A6 6 0 1121 9z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    {key}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div
          role="status"
          className={`mt-5 rounded-xl border px-4 py-3.5 ${
            current.tone === 'danger'
              ? 'border-preimage-error-muted bg-preimage-error-muted text-preimage-error'
              : current.tone === 'success'
                ? 'border-preimage-success-muted bg-preimage-success-muted text-preimage-completed'
                : 'border-preimage-border bg-preimage-surface text-preimage-text-secondary'
          }`}
        >
          <p className="text-small leading-relaxed">{current.explanation}</p>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            aria-label="Previous channel step"
          >
            Prev
          </button>
          <span className="text-caption text-preimage-muted" aria-live="polite">
            Step {step + 1} of {STEPS.length}
          </span>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
            disabled={step === STEPS.length - 1}
            aria-label="Next channel step"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}
