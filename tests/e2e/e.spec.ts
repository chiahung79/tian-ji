import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { caseHeading, decide, gateWrites, option, record, slot, start } from './helpers'

/** Counts the tones a page starts, so silence and a bell can be told apart without listening. The slow swell of the water is
    also made by an oscillator, far below anything a person can hear. */
async function listen(page: Page) {
  await page.addInitScript(() => {
    const voices = { bells: 0 }
    Object.assign(window, { voices })
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      if (this.frequency.value > 20) voices.bells += 1
      start.apply(this, args)
    }
  })
  return () => page.evaluate(() => (window as unknown as { voices: { bells: number } }).voices.bells)
}
const mute = (page: Page) => page.getByRole('button', { name: '聲音' })
const sky = (page: Page) => page.evaluate(() => document.documentElement.dataset.sky)

test('[E1] The bell answers when it is struck, and stays quiet once it is told to', async ({ page }) => {
  const heard = await listen(page)
  // Given nobody has touched the page, Then it makes no sound
  await page.goto('./')
  await expect(slot(page, '第一卷')).toContainText('空卷')
  expect(await heard()).toBe(0)
  // When I strike the bell on the opening sheet, Then it sounds and nothing is recorded
  await page.getByRole('button', { name: '敲一下鐘' }).click()
  await expect.poll(heard).toBeGreaterThan(0)
  expect(await record(page, 's1')).toBeNull()
  // When I turn the sound off, Then neither the bell nor a decision is heard, also after a reload
  await expect(mute(page)).toHaveAttribute('aria-pressed', 'true')
  await mute(page).click()
  await expect(mute(page)).toHaveAttribute('aria-pressed', 'false')
  await page.reload()
  await expect(mute(page)).toHaveAttribute('aria-pressed', 'false')
  await page.getByRole('button', { name: '敲一下鐘' }).click()
  await start(page)
  await decide(page, 'A')
  expect(await heard()).toBe(0)
})

test('[E1] A decision rings the bell only once it is on record', async ({ page }) => {
  const heard = await listen(page)
  const setWrites = await gateWrites(page)
  await start(page)
  const before = await heard()
  // When the write fails, Then the bell keeps silent
  await setWrites({ failure: true })
  await option(page, 'B').click()
  await page.getByRole('button', { name: '確認落筆' }).click()
  await expect(page.getByRole('alert')).toContainText('SAVE_FAILED')
  expect(await heard()).toBe(before)
  // When the retry is saved, Then it rings
  await setWrites({ failure: false })
  await page.getByRole('button', { name: '重試' }).click()
  await expect(caseHeading(page)).toContainText('第 02 案')
  await expect.poll(heard).toBeGreaterThan(before)
  // And looking at a choice without taking it does not
  const after = await heard()
  await option(page, 'A').click()
  await page.getByRole('button', { name: '取消' }).click()
  expect(await heard()).toBe(after)
})

test('[E2] Each generation has its own sky and its own person', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await expect.poll(() => sky(page)).toBe('night')
  await start(page)
  for (const [turn, sight, who] of [[1, 'dusk', '阿沅'], [2, 'dusk', '阿沅'], [3, 'rain', '末青'], [4, 'rain', '末青'], [5, 'dawn', '阿禾'], [6, 'dawn', '阿禾']] as const) {
    await expect(caseHeading(page)).toContainText(`第 0${turn} 案`)
    expect(await sky(page)).toBe(sight)
    await expect(page.locator(`.case [data-person="${who}"]`)).toBeVisible()
    await decide(page, 'A')
    if (turn === 6) break
  }
  expect(await sky(page)).toBe('dawn')
  // And leaving goes back to the night of the opening
  await page.getByRole('button', { name: '回到選卷' }).click()
  await expect.poll(() => sky(page)).toBe('night')
})

test('[E3] On a phone the river opens the page and moves on to the place in question', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await start(page)
  const river = page.locator('.strip svg.river')
  const box = await river.boundingBox()
  // The drawing spans the screen from its very top and takes a good part of it
  expect(box).toMatchObject({ x: 0, y: 0, width: 390 })
  expect(box?.height).toBeGreaterThan(240)
  // After a decision the view starts at the new trace and ends at the next place
  const place = () => river.locator('.camera').evaluate((node) => getComputedStyle(node).transform)
  const first = await place()
  await decide(page, 'A')
  const trace = await place()
  await expect.poll(place, { timeout: 6000 }).not.toBe(trace)
  // And it comes to rest where the chronicle stands when it is opened again
  const other = await page.context().newPage()
  await other.setViewportSize({ width: 390, height: 844 })
  await other.goto('./')
  await slot(other, '第一卷').getByRole('button', { name: '續讀' }).click()
  await expect(caseHeading(other)).toContainText('第 02 案')
  const rest = await other.locator('.strip .camera').evaluate((node) => getComputedStyle(node).transform)
  await other.close()
  expect(rest).not.toBe(first)
  expect(rest).not.toBe(trace)
  await expect.poll(place, { timeout: 6000 }).toBe(rest)
})

test('[E4] The finished river can be kept as a picture', async ({ page }) => {
  for (const [width, name, path] of [[390, '第一卷', 'ABAABA'], [1440, '第二卷', 'BABBAB']] as const) {
    await page.setViewportSize({ width, height: 900 })
    await start(page, name)
    await expect(page.getByRole('button', { name: '存下這條河' })).toHaveCount(0)
    await decide(page, path)
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: '存下這條河' }).click()
    const file = await download
    expect(file.suggestedFilename()).toMatch(/^duchuan-.+\.png$/)
    const bytes = await readFile(await file.path())
    // A real PNG of the promised size, with a painted river and not an empty sheet
    expect(bytes.subarray(1, 4).toString()).toBe('PNG')
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1080, 1440])
    const { colours, black } = await page.evaluate(async (data) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const canvas = Object.assign(document.createElement('canvas'), { width: 54, height: 72 })
      const pen = canvas.getContext('2d')
      pen?.drawImage(image, 0, 0, 54, 72)
      const { data: pixels = [] } = pen?.getImageData(0, 0, 54, 50) ?? {}
      const seen = new Map<string, number>()
      for (let i = 0; i < pixels.length; i += 4) {
        const colour = [pixels[i], pixels[i + 1], pixels[i + 2]].map((one = 0) => one >> 4).join()
        seen.set(colour, (seen.get(colour) ?? 0) + 1)
      }
      return { colours: seen.size, black: seen.get('0,0,0') ?? 0 }
    }, bytes.toString('base64'))
    expect(colours).toBeGreaterThan(20)
    // A shape whose look got lost on the way turns black. Nothing in the morning light is
    expect(black).toBe(0)
  }
})

test('[E4] A picture that cannot be made is admitted, and the chronicle is untouched', async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.toBlob = (done) => done(null)
  })
  await start(page)
  await decide(page, 'AAABBB')
  const before = await record(page, 's1')
  await page.getByRole('button', { name: '存下這條河' }).click()
  await expect(page.getByRole('alert')).toContainText('這次沒有畫成')
  expect(await record(page, 's1')).toEqual(before)
  // And the notice does not follow me into the other chronicle
  await page.getByRole('button', { name: '回到選卷' }).click()
  await slot(page, '第一卷').getByRole('button', { name: '看終章' }).click()
  await expect(page.getByRole('button', { name: '存下這條河' })).toBeVisible()
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('[E5] With reduced motion every scene is still, complete and at its place', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./')
  await page.getByRole('button', { name: '敲一下鐘' }).click()
  const moving = () => page.evaluate(() => document.getAnimations().length)
  expect(await moving()).toBe(0)
  await start(page)
  for (const choice of 'BABABA') {
    await decide(page, choice)
    expect(await moving()).toBe(0)
    // The new trace is drawn in full at once
    const faint = await page.locator('.strip [data-layer^="mark"]').evaluateAll((nodes) => nodes.filter((node) => getComputedStyle(node).opacity !== '1').length)
    expect(faint).toBe(0)
  }
})

test('[E6] What never stops moving repaints at most eight times a second', async ({ page }) => {
  // A drawing repainted sixty times a second for as long as somebody reads would drain a phone
  const restless = () =>
    page.evaluate(() =>
      document.getAnimations().flatMap((one) => {
        const { iterations, duration } = one.effect?.getComputedTiming() ?? {}
        if (iterations !== Infinity) return []
        const frames = (one.effect as KeyframeEffect).getKeyframes()
        const beats = frames.slice(1).map((frame, i) => {
          const from = frames[i]
          const steps = Number(/^steps\((\d+)/.exec(from?.easing ?? '')?.[1] ?? Infinity)
          return ((frame.computedOffset - (from?.computedOffset ?? 0)) * Number(duration)) / steps
        })
        return [{ name: (one as CSSAnimation).animationName, beat: Math.round(Math.min(...beats)) }]
      }),
    )
  await page.goto('./')
  const night = await restless()
  await start(page)
  await decide(page, 'AB')
  const rain = await restless()
  for (const [scene, moving] of Object.entries({ night, rain })) {
    expect(moving.length, scene).toBeGreaterThan(0)
    expect(moving.filter(({ beat }) => beat < 125), scene).toEqual([])
  }
})

test('[E7] A river nobody can see stands still', async ({ page }) => {
  // Water that runs below the fold or behind a box is paid for by the battery and enjoyed by nobody
  const running = () =>
    page.evaluate(() => {
      const loops = document.getAnimations().filter((one) => one.effect?.getComputedTiming().iterations === Infinity && one.playState === 'running')
      const boxed = loops.filter((one) => (one.effect as KeyframeEffect).target?.closest('dialog')).length
      return { page: loops.length - boxed, boxed }
    })
  const foot = () => page.evaluate(() => scrollTo(0, document.body.scrollHeight))
  const top = () => page.evaluate(() => scrollTo(0, 0))
  for (const [width, height] of [[390, 560], [1280, 560]] as const) {
    await page.setViewportSize({ width, height })
    await page.goto('./')
    await expect.poll(async () => (await running()).page).toBeGreaterThan(0)
    if (width === 390) {
      await foot()
      await expect.poll(running).toEqual({ page: 0, boxed: 0 })
    }
    await start(page, width === 390 ? '第一卷' : '第二卷')
    await decide(page, 'AB')
    await expect.poll(async () => (await running()).page).toBeGreaterThan(0)
    // Reading on past the river, and coming back to it. A wide page is short: part of the river stays in view and runs
    await foot()
    if (width === 390) await expect.poll(running).toEqual({ page: 0, boxed: 0 })
    else expect((await running()).page).toBeGreaterThan(0)
    await top()
    await expect.poll(async () => (await running()).page).toBeGreaterThan(0)
    // Behind a box only the box moves, though the river would still be in view
    await page.locator(width === 390 ? '.strip' : '.map.beside button.pin').first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect.poll(async () => (await running()).page).toBe(0)
    await expect(page.locator(width === 390 ? '.strip .river' : '.map.beside .river')).not.toHaveAttribute('data-resting')
    if (width === 390) await expect.poll(async () => (await running()).boxed).toBeGreaterThan(0)
    await page.keyboard.press('Escape')
    await expect.poll(async () => (await running()).page).toBeGreaterThan(0)
  }
})

test('[E8] The name board hangs clear of the warehouse', async ({ page }) => {
  await start(page)
  await decide(page, 'AAA')
  const gap = await page.locator('.map.beside .river').evaluate((river) => {
    const box = (part: string) => river.querySelector<SVGGraphicsElement>(part)?.getBBox()
    const [board, store] = [box('[data-layer="echo-02A"]'), box('[data-part="store"]')]
    if (!board || !store) return null
    return Math.max(store.x - board.x - board.width, board.x - store.x - store.width, store.y - board.y - board.height, board.y - store.y - store.height)
  })
  expect(gap).toBeGreaterThan(3)
})

test('[E9] The first sheet and the last one lead back to the main game', async ({ page }) => {
  const back = page.getByRole('link', { name: '回到《照夜行》' })
  const parent = () => back.evaluate((link: HTMLAnchorElement) => link.href === new URL('..', location.href).href)
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 720 })
    await page.goto('./')
    await expect(back).toBeInViewport({ ratio: 1 })
    expect((await back.boundingBox())?.height).toBeGreaterThanOrEqual(44)
    expect(await parent()).toBe(true)
  }
  // Inside a chronicle the way up is the list of volumes, until the story is over
  await start(page)
  await expect(back).toHaveCount(0)
  await decide(page, 'ABABAB')
  await expect(back).toHaveCount(1)
  expect(await parent()).toBe(true)
})

test('[E10] A thumb resting on the words does not pick them up', async ({ page }) => {
  // A phone picks up the word under a long press. A double click asks for the same word.
  const taken = async (words = page.locator('p:visible').first()) => {
    await words.dblclick({ position: { x: 14, y: 12 } })
    return page.evaluate(() => String(getSelection()))
  }
  await page.goto('./')
  await expect(slot(page, '第一卷')).toContainText('空卷')
  expect(await taken()).toBe('')
  await start(page)
  await expect(option(page, 'A')).toBeVisible()
  expect(await taken()).toBe('')
  // Firefox lets the words of a box be picked up unless it is told otherwise
  await option(page, 'A').click()
  expect(await taken(page.locator('dialog[open] p').first())).toBe('')
})
