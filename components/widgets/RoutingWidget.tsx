'use client'

import { useState } from 'react'

type NodeId = 'you' | 'hubA' | 'hubB' | 'edgeC' | 'merchant'

const NODES: Record<NodeId, { x: number; y: number; label: string }> = {
  you: { x: 55, y: 130, label: 'You' },
  hubA: { x: 195, y: 55, label: 'Hub-A' },
  edgeC: { x: 195, y: 210, label: 'Edge-C' },
  hubB: { x: 340, y: 55, label: 'Hub-B' },
  merchant: { x: 425, y: 150, label: 'Merchant' },
}

type EdgeId = 'you-hubA' | 'you-edgeC' | 'hubA-hubB' | 'hubA-merchant' | 'hubB-merchant' | 'edgeC-merchant'

const EDGES: Record<EdgeId, { from: NodeId; to: NodeId; cap: string; fee: number }> = {
  'you-hubA': { from: 'you', to: 'hubA', cap: '50k', fee: 1 },
  'you-edgeC': { from: 'you', to: 'edgeC', cap: '8k', fee: 0 },
  'hubA-hubB': { from: 'hubA', to: 'hubB', cap: '100k', fee: 2 },
  'hubA-merchant': { from: 'hubA', to: 'merchant', cap: '4k', fee: 1 },
  'hubB-merchant': { from: 'hubB', to: 'merchant', cap: '60k', fee: 3 },
  'edgeC-merchant': { from: 'edgeC', to: 'merchant', cap: '8k', fee: 5 },
}

type EdgeState = 'idle' | 'active' | 'failed' | 'succeeded'

type RoutingStep = {
  title: string
  edges: Partial<Record<EdgeId, EdgeState>>
  tone: 'normal' | 'danger' | 'success'
  explanation: string
}

const STEPS: RoutingStep[] = [
  {
    title: 'Goal: send 10,000 sats to Merchant',
    edges: {},
    tone: 'normal',
    explanation:
      'Your node sees the network graph with each channel\u2019s capacity and fee, but not how balances are split inside channels. It must guess a route and try it.',
  },
  {
    title: 'Try the cheapest route',
    edges: { 'you-hubA': 'active', 'hubA-merchant': 'active' },
    tone: 'normal',
    explanation:
      'You \u2192 Hub-A \u2192 Merchant costs only 2 sats in fees, the cheapest option on paper. Your node builds the onion and sends the payment.',
  },
  {
    title: 'Payment fails at Hub-A',
    edges: { 'you-hubA': 'active', 'hubA-merchant': 'failed' },
    tone: 'danger',
    explanation:
      'The Hub-A \u2192 Merchant channel only has 4k capacity, so it can\u2019t carry 10k. Hub-A returns an error and the HTLCs unwind. No funds are lost.',
  },
  {
    title: 'Retry via Hub-B',
    edges: { 'you-hubA': 'active', 'hubA-hubB': 'active', 'hubB-merchant': 'active' },
    tone: 'normal',
    explanation:
      'Your node picks the next-best route: You \u2192 Hub-A \u2192 Hub-B \u2192 Merchant. Every channel on this path has enough capacity for 10k.',
  },
  {
    title: 'Hop 1 forwards',
    edges: { 'you-hubA': 'succeeded', 'hubA-hubB': 'active', 'hubB-merchant': 'active' },
    tone: 'normal',
    explanation:
      'You lock an HTLC to Hub-A (fee: 1 sat). Hub-A peels its onion layer and forwards to the next hop.',
  },
  {
    title: 'Hop 2 forwards',
    edges: { 'you-hubA': 'succeeded', 'hubA-hubB': 'succeeded', 'hubB-merchant': 'active' },
    tone: 'normal',
    explanation:
      'Hub-A locks an HTLC to Hub-B (fee: 2 sats). Hub-B forwards the final hop to the Merchant.',
  },
  {
    title: 'Payment succeeds',
    edges: { 'you-hubA': 'succeeded', 'hubA-hubB': 'succeeded', 'hubB-merchant': 'succeeded' },
    tone: 'success',
    explanation:
      'The Merchant reveals the preimage and every hop settles back. Total fees paid: 1 + 2 + 3 = 6 sats. More than the failed route, but this one actually worked.',
  },
]

const NODE_RADIUS = 17

function edgeStroke(state: EdgeState) {
  switch (state) {
    case 'active':
      return 'stroke-preimage-accent'
    case 'failed':
      return 'stroke-preimage-error animate-pulse-soft'
    case 'succeeded':
      return 'stroke-preimage-completed'
    default:
      return 'stroke-preimage-border-strong'
  }
}

export function RoutingWidget() {
  const [step, setStep] = useState(0)
  const current = STEPS[step]

  return (
    <section className="glass-panel-elevated overflow-hidden rounded-card-lg" aria-label="Lightning routing simulation">
      <div className="flex items-center gap-3 border-b border-preimage-border px-card py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-preimage-accent-muted">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-preimage-accent">
            <circle cx="5" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.75" />
            <circle cx="19" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.75" />
            <circle cx="19" cy="19" r="2.5" stroke="currentColor" strokeWidth="1.75" />
            <path d="M7.2 10.8L16.8 6.2M7.2 13.2l9.6 4.6" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
        </div>
        <div>
          <h3 className="font-display text-heading text-preimage-text">Finding a route</h3>
          <p className="text-caption text-preimage-muted">Cheapest isn&apos;t always possible. Capacity matters.</p>
        </div>
      </div>

      <div className="p-card">
        <p className="text-small font-semibold text-preimage-text">{current.title}</p>

        <div className="mt-4 rounded-xl border border-preimage-border bg-preimage-surface p-2">
          <svg viewBox="0 0 480 260" role="img" aria-label="Network graph of five Lightning nodes with channel capacities and fees" className="w-full">
            {(Object.entries(EDGES) as [EdgeId, (typeof EDGES)[EdgeId]][]).map(([id, edge]) => {
              const from = NODES[edge.from]
              const to = NODES[edge.to]
              const state: EdgeState = current.edges[id] ?? 'idle'
              const midX = (from.x + to.x) / 2
              const midY = (from.y + to.y) / 2
              return (
                <g key={id}>
                  <line
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    strokeWidth={state === 'idle' ? 1.5 : 3}
                    className={`transition-all duration-500 ${edgeStroke(state)}`}
                  />
                  <text
                    x={midX}
                    y={midY - 6}
                    textAnchor="middle"
                    className={`font-mono text-[9px] transition-colors duration-500 ${
                      state === 'failed'
                        ? 'fill-preimage-error'
                        : state === 'succeeded'
                          ? 'fill-preimage-completed'
                          : state === 'active'
                            ? 'fill-preimage-accent'
                            : 'fill-preimage-muted'
                    }`}
                  >
                    {edge.cap} / fee {edge.fee}
                  </text>
                </g>
              )
            })}
            {(Object.entries(NODES) as [NodeId, (typeof NODES)[NodeId]][]).map(([id, node]) => (
              <g key={id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={NODE_RADIUS}
                  className={`stroke-2 ${
                    id === 'you'
                      ? 'fill-preimage-accent-muted stroke-preimage-accent'
                      : id === 'merchant'
                        ? 'fill-preimage-secondary-muted stroke-preimage-secondary'
                        : 'fill-preimage-elevated stroke-preimage-border-strong'
                  }`}
                />
                <text
                  x={node.x}
                  y={node.y + NODE_RADIUS + 13}
                  textAnchor="middle"
                  className="fill-preimage-text-secondary text-[10px] font-semibold"
                >
                  {node.label}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div
          role="status"
          className={`mt-4 rounded-xl border px-4 py-3.5 ${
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
            aria-label="Previous routing step"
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
            aria-label="Next routing step"
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}
