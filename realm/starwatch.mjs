// Isolated file origin. The optional prior build runs in a separate, disposable browser context.
import { chromium, firefox, webkit } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { fresh, usable, bearings, loadJourney } from './rules.mjs'

import { afterHarvest, inside } from './fixture.mjs'
import { pathToFileURL } from 'node:url'

const browser=await ({chromium,firefox,webkit}[process.env.TIANJI_ENGINE || 'chromium']).launch()
const sizes=[[320,568],[568,320],[390,844],[844,390],[768,1024],[1440,900]]
const portrait={width:390,height:844}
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
  if(process.env.TIANJI_SHOTS)await page.screenshot({path:process.env.TIANJI_SHOTS+'/starwatch-'+name+'.jpg',quality:92})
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
async function playTurn(){
  const [origin,shift]=(await page.innerText('.intent b')).split('　·　')
  assert.ok(bearings.includes(origin) && /^順走[1357]格$/.test(shift))
  if(await page.isVisible('[data-do="intercept"]'))await steps('intercept')
  const burst=await page.locator('.artbar strong').filter({hasText:'破勢 ×2'}).count()
  await cast(burst && await page.isEnabled('[data-do="cast.8"]')?8:50+(bearings.indexOf(origin)+Number(shift[2]))%8)
}
async function win(){
  for(let n=0;n<16 && await page.isVisible('#duel');n++)await playTurn()
  assert.match(await page.innerText('dialog h2'),/雲海開了/)
}
const testSlot=async (prior,raw)=>{
  const earlier=await browser.newPage({viewport:portrait})
  await inside(earlier)
  earlier.setDefaultTimeout(10000)
  earlier.on('pageerror',e=>errors.push(e.message))
  await earlier.goto(pathToFileURL(prior).href)
  await earlier.click('[data-do="profile"]:visible')
  await earlier.setInputFiles('#restore',{name:'v22.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(raw))})
  await earlier.click('dialog [data-do="apply"]')
  await earlier.reload()
  await earlier.click('[data-do="start"]:visible')
  await earlier.locator('#place').filter({hasText:'千穗原'}).waitFor()
  const saved=await earlier.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  assert.deepEqual({...saved,revision:raw.revision},raw)
  await earlier.close()
  console.log('PASS | archived application actually imports and resumes the pre-upgrade snapshot')
}
try {
  const file=new URL('./dist/TianJi-RPG.html',import.meta.url).href
  await page.goto(file)
  for(const [width,height] of sizes) {
    await page.setViewportSize({width,height})
    await check('#home')
    if(width===320 || width===1440)await snap('village'+width)
    await steps('sideShelf','orbitCover')
    await check('#home')
    if(width===1440 || width===390)await snap('cover'+width)
    await steps('cover.0')
  }
  await page.setViewportSize(portrait)
  await steps('sideShelf','orbitCover','atlas.29')
  assert.doesNotMatch(await page.innerText('dialog'),/undefined/)
  await steps('orbitGate','orbitDemo','track','starTicket','track','starHint.0')
  assert.equal(await page.locator('.starHint').count(),1)
  await steps('traceStar.0.16','starUndo.0','close','menu','home')
  assert.equal(await get(),null)
  console.log('PASS | six layouts, field guide, isolated preview, star hint and undo')
  const old={...afterHarvest(fresh()),schema:22,coverIndex:1}
  delete old.orbit
  assert.ok(loadJourney(old))
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await steps('academy','starStudy','starPick.0.2')
  assert.equal((await get()).orbit.review,1)
  await steps('starStudy','starPick.0.1')
  for(let i=1;i<8;i++)await steps('starStudy.'+i,'starPick.'+i+'.'+[1,4,7,2,7,6,5,4][i])
  assert.deepEqual(await get('.pre23'),old)
  assert.equal((await get()).orbit.study,255)
  await steps('sourceCard.1','starStudy','studyPlan','pinStudy.starStudy','close','profile','slots')
  const original=await download('exportLegacy')
  assert.deepEqual(original,old)
  if(process.env.TIANJI_PRIOR)await testSlot(process.env.TIANJI_PRIOR,original)
  await steps('writeSlot.0','saveSlot.0','close','school','orbitGate','goOrbit')
  await page.setViewportSize({width:1440,height:900})
  await snap('field')
  await steps('track','starTicket','map')
  await snap('map')
  await steps('to.chart0','traceStar.0.0')
  assert.match(await page.innerText('dialog'),/方向偏了/)
  await steps('traceStar.0.16','traceStar.0.12')
  await page.reload()
  await steps('start','track')
  await page.waitForSelector('.starGrid')
  assert.equal(await page.locator('.charted').count(),2)
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    await check('.starGrid')
    await snap('plot'+width)
  }
  await steps('traceStar.0.7','traceStar.0.3','traceStar.0.9','to.chart1')
  for(const j of [17,11,5,1,7,8,14])await steps('traceStar.1.'+j)
  await steps('to.chart2')
  for(const j of [6,2,8,14,18,22,16,12,13])await steps('traceStar.2.'+j)
  assert.equal((await get()).orbit.found,7)
  console.log('PASS | v22 migration, study and review, atlas, all three constellations, mid-trail reload')
  await steps('orbitGear','lens.2','track','orbitFight.0','relay')
  await playTurn()
  await playTurn()
  await steps('intercept')
  assert.match(await page.innerText('.feedback'),/截星/)
  await steps('retreat','track','orbitFight.0')
  await win()
  assert.equal((await get()).orbit.levels[10],1)
  await steps('to.ferryman','orbitEnd.守','orbitChoice','orbitEnd.歸','orbitChoice','orbitEnd.橋')
  await snap('ending')
  await steps('track','orbitReady.0','orbitFight.0')
  await win()
  await steps('orbitGear','orbitArt.2','orbitArt.1')
  await snap('gear')
  assert.equal((await get()).orbit.arts[10],1)
  await steps('track','orbitFight.1')
  await playTurn()
  await playTurn()
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    await check('#duel')
    await snap('battle'+width)
  }
  await win()
  const latest=await get()
  assert.ok(usable(latest))
  assert.deepEqual(latest.orbit.book,['守','歸','橋'])
  assert.ok(latest.orbit.best[1]>0 && latest.orbit.best[1]<=10)
  assert.equal(latest.orbit.levels[10],3)
  await steps('close','map','to.exit')
  await page.locator('#place').filter({hasText:'千穗原'}).waitFor()
  await page.reload()
  await steps('profile','record','orbitBook','starRead.橋','close','profile','slots','restoreSlot.0','loadSlot.0')
  assert.equal((await get()).orbit.wins,0)
  await page.reload()
  await steps('profile','slots','restoreSlot.3','loadSlot.3')
  assert.deepEqual((await get()).orbit,latest.orbit)
  await page.reload()
  await steps('profile','reset','erase')
  const replay=await get()
  assert.ok(usable(replay))
  assert.deepEqual(replay.orbit,{...fresh().orbit,book:latest.orbit.book,best:latest.orbit.best,study:255})
  assert.deepEqual(errors,[])
  console.log('PASS | interception, relay, story, retraining, nightfall, return, journal and restore')
} catch(error) {
  console.log(errors,await page.locator('dialog h2').allTextContents())
  await snap('failure')
  throw error
} finally {await browser.close()}
