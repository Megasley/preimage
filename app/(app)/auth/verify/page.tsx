'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { verifyEmailToken, updateAccountProfile } from '@/lib/auth/client'
import { triggerAuthSync } from '@/components/providers/ProgressSyncHydrator'
import { APP_ROUTES } from '@/lib/navigation/routes'

function VerifyEmailContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      setStatus('error')
      setError('Missing sign-in token.')
      return
    }

    void (async () => {
      try {
        await verifyEmailToken(token)
        const pendingName =
          typeof window !== 'undefined'
            ? sessionStorage.getItem('preimage-pending-full-name')
            : null
        if (pendingName) {
          await updateAccountProfile({ fullName: pendingName })
          sessionStorage.removeItem('preimage-pending-full-name')
        }
        triggerAuthSync()
        setStatus('success')
        router.replace(APP_ROUTES.dashboard)
      } catch (err) {
        setStatus('error')
        setError(err instanceof Error ? err.message : 'Sign-in failed')
      }
    })()
  }, [searchParams, router])

  return (
    <div className="mx-auto max-w-md animate-fade-in-up py-16 text-center">
      <h1 className="font-display text-title text-preimage-text">Signing you in</h1>
      {status === 'loading' && (
        <p className="mt-4 text-body text-preimage-muted-light">Verifying your magic link…</p>
      )}
      {status === 'success' && (
        <p className="mt-4 text-body text-preimage-muted-light">Success. Redirecting to Settings…</p>
      )}
      {status === 'error' && (
        <>
          <p className="mt-4 text-body text-preimage-error">{error}</p>
          <Link href={APP_ROUTES.settings} className="btn-primary mt-8 inline-block no-underline">
            Back to Settings
          </Link>
        </>
      )}
    </div>
  )
}

export default function AuthVerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-preimage-muted-light">Loading…</div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  )
}
