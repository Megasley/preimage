'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useRef, useState } from 'react'
import { useProgressStore } from '@/lib/store/progress'
import {
  downloadProgressFile,
  importProgress,
} from '@/lib/store/progress-io'
import { useSettingsStore } from '@/lib/store/settings'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { AccountSection } from '@/components/auth/AccountSection'
import { CohortSection } from '@/components/cohorts/CohortSection'

export function SettingsView() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const resetProgress = useProgressStore((s) => s.resetProgress)
  const reducedMotion = useSettingsStore((s) => s.reducedMotion)
  const highContrast = useSettingsStore((s) => s.highContrast)
  const setReducedMotion = useSettingsStore((s) => s.setReducedMotion)
  const setHighContrast = useSettingsStore((s) => s.setHighContrast)

  const [importMessage, setImportMessage] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const handleImport = useCallback((file: File) => {
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result))
        const result = importProgress(data)
        if (result.ok) {
          setImportMessage('Progress imported successfully.')
          router.refresh()
        } else {
          setImportMessage(result.error)
        }
      } catch {
        setImportMessage('Could not parse JSON file.')
      }
    }
    reader.readAsText(file)
  }, [router])

  function handleReset() {
    resetProgress()
    setConfirmReset(false)
    setImportMessage('Progress reset. Starting fresh from Chapter 1.')
    router.refresh()
  }

  return (
    <div className="animate-fade-in-up pb-section">
      <div className="mb-8">
        <p className="label-caps text-preimage-accent">Account</p>
        <h1 className="mt-2 font-display text-title">
          <span className="gradient-text">Settings</span>
        </h1>
        <p className="mt-2 max-w-xl text-body text-preimage-muted-light">
          Manage cloud save, local progress, accessibility preferences, and data.
        </p>
      </div>

      <AccountSection />

      <CohortSection />

      {importMessage && (
        <p className="mb-6 rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small text-preimage-text">
          {importMessage}
        </p>
      )}

      <section className="glass-panel mb-6 rounded-card-lg p-6">
        <h2 className="mb-4 font-display text-heading text-preimage-text">Progress data</h2>
        <p className="mb-4 text-small text-preimage-muted-light">
          Download a JSON backup of chapters, XP, badges, streaks, and attempt history. Import it on
          another browser or after clearing site data. Pair with cloud save if you want automatic sync.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              downloadProgressFile()
              setImportMessage('Progress exported. Keep the JSON file somewhere safe.')
            }}
            className="btn-primary"
          >
            Export progress JSON
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="btn-secondary"
          >
            Import progress JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleImport(file)
              e.target.value = ''
            }}
          />
        </div>
        <div className="mt-6 border-t border-preimage-border pt-6">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="rounded-xl border border-preimage-error/40 px-4 py-2 text-small text-preimage-error transition-colors hover:bg-preimage-error-muted"
            >
              Reset all progress
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-small text-preimage-error">
                This permanently clears XP, badges, and chapter completion. Export first if you want a backup.
              </p>
              <div className="flex gap-3">
                <button type="button" onClick={handleReset} className="btn-primary">
                  Yes, reset everything
                </button>
                <button type="button" onClick={() => setConfirmReset(false)} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="glass-panel mb-6 rounded-card-lg p-6">
        <h2 className="mb-4 font-display text-heading text-preimage-text">Accessibility</h2>
        <div className="space-y-4">
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <span>
              <span className="block text-small text-preimage-text">Reduce motion</span>
              <span className="text-caption text-preimage-muted">Minimize animations and aurora effects</span>
            </span>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(e) => setReducedMotion(e.target.checked)}
              className="h-5 w-5 accent-preimage-accent"
            />
          </label>
          <label className="flex cursor-pointer items-center justify-between gap-4">
            <span>
              <span className="block text-small text-preimage-text">High contrast</span>
              <span className="text-caption text-preimage-muted">Stronger borders and text contrast</span>
            </span>
            <input
              type="checkbox"
              checked={highContrast}
              onChange={(e) => setHighContrast(e.target.checked)}
              className="h-5 w-5 accent-preimage-accent"
            />
          </label>
        </div>
      </section>

      <section className="glass-panel rounded-card-lg p-6">
        <h2 className="mb-4 font-display text-heading text-preimage-text">Legal</h2>
        <div className="flex flex-wrap gap-4 text-small">
          <Link href={APP_ROUTES.privacy} className="text-preimage-accent no-underline hover:underline">
            Privacy policy
          </Link>
          <Link href={APP_ROUTES.terms} className="text-preimage-accent no-underline hover:underline">
            Terms of use
          </Link>
        </div>
      </section>
    </div>
  )
}
