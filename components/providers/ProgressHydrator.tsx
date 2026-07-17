'use client'

import { useEffect } from 'react'
import { useProgressStore } from '@/lib/store/progress'

export function ProgressHydrator() {
  useEffect(() => {
    void useProgressStore.persist.rehydrate()
  }, [])

  return null
}
