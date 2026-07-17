import { ALL_CHAPTERS } from '@/lib/store/gamification-rules'

export type ChapterEntry = {
  slug: string
  title: string
}

export function getChapter(slug: string): ChapterEntry | undefined {
  const meta = ALL_CHAPTERS.find((c) => c.slug === slug)
  if (meta) return { slug: meta.slug, title: meta.title }
  return undefined
}

export function getAllChapterSlugs(): string[] {
  return ALL_CHAPTERS.map((c) => c.slug)
}
