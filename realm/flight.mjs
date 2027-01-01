// Local file, disposable browser and synthetic observer data only. No device or participant claims.
import { chromium, firefox, webkit } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { fresh, usable, bearings, pilotSummary } from './rules.mjs'
import { inside } from './fixture.mjs'

const browser=await ({chromium,firefox,webkit}[process.env.TIANJI_ENGINE || 'chromium']).launch()
const sizes=[[320,568],[568,320],[390,844],[844,390],[768,1024],[1440,900]]
const portrait={width:390,height:844},landscape={width:844,height:390}
const page=await browser.newPage({viewport:portrait,hasTouch:true,reducedMotion:'reduce'})
await inside(page)
page.setDefaultTimeout(10000)
page.setDefaultNavigationTimeout(30000)
const errors=[]
page.on('pageerror',e=>errors.push(e.message))
page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
const key='tianji.zhaoye.1'
const get=(suffix='')=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key+suffix)
const steps=async(...ids)=>{
  for(const id of ids) {
    const root=await page.locator('dialog[open]').count()?'dialog ':''
    await page.locator(root+'[data-do="'+id+'"]:visible').first().tap()
  }
}
const snap=async name=>{
  if(process.env.TIANJI_SHOTS)await page.screenshot({path:process.env.TIANJI_SHOTS+'/flight-'+name+'.jpg',quality:92})
}
const check=async root=>{
  assert.deepEqual(await page.locator(root+' button:visible').evaluateAll(items=>items.filter(b=>{
    const r=b.getBoundingClientRect()
    return r.left<0 || r.right>innerWidth+1 || r.top<0 || r.bottom>innerHeight+1 || !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }).map(b=>b.dataset.do)),[],root+' controls')
}
const download=async id=>{
  const event=page.waitForEvent('download')
  await steps(id)
  return JSON.parse(await readFile(await (await event).path(),'utf8'))
}
const cast=async n=>{
  await steps('cast.'+n)
  await page.waitForFunction(()=>!document.querySelector('.fx'))
}
async function counter(){
  const [name,step]=(await page.innerText('.intent b')).split('　·　')
  assert.ok(bearings.includes(name))
  return 50+(bearings.indexOf(name)+({'順轉九十度':2,'對向':4,'原位':0})[step])%8
}
async function win(){
  for(let n=0;n<12 && await page.isVisible('#duel');n++) {
    const burst=await page.locator('.artbar strong').filter({hasText:'破勢 ×2'}).count()
    await cast(burst && await page.isEnabled('[data-do="cast.8"]')?8:await counter())
  }
  assert.match(await page.innerText('dialog h2'),/紅線鬆開/)
}
try {
  const file=new URL('./dist/TianJi-RPG.html',import.meta.url).href
  await page.goto(file+'#mobile')
  const old={...fresh(),schema:20,started:true,mirror:true,fox:true,fire:true,thunder:true,wolf:true,
    ending:'村',seals:8,reserve:'wolf',victories:5,coverIndex:1,note:'測試'}
  old.ranks[1]=1
  delete old.orbit
  delete old.harvest
  delete old.flight
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await snap('mobile')
  await steps('grip','device','deviceCheck.0','deviceCheck.1','deviceCheck.1')
  const checklist=await download('deviceExport')
  assert.deepEqual(checklist.checks.map(row=>row[1]),['通過','失敗','未測','未測','未測'])
  await steps('close','profile','mobile','pilot','pilotStudy')
  const pad=await page.locator('#pad').boundingBox()
  assert.ok(pad.x>200)
  const hero=()=>page.locator('#hero').evaluate(el=>el.style.transform)
  const before=await hero()
  await page.mouse.move(pad.x+pad.width-9,pad.y+pad.height/2)
  await page.mouse.down()
  await page.waitForFunction(prev=>document.querySelector('#hero').style.transform!==prev,before)
  await page.setViewportSize(landscape)
  await page.waitForFunction(()=>!document.querySelector('#pad i').style.transform)
  await page.mouse.up()
  await steps('menu','grip','close','track','mirror')
  await page.setViewportSize(portrait)
  await steps('track','flip.1','unlock','close','menu','pilotReport','pilotRate.2','finishProbe','probeHome','profile','seat.B')
  const record=await download('observed.0')
  assert.ok(record.touch && record.landscape && record.portrait && record.resume===false && record.times[1]!==null)
  assert.equal(record.times[2],null)
  assert.equal(pilotSummary([record]).passed,0)
  await steps('pilotReport','pilotEnd','profile','mobile','tally')
  const sample=seat=>({name:seat+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...record,seat}))})
  await page.setInputFiles('#trials',[sample('B'),sample('B')])
  await page.locator('dialog .alert').waitFor()
  await page.setInputFiles('#trials',[...'ABCDE'].map(sample))
  await page.locator('dialog h3').filter({hasText:'未達門檻'}).waitFor()
  assert.deepEqual(await get(),old)
  console.log('PASS | grip, movement stop on rotation, guest consent, anonymous export, duplicate rejection and five synthetic dropouts')
  await steps('close','profile','mobile','pilot','pilotStudy','track','mirror','track','flip.1','unlock','close','track')
  await page.locator('#place').filter({hasText:'迴音林'}).waitFor()
  await steps('track','flip.2','flip.0','unlock','track','flip.0','unlock','track')
  await page.locator('#duel:visible').waitFor()
  for(const move of [2,5,8,2,5])await cast(move)
  await steps('return','menu','pilotReport','finishProbe','probeHome')
  await snap('resume')
  await steps('start','seat.A')
  const finished=await download('observed.0')
  assert.equal(pilotSummary([finished]).passed,1)
  await steps('pilotReport','pilotEnd')
  assert.deepEqual(await get(),old)
  console.log('PASS | simulated first journey, wolf victory, first resume choice and all four timestamps')
  await steps('sideShelf','glazeCover','glazeGate','glazeDemo.驛','track','takeClay','track')
  await page.setViewportSize(landscape)
  for(const [i,n] of [3,1,2,3].entries())for(let j=0;j<n;j++)await steps('rotateShard.0.'+i)
  await page.waitForSelector('.porcelain.complete')
  await snap('porcelain')
  await steps('close','menu','home')
  assert.deepEqual(await get(),old)
  await steps('sideShelf','flightCover','flightGate','flightDemo','fly.10','fly.5','fly.0','flightReady','flightFight.0','relay','retreat','close','menu','home')
  assert.deepEqual(await get(),old)
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    await check('#home')
    await steps('sideShelf','flightCover')
    await check('#home')
    if(width===1440)await snap('cover')
    await steps('cover.0')
  }
  console.log('PASS | touch porcelain, guest flight isolation and both covers in six viewports')
  await page.setViewportSize(portrait)
  await steps('academy')
  await page.tap('dialog summary:has-text("別卷")')
  await steps('windStudy','windPick.0.0')
  assert.deepEqual(await get(),old)
  await steps('windPick.0.2')
  assert.deepEqual(await get('.pre21'),old)
  assert.equal((await get()).flight.lesson,1)
  await steps('close','profile','slots','writeSlot.0','saveSlot.0','close','sideShelf','flightCover','flightGate','flightMap')
  await snap('map')
  await page.keyboard.press('ArrowUp')
  await steps('fly.5','fly.0','fly.1','fly.2','fly.3')
  assert.equal((await get()).flight.pos,8)
  await page.setViewportSize(landscape)
  await steps('fly.9','fly.4','fly.9','fly.14','fly.19','flightGear','kiteWear.2','flightMap','flightReady','flightFight.0')
  await check('#duel')
  await steps('relay')
  await page.setViewportSize(portrait)
  await cast(await counter())
  await cast(await counter())
  for(const [width,height] of sizes) {
    await page.setViewportSize({width,height})
    await check('#duel')
    const rose=await page.locator('.battleRose').boundingBox()
    const intent=await page.locator('.intent').boundingBox()
    assert.ok(rose.y>=intent.y+intent.height || rose.x+rose.width<=intent.x,width+' wind compass must be unobstructed')
    await snap('combat'+width)
  }
  await page.setViewportSize(portrait)
  await steps('reelKite')
  assert.match(await page.innerText('.life'),/盾/)
  await win()
  assert.equal((await get()).flight.levels[1],1)
  for(const ending of ['家','舟','橋'])await steps('flightChoice','flightEnd.'+ending,'flightMap')
  await steps('flightReady.1','flightFight.1')
  await win()
  const journey=await get()
  assert.ok(usable(journey) && journey.flight.best[1]>0 && journey.flight.best[1]<=10)
  assert.deepEqual(journey.flight.book,['家','舟','橋'])
  await page.reload()
  await steps('close','profile','record','flightBook','flightRead.橋')
  await snap('ending')
  await steps('close','profile','slots','restoreSlot.0','loadSlot.0')
  assert.equal((await get()).flight.found,0)
  assert.deepEqual(await get('.before'),journey)
  assert.deepEqual(errors,[])
  console.log('PASS | v20 backup, lesson, gusts, gear, relay, shield, dive, endings, hard mode, member replay and slot restore')
} catch(error) {
  console.log(errors,await page.locator('dialog h2').allTextContents())
  await snap('failure')
  throw error
} finally { await browser.close() }
