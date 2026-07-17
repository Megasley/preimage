'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useProgressStore } from '@/lib/store/progress'
import { useProgressDisplay } from '@/lib/store/use-progress-display'
import { ALL_CHAPTERS, BADGES, PART_LABELS } from '@/lib/store/gamification-rules'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { getRoleTitle } from '@/lib/gamification/tiers'
import {
  getLevel,
  getLevelProgress,
  getLevelTitle,
  getXpInCurrentLevel,
  XP_PER_LEVEL,
} from '@/lib/gamification/levels'
import { getRecentWeekActivity, WEEKDAY_LABELS } from '@/lib/gamification/activity'
import { useAuthSession } from '@/lib/auth/use-auth-session'
import type { PublicProfile } from '@/lib/db/types'
import {
  BadgeIcon,
  BoltIcon,
  CheckIcon,
  FlameIcon,
  GlobeIcon,
  KeyIcon,
  LinkIcon,
  LockIcon,
  TrophyIcon,
  UserIcon,
} from '@/components/icons/Icons'

type RemoteProfile = PublicProfile

const CURRICULUM_PARTS = [
  { part: 1, label: 'Foundations', Icon: GlobeIcon },
  { part: 2, label: 'Protocol', Icon: LinkIcon },
  { part: 3, label: 'Lightning', Icon: KeyIcon },
  { part: 4, label: 'Building', Icon: BoltIcon },
  { part: 5, label: 'Community', Icon: TrophyIcon },
] as const

function formatJoined(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}

export function ProfileView({ userId }: { userId?: string }) {
  const isOwn = !userId
  const completedChapters = useProgressStore((s) => s.completedChapters)
  const {
    xp,
    level,
    levelTitle,
    streak,
    badges,
    activityDates,
    resumeChapter,
    completedCount,
  } = useProgressDisplay()
  const { authenticated, user: sessionUser, loading: authLoading } = useAuthSession()
  const [remote, setRemote] = useState<RemoteProfile | null>(null)
  const [remoteLoading, setRemoteLoading] = useState(Boolean(userId))
  const [remoteMissing, setRemoteMissing] = useState(false)

  useEffect(() => {
    if (!userId) return
    let cancelled = false
    setRemoteLoading(true)
    loadProfile(userId).then((profile) => {
      if (cancelled) return
      setRemote(profile)
      setRemoteMissing(!profile)
      setRemoteLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [userId])

  if (userId && remoteLoading) {
    return (
      <div className="pb-16 pt-8">
        <div className="h-40 animate-pulse rounded-2xl bg-preimage-elevated/50" />
        <div className="mt-6 grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-preimage-elevated/40" />
          ))}
        </div>
      </div>
    )
  }

  if (userId && remoteMissing) {
    return (
      <div className="mx-auto max-w-lg pb-16 pt-12 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-preimage-elevated text-preimage-muted">
          <LockIcon size={28} />
        </div>
        <h1 className="mt-6 font-display text-2xl font-bold text-preimage-text">Profile unavailable</h1>
        <p className="mt-3 text-body text-preimage-muted-light">
          This learner has not enabled a public profile, or the link is invalid.
        </p>
        <Link href={APP_ROUTES.dashboard} className="btn-primary mt-8 inline-flex no-underline">
          Back to roadmap
        </Link>
      </div>
    )
  }

  const displayName =
    remote?.displayName ??
    sessionUser?.displayName ??
    sessionUser?.githubUsername ??
    (authenticated ? 'Builder' : 'Anonymous Builder')
  const fullName = remote?.fullName ?? sessionUser?.fullName
  const bio =
    remote?.bio ??
    sessionUser?.bio ??
    (isOwn
      ? 'Working through Bitcoin and Lightning fundamentals in Preimage.'
      : null)
  const roleTitle =
    remote?.roleTitle ?? sessionUser?.roleTitle ?? getRoleTitle(level)
  const githubUsername = remote?.githubUsername ?? sessionUser?.githubUsername
  const avatarUrl = remote?.avatarUrl ?? sessionUser?.avatarUrl
  const totalXp = remote?.xp ?? xp
  const doneCount = remote?.completedCount ?? completedCount
  const profileLevel = remote ? getLevel(remote.xp) : level
  const profileLevelTitle = remote ? getLevelTitle(profileLevel) : levelTitle
  const levelProgress = getLevelProgress(totalXp)
  const xpInLevel = getXpInCurrentLevel(totalXp)
  const chapterPercent =
    ALL_CHAPTERS.length > 0 ? Math.round((doneCount / ALL_CHAPTERS.length) * 100) : 0
  const weekActivity = isOwn ? getRecentWeekActivity(activityDates) : null
  const unlockedBadgeIds = new Set(
    isOwn ? badges.map((b) => b.id) : (remote?.badges ?? []).map((b) => b.id)
  )
  const portfolioChapters = isOwn
    ? completedChapters
    : (remote?.completedChapters ?? [])
  const portfolioBadges = isOwn ? badges : (remote?.badges ?? [])
  const joinedLabel = remote?.createdAt ? formatJoined(remote.createdAt) : null

  return (
    <div className="animate-fade-in-up pb-20">
      <section className="magic-border relative overflow-hidden rounded-2xl p-6 md:p-8">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-preimage-accent/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-10 h-48 w-48 rounded-full bg-preimage-secondary/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-preimage-accent text-white shadow-[0_0_32px_rgba(167,139,250,0.35)] md:h-28 md:w-28">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <UserIcon size={44} className="text-white" />
              )}
            </div>

            <div className="min-w-0">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-preimage-muted-light">
                {isOwn ? 'Your profile' : 'Developer profile'}
              </p>
              <div className="mt-1 flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-3xl font-bold tracking-tight text-preimage-text md:text-4xl">
                  {displayName}
                </h1>
                <span className="rounded-full bg-preimage-secondary-muted px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-preimage-secondary">
                  {roleTitle}
                </span>
              </div>
              {fullName && fullName !== displayName && (
                <p className="mt-1 text-sm text-preimage-muted-light">{fullName}</p>
              )}
              {bio && (
                <p className="mt-3 max-w-xl text-body leading-relaxed text-preimage-muted-light">
                  {bio}
                </p>
              )}
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-preimage-muted-light">
                {githubUsername && (
                  <a
                    href={`https://github.com/${githubUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-preimage-accent no-underline hover:text-preimage-accent-hover"
                  >
                    @{githubUsername}
                  </a>
                )}
                <span>
                  Level {profileLevel} · {profileLevelTitle}
                </span>
                {joinedLabel && <span>Joined {joinedLabel}</span>}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-2 md:flex-col md:items-stretch">
            {isOwn && resumeChapter && (
              <Link
                href={APP_ROUTES.chapter(resumeChapter.slug)}
                className="btn-primary no-underline"
              >
                Resume Ch. {resumeChapter.number}
              </Link>
            )}
            {isOwn && (
              <Link
                href={APP_ROUTES.settings}
                className="inline-flex items-center justify-center rounded-xl border border-preimage-border px-5 py-2.5 text-sm font-semibold text-preimage-text no-underline transition hover:border-preimage-accent/50 hover:bg-preimage-accent/10"
              >
                Edit profile
              </Link>
            )}
            {isOwn && (
              <Link
                href={APP_ROUTES.certificate}
                className="inline-flex items-center justify-center rounded-xl border border-preimage-border px-5 py-2.5 text-sm font-semibold text-preimage-muted-light no-underline transition hover:text-preimage-text"
              >
                Certificate
              </Link>
            )}
          </div>
        </div>

        <div className="relative mt-8">
          <div className="mb-2 flex items-center justify-between gap-3">
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
              Level progress
            </span>
            <span className="font-mono text-[11px] text-preimage-muted-light">
              {xpInLevel.toLocaleString()} / {XP_PER_LEVEL.toLocaleString()} XP
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-preimage-elevated">
            <div
              className="shimmer-progress h-full rounded-full transition-all duration-700"
              style={{ width: `${Math.round(levelProgress * 100)}%` }}
            />
          </div>
        </div>
      </section>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[
          { label: 'Total XP', value: totalXp.toLocaleString() },
          { label: 'Chapters', value: `${doneCount}/${ALL_CHAPTERS.length}` },
          { label: 'Curriculum', value: `${chapterPercent}%` },
          ...(isOwn
            ? [
                {
                  label: 'Streak',
                  value: String(streak),
                  icon: <FlameIcon size={14} className="text-preimage-streak" />,
                },
                { label: 'Badges', value: `${badges.length}/${BADGES.length}` },
              ]
            : [
                ...(remote?.rank
                  ? [{ label: 'Rank', value: `#${remote.rank}` }]
                  : [{ label: 'Level', value: String(profileLevel) }]),
                {
                  label: 'Capstones',
                  value: String(remote?.shippedCapstones.length ?? 0),
                },
              ]),
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-preimage-border/80 bg-preimage-surface/50 px-4 py-4 backdrop-blur-sm"
          >
            <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
              {stat.label}
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-bold text-preimage-text">{stat.value}</span>
              {'icon' in stat ? stat.icon : null}
            </div>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-preimage-text md:text-2xl">
              Curriculum mastery
            </h2>
            <p className="mt-1 text-sm text-preimage-muted-light">
              Progress across each module of the developer path
            </p>
          </div>
          {isOwn && (
            <Link
              href={APP_ROUTES.dashboard}
              className="text-sm font-semibold text-preimage-accent no-underline hover:text-preimage-accent-hover"
            >
              Open roadmap →
            </Link>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CURRICULUM_PARTS.map(({ part, label, Icon }) => {
            const partChapters = ALL_CHAPTERS.filter((c) => c.part === part)
            const done = isOwn
              ? partChapters.filter((c) => completedChapters.includes(c.slug)).length
              : partChapters.filter((c) => (remote?.completedChapters ?? []).includes(c.slug)).length
            const pct = Math.round((done / partChapters.length) * 100)
            const complete =
              pct === 100 || (!isOwn && Boolean(remote?.partTrail?.[part - 1]))
            return (
              <div
                key={part}
                className={`rounded-2xl border px-5 py-4 ${
                  complete
                    ? 'border-preimage-completed/30 bg-preimage-completed/5'
                    : 'border-preimage-border/70 bg-preimage-surface/40'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                        complete
                          ? 'bg-preimage-completed/20 text-preimage-completed'
                          : 'bg-preimage-accent/15 text-preimage-accent'
                      }`}
                    >
                      {complete ? <CheckIcon size={18} /> : <Icon size={18} />}
                    </span>
                    <div>
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
                        Part {part} · {label}
                      </p>
                      <p className="mt-0.5 font-display text-sm font-bold text-preimage-text">
                        {PART_LABELS[part].subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-preimage-accent">{pct}%</span>
                </div>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-preimage-elevated">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      complete ? 'bg-preimage-completed' : 'bg-preimage-accent'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="mt-2 font-mono text-[11px] text-preimage-muted-light">
                  {done} of {partChapters.length} chapters
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {isOwn && (
        <section className="mt-10 grid gap-6 lg:grid-cols-5">
          <div className="rounded-2xl border border-preimage-border/70 bg-preimage-surface/40 p-5 lg:col-span-2">
            <div className="flex items-center gap-2">
              <FlameIcon size={18} className="text-preimage-streak" />
              <h2 className="font-display text-lg font-bold text-preimage-text">This week</h2>
            </div>
            <p className="mt-1 text-sm text-preimage-muted-light">
              {streak > 0 ? `${streak}-day active streak` : 'Start a chapter to begin your streak'}
            </p>
            <div className="mt-5 grid grid-cols-7 gap-2">
              {(weekActivity ?? []).map((active, i) => (
                <div key={WEEKDAY_LABELS[i]} className="flex flex-col items-center gap-1.5">
                  <div
                    className={`h-8 w-full rounded-md ${
                      active ? 'bg-preimage-completed/80' : 'bg-preimage-elevated'
                    }`}
                  />
                  <span className="font-mono text-[9px] uppercase text-preimage-muted">
                    {WEEKDAY_LABELS[i][0]}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-preimage-border/70 bg-preimage-surface/40 p-5 lg:col-span-3">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-preimage-text">Badges</h2>
                <p className="mt-1 text-sm text-preimage-muted-light">
                  {badges.length} unlocked · {BADGES.length - badges.length} remaining
                </p>
              </div>
              <Link
                href={APP_ROUTES.achievements}
                className="text-sm font-semibold text-preimage-accent no-underline hover:text-preimage-accent-hover"
              >
                Trophy room →
              </Link>
            </div>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {BADGES.map((badge) => {
                const unlocked = unlockedBadgeIds.has(badge.id)
                return (
                  <li
                    key={badge.id}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 ${
                      unlocked
                        ? 'border-preimage-accent/35 bg-preimage-accent/10'
                        : 'border-preimage-border/60 bg-preimage-elevated/30 opacity-55'
                    }`}
                    title={badge.description}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        unlocked
                          ? 'bg-preimage-accent/20 text-preimage-accent'
                          : 'bg-preimage-elevated text-preimage-muted'
                      }`}
                    >
                      {unlocked ? (
                        <BadgeIcon badgeId={badge.id} size={16} />
                      ) : (
                        <LockIcon size={14} />
                      )}
                    </span>
                    <span className="min-w-0 truncate text-xs font-medium text-preimage-text">
                      {badge.name}
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>
        </section>
      )}

      {portfolioChapters.length > 0 && (
        <section className="mt-10">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-preimage-text md:text-2xl">
                Proof of work
              </h2>
              <p className="mt-1 text-sm text-preimage-muted-light">
                Completed challenges across the Bitcoin and Lightning path
              </p>
            </div>
            {githubUsername && (
              <a
                href={`https://github.com/${githubUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-preimage-accent no-underline hover:text-preimage-accent-hover"
              >
                GitHub profile →
              </a>
            )}
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {ALL_CHAPTERS.filter((c) => portfolioChapters.includes(c.slug)).map((chapter) => (
              <div
                key={chapter.slug}
                className="flex items-center gap-3 rounded-xl border border-preimage-completed/25 bg-preimage-completed/5 px-3 py-2.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-preimage-completed/20 text-preimage-completed">
                  <CheckIcon size={14} />
                </span>
                <span className="min-w-0">
                  <span className="block font-mono text-[10px] uppercase tracking-wider text-preimage-muted">
                    Ch. {chapter.number} · Part {chapter.part}
                  </span>
                  <span className="block truncate text-sm font-medium text-preimage-text">
                    {chapter.title}
                  </span>
                </span>
              </div>
            ))}
          </div>

          {portfolioBadges.length > 0 && (
            <div className="mt-6">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
                Badges earned
              </p>
              <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {portfolioBadges.map((badge) => (
                  <li
                    key={badge.id}
                    className="flex items-center gap-2.5 rounded-xl border border-preimage-accent/35 bg-preimage-accent/10 px-3 py-2.5"
                    title={badge.description}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-preimage-accent/20 text-preimage-accent">
                      <BadgeIcon badgeId={badge.id} size={16} />
                    </span>
                    <span className="min-w-0 truncate text-xs font-medium text-preimage-text">
                      {badge.name}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {remote?.shippedCapstones && remote.shippedCapstones.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-bold text-preimage-text md:text-2xl">
            Shipped capstones
          </h2>
          <p className="mt-1 text-sm text-preimage-muted-light">
            Projects submitted and marked as shipped
          </p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {remote.shippedCapstones.map((cap) => (
              <article
                key={cap.id}
                className="rounded-2xl border border-preimage-border/70 bg-preimage-surface/40 p-6"
              >
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-preimage-accent/15 text-preimage-accent">
                    <TrophyIcon size={18} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-lg font-bold text-preimage-text">
                      {cap.projectName}
                    </h3>
                    {cap.elevatorPitch && (
                      <p className="mt-2 text-sm leading-relaxed text-preimage-muted-light">
                        {cap.elevatorPitch}
                      </p>
                    )}
                    {cap.githubUrl && (
                      <a
                        href={cap.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-4 inline-block text-sm font-semibold text-preimage-accent no-underline hover:text-preimage-accent-hover"
                      >
                        View repository →
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {isOwn && !authLoading && (
        <section className="mt-10 rounded-2xl border border-dashed border-preimage-border bg-preimage-surface/20 px-5 py-5">
          {authenticated && sessionUser?.publicProfileOptIn ? (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-display font-bold text-preimage-text">Public profile is on</p>
                <p className="mt-1 text-sm text-preimage-muted-light">
                  Others can view your progress at your profile link.
                </p>
              </div>
              <Link
                href={APP_ROUTES.profileById(sessionUser.id)}
                className="text-sm font-semibold text-preimage-accent no-underline hover:text-preimage-accent-hover"
              >
                Open public URL →
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-display font-bold text-preimage-text">Share your progress</p>
                <p className="mt-1 text-sm text-preimage-muted-light">
                  {authenticated
                    ? 'Turn on public profile in Settings to share a link with mentors or classmates.'
                    : 'Sign in and enable public profile in Settings to share this page.'}
                </p>
              </div>
              <Link
                href={authenticated ? APP_ROUTES.settings : APP_ROUTES.join}
                className="text-sm font-semibold text-preimage-accent no-underline hover:text-preimage-accent-hover"
              >
                {authenticated ? 'Open Settings →' : 'Sign in →'}
              </Link>
            </div>
          )}
        </section>
      )}
    </div>
  )
}

async function loadProfile(id: string): Promise<RemoteProfile | null> {
  const res = await fetch(`/api/profile/${id}`)
  if (!res.ok) return null
  return res.json() as Promise<RemoteProfile>
}
