import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import {
  backup, caseHeading, chronicle, decide, doubleText, expectStored, gateWrites, map, option, score, seals, slot, start,
  tabKey, upload,
} from './helpers'
import { serve } from './server'

// The wording is copied from the v1.1 acceptance book, page 20.
const PREPARING = '離線資料還沒備妥，請保持連線。'
const NOT_READY = '這次沒有備妥。連線時仍可遊玩。'
const READY = '離線已就緒。清除網站資料仍會影響進度，請下載備份。'
const UNKNOWN = '暫時無法確認離線狀態。'

const dialog = (page: Page) => page.getByRole('dialog')
const line = (page: Page, text: string) => page.getByRole('contentinfo').getByText(text, { exact: true })
const strip = (page: Page) => page.getByRole('button', { name: /展開全圖/ })

/** Lets a test keep every question to a service worker unanswered, and deliver them later. */
const muteWorkers = (page: Page) =>
  page.addInitScript(() => {
    const send = ServiceWorker.prototype.postMessage as (this: ServiceWorker, ...args: unknown[]) => void
    const queue: (() => void)[] = []
    const state = Object.assign(window, { muted: true, speak: () => queue.splice(0).forEach((deliver) => deliver()) })
    ServiceWorker.prototype.postMessage = function (this: ServiceWorker, ...args: unknown[]) {
      if (state.muted) queue.push(() => send.apply(this, args))
      else send.apply(this, args)
    }
  })
const speak = (page: Page) =>
  page.evaluate(() => {
    const state = window as unknown as { muted: boolean; speak: () => void }
    state.muted = false
    state.speak()
  })

/** Everything a sighted player on a narrow screen could not reach by scrolling down. */
const lostSideways = (page: Page) =>
  page.evaluate(() => {
    const top = [...document.querySelectorAll('dialog[open]')].at(-1) ?? document.body
    const width = document.documentElement.clientWidth
    const lost = [...top.querySelectorAll('button, summary, .file, p, h1, h2, h3, li, dt, dd')]
      // The enlarged map may be moved inside its own frame, the page may not.
      .filter((node) => node.checkVisibility() && !node.closest('.map'))
      .filter((node) => {
        const { left, right } = node.getBoundingClientRect()
        const cut = getComputedStyle(node).display !== 'inline' && node.scrollWidth > node.clientWidth + 1
        return left < -0.5 || right > width + 0.5 || cut
      })
      .map((node) => node.textContent?.trim().slice(0, 20))
    if (document.documentElement.scrollWidth > width) lost.push(`page ${document.documentElement.scrollWidth} > ${width}`)
    if (top !== document.body && top.scrollWidth > top.clientWidth) lost.push(`dialog ${top.scrollWidth} > ${top.clientWidth}`)
    return lost
  })

/** Nine targets of the opened map: size, overlap, and whether each glyph stays inside its own seal. */
const targets = (page: Page) =>
  map(page).evaluate((node) => {
    const box = (item: Element) => item.getBoundingClientRect()
    const all = [...node.querySelectorAll('button')].map((button) => ({ name: button.getAttribute('aria-label') ?? '', button }))
    const faults: string[] = []
    const frame = box(node)
    for (const [i, { name, button }] of all.entries()) {
      const a = box(button)
      if (a.width < 44 || a.height < 44) faults.push(`${name} is ${a.width} x ${a.height}`)
      if (a.left < frame.left - 1 || a.right > frame.right + 1) faults.push(`${name} leaves the map`)
      const seal = button.firstElementChild
      // One line of text per element, so the font sizes add up to the height the glyphs need
      const needed = seal ? [seal, ...seal.children].reduce((sum, item) => sum + parseFloat(getComputedStyle(item).fontSize), 0) : 99
      if (needed > (seal ? box(seal).height : 0)) faults.push(`${name} needs ${needed} px of height in its seal`)
      for (const other of all.slice(i + 1)) {
        const b = box(other.button)
        const [dx, dy] = [Math.min(a.right, b.right) - Math.max(a.left, b.left), Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)]
        if (dx > 0.5 && dy > 0.5) faults.push(`${name} covers ${other.name}`)
      }
    }
    return { count: all.length, faults }
  })

// Width and enlargement are checked apart, as the acceptance book asks.
for (const { name, size, large } of [
  { name: '320 px', size: { width: 320, height: 640 }, large: false },
  { name: 'doubled text', size: { width: 360, height: 800 }, large: true },
]) {
  test(`[T19-C1] At ${name} every word, cost and button can be read without scrolling sideways`, async ({ page }) => {
    await page.setViewportSize(size)
    const whole = async (where: string) => expect(await lostSideways(page), where).toEqual([])
    await page.goto('./')
    await expect(slot(page, '第一卷')).toContainText('空卷')
    if (large) await doubleText(page)
    await whole('opening')
    await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
    await expect(caseHeading(page)).toBeVisible()
    await whole('case 01')
    await decide(page, 'AB')
    await whole('case 03')
    for (const choice of ['A', 'B']) {
      await option(page, choice).click()
      await whole(`preview ${choice}`)
      // The cost and both answers can be brought fully into view by scrolling down
      for (const item of [dialog(page).locator('p').first(), dialog(page).getByRole('button', { name: '確認落筆' })]) {
        await item.scrollIntoViewIfNeeded()
        await expect(item).toBeInViewport({ ratio: 1 })
      }
      await dialog(page).getByRole('button', { name: '取消' }).click()
    }
    await decide(page, 'AABA')
    await whole('ending')
    // The small map is one way in, not nine crowded targets
    await expect(strip(page)).toHaveCount(1)
    await expect(strip(page).locator('button, a, [tabindex]')).toHaveCount(0)
    await strip(page).click()
    await expect(seals(page)).toHaveCount(6)
    await whole('full map')
    expect(await targets(page)).toEqual({ count: 9, faults: [] })
    await seals(page).last().click()
    await expect(dialog(page).last()).toContainText('第 06 案')
    await whole('source')
    await dialog(page).last().getByRole('button', { name: '關閉' }).click()
    await page.getByRole('button', { name: '收起全圖' }).click()
    // What the map shows can also be reached as words
    await expect(chronicle(page).getByRole('button')).toHaveCount(6)
    await expect(page.getByRole('region', { name: '查舊案' }).getByRole('button', { name: /渡口倉門|水位石背|北岸舊棚/ })).toHaveCount(3)
    await page.goto('./')
    if (large) await doubleText(page)
    await slot(page, '第一卷').getByText('管理存檔').click()
    await whole('managing a full slot')
    await slot(page, '第一卷').getByRole('button', { name: '清成空卷' }).click()
    await whole('clearing')
  })
}

test('[T19-C2] On a wide screen map and text tell the same case and nothing is covered', async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const setWrites = await gateWrites(page)
  const shot = (name: string) => page.screenshot({ path: info.outputPath(`${name}.png`) })
  const tidy = async (where: string) => {
    const faults = await page.evaluate(() => {
      const box = (node: Element | null) => node?.getBoundingClientRect() ?? new DOMRect()
      const [chart, panel] = [box(document.querySelector('.map.beside')), box(document.querySelector('.panel'))]
      const found: string[] = []
      if (chart.right > panel.left) found.push('map and text overlap')
      if (Math.abs(chart.top - panel.top) > 40) found.push(`columns start ${Math.abs(chart.top - panel.top)} px apart`)
      const list = box(document.querySelector('.trace-list'))
      for (const button of document.querySelectorAll('.panel button, .map button, .panel summary')) {
        const b = box(button)
        if (b.width && list.width && b.left < list.right && b.right > list.left && b.top < list.bottom && b.bottom > list.top) {
          found.push(`the chronicle covers ${button.textContent}`)
        }
      }
      return found
    })
    expect(faults, where).toEqual([])
  }
  await start(page)
  for (const [turn, choice] of [...'ABAABA'].entries()) {
    await expect(caseHeading(page)).toContainText(`第 0${turn + 1} 案`)
    await expect(seals(page)).toHaveCount(turn)
    await tidy(`case ${turn + 1}`)
    if (turn === 0 || turn === 2) await shot(`case-0${turn + 1}`)
    await decide(page, choice)
  }
  await expect(seals(page)).toHaveCount(6)
  await tidy('ending')
  await shot('ending')
  // A long restore preview stays inside the window and scrolls by itself
  await page.setViewportSize({ width: 1440, height: 320 })
  await page.getByRole('button', { name: '回到選卷' }).click()
  await slot(page, '第一卷').getByText('管理存檔').click()
  await upload(page, '第一卷', backup('BB'))
  const box = await dialog(page).boundingBox()
  expect(box?.y ?? -1).toBeGreaterThanOrEqual(0)
  expect((box?.y ?? 0) + (box?.height ?? 999)).toBeLessThanOrEqual(320)
  const confirm = dialog(page).getByRole('button', { name: /^確認取代/ })
  await confirm.scrollIntoViewIfNeeded()
  await expect(confirm).toBeInViewport({ ratio: 1 })
  await page.setViewportSize({ width: 1440, height: 900 })
  await shot('restore-preview')
  await dialog(page).getByRole('button', { name: '取消' }).click()
  // A failed write is told above both columns
  await slot(page, '第二卷').getByRole('button', { name: '開始新卷' }).click()
  await setWrites({ failure: true })
  await option(page, 'A').click()
  await dialog(page).getByRole('button', { name: '確認落筆' }).click()
  await expect(page.getByRole('alert')).toContainText('SAVE_FAILED')
  await tidy('failed write')
  await shot('failed-write')
})

test('[T19-C3] Closing a box leads back to what opened it, by mouse as well', async ({ page }) => {
  await start(page)
  await decide(page, 'AB')
  for (const [open, close] of [
    [option(page, 'A'), '取消'],
    [option(page, 'B'), '取消'],
    [page.getByRole('region', { name: '回音' }).getByRole('button'), '關閉'],
    [seals(page).first(), '關閉'],
    [page.getByRole('list', { name: '河圖痕跡' }).getByRole('button').last(), '關閉'],
  ] as const) {
    await open.click()
    await dialog(page).getByRole('button', { name: close }).click()
    await expect(dialog(page)).toHaveCount(0)
    await expect(open).toBeFocused()
  }
})

test('[T19-C4] By keyboard a wrong file is explained, a right one restored, and the chronicle read', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await expect(slot(page, '第一卷')).toContainText('空卷')
  /** Tabs on until the wanted control has the focus; each stop on the way must be visible and ringed. */
  const tabTo = async (name: RegExp) => {
    for (let i = 0; i < 60; i += 1) {
      const stop = await page.evaluate(() => {
        const item = document.activeElement as HTMLElement
        const shown = item.closest('.file') ?? item
        const { top, bottom, width } = shown.getBoundingClientRect()
        return {
          name: item.getAttribute('aria-label') ?? shown.textContent?.trim() ?? '',
          body: item === document.body || item.tabIndex < 0,
          ring: getComputedStyle(shown).outlineStyle,
          seen: width > 0 && bottom > 0 && top < innerHeight,
        }
      })
      if (!stop.body) expect(stop, stop.name).toMatchObject({ ring: 'solid', seen: true })
      if (!stop.body && name.test(stop.name)) return
      await page.keyboard.press(tabKey(browserName))
    }
    throw new Error(`Tab never reached ${name}`)
  }
  // Kept on throughout: switched on only at the key press, a slow browser can get the key first and open its own window.
  page.on('filechooser', () => {})
  const pick = async (content: string) => {
    await tabTo(/^匯入備份/)
    const chooser = page.waitForEvent('filechooser')
    await page.keyboard.press('Space')
    await (await chooser).setFiles({ name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(content) })
  }
  // A file that is not a backup is refused in words, next to the slot it was meant for
  await pick('{')
  await expect(slot(page, '第一卷').getByRole('alert')).toContainText('沒有匯入')
  await pick(backup('ABAABA'))
  await expect(dialog(page)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toHaveCount(0)
  await expect(slot(page, '第一卷')).toContainText('空卷')
  await pick(backup('ABAABA'))
  await tabTo(/^確認匯入/)
  await page.keyboard.press('Enter')
  await expect(slot(page, '第一卷')).toContainText('水歸故道')
  // Then the ending, its chronicle and a source are all reached with Tab, Enter and Esc
  await tabTo(/^重看終章/)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { level: 2, name: '水歸故道' })).toBeVisible()
  await tabTo(/^04A 甲/)
  await page.keyboard.press('Enter')
  await expect(dialog(page)).toContainText('第 04 案')
  await page.keyboard.press('Escape')
  await expect(dialog(page)).toHaveCount(0)
  await expectStored(page, 's1', 1, 'ABAABA')
})

test('[T19-C5] Words stand out from their ground, and traces stay when motion is reduced', async ({ page }) => {
  const faint = () =>
    page.evaluate(() => {
      type Colour = [number, number, number, number]
      const parse = (value: string): Colour => {
        const [r = 0, g = 0, b = 0, a = 1] = (value.match(/[\d.]+/g) ?? []).map(Number)
        return [r, g, b, a]
      }
      const light = ([r, g, b]: Colour) => {
        const [x = 0, y = 0, z = 0] = [r, g, b].map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4))
        return 0.2126 * x + 0.7152 * y + 0.0722 * z
      }
      const ground = (node: Element | null): Colour => {
        for (let item = node; item; item = item.parentElement) {
          const colour = parse(getComputedStyle(item).backgroundColor)
          if (colour[3] > 0) return colour
        }
        return [255, 255, 255, 1]
      }
      const found = new Set<string>()
      let checked = 0
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const node = walker.currentNode.parentElement
        const words = walker.currentNode.textContent?.trim()
        if (!node || !words || !node.checkVisibility() || node.closest('defs')) continue
        const style = getComputedStyle(node)
        const ink = parse(node.closest('svg') ? style.fill : style.color)
        const [a, b] = [light(ink), light(ground(node))]
        const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
        const large = parseFloat(style.fontSize) >= 24
        checked += 1
        if (ratio < (large ? 3 : 4.5)) found.add(`${words.slice(0, 12)} ${ratio.toFixed(2)}`)
      }
      return { some: checked > 10, found: [...found] }
    })
  const clear = async (where: string) => expect(await faint(), where).toEqual({ some: true, found: [] })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(slot(page, '第一卷')).toContainText('空卷')
  await clear('opening')
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'AB')
  await clear('case 03')
  // Nothing moves, yet the traces and the bell ring are drawn at full strength
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  for (const layer of ['mark-01A', 'mark-02B', 'echo-01A', 'ring-02B']) {
    const trace = map(page).locator(`[data-layer="${layer}"]`)
    await expect(trace).toHaveCount(1)
    expect(await trace.evaluate((node) => getComputedStyle(node).opacity), layer).toBe('1')
    expect((await trace.boundingBox())?.width ?? 0, layer).toBeGreaterThan(0)
  }
  await option(page, 'B').click()
  await clear('preview')
  await dialog(page).getByRole('button', { name: '取消' }).click()
  await decide(page, 'AABA')
  await clear('ending')
})

test('[T18-C6] The first download, an altered file and a full copy are told apart', async ({ page }) => {
  // Given one style sheet that arrives with a byte too many
  const site = await serve('dist')
  let release = () => {}
  site.hold = { path: /assets\//, until: new Promise<void>((resolve) => (release = resolve)) }
  site.altered = /assets\/.*\.css$/
  await page.goto(site.url)
  await expect(line(page, PREPARING)).toBeVisible()
  // When everything has arrived, Then a wrong fingerprint counts as not ready
  release()
  await expect(line(page, NOT_READY)).toBeVisible()
  expect(site.installs.some((entry) => /^200 .*\.css$/.test(entry))).toBe(true)
  expect(await page.evaluate(() => caches.keys())).toEqual([])
  // And saving goes on: being recorded and being available offline are separate things
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'A')
  await expect(page.getByText('已記錄。')).toBeVisible()
  await expect(line(page, NOT_READY)).toBeVisible()
  await expectStored(page, 's1', 1, 'A')
  // When the file is right again, Then a new visit completes the copy
  site.altered = null
  await page.reload()
  await expect(line(page, READY)).toBeVisible()
  await site.stop()
})

test('[T18-C7] A failed write does not take back offline readiness', async ({ page }) => {
  const setWrites = await gateWrites(page)
  const site = await serve('dist')
  await page.goto(site.url)
  await expect(line(page, READY)).toBeVisible()
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await setWrites({ failure: true })
  await option(page, 'A').click()
  await dialog(page).getByRole('button', { name: '確認落筆' }).click()
  await expect(page.getByRole('alert')).toContainText('SAVE_FAILED')
  await expect(page.getByText('已記錄。')).toHaveCount(0)
  await expect(line(page, READY)).toBeVisible()
  await site.stop()
})

test('[T18-C8] An evicted file is admitted, never costs the rest of the copy, and is repaired online', async ({ page, context }) => {
  const site = await serve('dist')
  await page.goto(site.url)
  await expect(line(page, READY)).toBeVisible()
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'AB')
  const files = () =>
    page.evaluate(async () => {
      const names = await caches.keys()
      const lists = await Promise.all(names.map(async (name) => (await (await caches.open(name)).keys()).length))
      return lists.reduce((sum, count) => sum + count, 0)
    })
  const complete = await files()
  // Given the browser dropped the icon, which is not needed to open the game
  const dropped = await page.evaluate(async () => {
    const cache = await caches.open((await caches.keys())[0] ?? '')
    const icon = (await cache.keys()).find(({ url }) => url.endsWith('.svg'))
    return icon ? cache.delete(icon) : false
  })
  expect(dropped).toBe(true)
  // When I come back offline, twice
  await context.setOffline(true)
  site.down = true
  for (const visit of ['first', 'second']) {
    await page.goto(site.url)
    // Then the gap is admitted, the game still opens and nothing else is thrown away
    await expect(line(page, NOT_READY), visit).toBeVisible()
    await expect(slot(page, '第一卷')).toContainText('已落 2 案')
    expect(await files(), visit).toBe(complete - 1)
  }
  // When the connection returns, Then the copy is checked again and repaired without a reload
  await page.evaluate(() => Object.assign(window, { sameDocument: true }))
  site.down = false
  await context.setOffline(false)
  await expect(line(page, READY)).toBeVisible({ timeout: 15_000 })
  expect(await files()).toBe(complete)
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true)
  await site.stop()
})

test('[T18-C9] A worker that never answers ends the wait and may still answer later', async ({ page }) => {
  await muteWorkers(page)
  const site = await serve('dist')
  await page.goto(site.url)
  // Then the wait ends without a promise, and the game can be played and saved
  await expect(line(page, UNKNOWN)).toBeVisible({ timeout: 10_000 })
  await expect(line(page, READY)).toHaveCount(0)
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'A')
  await expectStored(page, 's1', 1, 'A')
  // When the answer does come, Then it counts
  await speak(page)
  await expect(line(page, READY)).toBeVisible()
  await site.stop()
})

test('[T18-C9] Without a worker script there is no promise, and an older copy keeps its own', async ({ page, context }) => {
  const site = await serve('dist')
  // Given a first visit while the worker script cannot be fetched
  site.gone = /sw\.js$/
  await page.goto(site.url)
  await expect(line(page, UNKNOWN)).toBeVisible()
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'AB')
  // When it is back, Then the next visit becomes ready
  site.gone = null
  await page.goto(site.url)
  await expect(line(page, READY)).toBeVisible()
  // When a later update check fails, Then the complete older copy is still what it was
  site.gone = /sw\.js$/
  await page.goto(site.url)
  await expect(line(page, READY)).toBeVisible()
  await context.setOffline(true)
  site.down = true
  await page.goto(site.url)
  await expect(slot(page, '第一卷')).toContainText('已落 2 案')
  await expect(line(page, READY)).toBeVisible()
  await site.stop()
})

test('[T17-C10] A switch that gets no answer says so and leaves the game as it is', async ({ page }) => {
  const site = await serve('dist')
  await page.goto(site.url)
  await expect(line(page, READY)).toBeVisible()
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'A')
  await muteWorkers(page)
  site.dir = process.env.TIANJI_NEXT_BUILD ?? ''
  await page.goto(site.url)
  await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
  await page.evaluate(() => Object.assign(window, { sameDocument: true }))
  const swap = page.getByRole('button', { name: '切換到新版' })
  await swap.click()
  await expect(page.getByText('這次沒有切換成功')).toBeVisible({ timeout: 10_000 })
  await expect(caseHeading(page)).toContainText('第 02 案')
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true)
  // When the first request is finally answered, Then the page is not pulled away from the player
  await speak(page)
  await page.waitForFunction(async () => !(await navigator.serviceWorker.getRegistration())?.waiting)
  await expect(line(page, READY)).toBeVisible()
  await expect(caseHeading(page)).toContainText('第 02 案')
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true)
  await expect(swap).toHaveCount(0)
  // And the next visit runs the new version on the same record
  await page.goto(site.url)
  await expect(page.getByText('9.9.9-b')).toBeVisible()
  await expect(slot(page, '第一卷')).toContainText('已落 1 案')
  await site.stop()
})

test('[T18-C11] After site data is gone, the way back is on the first page', async ({ page }) => {
  const site = await serve('dist')
  await page.goto(site.url)
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'ABAABA')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: '下載備份' }).click()
  const kept = await readFile(await (await download).path(), 'utf8')
  await page.goto(site.url)
  // Before anything is lost, the help beside the backup says how to come back
  const help = '離線打不開時，先恢復連線，再用原本的瀏覽器開同一個網址。別急著清除網站資料。'
  await slot(page, '第一卷').getByText('管理存檔').click()
  await expect(slot(page, '第一卷').getByText(help)).toBeVisible()
  // When this test's own site data is wiped and the page is opened again online
  await page.goto(`${site.url}licenses.json`)
  await page.evaluate(async () => {
    for (const name of await caches.keys()) await caches.delete(name)
    for (const entry of await navigator.serviceWorker.getRegistrations()) await entry.unregister()
    await new Promise((resolve, reject) => {
      const request = indexedDB.deleteDatabase('tianji-duchuan')
      request.onsuccess = resolve
      request.onerror = reject
    })
  })
  await page.goto(site.url)
  // Then nothing is made up, and both the help and the import are at hand
  for (const name of ['第一卷', '第二卷'] as const) await expect(slot(page, name)).toContainText('空卷')
  await page.getByText('換了手機怎麼辦？').click()
  await expect(page.getByText(help)).toBeVisible()
  await upload(page, '第一卷', kept)
  await dialog(page).getByRole('button', { name: /^確認匯入/ }).click()
  await slot(page, '第一卷').getByRole('button', { name: '重看終章' }).click()
  await expect(page.getByRole('heading', { level: 2, name: '水歸故道' })).toBeVisible()
  await expect(score(page)).toHaveText(/水脈\s*4\s*通路\s*2\s*記憶\s*0/)
  await site.stop()
})

test('[T13-C12] A file chosen while another slot is being written is asked about afterwards', async ({ page }) => {
  const setWrites = await gateWrites(page)
  await page.goto('./')
  await expect(slot(page, '第二卷')).toContainText('空卷')
  // Given the first slot is still being written
  await upload(page, '第一卷', backup('AB'))
  await setWrites({ hold: true })
  await dialog(page).getByRole('button', { name: /^確認匯入/ }).click()
  await expect(slot(page, '第一卷')).toContainText('記錄中')
  // When I choose a file for the second one, Then nothing is asked yet
  await upload(page, '第二卷', backup('BBB'))
  await page.waitForFunction(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))))
  await expect(dialog(page)).toHaveCount(0)
  // When the write is over, Then the choice was not lost
  await setWrites({ hold: false })
  await expect(dialog(page)).toContainText('第二卷')
  await dialog(page).getByRole('button', { name: /^確認匯入/ }).click()
  await expectStored(page, 's1', 1, 'AB')
  await expectStored(page, 's2', 1, 'BBB')
})
