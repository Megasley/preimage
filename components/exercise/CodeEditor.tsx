'use client'

import { useEffect, useRef } from 'react'
import { EditorView, basicSetup } from 'codemirror'
import { javascript } from '@codemirror/lang-javascript'
import { EditorView as CMView } from '@codemirror/view'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags } from '@lezer/highlight'

const preimageHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.moduleKeyword], color: '#c4b5fd' },
  { tag: [tags.string, tags.special(tags.string)], color: '#3ddc97' },
  { tag: [tags.number, tags.bool, tags.null], color: '#f472b6' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#8f93ad', fontStyle: 'italic' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#3ee6ff' },
  { tag: [tags.definition(tags.variableName), tags.variableName], color: '#e8eaf6' },
  { tag: [tags.propertyName, tags.attributeName], color: '#93c5fd' },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: '#b3b8d0' },
  { tag: [tags.className, tags.typeName], color: '#fbbf24' },
  { tag: tags.regexp, color: '#fb7185' },
])

const preimageTheme = CMView.theme({
  '&': {
    fontSize: '13.5px',
    minHeight: '100%',
    height: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  '.cm-scroller': {
    fontFamily: 'var(--font-mono), ui-monospace, monospace',
    lineHeight: '1.65',
    overflow: 'auto',
    maxWidth: '100%',
  },
  '.cm-content': {
    maxWidth: '100%',
  },
  '.cm-line': {
    padding: '0 4px',
    wordBreak: 'break-word',
  },
  '.cm-gutters': {
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    borderRight: '1px solid rgba(167, 139, 250, 0.12)',
    color: '#5d617d',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'rgba(167, 139, 250, 0.12)',
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(167, 139, 250, 0.06)',
  },
  '.cm-cursor': {
    borderLeftColor: '#c4b5fd',
  },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground': {
    backgroundColor: 'rgba(167, 139, 250, 0.28) !important',
  },
  '&.cm-focused': {
    outline: 'none',
  },
})

type CodeEditorProps = {
  value: string
  onChange: (value: string) => void
  readOnly?: boolean
  filename?: string
}

export function CodeEditor({
  value,
  onChange,
  readOnly = false,
  filename = 'exercise.js',
}: CodeEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const view = new EditorView({
      doc: value,
      extensions: [
        basicSetup,
        javascript(),
        preimageTheme,
        syntaxHighlighting(preimageHighlight),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChange(update.state.doc.toString())
          }
        }),
        EditorView.editable.of(!readOnly),
        CMView.lineWrapping,
      ],
      parent: containerRef.current,
    })

    viewRef.current = view

    if (typeof window !== 'undefined') {
      ;(window as Window & { __setExerciseCode?: (code: string) => void }).__setExerciseCode =
        (newCode: string) => {
          view.dispatch({
            changes: { from: 0, to: view.state.doc.length, insert: newCode },
          })
        }
    }

    return () => {
      if (typeof window !== 'undefined') {
        delete (window as Window & { __setExerciseCode?: (code: string) => void })
          .__setExerciseCode
      }
      view.destroy()
      viewRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const view = viewRef.current
    if (!view) return
    const current = view.state.doc.toString()
    if (current !== value) {
      view.dispatch({
        changes: { from: 0, to: current.length, insert: value },
      })
    }
  }, [value])

  return (
    <div className="code-editor-shell flex h-full min-h-[min(280px,50dvh)] flex-col sm:min-h-[280px]">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-preimage-border/50 px-3 py-2.5 sm:px-4 sm:py-2.5" style={{ background: 'rgba(0,0,0,0.3)' }}>
        <div className="flex shrink-0 gap-2">
          <span className="h-3 w-3 rounded-full bg-preimage-error/50" />
          <span className="h-3 w-3 rounded-full bg-preimage-streak/50" />
          <span className="h-3 w-3 rounded-full bg-preimage-completed/50" />
        </div>
        <span className="min-w-0 truncate font-mono text-[10px] font-bold uppercase tracking-widest text-preimage-muted">
          {filename}
        </span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="hidden shrink-0 text-preimage-muted sm:block">
          <path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      </div>
      <div
        ref={containerRef}
        data-testid="code-editor"
        role="textbox"
        aria-label="Code editor"
        className="code-editor-surface min-h-0 min-w-0 flex-1 overflow-hidden"
      />
    </div>
  )
}
