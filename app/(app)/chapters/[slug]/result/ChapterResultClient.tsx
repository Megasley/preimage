'use client'

import { useSearchParams } from 'next/navigation'
import { ChallengeAttemptedView, ChallengePassedView } from '@/components/exercise/ChallengeResultViews'

export default function ChapterResultClient({ slug }: { slug: string }) {
  const searchParams = useSearchParams()
  const outcome = searchParams.get('outcome') === 'passed' ? 'passed' : 'failed'

  if (outcome === 'passed') {
    return <ChallengePassedView slug={slug} outcome="passed" />
  }

  return <ChallengeAttemptedView slug={slug} outcome="failed" />
}
