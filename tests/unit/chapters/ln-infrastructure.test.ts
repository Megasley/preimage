import { describe, it, expect } from 'vitest'
import {
  validateLnInfrastructure,
  OPS_CHECKLIST,
  sortByPriority,
  itemsBeforeLaunch,
} from '@/content/chapters/ln-infrastructure.exercise'

const VALID_RESULT = {
  opsChecklist: sortByPriority([...OPS_CHECKLIST]),
  preLaunchItems: itemsBeforeLaunch(),
  highestPriority: 'secure-seed-backup',
}

describe('Chapter 26: LN infrastructure validator', () => {
  it('passes when ops checklist and pre-launch items are correct', () => {
    const result = validateLnInfrastructure('return {}', VALID_RESULT)
    expect(result.passed).toBe(true)
  })

  it('fails with a helpful message on wrong checklist order', () => {
    const result = validateLnInfrastructure('code', {
      ...VALID_RESULT,
      opsChecklist: ['rotate-macaroons', 'secure-seed-backup'],
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/opsChecklist/i)
  })

  it('fails gracefully on empty code rather than throwing', () => {
    const result = validateLnInfrastructure('', VALID_RESULT)
    expect(result.passed).toBe(false)
  })

  it('rejects wrong highestPriority', () => {
    const result = validateLnInfrastructure('code', {
      ...VALID_RESULT,
      highestPriority: 'open-balanced-channels',
    })
    expect(result.passed).toBe(false)
    expect(result.message).toMatch(/highestPriority/i)
  })

  it('itemsBeforeLaunch includes backup and restore test', () => {
    const items = itemsBeforeLaunch()
    expect(items).toContain('secure-seed-backup')
    expect(items).toContain('test-backup-restore')
    expect(items).toHaveLength(4)
  })
})
