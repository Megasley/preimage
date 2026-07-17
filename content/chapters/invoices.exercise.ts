import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

/** Toy BOLT11-like invoice string with embedded parseable fields. */
export const TOY_INVOICE =
  'lnbc2500n1ppaymenthashdeadbeef00000000expiry3600timestamp1700000000'

export type DecodedInvoice = {
  amountSat: number
  paymentHash: string
  expirySeconds: number
}

export function decodeToyInvoice(raw: string): DecodedInvoice {
  const amountMatch = raw.match(/lnbc(\d+)n/)
  const hashMatch = raw.match(/paymenthash([a-f0-9]{16})/)
  const expiryMatch = raw.match(/expiry(\d+)/)

  return {
    amountSat: amountMatch ? Number(amountMatch[1]) : 0,
    paymentHash: hashMatch ? hashMatch[1] : '',
    expirySeconds: expiryMatch ? Number(expiryMatch[1]) : 0,
  }
}

export type InvoicesResult = {
  amountSat?: number
  paymentHash?: string
  expirySeconds?: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Exported for unit tests, validates toy invoice decoding. */
export function validateInvoices(userCode: string, executionResult: unknown): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with amountSat, paymentHash, and expirySeconds.',
    }
  }

  const result = executionResult as InvoicesResult
  const expected = decodeToyInvoice(TOY_INVOICE)

  if (result.amountSat !== expected.amountSat) {
    return {
      passed: false,
      message: `amountSat should be ${expected.amountSat}, parse the number after "lnbc" and before "n".`,
      comparison: {
        label: 'Invoice amount',
        expected: `${expected.amountSat} sats`,
        actual: `${result.amountSat ?? 0} sats`,
      },
    }
  }

  if (result.paymentHash !== expected.paymentHash) {
    return {
      passed: false,
      message: `paymentHash should be "${expected.paymentHash}", extract hex after "paymenthash".`,
    }
  }

  if (result.expirySeconds !== expected.expirySeconds) {
    return {
      passed: false,
      message: `expirySeconds should be ${expected.expirySeconds}, parse digits after "expiry".`,
    }
  }

  return {
    passed: true,
    message: 'Nice work! You decoded amount, payment hash, and expiry from the toy invoice.',
    verifiedChecks: [
      `Amount decoded: ${expected.amountSat} sats`,
      `Payment hash extracted: ${expected.paymentHash}`,
      `Expiry parsed: ${expected.expirySeconds} seconds`,
    ],
  }
}

export const invoicesExercise: ExerciseConfig = {
  id: 'ch20-invoices',
  chapterSlug: 'invoices',
  starterCode: `// Toy BOLT11-style invoice (simplified encoding for learning)
const invoice = "lnbc2500n1ppaymenthashdeadbeef00000000expiry3600timestamp1700000000"

function decodeToyInvoice(raw) {
  // TODO: extract fields using regex or string parsing
  // lnbc<amount>n ... paymenthash<hex> ... expiry<seconds>
  const amountSat = 0
  const paymentHash = ""
  const expirySeconds = 0
  return { amountSat, paymentHash, expirySeconds }
}

const decoded = decodeToyInvoice(invoice)

return decoded`,
  validator: validateInvoices,
  hints: [
    'Use regex: /lnbc(\\d+)n/ for amount, /paymenthash([a-f0-9]+)/ for hash, /expiry(\\d+)/ for expiry.',
    'amountSat = 2500, paymentHash = "deadbeef00000000", expirySeconds = 3600.',
    'Full solution: amountMatch = raw.match(/lnbc(\\d+)n/); hashMatch = raw.match(/paymenthash([a-f0-9]{16})/); expiryMatch = raw.match(/expiry(\\d+)/); return parsed numbers and hash.',
  ],
  xpValue: 130,
  sandbox: {
    durationMinutes: 30,
    nodeLogs: [
      '[LND] Connected to regtest',
      '[LND] Channel ready, decode the BOLT11 invoice below',
    ],
    rewardXp: 130,
  },
}
