// Isolated browser contexts and synthetic saves only.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { fresh, usable, rainPath, stance, duel, turn, pearls } from './rules.mjs'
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
const solve=async i=>{
  await heading('引水入弦')
  for (const n of rainPath(i).slice(1)) await page.locator('#waterway [data-do="water.'+n+'"]:enabled').tap()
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
const restore=async pack=>{
  await page.setInputFiles('#restore',{name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(pack))})
}
try {
  await page.goto(new URL('./dist/TianJi-RPG.html',import.meta.url).href)
  await click('cover.7')
  await snap('rainHome')
  await click('index')
  for (const query of ['坤','西南']) {
    await page.fill('#query',query)
    assert.match(await page.innerText('#results'),/坤為地/)
  }
  await click('read.0')
  await click('bearingDrill.5')
  await click('pickBearing.5')
  assert.equal((await get()).compass,32)
  await click('close')
  await click('learn')
  await click('terms')
  await page.fill('#observation','雨後的竹葉')
  await click('terms.1')
  await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')}})
  await page.fill('#observation','枝頭')
  assert.equal(await page.inputValue('#observation'),'枝頭')
  assert.match(await page.innerText('#fieldState'),/複製/)
  await page.reload()
  const student=await get()
  assert.equal(student.observations[0],'雨後的竹葉')
  await click('cover.7')
  await click('previewRain')
  await click('borrowRain.路')
  await click('menu')
  await click('academy')
  await click('terms')
  await page.fill('#observation','試玩')
  await click('close')
  await click('track')
  await click('listen')
  await heading('竹筧')
  await click('close')
  await click('home')
  assert.deepEqual(await get(),student)
  console.log('PASS | index, autosave and isolated rain preview')

  const journey={...student,started:true,mirror:true,fox:true,fire:true,thunder:true,wolf:true,
    ending:'村',victories:12,tide:4,finale:'燈',honours:['燈'],peak:6,starlit:true,skyEnding:'路',skies:['路'],
    clock:3,gears:7,valve:'火',best:10,cityEnd:'晨',clocks:['晨'],mist:3,tiles:7,crossing:'舟',
    marshEnd:'圖',marshBook:['圖'],recordTurns:12,wind:3,kites:15,trails:[0,0,0,0,0,15,0,0,0,0,0],
    windBest:11,windEnd:'返',flights:['返'],sand:3,mirrors:15,map:12,x:835,y:769,
    sandBest:11,sandEnd:'名',caravans:['名'],ranks:[1,0,0,0,0,0,0,1,0,0,0],companion:'stag',reserve:'fox'}
  const old={...journey,schema:10,links:journey.links.slice(0,28)}
  for (const k of ['orbit','harvest','flight','tower','bridge','bellStudy','bellReview','reflectionStudy','reflectionReview','watchStudy','watchReview','termStudy','termReview','forge','lamps','silk','patterns','silkBest','silkEnd','silks','silkStudy','silkReview','wefts','plan','moon','beacons','moonEnd','moons','moonBest','moonStudy','moonReview','rain','drops','ties','rainEnd','rains','rainBest']) Reflect.deleteProperty(old,k)
  for (const k of ['ranks','paths','trails']) old[k]=journey[k].slice(0,8)
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await click('start')
  assert.equal((await get()).schema,23)
  assert.deepEqual(await get('.pre11'),old)
  await click('profile')
  await click('slots')
  const original=page.waitForEvent('download')
  await click('exportLegacy')
  assert.deepEqual(JSON.parse(await readFile(await (await original).path(),'utf8')),old)
  await click('close')
  // Music starts on. Its switch leaves the effects alone and is remembered.
  await page.waitForFunction(()=>document.querySelector('#score').currentTime>0)
  await click('menu')
  await click('ambience')
  assert.ok(await page.locator('#score').evaluate(el=>el.paused && !el.hasAttribute('src')))
  assert.equal(await page.evaluate(k=>localStorage.getItem(k+'.ambience'),key),'off')
  await click('ambience')
  await page.waitForFunction(()=>document.querySelector('#score').currentTime>0)
  assert.equal((await get()).sound,journey.sound)
  assert.equal(await page.evaluate(k=>localStorage.getItem(k+'.ambience'),key),'on')
  await click('close')
  await click('track')
  await click('enterRain')
  await page.waitForSelector('#notice.visible',{state:'hidden'})
  assert.ok(await page.locator('#score').evaluate(el=>el.paused && !el.hasAttribute('src')))
  await snap('rainField')
  await click('map')
  await click('to.bonds')
  await heading('雙鈴記')
  for (const i of [0,1]) {
    await click('findBell.'+i)
    if (i===1) await page.waitForFunction(()=>document.querySelector('#score').currentTime>0)
    await click('listenAgain.'+i)
    await click('tieBell.'+i)
    await click('bonds')
    await click('memory.'+i)
    await click('bonds')
  }
  assert.equal((await get()).ties,3)
  assert.equal(pearls(await get()),pearls(journey)+2)
  await click('enterRain')
  await page.reload()
  assert.equal((await get()).ties,3)
  await click('start')
  await click('track')
  await click('listen')
  await heading('水車')
  await page.locator('#waterway [data-do="water.0"]:enabled').tap()
  assert.match(await page.innerText('#ripple'),/沒接上/)
  await snap('water')
  for (const i of [0,1,2]) {
    await solve(i)
    await click('track')
  }
  await click('fight')
  await snap('rainBattle')
  await win()
  await click('toStage')
  await page.setViewportSize({width:1366,height:768})
  await snap('stage')
  await click('track')
  await click('fight')
  await snap('crane')
  await win()
  const choice=await get()
  for (const id of ['還','藏']) {
    await click('track')
    await heading('第五根弦')
    assert.equal(await page.locator('[data-do="rainEnd.續"]').count(),0)
    await click('rainEnd.'+id)
    assert.equal((await get()).rainEnd,id)
    assert.ok(usable(await get()))
    await seed(choice)
    await click('start')
  }
  await click('map')
  await click('to.channel3')
  await solve(3)
  await click('track')
  await click('rainEnd.續')
  await click('spirits')
  await click('beast.8')
  await click('invite.crane')
  await click('spirits')
  await click('train')
  await click('close')
  await click('profile')
  await click('record')
  const final=await get()
  assert.ok(usable(final) && final.rainEnd==='續' && final.ranks[8]===1)
  for (const [volume,id] of [[1,'山'],[2,'潮'],[3,'天'],[4,'夜'],[5,'圖'],[6,'遠'],[7,'燈'],[8,'還']]) {
    await click('branch.'+volume)
    const hidden=await page.locator('dialog [data-do^="alternate."]').count()
    assert.equal(hidden,[2,2,2,2,3,2,3,3][volume-1])
    await click('alternate.'+volume+'.'+id)
    await click('record')
    assert.deepEqual(await get(),final)
  }
  console.log('PASS | both bells, four channels, both battles, three endings, crane and branch isolation')
  await page.evaluate(k=>localStorage.setItem(k+'.slot.1',localStorage.getItem(k)),key)
  await click('profile')
  const download=page.waitForEvent('download')
  await click('exportAll')
  const pack=JSON.parse(await readFile(await (await download).path(),'utf8'))
  assert.deepEqual(pack.slots,[final,null,null])
  await restore({...pack,slots:[fresh(),null,{schema:0}]})
  await page.locator('dialog .alert').waitFor()
  assert.deepEqual(await get('.slot.1'),final)
  await restore({...pack,slots:[fresh(),student,journey]})
  await heading('匯入完整備份')
  await page.evaluate(k=>{
    const write=Storage.prototype.setItem
    Storage.prototype.setItem=function(id,v) {
      if (id===k+'.slot.2') throw new DOMException('Quota','QuotaExceededError')
      return write.call(this,id,v)
    }
  },key)
  await click('applyPack')
  assert.deepEqual(await get('.slot.1'),final)
  assert.deepEqual(await get(),final)
  await seed(student)
  await click('journey')
  await restore({...pack,slots:[journey,fresh(),final]})
  await heading('匯入完整備份')
  await click('applyPack')
  assert.deepEqual(await get('.slot.1'),journey)
  assert.deepEqual(await get('.slot.2'),fresh())
  assert.deepEqual(await get('.slot.3'),final)
  assert.deepEqual(await get('.before'),student)
  assert.equal((await get()).companion,'crane')
  assert.deepEqual(errors,[])
  console.log('PASS | full backup, invalid archive, interrupted write, restore with three slots')
} catch (e) {
  await snap('failedRain')
  console.error(errors,await page.locator('dialog[open] #head').allTextContents())
  throw e
} finally { await browser.close() }
