import Link from 'next/link'
import { APP_ROUTES } from '@/lib/navigation/routes'

export function MarketingShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <nav className="fixed left-0 top-0 z-50 w-full border-b border-preimage-border/50 bg-preimage-bg/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href={APP_ROUTES.landing} className="font-display text-base font-bold tracking-tight text-preimage-text no-underline">
            Preimage
          </Link>
          <div className="flex items-center gap-4 md:gap-8">
            <Link
              href={APP_ROUTES.dashboard}
              className="hidden font-mono text-[11px] font-bold uppercase tracking-widest text-preimage-muted-light no-underline hover:text-preimage-text sm:inline"
            >
              Roadmap
            </Link>
            <Link
              href={APP_ROUTES.docs}
              className="hidden font-mono text-[11px] font-bold uppercase tracking-widest text-preimage-muted-light no-underline hover:text-preimage-text md:inline"
            >
              Docs
            </Link>
            <Link href={APP_ROUTES.chapter('money-and-bitcoin')} className="btn-primary py-2 text-sm no-underline">
              Start free
            </Link>
          </div>
        </div>
      </nav>
      <main>{children}</main>
      <footer className="border-t border-preimage-border/60 py-10">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-sm font-semibold text-preimage-muted-light">Preimage</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 font-mono text-[11px] font-bold uppercase tracking-widest text-preimage-muted">
            <Link href={APP_ROUTES.docs} className="no-underline hover:text-preimage-text">
              Docs
            </Link>
            <Link href={APP_ROUTES.support} className="no-underline hover:text-preimage-text">
              Support
            </Link>
            <Link href={APP_ROUTES.privacy} className="no-underline hover:text-preimage-text">
              Privacy
            </Link>
            <Link href={APP_ROUTES.terms} className="no-underline hover:text-preimage-text">
              Terms
            </Link>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-widest text-preimage-muted">MIT License</p>
        </div>
      </footer>
    </>
  )
}
