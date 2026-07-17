import { describe, expect, it } from 'vitest'
import { computePartTrail } from '@/lib/gamification/part-trail'
import { ALL_CHAPTERS } from '@/lib/store/gamification-rules'

describe('computePartTrail', () => {
  it('marks a part complete only when all chapters in that part are done', () => {
    const part1Slugs = ALL_CHAPTERS.filter((c) => c.part === 1).map((c) => c.slug)
    const trail = computePartTrail(part1Slugs)
    expect(trail[0]).toBe(true)
    expect(trail.slice(1).every((v) => v === false)).toBe(true)
  })
})
