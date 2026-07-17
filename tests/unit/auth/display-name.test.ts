import { describe, it, expect } from 'vitest'
import { publicDisplayName } from '@/lib/auth/display-name'

describe('publicDisplayName', () => {
  it('prefers display name', () => {
    expect(
      publicDisplayName({
        id: 'abc',
        displayName: 'Satoshi',
        email: 'a@b.com',
        nostrPubkey: 'aa'.repeat(32),
      })
    ).toBe('Satoshi')
  })

  it('falls back to email local part', () => {
    expect(
      publicDisplayName({
        id: 'abc',
        displayName: null,
        email: 'builder@example.com',
        nostrPubkey: null,
      })
    ).toBe('builder')
  })
})
