import { describe, it, expect } from 'vitest'
import { validateChapter1 } from '@/content/chapters/01-hashing.exercise'

const VALID_RESULT = {
  baseHash: '107661134f21fc7c02223d50ab9eb3600bc3ffc3712423a1e47bb1f9a9dbf55f',
  changedHash: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
  collisionInput: 'preimage-123',
  collisionHash: '0000abcd1234567890abcdef1234567890abcdef1234567890abcdef12345678',
}

describe('Chapter 1: Hashing validator', () => {
  it('passes when the learner correctly hashes the given string', () => {
    const result = validateChapter1('return { ... }', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on an unhashed/plaintext answer', () => {
    const result = validateChapter1('hello', {
      baseHash: 'hello',
      changedHash: 'world',
      collisionInput: 'x',
      collisionHash: '0000abc',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/hash/i)
  })

  it('fails gracefully on empty input rather than throwing', () => {
    const result = validateChapter1('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('accepts correct avalanche and collision fields', () => {
    const result = validateChapter1('  return {}  ', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('rejects collision hash that does not start with 0000', () => {
    const result = validateChapter1('code', {
      ...VALID_RESULT,
      collisionHash: 'ffffabcd',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/0000/)
  })
})
