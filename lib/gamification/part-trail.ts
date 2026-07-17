import { ALL_CHAPTERS } from '@/lib/store/gamification-rules'

export function computePartTrail(completedSlugs: string[]): boolean[] {
  return [1, 2, 3, 4, 5].map((part) => {
    const slugs = ALL_CHAPTERS.filter((c) => c.part === part).map((c) => c.slug)
    return slugs.length > 0 && slugs.every((slug) => completedSlugs.includes(slug))
  })
}
