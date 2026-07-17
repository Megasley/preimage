import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'
import { decodeToyInvoice, TOY_INVOICE } from '@/content/chapters/invoices.exercise'
import {
  cheapestPath,
  ROUTING_GRAPH,
  ROUTE_FROM,
} from '@/content/chapters/routing.exercise'
import { findOutboundChannel, NODE_CHANNELS } from '@/content/chapters/liquidity.exercise'
import { evaluateHtlc, toyHash } from '@/content/chapters/htlcs.exercise'

export const CAPSTONE_DESTINATION = 'dave'
export const CAPSTONE_BLOCK_HEIGHT = 800_050
export const CAPSTONE_PREIMAGE = 'capstone-secret'

export function simulateLightningPayment(): {
  invoiceValid: boolean
  amountSat: number
  paymentHash: string
  outboundChannel: string | null
  route: string[]
  totalFee: number
  htlcClaimable: boolean
  paymentSucceeded: boolean
  summary: string
} {
  const decoded = decodeToyInvoice(TOY_INVOICE)
  const invoiceValid =
    decoded.amountSat > 0 &&
    decoded.paymentHash.length > 0 &&
    decoded.expirySeconds > 0

  const outboundChannel = findOutboundChannel(NODE_CHANNELS, decoded.amountSat)
  const routeResult = cheapestPath(ROUTING_GRAPH, ROUTE_FROM, CAPSTONE_DESTINATION)

  const htlcEval = evaluateHtlc({
    label: 'capstone',
    paymentHash: decoded.paymentHash,
    preimage: CAPSTONE_PREIMAGE,
    cltvExpiry: 800_100,
    blockHeight: CAPSTONE_BLOCK_HEIGHT,
  })

  // For capstone: payment hash in invoice must match hash(preimage) for success
  const preimageMatches = toyHash(CAPSTONE_PREIMAGE) === decoded.paymentHash
  const htlcClaimable = htlcEval.claimable && preimageMatches

  const paymentSucceeded =
    invoiceValid &&
    outboundChannel !== null &&
    routeResult !== null &&
    htlcClaimable

  const summary = paymentSucceeded
    ? `Paid ${decoded.amountSat} sats to ${CAPSTONE_DESTINATION} via ${routeResult!.path.join(' → ')} (fee ${routeResult!.totalFee})`
    : 'Payment simulation failed, check invoice, liquidity, route, or HTLC conditions.'

  return {
    invoiceValid,
    amountSat: decoded.amountSat,
    paymentHash: decoded.paymentHash,
    outboundChannel,
    route: routeResult?.path ?? [],
    totalFee: routeResult?.totalFee ?? 0,
    htlcClaimable,
    paymentSucceeded,
    summary,
  }
}

export type LightningPracticalResult = {
  invoiceValid?: boolean
  amountSat?: number
  outboundChannel?: string | null
  route?: string[]
  totalFee?: number
  paymentSucceeded?: boolean
  summary?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((val, i) => val === b[i])
}

/** Exported for unit tests, validates capstone Lightning payment simulation. */
export function validateLightningPractical(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message:
        'Return an object with invoiceValid, amountSat, outboundChannel, route, totalFee, paymentSucceeded, and summary.',
    }
  }

  const result = executionResult as LightningPracticalResult
  const expected = simulateLightningPayment()

  if (result.invoiceValid !== expected.invoiceValid) {
    return {
      passed: false,
      message: 'invoiceValid should be true, decode the toy invoice and confirm all fields parse.',
    }
  }

  if (result.amountSat !== expected.amountSat) {
    return {
      passed: false,
      message: `amountSat should be ${expected.amountSat} from the decoded invoice.`,
    }
  }

  if (result.outboundChannel !== expected.outboundChannel) {
    return {
      passed: false,
      message: `outboundChannel should be "${expected.outboundChannel}", pick a channel with enough local balance for the invoice amount.`,
    }
  }

  if (!Array.isArray(result.route) || !arraysEqual(result.route, expected.route)) {
    return {
      passed: false,
      message: `route should be ${expected.route.join(' → ')}, cheapest path to ${CAPSTONE_DESTINATION}.`,
    }
  }

  if (result.totalFee !== expected.totalFee) {
    return {
      passed: false,
      message: `totalFee should be ${expected.totalFee}, sum routing fees on the chosen path.`,
    }
  }

  if (result.paymentSucceeded !== expected.paymentSucceeded) {
    return {
      passed: false,
      message:
        'paymentSucceeded should be false for this capstone, invoice payment hash does not match hash(capstone-secret). Fix HTLC check or report failure honestly.',
    }
  }

  if (typeof result.summary !== 'string' || !result.summary.includes('failed')) {
    return {
      passed: false,
      message:
        'summary should explain the failed payment, preimage hash does not match the invoice payment hash.',
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You ran the full payment simulation and correctly reported why this invoice cannot settle yet.',
  }
}

export const lightningPracticalExercise: ExerciseConfig = {
  id: 'ch22-lightning-practical',
  chapterSlug: 'lightning-practical',
  starterCode: `// Capstone: simulate paying this toy invoice end-to-end
const invoice = "lnbc2500n1ppaymenthashdeadbeef00000000expiry3600timestamp1700000000"
const destination = "dave"
const blockHeight = 800050
const preimage = "capstone-secret"

const channels = [
  { peer: "bob", localBalance: 500000, remoteBalance: 100000 },
  { peer: "carol", localBalance: 50000, remoteBalance: 450000 },
  { peer: "dave", localBalance: 0, remoteBalance: 1000000 },
]

const edges = [
  { from: "alice", to: "bob", fee: 2 },
  { from: "bob", to: "carol", fee: 1 },
  { from: "carol", to: "dave", fee: 1 },
  { from: "alice", to: "carol", fee: 5 },
  { from: "alice", to: "dave", fee: 20 },
]

function toyHash(text) {
  let h = 0
  for (let i = 0; i < text.length; i++) {
    h = (Math.imul(31, h) + text.charCodeAt(i)) >>> 0
  }
  return h.toString(16).padStart(8, "0")
}

function decodeToyInvoice(raw) {
  const amountMatch = raw.match(/lnbc(\\d+)n/)
  const hashMatch = raw.match(/paymenthash([a-f0-9]{16})/)
  const expiryMatch = raw.match(/expiry(\\d+)/)
  return {
    amountSat: amountMatch ? Number(amountMatch[1]) : 0,
    paymentHash: hashMatch ? hashMatch[1] : "",
    expirySeconds: expiryMatch ? Number(expiryMatch[1]) : 0,
  }
}

// TODO: decode invoice, find outbound channel, cheapest route to dave,
// check if toyHash(preimage) matches paymentHash, set paymentSucceeded + summary
const decoded = decodeToyInvoice(invoice)

return {
  invoiceValid: false,
  amountSat: 0,
  outboundChannel: null,
  route: [],
  totalFee: 0,
  paymentSucceeded: false,
  summary: "",
}`,
  validator: validateLightningPractical,
  hints: [
    'Decode the invoice first. Find a channel where localBalance >= amountSat. Pathfind alice → dave on the edge list (cheapest: bob → carol → dave, fee 4).',
    'HTLC succeeds only if blockHeight < expiry AND toyHash(preimage) === paymentHash. Here preimage "capstone-secret" will NOT match "deadbeef00000000".',
    'paymentSucceeded should be false; summary should mention the hash mismatch or failed payment. Still return correct route, fee, and outbound channel.',
  ],
  xpValue: 160,
}
