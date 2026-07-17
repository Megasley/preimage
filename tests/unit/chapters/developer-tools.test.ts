import { describe, it, expect } from 'vitest'
import {
  validateDeveloperTools,
  matchStack,
  stacksForDeployment,
  USE_CASES,
} from '@/content/chapters/developer-tools.exercise'

const VALID_RESULT = {
  matches: { ...USE_CASES },
  embeddedStacks: stacksForDeployment('embedded'),
  serverStacks: stacksForDeployment('server').sort(),
}

describe('Chapter 23: Developer tools validator', () => {
  it('passes when stack matches and deployment groups are correct', () => {
    const result = validateDeveloperTools('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong stack match', () => {
    const result = validateDeveloperTools('code', {
      ...VALID_RESULT,
      matches: { ...USE_CASES, 'embedded-mobile-wallet': 'lnd' },
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/incorrect stack/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateDeveloperTools('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects incorrect embeddedStacks', () => {
    const result = validateDeveloperTools('code', {
      ...VALID_RESULT,
      embeddedStacks: ['lnd', 'cln'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/embeddedStacks/i)
  })

  it('matchStack returns ldk for embedded mobile wallet', () => {
    expect(matchStack('embedded-mobile-wallet')).toBe('ldk')
  })
})
