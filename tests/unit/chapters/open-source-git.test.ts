import { describe, it, expect } from 'vitest'
import {
  validateOpenSourceGit,
  PR_WORKFLOW,
  isValidPrWorkflow,
  stepAfter,
} from '@/content/chapters/open-source-git.exercise'

const VALID_RESULT = {
  prWorkflow: [...PR_WORKFLOW],
  firstStep: 'fork-or-clone',
  stepBeforeMerge: 'address-review',
}

describe('Chapter 28: Open source Git validator', () => {
  it('passes when PR workflow is correctly ordered', () => {
    const result = validateOpenSourceGit('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong workflow order', () => {
    const result = validateOpenSourceGit('code', {
      ...VALID_RESULT,
      prWorkflow: ['merge', 'fork-or-clone', 'create-branch'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/prWorkflow/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateOpenSourceGit('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects wrong stepBeforeMerge', () => {
    const result = validateOpenSourceGit('code', {
      ...VALID_RESULT,
      stepBeforeMerge: 'open-pull-request',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/stepBeforeMerge/i)
  })

  it('stepAfter open-pull-request is address-review', () => {
    expect(stepAfter('open-pull-request')).toBe('address-review')
    expect(isValidPrWorkflow([...PR_WORKFLOW])).toBe(true)
  })
})
