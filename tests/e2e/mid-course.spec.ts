import { test, expect } from './test'

const KEYS_SOLUTION = `const privateKey = "1111111111111111111111111111111111111111111111111111111111111111"
const message = "preimage-rules"
const publicKey = getPublicKey(privateKey)
const signature = signMessage(privateKey, message)
const verified = verifySignature(signature, message, publicKey)
const pkh = pubKeyHash160(publicKey)
const spk = p2wpkhScriptPubKey(pkh)
const scriptType = identifyScriptType(spk)
console.log("pubkey:", publicKey)
return { publicKey, signature, verified, pubKeyHash160: pkh, p2wpkhScriptPubKey: spk, scriptType }`

/** Seed persisted progress so mid-course chapters are reachable without replaying the course. */
function seedProgress(unlocked: string[], completed: string[] = [], badges: unknown[] = []) {
  return {
    state: {
      completedChapters: completed,
      unlockedChapters: unlocked,
      xp: completed.length * 100,
      streak: 1,
      lastActiveDate: null,
      badges,
    },
    version: 0,
  }
}

async function setExerciseCode(page: import('@playwright/test').Page, code: string) {
  await page.waitForFunction(() => typeof window.__setExerciseCode === 'function')
  await page.evaluate((solution) => window.__setExerciseCode?.(solution), code)
}

test('keys & signatures chapter verifies a real secp256k1 signature', async ({ page }) => {
  await page.addInitScript((seed) => {
    localStorage.setItem('preimage-progress', JSON.stringify(seed))
  }, seedProgress(['money-and-bitcoin', '01-hashing', 'keys-signatures']))

  await page.goto('/chapters/keys-signatures')
  await expect(page.getByRole('heading', { name: /keys/i })).toBeVisible()

  await setExerciseCode(page, KEYS_SOLUTION)
  await page.getByRole('button', { name: /run|submit/i }).click()

  await expect(page.getByRole('status')).toContainText(/real ECDSA/i, { timeout: 20000 })
  // Console panel should show the derived public key from console.log.
  await expect(page.getByTestId('console-output')).toContainText(/pubkey: 0[23][0-9a-f]{64}/)
})

test('HTLC chapter renders the interactive flow widget and steps through it', async ({ page }) => {
  await page.addInitScript((seed) => {
    localStorage.setItem('preimage-progress', JSON.stringify(seed))
  }, seedProgress(['htlcs']))

  await page.goto('/chapters/htlcs')

  const widget = page.getByRole('region', { name: /HTLC payment flow simulation/i })
  await expect(widget).toBeVisible()

  const next = page.getByRole('button', { name: /next htlc step/i })
  for (let i = 0; i < 3; i++) {
    await next.click()
  }
  await expect(widget).toContainText(/alice|bob|carol/i)
})

test('routing chapter renders the pathfinding widget', async ({ page }) => {
  await page.addInitScript((seed) => {
    localStorage.setItem('preimage-progress', JSON.stringify(seed))
  }, seedProgress(['routing']))

  await page.goto('/chapters/routing')
  await expect(page.getByRole('region', { name: /routing simulation/i })).toBeVisible()
})

test('exercise draft persists across a reload', async ({ page }) => {
  await page.addInitScript((seed) => {
    localStorage.setItem('preimage-progress', JSON.stringify(seed))
  }, seedProgress(['money-and-bitcoin', '01-hashing', 'keys-signatures']))

  await page.goto('/chapters/keys-signatures')
  await setExerciseCode(page, '// my work in progress\nreturn {}')

  await page.reload()
  await expect(page.getByTestId('code-editor')).toContainText('my work in progress', {
    timeout: 10000,
  })
})

declare global {
  interface Window {
    __setExerciseCode?: (code: string) => void
  }
}
