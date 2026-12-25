import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { caseHeading, decide, score, seals, slot } from './helpers'
import { serve } from './server'

const PREVIOUS = 'tests/fixtures/release-0.4.0'
const READY = '離線已就緒'

async function exportBackup(page: Page) {
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '下載備份' }).click()
  return readFile(await (await download).path())
}

async function restore(page: Page, name: '第一卷' | '第二卷', buffer: Buffer) {
  await slot(page, name)
    .getByLabel(/匯入備份/)
    .setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer })
  await page.getByRole('button', { name: '確認匯入' }).click()
}

test('[T21] Preserve the whole journey', async ({ page, context }) => {
  const site = await serve('dist')
  // Given a clean installation with offline readiness
  await page.goto(site.url)
  await expect(page.getByText(READY)).toBeVisible()
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  // When I confirm ABA, reload offline, then confirm ABA
  await decide(page, 'ABA')
  await context.setOffline(true)
  site.down = true
  await page.reload()
  await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
  await decide(page, 'ABA')
  // And I export s1 and restore it to s2
  const backup = await exportBackup(page)
  await page.getByRole('button', { name: '回到選卷' }).click()
  await restore(page, '第二卷', backup)
  // Then both slots show W with score 4/2/0, six marks and four echoes
  for (const name of ['第一卷', '第二卷'] as const) {
    await slot(page, name).getByRole('button', { name: '重看終章' }).click()
    await expect(page.getByRole('heading', { level: 2, name: '水歸故道' })).toBeVisible()
    await expect(score(page)).toHaveText(/水脈\s*4\s*通路\s*2\s*記憶\s*0/)
    const chronicle = page.getByRole('list', { name: '六案年表' })
    await expect(chronicle.getByRole('listitem')).toHaveCount(6)
    await expect(chronicle.getByText(/^(興埠四十年|回水百年)：/)).toHaveCount(4)
    await page.getByRole('button', { name: '回到選卷' }).click()
  }
  await site.stop()
})

test('[T22] Upgrade from the previous build and roll back without losing a record', async ({ page }) => {
  const site = await serve(PREVIOUS)
  const footer = page.getByRole('contentinfo')
  const candidate = JSON.parse(await readFile('package.json', 'utf8')).version as string
  expect(candidate).not.toBe('0.4.0')

  const replaysBoth = async () => {
    await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
    await expect(caseHeading(page)).toContainText('第 03 案')
    await expect(page.getByRole('region', { name: '回音' })).toContainText('白鷺')
    await expect(seals(page)).toHaveCount(2)
    await page.getByRole('button', { name: '回到選卷' }).click()
    await slot(page, '第二卷').getByRole('button', { name: '重看終章' }).click()
    await expect(page.getByRole('heading', { level: 2, name: '三聲同渡' })).toBeVisible()
    await expect(seals(page)).toHaveCount(6)
    await page.getByRole('button', { name: '回到選卷' }).click()
  }
  const move = async (dir: string, version: string) => {
    site.dir = dir
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.update())
    await page.getByRole('button', { name: '切換到新版' }).click()
    await expect(footer).toContainText(`版本 ${version}`)
    await expect(footer).toContainText(READY)
  }

  // Given the previous build holds AB in s1 and a finished chronicle in s2
  await page.goto(site.url)
  await expect(footer).toContainText('版本 0.4.0')
  await expect(footer).toContainText(READY)
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'AB')
  await page.getByRole('button', { name: '回到選卷' }).click()
  await slot(page, '第二卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'AAAAAA')
  await page.getByRole('button', { name: '回到選卷' }).click()
  // When the candidate replaces it, Then both samples replay
  await move('dist', candidate)
  await replaysBoth()
  // When the previous build is put back, Then both samples still replay
  await move(PREVIOUS, '0.4.0')
  await replaysBoth()
  await site.stop()
})

test('[T23] The production build matches its asset register', () => {
  // The script exits non-zero and names every gap when a file, package or right is unaccounted for
  const report = execFileSync('node', ['scripts/audit-assets.ts'], { encoding: 'utf8' })
  expect(report).toContain('0 problems')
})
