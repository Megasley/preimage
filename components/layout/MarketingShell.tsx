import Link from 'next/link'
import { APP_ROUTES } from '@/lib/navigation/routes'

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="fixed left-0 top-0 z-50 w-full border-b border-preimage-border bg-preimage-bg/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href={APP_ROUTES.landing} className="font-display text-lg font-bold no-underline">
            <span className="gradient-text">Preimage</span>
          </Link>
          <div className="hidden items-center gap-6 md:flex">
            <Link
              href={APP_ROUTES.docs}
              className="font-mono text-[11px] font-bold uppercase tracking-widest text-preimage-muted-light no-underline hover:text-preimage-accent"
            >
              Docs
            </Link>
            <Link
              href={APP_ROUTES.support}
              className="font-mono text-[11px] font-bold uppercase tracking-widest text-preimage-muted-light no-underline hover:text-preimage-accent"
            >
              Support
            </Link>
          </div>
          <Link href={APP_ROUTES.join} className="btn-primary text-sm no-underline">
            Join free
          </Link>
        </div>
      </nav>
      <main>{children}</main>
    </>
  )
}
