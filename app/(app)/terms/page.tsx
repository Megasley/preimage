import Link from 'next/link'
import { APP_ROUTES } from '@/lib/navigation/routes'

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-2xl animate-fade-in-up pb-section">
      <h1 className="font-display text-title text-preimage-text">Terms of use</h1>
      <p className="mt-4 text-body text-preimage-muted-light">Last updated: July 2026</p>

      <section className="mt-8 space-y-4 text-body text-preimage-muted-light">
        <h2 className="font-display text-heading text-preimage-text">Educational purpose</h2>
        <p>
          Preimage is a developer learning tool for Bitcoin and Lightning, with interactive exercises for
          protocol fundamentals, node operations, and building Lightning applications. It is not financial advice, investment guidance, or a
          substitute for professional security review of production systems.
        </p>

        <h2 className="font-display text-heading text-preimage-text">Sandbox code only</h2>
        <p>
          Exercise and playground code runs in a browser sandbox with toy APIs. Do not use
          example code directly in production wallets, nodes, or applications without proper
          review and hardening.
        </p>

        <h2 className="font-display text-heading text-preimage-text">Accounts & cloud save</h2>
        <p>
          Optional sign-in (email magic link or Nostr) syncs progress across devices. Accounts are
          not required to use the curriculum. You may delete local data from Settings; contact the
          operator to request server-side account deletion where cloud save is enabled.
        </p>

        <h2 className="font-display text-heading text-preimage-text">Progress & credentials</h2>
        <p>
          XP, badges, leaderboard rankings, and progress cards are motivational learning tools.
          They are not accredited certifications or independently verified credentials unless
          explicitly stated by your workshop organizer.
        </p>

        <h2 className="font-display text-heading text-preimage-text">Acceptable use</h2>
        <p>
          Do not attempt to disrupt the service, bypass sandbox restrictions, or use the platform
          for unlawful activity. Workshop instructors may enable unlock-all mode for classroom use.
        </p>

        <h2 className="font-display text-heading text-preimage-text">Privacy</h2>
        <p>
          See our{' '}
          <Link href={APP_ROUTES.privacy} className="text-preimage-accent">
            Privacy policy
          </Link>{' '}
          for how local data is handled.
        </p>
      </section>
    </article>
  )
}
