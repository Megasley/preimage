'use client'

import type { ReactNode } from 'react'
import { CodeEditor } from '@/components/exercise/CodeEditor'
import { NodeTerminal } from '@/components/exercise/NodeTerminal'
import { SandboxTimer } from '@/components/exercise/SandboxTimer'
import { ChallengeActionBar } from '@/components/exercise/ChallengeActionBar'

type ChallengeWorkspaceProps = {
  slug: string
  code: string
  onCodeChange: (code: string) => void
  readOnly: boolean
  terminalLines: string[]
  running: boolean
  rewardXp: number
  challengeLabel?: string
  durationMinutes?: number
  timerResetKey: number
  hintControl: ReactNode
  onResetEnvironment: () => void
  onRun: () => void
  disabled: boolean
  statusMessage?: string | null
  status?: 'idle' | 'running' | 'passed' | 'failed'
}

export function ChallengeWorkspace({
  slug,
  code,
  onCodeChange,
  readOnly,
  terminalLines,
  running,
  rewardXp,
  challengeLabel,
  durationMinutes,
  timerResetKey,
  hintControl,
  onResetEnvironment,
  onRun,
  disabled,
  statusMessage,
  status = 'idle',
}: ChallengeWorkspaceProps) {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-4">
      <ChallengeActionBar
        rewardXp={rewardXp}
        challengeLabel={challengeLabel}
        timer={
          durationMinutes ? (
            <SandboxTimer durationMinutes={durationMinutes} resetKey={timerResetKey} />
          ) : null
        }
        hintControl={hintControl}
        onReset={onResetEnvironment}
        onRun={onRun}
        running={running}
        disabled={disabled}
      />

      <div className="glass-panel relative flex min-h-[min(320px,55dvh)] w-full min-w-0 flex-1 flex-col overflow-hidden rounded-card sm:min-h-[280px] lg:min-h-0">
        <CodeEditor
          value={code}
          onChange={onCodeChange}
          readOnly={readOnly}
          filename={`${slug}.js`}
        />
      </div>

      <NodeTerminal lines={terminalLines} running={running} />

      {statusMessage && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-small ${
            status === 'passed'
              ? 'border-preimage-success-muted bg-preimage-success-muted text-preimage-completed'
              : 'border-preimage-error-muted bg-preimage-error-muted text-preimage-error'
          }`}
        >
          {statusMessage}
        </div>
      )}
    </div>
  )
}
