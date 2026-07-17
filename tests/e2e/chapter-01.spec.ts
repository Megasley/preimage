import { test, expect } from './test'

const CHAPTER1_SOLUTION = `const base = "preimage"
const tweaked = "preimage!"
const baseHash = await hash(base)
const changedHash = await hash(tweaked)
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
return { baseHash, changedHash, collisionInput, collisionHash }`

async function seedHashingUnlocked(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    if (localStorage.getItem('preimage-progress')) return
    localStorage.setItem(
      'preimage-progress',
      JSON.stringify({
        state: {
          completedChapters: ['money-and-bitcoin'],
          unlockedChapters: ['money-and-bitcoin', '01-hashing'],
          xp: 75,
          streak: 0,
          lastActiveDate: null,
          activityDates: [],
          badges: [],
          claimedBadgeIds: [],
        },
        version: 0,
      })
    )
  })
}

async function setExerciseCode(page: import('@playwright/test').Page, code: string) {
  await page.waitForFunction(() => typeof window.__setExerciseCode === 'function')
  await page.evaluate((solution) => window.__setExerciseCode?.(solution), code)
}

test('learner can complete Chapter 2 (hashing) and unlock Chapter 3', async ({ page }) => {
  await seedHashingUnlocked(page)
  await page.goto('/chapters/01-hashing')

  await expect(page.getByRole('heading', { name: /hashing/i })).toBeVisible()

  await setExerciseCode(page, CHAPTER1_SOLUTION)

  await page.getByRole('button', { name: /run|submit/i }).click()

  await expect(page).toHaveURL(/\/chapters\/01-hashing\/result\?outcome=passed/, { timeout: 20000 })
  await expect(page.getByRole('status')).toContainText(/nice work/i)
  await expect(page.getByText(/\+\d[\d,]*\s*XP/i)).toBeVisible()

  await page.goto('/dashboard')
  const ch3Node = page.getByTestId('chapter-node-03')
  await expect(ch3Node).not.toHaveAttribute('data-locked', 'true')
})

test('wrong answer shows a hint path, not a dead end', async ({ page }) => {
  await seedHashingUnlocked(page)
  await page.goto('/chapters/01-hashing')

  await expect(page.getByRole('heading', { name: /hashing/i })).toBeVisible()

  await setExerciseCode(
    page,
    'return { baseHash: "hello", changedHash: "world", collisionInput: "x", collisionHash: "ffff" }'
  )

  await page.getByRole('button', { name: /run|submit/i }).click()
  await expect(page.getByRole('status')).toContainText(/doesn't match/i, { timeout: 10000 })

  await page.getByRole('button', { name: /hint/i }).click()
  await expect(page.getByTestId('hint-panel')).toBeVisible()
})

declare global {
  interface Window {
    __setExerciseCode?: (code: string) => void
  }
}
