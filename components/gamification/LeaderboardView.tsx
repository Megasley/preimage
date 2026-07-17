'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useProgressDisplay } from '@/lib/store/use-progress-display'
import {
  buildSampleLeaderboard,
  getLeaderboardRank,
} from '@/lib/gamification/leaderboard'
import { fetchLeaderboard, type LeaderboardEntry } from '@/lib/auth/client'
import { getLevel, getLevelTitle } from '@/lib/gamification/levels'
import { getRoleTitle } from '@/lib/gamification/tiers'
import { APP_ROUTES } from '@/lib/navigation/routes'

export function LeaderboardView() {
  const { xp, completedChapters, badges, resumeChapter } = useProgressDisplay()
  const [liveEntries, setLiveEntries] = useState<LeaderboardEntry[] | null>(null)
  const [liveMode, setLiveMode] = useState(false)
  const [filter, setFilter] = useState<'all' | 'month'>('all')
  const [youOptedIn, setYouOptedIn] = useState<boolean | null>(null)

  useEffect(() => {
    void (async () => {
      try {
        const data = await fetchLeaderboard()
        if (!data) return
        setLiveMode(data.live)
        setYouOptedIn(data.you?.optedIn ?? false)
        if (data.live) {
          const sessionId = data.you?.id
          setLiveEntries(
            data.entries.map((entry) => ({
              ...entry,
              isYou: entry.id === sessionId,
            }))
          )
        }
      } catch {
        // fall back to sample board
      }
    })()
  }, [])

  const entries = useMemo(() => {
    let list = liveMode && liveEntries ? liveEntries : buildSampleLeaderboard(xp)
    if (filter === 'month') {
      const monthPrefix = new Date().toISOString().slice(0, 7)
      list = list.filter((entry) => {
        const dates = (entry as LeaderboardEntry & { activityDates?: string[] }).activityDates
        return dates?.some((d) => d.startsWith(monthPrefix)) ?? entry.isYou
      })
    }
    return list
  }, [liveMode, liveEntries, xp, filter])

  const rank = getLeaderboardRank(entries)
  const level = getLevel(xp)
  const levelTitle = getLevelTitle(level)

  return (
    <div className="animate-fade-in-up pb-section">
      <div className="mb-8">
        <p className="label-caps text-preimage-accent">Community rankings</p>
        <h1 className="mt-2 font-display text-title">
          <span className="gradient-text">Hall of Nodes</span>
        </h1>
        <p className="mt-2 max-w-xl text-body text-preimage-muted-light">
          {liveMode
            ? 'Live rankings from learners who opted in on Settings. Your XP is real; sign in and opt in to appear here.'
            : 'Sample profiles shown until learners opt in. Your XP is real. Enable leaderboard visibility in Settings after signing in.'}
        </p>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="glass-panel rounded-card p-6">
          <p className="label-caps text-preimage-muted">Your rank</p>
          <p className="mt-2 font-display text-display text-preimage-accent">
            {liveMode && youOptedIn === false ? '-' : `#${rank}`}
          </p>
          <p className="text-small text-preimage-muted-light">
            {liveMode && youOptedIn === false ? 'Opt in via Settings to rank' : liveMode ? 'Among opted-in learners' : 'Among sample + you'}
          </p>
        </div>
        <div className="glass-panel rounded-card p-6">
          <p className="label-caps text-preimage-muted">Total XP</p>
          <p className="mt-2 font-display text-display text-preimage-accent">{xp.toLocaleString()}</p>
          <p className="text-small text-preimage-muted-light">
            Level {level} · {levelTitle}
          </p>
        </div>
        <div className="glass-panel rounded-card p-6">
          <p className="label-caps text-preimage-muted">Progress</p>
          <p className="mt-2 font-display text-display text-preimage-accent">
            {completedChapters.length} chapters
          </p>
          <p className="text-small text-preimage-muted-light">{badges.length} badges earned</p>
        </div>
      </div>

      <div className="mb-6 flex gap-2 rounded-full bg-preimage-elevated p-1">
        {(['all', 'month'] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-full px-5 py-2 text-sm font-bold transition ${
              filter === key ? 'bg-preimage-surface text-preimage-accent shadow-sm' : 'text-preimage-muted-light'
            }`}
          >
            {key === 'all' ? 'All time' : 'This month'}
          </button>
        ))}
      </div>

      {entries.length >= 3 && (
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
          {[1, 0, 2].map((idx) => {
            const entry = entries[idx]
            if (!entry) return null
            return (
              <div
                key={entry.id}
                className={`glass-panel rounded-2xl p-6 text-center ${idx === 0 ? 'md:order-2 md:-translate-y-2' : idx === 1 ? 'md:order-1' : 'md:order-3'}`}
              >
                <p className="font-display text-3xl font-bold text-preimage-accent">#{idx + 1}</p>
                <p className="mt-2 font-bold text-preimage-text">{entry.name}</p>
                <p className="text-sm font-bold text-preimage-accent">{entry.xp.toLocaleString()} XP</p>
              </div>
            )
          })}
        </div>
      )}

      <div className="glass-panel overflow-hidden rounded-card-lg">
        <div className="border-b border-preimage-border px-6 py-4">
          <h2 className="font-display text-heading text-preimage-text">
            {liveMode ? 'Opted-in learners' : 'Sample learners'}
          </h2>
        </div>
        <ol className="divide-y divide-preimage-border">
          {entries.map((entry, index) => (
            <li
              key={entry.id}
              className={`flex items-center justify-between px-6 py-4 ${
                entry.isYou ? 'bg-preimage-accent-muted/40' : ''
              }`}
              data-testid={entry.isYou ? 'leaderboard-you' : undefined}
            >
              <div className="flex items-center gap-4">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full font-mono text-small font-bold ${
                    index === 0
                      ? 'bg-preimage-streak text-preimage-bg'
                      : 'bg-preimage-elevated text-preimage-muted'
                  }`}
                >
                  {index + 1}
                </span>
                <div>
                  <p className="font-display text-small text-preimage-text">
                    {entry.name}
                    {entry.isYou && (
                      <span className="ml-2 label-caps text-preimage-accent">You</span>
                    )}
                  </p>
                  <p className="text-caption text-preimage-muted">{entry.xp.toLocaleString()} XP</p>
                  {entry.partTrail && (
                    <div className="mt-1 flex gap-1" aria-label="Module progress">
                      {entry.partTrail.map((done, dotIndex) => (
                        <span
                          key={dotIndex}
                          className={`h-2 w-2 rounded-full ${done ? 'bg-preimage-accent' : 'bg-preimage-border'}`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                {(entry.roleTitle || entry.xp !== undefined) && (
                  <span className="hidden text-caption text-preimage-muted sm:inline">
                    {entry.roleTitle ?? getRoleTitle(getLevel(entry.xp))}
                  </span>
                )}
                {index === 0 && (
                  <span className="label-caps text-preimage-streak">Champion</span>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      {!liveMode && (
        <p className="mt-4 text-center text-caption text-preimage-muted">
          <Link href={APP_ROUTES.settings} className="text-preimage-accent no-underline hover:underline">
            Sign in & opt in
          </Link>{' '}
          to appear on the live board.
        </p>
      )}

      {resumeChapter && (
        <div className="mt-8 text-center">
          <Link
            href={APP_ROUTES.chapter(resumeChapter.slug)}
            className="btn-primary inline-flex no-underline"
          >
            Resume journey: Chapter {resumeChapter.number}
          </Link>
        </div>
      )}
    </div>
  )
}
