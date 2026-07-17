'use client'

import { useSyncExternalStore } from 'react'
import { isEnvUnlockAllEnabled, isWorkshopUnlockEnabled } from '@/lib/workshop/mode'

export function useWorkshopUnlockActive(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === 'undefined') return () => {}
      const handler = () => onStoreChange()
      window.addEventListener('preimage-workshop-change', handler)
      return () => window.removeEventListener('preimage-workshop-change', handler)
    },
    () => isEnvUnlockAllEnabled() || isWorkshopUnlockEnabled(),
    () => isEnvUnlockAllEnabled()
  )
}
