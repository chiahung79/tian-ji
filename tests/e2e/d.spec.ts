import { createHash } from 'node:crypto'
import { cpSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { backup, caseHeading, decide, record, seals, slot, switchAlone, updateTo, upload, versionIn, workers } from './helpers'
import { serve } from './server'

const RC1 = 'tests/fixtures/release-0.5.0-rc.1'
const READY = '離線已就緒'
const footer = (page: Page) => page.getByRole('contentinfo')
const swap = (page: Page) => page.getByRole('button', { name: '切換到新版' })
/** "0.5.0-rc.1-a1fd40896c96" is shown to the player without the digest. */
const shown = (dir: string) => `版本 ${versionIn(dir).replace(/-[0-9a-f]{12}$/, '')}`
const temp = () => mkdtempSync(join(tmpdir(), 'duchuan-d-'))

async function download(page: Page, name: string) {
  const file = page.waitForEvent('download')
  await page.getByRole('button', { name }).first().click()
  return readFile(await (await file).path(), 'utf8')
}

for (const base of ['/', '/play/duchuan/']) {
  test(`[T20-D1] With the recommended headers the game plays, saves and returns offline at ${base}`, async ({ page, context }, info) => {
    const site = await serve('dist', { base, proper: true })
    const requests: string[] = []
    context.on('request', (request) => requests.push(request.url()))
    const refused: string[] = []
    await page.exposeFunction('refuse', (what: string) => refused.push(what))
    await page.addInitScript(() =>
      document.addEventListener('securitypolicyviolation', (event) =>
        (window as unknown as { refuse(what: string): void }).refuse(`${event.violatedDirective} ${event.blockedURI}`),
      ),
    )
    const answer = await page.goto(site.url)
    expect(answer?.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
    // Given two decisions on record and a full offline copy
    await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
    await decide(page, 'AB')
    await expect(footer(page)).toContainText(READY)
    // The worker speaks for this path and nothing above it
    expect(await page.evaluate(async () => (await navigator.serviceWorker.getRegistration())?.scope)).toBe(site.url)
    // Then the policy lets both downloads through and has nothing to refuse
    expect(JSON.parse(await download(page, '下載備份')).moves).toHaveLength(2)
    expect(await download(page, '下載編年史')).toContain('疏通舊汊')
    expect(refused).toEqual([])
    expect(requests.filter((url) => /^https?:/.test(url) && !url.startsWith(site.url))).toEqual([])
    await info.attach('requests', { body: requests.join('\n') })
    // When the same address is opened again without a network
    await context.setOffline(true)
    site.down = true
    await page.goto(site.url)
    await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
    // Then the river is as it was left
    await expect(caseHeading(page)).toContainText('第 03 案')
    await expect(seals(page)).toHaveCount(2)
    await site.stop()
  })
}

test('[T20-D2] Another site cannot put the game in a frame', async ({ page }) => {
  const around = temp()
  const open = await serve('dist')
  const closed = await serve('dist', { proper: true })
  const other = await serve(around)
  /** What a framed game asked for by the time the outer page had loaded, frames included. */
  const framed = async (url: string) => {
    const asked: string[] = []
    page.on('request', (request) => request.url().startsWith(url) && asked.push(request.url().slice(url.length)))
    writeFileSync(join(around, 'index.html'), `<iframe src="${url}"></iframe>`)
    await page.goto(other.url, { waitUntil: 'load' })
    return asked
  }
  // Given a host without the header, the game runs in the frame; otherwise the second half would prove nothing
  expect((await framed(open.url)).filter((path) => path.endsWith('.js'))).not.toEqual([])
  await expect(page.frameLocator('iframe').getByRole('button', { name: '開始新卷' })).toHaveCount(2)
  // When the host sends the policy, Then the answer is thrown away and nothing of the game is fetched.
  // Firefox does not let a test look inside a refused frame, so the requests are the evidence in every engine.
  expect(await framed(closed.url)).toEqual([''])
  await Promise.all([open.stop(), closed.stop(), other.stop()])
})

test('[T22-D0] The archived builds are the ones on the manifest', () => {
  for (const build of ['release-0.4.0', 'release-0.5.0-rc.1']) {
    const listed = readFileSync(`tests/fixtures/${build}.sha256`, 'utf8').trim().split('\n').sort()
    const found = readdirSync(`tests/fixtures/${build}`, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name !== '.DS_Store')
      .map((entry) => join(entry.parentPath, entry.name))
      .map((path) => `${createHash('sha256').update(readFileSync(path)).digest('hex')}  ${path.split(`${build}/`)[1]}`)
      .sort()
    expect(found).toEqual(listed)
  }
  expect(versionIn(RC1)).toBe('0.5.0-rc.1-a1fd40896c96')
})

const both = async (page: Page) => ({ s1: await record(page, 's1'), s2: await record(page, 's2') })

/** Offers the build in dir to the open page and switches by hand; nothing may move before the player says so. */
async function change(page: Page, site: Awaited<ReturnType<typeof serve>>, dir: string) {
  const from = await footer(page).innerText()
  await page.evaluate(() => Object.assign(window, { sameDocument: true }))
  site.dir = dir
  expect((await updateTo(page, versionIn(dir))).outcome).toBe('waiting')
  await expect(swap(page)).toBeVisible()
  expect(await page.evaluate(() => 'sameDocument' in window)).toBe(true)
  expect(await footer(page).innerText()).toBe(from)
  await swap(page).click()
  await expect(footer(page)).toContainText(shown(dir))
  await expect(footer(page)).toContainText(READY)
  expect((await workers(page)).stored).toEqual([versionIn(dir)])
}

type Sample = { s1: string; s2: string; ending: string; extra?: [object, object]; opinions: ['私售' | '護棚', '私售' | '護棚'] }
const THEORY = { 私售: 'sale', 護棚: 'shelter' }
const SAMPLES: [string, Sample][] = [
  ['AB and a finished AAAAAA', { s1: 'AB', s2: 'AAAAAA', ending: '三聲同渡', opinions: ['私售', '護棚'] }],
  [
    'half a chronicle and ABBAAB with the whole old case read',
    {
      s1: 'ABA',
      s2: 'ABBAAB',
      ending: '渡名長存',
      opinions: ['護棚', '私售'],
      extra: [
        { inquiry: { seen: ['ledger'], theory: 'sale' } },
        { inquiry: { seen: ['ledger', 'log', 'rubbing'], theory: 'shelter' } },
      ],
    },
  ],
]

for (const [name, sample] of SAMPLES) {
  test(`[T22-D1] RC.1 to this build and back keeps ${name}, whoever wrote last`, async ({ page }, info) => {
    const site = await serve(RC1, { proper: true })
    const steps: Record<string, unknown> = {}
    await page.goto(site.url)
    await expect(footer(page)).toContainText('版本 0.5.0-rc.1')
    await expect(footer(page)).toContainText(READY)
    // Given both slots were written by the real RC.1
    for (const [i, title] of (['第一卷', '第二卷'] as const).entries()) {
      const path = [sample.s1, sample.s2][i] ?? ''
      if (sample.extra) {
        await upload(page, title, backup(path, sample.extra[i]))
        await page.getByRole('button', { name: '確認匯入' }).click()
        await expect(slot(page, title)).toContainText(path.length === 6 ? '終章' : `已落 ${path.length} 案`)
      } else {
        await slot(page, title).getByRole('button', { name: '開始新卷' }).click()
        await decide(page, path)
        await page.getByRole('button', { name: '回到選卷' }).click()
      }
    }
    const before = await both(page)
    expect(before).toMatchObject({ s1: { moves: { length: sample.s1.length } }, s2: { moves: { length: 6 } } })
    if (sample.extra) expect(before).toMatchObject({ s1: sample.extra[0], s2: sample.extra[1] })
    steps['RC.1'] = before

    /** Decisions, old case and revision are all as given, and the build that runs now can play them. */
    const holds = async (step: string, records: typeof before, path: string) => {
      steps[step] = await both(page)
      expect(steps[step]).toEqual(records)
      await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
      await expect(caseHeading(page)).toContainText(`第 0${path.length + 1} 案`)
      await expect(seals(page)).toHaveCount(path.length)
      await page.getByRole('button', { name: '回到選卷' }).click()
      await slot(page, '第二卷').getByRole('button', { name: '重看終章' }).click()
      await expect(page.getByRole('heading', { level: 2, name: sample.ending })).toBeVisible()
      await expect(seals(page)).toHaveCount(6)
      await page.getByRole('button', { name: '回到選卷' }).click()
      expect(await both(page)).toEqual(records)
    }
    /** One more decision and one more look at the old case, so that this build has written both kinds of record. */
    const play = async (choice: string, opinion: '私售' | '護棚', unread: boolean) => {
      await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
      await decide(page, choice)
      if (unread) {
        await page.getByRole('button', { name: /翻開領料單/ }).click()
        await page.keyboard.press('Escape')
      }
      await page.getByRole('button', { name: opinion, exact: true }).click()
      await expect(page.getByRole('button', { name: opinion, exact: true })).toHaveAttribute('aria-pressed', 'true')
      await page.getByRole('button', { name: '回到選卷' }).click()
      const written = await both(page)
      expect(written.s2).toEqual(before.s2)
      expect(written.s1).toMatchObject({ inquiry: { seen: ['ledger'], theory: THEORY[opinion] } })
      return written
    }
    // When this build replaces RC.1, Then nothing on record has moved
    await change(page, site, 'dist')
    await holds('this build', before, sample.s1)
    // When the player goes on here and RC.1 is put back, Then RC.1 reads what this build wrote
    const here = await play('B', sample.opinions[0], !sample.extra)
    expect(here.s1).toMatchObject({ moves: { length: sample.s1.length + 1 } })
    await change(page, site, RC1)
    await holds('RC.1 again, after this build wrote', here, `${sample.s1}B`)
    // And the way forward is open again with what was written in RC.1
    const there = await play('A', sample.opinions[1], false)
    expect(there.s1).toMatchObject({ moves: { length: sample.s1.length + 2 } })
    await change(page, site, 'dist')
    await holds('this build again, after RC.1 wrote', there, `${sample.s1}BA`)
    writeFileSync(info.outputPath('drill.json'), JSON.stringify(steps, null, 2))
    await site.stop()
  })
}

test('[T22-D2] An RC.1 player is safe from a broken candidate and from an old tab', async ({ page, context }) => {
  const site = await serve(RC1, { proper: true })
  await page.goto(site.url)
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'AB')
  await expect(footer(page)).toContainText(READY)
  const before = await both(page)
  // When this build arrives with a file missing
  site.dir = 'dist'
  site.missing = /assets\/.*\.css$/
  expect((await updateTo(page, versionIn('dist'))).outcome).toBe('failed')
  // Then RC.1 offers nothing and still opens without a network
  await expect(swap(page)).toHaveCount(0)
  await context.setOffline(true)
  site.down = true
  const old = await context.newPage()
  await old.goto(site.url)
  await expect(footer(old)).toContainText('版本 0.5.0-rc.1')
  await expect(slot(old, '第一卷')).toContainText('已落 2 案')
  // When it arrives complete while that second tab is open
  await context.setOffline(false)
  site.down = false
  site.missing = null
  expect((await updateTo(page, versionIn('dist'))).outcome).toBe('waiting')
  await swap(page).click()
  await expect(page.getByText('請先關閉其他')).toBeVisible()
  await expect(caseHeading(page)).toContainText('第 03 案')
  await expect(footer(old)).toContainText('版本 0.5.0-rc.1')
  // Then closing it is all it takes
  await old.close()
  await switchAlone(page, footer(page).getByText(shown('dist')))
  expect(await both(page)).toEqual(before)
  await site.stop()
})

for (const [name, from, to] of [['this build over RC.1', RC1, 'dist'], ['RC.1 back over this build', 'dist', RC1]] as const) {
  test(`[T22-D3] Published step by step, ${name} never serves a mixed game`, async ({ page, browser }) => {
    // Hashed files first, then the page, sw.js last, with everything from before kept
    const live = temp()
    cpSync(from, live, { recursive: true })
    const site = await serve(live, { proper: true })
    const failures: string[] = []
    await page.goto(site.url)
    await expect(footer(page)).toContainText(READY)
    await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
    await decide(page, 'AB')
    const before = await both(page)
    const steps: [() => void, string][] = [
      [() => cpSync(join(to, 'assets'), join(live, 'assets'), { recursive: true }), shown(from)],
      [() => cpSync(join(to, 'index.html'), join(live, 'index.html')), shown(to)],
      [() => cpSync(join(to, 'sw.js'), join(live, 'sw.js')), shown(to)],
    ]
    for (const [i, [publish, version]] of steps.entries()) {
      publish()
      // A newcomer gets one whole version at every step and can play it
      const context = await browser.newContext({ locale: 'zh-TW' })
      const newcomer = await context.newPage()
      newcomer.on('pageerror', (error) => failures.push(`step ${i + 1}: ${error.message}`))
      newcomer.on('response', (response) => response.status() >= 400 && failures.push(`step ${i + 1}: ${response.status()} ${response.url()}`))
      await newcomer.goto(site.url)
      await expect(footer(newcomer)).toContainText(version)
      await slot(newcomer, '第一卷').getByRole('button', { name: '開始新卷' }).click()
      await decide(newcomer, 'A')
      // While page and worker disagree, either version admits that there is no offline copy
      await expect(footer(newcomer)).toContainText(i === 1 ? '沒有備妥' : READY)
      await context.close()
      // The player who was already here keeps the old version, and it still works on reload
      await page.reload()
      await expect(footer(page)).toContainText(shown(from))
      await expect(slot(page, '第一卷')).toContainText('已落 2 案')
    }
    expect(failures).toEqual([])
    // A page from before the change can still fetch its own files
    for (const file of readdirSync(join(from, 'assets'))) expect((await fetch(`${site.url}assets/${file}`)).status).toBe(200)
    await expect(swap(page)).toBeVisible()
    await swap(page).click()
    await expect(footer(page)).toContainText(shown(to))
    expect(await both(page)).toEqual(before)
    await site.stop()
  })
}

for (const size of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test(`[T17-D5] At ${size.width} px the offer of a new version moves nothing the player is about to press`, async ({ page }) => {
    await page.setViewportSize(size)
    const site = await serve('dist')
    await page.goto(site.url)
    await expect(footer(page)).toContainText(READY)
    await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
    await decide(page, 'AB')
    const next = process.env.TIANJI_NEXT_BUILD ?? ''
    /** Where every control stands on the page, whatever the scroll position. */
    const places = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('button, summary, .file')]
          .filter((one) => one.checkVisibility() && !one.closest('.update'))
          .map((one) => {
            const { x, y } = one.getBoundingClientRect()
            return `${one.textContent?.trim()} ${Math.round(x)} ${Math.round(y + scrollY)}`
          }),
      )
    /** Whatever the offer lies over. */
    const covered = () =>
      page.evaluate(() => {
        const offer = document.querySelector('.update')?.getBoundingClientRect()
        if (!offer) return ['no offer']
        return [...document.querySelectorAll('button, summary, .file, p, h1, h2, h3')]
          .filter((one) => one.checkVisibility() && !one.closest('.update'))
          .filter((one) => {
            const { top, bottom, left, right } = one.getBoundingClientRect()
            return top < offer.bottom && bottom > offer.top && left < offer.right && right > offer.left
          })
          .map((one) => one.textContent)
      })
    /** Opens the page with a new version on its way that arrives only when told to. */
    const visit = async () => {
      let arrive = () => {}
      site.hold = { path: /css$/, until: new Promise<void>((resolve) => (arrive = resolve)) }
      site.dir = next
      await page.goto(site.url)
      await expect(footer(page)).toContainText(READY)
      return async () => {
        arrive()
        await expect(swap(page)).toBeVisible()
      }
    }
    const resume = slot(page, '第一卷').getByRole('button', { name: '續讀' })
    // Given the button is already pressed down when the offer arrives
    const arrive = await visit()
    await expect(resume).toBeVisible()
    const opening = await places()
    const box = await resume.boundingBox()
    if (!box) throw new Error('no button')
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await arrive()
    expect(await places()).toEqual(opening)
    expect(await covered()).toEqual([])
    if (size.width > 1000) await expect(swap(page)).toBeInViewport({ ratio: 1 })
    await page.mouse.up()
    // Then the press counts
    await expect(caseHeading(page)).toContainText('第 03 案')
    // And the offer stays at hand without lying over anything
    await swap(page).scrollIntoViewIfNeeded()
    expect(await covered()).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    // When it arrives during a case instead, Then the choices stay where they are as well
    await page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration()
      await registration?.unregister()
      for (const name of await caches.keys()) await caches.delete(name)
    })
    site.hold = null
    site.dir = 'dist'
    await page.goto(site.url)
    await expect(footer(page)).toContainText(READY)
    const again = await visit()
    await resume.click()
    await expect(caseHeading(page)).toContainText('第 03 案')
    const during = await places()
    await again()
    expect(await places()).toEqual(during)
    await site.stop()
  })
}

test('[T22-D4] Closing the door to newcomers leaves players their game and their backup', async ({ page, browser }) => {
  const live = temp()
  cpSync('dist', live, { recursive: true })
  const site = await serve(live, { proper: true })
  await page.goto(site.url)
  await expect(footer(page)).toContainText(READY)
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await decide(page, 'AB')
  // When the page is replaced by the notice and the game stays reachable under a second name
  cpSync('dist/index.html', join(live, 'resume.html'))
  cpSync('docs/paused.html', join(live, 'index.html'))
  // Then a newcomer reads the notice instead of starting
  const context = await browser.newContext({ locale: 'zh-TW' })
  const newcomer = await context.newPage()
  await newcomer.goto(site.url)
  await expect(newcomer.getByRole('heading', { level: 1 })).toContainText('暫停')
  await expect(newcomer.getByRole('button')).toHaveCount(0)
  await context.close()
  // A player with an offline copy does not notice
  await page.reload()
  await expect(slot(page, '第一卷')).toContainText('已落 2 案')
  // And a player whose copy is gone finds the record behind the link on the notice
  await page.evaluate(async () => {
    await (await navigator.serviceWorker.getRegistration())?.unregister()
    await Promise.all((await caches.keys()).map((name) => caches.delete(name)))
  })
  await page.goto(site.url)
  await page.getByRole('link', { name: /已有進度/ }).click()
  await expect(slot(page, '第一卷')).toContainText('已落 2 案')
  expect(JSON.parse(await download(page, '下載備份')).moves).toHaveLength(2)
  await site.stop()
})
