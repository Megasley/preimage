import { test, expect } from './test'

const CHAPTER1_SOLUTION = `const forms = {
  barter: { portable: 2, divisible: 2, durable: 3, scarce: 4, censorshipResistant: 8 },
  commodity: { portable: 5, divisible: 6, durable: 9, scarce: 7, censorshipResistant: 6 },
  representative: { portable: 8, divisible: 8, durable: 5, scarce: 3, censorshipResistant: 4 },
  fiat: { portable: 9, divisible: 10, durable: 4, scarce: 2, censorshipResistant: 2 },
  bitcoin: { portable: 10, divisible: 10, durable: 10, scarce: 9, censorshipResistant: 9 },
}

function total(name) {
  return Object.values(forms[name]).reduce((sum, n) => sum + n, 0)
}

function bitcoinBeatsFiat(minGap = 3) {
  const wins = []
  for (const prop of Object.keys(forms.bitcoin)) {
    if (forms.bitcoin[prop] - forms.fiat[prop] >= minGap) wins.push(prop)
  }
  return wins
}

function weakestProperty(name) {
  const entries = Object.entries(forms[name])
  entries.sort((a, b) => a[1] - b[1])
  return entries[0][0]
}

const evolutionOrder = ["barter", "commodity", "representative", "fiat", "bitcoin"]

return {
  evolutionOrder,
  scores: { fiat: total("fiat"), bitcoin: total("bitcoin") },
  bitcoinBeatsFiatOn: bitcoinBeatsFiat(),
  weakestFiatProperty: weakestProperty("fiat"),
}`

async function setExerciseCode(page: import('@playwright/test').Page, code: string) {
  await page.waitForFunction(() => typeof window.__setExerciseCode === 'function')
  await page.evaluate((solution) => window.__setExerciseCode?.(solution), code)
}

test('learner can complete Chapter 1 and unlock Chapter 2', async ({ page }) => {
  await page.goto('/chapters/money-and-bitcoin')

  await expect(page.getByRole('heading', { name: /money.*bitcoin/i })).toBeVisible()

  await setExerciseCode(page, CHAPTER1_SOLUTION)

  await page.getByRole('button', { name: /run|submit/i }).click()

  await expect(page).toHaveURL(/\/chapters\/money-and-bitcoin\/result\?outcome=passed/, {
    timeout: 10000,
  })
  await expect(page.getByRole('status')).toContainText(/nice work/i)
  await expect(page.getByText(/\+\d[\d,]*\s*XP/i)).toBeVisible()

  await page.goto('/dashboard')
  const ch2Node = page.getByTestId('chapter-node-02')
  await expect(ch2Node).not.toHaveAttribute('data-locked', 'true')
})

test('wrong answer shows a hint path, not a dead end', async ({ page }) => {
  await page.goto('/chapters/money-and-bitcoin')

  await setExerciseCode(
    page,
    'return { evolutionOrder: ["bitcoin"], scores: { fiat: 0, bitcoin: 0 }, bitcoinBeatsFiatOn: [], weakestFiatProperty: "x" }'
  )

  await page.getByRole('button', { name: /run|submit/i }).click()
  await expect(page.getByRole('status')).toContainText(/evolution/i, { timeout: 10000 })

  await page.getByRole('button', { name: /hint/i }).click()
  await expect(page.getByTestId('hint-panel')).toBeVisible()
})

declare global {
  interface Window {
    __setExerciseCode?: (code: string) => void
  }
}
