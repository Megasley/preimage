import { ALL_CHAPTERS } from '@/lib/store/gamification-rules'
import type { ChapterStatus } from '@/lib/exercise/types'

export function getResumeChapter(
  getChapterStatus: (slug: string) => ChapterStatus
): (typeof ALL_CHAPTERS)[number] | null {
  return ALL_CHAPTERS.find((c) => getChapterStatus(c.slug) === 'unlocked') ?? null
}

export function getResumeChapterSlug(
  getChapterStatus: (slug: string) => ChapterStatus
): string {
  return getResumeChapter(getChapterStatus)?.slug ?? ALL_CHAPTERS[0].slug
}
