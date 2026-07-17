import { test, expect } from './test'

test('achievements page shows locked and unlocked badges', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      'preimage-progress',
      JSON.stringify({
        state: {
          completedChapters: ['money-and-bitcoin'],
          unlockedChapters: ['money-and-bitcoin', '01-hashing'],
          xp: 75,
          streak: 1,
          lastActiveDate: null,
          badges: [
            {
              id: 'money-mind',
              name: 'Monetary Historian',
              description: 'Complete Chapter 1: Money & why Bitcoin matters',
              unlockedAt: new Date().toISOString(),
            },
          ],
        },
        version: 0,
      })
    )
  })

  await page.goto('/achievements')

  await expect(page.getByRole('heading', { name: /achievements/i })).toBeVisible()
  await expect(page.getByTestId('badge-card-money-mind')).toHaveAttribute('data-unlocked', 'true')
  await expect(page.getByTestId('badge-card-first-hash')).toHaveAttribute('data-unlocked', 'false')
})

test('achievements is reachable from the header nav', async ({ page }) => {
  await page.goto('/dashboard')
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: /achievements/i }).click()
  await expect(page).toHaveURL(/\/achievements/)
})

test('certificate page shows progress state', async ({ page }) => {
  await page.goto('/certificate')
  await expect(page.getByText(/journey in progress/i)).toBeVisible()
  await expect(page.getByText(/% complete/i)).toBeVisible()
})
