'use client'

import { isCapstoneUnlocked } from '@/lib/navigation/routes'
import { useProgressStore } from '@/lib/store/progress'
import { useWorkshopUnlockActive } from '@/lib/workshop/use-workshop-unlock'

export function useCapstoneUnlocked(): boolean {
  const workshop = useWorkshopUnlockActive()
  const completedCount = useProgressStore((s) => s.completedChapters.length)
  if (workshop) return true
  return isCapstoneUnlocked(completedCount)
}
