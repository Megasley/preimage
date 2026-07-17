import Link from 'next/link'
import { APP_ROUTES } from '@/lib/navigation/routes'

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-2xl pb-16 pt-4">
      <h1 className="font-display text-4xl font-bold text-preimage-text">Help & support</h1>

      <div className="mt-8 space-y-6">
        <section className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold">FAQ</h2>
          <dl className="mt-4 space-y-4 text-sm text-preimage-muted-light">
            <div>
              <dt className="font-bold text-preimage-text">Do I need a Bitcoin node?</dt>
              <dd className="mt-1">No. Exercises run in a sandboxed Web Worker with simulated helpers.</dd>
            </div>
            <div>
              <dt className="font-bold text-preimage-text">Where is my progress stored?</dt>
              <dd className="mt-1">
                Locally in your browser by default. Sign in to sync across devices.
              </dd>
            </div>
            <div>
              <dt className="font-bold text-preimage-text">Workshop mode</dt>
              <dd className="mt-1">
                Append <code>?workshop=1</code> to unlock all chapters for live sessions. See the{' '}
                <Link href={APP_ROUTES.instructor}>instructor panel</Link>.
              </dd>
            </div>
          </dl>
        </section>

        <section className="glass-panel rounded-2xl p-6">
          <h2 className="font-display text-xl font-bold">Contact</h2>
          <p className="mt-2 text-sm text-preimage-muted-light">
            Questions about the curriculum or a stuck exercise? Open an issue on the project repository
            or reach out to your workshop facilitator.
          </p>
        </section>
      </div>
    </div>
  )
}
