// End-to-end smoke test for the portable build. Requires Playwright Chromium.
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { usable } from './rules.mjs'

const browser = await chromium.launch()
const errors = []
const page = await browser.newPage({
  viewport: { width: 1366, height: 768 },
  reducedMotion: process.env.TIANJI_MOTION ? 'no-preference' : 'reduce',
})
page.setDefaultTimeout(10500)
page.on('pageerror', (e) => errors.push(e.message))
page.on('request', (req) => {
  if (/^https?:/.test(req.url())) errors.push(req.url())
})
const file = new URL('./dist/TianJi-RPG.html', import.meta.url)
const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('tianji.zhaoye.1')))
const click = async (id) => {
  const root = (await page.locator('dialog[open]').count()) ? 'dialog ' : ''
  await page
    .locator(root + '[data-do="' + id + '"]:visible')
    .first()
    .click()
}
const heading = async (text) => page.locator('dialog[open] #head').filter({ hasText: text }).waitFor()
const waitSave = async (k, v) =>
  page.waitForFunction(([k, v]) => JSON.parse(localStorage.getItem('tianji.zhaoye.1'))?.[k] === v, [k, v])
const screenshot = async (n) => {
  if (process.env.TIANJI_SHOTS)
    await page.screenshot({ path: process.env.TIANJI_SHOTS + '/' + n + '.jpg', quality: 90 })
}
const point = async (id) => {
  await click('map')
  await click('to.' + id)
}
const play = async () => {
  await page.goto(file.href)
  await click('oracle')
  await click('flip.2')
  await click('read.4')
  await click('mark')
  await click('journal')
  const text = '橋上拾音。<script>noop()</script>'
  await page.fill('#memo', text)
  await click('close')
  await click('start')
  await screenshot('village')
  await page.keyboard.down('ArrowLeft')
  await page.waitForTimeout(300)
  await page.keyboard.up('ArrowLeft')
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('tianji.zhaoye.1')).x < 792)
  await click('to.master')
  await heading('晏師父')
  await click('mirror')
  await click('track')
  await heading('泉眼')
  await click('unlock')
  assert.match(await page.locator('#hint').textContent(), /中間/)
  await click('flip.1')
  await click('unlock')
  await heading('加入隊伍')
  await click('party')
  await click('bond.1')
  await click('close')
  assert.equal((await save()).bond, '金桂')
  console.log('PASS | archive, journal, keyboard, encounter, puzzle, fox')
  await point('girl')
  await heading('青禾')
  await click('accept')
  for (const [index, total] of [
    [0, 1],
    [1, 3],
    [2, 7],
  ]) {
    await point('herb' + index)
    await waitSave('herbs', total)
  }
  await click('side')
  await heading('青禾')
  await click('give')
  assert.equal((await save()).garden, 2)
  await point('bridge')
  await heading('風鈴')
  await click('close')
  await point('dock')
  await heading('銀魚')
  await click('close')
  await click('track')
  await waitSave('map', 1)
  await page.reload()
  await click('start')
  assert.equal((await save()).note, text)
  assert.deepEqual((await save()).marks, [4])
  console.log('PASS | side quest, two hidden inscriptions, map transition and reload')
  await click('chase')
  await click('hunt')
  for (const i of [1, 2, 3]) {
    for (let attempt = 0; attempt < 28 && (await save()).lights < i; attempt++) {
      const spot = await page.locator('#wisp').boundingBox()
      if (!spot) break
      await page.mouse.click(spot.x, spot.y)
      await page.waitForTimeout(210)
    }
    await waitSave('lights', i)
  }
  await heading('雙音鈴')
  await click('close')
  await point('stone')
  await heading('碑文')
  await click('river')
  await heading('渡川手札')
  const album = await page.innerText('dialog')
  for (const text of ['阿沅', '末青', '阿禾', '每場戰鬥多一包']) assert.ok(album.includes(text))
  await click('close')
  console.log('PASS | firefly chase and companion growth')
  await page.setViewportSize({ width: 390, height: 844 })
  await click('track')
  await heading('長明燈')
  await click('flip.2')
  await click('flip.0')
  await click('unlock')
  await click('track')
  await heading('雷晶柱')
  await click('flip.0')
  await click('unlock')
  await click('track')
  await page.locator('#duel:visible').waitFor()
  await screenshot('battle-mobile')
  await click('retreat')
  await click('track')
  await page.locator('#duel:visible').waitFor()
  await page.setViewportSize({ width: 1366, height: 768 })
  await screenshot('battle')
  const cast = async (id) => {
    await click('cast.' + id)
    await page.waitForFunction(() => !document.querySelector('.fx'))
  }
  for (const move of [5, 2, 2, 5]) await cast(move)
  await heading('先退一步')
  await click('fight')
  for (const move of [2, 8, 1, 2]) await cast(move)
  await heading('殘音')
  await click('return')
  console.log('PASS | mobile seals, retreat, defeat, retry, joint strike, victory')
  await click('profile')
  const fileResult = page.waitForEvent('download')
  await click('export')
  const json = await readFile(await (await fileResult).path())
  assert.ok(usable(JSON.parse(json)))
  await click('close')
  for (const choice of ['村', '山', '鈴']) {
    await click('track')
    await heading('小白')
    await click('finish.' + choice)
    await click('journal')
    const data = await save()
    assert.equal(data.ending, choice)
    assert.ok(usable(data))
    assert.equal(data.learned.length, 8)
    assert.equal(await page.locator('#memo').inputValue(), text)
    await click('close')
    if (choice === '鈴') break
    await click('profile')
    await page.setInputFiles('#restore', { name: 'journey.json', mimeType: 'application/json', buffer: json })
    await heading('載入')
    await click('apply')
    await click('start')
  }
  await click('party')
  await click('spirits')
  await click('trial')
  await click('seal.0')
  assert.match(await page.textContent('#clue'), /再試/)
  assert.equal((await save()).seals, 0)
  await click('clue')
  assert.match(await page.textContent('#clue'), /河/)
  await screenshot('trial')
  for (const id of [2, 5, 1, 6, 4, 3, 0, 7]) await click('seal.' + id)
  await click('spirits')
  await click('swap')
  await click('close')
  await page.reload()
  await click('start')
  assert.ok(await page.locator('#pet .a7').isVisible())
  assert.equal((await save()).companion, 'wolf')
  console.log('PASS | eight seals, wolf joins after the ending and travels through a reload')
  // A player can finish a regular ending before collecting the fireflies.
  const lateHunt = { ...await save(), ending: '山', lights: 0, map: 1, x: 807, y: 735 }
  assert.ok(usable(lateHunt))
  await page.evaluate((data) => localStorage.setItem('tianji.zhaoye.1', JSON.stringify(data)), lateHunt)
  await page.reload()
  await click('start')
  await click('chase')
  await click('hunt')
  assert.ok(await page.locator('#pet .a4').isVisible())
  assert.ok((await save()).chase)
  await click('party')
  await click('spirits')
  await click('swap')
  await click('close')
  assert.equal((await save()).chase, false)
  assert.ok(await page.locator('#pet .a7').isVisible())
  console.log('PASS | postgame firefly hunt brings back the fox and pauses on switching to wolf')
  await click('profile')
  const before = await save()
  await page.setInputFiles('#restore', {
    name: 'invalid.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  })
  await page.locator('.alert').waitFor()
  assert.deepEqual(await save(), before)
  await click('reset')
  await click('erase')
  assert.equal((await save()).started, false)
  assert.equal((await save()).note, text)
  assert.equal((await save()).seals, 8)
  assert.equal((await save()).companion, 'fox')
  await page.evaluate(() => localStorage.setItem('tianji.zhaoye.1', 'bad-save'))
  await page.reload()
  await click('start')
  assert.equal(await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1')), 'bad-save')
  assert.deepEqual(errors, [])
  console.log('PASS | three endings, all trigrams, backup, guarded import, reset, bad save, no network')
}
try {
  await play()
} catch (e) {
  await screenshot('error')
  console.log(errors, await save().catch(() => null))
  throw e
} finally {
  await browser.close()
}
