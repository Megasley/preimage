import type { MDXComponents } from 'mdx/types'

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    h1: ({ children }) => (
      <h1 className="mb-6 font-display text-display text-preimage-text">{children}</h1>
    ),
    h2: ({ children }) => (
      <h2 className="mb-4 mt-section font-display text-heading text-preimage-text">{children}</h2>
    ),
    p: ({ children }) => (
      <p className="mb-5 text-body leading-relaxed text-preimage-text-secondary">{children}</p>
    ),
    code: ({ children }) => (
      <code className="rounded-md border border-preimage-border bg-preimage-elevated px-1.5 py-0.5 font-mono text-small text-preimage-secondary">
        {children}
      </code>
    ),
    ul: ({ children }) => (
      <ul className="mb-5 list-disc space-y-2 pl-5 text-body text-preimage-text-secondary">
        {children}
      </ul>
    ),
    ol: ({ children }) => (
      <ol className="mb-5 list-decimal space-y-2 pl-5 text-body text-preimage-text-secondary">
        {children}
      </ol>
    ),
    li: ({ children }) => <li className="leading-relaxed">{children}</li>,
    strong: ({ children }) => (
      <strong className="font-semibold text-preimage-text">{children}</strong>
    ),
    ...components,
  }
}
