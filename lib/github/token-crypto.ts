import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto'
import { getAuthSecret } from '@/lib/auth/config'

const VERSION = 'v1'

function deriveKey(): Buffer {
  return createHash('sha256').update(getAuthSecret()).digest()
}

export function encryptGithubToken(token: string): string {
  const iv = randomBytes(12)
  const cipher = createCipheriv('aes-256-gcm', deriveKey(), iv)
  const encrypted = Buffer.concat([cipher.update(token, 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return [VERSION, iv.toString('base64url'), tag.toString('base64url'), encrypted.toString('base64url')].join('.')
}

export function decryptGithubToken(payload: string): string | null {
  try {
    const [version, ivB64, tagB64, dataB64] = payload.split('.')
    if (version !== VERSION || !ivB64 || !tagB64 || !dataB64) return null
    const iv = Buffer.from(ivB64, 'base64url')
    const tag = Buffer.from(tagB64, 'base64url')
    const data = Buffer.from(dataB64, 'base64url')
    const decipher = createDecipheriv('aes-256-gcm', deriveKey(), iv)
    decipher.setAuthTag(tag)
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()])
    return decrypted.toString('utf8')
  } catch {
    return null
  }
}
