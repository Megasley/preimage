'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { CodeEditor } from '@/components/exercise/CodeEditor'
import { runInWorker } from '@/lib/exercise/runner'
import { APP_ROUTES } from '@/lib/navigation/routes'
import {
  BUILTIN_PLAYGROUND_TEMPLATES,
  DEFAULT_PLAYGROUND_TEMPLATE_ID,
  getPlaygroundTemplate,
} from '@/lib/playground/templates'
import { useProgressDisplay } from '@/lib/store/use-progress-display'

const DRAFT_KEY = 'preimage-playground-draft'
const TEMPLATE_KEY = 'preimage-playground-template'

const SANDBOX_APIS = [
  'hash(text)',
  'sha256hex(hex)',
  'hash160(hex)',
  'getPublicKey(privKeyHex)',
  'signMessage(privKeyHex, message)',
  'verifySignature(sig, message, pubHex)',
]

function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 5v14l11-7L8 5z" fill="currentColor" />
    </svg>
  )
}

export function PlaygroundView() {
  const { resumeChapter } = useProgressDisplay()

  const [templateId, setTemplateId] = useState(DEFAULT_PLAYGROUND_TEMPLATE_ID)
  const [code, setCode] = useState(() => getPlaygroundTemplate(DEFAULT_PLAYGROUND_TEMPLATE_ID).code)
  const [filename, setFilename] = useState(
    () => getPlaygroundTemplate(DEFAULT_PLAYGROUND_TEMPLATE_ID).filename
  )
  const [status, setStatus] = useState<'idle' | 'running' | 'done' | 'error'>('idle')
  const [logs, setLogs] = useState<string[]>([])
  const [result, setResult] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const savedDraft = localStorage.getItem(DRAFT_KEY)
    const savedTemplate = localStorage.getItem(TEMPLATE_KEY)
    if (savedTemplate) {
      const template = getPlaygroundTemplate(savedTemplate)
      setTemplateId(template.id)
      setFilename(template.filename)
    }
    if (savedDraft) {
      setCode(savedDraft)
    } else if (savedTemplate) {
      setCode(getPlaygroundTemplate(savedTemplate).code)
    }
  }, [])

  const handleCodeChange = useCallback((newCode: string) => {
    setCode(newCode)
    localStorage.setItem(DRAFT_KEY, newCode)
  }, [])

  function handleTemplateChange(id: string) {
    const template = getPlaygroundTemplate(id)
    setTemplateId(id)
    setFilename(template.filename)
    setCode(template.code)
    setStatus('idle')
    setLogs([])
    setResult(null)
    setError(null)
    localStorage.setItem(TEMPLATE_KEY, id)
    localStorage.setItem(DRAFT_KEY, template.code)
  }

  function handleReset() {
    const template = getPlaygroundTemplate(templateId)
    setCode(template.code)
    setStatus('idle')
    setLogs([])
    setResult(null)
    setError(null)
    localStorage.setItem(DRAFT_KEY, template.code)
  }

  const handleRun = useCallback(async () => {
    setStatus('running')
    setLogs([])
    setResult(null)
    setError(null)

    const execution = await runInWorker(code)
    setLogs(execution.logs ?? [])

    if (!execution.success) {
      setStatus('error')
      setError(execution.error ?? 'Execution failed.')
      return
    }

    setStatus('done')
    try {
      setResult(JSON.stringify(execution.result, null, 2))
    } catch {
      setResult(String(execution.result))
    }
  }, [code])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        if (status !== 'running') void handleRun()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleRun, status])

  const consoleLines = (() => {
    if (status === 'running') return ['> Executing in sandbox…']

    const lines: string[] = []
    for (const line of logs) {
      lines.push(line.startsWith('>') ? line : `> ${line}`)
    }
    if (error) lines.push(`> ERROR: ${error}`)
    if (result) {
      lines.push('> return value:')
      result.split('\n').forEach((line) => lines.push(`> ${line}`))
    }
    if (lines.length === 0) {
      return ['> Ready. Press Run (⌘↵) to execute your script.']
    }
    return lines
  })()

  return (
    <div className="lesson-shell flex min-h-0 min-w-0 flex-col">
      <div className="mb-4">
        <p className="label-caps text-preimage-accent">Sandbox</p>
        <h1 className="font-display text-title text-preimage-text">Coding playground</h1>
        <p className="mt-1 text-body text-preimage-muted-light">
          Experiment freely with the same crypto helpers as chapter exercises. Nothing here is graded.
        </p>
      </div>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-5 pb-24 lg:flex-row">
        <aside className="flex w-full min-w-0 shrink-0 flex-col gap-4 lg:w-[36%] xl:w-[32%]">
          <div className="glass-panel flex flex-col gap-4 rounded-card p-6">
            <div>
              <label htmlFor="playground-template" className="label-caps text-preimage-muted">
                Template
              </label>
              <select
                id="playground-template"
                value={templateId}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="mt-2 w-full rounded-xl border border-preimage-border bg-preimage-surface px-4 py-3 text-small text-preimage-text"
                data-testid="playground-template"
              >
                {BUILTIN_PLAYGROUND_TEMPLATES.map((template) => (
                  <option key={template.id} value={template.id}>
                    {template.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-caption text-preimage-muted-light">
                {getPlaygroundTemplate(templateId).description}
              </p>
            </div>

            <div>
              <h2 className="label-caps text-preimage-muted">Available APIs</h2>
              <ul className="mt-2 space-y-1 font-mono text-caption text-preimage-secondary">
                {SANDBOX_APIS.map((api) => (
                  <li key={api}>{api}</li>
                ))}
              </ul>
            </div>

            {resumeChapter && (
              <Link
                href={APP_ROUTES.chapter(resumeChapter.slug)}
                className="block rounded-xl border border-preimage-border bg-preimage-surface/40 px-4 py-3 text-center label-caps text-preimage-accent no-underline transition-colors hover:bg-preimage-accent-muted"
              >
                Back to graded lesson: Ch. {resumeChapter.number}
              </Link>
            )}
          </div>
        </aside>

        <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
          <div className="glass-panel relative flex min-h-[min(320px,55dvh)] w-full min-w-0 flex-1 flex-col overflow-hidden rounded-card sm:min-h-[320px]">
            <CodeEditor
              value={code}
              onChange={handleCodeChange}
              filename={filename}
            />
          </div>

          <div
            data-testid="playground-console"
            className="glass-panel flex h-36 shrink-0 flex-col gap-2 overflow-hidden rounded-card border border-preimage-border p-4"
            style={{ background: 'rgba(0, 0, 0, 0.35)' }}
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
              Console
            </span>
            <pre className="console-output flex-1 overflow-y-auto overflow-x-auto">
              {consoleLines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
              {status === 'running' && (
                <div className="flex items-center gap-2 text-preimage-secondary">
                  <span className="animate-pulse">●</span>
                  <span>Running…</span>
                </div>
              )}
            </pre>
          </div>
        </section>
      </div>

      <footer className="lesson-footer">
        <div className="lesson-footer-inner">
        <p className="min-w-0 text-caption text-preimage-muted-light">
          Draft autosaved locally · use{' '}
          <kbd className="rounded bg-preimage-elevated px-1.5 py-0.5 font-mono text-[10px]">⌘↵</kbd>{' '}
          to run
        </p>
        <div className="flex items-center gap-3">
          <button type="button" onClick={handleReset} className="btn-secondary rounded-pill">
            Reset template
          </button>
          <button
            type="button"
            onClick={() => void handleRun()}
            disabled={status === 'running'}
            className="lesson-run-btn inline-flex items-center gap-2"
            data-testid="playground-run"
          >
            {status === 'running' ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-preimage-bg/30 border-t-preimage-bg" />
                Running…
              </>
            ) : (
              <>
                <PlayIcon />
                Run script
              </>
            )}
          </button>
        </div>
        </div>
      </footer>
    </div>
  )
}
