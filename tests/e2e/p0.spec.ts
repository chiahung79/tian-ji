import { expect, test } from '@playwright/test'

test('[T00] Enter without credentials', async ({ page }) => {
  // Given a fresh browser profile
  // When I open the game
  await page.goto('/')
  // Then I see the title and two empty slots
  await expect(page.getByRole('heading', { level: 1, name: '天機・渡川' })).toBeVisible()
  const slots = page.getByRole('region', { name: /^第[一二]卷$/ })
  await expect(slots).toHaveCount(2)
  await expect(slots.nth(0)).toContainText('空卷')
  await expect(slots.nth(1)).toContainText('空卷')
  // And no sign-in or payment is required
  await expect(page.locator('input[type=password], input[type=email]')).toHaveCount(0)
  await expect(page.getByText(/登入|註冊|付款|購買/)).toHaveCount(0)
})
