import { describe, it, expect } from 'vitest'
import { mergeProgress, emptyProgress } from '@/lib/progress/merge'

describe('mergeProgress', () => {
  it('unions completions and takes max xp', () => {
    const local = {
      ...emptyProgress(),
      completedChapters: ['01-hashing'],
      xp: 100,
    }
    const remote = {
      ...emptyProgress(),
      completedChapters: ['keys-signatures'],
      xp: 250,
    }

    const merged = mergeProgress(local, remote)
    expect(merged.completedChapters).toEqual(expect.arrayContaining(['01-hashing', 'keys-signatures']))
    expect(merged.xp).toBe(250)
  })

  it('keeps earliest badge unlock timestamp', () => {
    const local = {
      ...emptyProgress(),
      badges: [{ id: 'first', name: 'First', description: '', unlockedAt: '2026-01-02T00:00:00.000Z' }],
    }
    const remote = {
      ...emptyProgress(),
      badges: [{ id: 'first', name: 'First', description: '', unlockedAt: '2026-01-01T00:00:00.000Z' }],
    }

    const merged = mergeProgress(local, remote)
    expect(merged.badges[0]?.unlockedAt).toBe('2026-01-01T00:00:00.000Z')
  })
})
