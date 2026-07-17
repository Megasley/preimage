'use client'

import { useCallback, useEffect, useState } from 'react'
import { fetchSession, type AuthUser } from '@/lib/auth/client'

type AuthSessionState = {
  loading: boolean
  available: boolean
  authenticated: boolean
  user: AuthUser | null
  storage: 'postgres' | 'memory' | null
  postgresFallback: boolean
  refresh: () => Promise<void>
}

export function useAuthSession(): AuthSessionState {
  const [loading, setLoading] = useState(true)
  const [available, setAvailable] = useState(true)
  const [authenticated, setAuthenticated] = useState(false)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [storage, setStorage] = useState<'postgres' | 'memory' | null>(null)
  const [postgresFallback, setPostgresFallback] = useState(false)

  const refresh = useCallback(async () => {
    setLoading(true)
    try {
      const session = await fetchSession()
      if (!session.available) {
        setAvailable(false)
        setAuthenticated(false)
        setUser(null)
        setStorage(null)
        setPostgresFallback(false)
        return
      }
      setAvailable(true)
      setStorage(session.storage === 'postgres' ? 'postgres' : 'memory')
      setPostgresFallback(Boolean(session.postgresFallback))
      if (session.authenticated && session.user) {
        setAuthenticated(true)
        setUser(session.user)
      } else {
        setAuthenticated(false)
        setUser(null)
      }
    } catch {
      setAvailable(false)
      setAuthenticated(false)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    function onAuthSync() {
      void refresh()
    }
    window.addEventListener('preimage-auth-sync', onAuthSync)
    return () => window.removeEventListener('preimage-auth-sync', onAuthSync)
  }, [refresh])

  return {
    loading,
    available,
    authenticated,
    user,
    storage,
    postgresFallback,
    refresh,
  }
}
