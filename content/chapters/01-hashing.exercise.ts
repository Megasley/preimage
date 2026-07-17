import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'

const TARGET_WORD = 'preimage'
const EXPECTED_HASH = '107661134f21fc7c02223d50ab9eb3600bc3ffc3712423a1e47bb1f9a9dbf55f'

export type Chapter1Result = {
  baseHash?: string
  changedHash?: string
  collisionInput?: string
  collisionHash?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

/** Exported for unit tests, validates learner output from the hashing exercise. */
export function validateChapter1(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Your code should return an object with baseHash, changedHash, collisionInput, and collisionHash.',
    }
  }

  const { baseHash, changedHash, collisionInput, collisionHash } =
    executionResult as Chapter1Result

  if (!baseHash || typeof baseHash !== 'string') {
    return {
      passed: false,
      message: 'Return a baseHash, the SHA-256 digest of the word "preimage".',
    }
  }

  if (baseHash.toLowerCase() !== EXPECTED_HASH) {
    return {
      passed: false,
      message: `baseHash doesn't match SHA-256("${TARGET_WORD}"). Double-check your hash function.`,
    }
  }

  if (!changedHash || typeof changedHash !== 'string') {
    return {
      passed: false,
      message: 'Return changedHash, hash the same word with one character changed to see the avalanche effect.',
    }
  }

  if (changedHash.toLowerCase() === baseHash.toLowerCase()) {
    return {
      passed: false,
      message: 'The avalanche effect means a tiny input change should produce a completely different hash.',
    }
  }

  if (!collisionInput || typeof collisionInput !== 'string') {
    return {
      passed: false,
      message: 'Return collisionInput, a string you found by brute force.',
    }
  }

  if (!collisionHash || typeof collisionHash !== 'string') {
    return {
      passed: false,
      message: 'Return collisionHash, the SHA-256 digest of your collisionInput.',
    }
  }

  if (!collisionHash.toLowerCase().startsWith('0000')) {
    return {
      passed: false,
      message: 'Your collision hash should start with "0000". Keep brute-forcing!',
    }
  }

  return {
    passed: true,
    message: 'Nice work! You hashed a string, saw the avalanche effect, and found a partial collision.',
  }
}

export const chapter1Exercise: ExerciseConfig = {
  id: 'ch01-hashing',
  chapterSlug: '01-hashing',
  starterCode: `// Use the provided hash(text) helper, it returns a lowercase hex SHA-256 digest.
const base = "preimage"
const tweaked = "preimage!"

const baseHash = await hash(base)
const changedHash = await hash(tweaked)

// Brute force: find any input whose hash starts with "0000"
let collisionInput = ""
let collisionHash = ""
for (let i = 0; i < 500000; i++) {
  const candidate = "preimage-" + i
  const h = await hash(candidate)
  if (h.startsWith("0000")) {
    collisionInput = candidate
    collisionHash = h
    break
  }
}

return { baseHash, changedHash, collisionInput, collisionHash }`,
  validator: validateChapter1,
  hints: [
    'Start with hash("preimage") using the built-in hash() helper. SHA-256 always returns a 64-character hex string.',
    'For the avalanche demo, change one character (try "preimage!") and compare the two digests, they should look nothing alike. For the collision, loop over candidates like "preimage-0", "preimage-1", … until hash(candidate).startsWith("0000").',
    'Working solution: const baseHash = await hash("preimage"); const changedHash = await hash("preimage!"); then loop let i = 0; i < 500000; i++ with candidate = "preimage-" + i, break when await hash(candidate) starts with "0000". Return all four fields as an object.',
  ],
  xpValue: 100,
}
