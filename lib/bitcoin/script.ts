import { sha256 } from '@noble/hashes/sha2.js'
import { ripemd160 } from '@noble/hashes/legacy.js'
import { hexToBytes, utf8ToBytes } from '@noble/hashes/utils.js'
import * as secp from '@noble/secp256k1'

export type ScriptStackItem = string | boolean | number

export type ScriptStep =
  | { op: 'PUSH'; data: string }
  | { op: 'DUP' | 'HASH160' | 'EQUALVERIFY' | 'CHECKSIG' | 'ADD' | 'EQUAL' }

function hash160Hex(dataHex: string): string {
  const sha = sha256(hexToBytes(dataHex))
  return Array.from(ripemd160(sha))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/** Mini script engine for P2PKH-style exercises (Programming Bitcoin ch. 8). */
export function evaluateBitcoinScript(
  steps: readonly ScriptStep[],
  initialStack: readonly ScriptStackItem[] = []
): { stack: ScriptStackItem[]; valid: boolean } {
  const stack: ScriptStackItem[] = [...initialStack]

  for (const step of steps) {
    switch (step.op) {
      case 'PUSH':
        stack.push(step.data.toLowerCase())
        break
      case 'DUP': {
        const top = stack[stack.length - 1]
        if (top === undefined) return { stack, valid: false }
        stack.push(top)
        break
      }
      case 'HASH160': {
        const top = stack.pop()
        if (typeof top !== 'string') return { stack, valid: false }
        stack.push(hash160Hex(top))
        break
      }
      case 'EQUALVERIFY': {
        const b = stack.pop()
        const a = stack.pop()
        if (a !== b) return { stack, valid: false }
        break
      }
      case 'CHECKSIG': {
        const pub = stack.pop()
        const sig = stack.pop()
        if (typeof pub !== 'string' || typeof sig !== 'string') return { stack, valid: false }
        const message = sha256(utf8ToBytes('preimage-spend'))
        let ok = false
        try {
          ok = secp.verify(sig, message, pub)
        } catch {
          ok = false
        }
        stack.push(ok)
        break
      }
      case 'ADD': {
        const b = stack.pop()
        const a = stack.pop()
        if (typeof a !== 'number' || typeof b !== 'number') return { stack, valid: false }
        stack.push(a + b)
        break
      }
      case 'EQUAL': {
        const b = stack.pop()
        const a = stack.pop()
        stack.push(a === b)
        break
      }
      default:
        return { stack, valid: false }
    }
  }

  const valid = stack.length === 1 && stack[0] === true
  return { stack: [...stack], valid }
}
