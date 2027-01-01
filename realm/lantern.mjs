// Isolated browser contexts and synthetic saves only.
import { chromium, firefox, webkit } from '@playwright/test'
import { afterMoon, inside } from './fixture.mjs'
import assert from 'node:assert/strict'
import { usable, stance, duel, turn, guardLamp, fresh } from './rules.mjs'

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
const route=new URL('./dist/TianJi-RPG.html#lantern',import.meta.url).href
const waitField=()=>page.waitForSelector('#notice.visible',{state:'hidden'})
try {
  await page.setViewportSize({width:1440,height:900})
  await page.goto(route)
  await snap('lantern')
  await page.setViewportSize({width:390,height:844})
  await snap('nightPhone')
  await click('lampLesson')
  for(const i of [6,1,4,3,7,0,5,2]){
    await click('lampTest.'+i)
    if(i===6) {
      await snap('wheel')
      await click('pointLamp.5')
      assert.match(await page.innerText('#lightTip'),/不同/)
      await click('lightHint')
      assert.match(await page.innerText('#lightTip'),/兌為澤/)
    }
    await click('pointLamp.'+i)
    await heading('燈火已達')
    await click('lampLesson')
  }
  await click('studyPlan')
  await click('pinStudy.lampLesson')
  await click('close')
  const student=await get()
  assert.equal(student.lamps.course,255)
  assert.deepEqual(student.plan,['lampLesson'])
  await click('lampGate')
  await click('lampDemo.留')
  await click('track')
  await click('visitLamp.1')
  await click('track')
  await heading('魚骨')
  await click('close')
  await click('menu')
  await click('home')
  assert.deepEqual(await get(),student)
  console.log('PASS | eight compass lessons, hints, pinned course and trial isolation')

  const old={...afterMoon(fresh()),map:18,patterns:15,silk:3,silkEnd:'織',silks:['織'],silkBest:14,victories:18,schema:13}
  for(const k of ['orbit','harvest','flight','tower','bridge','bellStudy','bellReview']) Reflect.deleteProperty(old,k)
  Reflect.deleteProperty(old,'reflectionStudy')
  Reflect.deleteProperty(old,'reflectionReview')
  Reflect.deleteProperty(old,'watchStudy')
  Reflect.deleteProperty(old,'watchReview')
  Reflect.deleteProperty(old,'termStudy')
  Reflect.deleteProperty(old,'termReview')
  Reflect.deleteProperty(old,'forge')
  Reflect.deleteProperty(old,'lamps')
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await click('lampGate')
  await click('quay')
  assert.deepEqual(await get('.pre14'),old)
  assert.ok(usable(await get()))
  await page.setViewportSize({width:1440,height:900})
  await waitField()
  await snap('quay')
  await click('track')
  for(const [i,answer] of [2,5,7].entries()){
    await heading('歸燈簿')
    await click('visitLamp.'+i)
    assert.ok(usable(await get()))
    await waitField()
    await snap('return'+i)
    await click('track')
    await heading(['泉下的銅片','日晷下的魚骨','壓在船底的信'][i])
    await click('to.lampKeeper')
    await click('lightPath')
    await click('pointLamp.'+answer)
    await click('tend.'+(i===1?2:1))
    assert.ok(usable(await get()))
    await click('quay')
    if(i===1) {
      await click('track')
      await heading('渡鯨')
      await click('lampLog')
      await snap('log')
    } else if(!i) await click('track')
  }
  const s=await get()
  assert.deepEqual(s.lamps.choices,[1,2,1])
  assert.equal(s.lamps.marks[7],7)
  await click('track')
  await click('fight')
  let b=duel(s)
  for (const [width,height] of [[1440,900],[320,568],[568,320],[390,844]]) {
    await page.setViewportSize({width,height})
    await snap('whale'+width)
    const life=await page.locator('.life').boundingBox()
    const intent=await page.locator('.intent').boundingBox()
    assert.ok(life.y+life.height<=intent.y,'attack cue must not cover health at '+width)
    assert.ok(await page.locator('.spell').evaluateAll(items=>items.length===6 && items.every(el=>{
      const r=el.getBoundingClientRect()
      return r.x>=-1 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1
    })))
  }
  await click('guardLamp')
  b=guardLamp(b)
  assert.match(await page.innerText('.life'),/盾46/)
  assert.equal(await page.locator('[data-do=guardLamp]').count(),0)
  while(b.enemy && b.round<40) {
    const id=stance(b)[2]
    await click('cast.'+id)
    await page.waitForFunction(()=>!document.querySelector('.fx'))
    b=turn(b,id,s.bond)
  }
  await heading('最後的乘客')
  const won=await get()
  assert.ok(usable(won) && won.lamps.won && won.lamps.best===b.round)
  for(const id of ['岸','海','同']) {
    await seed(won)
    await click('journey')
    await click('guide')
    await click('sealLamp.'+id)
    const final=await get()
    assert.ok(usable(final))
    assert.deepEqual(final.lamps.book,[id])
  }
  await click('lampLog')
  await click('readLamp.同')
  await heading('渡川有名')
  await click('close')
  await click('profile')
  await click('reset')
  await click('erase')
  const replay=await get()
  assert.deepEqual(replay.lamps.book,['同'])
  assert.equal(replay.lamps.course,won.lamps.course)
  assert.equal(replay.lamps.best,b.round)
  assert.ok(usable(replay) && !replay.lamps.won && !replay.lamps.marks.some(Boolean))
  assert.deepEqual(errors,[])
  console.log('PASS | v13 upgrade, three night journeys, whale battle, lantern guard, three endings and reset')
} finally {
  await snap('last')
  if(errors.length) console.error(errors)
  await browser.close()
}
