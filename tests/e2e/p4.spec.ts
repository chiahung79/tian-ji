import { cpSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { readFile, writeFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import {
  caseHeading, decide, expectStored, map, marks, option, score, seals, slot, switchAlone, tabKey, updateTo, versionIn, workers,
} from './helpers'
import { serve } from './server'

const READY = '離線已就緒'
const DAY = 24 * 60 * 60 * 1000

async function begin(page: Page, url: string, name: '第一卷' | '第二卷' = '第一卷') {
  await page.goto(url)
  await slot(page, name).getByRole('button', { name: '開始新卷' }).click()
}

test('[T16] Return offline after a long break', async ({ page, context }) => {
  const site = await serve('dist')
  // Given the production build reports offline readiness and slot s1 contains AB
  await begin(page, site.url)
  await expect(page.getByText(READY)).toBeVisible()
  await decide(page, 'AB')
  // When I go offline, close the tab and reopen after 30 days
  await context.setOffline(true)
  site.down = true
  await page.close()
  const later = await context.newPage()
  await later.clock.install({ time: new Date(Date.now() + 30 * DAY) })
  await later.goto(site.url)
  await slot(later, '第一卷').getByRole('button', { name: '續讀' }).click()
  // Then decision 03 and the first echo remain unchanged
  await expect(caseHeading(later)).toContainText('第 03 案')
  await expect(later.getByRole('region', { name: '回音' })).toContainText('白鷺')
  // And I can finish the chapter and export a backup offline
  await decide(later, 'AABA')
  await expect(later.getByRole('heading', { level: 2, name: '水歸故道' })).toBeVisible()
  await expect(score(later)).toHaveText(/水脈\s*4\s*通路\s*2\s*記憶\s*0/)
  await expect(later.getByRole('list', { name: '六案年表' }).getByRole('listitem')).toHaveCount(6)
  const download = later.waitForEvent('download')
  await later.getByRole('button', { name: '下載備份' }).click()
  const file = JSON.parse(await readFile(await (await download).path(), 'utf8'))
  expect(file.moves.map((move: { choice: string }) => move.choice).join('')).toBe('ABAABA')
  await site.stop()
})

/** The update helper used up to 0.5.0-rc.2 batch B: one look at `installing` after update() has resolved. */
const singleLook = (tab: Page) =>
  tab.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration()
    await registration?.update().catch(() => undefined)
    return registration?.installing?.state ?? 'none'
  })

/** A copy of a build that calls itself something else, for a controlled stand-in of another version. */
function renamed(dir: string, name: string) {
  const copy = mkdtempSync(join(tmpdir(), 'duchuan-named-'))
  cpSync(dir, copy, { recursive: true })
  writeFileSync(join(copy, 'sw.js'), readFileSync(join(copy, 'sw.js'), 'utf8').replace(versionIn(dir), name))
  return copy
}

test('[T17] A broken update leaves the old version working and a full one waits for the player', async ({ page, context }, info) => {
  const NEXT = process.env.TIANJI_NEXT_BUILD ?? ''
  const [a, b] = [versionIn('dist'), versionIn(NEXT)]
  expect(b).toMatch(/^9\.9\.9-b-/)
  const seen: Record<string, unknown> = { a, b }
  await page.addInitScript(() => sessionStorage.setItem('loads', String(Number(sessionStorage.getItem('loads')) + 1)))
  const loads = () => page.evaluate(() => sessionStorage.getItem('loads'))
  const swap = page.getByRole('button', { name: '切換到新版' })
  const site = await serve('dist')
  // Given version A is ready, nothing else waits, and it holds AB
  await begin(page, site.url)
  await expect(page.getByText(READY)).toBeVisible()
  await decide(page, 'AB')
  await page.evaluate(() => Object.assign(window, { sameDocument: true }))
  seen['1 A ready'] = await workers(page)
  expect(seen['1 A ready']).toEqual({ active: 'activated', waiting: null, stored: [a] })
  // When version B is published with a missing script
  site.dir = NEXT
  site.missing = /assets\/.*\.js$/
  site.installs.length = 0
  const broken = await updateTo(page, b)
  seen['2 B incomplete'] = { ...broken, ...(await workers(page)), served: site.installs.filter((line) => line.startsWith('404')) }
  // Then the attempt really happened and failed, no update is offered and A still opens offline
  expect(broken.outcome).toBe('failed')
  expect(site.installs.filter((line) => /^404 .*\.js$/.test(line)).length).toBeGreaterThan(0)
  expect(await workers(page)).toEqual({ active: 'activated', waiting: null, stored: [a] })
  await expect(swap).toHaveCount(0)
  await context.setOffline(true)
  site.down = true
  const other = await context.newPage()
  await other.goto(site.url)
  await expect(slot(other, '第一卷')).toContainText('已落 2 案')
  await expect(other.getByText('9.9.9-b')).toHaveCount(0)
  await expect(other.getByText(READY)).toBeVisible()
  // When B is published completely
  site.missing = null
  site.down = false
  await context.setOffline(false)
  const complete = await updateTo(page, b)
  seen['3 B waiting'] = { ...complete, ...(await workers(page)) }
  // Then this very build waits, the player is asked, nothing reloads, and an open second tab blocks the switch
  expect(complete.outcome).toBe('waiting')
  expect(await workers(page)).toEqual({ active: 'activated', waiting: 'installed', stored: [a, b].sort() })
  await expect(page.getByText('新版已備妥')).toBeVisible()
  await swap.click()
  await expect(page.getByText('請先關閉其他')).toBeVisible()
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true)
  expect(await loads()).toBe('1')
  await expect(caseHeading(page)).toContainText('第 03 案')
  // When the other tab is closed and I switch
  await other.close()
  const presses = await switchAlone(page, page.getByText('9.9.9-b'))
  // Then B runs, after exactly one reload, and the record replays
  await expect(page.getByText(READY)).toBeVisible()
  await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
  await expect(caseHeading(page)).toContainText('第 03 案')
  await expect(page.getByRole('region', { name: '回音' })).toContainText('白鷺')
  await expect(seals(page)).toHaveCount(2)
  await expectStored(page, 's1', 2, 'AB')
  expect(await workers(page)).toMatchObject({ waiting: null, stored: [b] })
  seen['4 switched to B'] = { ...(await workers(page)), presses, loads: await loads(), footer: await page.getByRole('contentinfo').innerText() }
  expect(await loads()).toBe('2')
  // And B opens offline on its own. WebKit tells a page that loaded during the switch 'activating' for as long as
  // it stays open, so the final state is read on the next visit.
  await context.setOffline(true)
  site.down = true
  await page.goto(site.url)
  await expect(page.getByText('9.9.9-b')).toBeVisible()
  await expect(slot(page, '第一卷')).toContainText('已落 2 案')
  seen['5 B offline'] = await workers(page)
  expect(seen['5 B offline']).toEqual({ active: 'activated', waiting: null, stored: [b] })
  await writeFile(info.outputPath('update.json'), JSON.stringify(seen, null, 2))
  await site.stop()
})

test('[T17-C1] A build that already waits is recognised, and only if it is the wanted one', async ({ page }) => {
  const NEXT = process.env.TIANJI_NEXT_BUILD ?? ''
  const older = renamed(NEXT, 'older-build')
  const [a, b] = [versionIn('dist'), versionIn(NEXT)]
  const site = await serve('dist')
  await page.goto(site.url)
  await expect(page.getByText(READY)).toBeVisible()
  // Given an older build that has been waiting since before this attempt
  site.dir = older
  expect((await updateTo(page, 'older-build')).outcome).toBe('waiting')
  // Then one look at `installing` finds nothing at all: this is what misled the old helper
  expect(await singleLook(page)).toBe('none')
  // And asking again recognises the waiting build by its own identity
  expect((await updateTo(page, 'older-build')).outcome).toBe('waiting')
  // But it is never mistaken for the build that is wanted now, not even when that one has begun to store its files
  await page.evaluate((name) => caches.open(name), `duchuan-shell-${b}`)
  expect((await updateTo(page, b)).outcome).toBe('other build waiting')
  // Nor when the wanted build is published with a file missing
  site.dir = NEXT
  site.missing = /assets\/.*\.js$/
  expect((await updateTo(page, b)).outcome).toBe('failed')
  expect(await workers(page)).toEqual({ active: 'activated', waiting: 'installed', stored: [a, 'older-build'].sort() })
  // When it is complete, Then it takes the waiting place
  site.missing = null
  expect((await updateTo(page, b)).outcome).toBe('waiting')
  expect((await workers(page)).stored).toContain(b)
  await site.stop()
})

test('[T18] Readiness is not promised before the first download is complete', async ({ page }) => {
  const site = await serve('dist')
  let release = () => {}
  // Given the page has loaded but the offline copy is still downloading
  const until = new Promise<void>((resolve) => (release = resolve))
  site.hold = { path: /assets\//, until }
  await page.goto(site.url)
  // Then the page says so
  await expect(page.getByText('離線資料還沒備妥，請保持連線。')).toBeVisible()
  await expect(page.getByText(READY)).toHaveCount(0)
  // When the download completes, Then readiness is announced
  release()
  await expect(page.getByText(READY)).toBeVisible()
  await site.stop()
})

test('[T18] A failed first download is admitted', async ({ page }) => {
  const site = await serve('dist')
  site.missing = /assets\/.*\.css$/
  await page.goto(site.url)
  await expect(page.getByText('這次沒有備妥。連線時仍可遊玩。')).toBeVisible()
  await expect(page.getByText(READY)).toHaveCount(0)
  await site.stop()
})

test('[T18] Without service workers the game still plays online and states the limit', async ({ page }) => {
  await page.addInitScript(() => Reflect.deleteProperty(Navigator.prototype, 'serviceWorker'))
  await begin(page, './')
  await expect(page.getByText('暫時無法確認離線狀態。')).toBeVisible()
  await expect(page.getByText(READY)).toHaveCount(0)
  await decide(page, 'A')
  await expect(caseHeading(page)).toContainText('第 02 案')
})

test('[T19] The whole chapter works with the keyboard alone', async ({ page, browserName }) => {
  await page.goto('./')
  await expect(slot(page, '第一卷')).toContainText('空卷')
  const focusedName = () =>
    page.evaluate(() => {
      const item = document.activeElement
      return item?.getAttribute('aria-label') ?? item?.textContent?.trim() ?? ''
    })
  const tabTo = async (name: RegExp) => {
    for (let i = 0; i < 40; i += 1) {
      if (name.test(await focusedName())) return
      await page.keyboard.press(tabKey(browserName))
    }
    throw new Error(`Tab never reached ${name}`)
  }
  await tabTo(/^開始新卷/)
  await page.keyboard.press('Enter')
  await expect(caseHeading(page)).toBeFocused()
  // Esc cancels the preview and returns to the same option
  await tabTo(/^甲/)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(option(page, 'A')).toBeFocused()
  await expect(marks(page).getByRole('listitem')).toHaveCount(0)
  // The focus ring is visible
  const ring = await option(page, 'A').evaluate((node) => getComputedStyle(node).outlineStyle)
  expect(ring).toBe('solid')
  // One full run
  for (let turn = 1; turn <= 6; turn += 1) {
    await tabTo(/^甲/)
    await page.keyboard.press('Enter')
    await tabTo(/^確認落筆/)
    await page.keyboard.press('Enter')
    await expect(seals(page)).toHaveCount(turn)
  }
  await expect(page.getByRole('heading', { level: 2, name: '三聲同渡' })).toBeFocused()
  await tabTo(/^渡口倉門/)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('region', { name: '查舊案' })).toContainText('阿沅領訖')
})

test('[T19] Keyboard focus survives a slow save, a failed save and its retry', async ({ page }) => {
  // Given writes that take several frames and can be made to fail
  await page.addInitScript(() => {
    const transaction = IDBDatabase.prototype.transaction
    IDBDatabase.prototype.transaction = function (...args) {
      const until = performance.now() + 120
      const tx = transaction.apply(this, args)
      if (args[1] !== 'readwrite') return tx
      // Keep the transaction busy so the page paints while it is still open
      const spin = () => {
        if (performance.now() < until) tx.objectStore('slots').get('s1').onsuccess = spin
        else if ((window as unknown as { failure?: boolean }).failure) tx.abort()
      }
      spin()
      return tx
    }
  })
  await begin(page, './')
  await decide(page, 'A')
  // When evidence is read with the keyboard, Then focus stays on that item
  const ledger = page.getByRole('region', { name: '查舊案' }).getByRole('button', { name: /渡口倉門/ })
  await ledger.press('Enter')
  await expect(ledger).toContainText('已讀')
  await expect(ledger).toBeFocused()
  // When a decision fails to save, Then focus is still on the option
  await page.evaluate(() => Object.assign(window, { failure: true }))
  await option(page, 'B').press('Enter')
  await page.getByRole('button', { name: '確認落筆' }).press('Enter')
  await expect(page.getByRole('alert')).toContainText('SAVE_FAILED')
  await expect(option(page, 'B')).toBeFocused()
  // When the retry succeeds, Then focus moves on to the next case
  await page.evaluate(() => Object.assign(window, { failure: false }))
  await page.getByRole('button', { name: '重試' }).press('Enter')
  await expect(caseHeading(page)).toContainText('第 03 案')
  await expect(caseHeading(page)).toBeFocused()
  // When a side-case retry succeeds, Then focus is not dropped on the empty page body
  await page.evaluate(() => Object.assign(window, { failure: true }))
  await page.getByRole('button', { name: '護棚' }).press('Enter')
  await expect(page.getByRole('alert')).toContainText('SAVE_FAILED')
  await page.evaluate(() => Object.assign(window, { failure: false }))
  await page.getByRole('button', { name: '重試' }).press('Enter')
  await expect(page.getByRole('alert')).toHaveCount(0)
  expect(await page.evaluate(() => document.activeElement === document.body)).toBe(false)
})

test('[P4] The offline status closes the page at both required sizes', async ({ page }) => {
  for (const size of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(size)
    await page.goto('./')
    await expect(slot(page, '第二卷')).toBeVisible()
    const panel = await slot(page, '第二卷').boundingBox()
    const footer = await page.getByRole('contentinfo').boundingBox()
    expect(footer?.y ?? 0, `${size.width}px`).toBeGreaterThan((panel?.y ?? 0) + (panel?.height ?? 0))
  }
})

for (const [width, height] of [[320, 568], [360, 740], [390, 844], [430, 932], [740, 360]] as const) {
  test(`[T19] Place names on the river can be read at ${width}x${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height })
    const check = async (where: string) => {
      const faults = await page.locator('dialog[open] svg.river:visible, body:not(:has(dialog[open])) svg.river:visible').evaluateAll((drawings) =>
        drawings.flatMap((svg) => {
          const frame = svg.getBoundingClientRect()
          // A name may lie on ground, hills and the sand of the bank. Everything with an outline that is on show counts
          const lines = [...svg.querySelectorAll<SVGPathElement>(':scope > g path:not(.bank)')].filter(
            (line) => line.getClientRects().length && getComputedStyle(line).stroke !== 'none',
          )
          const objects = [...svg.querySelectorAll(':scope > g use'), ...(svg.parentElement?.querySelectorAll('.pin > span') ?? [])]
          return [...svg.querySelectorAll<SVGTextElement>('.names text')].flatMap((text) => {
            const matrix = text.getScreenCTM()
            if (!matrix) return []
            // Measured from the characters themselves: engines disagree about how much air a text box holds
            const em = parseFloat(getComputedStyle(text).fontSize)
            const px = em * matrix.a
            const last = text.getNumberOfChars() - 1
            const from = text.getStartPositionOfChar(0)
            const to = text.getEndPositionOfChar(last)
            const start = new DOMPoint(from.x + em * 0.04, from.y - em * 0.82).matrixTransform(matrix)
            const end = new DOMPoint(to.x - em * 0.04, to.y + em * 0.08).matrixTransform(matrix)
            const ink = { left: start.x, right: end.x, top: start.y, bottom: end.y }
            if (ink.bottom <= frame.top || ink.top >= frame.bottom) return []
            const found: string[] = []
            if (px < 12) found.push(`${px.toFixed(1)}px`)
            if (ink.top < frame.top || ink.bottom > frame.bottom || ink.left < frame.left || ink.right > frame.right) found.push('cut')
            const covered = objects.some((node) => {
              const other = node.getBoundingClientRect()
              return other.left < ink.right && other.right > ink.left && other.top < ink.bottom && other.bottom > ink.top
            })
            if (covered) found.push('under a landmark')
            const crossed = lines.some((line) => {
              const back = line.getScreenCTM()?.inverse()
              for (let i = 0; back && i <= 12; i++)
                for (let j = 0; j <= 12; j++) {
                  const point = new DOMPoint(ink.left + ((ink.right - ink.left) * i) / 12, ink.top + ((ink.bottom - ink.top) * j) / 12)
                  if (line.isPointInStroke(point.matrixTransform(back))) return true
                }
              return false
            })
            if (crossed) found.push('crossed by a line')
            return found.map((fault) => `${text.textContent?.trim()}: ${fault}`)
          })
        }),
      )
      expect.soft(faults, where).toEqual([])
    }
    for (const [name, path] of [['第一卷', 'ABABAB'], ['第二卷', 'BAABBA']] as const) {
      // When I open the picker, weigh each choice, read on and unfold the whole map
      await page.goto('./')
      await expect(slot(page, name)).toContainText('空卷')
      await check('opening')
      await begin(page, './', name)
      for (const [i, choice] of [...path].entries()) {
        await expect(caseHeading(page)).toContainText(`第 0${i + 1} 案`)
        await check(`${path}, case ${i + 1}`)
        await option(page, choice).click()
        await check(`${path}, weighing ${i + 1}`)
        await page.getByRole('button', { name: '取消' }).click()
        await decide(page, choice)
      }
      await check(`${path}, ending`)
      await page.getByRole('button', { name: /展開全圖/ }).click()
      // Then every name in view is at least 12 px, whole, and on open ground
      await check(`${path}, whole map`)
    }
  })
}

test('[T19] At 360 px nothing scrolls sideways and every target is at least 44 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  const check = async (where: string) => {
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width, where).toBeLessThanOrEqual(360)
    const small = await page.locator('button:visible, summary:visible, .file:visible').evaluateAll((nodes) =>
      nodes
        .map((node) => ({ text: node.getAttribute('aria-label') ?? node.textContent, box: node.getBoundingClientRect() }))
        .filter(({ box }) => box.width < 44 || box.height < 44)
        .map(({ text, box }) => `${text?.trim()} ${box.width}x${box.height}`),
    )
    expect(small, where).toEqual([])
  }
  await page.goto('./')
  await expect(slot(page, '第一卷')).toContainText('空卷')
  await check('opening')
  await begin(page, './')
  await decide(page, 'ABA')
  await check('playing')
  await option(page, 'A').click()
  await check('preview')
  await page.getByRole('button', { name: '取消' }).click()
  await decide(page, 'ABA')
  await check('ending')
  // Seals and clues on the opened map never cover each other's target
  await page.getByRole('button', { name: /展開全圖/ }).click()
  await check('full map')
  const boxes = await map(page).getByRole('button').evaluateAll((nodes) =>
    nodes.map((node) => {
      const { x, y } = node.getBoundingClientRect()
      return { x, y }
    }),
  )
  expect(boxes).toHaveLength(9)
  for (const [i, a] of boxes.entries()) {
    for (const b of boxes.slice(i + 1)) expect(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))).toBeGreaterThanOrEqual(44)
  }
  await page.goto('./')
  await expect(slot(page, '第一卷')).toContainText('水歸故道')
  await check('opening with a finished slot')
})

test('[T19] Reduced motion removes the drawing animation', async ({ page }) => {
  const animated = () => page.evaluate(() => document.getAnimations().length)
  await begin(page, './')
  await decide(page, 'A')
  expect(await animated()).toBeGreaterThan(0)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await decide(page, 'A')
  expect(await animated()).toBe(0)
})

test('[T20] The game talks only to its own origin and asks for nothing', async ({ page, context }, info) => {
  const site = await serve('dist')
  const requests: string[] = []
  // Service worker traffic is reported on the context as well
  context.on('request', (request) => requests.push(`${request.method()} ${request.url()}`))
  // Given a full run with both exports
  await begin(page, site.url)
  await expect(page.getByText(READY)).toBeVisible()
  await decide(page, 'ABAABA')
  for (const name of ['下載備份', '下載編年史']) {
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name }).click()
    await download
  }
  await expect(score(page)).toBeVisible()
  // Then every HTTP request is a GET for a built file on the same origin
  const http = requests.filter((line) => /https?:/.test(line))
  expect(http.length).toBeGreaterThan(0)
  const built = new Set(['', 'index.html', 'sw.js', ...readdirSync('dist/assets').map((name) => `assets/${name}`)])
  const foreign = http.filter((line) => {
    const [method, url = ''] = line.split(' ')
    return method !== 'GET' || !url.startsWith(site.url) || !built.has(url.slice(site.url.length))
  })
  expect(foreign).toEqual([])
  await info.attach('requests', { body: http.join('\n') })
  // And the page itself forbids any other destination
  const elsewhere = await serve('dist')
  const blocked = await page.evaluate(async (url) => {
    const violation = new Promise((resolve) => document.addEventListener('securitypolicyviolation', () => resolve(true)))
    await fetch(url).catch(() => undefined)
    return Promise.race([violation, new Promise((resolve) => setTimeout(() => resolve(false), 1000))])
  }, elsewhere.url)
  expect(blocked).toBe(true)
  // When offline, Then no sign-in or payment appears
  await context.setOffline(true)
  site.down = true
  await page.goto(site.url)
  await expect(slot(page, '第一卷')).toContainText('水歸故道')
  await expect(page.locator('input:not([type=file])')).toHaveCount(0)
  await expect(page.getByText(/登入|註冊|付款|購買|訂閱/)).toHaveCount(0)
  await Promise.all([site.stop(), elsewhere.stop()])
})
