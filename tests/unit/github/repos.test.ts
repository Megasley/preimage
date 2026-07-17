import { describe, expect, it } from 'vitest'
import { capstoneFieldsFromRepo, mapGithubRepo } from '@/lib/github/repos'

describe('capstoneFieldsFromRepo', () => {
  it('maps repository metadata into capstone form fields', () => {
    const repo = mapGithubRepo({
      id: 1,
      name: 'lightning-wallet',
      full_name: 'alice/lightning-wallet',
      html_url: 'https://github.com/alice/lightning-wallet',
      description: 'A minimal Lightning wallet built during Preimage.',
      updated_at: '2026-07-17T10:00:00Z',
      private: false,
      default_branch: 'main',
      language: 'TypeScript',
    })

    expect(capstoneFieldsFromRepo(repo)).toEqual({
      projectName: 'lightning-wallet',
      githubUrl: 'https://github.com/alice/lightning-wallet',
      elevatorPitch: 'A minimal Lightning wallet built during Preimage.',
      details:
        'A minimal Lightning wallet built during Preimage.\n\nPrimary language: TypeScript\n\nRepository: alice/lightning-wallet',
    })
  })
})
