import { readFile } from 'node:fs/promises'
import { expect, test, type Download, type Page } from '@playwright/test'
import { caseHeading, decide, map, marks, option, score, seals, slot, start } from './helpers'

const alert = (page: Page) => page.getByRole('alert')
const revision = (page: Page) => page.getByText(/存檔版本 \d+/)

/** Reads the raw record straight from IndexedDB, bypassing the game. */
const record = (page: Page, key: 's1' | 's2') =>
  page.evaluate(
    (key) =>
      new Promise<unknown>((resolve, reject) => {
        const request = indexedDB.open('tianji-duchuan')
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
          const get = request.result.transaction('slots').objectStore('slots').get(key)
          get.onsuccess = () => {
            request.result.close()
            resolve(get.result ?? null)
          }
        }
      }),
    key,
  )

async function plant(page: Page, key: 's1' | 's2', value: unknown) {
  await page.evaluate(
    ([key, value]) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('tianji-duchuan')
        request.onsuccess = () => {
          const tx = request.result.transaction('slots', 'readwrite')
          tx.objectStore('slots').put(value, key as string)
          tx.oncomplete = () => {
            request.result.close()
            resolve()
          }
          tx.onabort = () => reject(tx.error)
        }
      }),
    [key, value] as const,
  )
}

async function resume(page: Page, name: '第一卷' | '第二卷' = '第一卷') {
  await page.goto('./')
  await slot(page, name).getByRole('button', { name: /續讀|重看終章/ }).click()
}

async function saved(download: Promise<Download>) {
  const file = await download
  return { name: file.suggestedFilename(), bytes: await readFile(await file.path()) }
}

const upload = (page: Page, name: '第一卷' | '第二卷', content: string | Buffer) =>
  slot(page, name)
    .getByLabel(/匯入備份/)
    .setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(content) })

const backup = (path: string, extra: object = {}) =>
  JSON.stringify({
    schema: 1,
    chapter: 'duchuan-v1',
    moves: [...path].map((choice, i) => ({ turn: i + 1, choice })),
    ...extra,
  })

test('[T10] A stale tab cannot replace a newer decision', async ({ page, context }) => {
  // Given two tabs opened slot s1 at revision 2
  await start(page)
  await decide(page, 'AB')
  await expect(revision(page)).toHaveText(/存檔版本 2/)
  const second = await context.newPage()
  await resume(second)
  await expect(revision(second)).toHaveText(/存檔版本 2/)
  // When the first commits 03A and the second attempts 03B
  await decide(page, 'A')
  await option(second, 'B').click()
  await second.getByRole('button', { name: '確認落筆' }).click()
  // Then the second shows a reload action and error STALE
  await expect(alert(second)).toContainText('STALE')
  await expect(caseHeading(second)).toContainText('第 03 案')
  await alert(second).getByRole('button', { name: '重新讀取' }).click()
  // And reloading either shows 03A at revision 3
  await resume(page)
  for (const tab of [page, second]) {
    await expect(revision(tab)).toHaveText(/存檔版本 3/)
    await expect(seals(tab)).toHaveCount(3)
    await expect(map(tab).getByRole('button', { name: /^03A/ })).toBeVisible()
    await expect(alert(tab)).toHaveCount(0)
  }
})

test('[T10] Two tabs confirming at the same moment store exactly one decision', async ({ page, context }) => {
  // Given two tabs previewing different answers to the same decision
  await start(page)
  await decide(page, 'AB')
  const second = await context.newPage()
  await resume(second)
  await option(page, 'A').click()
  await option(second, 'B').click()
  // When both confirm together
  await Promise.all([page, second].map((tab) => tab.getByRole('button', { name: '確認落筆' }).click()))
  // Then one tab moved on, the other is told it is stale, and only one revision was added
  await expect.poll(async () => (await alert(page).count()) + (await alert(second).count())).toBe(1)
  const stored = await record(page, 's1')
  expect(stored).toMatchObject({ revision: 3 })
  expect((stored as { moves: unknown[] }).moves).toHaveLength(3)
})

test('[T11] Progress survives a reopen, a double click counts once and slots stay apart', async ({ page, context }) => {
  // Given AB is confirmed
  await start(page)
  await decide(page, 'AB')
  await page.close()
  // When the game is reopened
  const reopened = await context.newPage()
  await resume(reopened)
  // Then decision 03 and the egrets are back
  await expect(caseHeading(reopened)).toContainText('第 03 案')
  await expect(reopened.getByRole('region', { name: '回音' })).toContainText('白鷺')
  // When the same confirm button is clicked twice in a row
  await option(reopened, 'A').click()
  await reopened.getByRole('button', { name: '確認落筆' }).dblclick()
  await expect(seals(reopened)).toHaveCount(3)
  // Then only one decision and one revision were added
  await expect(caseHeading(reopened)).toContainText('第 04 案')
  await expect(revision(reopened)).toHaveText(/存檔版本 3/)
  // And s2 is untouched, and writing s2 leaves s1 alone
  expect(await record(reopened, 's2')).toBeNull()
  const before = await record(reopened, 's1')
  await start(reopened, '第二卷')
  await decide(reopened, 'B')
  expect(await record(reopened, 's1')).toEqual(before)
})

for (const failure of ['abort', 'quota'] as const) {
  test(`[T12] A failed write (${failure}) keeps the old record and retries once`, async ({ page }) => {
    // Given AB is stored and the next write will fail inside the real transaction
    await page.addInitScript(() => {
      const put = IDBObjectStore.prototype.put
      IDBObjectStore.prototype.put = function (...args) {
        const mode = (window as unknown as { failure?: string }).failure
        if (mode === 'quota') throw new DOMException('disk full', 'QuotaExceededError')
        const request = put.apply(this, args)
        if (mode === 'abort') this.transaction.abort()
        return request
      }
    })
    await start(page)
    await decide(page, 'AB')
    const before = await record(page, 's1')
    await page.evaluate((mode) => Object.assign(window, { failure: mode }), failure)
    // When 03A is confirmed
    await option(page, 'A').click()
    await page.getByRole('button', { name: '確認落筆' }).click()
    // Then the player is told, and neither the screen nor the record moved
    await expect(alert(page)).toContainText('SAVE_FAILED')
    await expect(caseHeading(page)).toContainText('第 03 案')
    await expect(seals(page)).toHaveCount(2)
    expect(await record(page, 's1')).toEqual(before)
    // When storage recovers and I retry
    await page.evaluate(() => Object.assign(window, { failure: undefined }))
    await alert(page).getByRole('button', { name: '重試' }).click()
    // Then exactly one decision is written
    await expect(caseHeading(page)).toContainText('第 04 案')
    await expect(revision(page)).toHaveText(/存檔版本 3/)
    await expect(alert(page)).toHaveCount(0)
  })
}

test('[T12] A corrupt record is reported, downloadable and never reset on its own', async ({ page }) => {
  // Given s1 holds a record with a gap in its turns
  await page.goto('./')
  await expect(slot(page, '第一卷')).toContainText('空卷')
  const broken = { schema: 1, chapter: 'duchuan-v1', revision: 4, moves: [{ turn: 2, choice: 'A' }] }
  await plant(page, 's1', broken)
  // When the game opens
  await page.reload()
  const card = slot(page, '第一卷')
  // Then the fault is named, play is not offered and the original can be downloaded
  await expect(card).toContainText('CORRUPT')
  await expect(card.getByRole('button', { name: /開始新卷|續讀/ })).toHaveCount(0)
  const download = page.waitForEvent('download')
  await card.getByRole('button', { name: '下載原檔' }).click()
  expect(JSON.parse((await saved(download)).bytes.toString('utf8'))).toEqual(broken)
  expect(await record(page, 's1')).toEqual(broken)
  await expect(slot(page, '第二卷')).toContainText('空卷')
  // And only an explicit, confirmed restore replaces it
  await upload(page, '第一卷', backup('AB'))
  await page.getByRole('dialog').getByRole('button', { name: '確認取代' }).click()
  await expect(card).toContainText('已落 2 案')
  expect(await record(page, 's1')).toMatchObject({ revision: 5 })
})

test('[T12] Unreadable storage offers a retry instead of an empty slot', async ({ page }) => {
  await page.addInitScript(() => {
    const open = IDBFactory.prototype.open
    IDBFactory.prototype.open = function (...args) {
      if (!(window as unknown as { healed?: boolean }).healed) throw new DOMException('blocked', 'SecurityError')
      return open.apply(this, args)
    }
  })
  await page.goto('./')
  await expect(alert(page)).toContainText('LOAD_FAILED')
  await expect(page.getByRole('button', { name: '開始新卷' })).toHaveCount(0)
  await page.evaluate(() => Object.assign(window, { healed: true }))
  await alert(page).getByRole('button', { name: '重試' }).click()
  await expect(page.getByRole('button', { name: '開始新卷' })).toHaveCount(2)
  await expect(alert(page)).toHaveCount(0)
})

test('[T13] Rejected files leave the slot exactly as it was', async ({ page }) => {
  // Given s1 holds AB
  await start(page)
  await decide(page, 'AB')
  await page.goto('./')
  const before = await record(page, 's1')
  const valid = backup('A')
  const bad: [string, string][] = [
    [valid.slice(0, 30), 'BAD_JSON'],
    [valid.padEnd(64 * 1024 + 1, ' '), 'TOO_LARGE'],
    [valid.replace('"schema":1', '"schema":9'), 'BAD_VERSION'],
    [valid.replace(']', ',{"turn":1,"choice":"B"}]'), 'BAD_FORMAT'],
    [backup('A', { slot: 's1' }), 'BAD_FORMAT'],
    [backup('C'), 'BAD_FORMAT'],
  ]
  for (const [content, code] of bad) {
    // When a bad file is chosen, Then it is refused without a replace dialog
    await upload(page, '第一卷', content)
    await expect(alert(page)).toContainText(code)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    expect(await record(page, 's1')).toEqual(before)
  }
  // And the largest legal file is still offered
  await upload(page, '第一卷', valid.padEnd(64 * 1024, ' '))
  await expect(page.getByRole('dialog')).toContainText('已落 1 案')
  await expect(alert(page)).toHaveCount(0)
})

test('[T14] Restore into the other slot after an explicit confirmation', async ({ page }) => {
  // Given s1 is finished with the side case read, and s2 holds B
  await start(page)
  await decide(page, 'ABAABA')
  await page.getByRole('region', { name: '查舊案' }).getByRole('button', { name: /渡口倉門/ }).click()
  await expect(revision(page)).toHaveText(/存檔版本 7/)
  const text = page.waitForEvent('download')
  await page.getByRole('button', { name: '下載編年史' }).click()
  const chronicle = await saved(text)
  expect(chronicle.name).toMatch(/\.txt$/)
  expect(new TextDecoder('utf-8', { fatal: true }).decode(chronicle.bytes)).toContain('水歸故道')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '下載備份' }).click()
  const file = await saved(download)
  expect(file.bytes.toString('utf8')).not.toMatch(/revision|s1|s2/)
  await start(page, '第二卷')
  await decide(page, 'B')
  await page.goto('./')
  const before = await record(page, 's2')
  // When I preview the restore and cancel
  await upload(page, '第二卷', file.bytes)
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('已落 1 案')
  await expect(dialog).toContainText('已落 6 案')
  const safety = page.waitForEvent('download')
  await dialog.getByRole('button', { name: '先備份現有存檔' }).click()
  expect(JSON.parse((await saved(safety)).bytes.toString('utf8')).moves).toEqual([{ turn: 1, choice: 'B' }])
  await dialog.getByRole('button', { name: '取消' }).click()
  // Then s2 is unchanged
  expect(await record(page, 's2')).toEqual(before)
  // When I confirm
  await upload(page, '第二卷', file.bytes)
  await dialog.getByRole('button', { name: '確認取代' }).click()
  // Then s2 holds the same world at its own next revision
  await expect(slot(page, '第二卷')).toContainText('水歸故道')
  await slot(page, '第二卷').getByRole('button', { name: '重看終章' }).click()
  await expect(revision(page)).toHaveText(/存檔版本 2/)
  await expect(score(page)).toHaveText(/水脈\s*4\s*通路\s*2\s*記憶\s*0/)
  await expect(page.getByRole('button', { name: /渡口倉門.*已讀/ }).first()).toBeVisible()
  expect(await record(page, 's1')).toMatchObject({ revision: 7 })
})

test('[T14] Replaying in a full slot asks before it clears anything', async ({ page }) => {
  // Given both slots are in use and s1 is finished
  await start(page, '第二卷')
  await decide(page, 'B')
  await start(page)
  await decide(page, 'AAAAAA')
  const before = await record(page, 's2')
  // When I ask to play again in the other slot and cancel
  await page.getByRole('button', { name: '在第二卷重新開始' }).click()
  await expect(page.getByRole('dialog')).toContainText('已落 1 案')
  await page.getByRole('button', { name: '取消' }).click()
  expect(await record(page, 's2')).toEqual(before)
  // When I confirm, Then a new chronicle opens in s2 and s1 stays finished
  await page.getByRole('button', { name: '在第二卷重新開始' }).click()
  await page.getByRole('button', { name: '確認取代' }).click()
  await expect(caseHeading(page)).toContainText('第 01 案')
  await expect(revision(page)).toHaveText(/第二卷，存檔版本 2/)
  expect(await record(page, 's1')).toMatchObject({ revision: 6 })
})

test('[T15] Compare the first difference between two slots', async ({ page }) => {
  // Given AAAAAA in s1 and BBBBBB in s2
  await page.goto('./')
  const load = async (name: '第一卷' | '第二卷', path: string) => {
    await upload(page, name, backup(path))
    await page.getByRole('dialog').getByRole('button', { name: /確認(匯入|取代)/ }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  await expect(page.getByRole('button', { name: '比較兩卷' })).toHaveCount(0)
  await load('第一卷', 'AAAAAA')
  await load('第二卷', 'BBBBBB')
  const open = () => page.getByRole('button', { name: '比較兩卷' }).click()
  const dialog = page.getByRole('dialog')
  // When compared, Then 01 is the first difference with both traces
  await open()
  await expect(dialog).toContainText('第 01 案')
  await expect(dialog).toContainText('蘆根浸水，舊橋基仍空著')
  await expect(dialog).toContainText('藥車過橋，舊汊長出雜草')
  await dialog.getByRole('button', { name: '關閉' }).click()
  // And identical chronicles show no difference
  await load('第二卷', 'AAAAAA')
  await open()
  await expect(dialog).toContainText('沒有差異')
  await dialog.getByRole('button', { name: '關閉' }).click()
  // And a shorter prefix is marked unfinished
  await load('第二卷', 'AA')
  await open()
  await expect(dialog).toContainText(/第二卷.*第 03 案.*尚未完成/)
})

test('[T24] The amended record survives a reopen and a restore to the other slot', async ({ page }) => {
  // Given a finished chronicle with the timber traced
  await start(page)
  await decide(page, 'AAAAAA')
  const inquiry = page.getByRole('region', { name: '查舊案' })
  for (const name of [/渡口倉門/, /水位石背/, /北岸舊棚/, '護棚']) await inquiry.getByRole('button', { name }).click()
  await expect(inquiry).toContainText('木料去向可考，調令者未詳')
  await expect(revision(page)).toHaveText(/存檔版本 10/)
  // Re-reading does not add a revision
  await inquiry.getByRole('button', { name: /渡口倉門/ }).click()
  await inquiry.getByRole('button', { name: /渡口倉門/ }).click()
  await expect(inquiry).toContainText('阿沅領訖')
  await expect(revision(page)).toHaveText(/存檔版本 10/)
  // When it is reopened and restored into s2
  await resume(page)
  await expect(inquiry).toContainText('木料去向可考，調令者未詳')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '下載備份' }).click()
  const file = await saved(download)
  await page.goto('./')
  await upload(page, '第二卷', file.bytes)
  await page.getByRole('button', { name: '確認匯入' }).click()
  await slot(page, '第二卷').getByRole('button', { name: '重看終章' }).click()
  // Then the evidence, the note, the ending and the six decisions are intact
  await expect(inquiry.getByText('已讀')).toHaveCount(3)
  await expect(inquiry).toContainText('木料去向可考，調令者未詳')
  await expect(page.getByRole('heading', { level: 2, name: '三聲同渡' })).toBeVisible()
  await expect(marks(page)).toHaveCount(0)
  await expect(page.getByRole('list', { name: '六案年表' }).getByRole('listitem')).toHaveCount(6)
})
