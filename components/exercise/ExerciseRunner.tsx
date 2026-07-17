'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import type { ExerciseConfig, ChapterMeta } from '@/lib/exercise/types'
import type { BadgeUnlock } from '@/lib/exercise/types'
import { runInWorker } from '@/lib/exercise/runner'
import { useProgressStore } from '@/lib/store/progress'
import { CodeEditor } from '@/components/exercise/CodeEditor'
import { HintPanel } from '@/components/exercise/HintPanel'
import { BadgeToast } from '@/components/gamification/BadgeToast'
import { LevelUpToast } from '@/components/gamification/LevelUpToast'
import { getLevel } from '@/lib/gamification/levels'
import { ALL_CHAPTERS, PART_LABELS, getXpForChapter } from '@/lib/store/gamification-rules'
import { APP_ROUTES } from '@/lib/navigation/routes'
import { saveChallengeResult, loadChallengeResult } from '@/lib/exercise/result-store'
import { computeEfficiency } from '@/lib/gamification/efficiency'
import { getTierLabel } from '@/lib/gamification/tiers'
import { ChallengeWorkspace } from '@/components/exercise/ChallengeWorkspace'
import { BoltIcon, CheckCircleIcon, CheckIcon, CircleIcon, XIcon } from '@/components/icons/Icons'
import { ChapterResources } from '@/components/chapters/ChapterResources'

type ExerciseRunnerProps = {
  config: ExerciseConfig
  meta: ChapterMeta
  prevSlug: string | null
  nextSlug: string | null
  layout?: 'workspace' | 'detailed'
  widget?: React.ReactNode
  lessonContent: React.ReactNode
}

function draftKey(slug: string): string {
  return `preimage-draft-${slug}`
}

function BackIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 6l-6 6 6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ForwardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8 5v14l11-7L8 5z" fill="currentColor" />
    </svg>
  )
}

function LessonTasks({
  exercisePassed,
  isCompleted,
}: {
  exercisePassed: boolean
  isCompleted: boolean
}) {
  const done = exercisePassed || isCompleted

  return (
    <div className="mt-6 space-y-2">
      <div className="lesson-task-done">
        <span className="text-preimage-accent">
          <CheckCircleIcon />
        </span>
        <span className="font-mono text-[11px] font-bold uppercase tracking-wide text-preimage-accent">
          Read the lesson brief
        </span>
      </div>
      <div className={done ? 'lesson-task-done' : 'lesson-task-pending'}>
        <span className={done ? 'text-preimage-accent' : 'text-preimage-muted'}>
          {done ? <CheckCircleIcon /> : <CircleIcon />}
        </span>
        <span
          className={`font-mono text-[11px] font-bold uppercase tracking-wide ${
            done ? 'text-preimage-accent' : 'text-preimage-muted'
          }`}
        >
          Pass the exercise validator
        </span>
      </div>
      <div className={isCompleted ? 'lesson-task-done' : 'lesson-task-pending'}>
        <span className={isCompleted ? 'text-preimage-completed' : 'text-preimage-muted'}>
          {isCompleted ? <CheckCircleIcon /> : <CircleIcon />}
        </span>
        <span
          className={`font-mono text-[11px] font-bold uppercase tracking-wide ${
            isCompleted ? 'text-preimage-completed' : 'text-preimage-muted'
          }`}
        >
          Claim chapter XP
        </span>
      </div>
    </div>
  )
}

export function ExerciseRunner({
  config,
  meta,
  prevSlug,
  nextSlug,
  layout = 'workspace',
  widget,
  lessonContent,
}: ExerciseRunnerProps) {
  const [code, setCode] = useState(config.starterCode)
  const [status, setStatus] = useState<'idle' | 'running' | 'passed' | 'failed'>('idle')
  const [message, setMessage] = useState<string | null>(null)
  const [logs, setLogs] = useState<string[]>([])
  const [terminalLines, setTerminalLines] = useState<string[]>(
    () => config.sandbox?.nodeLogs ?? ['[LND] Sandbox node online. Waiting for script.']
  )
  const [timerResetKey, setTimerResetKey] = useState(0)
  const [badgeToast, setBadgeToast] = useState<BadgeUnlock | null>(null)
  const [levelUp, setLevelUp] = useState<number | null>(null)
  const completeChapter = useProgressStore((s) => s.completeChapter)
  const recordAttempt = useProgressStore((s) => s.recordAttempt)
  const recordHintUsed = useProgressStore((s) => s.recordHintUsed)
  const recordEfficiency = useProgressStore((s) => s.recordEfficiency)
  const isCompleted = useProgressStore((s) => s.isChapterCompleted(config.chapterSlug))
  const getChapterStatus = useProgressStore((s) => s.getChapterStatus)
  const router = useRouter()

  const canAdvance = isCompleted || status === 'passed'
  const nextChapterUnlocked = nextSlug ? getChapterStatus(nextSlug) !== 'locked' : false

  const progressPercent = isCompleted
    ? 100
    : status === 'passed'
      ? 100
      : status === 'failed'
        ? 55
        : status === 'running'
          ? 40
          : 20

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('review') === '1') {
      const result = loadChallengeResult(config.chapterSlug)
      if (result?.code) {
        setCode(result.code)
        return
      }
    }
    const saved = localStorage.getItem(draftKey(config.chapterSlug))
    if (saved) setCode(saved)
  }, [config.chapterSlug])

  const handleCodeChange = useCallback(
    (newCode: string) => {
      setCode(newCode)
      localStorage.setItem(draftKey(config.chapterSlug), newCode)
    },
    [config.chapterSlug]
  )

  function handleResetEnvironment() {
    localStorage.removeItem(draftKey(config.chapterSlug))
    setCode(config.starterCode)
    setStatus('idle')
    setMessage(null)
    setLogs([])
    setTerminalLines(config.sandbox?.nodeLogs ?? ['[LND] Sandbox node online. Waiting for script.'])
    setTimerResetKey((k) => k + 1)
  }

  function handleReset() {
    handleResetEnvironment()
  }

  const handleRun = useCallback(async () => {
    setStatus('running')
    setMessage(null)
    setLogs([])

    const attemptCount = recordAttempt(config.chapterSlug)
    const hintsUsed = useProgressStore.getState().chapterHintsUsed[config.chapterSlug] ?? 0
    const efficiency = computeEfficiency(attemptCount, hintsUsed)

    const execution = await runInWorker(code)
    setLogs(execution.logs ?? [])
    const runLines = (execution.logs ?? []).map((line) =>
      line.startsWith('>') ? line : `[sandbox] ${line}`
    )
    setTerminalLines((prev) => [...prev, ...runLines])

    if (!execution.success) {
      setStatus('failed')
      setMessage(execution.error)
      saveChallengeResult({
        slug: config.chapterSlug,
        outcome: 'failed',
        message: execution.error,
        xpEarned: 0,
        efficiency,
        tierLabel: getTierLabel(getLevel(useProgressStore.getState().xp)),
        code,
      })
      router.push(APP_ROUTES.chapterResult(config.chapterSlug, 'failed'))
      return
    }

    const result = config.validator(code, execution.result)

    if (result.passed) {
      setStatus('passed')
      setMessage(result.message)
      recordEfficiency(config.chapterSlug, efficiency)

      let xpEarned = 0
      if (!isCompleted) {
        const xpBefore = useProgressStore.getState().xp
        const completion = completeChapter(config.chapterSlug)
        xpEarned = completion.xpEarned
        const xpAfter = useProgressStore.getState().xp
        const newLevel = getLevel(xpAfter)
        if (newLevel > getLevel(xpBefore)) {
          setLevelUp(newLevel)
        }
        if (completion.newBadges.length > 0) {
          setBadgeToast(completion.newBadges[0])
        }
      }

      saveChallengeResult({
        slug: config.chapterSlug,
        outcome: 'passed',
        message: result.message,
        xpEarned,
        comparison: result.comparison,
        verifiedChecks: result.verifiedChecks ?? [
          'Exercise validator passed',
          'Sandbox execution completed',
          result.message,
        ],
        efficiency,
        tierLabel: getTierLabel(getLevel(useProgressStore.getState().xp)),
        code,
        approachNote:
          config.referenceSolution?.note ??
          config.hints[2] ??
          undefined,
        referenceCode: config.referenceSolution?.code,
      })
      router.push(APP_ROUTES.chapterResult(config.chapterSlug, 'passed'))
    } else {
      setStatus('failed')
      setMessage(result.message)
      saveChallengeResult({
        slug: config.chapterSlug,
        outcome: 'failed',
        message: result.message,
        xpEarned: 0,
        comparison: result.comparison,
        efficiency,
        tierLabel: getTierLabel(getLevel(useProgressStore.getState().xp)),
        code,
      })
      if (result.comparison) {
        router.push(APP_ROUTES.chapterResult(config.chapterSlug, 'failed'))
      }
    }
  }, [code, config, isCompleted, completeChapter, recordAttempt, recordEfficiency, router])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault()
        if (status !== 'running' && !isCompleted) handleRun()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleRun, status, isCompleted])

  const partChapters = ALL_CHAPTERS.filter((c) => c.part === meta.part)
  const challengeIndex = partChapters.findIndex((c) => c.slug === meta.slug) + 1
  const challengeLabel = `Challenge ${challengeIndex} of ${partChapters.length}`
  const rewardXp = config.sandbox?.rewardXp ?? getXpForChapter(config.chapterSlug)

  const consoleLines = (() => {
    if (status === 'running') {
      return ['> Executing in sandbox…']
    }

    const lines: string[] = []

    for (const line of logs) {
      lines.push(line.startsWith('>') ? line : `> ${line}`)
    }

    if (message) {
      if (status === 'passed') {
        lines.push(`> ${message}`)
        lines.push('> STACK STATUS: [TRUE]')
      } else if (status === 'failed') {
        lines.push(`> ERROR: ${message}`)
      }
    }

    if (lines.length === 0) {
      return ['> Ready. Press Run & submit (⌘↵) to execute your script.']
    }

    return lines
  })()

  const hintControl = (
    <HintPanel
      hints={config.hints}
      onHintRevealed={() => recordHintUsed(config.chapterSlug)}
    />
  )

  const footer = (
    <footer className={`lesson-footer ${layout === 'detailed' && (isCompleted || status === 'passed') ? 'border-preimage-secondary/30' : ''}`}>
      <div className="lesson-footer-inner">
      <div className="flex min-w-0 items-center gap-4">
        {prevSlug ? (
          <Link
            href={`/chapters/${prevSlug}`}
            className="flex items-center gap-2 label-caps text-preimage-muted-light transition-colors hover:text-preimage-text no-underline"
          >
            <BackIcon />
            Previous
          </Link>
        ) : (
          <Link
            href={APP_ROUTES.dashboard}
            className="flex items-center gap-2 label-caps text-preimage-muted-light transition-colors hover:text-preimage-text no-underline"
          >
            <BackIcon />
            Back to roadmap
          </Link>
        )}
        <div className="hidden h-6 w-px bg-preimage-border sm:block" aria-hidden="true" />
        <div className="hidden flex-col sm:flex">
          {(isCompleted || status === 'passed') && layout === 'detailed' ? (
            <>
              <span className="font-bold text-preimage-secondary">Exercise complete!</span>
              <span className="text-caption text-preimage-muted">You have mastered this chapter.</span>
            </>
          ) : (
            <>
              <span className="font-mono text-[10px] font-bold uppercase tracking-wide text-preimage-muted">
                Chapter {meta.number}
              </span>
              <span className="font-mono text-micro font-bold uppercase tracking-wide text-preimage-text">
                {meta.title}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto sm:gap-3">
        {layout === 'detailed' && <HintPanel hints={config.hints} onHintRevealed={() => recordHintUsed(config.chapterSlug)} variant="inline" />}
        {layout === 'detailed' && !isCompleted && (
          <button
            type="button"
            onClick={handleReset}
            className="btn-secondary hidden rounded-pill sm:inline-flex"
            aria-label="Reset code to starter"
          >
            Reset
          </button>
        )}
        {layout === 'detailed' && (
        <button
          type="button"
          onClick={handleRun}
          disabled={status === 'running' || isCompleted}
            className="lesson-run-btn inline-flex shrink-0 items-center gap-2 whitespace-nowrap"
        >
          {status === 'running' ? (
            <>
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-preimage-bg/30 border-t-preimage-bg" />
              Running…
            </>
          ) : (
            <>
              <PlayIcon />
              Run & submit
            </>
          )}
        </button>
        )}
        {nextSlug && canAdvance && nextChapterUnlocked ? (
          <Link
            href={`/chapters/${nextSlug}`}
            data-testid="next-lesson"
            className="magic-border inline-flex items-center gap-2 rounded-pill border border-transparent px-5 py-3 font-mono text-micro font-bold uppercase tracking-widest text-preimage-accent shadow-glow no-underline transition-all"
          >
            Next lesson
            <ForwardIcon />
          </Link>
        ) : nextSlug ? (
          <span
            data-testid="next-lesson"
            aria-disabled="true"
            title="Pass the exercise to unlock the next lesson"
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-pill border border-preimage-border px-5 py-3 font-mono text-micro font-bold uppercase tracking-widest text-preimage-muted opacity-50"
          >
            Next lesson
            <ForwardIcon />
          </span>
        ) : canAdvance ? (
          <Link
            href={APP_ROUTES.dashboard}
            className="inline-flex items-center gap-2 rounded-pill border border-preimage-border-strong px-5 py-3 font-mono text-micro font-bold uppercase tracking-widest text-preimage-text transition-all hover:border-preimage-accent hover:bg-preimage-accent-muted no-underline"
          >
            Back to roadmap
            <ForwardIcon />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-pill border border-preimage-border px-5 py-3 font-mono text-micro font-bold uppercase tracking-widest text-preimage-muted opacity-50"
          >
            Back to roadmap
            <ForwardIcon />
          </span>
        )}
      </div>
      </div>
    </footer>
  )

  const editorPanel = (
    <>
      <div className="glass-panel relative flex min-h-[min(320px,55dvh)] w-full min-w-0 flex-1 flex-col overflow-hidden rounded-card sm:min-h-[280px] lg:min-h-0">
        <CodeEditor
          value={code}
          onChange={handleCodeChange}
          readOnly={isCompleted}
          filename={`${config.chapterSlug}.js`}
        />
      </div>

      <div
        data-testid="console-output"
        className="glass-panel flex h-32 shrink-0 flex-col gap-2 overflow-hidden rounded-card border border-preimage-border p-4"
        style={{ background: 'rgba(0, 0, 0, 0.35)' }}
      >
        <div className="flex items-center gap-2 text-preimage-muted">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest">Console</span>
        </div>
        <pre className="console-output flex-1 overflow-y-auto overflow-x-auto">
          {consoleLines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
          {status === 'running' && (
            <div className="flex items-center gap-2 text-preimage-secondary">
              <span className="animate-pulse">●</span>
              <span>Running...</span>
            </div>
          )}
        </pre>
      </div>

      {message && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-small ${
            status === 'passed'
              ? 'border-preimage-success-muted bg-preimage-success-muted text-preimage-completed'
              : 'border-preimage-error-muted bg-preimage-error-muted text-preimage-error'
          }`}
        >
          {message}
        </div>
      )}
    </>
  )

  if (layout === 'detailed') {
    const partInfo = PART_LABELS[meta.part]

    return (
      <>
        <div className="mx-auto w-full max-w-[1400px] pb-32">
          <header className="detailed-lesson-header">
            <nav className="flex items-center gap-2 font-mono text-micro font-bold uppercase tracking-wide text-preimage-muted opacity-70">
              <span>{partInfo.title}</span>
              <span>·</span>
              <span className="text-preimage-accent">
                Chapter {meta.number} of {ALL_CHAPTERS.length}
              </span>
            </nav>
            <h1 className="font-display text-display text-gradient-primary">{meta.title}</h1>
          </header>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <section className="flex flex-col gap-6 lg:col-span-7">
              <article className="glass-panel flex flex-col gap-4 rounded-card p-6 leading-relaxed">
                <div className="lesson-prose">{lessonContent}</div>
                <ChapterResources slug={config.chapterSlug} />
                {widget && <div className="mt-4">{widget}</div>}
                <div className="mt-4 border-t border-preimage-border pt-4">
                  <h3 className="mb-2 flex items-center gap-2 font-display text-heading text-preimage-text">
                    <BoltIcon size={20} className="text-preimage-accent" />
                    The task
                  </h3>
                  <p className="text-body text-preimage-muted-light">
                    Modify the script on the right to pass the validator. Use hints if you get stuck.
                  </p>
                </div>
              </article>
            </section>

            <section className="flex flex-col gap-4 lg:sticky lg:top-28 lg:col-span-5">
              {editorPanel}
              <div className="glass-panel rounded-card p-4">
                <h4 className="mb-3 font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
                  Test results
                </h4>
                <div className="space-y-2 text-small">
                  <div className={`flex items-center gap-2 ${status !== 'idle' ? 'text-preimage-secondary' : 'text-preimage-muted'}`}>
                    {status !== 'idle' ? <CheckIcon size={16} /> : <CircleIcon size={16} />}
                    <span>Script structure loaded.</span>
                  </div>
                  <div className={`flex items-center gap-2 ${status === 'passed' || isCompleted ? 'text-preimage-secondary' : status === 'failed' ? 'text-preimage-error' : 'text-preimage-muted'}`}>
                    {status === 'passed' || isCompleted ? (
                      <CheckIcon size={16} />
                    ) : status === 'failed' ? (
                      <XIcon size={16} />
                    ) : (
                      <CircleIcon size={16} />
                    )}
                    <span>Validator checks {status === 'passed' || isCompleted ? 'passed' : status === 'failed' ? 'failed' : 'pending'}.</span>
                  </div>
                </div>
              </div>
              <HintPanel
                hints={config.hints}
                variant="inline"
                onHintRevealed={() => recordHintUsed(config.chapterSlug)}
              />
            </section>
          </div>
        </div>
        {footer}
        {badgeToast && <BadgeToast badge={badgeToast} onDismiss={() => setBadgeToast(null)} />}
        {levelUp !== null && <LevelUpToast level={levelUp} onDismiss={() => setLevelUp(null)} />}
      </>
    )
  }

  return (
    <div className="lesson-shell flex min-h-0 min-w-0 flex-1 flex-col">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-5 pb-24 lg:flex-row">
        <aside className="flex w-full min-w-0 flex-col gap-4 overflow-y-auto lg:w-[40%]">
          <div className="glass-panel flex flex-col gap-4 rounded-card p-6">
            <span className="label-caps tracking-widest text-preimage-accent">
              Chapter {meta.number}
            </span>
            <h1 className="font-display text-title text-preimage-text">{meta.title}</h1>

            <div className="h-1 overflow-hidden rounded-pill bg-preimage-elevated">
              <div className="shimmer-progress" style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="text-right font-mono text-[10px] font-bold uppercase tracking-wide text-preimage-muted">
              {progressPercent}% complete
            </p>

            <div className="lesson-prose">{lessonContent}</div>
            <ChapterResources slug={config.chapterSlug} />

            <div>
              <h3 className="mb-2 font-display text-heading text-preimage-text">Your mission</h3>
              <p className="text-body text-preimage-muted-light">
                Write code in the playground, run it against the validator, and earn XP when every
                check passes.
              </p>
            </div>

            <LessonTasks exercisePassed={status === 'passed'} isCompleted={isCompleted} />
          </div>
        </aside>

        <section className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
          <ChallengeWorkspace
            slug={config.chapterSlug}
            code={code}
            onCodeChange={handleCodeChange}
            readOnly={isCompleted}
            terminalLines={
              status === 'running'
                ? [...terminalLines, '[sandbox] Executing script…']
                : message
                  ? [
                      ...terminalLines,
                      status === 'passed' ? `[LND] ${message}` : `[LND] ERROR: ${message}`,
                    ]
                  : terminalLines
            }
            running={status === 'running'}
            rewardXp={rewardXp}
            challengeLabel={challengeLabel}
            durationMinutes={config.sandbox?.durationMinutes}
            timerResetKey={timerResetKey}
            hintControl={hintControl}
            onResetEnvironment={handleResetEnvironment}
            onRun={handleRun}
            disabled={isCompleted}
            statusMessage={layout === 'workspace' ? null : message}
            status={status}
          />
        </section>
      </div>

      {footer}

      {badgeToast && <BadgeToast badge={badgeToast} onDismiss={() => setBadgeToast(null)} />}
      {levelUp !== null && <LevelUpToast level={levelUp} onDismiss={() => setLevelUp(null)} />}
    </div>
  )
}
