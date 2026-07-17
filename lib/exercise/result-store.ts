import type { StoredChallengeResult } from '@/lib/exercise/types'

const KEY = 'preimage-challenge-result'

export function saveChallengeResult(result: StoredChallengeResult): void {
  sessionStorage.setItem(KEY, JSON.stringify(result))
}

export function loadChallengeResult(slug: string): StoredChallengeResult | null {
  if (typeof window === 'undefined') return null
  const raw = sessionStorage.getItem(KEY)
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as StoredChallengeResult
    return parsed.slug === slug ? parsed : null
  } catch {
    return null
  }
}

export function clearChallengeResult(): void {
  sessionStorage.removeItem(KEY)
}
