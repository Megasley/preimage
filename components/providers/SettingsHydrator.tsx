'use client'

import { useEffect } from 'react'
import { useSettingsStore, applySettingsToDocument } from '@/lib/store/settings'

export function SettingsHydrator() {
  useEffect(() => {
    void useSettingsStore.persist.rehydrate()
  }, [])

  const reducedMotion = useSettingsStore((s) => s.reducedMotion)
  const highContrast = useSettingsStore((s) => s.highContrast)

  useEffect(() => {
    applySettingsToDocument(reducedMotion, highContrast)
  }, [reducedMotion, highContrast])

  return null
}
