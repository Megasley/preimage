'use client'

import { useEffect, useRef } from 'react'
import { fetchSession, pullRemoteProgress, pushProgress } from '@/lib/auth/client'
import { mergeProgress, emptyProgress } from '@/lib/progress/merge'
import {
  applyProgressPayload,
  progressToPayload,
} from '@/lib/store/progress-io'
import { useProgressStore } from '@/lib/store/progress'

const SYNC_DEBOUNCE_MS = 2000

export function ProgressSyncHydrator() {
  const syncTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const authenticatedRef = useRef(false)
  const syncingRef = useRef(false)

  useEffect(() => {
    let cancelled = false

    async function initialSync() {
      await useProgressStore.persist.rehydrate()
      if (cancelled) return

      const session = await fetchSession()
      if (!session.available || !session.authenticated) {
        authenticatedRef.current = false
        return
      }

      authenticatedRef.current = true
      if (syncingRef.current) return
      syncingRef.current = true

      try {
        const local = progressToPayload(useProgressStore.getState())
        const remote = (await pullRemoteProgress()) ?? emptyProgress()
        const merged = mergeProgress(local, remote)
        applyProgressPayload(merged)
        const saved = await pushProgress(merged)
        applyProgressPayload(saved)
      } catch (err) {
        console.warn('[preimage] progress sync failed', err)
      } finally {
        syncingRef.current = false
      }
    }

    void initialSync()

    const unsubscribe = useProgressStore.subscribe((state, prev) => {
      if (!authenticatedRef.current) return
      if (
        state.completedChapters === prev.completedChapters &&
        state.unlockedChapters === prev.unlockedChapters &&
        state.xp === prev.xp &&
        state.streak === prev.streak &&
        state.badges === prev.badges &&
        state.claimedBadgeIds === prev.claimedBadgeIds
      ) {
        return
      }

      if (syncTimer.current) clearTimeout(syncTimer.current)
      syncTimer.current = setTimeout(async () => {
        try {
          const payload = progressToPayload(useProgressStore.getState())
          await pushProgress(payload)
        } catch (err) {
          console.warn('[preimage] progress push failed', err)
        }
      }, SYNC_DEBOUNCE_MS)
    })

    return () => {
      cancelled = true
      unsubscribe()
      if (syncTimer.current) clearTimeout(syncTimer.current)
    }
  }, [])

  useEffect(() => {
    function onAuthSync() {
      authenticatedRef.current = true
      void (async () => {
        try {
          const local = progressToPayload(useProgressStore.getState())
          const remote = (await pullRemoteProgress()) ?? emptyProgress()
          const merged = mergeProgress(local, remote)
          applyProgressPayload(merged)
          await pushProgress(merged)
        } catch (err) {
          console.warn('[preimage] post-auth sync failed', err)
        }
      })()
    }

    window.addEventListener('preimage-auth-sync', onAuthSync)
    return () => window.removeEventListener('preimage-auth-sync', onAuthSync)
  }, [])

  return null
}

declare global {
  interface Window {
    __preimageTriggerAuthSync?: () => void
  }
}

export function triggerAuthSync(): void {
  window.dispatchEvent(new Event('preimage-auth-sync'))
}
