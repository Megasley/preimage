'use client'

import Link from 'next/link'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { SITE_TAGLINE } from '@/lib/seo/metadata'

export function AppFooter() {
  return (
    <footer className="mt-16 border-t border-preimage-border py-8 text-center">
      <p className="text-caption text-preimage-muted">
        Preimage · {SITE_TAGLINE}
      </p>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-caption">
        <Link href={APP_ROUTES.privacy} className="text-preimage-muted-light no-underline hover:text-preimage-accent">
          Privacy
        </Link>
        <Link href={APP_ROUTES.terms} className="text-preimage-muted-light no-underline hover:text-preimage-accent">
          Terms
        </Link>
        <Link href={APP_ROUTES.settings} className="text-preimage-muted-light no-underline hover:text-preimage-accent">
          Settings
        </Link>
      </div>
    </footer>
  )
}
