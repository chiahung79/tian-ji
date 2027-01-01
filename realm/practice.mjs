// Isolated local saves only. The portable build must work without the preview server.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { fresh, usable } from './rules.mjs'
import { inside } from './fixture.mjs'

const browser=await ({chromium,firefox,webkit}[process.env.TIANJI_ENGINE || 'chromium']).launch()
const page=await browser.newPage({ viewport:{width:390,height:844},hasTouch:true,
  reducedMotion:process.env.TIANJI_MOTION?'no-preference':'reduce' })
await inside(page)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.setDefaultTimeout(10000)
const key='tianji.zhaoye.1'
const get=(suffix='')=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key+suffix)
const click=async id=>{
  const root=await page.locator('dialog[open]').count()?'dialog ':''
  await page.locator(root+'[data-do="'+id+'"]:visible').first().tap()
}
const snap=async name=>{
  if (process.env.TIANJI_SHOTS)
    await page.screenshot({path:process.env.TIANJI_SHOTS+'/'+name+'.jpg',quality:92})
}
const read=async n=>{
  await click('journey')
  await click('slots')
  await click('restoreSlot.'+n)
}
const cast=async n=>{
  await click('cast.'+n)
  await page.waitForFunction(()=>!document.querySelector('.fx'))
}
try {
  await page.goto(new URL('./dist/TianJi-RPG.html',import.meta.url).href)
  for (const [width,height] of [[1366,768],[320,568],[568,320],[390,844]]) {
    await page.setViewportSize({width,height})
    await snap('home'+width)
    assert.ok(await page.locator('.launch button').evaluateAll(list=>list.every(button=>{
      const r=button.getBoundingClientRect()
      return r.left>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight && r.height>=32
    })))
  }
  await click('learn')
  await click('phases')
  await click('cycle.0')
  await click('cycle.0')
  await click('close')
  await click('learn')
  await click('hours')
  await click('guessTime.0')
  await click('close')
  await click('learn')
  await click('directions')
  await click('quizBearing')
  await click('pickBearing.2')
  await page.reload()
  await click('journey')
  await click('academy')
  await click('reviewList')
  assert.equal(await page.locator('.pending button').count(),3)
  await snap('review')
  for (const [field,i,answer] of [['phaseReview',0,1],['hourReview',6,6],['review',0,0]]) {
    await click('revise.'+field+'.'+i)
    await click('correct.'+((answer+1)%4))
    assert.equal((await get())[field],1<<i)
    await click('correct.'+answer)
    assert.equal((await get())[field],0)
    await click('reviewList')
  }
  assert.equal(await page.locator('.pending button').count(),0)
  const student=await get()
  assert.deepEqual([student.studyRing,student.studies,student.compass],[1,64,1])
  console.log('PASS | three home routes and three persistent, deduplicated corrections')

  const journey={...student,started:true,mirror:true,fox:true,fire:true,thunder:true,wolf:true,
    ending:'村',victories:12,tide:4,finale:'燈',honours:['燈'],peak:6,starlit:true,skyEnding:'路',skies:['路'],
    clock:3,gears:7,valve:'火',best:10,cityEnd:'晨',clocks:['晨'],mist:3,tiles:7,crossing:'舟',
    marshEnd:'圖',marshBook:['圖'],recordTurns:12,wind:3,kites:15,trails:[0,0,0,0,0,15,0,0,0,0,0],
    windBest:11,windEnd:'返',flights:['返'],sand:2,mirrors:7,map:12,x:835,y:769,
    note:'沙海',pins:[2],marks:[3],ranks:[1,0,0,0,0,0,1,0,0,0,0],companion:'hare'}
  journey.cards[2]='泉'
  journey.observations[0]='微風'
  assert.ok(usable(journey))
  await page.evaluate(([k,j,old])=>{
    localStorage.setItem(k,JSON.stringify(j))
    localStorage.setItem(k+'.slot.1',JSON.stringify(old))
  },[key,journey,fresh()])
  await page.reload()
  await read(0)
  assert.match(await page.innerText('.rollback'),/手記 2 則.*傳承箋 1 張/)
  assert.match(await page.innerText('.rollback'),/收藏 2 項/)
  await snap('protect')
  await click('loadSlot.0')
  assert.deepEqual(await get('.before'),journey)
  assert.equal((await get()).map,0)
  await page.reload()
  await read(3)
  await click('loadSlot.3')
  assert.deepEqual(await get(),{...journey,revision:journey.revision+2})
  assert.deepEqual(await get('.slot.1'),fresh())
  const before=await get(), backup=await get('.before')
  for (const suffix of ['.before','']) {
    await read(0)
    await page.evaluate(fail=>{
      const write=Storage.prototype.setItem
      Storage.prototype.setItem=function(k,v) {
        if (k===fail) throw new DOMException('Quota','QuotaExceededError')
        write.call(this,k,v)
      }
    },key+suffix)
    await click('loadSlot.0')
    assert.match(await page.innerText('dialog .alert'),/匯出/)
    assert.deepEqual(await get(),before)
    assert.deepEqual(await get('.before'),backup)
    await page.reload()
  }
  console.log('PASS | automatic backup, swap, manual snapshot and both quota failure points')
  await click('journey')
  await click('duos')
  await click('pair.fox')
  assert.match(await page.innerText('.giftBanner'),/月下守心/)
  await snap('pair')
  await click('close')
  await click('start')
  await click('track')
  await click('fight')
  await page.setViewportSize({width:320,height:568})
  await snap('relay')
  await click('relay')
  assert.match(await page.innerText('.life'),/盾40/)
  for (const n of [50,53,56,51]) await cast(n)
  assert.match(await page.innerText('.traceLine'),/東北 → 東 → 東南/)
  assert.match(await page.innerText('.picked'),/你選/)
  assert.equal((await get()).review,8)
  await snap('traceMobile')
  await page.setViewportSize({width:1366,height:768})
  await snap('trace')
  await click('retryPath')
  await click('correct.1')
  await click('correct.3')
  await click('close')
  assert.equal((await get()).review,0)
  assert.match(await page.innerText('.life'),/第 5 回合/)
  assert.match(await page.innerText('.intent b'),/日蝕/)
  const hud=await page.innerText('#fightHud')
  await click('reviewList')
  await click('replay')
  await page.keyboard.press('Escape')
  assert.equal(await page.innerText('#fightHud'),hud)
  await cast(8)
  await cast(51)
  await click('close')
  assert.match(await page.innerText('.life'),/第 7 回合/)
  await click('reviewList')
  await click('backToField')
  assert.equal(await page.innerText('#place'),'千燈窟')
  assert.equal((await get()).review,128)
  await page.reload()
  const official=await get()
  await click('learn')
  await click('spar')
  assert.ok(await page.locator('.sparScene').evaluate(el=>{
    const box=el.getBoundingClientRect(), actor=el.firstElementChild.getBoundingClientRect()
    return actor.top>=box.top-1 && actor.bottom<=box.bottom+1
  }))
  await snap('spar')
  for (const [n,gift] of ['月下守心','雙牙裂陣','潮回星轉','燈照飛羽','玄潮共守','錦上潮生'].entries()) {
    await click('sparPair.'+n)
    assert.match(await page.innerText('.relay'),new RegExp(gift))
    await click('relay')
    assert.match(await page.innerText('.feedback'),new RegExp(gift))
    await cast(52)
    await click('close')
    await click('reviewList')
    await click('revise.review.0')
    await click('correct.0')
    await click('close')
    assert.match(await page.innerText('.reviewBattle'),/錯題簿 0/)
    await click('endSpar')
    assert.deepEqual(await get(),official)
  }
  await click('sparPair.0')
  for (const id of [52,51,50]) {
    await cast(id)
    await click('close')
  }
  assert.match(await page.innerText('#head'),/再試一陣/)
  await click('reviewList')
  assert.equal(await page.locator('.pending button').count(),3)
  await page.keyboard.press('Escape')
  await page.waitForSelector('#head:text("八方演武")')
  await click('close')
  assert.deepEqual(await get(),official)
  assert.deepEqual(await get('.before'),backup)
  assert.deepEqual(errors,[])
  console.log('PASS | pair art, compass playback, free retries, skip, paused review and return')
} catch(e) {
  await snap('failure')
  console.log(errors)
  throw e
} finally {
  await browser.close()
}
