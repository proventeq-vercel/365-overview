import { test, expect, type Page } from '@playwright/test'

function removableToday(page: Page) {
  return page.getByText('Removable today', { exact: true }).locator('..')
}

async function choose(page: Page) {
  await removableToday(page).getByRole('button', { name: /choose sites|change sites/i }).click()
  return page.getByRole('dialog', { name: 'Choose sites to archive' })
}

test('picking an inactive site to archive draws the archive line and counts it in removable today', async ({ page }) => {
  await page.goto('/')
  const panel = removableToday(page)
  await expect(panel.getByText('Archive inactive sites', { exact: true })).toBeVisible()
  const chart = page.getByRole('img', { name: /storage trend/i })
  await expect(chart.getByText('After clean-up and archiving', { exact: true })).toHaveCount(0)

  const dialog = await choose(page)
  const firstSite = dialog.getByRole('list').getByRole('checkbox').first()
  await firstSite.check()
  await expect(dialog.getByText(/^1 site · /)).toBeVisible()
  await dialog.getByRole('button', { name: 'Show the impact' }).click()
  await expect(dialog).toBeHidden()

  await expect(panel.getByText('Archive 1 picked site', { exact: true })).toBeVisible()
  await expect(panel.getByText(/Forecast after clean-up and archiving/)).toBeVisible()
  await expect(chart.getByText('After clean-up and archiving', { exact: true })).toBeVisible()
})

test('cancelling the archive picker keeps the earlier pick', async ({ page }) => {
  await page.goto('/')
  const panel = removableToday(page)

  let dialog = await choose(page)
  await dialog.getByRole('list').getByRole('checkbox').first().check()
  await dialog.getByRole('button', { name: 'Show the impact' }).click()
  await expect(panel.getByText('Archive 1 picked site', { exact: true })).toBeVisible()

  dialog = await choose(page)
  await dialog.getByRole('checkbox', { name: 'Select all' }).check()
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(dialog).toBeHidden()
  await expect(panel.getByText('Archive 1 picked site', { exact: true })).toBeVisible()
})
