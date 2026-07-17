import type { ExerciseConfig, ValidatorResult } from '@/lib/exercise/types'
import { sha256 } from '@noble/hashes/sha2.js'
import { bytesToHex, hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js'
import * as secp from '@noble/secp256k1'
import { hmac } from '@noble/hashes/hmac.js'
import { evaluateBitcoinScript, type ScriptStep } from '@/lib/bitcoin/script'
import { pubKeyHash160 } from '@/lib/bitcoin/addresses'
import { PRIVATE_KEY_HEX } from '@/content/chapters/keys-signatures.exercise'

secp.etc.hmacSha256Sync = (key, ...msgs) => hmac(sha256, key, secp.etc.concatBytes(...msgs))

export const SPEND_DIGEST = bytesToHex(sha256(utf8ToBytes('preimage-spend')))
export const DEMO_PUBKEY = bytesToHex(secp.getPublicKey(PRIVATE_KEY_HEX, true))
export const DEMO_SIG = secp.sign(hexToBytes(SPEND_DIGEST), PRIVATE_KEY_HEX).toCompactHex()
export const DEMO_PUBKEY_HASH = pubKeyHash160(DEMO_PUBKEY)

export const P2PKH_LOCKING_SCRIPT: ScriptStep[] = [
  { op: 'DUP' },
  { op: 'HASH160' },
  { op: 'PUSH', data: DEMO_PUBKEY_HASH },
  { op: 'EQUALVERIFY' },
  { op: 'CHECKSIG' },
]

export type ScriptBasicsResult = {
  finalStack?: unknown[]
  valid?: boolean
  stepsExecuted?: number
  scriptType?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export function validateScriptBasics(
  userCode: string,
  executionResult: unknown
): ValidatorResult {
  if (!userCode.trim()) {
    return { passed: false, message: 'Write some code before running.' }
  }

  if (!isRecord(executionResult)) {
    return {
      passed: false,
      message: 'Return { finalStack, valid, stepsExecuted, scriptType }.',
    }
  }

  const expected = evaluateBitcoinScript(P2PKH_LOCKING_SCRIPT, [DEMO_SIG, DEMO_PUBKEY])
  const result = executionResult as ScriptBasicsResult

  if (!Array.isArray(result.finalStack) || result.finalStack[0] !== true) {
    return {
      passed: false,
      message:
        'finalStack should be [true], run DUP HASH160 <pubkeyhash> EQUALVERIFY CHECKSIG on witness [sig, pubkey].',
    }
  }

  if (result.valid !== expected.valid) {
    return {
      passed: false,
      message: 'valid should be true, the P2PKH script must succeed with the provided witness.',
    }
  }

  if (result.stepsExecuted !== P2PKH_LOCKING_SCRIPT.length) {
    return {
      passed: false,
      message: `stepsExecuted should be ${P2PKH_LOCKING_SCRIPT.length}.`,
    }
  }

  if (result.scriptType !== 'p2pkh') {
    return {
      passed: false,
      message: 'scriptType should be "p2pkh", the classic pay-to-public-key-hash pattern.',
    }
  }

  return {
    passed: true,
    message:
      'Nice work! You executed a real P2PKH locking script, Programming Bitcoin ch. 8 in miniature.',
  }
}

export const scriptBasicsExercise: ExerciseConfig = {
  id: 'ch12-script-basics',
  chapterSlug: 'script-basics',
  starterCode: `// P2PKH locking script + witness (Programming Bitcoin)
// Helpers: evaluateBitcoinScript, identifyScriptType (via p2pkhScriptPubKey)

const witness = ["${DEMO_SIG}", "${DEMO_PUBKEY}"]
const lockingScript = [
  { op: "DUP" },
  { op: "HASH160" },
  { op: "PUSH", data: "${DEMO_PUBKEY_HASH}" },
  { op: "EQUALVERIFY" },
  { op: "CHECKSIG" },
]

function runP2pkh(witnessStack, script) {
  // TODO: use evaluateBitcoinScript(script, witnessStack)
  return { finalStack: [], valid: false, stepsExecuted: 0, scriptType: "" }
}

const outcome = runP2pkh(witness, lockingScript)
const scriptType = identifyScriptType(p2pkhScriptPubKey("${DEMO_PUBKEY_HASH}"))

return { ...outcome, scriptType }`,
  validator: validateScriptBasics,
  hints: [
    'Call evaluateBitcoinScript(lockingScript, witness), witness order is [signature, pubkey] on the stack bottom-to-top.',
    'const outcome = evaluateBitcoinScript(lockingScript, witness); scriptType = identifyScriptType(p2pkhScriptPubKey("${DEMO_PUBKEY_HASH}")).',
    'return { finalStack: outcome.stack, valid: outcome.valid, stepsExecuted: lockingScript.length, scriptType }.',
  ],
  xpValue: 120,
}
