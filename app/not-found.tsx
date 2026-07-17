import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-section text-center animate-fade-in-up">
      <div className="glass-panel-elevated rounded-card-lg p-card-lg">
        <p className="text-micro font-semibold uppercase tracking-widest text-preimage-accent">404</p>
        <h1 className="mt-2 font-display text-title text-preimage-text">Page not found</h1>
        <p className="mt-3 text-body text-preimage-muted-light">
          This chapter or page doesn&apos;t exist yet.
        </p>
        <Link href="/" className="btn-primary mt-6 inline-flex no-underline">
          Back to dashboard
        </Link>
      </div>
    </div>
  )
}
