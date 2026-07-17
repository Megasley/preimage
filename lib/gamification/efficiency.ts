export function computeEfficiency(attemptCount: number, hintsUsed: number): number {
  const score = 100 - hintsUsed * 15 - Math.max(0, attemptCount - 1) * 5
  return Math.max(0, Math.min(100, score))
}
