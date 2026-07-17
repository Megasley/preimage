'use client'

import { useState } from 'react'

const HASH_SHORT = '9f86d081\u202684454c73' // sha256 of the preimage, shortened

type LockState = 'none' | 'locked' | 'unlocked'

type HtlcStep = {
  title: string
  hashKnown: boolean
  preimageRevealed: boolean
  hopAliceBob: LockState
  hopBobCarol: LockState
  activeNode: 'alice' | 'bob' | 'carol' | null
  explanation: string
}

const STEPS: HtlcStep[] = [
  {
    title: 'Carol creates a preimage',
    hashKnown: false,
    preimageRevealed: false,
    hopAliceBob: 'none',
    hopBobCarol: 'none',
    activeNode: 'carol',
    explanation:
      'Carol generates a random secret (the preimage) and hashes it. Only Carol knows the preimage; the hash is safe to share.',
  },
  {
    title: 'Invoice sent to Alice',
    hashKnown: true,
    preimageRevealed: false,
    hopAliceBob: 'none',
    hopBobCarol: 'none',
    activeNode: 'alice',
    explanation:
      'Carol puts the hash in an invoice and sends it to Alice. Alice now knows what hash the payment must be locked to.',
  },
  {
    title: 'Alice offers HTLC to Bob',
    hashKnown: true,
    preimageRevealed: false,
    hopAliceBob: 'locked',
    hopBobCarol: 'none',
    activeNode: 'bob',
    explanation:
      'Alice locks 1,000 sats to Bob: claimable with the preimage, or refunded to Alice after block 100. Bob can\u2019t take it yet because he doesn\u2019t know the preimage.',
  },
  {
    title: 'Bob offers HTLC to Carol',
    hashKnown: true,
    preimageRevealed: false,
    hopAliceBob: 'locked',
    hopBobCarol: 'locked',
    activeNode: 'carol',
    explanation:
      'Bob forwards a matching HTLC to Carol with the SAME hash, but a shorter timeout (block 90) so he always has time to claim from Alice after Carol claims from him.',
  },
  {
    title: 'Carol reveals the preimage',
    hashKnown: true,
    preimageRevealed: true,
    hopAliceBob: 'locked',
    hopBobCarol: 'unlocked',
    activeNode: 'carol',
    explanation:
      'Carol presents the preimage to claim 1,000 sats from Bob. The Bob\u2192Carol lock opens, and now Bob knows the secret too.',
  },
  {
    title: 'Bob claims from Alice',
    hashKnown: true,
    preimageRevealed: true,
    hopAliceBob: 'unlocked',
    hopBobCarol: 'unlocked',
    activeNode: 'bob',
    explanation:
      'Bob uses the same preimage to unlock the Alice\u2192Bob HTLC. He\u2019s made whole: he paid Carol 1,000 and collected 1,000 from Alice.',
  },
  {
    title: 'Payment settled',
    hashKnown: true,
    preimageRevealed: true,
    hopAliceBob: 'unlocked',
    hopBobCarol: 'unlocked',
    activeNode: null,
    explanation:
      'Both hops settled atomically: either everyone gets paid, or (after the timeouts) nobody does. Bob never had to trust Alice or Carol.',
  },
]

function LockIcon({ open }: { open: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2" />
      {open ? (
        <path d="M8 11V8a4 4 0 018-1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M8 11V8a4 4 0 018 0v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  )
}

function NodeCircle({ label, active }: { label: string; active: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-pill border-2 font-display text-small font-semibold transition-all duration-300 ${
          active
            ? 'border-preimage-accent bg-preimage-accent-muted text-preimage-accent shadow-glow'
            : 'border-preimage-border-strong bg-preimage-surface text-preimage-text-secondary'
        }`}
      >
        {label.charAt(0)}
      </div>
      <span className="text-caption font-medium text-preimage-text-secondary">{label}</span>
    </div>
  )
}

function ChannelLock({ state, timeout }: { state: LockState; timeout: number }) {
  return (
    <div className="relative flex flex-1 flex-col items-center px-1">
      <div
        className={`h-0.5 w-full rounded-pill transition-colors duration-500 ${
          state === 'unlocked'
            ? 'bg-preimage-completed'
            : state === 'locked'
              ? 'bg-preimage-accent'
              : 'bg-preimage-border-strong'
        }`}
      />
      {state !== 'none' && (
        <span
          className={`absolute -top-3.5 inline-flex items-center gap-1 rounded-pill border px-2 py-0.5 text-micro font-semibold transition-colors duration-500 ${
            state === 'unlocked'
              ? 'border-preimage-success-muted bg-preimage-success-muted text-preimage-completed'
              : 'border-preimage-border-strong bg-preimage-elevated text-preimage-accent'
          }`}
        >
          <LockIcon open={state === 'unlocked'} />
          1,000 sats
        </span>
      )}
      <span className="mt-1.5 font-mono text-micro text-preimage-muted">timeout: block {timeout}</span>
    </div>
  )
}

export function HtlcFlowWidget() {
  const [step, setStep] = useState(0)
  const current = STEPS[step]

  return (
    <section className="glass-panel-elevated overflow-hidden rounded-card-lg" aria-label="HTLC payment flow simulation">
      <div className="flex items-center gap-3 border-b border-preimage-border px-card py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-preimage-secondary-muted">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-preimage-secondary">
            <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.75" />
            <path d="M8 11V8a4 4 0 018 0v3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <h3 className="font-display text-heading text-preimage-text">HTLC flow: Alice → Bob → Carol</h3>
          <p className="text-caption text-preimage-muted">How one secret unlocks a multi-hop payment</p>
        </div>
      </div>

      <div className="p-card">
        <p className="text-small font-semibold text-preimage-text">{current.title}</p>

        <div className="mt-6 flex items-start justify-between gap-2 pt-2">
          <NodeCircle label="Alice" active={current.activeNode === 'alice'} />
          <div className="mt-7 flex flex-1">
            <ChannelLock state={current.hopAliceBob} timeout={100} />
          </div>
          <NodeCircle label="Bob" active={current.activeNode === 'bob'} />
          <div className="mt-7 flex flex-1">
            <ChannelLock state={current.hopBobCarol} timeout={90} />
          </div>
          <NodeCircle label="Carol" active={current.activeNode === 'carol'} />
        </div>

        <div className="mt-6 rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-micro font-semibold uppercase tracking-widest text-preimage-muted">Payment hash</p>
              <p className={`mt-1 font-mono text-small ${current.hashKnown ? 'text-preimage-secondary' : 'text-preimage-muted'}`}>
                {HASH_SHORT}
              </p>
            </div>
            <span
              className={`rounded-pill px-3 py-1 text-micro font-semibold ${
                current.preimageRevealed
                  ? 'bg-preimage-success-muted text-preimage-completed'
                  : 'bg-preimage-accent-muted text-preimage-accent'
              }`}
            >
              {current.preimageRevealed ? 'Preimage revealed' : 'Preimage secret (only Carol)'}
            </span>
          </div>
          {(current.hopAliceBob !== 'none' || current.hopBobCarol !== 'none') && (
            <p className="mt-2 text-caption text-preimage-text-secondary">
              The <span className="font-semibold text-preimage-secondary">same hash</span> locks both hops. That&apos;s
              what chains them together.
            </p>
          )}
        </div>

        <div role="status" className="mt-4 rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3.5">
          <p className="text-small leading-relaxed text-preimage-text-secondary">{current.explanation}</p>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            aria-label="Previous HTLC step"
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
            aria-label="Next HTLC step"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}
