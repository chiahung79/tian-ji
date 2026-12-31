import { readFile } from 'node:fs/promises'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { CASE_COPY, CARVED, closing, ENDING_COPY, LOST, REVIEWS, tally, WITNESSES } from '../copy-v1.1'
import { oracle } from '../oracle'
import {
  backup, caseHeading, chronicle, decide, map, marks, openScore, option, plant, record, score, slot, start, upload,
} from './helpers'
import { serve } from './server'

type Name = '第一卷' | '第二卷'
const dialog = (page: Page) => page.getByRole('dialog')
const echo = (page: Page) => page.getByRole('region', { name: '回音' })
const inquiry = (page: Page) => page.getByRole('region', { name: '查舊案' })
const primary = (page: Page) => page.locator('.picker .primary')
/** Drawn traces are named after their landmark: mark, echo, preview or ring. */
const art = (page: Page, layer: string) => map(page).locator(`[data-layer="${layer}"]`)

async function load(page: Page, name: Name, path: string, extra: object = {}) {
  await upload(page, name, backup(path, extra))
  await dialog(page).getByRole('button', { name: /^確認(匯入|取代)/ }).click()
  await expect(dialog(page)).toHaveCount(0)
}
const close = (page: Page) => dialog(page).getByRole('button', { name: '關閉' }).click()

test('[T00-A1] While saves are loading both slots are named and neither is called empty', async ({ page }) => {
  // Given storage that answers late
  await page.addInitScript(() => {
    const gate = new Promise<void>((release) => Object.assign(window, { release }))
    const open = IDBFactory.prototype.open
    IDBFactory.prototype.open = function (...args) {
      const request = open.apply(this, args)
      let answer: ((event: Event) => void) | undefined
      Object.defineProperty(request, 'onsuccess', { set: (handler) => (answer = handler) })
      request.addEventListener('success', (event) => void gate.then(() => answer?.call(request, event)))
      return request
    }
  })
  await page.goto('./')
  const slots = page.getByRole('region', { name: /^第[一二]卷$/ })
  await expect(slots).toHaveCount(2)
  await expect(slots.getByText('空卷')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /開始新卷|續讀/ })).toHaveCount(0)
  // When it answers, Then both are empty and the first slot is the way in
  await page.evaluate(() => (window as unknown as { release: () => void }).release())
  await expect(slots.getByText('空卷')).toHaveCount(2)
  await expect(primary(page)).toHaveCount(1)
  // And one click reaches the first case without writing anything
  await slot(page, '第一卷').getByRole('button', { name: '開始新卷' }).click()
  await expect(caseHeading(page)).toContainText('第 01 案')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.getByRole('button', { name: '回到選卷' }).click()
  await expect(slots.getByText('空卷')).toHaveCount(2)
})

test('[T00-A1] The opening offers one main action that fits what is on record', async ({ page }) => {
  const main = async (name: Name, action: string) => {
    await expect(primary(page)).toHaveCount(1)
    await expect(primary(page)).toContainText(action)
    await expect(slot(page, name).locator('.primary')).toHaveCount(1)
    // It is also the first slot in reading order
    await expect(page.getByRole('region', { name: /^第[一二]卷$/ }).first()).toHaveAccessibleName(name)
  }
  // Given nothing on record
  await page.goto('./')
  await expect(page.getByText('一捆木頭，兩條路。')).toBeVisible()
  await expect(page.getByText('三代人會來問你六次')).toBeVisible()
  await main('第一卷', '開始新卷')
  await expect(slot(page, '第二卷').getByRole('button', { name: '開始新卷' })).toBeVisible()
  // An unfinished chronicle is offered first and says where it stopped
  await load(page, '第二卷', 'AB')
  await main('第二卷', '續讀')
  await expect(slot(page, '第二卷')).toContainText('上回，阿沅修了魚道。興埠四十年，末青正等你看堤頂。')
  // It also outranks a finished one
  await load(page, '第一卷', 'ABAABA')
  await main('第二卷', '續讀')
  await expect(slot(page, '第一卷').getByRole('button', { name: '重看終章' })).toBeVisible()
  await expect(slot(page, '第一卷')).toContainText('水歸故道')
  // Two unfinished ones keep the fixed order, whichever was written last
  await load(page, '第一卷', 'A')
  await load(page, '第二卷', 'ABA')
  await main('第一卷', '續讀')
  // With only a finished one, rereading leads and the empty slot stays open
  await page.evaluate(() => new Promise((done) => (indexedDB.deleteDatabase('tianji-duchuan').onsuccess = done)))
  await page.reload()
  await load(page, '第二卷', 'AAAAAA')
  await main('第二卷', '重看終章')
  await expect(page.getByRole('button', { name: '比較兩卷' })).toHaveCount(0)
  // A damaged slot explains itself while the other can still be opened
  await plant(page, 's2', { broken: true })
  await page.reload()
  await expect(slot(page, '第二卷')).toContainText('損壞')
  await expect(slot(page, '第二卷').getByRole('button', { name: '下載原檔' })).toBeVisible()
  await main('第一卷', '開始新卷')
})

test('[T06-A2] Looking at the water stone and the old post writes nothing', async ({ page }) => {
  // Given the first decision
  await start(page)
  await expect(page.getByText('先挑一邊看看。按下確認，才會改變河岸。')).toBeVisible()
  // When I look at both things, from the text and from the map
  for (const place of [page.locator('.case'), map(page)]) {
    await place.getByRole('button', { name: /水位石/ }).click()
    await expect(dialog(page)).toContainText('下頭那條是平水。上頭那條，跟阿沅家的灶口一樣高。')
    await close(page)
    await place.getByRole('button', { name: /木樁/ }).click()
    await expect(dialog(page)).toContainText('舊汊的樁孔還在，橋基也還在。這捆木料只能送去一邊。')
    await close(page)
  }
  // Then nothing is recorded
  expect(await record(page, 's1')).toBeNull()
  await expect(caseHeading(page)).toContainText('第 01 案')
  // When 01 is settled, Then the two things step aside, and the stone's back is not counted as read
  await decide(page, 'AA')
  await expect(page.getByRole('button', { name: /木樁/ })).toHaveCount(0)
  await expect(page.getByText('先挑一邊看看')).toHaveCount(0)
  expect(await record(page, 's1')).not.toHaveProperty('inquiry.seen', ['log'])
  await expect(inquiry(page).getByRole('button', { name: /水位石背/ })).not.toContainText('已讀')
})

for (const path of ['AA', 'AB', 'BA', 'BB']) {
  test(`[T06-A2] After ${path} the third case shows and explains only its own past`, async ({ page }) => {
    const [mine, theirs, seenMine, seenTheirs] =
      path[0] === 'A' ? ['01A', '01B', '白鷺', '車轍'] : ['01B', '01A', '車轍', '白鷺']
    await start(page)
    await decide(page, path)
    // Then the map and the text agree on what grew out of 01
    await expect(echo(page)).toContainText(seenMine)
    await expect(echo(page)).not.toContainText(seenTheirs)
    await expect(art(page, `echo-${mine}`)).toHaveCount(1)
    await expect(art(page, `echo-${theirs}`)).toHaveCount(0)
    const before = await record(page, 's1')
    // When I go back to the source from the text or from the landmark
    for (const door of [
      echo(page).getByRole('button', { name: /阿沅.*第 01 案/ }),
      map(page).getByRole('button', { name: new RegExp(`^${mine}`) }),
    ]) {
      await door.click()
      // Then I read the original words, what was given up, and the witness
      await expect(dialog(page)).toContainText('初渡元年')
      await expect(dialog(page)).toContainText(CASE_COPY[0]?.[0] ?? '?')
      await expect(dialog(page)).toContainText(path[0] === 'A' ? '疏通舊汊' : '架設木橋')
      await expect(dialog(page)).toContainText((CASE_COPY[0]?.[path[0] === 'A' ? 2 : 1] ?? '?').slice(0, -1))
      await expect(dialog(page)).toContainText(WITNESSES[mine] ?? '?')
      await close(page)
      await expect(door).toBeFocused()
    }
    // And cancelling a preview moves no history
    await option(page, 'A').click()
    await page.getByRole('button', { name: '取消' }).click()
    await expect(marks(page).getByRole('listitem')).toHaveCount(2)
    expect(await record(page, 's1')).toEqual(before)
  })
}

test('[T07-A3] The tally stays folded, and nothing moves until a choice is confirmed', async ({ page }) => {
  await start(page)
  // Given the tally is folded on a first visit
  await expect(score(page)).toHaveCount(0)
  await openScore(page)
  await expect(score(page)).toHaveText(/水脈\s*0\s*通路\s*0\s*記憶\s*0/)
  // When I preview B, Then the map sketches it and the cancel button holds the focus
  await option(page, 'B').click()
  await expect(art(page, 'preview-01B')).toHaveCount(1)
  await expect(art(page, 'preview-01A')).toHaveCount(0)
  await expect(dialog(page)).toContainText('藥車今夜能過，舊汊會漸漸淤住')
  await expect(dialog(page).getByRole('button', { name: '取消' })).toBeFocused()
  // When I cancel, Then the sketch is gone and the tally has not moved
  await page.keyboard.press('Enter')
  await expect(dialog(page)).toHaveCount(0)
  await expect(map(page).locator('[data-layer^="preview"], [data-layer^="mark"]')).toHaveCount(0)
  await expect(score(page)).toHaveText(/水脈\s*0\s*通路\s*0\s*記憶\s*0/)
  expect(await record(page, 's1')).toBeNull()
  // When I confirm B, Then it alone is drawn and counted, and the tally is still open
  await decide(page, 'B')
  await expect(score(page)).toHaveText(/水脈\s*0\s*通路\s*1\s*記憶\s*0/)
  await expect(art(page, 'mark-01B')).toHaveCount(1)
  await expect(map(page).locator('[data-layer^="mark"]')).toHaveCount(1)
  // When I leave and come back, Then the tally is folded again
  await page.getByRole('button', { name: '回到選卷' }).click()
  await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
  await expect(caseHeading(page)).toContainText('第 02 案')
  await expect(score(page)).toHaveCount(0)
})

test('[T07-A3] The two sketches in the fourth note can be compared without choosing', async ({ page }) => {
  await start(page)
  await decide(page, 'ABA')
  const before = await record(page, 's1')
  await page.getByText('觀象手札').click()
  await expect(page.getByText('此處借用傳統文化意象，不作工程建議')).toBeVisible()
  const figure = page.locator('.case figure')
  for (const [name, id] of [['築埠', '04B'], ['退堤', '04A']] as const) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true')
    await expect(figure.locator(`[data-layer="preview-${id}"]`)).toHaveCount(1)
    await expect(figure.locator('[data-layer^="preview-04"]')).toHaveCount(1)
  }
  expect(await record(page, 's1')).toEqual(before)
  await expect(marks(page).getByRole('listitem')).toHaveCount(3)
})

for (const path of ['AAAAAA', 'BBBBBB', 'ABBAAB']) {
  test(`[T08-A4] ${path} hears each witness on time and never the other road`, async ({ page }) => {
    const absent = async (turnsDue: number) => {
      // The whole document, including names only a screen reader would announce
      const html = await page.content()
      for (const [id, line] of Object.entries(WITNESSES)) {
        const turn = Number(id.slice(0, 2))
        if (path[turn - 1] !== id[2] || turn > turnsDue) expect(html, `${id} leaked`).not.toContain(line.slice(3, -1))
      }
    }
    await start(page)
    await decide(page, path.slice(0, 1))
    // At 02 the source can be read, but its witness has not been born yet
    await map(page).getByRole('button', { name: /^01/ }).click()
    await expect(dialog(page)).toContainText('阿沅')
    await absent(0)
    await close(page)
    await decide(page, path.slice(1, 2))
    for (const turn of [1, 2, 3, 4]) {
      const id = `0${turn}${path[turn - 1]}`
      await expect(caseHeading(page)).toContainText(`第 0${turn + 2} 案`)
      await echo(page).getByRole('button', { name: new RegExp(`第 0${turn} 案`) }).click()
      await expect(dialog(page)).toContainText(WITNESSES[id] ?? '?')
      await absent(turn)
      await close(page)
      await decide(page, path.slice(turn + 1, turn + 2))
    }
  })
}

test('[T09-A5] The end shows the ledger of six entries, the rule and the tally', async ({ page }) => {
  await page.goto('./')
  await load(page, '第一卷', 'ABBAAB')
  await slot(page, '第一卷').getByRole('button', { name: '重看終章' }).click()
  const why = page.getByRole('region', { name: '為何走到這裡' })
  await expect(why.getByRole('list', { name: '六筆去向' }).getByRole('listitem')).toHaveText([
    /第 01 案.*疏通舊汊.*水脈/s, /第 02 案.*修築魚道.*水脈/s, /第 03 案.*保留渡亭.*記憶/s,
    /第 04 案.*退堤還灘.*水脈/s, /第 05 案.*編修河誌.*記憶/s, /第 06 案.*設立鐘館.*記憶/s,
  ])
  await expect(why).toContainText('每案替一個方向添一筆。')
  await expect(why).toContainText('若兩方並列最高，就從最後一案往前翻，先翻到哪一方，便由它定案。')
  await expect(score(page)).toHaveText(/水脈\s*3\s*通路\s*0\s*記憶\s*3/)
  await expect(why).toContainText('水脈與記憶同為最高分，最後一筆落在記憶')
})

test('[T09-A5] A name is either carved or asked for again, never both', async ({ page }) => {
  await page.goto('./')
  for (const [path, shown, hidden] of [['AABAAB', CARVED, LOST], ['ABBAAB', LOST, CARVED]] as const) {
    await load(page, '第一卷', path)
    await slot(page, '第一卷').getByRole('button', { name: '重看終章' }).click()
    await expect(page.getByRole('heading', { level: 2, name: '渡名長存' })).toBeVisible()
    await expect(page.locator('.closing')).toContainText(shown)
    await expect(page.getByText(hidden)).toHaveCount(0)
    await page.getByRole('button', { name: '回到選卷' }).click()
  }
})

for (const part of [0, 1, 2, 3]) {
  test(`[T09-A5] All 64 paths imported and read offline (${part + 1}/4)`, async ({ page, context }) => {
    test.setTimeout(90_000)
    // Given the game is ready and the network is gone
    const site = await serve('dist')
    await page.goto(site.url)
    await expect(page.getByText('離線已就緒')).toBeVisible()
    await context.setOffline(true)
    site.down = true
    await page.reload()
    const rows = oracle.filter((_, i) => i % 4 === part)
    expect(rows).toHaveLength(16)
    for (const { path, ending } of rows) {
      await load(page, '第二卷', path)
      await slot(page, '第二卷').getByRole('button', { name: '重看終章' }).click()
      const { title = '', bell = '' } = ENDING_COPY[ending] ?? {}
      const expected = [...closing(path, ending), bell]
      const reviews = [`05${path[4]}`, `06${path[5]}`].map((id) => REVIEWS[id] ?? '?')
      const { W, R, M } = tally(path)
      // Then title, paragraphs, bell, reviews and tally match on screen
      await expect(page.locator('.ending h2'), path).toHaveText(title)
      expect(await page.locator('.closing p').allTextContents(), path).toEqual(expected)
      for (const review of reviews) await expect(page.getByRole('list', { name: '末頁回顧' })).toContainText(review)
      await expect(score(page), path).toHaveText(new RegExp(`水脈\\s*${W}\\s*通路\\s*${R}\\s*記憶\\s*${M}`))
      // And the downloaded text says the same
      const download = page.waitForEvent('download')
      await page.getByRole('button', { name: '下載編年史' }).click()
      const text = await readFile(await (await download).path(), 'utf8')
      expect(text, path).toContain([`終章　${title}`, ...expected, ...reviews.map((line) => `回顧：${line}`)].join('\n'))
      await page.getByRole('button', { name: '回到選卷' }).click()
    }
    await site.stop()
  })
}

test('[T14-A9] The end asks a question and never risks a chronicle to answer it', async ({ page }) => {
  await page.goto('./')
  await load(page, '第一卷', 'ABAABA')
  const open = () => slot(page, '第一卷').getByRole('button', { name: '重看終章' }).click()
  await open()
  const invite = page.getByRole('region', { name: '另一條路' })
  // Given the other slot is empty, Then I am told this one is kept
  await expect(invite).toContainText('要是那晚搭了橋，四十年後，末青的尺會量到什麼？')
  await expect(invite).toContainText('這一卷會留下。另一卷，從大水剛退的那天開始。')
  await expect(invite).not.toContainText(/白鷺|分|水歸故道/)
  // The invitation sits after the two reviews and before the rules
  const y = async (item: Locator) => (await item.boundingBox())?.y ?? NaN
  expect(await y(page.getByRole('list', { name: '末頁回顧' }))).toBeLessThan(await y(invite))
  expect(await y(invite)).toBeLessThan(await y(page.getByRole('region', { name: '為何走到這裡' })))
  await invite.getByRole('button', { name: '在第二卷重新開始' }).click()
  await expect(page.getByText('第 01 案')).toBeVisible()
  await expect(page.locator('.options [aria-pressed], .options .chosen')).toHaveCount(0)
  // Given the other slot has progress, Then comparing leads and replacing is spelled out
  await decide(page, 'B')
  await page.getByRole('button', { name: '回到選卷' }).click()
  await open()
  await expect(invite.getByRole('button').first()).toHaveText('比較兩卷')
  await expect(invite).toContainText('第二卷已有內容')
  await expect(invite).not.toContainText('這一卷會留下')
  // Given the other slot is damaged, Then it is not treated as empty
  await plant(page, 's2', { broken: true })
  await page.goto('./')
  await open()
  await expect(invite.getByRole('button')).toHaveCount(0)
  await expect(invite).toContainText('第二卷現在讀不到')
  await expect(page.getByRole('button', { name: '下載編年史' })).toBeVisible()
  // The other first choice asks the other question
  await page.goto('./')
  await load(page, '第一卷', 'BABBAA')
  await open()
  await expect(invite).toContainText('要是把木頭留給舊汊，末青還能在原地立一根測樁嗎？')
})

test('[T15-A6] Two chronicles are compared by what happened, without looking ahead', async ({ page }) => {
  await page.goto('./')
  const compare = async (first: string, second: string, check: () => Promise<void>) => {
    await load(page, '第一卷', first)
    await load(page, '第二卷', second)
    await page.getByRole('button', { name: '比較兩卷' }).click()
    await check()
    await close(page)
  }
  const side = (name: Name) => dialog(page).getByRole('definition').nth(name === '第一卷' ? 0 : 1)
  // The same ending still shows where the two parted
  await compare('AAAAAA', 'BBBBBB', async () => {
    await expect(dialog(page)).toContainText('第 01 案')
    await expect(dialog(page)).toContainText('兩卷都以「三聲同渡」收尾')
    await expect(side('第一卷')).toContainText(/阿沅把木頭運到舊汊。.*白鷺/)
    await expect(side('第二卷')).toContainText(/阿沅架起了橋。.*車轍/)
  })
  // Before 03 only the immediate trace is known, on either side
  await compare('A', 'BB', async () => {
    await expect(side('第一卷')).toContainText('蘆根浸水')
    await expect(side('第一卷')).not.toContainText('白鷺')
    await expect(side('第二卷')).toContainText('車轍')
  })
  // A shorter chronicle does not learn the next choice, whichever side it is on
  for (const [first, second, shorter] of [['AB', 'ABA', '第一卷'], ['ABA', 'AB', '第二卷']] as const) {
    await compare(first, second, async () => {
      await expect(dialog(page)).toContainText(`${shorter}停在第 03 案`)
      await expect(dialog(page)).not.toContainText(/拓寬驛道|保留渡亭|馬車/)
    })
  }
  await compare('ABA', 'ABA', async () => {
    await expect(dialog(page)).toContainText('兩卷已落筆的選擇相同')
  })
})

test('[T24-A7] The side case invites, remembers and can be ignored', async ({ page }) => {
  await start(page)
  await decide(page, 'A')
  // Given an unread item, Then only a short hint shows, with no unread badge or progress count
  await expect(inquiry(page)).toContainText('鎮志說阿沅領了十二根木頭，只交回八根。')
  await expect(inquiry(page)).toContainText('倉門的紙角壓在門縫裡。')
  await expect(inquiry(page)).not.toContainText('領訖')
  await expect(page.getByText(/未讀|\d\s*\/\s*3/)).toHaveCount(0)
  await expect(inquiry(page).getByRole('button', { name: '護棚' })).toHaveCount(0)
  // The hint comes right after the options, ahead of downloads and the full list
  const y = async (item: Locator) => (await item.boundingBox())?.y ?? NaN
  expect(await y(option(page, 'A'))).toBeLessThan(await y(inquiry(page)))
  expect(await y(inquiry(page))).toBeLessThan(await y(page.getByRole('button', { name: '下載備份' })))
  await decide(page, 'BAABA')
  await expect(inquiry(page)).toContainText('水退了，石頭背面還有一行。')
  await expect(inquiry(page)).toContainText('舊棚底下那道刻痕，像是數字。')
  const story = await page.locator('.closing').innerText()
  // When two items are read and shelter is chosen, Then the record still waits
  await inquiry(page).getByRole('button', { name: /翻開領料單/ }).click()
  await expect(inquiry(page)).toContainText('末四根各烙雙月')
  await inquiry(page).getByRole('button', { name: /看巡河簿/ }).click()
  await inquiry(page).getByRole('button', { name: '護棚' }).click()
  await expect(inquiry(page)).toContainText('可以改判。你寫下的看法，只留在年表裡。')
  const note = page.locator('.trace-list .annotation')
  await expect(note).toContainText('尚待查證')
  await expect(inquiry(page)).not.toContainText('仍辨得九、十、十一、十二')
  // When I lay out what I have read, Then only those items appear, each with its time and source
  const revision = async () => (await record(page, 's1')) as { revision: number }
  const { revision: before } = await revision()
  await inquiry(page).getByRole('button', { name: '攤開已讀證物' }).click()
  await expect(dialog(page).getByRole('listitem')).toHaveCount(2)
  await expect(dialog(page)).toContainText('數目不能證明動機')
  await expect(dialog(page)).toContainText('大水前夜')
  await expect(dialog(page)).not.toContainText('北岸舊棚')
  await close(page)
  // Rereading and laying out write nothing
  await inquiry(page).getByRole('button', { name: /渡口倉門/ }).click()
  await inquiry(page).getByRole('button', { name: /渡口倉門/ }).click()
  expect((await revision()).revision).toBe(before)
  // When the third item is read, Then the one line of history changes, and changes back
  await inquiry(page).getByRole('button', { name: /比對拓片/ }).click()
  await expect(note).toContainText('木料去向可考，調令者未詳')
  await inquiry(page).getByRole('button', { name: '暫不定論' }).click()
  await expect(note).toContainText('尚待查證')
  // And the main story never noticed
  expect(await page.locator('.closing').innerText()).toBe(story)
  await expect(score(page)).toHaveText(/水脈\s*4\s*通路\s*2\s*記憶\s*0/)
  await expect(chronicle(page).getByRole('listitem')).toHaveCount(6)
})

test('[T06-A8] The bell ring answers a saved decision once, and nothing else', async ({ page }) => {
  // Given writes that take a while and can be made to fail
  await page.addInitScript(() => {
    const transaction = IDBDatabase.prototype.transaction
    IDBDatabase.prototype.transaction = function (...args) {
      const tx = transaction.apply(this, args)
      if (args[1] !== 'readwrite') return tx
      const state = window as unknown as { hold?: boolean; failure?: boolean }
      const spin = () => {
        if (state.hold) tx.objectStore('slots').get('s1').onsuccess = spin
        else if (state.failure) tx.abort()
      }
      spin()
      return tx
    }
  })
  const set = (state: object) => page.evaluate((state) => Object.assign(window, state), state)
  const rings = map(page).locator('[data-layer^="ring"]')
  await start(page)
  // When the write is slow, Then neither the bridge nor the ring appears early
  await set({ hold: true })
  await option(page, 'B').click()
  await page.getByRole('button', { name: '確認落筆' }).click()
  await page.waitForFunction(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true)))))
  await expect(caseHeading(page)).toContainText('第 01 案')
  await expect(rings).toHaveCount(0)
  await expect(art(page, 'mark-01B')).toHaveCount(0)
  // When it fails, Then there is still no success effect
  await set({ hold: false, failure: true })
  await expect(page.getByRole('alert')).toContainText('SAVE_FAILED')
  await expect(rings).toHaveCount(0)
  await expect(page.getByText('已記錄')).toHaveCount(0)
  // When the retry succeeds, Then the ring appears once, is over within seconds, and the save is confirmed in words
  await set({ failure: false })
  await page.getByRole('button', { name: '重試' }).click()
  await expect(caseHeading(page)).toContainText('第 02 案')
  await expect(art(page, 'ring-01B')).toHaveCount(1)
  await expect(page.getByText('已記錄。下次用這個瀏覽器，就能接著讀。')).toBeVisible()
  // The water and the lamps never stop, so only what ends is measured here
  const passing = () =>
    page.evaluate(() => document.getAnimations().map((item) => Number(item.effect?.getComputedTiming().endTime)).filter(Number.isFinite))
  const times = await passing()
  expect(times.length).toBeGreaterThan(0)
  expect(Math.max(...times)).toBeLessThanOrEqual(5000)
  // It holds nobody up: meanwhile the line about the last decision already opens its trace
  await page.getByRole('button', { name: '看看過橋的燈火' }).click()
  await expect(dialog(page)).toContainText('藥車過橋，舊汊長出雜草')
  await close(page)
  // When I preview and cancel, Then no other ring appears
  await option(page, 'A').click()
  await page.getByRole('button', { name: '取消' }).click()
  await expect(rings).toHaveCount(1)
  // When I reopen the chronicle, Then the bridge is there and the effect is not replayed
  await page.goto('./')
  await slot(page, '第一卷').getByRole('button', { name: '續讀' }).click()
  await expect(art(page, 'mark-01B')).toHaveCount(1)
  await expect(rings).toHaveCount(0)
  expect(await passing()).toEqual([])
})

for (const size of [{ width: 360, height: 800 }, { width: 390, height: 844 }]) {
  test(`[T19-A10] At ${size.width} px the way in and the third case fit the first screen`, async ({ page }) => {
    await page.setViewportSize(size)
    await page.goto('./')
    const bottom = async (item: Locator) => {
      await expect(item).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      expect(await page.evaluate(() => scrollY)).toBe(0)
      const box = await item.boundingBox()
      return (box?.y ?? NaN) + (box?.height ?? NaN)
    }
    expect(await bottom(primary(page))).toBeLessThanOrEqual(size.height)
    await primary(page).click()
    await decide(page, 'AB')
    // Echo first, then the small map, then both option names, all without scrolling
    const strip = page.getByRole('button', { name: /展開全圖/ })
    expect(await bottom(echo(page))).toBeLessThan((await strip.boundingBox())?.y ?? 0)
    for (const name of ['拓寬驛道', '保留渡亭']) {
      expect(await bottom(page.locator('.options').getByText(name)), name).toBeLessThanOrEqual(size.height)
    }
    // The full map opens on request, traces work inside it, and focus comes back
    await expect(map(page)).toHaveCount(0)
    await strip.click()
    await expect(map(page).getByRole('button', { name: /^0\d[AB]/ })).toHaveCount(2)
    await expect(map(page).locator('[data-layer^="ring"]')).toHaveCount(0)
    await map(page).getByRole('button', { name: /^01A/ }).click()
    await expect(dialog(page).last()).toContainText('疏通舊汊')
    await dialog(page).last().getByRole('button', { name: '關閉' }).click()
    await page.getByRole('button', { name: '收起全圖' }).click()
    await expect(map(page)).toHaveCount(0)
    await expect(strip).toBeFocused()
  })
}

test('[A] Public wording answers the four worries next to the related action', async ({ page }) => {
  await page.goto('./')
  await expect(page).toHaveTitle('天機・渡川｜一口鐘記得的三代人')
  await expect(page.locator('meta[name=description]')).toHaveAttribute(
    'content',
    '橋還沒搭好，送藥的車已經到了對岸。你是渡口的一口鐘。六次選擇，走過三代人。在另一卷裡，看看當年沒走的那條路。',
  )
  await expect(page.getByText('可以隨時停下。進度留在這個瀏覽器。')).toBeVisible()
  await page.getByText('換了手機怎麼辦？').click()
  await expect(
    page.getByText('換裝置前先下載 JSON 備份。換好後，在新裝置選空卷匯入。文字編年史只供閱讀。'),
  ).toBeVisible()
  // Promises the game cannot keep are not made
  await expect(page.getByText(/64 種|永久|一定能找出|分鐘/)).toHaveCount(0)
})
