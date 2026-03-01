import { expect, test } from '@playwright/test'

test('withdraw form and restore after reload', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('Amount (USDT)', { exact: false }).fill('1500.50')
  await page.getByLabel('Destination (Wallet Address)', { exact: false }).fill('0xabc123')
  await page.getByLabel('I confirm this withdrawal request').check()
  await page.getByRole('button', { name: 'Create Withdrawal' }).click()

  await expect(page.getByTestId('withdrawals-history')).toBeVisible()
  await expect(page.getByText('0xabc123')).toBeVisible()

  await page.reload()

  await expect(page.getByTestId('withdrawals-history')).toBeVisible()
})
