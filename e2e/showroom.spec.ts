import { expect, test } from '@playwright/test'

test('home page lists every car and opens a showroom', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Explore every car in 3D' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Main' }).first()).toBeAttached()
  for (const name of ['Fortuner', 'Land Cruiser 300', 'Thar ROXX', 'Creta']) await expect(page.getByRole('heading', { level: 3, name })).toBeAttached()
  await expect(page.getByRole('contentinfo')).toBeAttached()
  await expect(page.locator('canvas')).toBeAttached({ timeout: 15_000 })

  // The hero's car switcher.
  await page.getByRole('button', { name: /^Hilux/ }).click()
  await expect(page.getByRole('button', { name: /^Hilux/ })).toHaveAttribute('aria-pressed', 'true')

  await page.getByRole('link', { name: 'Open the Creta in 3D' }).click()
  await expect(page).toHaveURL(/\/cars\/creta(#.*)?$/)
  await expect(page.getByRole('heading', { level: 1, name: /Creta/ })).toBeVisible()
  await page.getByRole('link', { name: 'All cars' }).click()
  await expect(page).toHaveURL(/\/$/)
})

test('showroom loads and the paint can be changed', async ({ page }) => {
  await page.goto('/cars/fortuner')
  await expect(page.locator('canvas')).toBeAttached({ timeout: 15_000 })
  const white = page.getByRole('button', { name: 'Super White', exact: true })
  await white.click()
  await expect(white).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('status')).toHaveText('Paint: Super White')
})

test('feature cards open details and step through the tour', async ({ page }) => {
  await page.goto('/cars/fortuner')
  await page.locator('[data-feature-card="paint"]').click()
  const panel = page.locator('#feature-panel')
  await expect(panel.getByRole('heading', { name: 'Paint' })).toBeVisible()
  await panel.getByRole('button', { name: 'Next' }).click()
  await expect(panel.getByRole('heading', { name: 'Headlamps' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
})

test('a cabin feature switches to the inside view', async ({ page }) => {
  await page.goto('/cars/fortuner')
  await page.locator('[data-feature-card="cabin"]').click()
  await expect(page.getByRole('button', { name: 'Inside view', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Outside view', exact: true }).click()
  await expect(page.getByRole('status')).toHaveText('Outside view')
})

test('an unknown car shows the not-found page', async ({ page }) => {
  const response = await page.goto('/cars/does-not-exist')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Not in the studio' })).toBeVisible()
})
