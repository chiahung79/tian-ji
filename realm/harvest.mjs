// Isolated file origin. The optional prior build runs in a separate, disposable browser context.
import { chromium, firefox, webkit } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { fresh, usable, elements, loadJourney } from './rules.mjs'

import { afterPottery, inside } from './fixture.mjs'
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
  if(process.env.TIANJI_SHOTS)await page.screenshot({path:process.env.TIANJI_SHOTS+'/harvest-'+name+'.jpg',quality:92})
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
async function finishBattle(burstAllowed=true){
  for(let n=0;n<18 && await page.isVisible('#duel');n++){
    const [start,chain]=(await page.innerText('.intent b')).split('　·　')
    assert.ok(elements.includes(start) && /^[生剋](再[生剋])?$/.test(chain))
    const shift=chain.split('再').reduce((sum,k)=>sum+(k==='生'?1:2),0)
    const burst=await page.locator('.artbar strong').filter({hasText:'破勢 ×2'}).count()
    if(!burstAllowed && await page.locator('.feedback').filter({hasText:'水 3/3'}).count())await steps('sluice')
    await cast(burstAllowed && burst && await page.isEnabled('[data-do="cast.8"]')?8:60+(elements.indexOf(start)+shift)%5)
  }
  assert.match(await page.innerText('dialog h2'),burstAllowed?/倉門開了/:/洪水封路/)
}
const testSlot=async (prior,raw)=>{
  const earlier=await browser.newPage({viewport:portrait})
  await inside(earlier)
  earlier.setDefaultTimeout(10000)
  earlier.on('pageerror',e=>errors.push(e.message))
  await earlier.goto(pathToFileURL(prior).href)
  await earlier.click('[data-do="profile"]:visible')
  await earlier.setInputFiles('#restore',{name:'v21.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(raw))})
  await earlier.click('dialog [data-do="apply"]')
  await earlier.reload()
  await earlier.click('[data-do="start"]:visible')
  await earlier.locator('#place').filter({hasText:'回音殿'}).waitFor()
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
    await steps('sideShelf','harvestCover')
    await check('#home')
    if(width===1440 || width===390)await snap('cover'+width)
    await steps('cover.0')
  }
  await page.setViewportSize(portrait)
  await steps('sideShelf','harvestCover','atlas.28')
  assert.doesNotMatch(await page.innerText('dialog'),/undefined/)
  await steps('harvestGate','harvestDemo','track','takeKey','track','pipe.0.3','pipeHint.0')
  assert.equal(await page.locator('.nextPipe').count(),1)
  await steps('pipeReset.0','close','menu','home')
  assert.equal(await get(),null)
  console.log('PASS | six home layouts, field guide, preview, live hints and reset without a save')
  const old={...afterPottery(fresh()),schema:21,note:'稻穗',coverIndex:1}
  delete old.orbit
  delete old.harvest
  assert.ok(loadJourney(old))
  const older={...old,schema:20}
  delete older.flight
  await page.evaluate(([k,v,w])=>{
    localStorage.setItem(k,JSON.stringify(v))
    localStorage.setItem(k+'.pre21',JSON.stringify(w))
  },[key,old,older])
  await page.reload()
  await steps('academy','grainStudy','grainPick.0.1')
  assert.deepEqual(await get(),old)
  await steps('grainPick.0.3')
  for(let i=1;i<5;i++)await steps('grainStudy.'+i,'grainPick.'+i+'.'+[3,0,0,2,1][i])
  assert.deepEqual(await get('.pre22'),old)
  const upgraded=await get()
  assert.equal(upgraded.harvest.study,31)
  await steps('sourceCard.2','grainStudy','close','profile','academy','studyPlan','pinStudy.grainStudy')
  assert.deepEqual((await get()).plan,['grainStudy'])
  await steps('close','profile','slots')
  const original=await download('exportLegacy')
  assert.deepEqual(original,old)
  assert.deepEqual(await download('exportLegacy.21'),older)
  if(process.env.TIANJI_PRIOR)await testSlot(process.env.TIANJI_PRIOR,original)
  await steps('writeSlot.0','saveSlot.0','close','school','harvestGate','goHarvest')
  await page.setViewportSize({width:1440,height:900})
  await snap('field')
  await steps('track','takeKey','map')
  await snap('map')
  await steps('to.ditch0','pipe.0.3')
  assert.equal((await get()).harvest.tiles[0][3],2)
  await page.reload()
  await steps('start','track')
  await page.waitForSelector('.canal')
  assert.equal(await page.locator('.flowing').count(),3)
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    await check('.canal')
    await snap('canal'+width)
  }
  await steps('pipe.0.2','pipe.0.5','pipe.0.5','to.ditch1')
  for(const j of [3,1,1,1,2,5,8,8])await steps('pipe.1.'+j)
  await steps('to.ditch2')
  for(const j of [6,8,8,8,5,4,3,0,0,1])await steps('pipe.2.'+j)
  assert.equal((await get()).harvest.found,7)
  console.log('PASS | v21 backup, all five lessons, field routes, three canals, rotation and mid-puzzle reload')
  await steps('harvestGear','grainWear.2','track','grainFight.0','relay')
  await cast(63)
  await cast(62)
  await steps('sluice')
  assert.match(await page.innerText('.feedback'),/分洪/)
  await steps('retreat','track','grainFight.0')
  await finishBattle()
  assert.equal((await get()).harvest.levels[10],1)
  await steps('to.keeper','grainEnd.留','grainChoice','grainEnd.渡','grainChoice','grainEnd.共')
  await snap('ending')
  await steps('track','grainFight.1')
  const beforeFlood=await get()
  await finishBattle(false)
  assert.match(await page.innerText('dialog'),/金穗鈴已裝備.*普通練習/)
  assert.deepEqual((await get()).harvest,beforeFlood.harvest)
  await steps('harvestReady.1','grainFight.1')
  await cast(60)
  await cast(63)
  for(const [width,height] of sizes){
    await page.setViewportSize({width,height})
    await check('#duel')
    await snap('battle'+width)
  }
  await finishBattle()
  const latest=await get()
  assert.ok(usable(latest))
  assert.deepEqual(latest.harvest.book,['留','渡','共'])
  assert.ok(latest.harvest.best[1]>0 && latest.harvest.best[1]<=10)
  await steps('close','map','to.exit')
  await page.locator('#place').filter({hasText:'回音殿'}).waitFor()
  await page.reload()
  await steps('profile','record','harvestBook','grainRead.共','close','profile','slots','restoreSlot.0','loadSlot.0')
  assert.equal((await get()).harvest.wins,0)
  assert.equal((await get('.before')).harvest.wins,2)
  await page.reload()
  await steps('profile','slots','restoreSlot.3','loadSlot.3')
  assert.deepEqual((await get()).harvest,latest.harvest)
  await page.reload()
  await steps('profile','reset','erase')
  const replay=await get()
  assert.ok(usable(replay))
  assert.deepEqual(replay.harvest,{...fresh().harvest,book:latest.harvest.book,best:latest.harvest.best,study:31})
  assert.deepEqual(errors,[])
  console.log('PASS | sluice and relay, endings, training, flood timeout, retry, deluge, exit, member replay, restore and undo')
} catch(error) {
  console.log(errors,await page.locator('dialog h2').allTextContents())
  await snap('failure')
  throw error
} finally {await browser.close()}
