import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { createServer, preview } from 'vite'
import assert from 'node:assert/strict'
import { inside } from './fixture.mjs'

const browser = await chromium.launch()
try {
  for (const development of [true, false]) {
    const server = development
      ? await createServer({ configFile: 'realm/vite.mjs', server: { host: '127.0.0.1', port: 5186 } }).then(
          (s) => s.listen(),
        )
      : await preview({ build: { outDir: 'realm/dist' }, preview: { host: '127.0.0.1', port: 4186 } })
    try {
      const origin = server.resolvedUrls.local[0]
      const ctx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        isMobile: true,
      })
      const page = await ctx.newPage()
      await inside(page)
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))
      page.setDefaultTimeout(8000)
      await page.goto(origin)
      await page.tap('[data-do="profile"]:visible')
      await page.tap('[data-do="edit"]')
      await page.fill('#alias', '初月')
      await page.tap('[data-do="face.4"]')
      await page.tap('[data-do="saveMember"]')
      await page.tap('dialog .close')
      await page.tap('nav [data-do="academy"]')
      for (const [id, right] of [[0, 1], [1, 0], [2, 2]]) {
        await page.tap('[data-do="lesson.' + id + '"]')
        await page.tap('[data-do="answer.' + ((right + 1) % 3) + '"]')
        assert.match(await page.textContent('#feedback'), /再試/)
        await page.tap('[data-do="answer.' + right + '"]')
        await page.tap('dialog [data-do="academy"]')
      }
      await page.reload()
      await page.tap('[data-do="profile"]:visible')
      assert.match(await page.innerText('dialog'), /初月/)
      assert.match(await page.innerText('dialog'), /3 \/ 3/)
      await page.tap('dialog .close')
      await page.tap('[data-do="library"]:visible')
      await page.tap('[data-do="card.2"]')
      await page.fill('#reflection', '溪流穿過兩岸')
      const ready = page.waitForEvent('download')
      await page.tap('[data-do="downloadCard"]')
      const image = await readFile(await (await ready).path())
      assert.equal(image.subarray(1,4).toString(), 'PNG')
      assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)], [1200,900])
      await page.reload()
      await page.tap('[data-do="profile"]:visible')
      await page.tap('[data-do="card.2"]')
      assert.equal(await page.inputValue('#reflection'), '溪流穿過兩岸')
      await page.tap('dialog .close')
      const member = await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1'))
      await page.tap('[data-do="cover.1"]')
      await page.reload()
      await page.tap('#start')
      await page.tap('[data-do="demo.鈴"]')
      assert.equal(await page.innerText('#place'), '潮音洲')
      // The help shows how to fight in this place first. The other places stay folded until they are wanted.
      await page.tap('[data-do="menu"]')
      await page.tap('dialog [data-do="help"]')
      assert.deepEqual(await page.locator('.tactic[open] summary').allInnerTexts(), ['卷二・潮音洲'])
      await page.tap('.tactic:has-text("卷五") summary')
      assert.ok(await page.isVisible('.tactic:has-text("卷五") dl'))
      assert.equal(await page.isVisible('.tactic:has-text("卷四") dl'), false)
      await page.tap('dialog .close')
      await page.tap('#hud [data-do="home"]')
      assert.equal(await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1')), member)
      await page.tap('[data-do="cover.2"]')
      await page.reload()
      assert.equal(await page.innerText('h1 span'), '卷三')
      await page.tap('#start')
      await page.tap('[data-do="borrow.潮"]')
      assert.equal(await page.innerText('#place'), '星落關')
      await page.tap('#hud [data-do="home"]')
      assert.equal(await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1')), member)
      await page.tap('[data-do="cover.3"]')
      await page.reload()
      assert.equal(await page.innerText('h1 span'), '卷四')
      await page.tap('#start')
      await page.tap('[data-do="visit.路"]')
      await page.tap('#task')
      await page.tap('[data-do="startClock"]')
      await page.tap('#task')
      await page.tap('dialog [data-do="sundial"]')
      await page.tap('[data-do="wind.3"]')
      await page.waitForSelector('dialog #head:text("水車")')
      await page.tap('dialog .close')
      await page.tap('#hud [data-do="home"]')
      assert.equal(await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1')), member)
      await page.tap('[data-do="cover.4"]')
      await page.reload()
      assert.equal(await page.innerText('h1 span'),'卷五')
      await page.tap('#start')
      await page.tap('[data-do="mist.晨"]')
      await page.tap('#task')
      await page.tap('[data-do="seek"]')
      await page.tap('#task')
      await page.tap('[data-do="stone.1"]')
      await page.tap('[data-do="stone.6"]')
      await page.waitForSelector('dialog #head:text("渡船")')
      await page.tap('dialog .close')
      await page.tap('#hud [data-do="home"]')
      assert.equal(await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1')), member)
      await page.tap('[data-do="cover.5"]')
      await page.reload()
      assert.equal(await page.innerText('h1 span'),'卷六')
      await page.tap('#start')
      await page.tap('[data-do="borrowWind.橋"]')
      await page.tap('#task')
      await page.tap('[data-do="seekKites"]')
      await page.tap('#task')
      await page.tap('[data-do="terms.3"]')
      await page.tap('[data-do="pinTerm"]')
      await page.tap('dialog .close')
      await page.tap('#hud [data-do="home"]')
      assert.equal(await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1')), member)
      await page.tap('[data-do="cover.6"]')
      await page.reload()
      assert.equal(await page.innerText('h1 span'),'卷七')
      await page.tap('#start')
      await page.tap('[data-do="borrowSand.返"]')
      await page.tap('#task')
      await page.tap('[data-do="seekGlass"]')
      await page.tap('#task')
      await page.tap('[data-do="rotateGlass.0"]')
      await page.tap('[data-do="rotateGlass.1"]')
      await page.tap('[data-do="lightGlass"]')
      await page.waitForSelector('dialog #head:text("舊影")')
      await page.tap('dialog .close')
      await page.tap('#hud [data-do="home"]')
      assert.equal(await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1')), member)
      await page.tap('[data-do="cover.7"]')
      await page.reload()
      assert.equal(await page.innerText('h1 span'),'卷八')
      await page.evaluate(async()=>{
        await Promise.all(['rain.webp','crane.webp','strings.svg'].map(file=>{
          const img=new Image()
          img.src=(getComputedStyle(document.documentElement).getPropertyValue('--rain')
            .includes('/realm/art/')?'/realm/art/':'art/')+file
          return img.decode()
        }))
      })
      await page.tap('#start')
      await page.tap('[data-do="borrowRain.燈"]')
      await page.tap('#task')
      await page.tap('[data-do="listen"]')
      await page.waitForSelector('dialog #head:text("琴亭")')
      await page.tap('dialog .close')
      await page.tap('#hud [data-do="home"]')
      assert.equal(await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1')), member)
      await page.tap('[data-do="cover.0"]')
      await page.tap('#start')
      const pad = await page.locator('#pad').boundingBox()
      const touch = await ctx.newCDPSession(page)
      const point = { x: pad.x + pad.width / 2, y: pad.y + pad.height / 2 }
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] })
      await touch.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ ...point, x: point.x + 32 }],
      })
      await page.waitForTimeout(340)
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await page.waitForFunction(() => JSON.parse(localStorage.getItem('tianji.zhaoye.1')).x > 792)
      await page.tap('#task')
      await page.tap('[data-do="mirror"]')
      await page.tap('#task')
      await page.tap('[data-do="flip.1"]')
      await page.tap('[data-do="unlock"]')
      await page.tap('dialog .close')
      assert.ok(await page.locator('#pet i').isVisible())
      for (const viewport of [
        { width: 360, height: 740 },
        { width: 844, height: 390 },
      ]) {
        await page.setViewportSize(viewport)
        await page.tap('.tools [data-do="library"]')
        const overflow = await page.locator('#modal').evaluate((el) => el.scrollWidth - el.clientWidth)
        assert.ok(overflow <= 1)
        await page.tap('dialog .close')
      }
      // A failed replacement must keep both the screen and the underlying record.
      await page.tap('.tools [data-do="profile"]')
      await page.tap('[data-do="reset"]')
      const before = await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1'))
      await page.evaluate(() => {
        Storage.prototype.setItem = () => { throw new DOMException('Quota', 'QuotaExceededError') }
      })
      await page.tap('[data-do="erase"]')
      await page.waitForSelector('dialog .alert')
      assert.ok(await page.locator('#field').isVisible())
      assert.equal(await page.evaluate(() => localStorage.getItem('tianji.zhaoye.1')), before)
      await page.tap('dialog .close')
      await page.tap('#hud [data-do="home"]')
      // The prequel is met near the top of the list, with its picture, and leads back here
      await page.setViewportSize({ width: 390, height: 844 })
      await page.tap('nav [data-do="school"]')
      assert.ok(await page.locator('.ferryCard h3').evaluate((title) => {
        const { left, top, width, height } = title.getBoundingClientRect()
        const card = title.parentElement
        return title.contains(document.elementFromPoint(left + width / 2, top + height / 2)) &&
          card.previousElementSibling.matches('.chapter') && !card.previousElementSibling.previousElementSibling.matches('.chapter') &&
          card.querySelector('svg').getBoundingClientRect().width > 200
      }))
      await page.tap('dialog a')
      await page.waitForSelector('#app button')
      assert.match(await page.title(), /渡川/)
      await page.getByRole('link', { name: '回到《照夜行》' }).tap()
      await page.waitForSelector('nav [data-do="school"]')
      assert.match(await page.title(), /照夜行/)
      assert.deepEqual(errors, [])
      await ctx.close()
      console.log(
        'PASS | ' +
          (development ? 'Vite dev' : 'Vite preview') +
          ' | profile, PNG card, isolated tide, snow, city, marsh, wind, sand and rain previews, academy, touch, phone portrait/landscape, failed write, prequel card and the way back',
      )
    } finally {
      await server.close()
    }
  }
} finally {
  await browser.close()
}
