import Link from 'next/link'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { getChapterResources, type ChapterResource } from '@/lib/resources/catalog'

function ExternalLinkIcon({ className }: { className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M14 5h5v5M19 5l-9 9"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M10 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ResourceRow({ resource }: { resource: ChapterResource }) {
  return (
    <li>
      <a
        href={resource.href}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-start gap-3 rounded-xl border border-preimage-border/70 bg-preimage-elevated/30 px-3.5 py-3 no-underline transition hover:border-preimage-accent/40 hover:bg-preimage-accent/5"
      >
        <span className="mt-0.5 text-preimage-muted transition group-hover:text-preimage-accent">
          <ExternalLinkIcon />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-preimage-text group-hover:text-preimage-accent">
            {resource.title}
          </span>
          {resource.focus ? (
            <span className="mt-1 block text-sm leading-snug text-preimage-secondary">
              Read: {resource.focus}
            </span>
          ) : null}
          <span className="mt-0.5 block text-caption leading-snug text-preimage-muted-light">
            {resource.blurb}
          </span>
        </span>
      </a>
    </li>
  )
}

export function ChapterResources({ slug }: { slug: string }) {
  const resources = getChapterResources(slug)
  if (resources.length === 0) return null

  return (
    <section className="mt-6 border-t border-preimage-border pt-5" aria-labelledby="further-reading">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 id="further-reading" className="font-display text-heading text-preimage-text">
            Further reading
          </h3>
          <p className="mt-1 text-caption text-preimage-muted-light">
            Official docs and references for this chapter
          </p>
        </div>
        <Link
          href={APP_ROUTES.docs}
          className="text-caption font-semibold text-preimage-accent no-underline hover:text-preimage-accent-hover"
        >
          Full resource library →
        </Link>
      </div>
      <ul className="space-y-2">
        {resources.map((resource) => (
          <ResourceRow key={`${resource.id}-${resource.focus ?? 'default'}`} resource={resource} />
        ))}
      </ul>
    </section>
  )
}
