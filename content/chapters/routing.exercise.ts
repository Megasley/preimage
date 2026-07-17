import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export type RoutingEdge = {
  from: string
  to: string
  fee: number
}

export const ROUTING_GRAPH: RoutingEdge[] = [
  { from: 'alice', to: 'bob', fee: 2 },
  { from: 'bob', to: 'carol', fee: 1 },
  { from: 'carol', to: 'dave', fee: 1 },
  { from: 'alice', to: 'carol', fee: 5 },
  { from: 'alice', to: 'dave', fee: 20 },
]

export const ROUTE_FROM = 'alice'
export const ROUTE_TO = 'dave'

export function cheapestPath(
  edges: RoutingEdge[],
  from: string,
  to: string
): { path: string[]; totalFee: number } | null {
  if (from === to) return { path: [from], totalFee: 0 }

  let best: { path: string[]; totalFee: number } | null = null

  function visit(node: string, path: string[], fee: number, seen: Set<string>) {
    if (node === to) {
      if (!best || fee < best.totalFee) {
        best = { path: [...path], totalFee: fee }
      }
      return
    }

    for (const edge of edges) {
      if (edge.from !== node || seen.has(edge.to)) continue
      seen.add(edge.to)
      path.push(edge.to)
      visit(edge.to, path, fee + edge.fee, seen)
      path.pop()
      seen.delete(edge.to)
    }
  }

  visit(from, [from], 0, new Set([from]))
  return best
}

export type RoutingResult = {
  path?: string[]
  totalFee?: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates pathfinding on a toy routing graph. */
export function validateRouting(userCode: string, executionResult: unknown): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with path (node names) and totalFee.',
    }
  }

  const { path, totalFee } = executionResult as RoutingResult
  const expected = cheapestPath(ROUTING_GRAPH, ROUTE_FROM, ROUTE_TO)

  if (!expected) {
    return { passed: false, message: 'No route found in reference graph, check your pathfinding.' }
  }

  if (!Array.isArray(path) || path.length === 0) {
    return {
      passed: false,
      message: 'Return path, an array of node names from alice to dave.',
    }
  }

  if (!arraysEqual(path, expected.path)) {
    return {
      passed: false,
      message: `Cheapest path is ${expected.path.join(' → ')} (total fee ${expected.totalFee} sats). Direct alice → dave costs 20; alice → carol → dave costs 6.`,
    }
  }

  if (totalFee !== expected.totalFee) {
    return {
      passed: false,
      message: `totalFee should be ${expected.totalFee}, sum fees on each hop of the cheapest path.`,
    }
  }

  return {
    passed: true,
    message: 'Nice work! You found the cheapest route through the Lightning gossip graph.',
  }
}

export const routingExercise: ExerciseConfig = {
  id: 'ch18-routing',
  chapterSlug: 'routing',
  starterCode: `// Toy routing graph: edges with per-hop fees (sats)
const edges = [
  { from: "alice", to: "bob", fee: 2 },
  { from: "bob", to: "carol", fee: 1 },
  { from: "carol", to: "dave", fee: 1 },
  { from: "alice", to: "carol", fee: 5 },
  { from: "alice", to: "dave", fee: 20 },
]

const from = "alice"
const to = "dave"

// TODO: find the cheapest path and sum hop fees
// Hint: BFS or try paths, alice→bob→carol→dave vs alice→carol→dave vs direct
const path = []
const totalFee = 0

return { path, totalFee }`,
  validator: validateRouting,
  hints: [
    'Compare candidate paths: alice→dave (20), alice→carol→dave (5+1=6), alice→bob→carol→dave (2+1+1=4).',
    'The cheapest route is alice → bob → carol → dave with fee 4. Return path as an array of node names.',
    'Full solution: path = ["alice", "bob", "carol", "dave"]; totalFee = 4.',
  ],
  xpValue: 130,
}
