import { describe, it, expect } from 'vitest'
import {
  validateRouting,
  cheapestPath,
  ROUTING_GRAPH,
  ROUTE_FROM,
  ROUTE_TO,
} from '@/content/chapters/routing.exercise'

const expected = cheapestPath(ROUTING_GRAPH, ROUTE_FROM, ROUTE_TO)!

const VALID_RESULT = {
  path: expected.path,
  totalFee: expected.totalFee,
}

describe('Chapter 18: Routing validator', () => {
  it('passes when cheapest path and fee are correct', () => {
    const result = validateRouting('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails on suboptimal path', () => {
    const result = validateRouting('code', {
      path: ['alice', 'dave'],
      totalFee: 20,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/Cheapest path/i)
  })

  it('fails gracefully on empty code', () => {
    const result = validateRouting('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect total fee', () => {
    const result = validateRouting('code', {
      path: expected.path,
      totalFee: 0,
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/totalFee/i)
  })

  it('cheapestPath finds alice-bob-carol-dave with fee 4', () => {
    expect(expected.path).toEqual(['alice', 'bob', 'carol', 'dave'])
    expect(expected.totalFee).toBe(4)
  })
})
