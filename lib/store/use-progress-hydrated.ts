'use client'

import { useSyncExternalStore } from 'react'
import { useProgressStore } from '@/lib/store/progress'

export function useProgressHydrated(): boolean {
  return useSyncExternalStore(
    (onStoreChange) => useProgressStore.persist.onFinishHydration(onStoreChange),
    () => useProgressStore.persist.hasHydrated(),
    () => false,
  )
}
