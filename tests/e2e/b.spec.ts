import { cpSync, mkdtempSync } from 'node:fs'
import { appendFile, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import {
  backup, bothRaw, caseHeading, chronicle, decide, expectStored, gateWrites, option, plant, record, slot, start, upload,
} from './helpers'
import { serve } from './server'

type Name = '第一卷' | '第二卷'
const dialog = (page: Page) => page.getByRole('dialog')
const alert = (page: Page) => page.getByRole('alert')
const press = (page: Page, name: string) => dialog(page).getByRole('button', { name, exact: true }).click()

/** A stored record as the game itself writes it. */
const stored = (path: string, revision: number, extra: object = {}) => ({
  inquiry: { seen: [], theory: 'unsure' },
  ...(JSON.parse(backup(path)) as object),
  ...extra,
  revision,
})
const AMENDED = { inquiry: { seen: ['ledger', 'log', 'rubbing'], theory: 'sale' } }

/** Two known records, one of them finished and with the side case amended. */
async function given(page: Page, s1: unknown, s2: unknown) {
  await page.goto('./')
  await expect(slot(page, '第一卷')).toContainText('空卷')
  if (s1) await plant(page, 's1', s1)
  if (s2) await plant(page, 's2', s2)
  await page.reload()
  await expect(page.getByRole('region', { name: /^第[一二]卷$/ })).toHaveCount(2)
}
async function manage(page: Page, name: Name) {
  await slot(page, name).getByText('管理存檔', { exact: true }).click()
}
async function askToClear(page: Page, name: Name) {
  await manage(page, name)
  await slot(page, name).getByRole('button', { name: '清成空卷' }).click()
  await expect(dialog(page)).toBeVisible()
}
async function textOf(page: Page, button: string) {
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: button }).click()
  return readFile(await (await download).path())
}

test("[T10-B1] A stale clear cannot erase another tab's work", async ({ page, context }) => {
  // Given slot one holds AB at revision 2 and tab A previews a clear
  await given(page, null, stored('ABBAAB', 9, AMENDED))
  await start(page)
  await decide(page, 'AB')
  await page.goto('./')
  await expectStored(page, 's1', 2, 'AB')
  const second = JSON.stringify(await record(page, 's2'))
  await askToClear(page, '第一卷')
  await expect(dialog(page)).toContainText('已落 2 案')
  // When tab B stores the third decision B and tab A confirms
  const other = await context.newPage()
  await other.goto('./')
  await slot(other, '第一卷').getByRole('button', { name: '續讀' }).click()
  await decide(other, 'B')
  await press(page, '確認清空第一卷')
  // Then the stored path is ABB at revision 3 and tab A shows STALE
  await expect(alert(page)).toContainText('STALE')
  await expect(alert(page)).toContainText('另一頁已修改')
  await expectStored(page, 's1', 3, 'ABB')
  // And the second slot remains byte-for-byte unchanged
  expect(JSON.stringify(await record(page, 's2'))).toBe(second)
  // And reading again shows the newer chronicle without repeating the clear
  await alert(page).getByRole('button', { name: '重新讀取' }).click()
  await expect(slot(page, '第一卷')).toContainText('已落 3 案')
  await expect(alert(page)).toHaveCount(0)
  await expectStored(page, 's1', 3, 'ABB')
})

test('[T11-B5] While a decision is being recorded nothing else can start or leave', async ({ page }) => {
  const write = await gateWrites(page)
  await start(page)
  // Given a confirmed decision whose transaction is still open
  await write({ hold: true })
  await option(page, 'A').press('Enter')
  await dialog(page).getByRole('button', { name: '確認落筆' }).press('Enter')
  await expect(page.getByText('記錄中')).toHaveCount(1)
  // Then the case has not moved, success is not claimed and the keyboard stays where it was
  await expect(caseHeading(page)).toContainText('第 01 案')
  await expect(page.getByText('已記錄')).toHaveCount(0)
  await expect(option(page, 'A')).toBeFocused()
  // When I try the other answer, the same answer again, and the way out
  await option(page, 'B').click({ force: true })
  await expect(dialog(page)).toHaveCount(0)
  await option(page, 'A').press('Enter')
  await expect(dialog(page)).toHaveCount(0)
  await page.getByRole('button', { name: '回到選卷' }).click({ force: true })
  await expect(caseHeading(page)).toContainText('第 01 案')
  // Then only the first confirmation counts, and no question about the next case is already open
  await write({ hold: false })
  await expect(caseHeading(page)).toContainText('第 02 案')
  await expect(caseHeading(page)).toBeFocused()
  await expect(dialog(page)).toHaveCount(0)
  await expect(page.getByText('記錄中')).toHaveCount(0)
  await expect(page.getByText('已記錄')).toHaveCount(1)
  await expectStored(page, 's1', 1, 'A')
})

test('[T11-B5] A slow way out does not carry me off while a later decision is being recorded', async ({ page }) => {
  // Given a slot that is slow to read when I ask to leave
  await page.addInitScript(() => {
    const open = IDBFactory.prototype.open
    IDBFactory.prototype.open = function (...args) {
      const request = open.apply(this, args)
      const state = window as unknown as { gate?: Promise<void> }
      const { gate } = state
      if (!gate) return request
      let answer: ((event: Event) => void) | undefined
      Object.defineProperty(request, 'onsuccess', { set: (handler) => (answer = handler) })
      request.addEventListener('success', (event) => void gate.then(() => answer?.call(request, event)))
      return request
    }
  })
  const write = await gateWrites(page)
  await start(page)
  await page.evaluate(() => {
    const gate = new Promise<void>((release) => Object.assign(window, { release }))
    Object.assign(window, { gate })
  })
  await page.getByRole('button', { name: '回到選卷' }).click()
  await expect(page.getByText('讀取中')).toHaveCount(1)
  // When I confirm a decision instead, and the slow reading then finishes first
  await page.evaluate(() => Object.assign(window, { gate: undefined }))
  await write({ hold: true })
  await option(page, 'A').click()
  await press(page, '確認落筆')
  await expect(page.getByText('記錄中')).toHaveCount(1)
  await page.evaluate(() => (window as unknown as { release: () => void }).release())
  await page.evaluate(() => new Promise((done) => setTimeout(done, 200)))
  // Then I am still at the case I answered, and I see it recorded
  await expect(caseHeading(page)).toContainText('第 01 案')
  await write({ hold: false })
  await expectStored(page, 's1', 1, 'A')
  // The old reading waits behind the write, so give it time to finish before looking
  await page.evaluate(() => new Promise((done) => setTimeout(done, 300)))
  await expect(caseHeading(page)).toContainText('第 02 案')
})

test('[T06-B11] Importing a longer chronicle is not announced as a decision', async ({ page }) => {
  // Given a slot holding A
  await given(page, stored('A', 1), null)
  // When a backup with exactly one more decision replaces it
  await upload(page, '第一卷', backup('AB'))
  await press(page, '確認取代第一卷')
  await expect(slot(page, '第一卷')).toContainText('已落 2 案')
  // Then no bell rings, on the opening sheet or inside the chronicle
  await expect(page.locator('[data-layer^="ring"]')).toHaveCount(0)
  await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
  await expect(caseHeading(page)).toContainText('第 03 案')
  await expect(page.locator('[data-layer^="ring"]')).toHaveCount(0)
})

test('[T11-B6] A version switch waits for the record to be written', async ({ page }) => {
  // Given a newer version that is completely installed
  const next = mkdtempSync(join(tmpdir(), 'duchuan-next-'))
  cpSync('dist', next, { recursive: true })
  await appendFile(join(next, 'sw.js'), '\n// a newer build\n')
  const site = await serve('dist')
  const write = await gateWrites(page)
  await page.goto(site.url)
  await expect(page.getByText('離線已就緒')).toBeVisible()
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  site.dir = next
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.update())
  const swap = page.getByRole('button', { name: '切換到新版' })
  await expect(swap).toBeVisible()
  await page.evaluate(() => Object.assign(window, { sameDocument: true }))
  // When I confirm a decision and press the switch before it is stored
  await write({ hold: true })
  await option(page, 'A').click()
  await press(page, '確認落筆')
  await expect(page.getByText('記錄中')).toHaveCount(1)
  await swap.click({ force: true })
  // Then the page stays until the write is done
  await write({ hold: false })
  await expect(caseHeading(page)).toContainText('第 02 案')
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true)
  // And switching then loses nothing
  await swap.click()
  await expect(slot(page, '第一卷')).toContainText('已落 1 案')
  await expectStored(page, 's1', 1, 'A')
  await site.stop()
})

test('[T11-B7] The player sees what happened last, not a revision number', async ({ page, context }) => {
  const banner = page.getByRole('banner')
  // Given a slot that has just been written
  await start(page)
  await decide(page, 'AB')
  await expect(page.getByText('已記錄。下次用這個瀏覽器，就能接著讀。')).toHaveCount(1)
  await expect(banner).toContainText('第一卷')
  await expect(banner).not.toContainText(/版本|\d/)
  await expectStored(page, 's1', 2, 'AB')
  // When I look at another tab and come back, Then the same case is waiting
  const other = await context.newPage()
  await other.goto('about:blank')
  await other.bringToFront()
  await page.bringToFront()
  await expect(caseHeading(page)).toContainText('第 03 案')
  // When I reload, Then the note is not repeated and the card names the last act and the next person
  await page.reload()
  const card = slot(page, '第一卷')
  await expect(card).toContainText('已落 2 案。上回，阿沅修了魚道。興埠四十年，末青正等你看堤頂。')
  await expect(page.getByText('已記錄')).toHaveCount(0)
  await expect(page.getByText(/存檔版本/)).toHaveCount(0)
  // And reading and backing up lead, while the risky tools wait behind one label
  await expect(card.getByRole('button', { name: '續讀' })).toBeVisible()
  await expect(card.getByRole('button', { name: '下載備份' })).toBeVisible()
  await expect(card.getByRole('button', { name: '清成空卷' })).toBeHidden()
  await manage(page, '第一卷')
  await expect(card.getByRole('button', { name: '清成空卷' })).toBeVisible()
  await expect(card.getByText('匯入備份')).toBeVisible()
  await expect(card.getByText('換裝置前先下載 JSON 備份。')).toBeVisible()
  // And an empty slot can still be filled directly
  await expect(slot(page, '第二卷').getByText('匯入備份')).toBeVisible()
  await expect(slot(page, '第二卷').getByText('管理存檔')).toHaveCount(0)
  await card.getByRole('button', { name: '續讀' }).click()
  await expect(caseHeading(page)).toContainText('第 03 案')
  await expectStored(page, 's1', 2, 'AB')
})

test('[T12-B8] A failed write offers the old record and never overwrites a newer one', async ({ page, context }) => {
  const write = await gateWrites(page)
  await given(page, stored('AB', 2), stored('B', 1))
  await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
  const before = await bothRaw(page)
  // Given a decision that could not be stored
  await write({ failure: true })
  await option(page, 'A').click()
  await press(page, '確認落筆')
  await expect(alert(page)).toContainText('SAVE_FAILED')
  await expect(alert(page)).toContainText('停在上次記錄')
  await expect(page.getByText(/記錄中|已記錄/)).toHaveCount(0)
  expect(await bothRaw(page)).toBe(before)
  // When I ask for the old file, Then it is the last record that was stored
  const file = JSON.parse((await textOf(page, '下載舊檔')).toString('utf8'))
  expect(file).toEqual({ ...JSON.parse(backup('AB')), inquiry: { seen: [], theory: 'unsure' } })
  // When another tab moves on before I retry, Then my old answer is refused
  await write({ failure: false })
  const other = await context.newPage()
  await other.goto('./')
  await slot(other, '第一卷').getByRole('button', { name: '續讀' }).click()
  await decide(other, 'B')
  await alert(page).getByRole('button', { name: '重試' }).click()
  await expect(alert(page)).toContainText('STALE')
  await expectStored(page, 's1', 3, 'ABB')
  await alert(page).getByRole('button', { name: '重新讀取' }).click()
  await expect(caseHeading(page)).toContainText('第 04 案')
  await expectStored(page, 's1', 3, 'ABB')
  await expectStored(page, 's2', 1, 'B')
})

test('[T12-B8] A clear or an import that fails to store leaves both slots alone', async ({ page }) => {
  const write = await gateWrites(page)
  await given(page, stored('ABA', 3), stored('AAAAAA', 8, AMENDED))
  const before = await bothRaw(page)
  // When a clear fails
  await write({ failure: true })
  await askToClear(page, '第一卷')
  await press(page, '確認清空第一卷')
  await expect(alert(page)).toContainText('SAVE_FAILED')
  await expect(slot(page, '第一卷')).toContainText('已落 3 案')
  expect(await bothRaw(page)).toBe(before)
  // And an import fails
  await upload(page, '第二卷', backup('B'))
  await press(page, '確認取代第二卷')
  await expect(alert(page)).toContainText('第二卷')
  await expect(slot(page, '第二卷')).toContainText('三聲同渡')
  expect(await bothRaw(page)).toBe(before)
  // Then one retry stores the import once, at the next revision of its own slot
  await write({ failure: false })
  await alert(page).getByRole('button', { name: '重試' }).click()
  await expect(slot(page, '第二卷')).toContainText('已落 1 案')
  await expect(slot(page, '第二卷').getByText('已記錄')).toBeVisible()
  await expectStored(page, 's2', 9, 'B')
  await expectStored(page, 's1', 3, 'ABA')
})

test('[T12-B9] A slot that cannot be read says so while the other one stays open', async ({ page }) => {
  await given(page, stored('AB', 2), stored('B', 1))
  const before = await bothRaw(page)
  // Given storage that answers for the second slot only
  await page.addInitScript(() => {
    const get = IDBObjectStore.prototype.get
    IDBObjectStore.prototype.get = function (key) {
      if (key === 's1' && !(window as unknown as { healed?: boolean }).healed) {
        throw new DOMException('damaged page', 'UnknownError')
      }
      return get.call(this, key)
    }
  })
  await page.reload()
  const card = slot(page, '第一卷')
  // Then the first is neither empty nor offered for play or replacement
  await expect(card).toContainText('暫時讀不到這一卷')
  await expect(card).not.toContainText('空卷')
  await expect(card.getByRole('button', { name: /開始新卷|續讀|清成空卷/ })).toHaveCount(0)
  await expect(card.getByLabel(/匯入備份/)).toHaveCount(0)
  await expect(alert(page)).toContainText('LOAD_FAILED')
  // And the second can be read on
  await slot(page, '第二卷').getByRole('button', { name: '續讀' }).click()
  await expect(caseHeading(page)).toContainText('第 02 案')
  await decide(page, 'A')
  await page.getByRole('button', { name: '回到選卷' }).click()
  await expect(card).toContainText('暫時讀不到這一卷')
  // When storage recovers and I retry on the slot itself, Then its record is untouched
  await page.evaluate(() => Object.assign(window, { healed: true }))
  await card.getByRole('button', { name: '重試' }).click()
  await expect(card).toContainText('已落 2 案')
  await expect(alert(page)).toHaveCount(0)
  expect(JSON.stringify(await record(page, 's1'))).toBe(JSON.stringify(JSON.parse(before)[0]))
  await expectStored(page, 's2', 2, 'BA')
})

test('[T12-B10] A damaged slot is handed over whole or the failure is admitted', async ({ page, context }) => {
  // Given a damaged record that no JSON file can hold
  await given(page, { schema: 1, chapter: 'duchuan-v1', revision: 4, moves: 12n }, stored('AB', 2))
  const raw = () => page.evaluate(() => new Promise<string>((resolve) => {
    indexedDB.open('tianji-duchuan').onsuccess = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      db.transaction('slots').objectStore('slots').getAll().onsuccess = (found) => {
        db.close()
        resolve(JSON.stringify((found.target as IDBRequest).result, (_, v) => (typeof v === 'bigint' ? `${v}n` : v)))
      }
    }
  }))
  const before = await raw()
  const card = slot(page, '第一卷')
  await expect(card).toContainText('CORRUPT')
  // When I ask for the original, Then I am told it could not be exported, and nothing is saved to disk
  let downloads = 0
  page.on('download', () => (downloads += 1))
  await card.getByRole('button', { name: '下載原檔' }).click()
  await expect(card.getByRole('alert')).toContainText('沒有下載')
  expect(downloads).toBe(0)
  // When I look at replacing it, Then the warning is loud and backing out keeps it
  await askToClear(page, '第一卷')
  await expect(dialog(page).locator('.fault')).toContainText('已損壞')
  await dialog(page).getByRole('button', { name: '先下載原檔' }).click()
  await expect(dialog(page)).toContainText('沒有下載')
  await expect(dialog(page).getByRole('button', { name: '確認清空第一卷' })).toBeVisible()
  await press(page, '取消')
  expect(await raw()).toBe(before)
  // When another tab repairs it and I retry, Then the chronicle is back without a reset
  const other = await context.newPage()
  await other.goto('./')
  await upload(other, '第一卷', backup('ABA'))
  await expect(dialog(other).locator('.fault')).toContainText('已損壞')
  await press(other, '確認取代第一卷')
  await expectStored(page, 's1', 5, 'ABA')
  await card.getByRole('button', { name: '重試' }).click()
  await expect(card).toContainText('已落 3 案')
  await expectStored(page, 's2', 2, 'AB')
})

test('[T13-B2] 65,536 bytes are offered, 65,537 are refused before a byte is read', async ({ page }) => {
  await page.addInitScript(() => {
    const read = Blob.prototype.arrayBuffer
    Object.assign(window, { reads: 0 })
    Blob.prototype.arrayBuffer = function () {
      ;(window as unknown as { reads: number }).reads += 1
      return read.call(this)
    }
  })
  await given(page, stored('AB', 2), stored('ABBAAB', 9, AMENDED))
  const before = await bothRaw(page)
  const reads = () => page.evaluate(() => (window as unknown as { reads: number }).reads)
  const file = (size: number) => Buffer.from(backup('B').padEnd(size, ' '))
  expect(file(65_537).byteLength).toBe(65_537)
  // When the file is one byte too long, Then it is refused unread
  await upload(page, '第一卷', file(65_537))
  await expect(alert(page)).toContainText('TOO_LARGE')
  await expect(dialog(page)).toHaveCount(0)
  expect(await reads()).toBe(0)
  expect(await bothRaw(page)).toBe(before)
  // When it fits exactly, Then both sides of the exchange are shown and Esc changes nothing
  await upload(page, '第一卷', file(65_536))
  await expect(dialog(page)).toContainText('已落 2 案')
  await expect(dialog(page)).toContainText('已落 1 案')
  await expect(alert(page)).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toHaveCount(0)
  expect(await bothRaw(page)).toBe(before)
  // When it is confirmed, Then the target takes its own next revision and the other slot is untouched
  await upload(page, '第一卷', file(65_536))
  await press(page, '確認取代第一卷')
  await expectStored(page, 's1', 3, 'B')
  expect(JSON.stringify(await record(page, 's2'))).toBe(JSON.stringify(JSON.parse(before)[1]))
})

test('[T14-B3] Clearing names its target, starts on cancel and says it is final', async ({ page }) => {
  await given(page, stored('ABAABA', 7), stored('B', 1))
  const before = await bothRaw(page)
  for (const leave of ['取消', 'Escape']) {
    await page.reload()
    await askToClear(page, '第一卷')
    // Then the target, what it holds, what replaces it and the way to keep it are all named
    await expect(dialog(page)).toHaveAccessibleName('清空第一卷')
    await expect(dialog(page)).toContainText('水歸故道')
    await expect(dialog(page)).toContainText(/換成\s*空卷/)
    await expect(dialog(page)).toContainText('無法復原')
    await expect(dialog(page).getByRole('button', { name: /先備份/ })).toBeVisible()
    await expect(dialog(page).getByRole('button', { name: '取消' })).toBeFocused()
    // When I press Enter or Esc right away, Then nothing is lost
    await page.keyboard.press(leave === 'Escape' ? 'Escape' : 'Enter')
    await expect(dialog(page)).toHaveCount(0)
    expect(await bothRaw(page)).toBe(before)
  }
  // When I confirm, Then an empty chronicle is stored at the next revision and focus is not lost
  await slot(page, '第一卷').getByRole('button', { name: '清成空卷' }).click()
  await press(page, '確認清空第一卷')
  await expect(slot(page, '第一卷')).toContainText('空卷')
  await expect(slot(page, '第一卷').getByText('已記錄')).toBeVisible()
  await expectStored(page, 's1', 8, '')
  await expectStored(page, 's2', 1, 'B')
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(false)
})

test('[T14-B3] Playing again in an empty slot starts at once', async ({ page }) => {
  await given(page, stored('ABAABA', 7), null)
  await slot(page, '第一卷').getByRole('button', { name: '重看終章' }).click()
  await page.getByRole('button', { name: '在第二卷重新開始' }).click()
  await expect(caseHeading(page)).toContainText('第 01 案')
  await expect(page.getByRole('banner')).toContainText('第二卷')
  await expect(dialog(page)).toHaveCount(0)
  await expectStored(page, 's1', 7, 'ABAABA')
  expect(await record(page, 's2')).toBeNull()
})

for (const [held, summary] of [['AB', '已落 2 案'], ['ABBAAB', '渡名長存']] as const) {
  test(`[T14-B3] Playing again over ${held} can be cancelled and never beats another tab`, async ({ page, context }) => {
    await given(page, stored('ABAABA', 7), stored(held, 4))
    await slot(page, '第一卷').getByRole('button', { name: '重看終章' }).click()
    const again = page.getByRole('button', { name: '在第二卷重新開始' })
    const before = await bothRaw(page)
    // When I cancel, by button or by Esc, Then both slots are as they were
    for (const key of ['Enter', 'Escape']) {
      await again.click()
      await expect(dialog(page)).toContainText(summary)
      await expect(dialog(page)).toContainText('從第 01 案開始')
      await expect(dialog(page).getByRole('button', { name: '取消' })).toBeFocused()
      await page.keyboard.press(key)
      await expect(dialog(page)).toHaveCount(0)
      expect(await bothRaw(page)).toBe(before)
    }
    // When the target is rewritten while I am still being asked, Then the replacement is refused
    await again.click()
    await expect(dialog(page)).toContainText(summary)
    const other = await context.newPage()
    await other.goto('./')
    await upload(other, '第二卷', backup('BBB'))
    await press(other, '確認取代第二卷')
    await expectStored(other, 's2', 5, 'BBB')
    await press(page, '確認取代第二卷')
    await expect(alert(page)).toContainText('STALE')
    await expect(page.getByRole('heading', { level: 2, name: '水歸故道' })).toBeVisible()
    await expectStored(page, 's2', 5, 'BBB')
    // When I read it again and confirm what is really there, Then a new chronicle opens
    await alert(page).getByRole('button', { name: '重新讀取' }).click()
    await expect(alert(page)).toHaveCount(0)
    await again.click()
    await expect(dialog(page)).toContainText('已落 3 案')
    await press(page, '確認取代第二卷')
    await expect(caseHeading(page)).toContainText('第 01 案')
    await expectStored(page, 's2', 6, '')
    await expectStored(page, 's1', 7, 'ABAABA')
  })
}

test('[T24-B4] A finished chronicle with a changed verdict is restored whole, and text is not a backup', async ({ page }) => {
  // Given a finished chronicle whose verdict was changed after all three items were read
  await given(page, null, stored('AB', 5))
  await start(page)
  await decide(page, 'ABBAAB')
  const inquiry = page.getByRole('region', { name: '查舊案' })
  for (const name of [/渡口倉門/, /水位石背/, /北岸舊棚/]) await inquiry.getByRole('button', { name }).click()
  await inquiry.getByRole('button', { name: '護棚' }).click()
  await expect(inquiry).toContainText('木料去向可考，調令者未詳')
  await inquiry.getByRole('button', { name: '私售' }).click()
  await expect(inquiry).toContainText('年表註記：尚待查證')
  await expectStored(page, 's1', 11, 'ABBAAB')
  const ending = () => page.locator('.closing').innerText()
  const told = await ending()
  const text = await textOf(page, '下載編年史')
  const file = await textOf(page, '下載備份')
  await page.getByRole('button', { name: '回到選卷' }).click()
  // When the text is offered as a backup, Then it is refused and nothing changes
  const before = await bothRaw(page)
  await upload(page, '第二卷', text)
  await expect(alert(page)).toContainText('BAD_JSON')
  await expect(dialog(page)).toHaveCount(0)
  expect(await bothRaw(page)).toBe(before)
  // When the backup is restored into the other slot
  await upload(page, '第二卷', file)
  await expect(dialog(page)).toContainText('已落 2 案')
  await expect(dialog(page)).toContainText('渡名長存')
  await press(page, '確認取代第二卷')
  await expectStored(page, 's2', 6, 'ABBAAB')
  // Then the source is untouched and the copy keeps every reading and the last verdict
  expect(JSON.stringify(await record(page, 's1'))).toBe(JSON.stringify(JSON.parse(before)[0]))
  expect(await record(page, 's2')).toMatchObject({ inquiry: { seen: ['ledger', 'log', 'rubbing'], theory: 'sale' } })
  await slot(page, '第二卷').getByRole('button', { name: '重看終章' }).click()
  expect(await ending()).toBe(told)
  await expect(inquiry.getByRole('button', { name: '私售' })).toHaveAttribute('aria-pressed', 'true')
  // And its text chronicle is the same file, which says what the screen says
  const copy = (await textOf(page, '下載編年史')).toString('utf8')
  expect(copy).toBe(text.toString('utf8'))
  for (const line of await page.locator('.closing p').allInnerTexts()) expect(copy).toContain(line)
  const rows = await chronicle(page).getByRole('listitem').locator('p:first-of-type').allInnerTexts()
  expect(rows).toHaveLength(6)
  for (const row of rows) expect(copy).toContain(`痕跡：${row.replace(/。$/, '')}`)
  expect(copy).toMatch(/推論：私售\n註記：尚待查證/)
})
