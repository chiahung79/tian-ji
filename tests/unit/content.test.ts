import { expect, test } from 'vitest'
import { CASES, ENDINGS, landmark } from '../../src/content/chapter.ts'

// Transcribed from page 6 of the spec: id | mark | echo or closing review.
const REQUIRED = `
01A|蘆根浸水，舊橋基仍空著|末青在舊汊測到白鷺巢位
01B|藥車過橋，舊汊長出雜草|末青量到橋板上的車轍
02A|渡工姓名刻在鐘座|末青在刻痕中認出祖名
02B|小魚穿過木柵，名簿散佚|末青記下洄游魚群
03A|堤頂能讓兩輛馬車交會|阿禾找到藥商的車印
03B|家書留在渡亭屋簷下|阿禾讀到一封未寄的信
04A|低地重新蓄水，攤位遷走|阿禾沿退堤處追查洪痕
04B|夜船卸貨，沙灘變窄|阿禾翻開貨船帳本
05A|舊地名寫進河誌|河誌留下失落的地名
05B|水鳥停棲在新生的蘆洲|鳥影映在蘆葦間
06A|山口與河岸連通|遠客循山路來到渡口
06B|舊鐘留在原址，收錄口述史|館裡有人說起那年渡河
`.trim().split('\n').map((line) => line.split('|'))

test('[P2] all 12 marks, 8 echoes and 4 closing reviews carry the specified copy', () => {
  expect(REQUIRED).toHaveLength(12)
  for (const [id = '', mark, later] of REQUIRED) {
    expect(landmark(id).option, id).toMatchObject({ mark, later })
  }
})

test('[P2] the four endings carry their specified minimum copy', () => {
  expect(ENDINGS.W.title).toBe('水歸故道')
  expect(ENDINGS.W.text).toContain('孩子認得每片蘆洲。商旅仍要打聽哪一段河岸能過車。')
  expect(ENDINGS.R.title).toBe('萬舟成街')
  expect(ENDINGS.R.text).toContain('新街沿著貨運路線亮起，阿禾花了半天才找到登船的石階。')
  expect(ENDINGS.M.title).toBe('渡名長存')
  expect(ENDINGS.M.text).toContain('孩子背得出渡工的名字。河岸邊，仍有人忙著為漲水搬家。')
  expect(ENDINGS.T.title).toBe('三聲同渡')
  expect(ENDINGS.T.text).toContain('擺渡、行商與記史的人輪流保管鐘槌，年年協商河岸用途。')
})

test('[P2] every case speaks 40 to 90 characters and has its own reading note', () => {
  expect(CASES).toHaveLength(6)
  expect(CASES[0]?.speech).toContain('餘木只能選一處')
  for (const { turn, speech } of CASES) {
    // Count both with and without punctuation so either reading of "字" holds.
    expect([...speech].length, `case ${turn}`).toBeLessThanOrEqual(90)
    expect(speech.match(/\p{Script=Han}/gu)?.length, `case ${turn}`).toBeGreaterThanOrEqual(40)
  }
  expect(new Set(CASES.map((item) => item.note)).size).toBe(6)
})

test('[P2] no copy makes a claim about a real person\'s fate', () => {
  const copy = JSON.stringify([CASES, ENDINGS])
  expect(copy).not.toMatch(/運勢|吉凶|流年|命中注定|算命|你的命|你將會|八字|開運|消災/)
})
