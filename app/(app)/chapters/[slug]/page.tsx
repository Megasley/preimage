import { notFound } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { getChapter } from '@/lib/chapters/registry'
import { getChapterContent } from '@/lib/chapters/content'
import { ChapterExercise } from '@/components/exercise/ChapterExercise'
import { hasExercise } from '@/lib/chapters/exercises'
import { getChapterWidget } from '@/components/widgets'
import { ALL_CHAPTERS, getNextChapterSlug } from '@/lib/store/gamification-rules'
import { chapterMetadata } from '@/lib/seo/metadata'

type PageProps = {
  params: { slug: string }
}

export function generateStaticParams() {
  return ALL_CHAPTERS.map((chapter) => ({ slug: chapter.slug }))
}

export function generateMetadata({ params }: PageProps): Metadata {
  const meta = ALL_CHAPTERS.find((c) => c.slug === params.slug)
  if (!meta) return { title: 'Chapter not found' }
  return chapterMetadata(meta.title, meta.number)
}

export default function ChapterPage({ params }: PageProps) {
  const chapter = getChapter(params.slug)
  if (!chapter) notFound()

  const meta = ALL_CHAPTERS.find((c) => c.slug === params.slug)
  const Content = getChapterContent(params.slug)
  const Widget = getChapterWidget(params.slug)

  if (!Content || !hasExercise(params.slug) || !meta) {
    return (
      <div className="mx-auto max-w-content py-section text-center animate-fade-in-up">
        <div className="glass-panel-elevated mx-auto max-w-md rounded-card-lg p-card-lg">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-preimage-accent-muted">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-preimage-accent">
              <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.75" />
              <path d="M8 11V8a4 4 0 018 0v3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className="font-display text-title text-preimage-text">{chapter.title}</h1>
          <p className="mt-3 text-body text-preimage-muted-light">This chapter is coming soon.</p>
          <Link href="/" className="btn-secondary mt-6 inline-flex no-underline">
            Back to dashboard
          </Link>
        </div>
      </div>
    )
  }

  const chapterIndex = ALL_CHAPTERS.findIndex((c) => c.slug === params.slug)
  const prevSlug = chapterIndex > 0 ? ALL_CHAPTERS[chapterIndex - 1].slug : null
  const nextSlug = getNextChapterSlug(params.slug)

  return (
    <ChapterExercise
      slug={params.slug}
      meta={meta}
      prevSlug={prevSlug}
      nextSlug={nextSlug}
      layout={Widget ? 'detailed' : 'workspace'}
      widget={Widget ? <Widget /> : undefined}
    >
      <Content />
    </ChapterExercise>
  )
}
