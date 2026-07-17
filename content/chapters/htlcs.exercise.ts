import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

export type HtlcScenario = {
  label: string
  paymentHash: string
  preimage: string | null
  cltvExpiry: number
  blockHeight: number
}

export const HTLC_SCENARIOS: HtlcScenario[] = [
  {
    label: 'valid-claim',
    paymentHash: '3862692e',
    preimage: 'secret42',
    cltvExpiry: 800_100,
    blockHeight: 800_050,
  },
  {
    label: 'expired-refund',
    paymentHash: '3862692e',
    preimage: 'secret42',
    cltvExpiry: 800_100,
    blockHeight: 800_200,
  },
  {
    label: 'wrong-preimage',
    paymentHash: '3862692e',
    preimage: 'wrong-secret',
    cltvExpiry: 800_100,
    blockHeight: 800_050,
  },
]

/** Toy hash for sandbox, deterministic, not cryptographic. */
export function toyHash(preimage: string): string {
  let h = 0
  for (let i = 0; i < preimage.length; i++) {
    h = (Math.imul(31, h) + preimage.charCodeAt(i)) >>> 0
  }
  return h.toString(16).padStart(8, '0')
}

export type HtlcEvaluation = {
  label: string
  claimable: boolean
  reason: string
}

export function evaluateHtlc(scenario: HtlcScenario): HtlcEvaluation {
  const { label, paymentHash, preimage, cltvExpiry, blockHeight } = scenario

  if (blockHeight >= cltvExpiry) {
    return { label, claimable: false, reason: 'expired-refund-to-sender' }
  }

  if (!preimage) {
    return { label, claimable: false, reason: 'missing-preimage' }
  }

  if (toyHash(preimage) !== paymentHash) {
    return { label, claimable: false, reason: 'hash-lock-mismatch' }
  }

  return { label, claimable: true, reason: 'preimage-revealed' }
}

export function evaluateAllHtlcs(scenarios: HtlcScenario[]): HtlcEvaluation[] {
  return scenarios.map(evaluateHtlc)
}

export type HtlcsResult = {
  evaluations?: Array<{ label?: string; claimable?: boolean; reason?: string }>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Exported for unit tests, validates HTLC hash-lock / timelock logic. */
export function validateHtlcs(userCode: string, executionResult: unknown): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return an object with evaluations, an array of { label, claimable, reason }.',
    }
  }

  const { evaluations } = executionResult as HtlcsResult
  const expected = evaluateAllHtlcs(HTLC_SCENARIOS)

  if (!Array.isArray(evaluations) || evaluations.length !== expected.length) {
    return {
      passed: false,
      message: `Return evaluations with ${expected.length} entries, one per HTLC scenario.`,
    }
  }

  for (let i = 0; i < expected.length; i++) {
    const actual = evaluations[i]
    const exp = expected[i]

    if (!isRecord(actual)) {
      return { passed: false, message: `evaluations[${i}] should be an object with label, claimable, and reason.` }
    }

    if (actual.label !== exp.label) {
      return {
        passed: false,
        message: `evaluations[${i}].label should be "${exp.label}".`,
      }
    }

    if (actual.claimable !== exp.claimable) {
      return {
        passed: false,
        message: `evaluations[${i}] (${exp.label}): claimable should be ${exp.claimable}, check hash-lock and CLTV expiry.`,
      }
    }

    if (actual.reason !== exp.reason) {
      return {
        passed: false,
        message: `evaluations[${i}] (${exp.label}): reason should be "${exp.reason}".`,
      }
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You evaluated hash-locks and timelocks, preimage, mismatch, and expiry paths.',
  }
}

export const htlcsExercise: ExerciseConfig = {
  id: 'ch17-htlcs',
  chapterSlug: 'htlcs',
  starterCode: `// Toy hash for sandbox HTLC checks (matches paymentHash when preimage is correct)
function toyHash(preimage) {
  let h = 0
  for (let i = 0; i < preimage.length; i++) {
    h = (Math.imul(31, h) + preimage.charCodeAt(i)) >>> 0
  }
  return h.toString(16).padStart(8, "0")
}

const scenarios = [
  { label: "valid-claim", paymentHash: "3862692e", preimage: "secret42", cltvExpiry: 800100, blockHeight: 800050 },
  { label: "expired-refund", paymentHash: "3862692e", preimage: "secret42", cltvExpiry: 800100, blockHeight: 800200 },
  { label: "wrong-preimage", paymentHash: "3862692e", preimage: "wrong-secret", cltvExpiry: 800100, blockHeight: 800050 },
]

function evaluateHtlc(s) {
  // TODO: check CLTV expiry first, then hash-lock (toyHash(preimage) === paymentHash)
  return { label: s.label, claimable: false, reason: "" }
}

const evaluations = scenarios.map(evaluateHtlc)

return { evaluations }`,
  validator: validateHtlcs,
  hints: [
    'Check timelock before hash-lock: if blockHeight >= cltvExpiry, refund to sender (claimable = false, reason = "expired-refund-to-sender").',
    'If preimage is missing use "missing-preimage". If toyHash(preimage) !== paymentHash use "hash-lock-mismatch". Otherwise claimable with "preimage-revealed".',
    'Only valid-claim succeeds: block before expiry and toyHash("secret42") === "3862692e". The other two scenarios should fail for expiry and hash mismatch.',
  ],
  xpValue: 150,
}
