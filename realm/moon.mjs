// Isolated browser contexts and synthetic saves only.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { usable, stance, duel, turn } from './rules.mjs'
import { inside } from './fixture.mjs'

const browser=await ({chromium,firefox,webkit}[process.env.TIANJI_ENGINE || 'chromium']).launch()
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
await inside(page)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('request',r=>{ if (/^https?:/.test(r.url())) errors.push(r.url()) })
page.setDefaultTimeout(12000)
const key='tianji.zhaoye.1'
const get=(suffix='')=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key+suffix)
const seed=async data=>{
  assert.ok(usable(data))
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,data])
  await page.reload()
}
const click=async id=>{
  const root=await page.locator('dialog[open]').count()?'dialog ':''
  await page.locator(root+'[data-do="'+id+'"]:visible').first().tap()
}
const heading=text=>page.locator('dialog[open] #head').filter({hasText:text}).waitFor()
const snap=async name=>{
  if (process.env.TIANJI_SHOTS)
    await page.screenshot({path:process.env.TIANJI_SHOTS+'/'+name+'.jpg',quality:92})
}
const win=async()=>{
  const save=await get()
  let b=duel(save)
  while (b.enemy && b.round<40) {
    const id=stance(b)[2]
    await click('cast.'+id)
    await page.waitForFunction(()=>!document.querySelector('.fx'))
    b=turn(b,id,save.bond)
  }
  assert.equal((await get()).victories,save.victories+1)
  assert.ok(usable(await get()))
}

try {
  await page.goto(new URL('./dist/TianJi-RPG.html',import.meta.url).href)
  await click('cover.8')
  await snap('phone')
  await page.setViewportSize({width:1440,height:900})
  await snap('home')
  await click('moonStudy')
  await snap('study')
  await click('moonQuiz.1')
  await click('correct.3')
  assert.equal((await get()).moonReview,2)
  await click('reviewList')
  await click('revise.moonReview.1')
  await click('correct.1')
  await click('close')
  const student=await get()
  assert.equal(student.moonStudy,2)
  assert.equal(student.moonReview,0)
  await click('previewMoon')
  await click('borrowMoon.續')
  await click('track')
  await click('openLetter')
  await heading('帆')
  await click('close')
  await click('menu')
  await click('home')
  assert.deepEqual(await get(),student)
  console.log('PASS | lunar lesson, retry, isolated guest and inherited route')
  const journey={...student,started:true,mirror:true,fox:true,fire:true,thunder:true,wolf:true,
    ending:'村',victories:12,tide:4,finale:'燈',honours:['燈'],peak:6,starlit:true,skyEnding:'路',skies:['路'],
    clock:3,gears:7,valve:'火',best:10,cityEnd:'晨',clocks:['晨'],mist:3,tiles:7,crossing:'舟',
    marshEnd:'圖',marshBook:['圖'],recordTurns:12,wind:3,kites:15,trails:[0,0,0,0,0,15,0,0,0,0,0],
    windBest:11,windEnd:'返',flights:['返'],sand:3,mirrors:15,map:12,x:835,y:769,
    sandBest:11,sandEnd:'名',caravans:['名'],ranks:[1,0,0,0,0,0,0,1,0,0,0],companion:'stag',reserve:'fox'}

  Object.assign(journey,{map:14,rain:3,rainEnd:'還',rains:['還'],drops:7,rainBest:12,victories:14})
  const old={...journey,schema:11,links:journey.links.slice(0,36)}
  for (const k of ['ranks','paths','trails']) old[k]=journey[k].slice(0,9)
  for (const k of ['orbit','harvest','flight','tower','bridge','bellStudy','bellReview','reflectionStudy','reflectionReview','watchStudy','watchReview','termStudy','termReview','forge','lamps','silk','patterns','silkBest','silkEnd','silks','silkStudy','silkReview','wefts','plan','moon','beacons','moonEnd','moons','moonBest','moonStudy','moonReview']) Reflect.deleteProperty(old,k)
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await click('start')
  assert.equal((await get()).schema,23)
  assert.deepEqual(await get('.pre12'),old)
  await click('track')
  await click('enterMoon')
  await page.waitForSelector('#notice.visible',{state:'hidden'})
  await snap('port')
  await click('track')
  await click('openLetter')
  await heading('魚簍')
  await click('lightMoon.0.5')
  assert.equal((await get()).beacons,0)
  for(const [i,n] of [1,6,4].entries()){
    await click('lightMoon.'+i+'.'+n)
    await click('track')
  }
  await click('fight')
  await snap('fight')
  await win()
  await click('diveMoon')
  await page.waitForSelector('#notice.visible',{state:'hidden'})
  await snap('deep')
  await click('track')
  await click('fight')
  for (const [width,height] of [[320,568],[568,320],[390,844]]) {
    await page.setViewportSize({width,height})
    await snap('battle'+width)
    assert.ok(await page.locator('.spell').evaluateAll(items=>items.length===6 && items.every(el=>{
      const r=el.getBoundingClientRect()
      return r.x>=-1 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1
    })))
  }
  await win()
  const defeated=await get()
  assert.equal(defeated.moon,3)
  for(const id of ['沉','浮']) {
    await seed(defeated)
    await click('start')
    await click('track')
    await heading('明天見')
    assert.equal(await page.locator('[data-do="moonEnd.渡"]').count(),0)
    await click('moonEnd.'+id)
    assert.equal((await get()).moonEnd,id)
  }
  await seed(defeated)
  await click('start')
  await click('track')
  await heading('明天見')
  await click('to.dialMoon3')
  await click('lightMoon.3.7')
  await click('track')
  await click('moonEnd.渡')
  await click('spirits')
  await click('beast.9')
  await click('invite.turtle')
  await click('spirits')
  await click('train')
  await click('close')
  const final=await get()
  assert.ok(usable(final) && final.ranks[9]===1 && final.moonEnd==='渡')
  await click('profile')
  await click('record')
  await click('branch.9')
  await click('alternate.9.浮')
  assert.deepEqual(await get(),final)
  assert.deepEqual(errors,[])
  console.log('PASS | schema 11, both maps, two battles, three endings, turtle and branch isolation')
} finally {
  if(errors.length) console.error(errors)
  await browser.close()
}
