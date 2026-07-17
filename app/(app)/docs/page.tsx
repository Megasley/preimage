import Link from 'next/link'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { ALL_CHAPTERS, PART_LABELS } from '@/lib/store/gamification-rules'
import {
  DOCS_SECTIONS,
  getChapterResources,
  getResourcesByIds,
} from '@/lib/resources/catalog'

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-3xl pb-20 pt-4">
      <header className="mb-10">
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-preimage-muted-light">
          Reference library
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-preimage-text">Documentation</h1>
        <p className="mt-3 text-body text-preimage-muted-light">
          Preimage pairs each chapter with a browser exercise. Use this page for the full resource
          catalog. LND is the primary Lightning stack in this curriculum; LDK appears where embedded
          wallets matter.
        </p>
      </header>

      <section className="mb-12">
        <h2 className="font-display text-2xl font-bold text-preimage-text">How exercises work</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-body text-preimage-muted-light">
          <li>Read the lesson brief, then open Further reading for related docs.</li>
          <li>Edit the starter code and press Run (⌘↵).</li>
          <li>Pass the validator to earn XP and unlock the next chapter.</li>
          <li>Use up to three hints if you get stuck.</li>
        </ol>
        <p className="mt-4 text-body text-preimage-muted-light">
          Optional cloud save via email, Nostr, or GitHub. Configure auth in Settings or start at{' '}
          <Link href={APP_ROUTES.join} className="font-semibold text-preimage-accent no-underline">
            Join
          </Link>
          .
        </p>
      </section>

      <section className="mb-14 space-y-10">
        <div>
          <h2 className="font-display text-2xl font-bold text-preimage-text">Resource library</h2>
          <p className="mt-2 text-sm text-preimage-muted-light">
            Curated official docs, specs, and tools. Every chapter links a short subset of these.
          </p>
        </div>

        {DOCS_SECTIONS.map((section) => {
          const resources = getResourcesByIds(section.resourceIds)
          return (
            <div key={section.id}>
              <h3 className="font-display text-xl font-bold text-preimage-text">{section.title}</h3>
              <p className="mt-1 text-sm text-preimage-muted-light">{section.description}</p>
              <ul className="mt-4 space-y-2">
                {resources.map((resource) => (
                  <li key={resource.id}>
                    <a
                      href={resource.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col gap-0.5 rounded-xl border border-preimage-border/70 bg-preimage-surface/40 px-4 py-3 no-underline transition hover:border-preimage-accent/40 hover:bg-preimage-accent/5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                    >
                      <span className="font-semibold text-preimage-text group-hover:text-preimage-accent">
                        {resource.title}
                      </span>
                      <span className="text-caption text-preimage-muted-light sm:text-right">
                        {resource.blurb}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </section>

      <section className="mb-14">
        <h2 className="font-display text-2xl font-bold text-preimage-text">By chapter</h2>
        <p className="mt-2 text-sm text-preimage-muted-light">
          Jump into a lesson, or skim which references appear in Further reading.
        </p>

        <div className="mt-6 space-y-8">
          {([1, 2, 3, 4, 5] as const).map((part) => {
            const chapters = ALL_CHAPTERS.filter((c) => c.part === part)
            return (
              <div key={part}>
                <h3 className="font-mono text-[11px] font-bold uppercase tracking-widest text-preimage-secondary">
                  {PART_LABELS[part].title}: {PART_LABELS[part].subtitle}
                </h3>
                <ul className="mt-3 space-y-3">
                  {chapters.map((chapter) => {
                    const resources = getChapterResources(chapter.slug)
                    return (
                      <li
                        key={chapter.slug}
                        className="rounded-xl border border-preimage-border/60 bg-preimage-surface/30 px-4 py-3"
                      >
                        <Link
                          href={APP_ROUTES.chapter(chapter.slug)}
                          className="font-semibold text-preimage-text no-underline hover:text-preimage-accent"
                        >
                          Ch. {chapter.number}: {chapter.title}
                        </Link>
                        {resources.length > 0 && (
                          <ul className="mt-2 space-y-1">
                            {resources.map((r) => (
                              <li key={`${r.id}-${r.focus ?? ''}`} className="text-caption text-preimage-muted-light">
                                <span className="text-preimage-text-secondary">{r.title}</span>
                                {r.focus ? (
                                  <span className="text-preimage-secondary"> · {r.focus}</span>
                                ) : null}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
