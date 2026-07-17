'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useProgressStore } from '@/lib/store/progress'
import { useUnclaimedBadgeCount } from '@/lib/store/use-progress-display'
import { SIDEBAR_NAV, APP_ROUTES } from '@/lib/navigation/routes'
import { useCapstoneUnlocked } from '@/lib/workshop/use-capstone-unlocked'
import { useProgressDisplay } from '@/lib/store/use-progress-display'
import { useAuthSession } from '@/lib/auth/use-auth-session'
import { SidebarNavIcon, UserIcon } from '@/components/icons/Icons'

export function AppSidebar() {
  const pathname = usePathname()
  const unclaimedCount = useUnclaimedBadgeCount()
  const { level, xp } = useProgressDisplay()
  const { user } = useAuthSession()
  const completedCount = useProgressStore((s) => s.completedChapters.length)
  const capstoneReady = useCapstoneUnlocked()

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-72 flex-col border-r border-preimage-border bg-preimage-bg-subtle/95 pt-24 backdrop-blur-xl lg:flex">
      <div className="mb-8 px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-gradient-accent text-xl text-white">
            {user?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <UserIcon size={24} className="text-white" />
            )}
          </div>
          <div>
            <p className="font-bold text-preimage-text">
              {user?.githubUsername ? `@${user.githubUsername}` : user?.displayName ?? 'Builder'}
            </p>
            <p className="font-mono text-[10px] uppercase tracking-widest text-preimage-muted">
              Lvl {level} · {xp.toLocaleString()} XP
            </p>
          </div>
        </div>
        <div className="mt-3 h-2 overflow-hidden rounded-full bg-preimage-elevated">
          <div
            className="h-full rounded-full bg-gradient-accent transition-all"
            style={{ width: `${Math.min(100, (completedCount / 29) * 100)}%` }}
          />
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3" aria-label="Sidebar">
        {SIDEBAR_NAV.map((item) => {
          const active = item.match(pathname)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 font-mono text-xs font-bold uppercase tracking-widest no-underline transition-all ${
                active
                  ? 'bg-preimage-accent-muted text-preimage-accent'
                  : 'text-preimage-muted-light hover:bg-preimage-surface hover:text-preimage-text'
              }`}
            >
              <SidebarNavIcon label={item.label} size={18} className="shrink-0" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto space-y-3 px-4 pb-8">
        <Link
          href={APP_ROUTES.capstone}
          className={`block w-full rounded-xl py-3.5 text-center font-bold no-underline transition-all ${
            capstoneReady
              ? 'btn-primary'
              : 'cursor-not-allowed bg-preimage-elevated text-preimage-muted opacity-60'
          }`}
        >
          Go to Capstone
        </Link>
        <Link
          href={APP_ROUTES.rewards}
          className="relative block w-full rounded-xl bg-preimage-accent py-3 text-center font-mono text-xs font-bold uppercase tracking-widest text-white no-underline hover:bg-preimage-accent-hover"
        >
          Claim rewards
          {unclaimedCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-preimage-tertiary text-[10px] font-bold text-white">
              {unclaimedCount}
            </span>
          )}
        </Link>
        <Link
          href={APP_ROUTES.support}
          className="flex items-center gap-2 px-3 py-2 text-sm text-preimage-muted-light no-underline hover:text-preimage-accent"
        >
          Help
        </Link>
      </div>
    </aside>
  )
}
