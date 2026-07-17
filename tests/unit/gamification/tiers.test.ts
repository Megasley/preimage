import { describe, expect, it } from 'vitest'
import { getTierLabel, getRoleTitle } from '@/lib/gamification/tiers'

describe('tier labels', () => {
  it('maps levels to stitch-style tiers', () => {
    expect(getTierLabel(1)).toBe('Bronze Tier')
    expect(getTierLabel(4)).toBe('Silver Tier')
    expect(getTierLabel(8)).toBe('Gold Tier')
    expect(getTierLabel(12)).toBe('Architect Tier')
  })

  it('derives role titles from level', () => {
    expect(getRoleTitle(2)).toContain('Initiate')
    expect(getRoleTitle(10)).toContain('Senior')
  })
})
