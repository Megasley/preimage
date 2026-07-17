'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useProgressStore } from '@/lib/store/progress'
import { useProgressDisplay } from '@/lib/store/use-progress-display'
import { APP_ROUTES, MAIN_NAV } from '@/lib/navigation/routes'
import { useAuthSession } from '@/lib/auth/use-auth-session'
import { CheckIcon, FlameIcon, TrophyIcon } from '@/components/icons/Icons'

function SignedInBadge() {
  return (
    <span className="flex h-full w-full items-center justify-center rounded-full bg-preimage-accent-muted text-preimage-accent">
      <CheckIcon size={14} />
    </span>
  )
}

function ProfileMenu({
  avatarUrl,
  label,
}: {
  avatarUrl?: string | null
  label: string
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const onPointer = (e: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointer)
    document.addEventListener('touchstart', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onPointer)
      document.removeEventListener('touchstart', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 w-9 overflow-hidden rounded-full border border-preimage-border bg-preimage-surface transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-preimage-accent"
        aria-label="Account menu"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={avatarUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <SignedInBadge />
        )}
      </button>
      {open && (
        <div
          role="menu"
          aria-label={label}
          className="absolute right-0 top-full z-50 mt-2 w-48 overflow-hidden rounded-xl border border-preimage-border bg-preimage-surface shadow-card"
        >
          <Link
            role="menuitem"
            href={APP_ROUTES.profile}
            className="block px-4 py-2.5 text-sm font-medium text-preimage-text no-underline transition-colors hover:bg-preimage-surface-hover"
            onClick={() => setOpen(false)}
          >
            Profile
          </Link>
          <Link
            role="menuitem"
            href={APP_ROUTES.settings}
            className="block px-4 py-2.5 text-sm font-medium text-preimage-text no-underline transition-colors hover:bg-preimage-surface-hover"
            onClick={() => setOpen(false)}
          >
            Settings
          </Link>
        </div>
      )}
    </div>
  )
}

export function AppHeader() {
  const pathname = usePathname()
  const { xp, streak, level } = useProgressDisplay()
  const recordActivity = useProgressStore((s) => s.recordActivity)
  const { authenticated, user, loading: authLoading } = useAuthSession()

  useEffect(() => {
    recordActivity()
  }, [recordActivity])

  const isChapterWorkspace =
    pathname.startsWith('/chapters/') && !pathname.includes('/result')

  if (isChapterWorkspace) {
    return (
      <header className="fixed left-0 top-0 z-50 w-full border-b border-preimage-border bg-preimage-bg/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between px-6 py-3">
          <Link href={APP_ROUTES.dashboard} className="font-display font-bold text-preimage-accent no-underline">
            Preimage
          </Link>
          <span className="label-caps text-preimage-muted">
            Level {level} · {xp.toLocaleString()} XP
          </span>
        </div>
      </header>
    )
  }

  const accountLabel = user?.githubUsername
    ? `@${user.githubUsername}`
    : user?.displayName ?? 'Account'

  return (
    <header className="fixed left-0 top-0 z-50 w-full border-b border-preimage-border bg-preimage-bg/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-6 py-3">
        <div className="flex min-w-0 items-center gap-6">
          <Link href={APP_ROUTES.dashboard} className="shrink-0 font-display text-lg font-bold no-underline">
            <span className="gradient-text">Preimage</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
            {MAIN_NAV.map((item) => {
              const active = item.match(pathname)
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 font-mono text-[11px] font-bold uppercase tracking-widest no-underline transition-colors ${
                    active
                      ? 'bg-preimage-accent-muted text-preimage-accent'
                      : 'text-preimage-muted-light hover:text-preimage-text'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-2 md:gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-preimage-border bg-preimage-surface/80 px-3 py-1 sm:flex">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wide text-preimage-muted-light">
              L{level} · {xp.toLocaleString()} XP
            </span>
          </div>
          <div className="hidden items-center gap-1 rounded-full bg-preimage-streak-muted px-3 py-1 sm:flex">
            <FlameIcon size={14} className="text-preimage-streak" />
            <span className="font-mono text-[10px] font-bold uppercase text-preimage-streak">{streak}d</span>
          </div>
          <Link
            href={APP_ROUTES.achievements}
            className="hidden h-9 w-9 items-center justify-center rounded-full bg-preimage-accent-muted text-preimage-accent no-underline sm:flex"
            aria-label="Achievements"
          >
            <TrophyIcon />
          </Link>
          {!authLoading && authenticated && user ? (
            <ProfileMenu avatarUrl={user.avatarUrl} label={accountLabel} />
          ) : (
            !authLoading && (
              <Link
                href="/api/auth/github"
                className="text-sm font-bold text-preimage-accent no-underline hover:text-preimage-accent-hover"
              >
                Connect GitHub
              </Link>
            )
          )}
        </div>
      </div>
    </header>
  )
}
