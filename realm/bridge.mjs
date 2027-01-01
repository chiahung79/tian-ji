// All progress belongs to a fresh, isolated context with a synthetic v18 journey.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { fresh, usable } from './rules.mjs'
import { inside } from './fixture.mjs'

const browser=await ({chromium,firefox,webkit}[process.env.TIANJI_ENGINE || 'chromium']).launch()
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
await inside(page)
page.setDefaultTimeout(10000)
page.setDefaultNavigationTimeout(30000)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
const key='tianji.zhaoye.1'
const get=(suffix='')=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key+suffix)
const tap=async id=>{
  const root=await page.locator('dialog[open]').count()?'dialog ':''
  await page.locator(root+'[data-do="'+id+'"]:visible').first().tap()
}
const steps=async(...ids)=>{for(const id of ids)await tap(id)}
const title=text=>page.locator('dialog[open] h2').filter({hasText:text}).waitFor()
const snap=async name=>{
  if(process.env.TIANJI_SHOTS)await page.screenshot({path:process.env.TIANJI_SHOTS+'/bell-'+name+'.jpg',quality:90})
}
const cast=async n=>{
  await tap('cast.'+n)
  await page.waitForFunction(()=>!document.querySelector('.fx'))
}
const correct=async()=>{
  const intent=await page.innerText('.intent b')
  const answer={炎甲:2,霜甲:5,蓄勢:1}[intent.slice(0,2)]
  assert.ok(answer)
  return answer
}
const finish=async()=>{
  for(let n=0;n<14 && await page.isVisible('#duel');n++){
    const burst=await page.locator('.artbar strong').filter({hasText:'破勢 ×2'}).count()
    await cast(burst && await page.isEnabled('[data-do="cast.8"]')?8:await correct())
  }
}
try{
  await page.goto(new URL('./dist/TianJi-RPG.html',import.meta.url).href)
  const old={...fresh(),schema:18,note:'試走'}
  delete old.bellStudy
  delete old.bellReview
  delete old.orbit
  delete old.harvest
  delete old.flight
  delete old.tower
  delete old.bridge
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await tap('firstRoad')
  await snap('road')
  await steps('bellLesson','bellQuiz.0','correct.0')
  assert.deepEqual(await get('.pre19'),old)
  assert.equal((await get()).bellReview,1)
  await steps('reviewList','revise.bellReview.0','correct.2')
  assert.equal((await get()).bellReview,0)
  await steps('close','academy','bellLesson','studyPlan','pinStudy.bellLesson','close')
  const student=await get()
  assert.deepEqual(student.plan,['bellLesson'])
  await steps('sideShelf','bridgeCover','bridgeGate','bridgeDemo','bellSite.0','bellFlip.1','bellCheck','bridgeMap','bridgeReady','bridgeFight.0','retreat','close','menu','home')
  assert.deepEqual(await get(),student)
  console.log('PASS | backup, first lesson, study plan, isolated bridge trial and retreat')
  await steps('firstRoad','guide','mirror','track','flip.1','unlock','bridgeGate','bridgeMap')
  const origin=await get()
  assert.ok(origin.fox)
  await steps('bellSite.1','bellCheck')
  assert.equal((await get()).bellReview,2)
  await snap('puzzle')
  await steps('bellFlip.0','bellFlip.2','bellCheck','bridgeMap','bridgeReady','bridgeFight.0')
  assert.equal(await correct(),5)
  await cast(1)
  await steps('reviewList','revise.bellReview.1','correct.0','close')
  assert.equal((await get()).bellReview,0)
  assert.match(await page.innerText('.life'),/第 2 回合/)
  await finish()
  await title('照溪收翅')
  await tap('bridgeChoice')
  assert.equal(await page.locator('[data-do="bridgeEnd.橋"]').count(),0)
  await steps('bridgeEnd.岸','bridgeMap','close')
  const saved=await get()
  assert.ok(usable(saved))
  for(const k of ['map','x','y','victories','note'])assert.equal(saved[k],origin[k])
  assert.equal(saved.bridge.marks[0],2)
  await steps('profile','travelDesk')
  await snap('backup')
  await steps('slots','writeSlot.0','saveSlot.0','close')
  await page.reload()
  await steps('sideShelf','bridgeCover','bridgeGate','bridgeMap','bellSite.0','bellFlip.1','bellCheck','bridgeMap','bellSite.2','bellFlip.0','bellCheck','bellGear','wearBell.2')
  await snap('gear')
  assert.equal((await get()).bridge.gear,3)
  await tap('bridgeMap')
  await snap('map')
  await steps('bridgeChoice','bridgeEnd.渡','bridgeMap','bridgeChoice','bridgeEnd.橋','bridgeMap','bridgeReady.1','bridgeFight.1')
  for(const [width,height] of [[1440,900],[320,568],[568,320],[390,844]]){
    await page.setViewportSize({width,height})
    await snap('storm'+width)
    const life=await page.locator('.life').boundingBox(), intent=await page.locator('.intent').boundingBox()
    assert.ok(life.y+life.height<=intent.y,'intent covers life at '+width)
    const seal=await page.locator('.bellSeal').boundingBox(), art=await page.locator('.artbar').boundingBox()
    assert.ok(seal.y+seal.height<=art.y,'controls cover trigram at '+width)
    assert.deepEqual(await page.locator('#duel button:visible').evaluateAll(items=>items.filter(b=>{
      const r=b.getBoundingClientRect()
      return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }).map(b=>b.dataset.do)),[])
  }
  await finish()
  await title('驟雨封橋')
  assert.match(await page.innerText('dialog'),/還差 7 點/)
  assert.equal((await get()).bridge.best[1],0)
  await steps('bellGear','party','bond.1','bellGear')
  assert.match(await page.innerText('dialog'),/9 回合取勝/)
  await steps('bridgeMap','bridgeReady.1','bridgeFight.1')
  await finish()
  await title('照溪收翅')
  const win=await get()
  assert.ok(usable(win) && win.bridge.best[1]>0 && win.bridge.best[1]<=10)
  assert.deepEqual(win.bridge.book,['岸','渡','橋'])
  assert.equal(win.bridge.marks[0],6)
  await steps('close','profile','record','bridgeBook')
  await snap('book')
  await steps('bellRead.橋','close')
  console.log('PASS | village continuity, three trigrams, correction, attunement, final choices and storm')
  await steps('profile','slots','restoreSlot.0','loadSlot.0')
  assert.deepEqual((await get()).bridge,saved.bridge)
  await steps('profile','slots','restoreSlot.3','loadSlot.3')
  assert.deepEqual((await get()).bridge,win.bridge)
  await steps('firstRoad','guide')
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).map===1,key)
  await steps('track','flip.2','flip.0','unlock','track','flip.0','unlock','track')
  await page.waitForSelector('#duel:visible')
  const weak=await correct()
  await cast(weak===5?1:5)
  assert.ok((await get()).bellReview)
  await tap('reviewList')
  await page.locator('dialog [data-do^="revise.bellReview."]').tap()
  await steps('correct.'+({2:2,5:0,1:1}[weak]),'close')
  assert.equal((await get()).bellReview,0)
  await finish()
  assert.ok((await get()).wolf)
  await steps('close','profile','reset','erase')
  const again=await get()
  assert.ok(usable(again))
  assert.equal(again.bellStudy,7)
  assert.deepEqual(again.bridge,{...fresh().bridge,best:win.bridge.best,book:win.bridge.book})
  assert.deepEqual(errors,[])
  console.log('PASS | slot restore and rollback, first wolf correction, victory and replay')
}finally{
  await snap('last')
  if(errors.length)console.error(errors)
  await browser.close()
}
