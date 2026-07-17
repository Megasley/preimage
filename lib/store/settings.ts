'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type SettingsState = {
  reducedMotion: boolean
  highContrast: boolean
  setReducedMotion: (value: boolean) => void
  setHighContrast: (value: boolean) => void
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      reducedMotion: false,
      highContrast: false,
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setHighContrast: (highContrast) => set({ highContrast }),
    }),
    {
      name: 'preimage-settings',
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    }
  )
)

export function applySettingsToDocument(reducedMotion: boolean, highContrast: boolean): void {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('reduce-motion', reducedMotion)
  document.documentElement.classList.toggle('high-contrast', highContrast)
}
