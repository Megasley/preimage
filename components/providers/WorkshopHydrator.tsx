'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import {
  activateWorkshopSession,
  setWorkshopUnlockEnabled,
} from '@/lib/workshop/mode'

export function WorkshopHydrator() {
  const searchParams = useSearchParams()

  useEffect(() => {
    if (searchParams.get('workshop') === '1') {
      activateWorkshopSession()
      setWorkshopUnlockEnabled(true)
    }
  }, [searchParams])

  return null
}
