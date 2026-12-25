import { expect, type Page } from '@playwright/test'

export const slot = (page: Page, name: '第一卷' | '第二卷') => page.getByRole('region', { name, exact: true })
export const caseHeading = (page: Page) => page.getByRole('heading', { level: 2, name: /^第 0\d 案/ })
export const score = (page: Page) => page.getByRole('list', { name: '河勢' })
export const marks = (page: Page) => page.getByRole('list', { name: '河圖痕跡' })
export const map = (page: Page) => page.getByRole('region', { name: '河圖', exact: true })

export const seals = (page: Page) => map(page).getByRole('button', { name: /^0\d[AB]/ })

export async function start(page: Page, name: '第一卷' | '第二卷' = '第一卷') {
  await page.goto('./')
  await slot(page, name).getByRole('button', { name: '開始新卷' }).click()
}

export const option = (page: Page, choice: string) =>
  page.getByRole('button', { name: choice === 'A' ? /^甲/ : /^乙/ })

/** Confirms each choice in order and waits until its seal is on the map. */
export async function decide(page: Page, path: string) {
  for (const choice of path) {
    // Opening a slot is asynchronous: count the seals only once its case is on screen.
    await expect(caseHeading(page)).toBeVisible()
    const before = await seals(page).count()
    await option(page, choice).click()
    await page.getByRole('dialog').getByRole('button', { name: '確認落筆' }).click()
    await expect(seals(page)).toHaveCount(before + 1)
  }
}
