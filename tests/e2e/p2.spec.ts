import { expect, test } from '@playwright/test'
import { caseHeading, decide, map, marks, openScore, option, score, start } from './helpers'

test('[T06] Trace a nest back to the first decision', async ({ page }) => {
  // Given I chose "疏通舊汊" and "刻下渡名"
  await start(page)
  await expect(option(page, 'A')).toContainText('疏通舊汊')
  await decide(page, 'A')
  await expect(option(page, 'A')).toContainText('刻下渡名')
  // When I enter the third decision
  await decide(page, 'A')
  await expect(caseHeading(page)).toContainText('第 03 案')
  // Then I see the egrets and no bridge ruts in the active echo
  const echo = page.getByRole('region', { name: '回音' })
  await expect(echo).toContainText('白鷺')
  await expect(echo).not.toContainText('車轍')
  // When I follow the echo
  await echo.getByRole('button', { name: /第 01 案/ }).click()
  // Then I see decision 01 and its choice, mark and people
  const source = page.getByRole('dialog')
  await expect(source).toContainText('第 01 案')
  await expect(source).toContainText('疏通舊汊')
  await expect(source).toContainText('蘆根浸水，舊橋基仍空著')
  await expect(source).toContainText('阿沅')
  // And my next decision is still 03
  await source.getByRole('button', { name: '關閉' }).click()
  await expect(caseHeading(page)).toContainText('第 03 案')
  await expect(marks(page).getByRole('listitem')).toHaveCount(2)
})

test('[T07] Previewing changes nothing until I confirm', async ({ page }) => {
  // Given the first decision with its reading note open
  await start(page)
  await page.getByText('觀象手札').click()
  await openScore(page)
  await expect(page.getByText(/虛構設定/)).toBeVisible()
  // When I preview A and cancel
  await option(page, 'A').click()
  await expect(page.getByRole('dialog')).toContainText('疏通舊汊')
  await expect(score(page)).toHaveText(/水脈\s*0\s*通路\s*0\s*記憶\s*0/)
  await expect(caseHeading(page)).toContainText('第 01 案')
  await page.getByRole('button', { name: '取消' }).click()
  // Then nothing moved
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(score(page)).toHaveText(/水脈\s*0\s*通路\s*0\s*記憶\s*0/)
  await expect(marks(page).getByRole('listitem')).toHaveCount(0)
  // When I confirm B
  await decide(page, 'B')
  // Then only 01B and the medicine cart appear and 02 is next
  await expect(marks(page).getByRole('listitem')).toHaveText([/01B.*藥車過橋/s])
  await expect(map(page).getByRole('button', { name: /^01B/ })).toBeVisible()
  await expect(map(page).getByRole('button', { name: /^01A/ })).toHaveCount(0)
  await expect(page.getByText('蘆根浸水')).toHaveCount(0)
  await expect(score(page)).toHaveText(/水脈\s*0\s*通路\s*1\s*記憶\s*0/)
  await expect(caseHeading(page)).toContainText('第 02 案')
})

const ECHOES = {
  AAAAAA: ['末青在舊汊測到白鷺巢位', '末青在刻痕中認出祖名', '阿禾找到藥商的車印', '阿禾沿退堤處追查洪痕'],
  BBBBBB: ['末青量到橋板上的車轍', '末青記下洄游魚群', '阿禾讀到一封未寄的信', '阿禾翻開貨船帳本'],
}

for (const [path, opposite] of [['AAAAAA', 'BBBBBB'], ['BBBBBB', 'AAAAAA']] as const) {
  test(`[T08] ${path} echoes only its own past`, async ({ page }) => {
    const letter = path.charAt(0)
    const other = opposite.charAt(0)
    await start(page)
    await decide(page, letter.repeat(2))
    for (const [i, text] of ECHOES[path].entries()) {
      // When decision 03 to 06 opens, Then the echo names its source and never the road not taken
      const echo = page.getByRole('region', { name: '回音' })
      await expect(echo).toContainText(text)
      await expect(echo.getByRole('button', { name: new RegExp(`第 0${i + 1} 案`) })).toBeVisible()
      for (const absent of ECHOES[opposite]) await expect(page.getByText(absent)).toHaveCount(0)
      await decide(page, letter)
    }
    // Then both runs end in T with different landmarks
    await expect(page.getByRole('heading', { level: 2, name: '三聲同渡' })).toBeVisible()
    for (const turn of [1, 2, 3, 4, 5, 6]) {
      await expect(map(page).getByRole('button', { name: new RegExp(`^0${turn}${letter}`) })).toBeVisible()
      await expect(map(page).getByRole('button', { name: new RegExp(`^0${turn}${other}`) })).toHaveCount(0)
    }
  })
}

const FINALES = [
  { path: 'ABAABA', title: '水歸故道', tally: /水脈\s*4\s*通路\s*2\s*記憶\s*0/, reason: '水脈獨占最高分', reviews: ['鳥影映在蘆葦間', '遠客循山路來到渡口'] },
  { path: 'BAABAA', title: '萬舟成街', tally: /水脈\s*0\s*通路\s*4\s*記憶\s*2/, reason: '通路獨占最高分', reviews: ['河誌留下失落的地名', '遠客循山路來到渡口'] },
  { path: 'AABAAB', title: '渡名長存', tally: /水脈\s*2\s*通路\s*0\s*記憶\s*4/, reason: '記憶獨占最高分', reviews: ['河誌留下失落的地名', '館裡有人說起那年渡河'] },
  { path: 'AAAAAA', title: '三聲同渡', tally: /水脈\s*2\s*通路\s*2\s*記憶\s*2/, reason: '三方同分', reviews: ['河誌留下失落的地名', '遠客循山路來到渡口'] },
  { path: 'BABBAA', title: '萬舟成街', tally: /水脈\s*0\s*通路\s*3\s*記憶\s*3/, reason: '通路與記憶同為最高分，最後一筆落在通路', reviews: ['河誌留下失落的地名', '遠客循山路來到渡口'] },
]

for (const { path, title, tally, reason, reviews } of FINALES) {
  test(`[T09] ${path} closes as ${title}`, async ({ page }) => {
    // Given and When six decisions are confirmed
    await start(page)
    await decide(page, path)
    // Then the ending, its reason, six records and both reviews are shown
    await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible()
    await expect(score(page)).toHaveText(tally)
    await expect(page.getByText(reason)).toBeVisible()
    const chronicle = page.getByRole('list', { name: '六案年表' }).getByRole('listitem')
    await expect(chronicle).toHaveCount(6)
    for (const [i, choice] of [...path].entries()) {
      await expect(chronicle.nth(i)).toContainText(`0${i + 1}`)
      await expect(chronicle.nth(i)).toContainText(choice === 'A' ? '甲' : '乙')
    }
    for (const review of reviews) await expect(page.getByText(review)).toBeVisible()
    // And there is no seventh entry point
    await expect(option(page, 'A')).toHaveCount(0)
    await expect(option(page, 'B')).toHaveCount(0)
    await expect(caseHeading(page)).toHaveCount(0)
  })
}

test('[T24] An amended record does not rewrite the river', async ({ page }) => {
  // Given I finished AAAAAA and read ledger and log
  await start(page)
  await expect(page.getByRole('button', { name: /渡口倉門/ })).toHaveCount(0)
  await decide(page, 'AAAAAA')
  const inquiry = page.getByRole('region', { name: '查舊案' })
  await inquiry.getByRole('button', { name: /渡口倉門/ }).click()
  await expect(inquiry).toContainText('編號一至十二，阿沅領訖')
  // The map offers the same evidence as the text list
  await map(page).getByRole('button', { name: /水位石背/ }).click()
  await expect(inquiry).toContainText('急拆木四，橫護北岸渡棚')
  // When I choose shelter
  await inquiry.getByRole('button', { name: '護棚' }).click()
  // Then the record still says it is unverified
  await expect(inquiry).toContainText('尚待查證')
  // When I read rubbing
  await inquiry.getByRole('button', { name: /北岸舊棚/ }).click()
  // Then
  await expect(inquiry).toContainText('仍辨得九、十、十一、十二')
  await expect(inquiry).toContainText('木料去向可考，調令者未詳')
  await expect(page.getByRole('heading', { level: 2, name: '三聲同渡' })).toBeVisible()
  await expect(score(page)).toHaveText(/水脈\s*2\s*通路\s*2\s*記憶\s*2/)
  await expect(page.getByRole('list', { name: '六案年表' }).getByRole('listitem')).toHaveCount(6)
  // And changing my mind reverts the note
  await inquiry.getByRole('button', { name: '私售' }).click()
  await expect(inquiry).toContainText('尚待查證')
})

test('[P2] narrow screens use one column, wide screens put the river on the left', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await start(page)
  await decide(page, 'A')
  const wideMap = await map(page).boundingBox()
  const wideCase = await caseHeading(page).boundingBox()
  expect((wideMap?.x ?? 0) + (wideMap?.width ?? 0)).toBeLessThanOrEqual(wideCase?.x ?? 0)
  await page.setViewportSize({ width: 360, height: 800 })
  // Narrow screens read the case first, then its bearings, then the speech; the full map waits behind a button
  await expect(map(page)).toHaveCount(0)
  const boxes = await Promise.all(
    [caseHeading(page), page.getByRole('button', { name: /展開全圖/ }), page.locator('.case blockquote')].map((item) =>
      item.boundingBox(),
    ),
  )
  const [title, strip, speech] = boxes.map((box) => ({ top: box?.y ?? NaN, bottom: (box?.y ?? NaN) + (box?.height ?? NaN) }))
  expect(title?.bottom).toBeLessThanOrEqual(strip?.top ?? NaN)
  expect(strip?.bottom).toBeLessThanOrEqual(speech?.top ?? NaN)
  for (const box of boxes) expect(box?.x ?? NaN).toBeLessThan(40)
})
