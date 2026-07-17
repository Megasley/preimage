'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  APP_ROUTES,
  MOBILE_DRAWER_NAV,
  MOBILE_TAB_NAV,
} from '@/lib/navigation/routes'
import { useUnclaimedBadgeCount } from '@/lib/store/use-progress-display'

function isWorkspaceRoute(pathname: string): boolean {
  return (
    (pathname.startsWith('/chapters/') && !pathname.includes('/result')) ||
    pathname === APP_ROUTES.playground
  )
}

export function AppMobileNav() {
  const pathname = usePathname()
  const unclaimedCount = useUnclaimedBadgeCount()
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    setDrawerOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [drawerOpen])

  if (isWorkspaceRoute(pathname)) {
    return null
  }

  const drawerActive = MOBILE_DRAWER_NAV.some((item) => item.match(pathname))

  return (
    <>
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 border-t border-preimage-border bg-preimage-bg/95 backdrop-blur-md lg:hidden"
        aria-label="Mobile"
      >
        <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
          {MOBILE_TAB_NAV.map((item) => {
            const active = item.match(pathname)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-1 flex-col items-center gap-1 py-3 font-mono text-[10px] font-bold uppercase tracking-wider no-underline ${
                  active ? 'text-preimage-accent' : 'text-preimage-muted'
                }`}
              >
                {item.label}
              </Link>
            )
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className={`relative flex flex-1 flex-col items-center gap-1 py-3 font-mono text-[10px] font-bold uppercase tracking-wider ${
              drawerActive || drawerOpen ? 'text-preimage-accent' : 'text-preimage-muted'
            }`}
            aria-expanded={drawerOpen}
            aria-controls="mobile-nav-drawer"
          >
            More
            {unclaimedCount > 0 && (
              <span className="absolute right-[calc(50%-20px)] top-2 flex h-4 w-4 items-center justify-center rounded-full bg-preimage-accent text-[9px] font-bold text-white">
                {unclaimedCount}
              </span>
            )}
          </button>
        </div>
      </nav>

      {drawerOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="presentation">
          <button
            type="button"
            className="absolute inset-0 bg-black/60"
            aria-label="Close menu"
            onClick={() => setDrawerOpen(false)}
          />
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
            className="absolute bottom-0 left-0 right-0 max-h-[80vh] overflow-y-auto rounded-t-2xl border-t border-preimage-border bg-preimage-surface p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-preimage-text">Menu</h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="text-preimage-muted">
                Close
              </button>
            </div>
            <div className="space-y-1">
              {MOBILE_DRAWER_NAV.map((item) => {
                const active = item.match(pathname)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center justify-between rounded-xl px-4 py-3 font-mono text-xs font-bold uppercase no-underline ${
                      active ? 'bg-preimage-accent-muted text-preimage-accent' : 'text-preimage-muted-light'
                    }`}
                  >
                    {item.label}
                    {item.href === APP_ROUTES.rewards && unclaimedCount > 0 && (
                      <span className="rounded-full bg-preimage-accent px-2 py-0.5 text-[10px] text-white">
                        {unclaimedCount}
                      </span>
                    )}
                  </Link>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
