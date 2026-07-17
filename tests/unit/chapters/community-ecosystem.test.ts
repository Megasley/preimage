import { describe, it, expect } from 'vitest'
import {
  validateCommunityEcosystem,
  matchProject,
  projectsByType,
  ECOSYSTEM_MATCHES,
} from '@/content/chapters/community-ecosystem.exercise'

const VALID_RESULT = {
  matches: { ...ECOSYSTEM_MATCHES },
  walletProjects: projectsByType('wallet').sort(),
  infraProjects: projectsByType('infra').sort(),
}

describe('Chapter 29: Community ecosystem validator', () => {
  it('passes when ecosystem matches and project groups are correct', () => {
    const result = validateCommunityEcosystem('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong project match', () => {
    const result = validateCommunityEcosystem('code', {
      ...VALID_RESULT,
      matches: { ...ECOSYSTEM_MATCHES, 'block-explorer': 'breez' },
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/incorrect project/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateCommunityEcosystem('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect walletProjects', () => {
    const result = validateCommunityEcosystem('code', {
      ...VALID_RESULT,
      walletProjects: ['mempool', 'boltz'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/walletProjects/i)
  })

  it('matchProject returns mempool for block explorer', () => {
    expect(matchProject('block-explorer')).toBe('mempool')
    expect(projectsByType('tooling')).toEqual(['rtl', 'lnbits'])
  })
})
