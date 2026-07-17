'use client'

type NodeTerminalProps = {
  lines: string[]
  running?: boolean
}

export function NodeTerminal({ lines, running }: NodeTerminalProps) {
  const display =
    lines.length > 0
      ? lines
      : ['[LND] Node terminal ready. Run your script to append output.']

  return (
    <div
      data-testid="node-terminal"
      className="glass-panel flex h-36 shrink-0 flex-col gap-2 overflow-hidden rounded-card border border-preimage-border p-4 font-mono text-xs"
      style={{ background: 'rgba(0, 0, 0, 0.45)' }}
    >
      <div className="flex items-center gap-2 text-preimage-muted">
        <span className="inline-block h-2 w-2 rounded-full bg-preimage-secondary" />
        <span className="text-[10px] font-bold uppercase tracking-widest">Node terminal</span>
      </div>
      <pre className="console-output flex-1 overflow-y-auto overflow-x-auto text-preimage-text-secondary">
        {display.map((line, i) => (
          <div key={i}>{line}</div>
        ))}
        {running && (
          <div className="flex items-center gap-2 text-preimage-secondary">
            <span className="animate-pulse">●</span>
            <span>Executing…</span>
          </div>
        )}
      </pre>
    </div>
  )
}
