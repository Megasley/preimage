'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useProgressStore } from '@/lib/store/progress'
import { useProgressDisplay } from '@/lib/store/use-progress-display'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { BadgeIcon } from '@/components/icons/Icons'

export function RewardsView() {
  const { resumeChapter, hydrated } = useProgressDisplay()
  const getUnclaimedBadges = useProgressStore((s) => s.getUnclaimedBadges)
  const claimRewards = useProgressStore((s) => s.claimRewards)

  const [claimed, setClaimed] = useState(false)
  const unclaimed = hydrated ? getUnclaimedBadges() : []

  function handleClaim() {
    claimRewards()
    setClaimed(true)
  }

  return (
    <div className="animate-fade-in-up pb-section">
      <div className="mb-8">
        <p className="label-caps text-preimage-accent">Rewards</p>
        <h1 className="mt-2 font-display text-title">
          <span className="gradient-text">Claim your badges</span>
        </h1>
      </div>

      {unclaimed.length > 0 && !claimed ? (
        <div className="glass-panel-elevated rounded-card-lg p-card-lg">
          <p className="mb-6 text-body text-preimage-muted-light">
            You have {unclaimed.length} unclaimed badge{unclaimed.length === 1 ? '' : 's'} waiting
            for you.
          </p>
          <ul className="mb-8 space-y-4">
            {unclaimed.map((badge) => (
              <li
                key={badge.id}
                className="flex items-center gap-4 rounded-xl border border-preimage-border bg-preimage-surface/40 p-4"
                data-testid={`unclaimed-badge-${badge.id}`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-preimage-accent-muted text-preimage-accent">
                  <BadgeIcon badgeId={badge.id} size={22} />
                </div>
                <div>
                  <p className="font-display text-small text-preimage-text">{badge.name}</p>
                  <p className="text-caption text-preimage-muted-light">{badge.description}</p>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={handleClaim}
            className="btn-primary w-full rounded-xl py-3 font-mono text-micro uppercase tracking-widest md:w-auto md:px-12"
            data-testid="claim-rewards-button"
          >
            Claim all rewards
          </button>
        </div>
      ) : (
        <div className="glass-panel rounded-card-lg p-card-lg text-center">
          <p className="text-body text-preimage-muted-light">
            {claimed
              ? 'All rewards claimed! Keep learning to unlock more badges.'
              : 'No rewards to claim yet. Complete chapters to earn badges.'}
          </p>
          <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            {resumeChapter && (
              <Link
                href={APP_ROUTES.chapter(resumeChapter.slug)}
                className="btn-primary inline-flex no-underline"
              >
                Resume journey
              </Link>
            )}
            <Link
              href={APP_ROUTES.achievements}
              className="inline-flex rounded-xl border border-preimage-border px-6 py-3 label-caps text-preimage-accent no-underline hover:bg-preimage-accent-muted"
            >
              View achievements
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
