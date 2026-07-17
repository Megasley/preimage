import Link from 'next/link'
import { APP_ROUTES } from '@/lib/navigation/routes'

export default function PrivacyPage() {
  return (
    <article className="prose-preimage mx-auto max-w-2xl animate-fade-in-up pb-section">
      <h1 className="font-display text-title text-preimage-text">Privacy policy</h1>
      <p className="mt-4 text-body text-preimage-muted-light">Last updated: July 2026</p>

      <section className="mt-8 space-y-4 text-body text-preimage-muted-light">
        <h2 className="font-display text-heading text-preimage-text">What we store</h2>
        <p>
          By default, Preimage saves your learning progress locally in your browser (localStorage),
          including completed chapters, XP, badges, streaks, and exercise drafts.
        </p>
        <p>
          If you choose to sign in (email or Nostr), we store your progress on our server tied to
          your account so you can sync across devices. We do not upload exercise source code.
        </p>

        <h2 className="font-display text-heading text-preimage-text">Sign-in methods</h2>
        <p>
          Email sign-in uses a one-time magic link. We store your email to identify your account.
          Nostr sign-in uses your public key (hex) from a NIP-07 browser extension; we do not
          receive your private key.
        </p>

        <h2 className="font-display text-heading text-preimage-text">What we do not collect</h2>
        <p>
          You can use Preimage without signing in. Code you write in exercises runs in a sandboxed
          Web Worker in your browser and is not sent to our servers.
        </p>

        <h2 className="font-display text-heading text-preimage-text">Analytics</h2>
        <p>
          If enabled by the site operator, anonymous usage analytics may be collected via the
          hosting provider. No personally identifiable information is stored with your progress
          data today.
        </p>

        <h2 className="font-display text-heading text-preimage-text">Your choices</h2>
        <p>
          You can export or delete your progress anytime from{' '}
          <Link href={APP_ROUTES.settings} className="text-preimage-accent">
            Settings
          </Link>
          . Clearing site data in your browser removes all saved progress.
        </p>

        <h2 className="font-display text-heading text-preimage-text">Contact</h2>
        <p>
          Questions about this policy can be directed to the Preimage project maintainers through
          your workshop facilitator or project repository.
        </p>
      </section>
    </article>
  )
}
