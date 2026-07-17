'use client'

import Link from 'next/link'
import { BADGES, ALL_CHAPTERS } from '@/lib/store/gamification-rules'
import { useProgressDisplay } from '@/lib/store/use-progress-display'
import { getLevel, getLevelTitle } from '@/lib/gamification/levels'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { BadgeIcon } from '@/components/icons/Icons'

function shareCertificate(percent: number, xp: number, level: number) {
  const text = `I'm ${percent}% through the Preimage Bitcoin & Lightning developer journey. Level ${level} with ${xp.toLocaleString()} XP!`
  const url = typeof window !== 'undefined' ? window.location.href : ''

  if (typeof navigator !== 'undefined' && navigator.share) {
    void navigator.share({ title: 'Preimage Progress', text, url })
    return
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    void navigator.clipboard.writeText(`${text}\n${url}`)
  }
}

function BadgeChip({ id, name, unlocked }: { id: string; name: string; unlocked: boolean }) {
  return (
    <div
      className={`flex flex-col items-center gap-2 rounded-lg p-2 transition-all ${
        unlocked ? 'hover:scale-105 hover:shadow-glow' : 'opacity-40'
      }`}
    >
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-full border ${
          unlocked
            ? 'border-preimage-accent bg-preimage-accent-muted text-preimage-accent'
            : 'border-preimage-border bg-preimage-elevated text-preimage-muted'
        }`}
      >
        <BadgeIcon badgeId={id} size={22} />
      </div>
      <span className="max-w-[4.5rem] text-center font-mono text-[8px] font-bold uppercase leading-tight text-preimage-muted">
        {name}
      </span>
    </div>
  )
}

export function CertificateView() {
  const { completedChapters, xp, badges } = useProgressDisplay()

  const total = ALL_CHAPTERS.length
  const completed = completedChapters.length
  const percent = Math.round((completed / total) * 100)
  const allComplete = completed === total
  const level = getLevel(xp)
  const levelTitle = getLevelTitle(level)
  const unlockedIds = new Set(badges.map((b) => b.id))

  const verificationHash = Array.from(
    new TextEncoder().encode(`${completed}-${xp}-${badges.length}`)
  )
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .padEnd(64, '0')
    .slice(0, 64)

  return (
    <div className="animate-fade-in-up pb-section">
      <div className="certificate-border-animate mx-auto w-full max-w-4xl shadow-soft transition-transform duration-500 hover:scale-[1.01]">
        <div className="certificate-glass relative flex flex-col items-center p-8 text-center sm:p-12">
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none font-display text-[200px] font-bold text-preimage-accent opacity-[0.03]"
            aria-hidden="true"
          >
            P
          </div>

          <div className="relative mb-8">
            <span className="font-display text-title font-bold tracking-tight text-preimage-accent">
              Preimage
            </span>
            <div className="absolute -bottom-2 left-0 h-px w-full bg-gradient-to-r from-transparent via-preimage-accent/50 to-transparent" />
          </div>

          <p className="label-caps tracking-[0.2em] text-preimage-muted">
            {allComplete ? 'Certificate of completion' : 'Progress card'}
          </p>

          <div className="my-8 py-4">
            <h1 className="shimmer-text font-display text-display px-4">
              {allComplete ? 'Preimage Graduate' : 'Journey in progress'}
            </h1>
            <div className="mx-auto mt-4 h-1 w-48 rounded-pill bg-gradient-accent opacity-50" />
          </div>

          <p className="max-w-2xl text-body leading-relaxed text-preimage-muted-light">
            {allComplete ? (
              <>
                has completed the{' '}
                <span className="font-semibold text-preimage-accent">
                  Bitcoin & Lightning Developer Journey
                </span>{' '}
                with {total} chapters mastered, {xp.toLocaleString()} XP earned, and hands-on protocol
                exercises completed across the full developer path.
              </>
            ) : (
              <>
                {completed} of {total} chapters complete. Level {level} {levelTitle} with{' '}
                {badges.length} badges earned so far.
              </>
            )}
          </p>

          <div className="my-8 grid grid-cols-4 gap-4 md:grid-cols-7">
            {BADGES.map((badge) => (
              <BadgeChip key={badge.id} id={badge.id} name={badge.name} unlocked={unlockedIds.has(badge.id)} />
            ))}
          </div>

          <div className="mx-auto mt-4 w-full max-w-xs">
            <div className="progress-track h-2.5">
              <div className="progress-fill" style={{ transform: `scaleX(${percent / 100})` }} />
            </div>
            <p className="mt-2 font-mono text-caption tabular-nums text-preimage-muted">
              {percent}% complete
            </p>
          </div>

          <div className="mt-8 flex w-full flex-col items-end justify-between gap-6 border-t border-preimage-border pt-8 md:flex-row">
            <div className="text-left">
              <p className="label-caps mb-1 text-preimage-muted opacity-70">Date of issuance</p>
              <p className="font-semibold text-preimage-accent">
                {new Date().toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            <div className="max-w-[220px] text-right">
              <p className="label-caps mb-1 text-preimage-muted opacity-70">Local reference ID</p>
              <p className="break-all font-mono text-[10px] font-medium leading-tight text-preimage-secondary">
                {verificationHash}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-8">
            <div>
              <p className="font-mono text-heading font-bold tabular-nums text-preimage-text">{xp}</p>
              <p className="label-caps text-preimage-muted">XP</p>
            </div>
            <div>
              <p className="font-mono text-heading font-bold tabular-nums text-preimage-accent">
                {level} · {levelTitle}
              </p>
              <p className="label-caps text-preimage-muted">Level</p>
            </div>
            <div>
              <p className="font-mono text-heading font-bold tabular-nums text-preimage-secondary">
                {badges.length}
              </p>
              <p className="label-caps text-preimage-muted">Badges</p>
            </div>
          </div>

          <p className="mt-8 font-mono text-[8px] uppercase tracking-widest text-preimage-muted opacity-40">
            Personal progress summary, not an independently verified credential
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href={APP_ROUTES.dashboard} className="btn-secondary text-center no-underline">
          Back to dashboard
        </Link>
        <button
          type="button"
          onClick={() => shareCertificate(percent, xp, level)}
          className="btn-secondary"
        >
          Share progress
        </button>
        {allComplete && (
          <button type="button" onClick={() => window.print()} className="btn-primary">
            Print / save as PDF
          </button>
        )}
      </div>
    </div>
  )
}
