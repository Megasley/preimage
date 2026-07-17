import { describe, expect, it } from 'vitest'
import { computeEfficiency } from '@/lib/gamification/efficiency'

describe('computeEfficiency', () => {
  it('starts at 100 for first attempt with no hints', () => {
    expect(computeEfficiency(1, 0)).toBe(100)
  })

  it('deducts for hints and extra attempts', () => {
    expect(computeEfficiency(2, 1)).toBe(80)
    expect(computeEfficiency(3, 2)).toBe(60)
  })

  it('clamps between 0 and 100', () => {
    expect(computeEfficiency(20, 10)).toBe(0)
    expect(computeEfficiency(0, -1)).toBe(100)
  })
})
