// All progress belongs to a fresh, isolated context with a synthetic v19 journey.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { fresh, usable, sources } from './rules.mjs'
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
  if(process.env.TIANJI_SHOTS)await page.screenshot({path:process.env.TIANJI_SHOTS+'/tower-'+name+'.jpg',quality:90})
}
const cast=async n=>{
  await tap('cast.'+n)
  await page.waitForFunction(()=>!document.querySelector('.fx'))
}
const phases=['朔','眉月','上弦','盈凸月','望','虧凸月','下弦','殘月']
async function answer(){
  const [name,step]=(await page.innerText('.intent b')).split('　·　')
  const index=phases.indexOf(name)
  assert.ok(index>=0 && /^[進退][123]格$/.test(step))
  return 70+(8+index+Number(step[1])*(step[0]==='進'?1:-1))%8
}
async function win(){
  for(let n=0;n<14 && await page.isVisible('#duel');n++){
    const burst=await page.locator('.artbar strong').filter({hasText:'破勢 ×2'}).count()
    await cast(burst && await page.isEnabled('[data-do="cast.8"]')?8:await answer())
  }
  await title('無舟翻開封頁')
}
try{
  await page.goto(new URL('./dist/TianJi-RPG.html',import.meta.url).href)
  const old={...fresh(),schema:19,note:'試走',started:true,mirror:true,fox:true}
  delete old.orbit
  delete old.harvest
  delete old.flight
  delete old.tower
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[768,1024],[1440,900]]){
    await page.setViewportSize({width,height})
    await page.locator('[data-do="sideShelf"]:visible').waitFor()
    assert.deepEqual(await page.locator('#home button:visible').evaluateAll(items=>items.filter(b=>{
      const r=b.getBoundingClientRect()
      return r.left<0 || r.right>innerWidth+1 || r.top<0 || r.bottom>innerHeight+1 || !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }).map(b=>b.dataset.do)),[],width+' home controls')
  }
  await steps('sideShelf','towerCover')
  await page.waitForLoadState('networkidle')
  await snap('cover')
  await page.setViewportSize({width:390,height:844})
  await tap('about')
  const about = await page.locator('dialog[open]').innerText()
  assert.ok(about.includes('《天機》V1.0'))
  assert.doesNotMatch(about, /候選版|[a-f0-9]{16}/)
  await page.clock.setFixedTime(new Date(2026, 11, 31, 23, 59))
  await tap('credits')
  const credits = await page.locator('dialog[open]').innerText()
  for (const text of ['企劃與創作　Old Siao', 'AI 輔助製作', '51 張圖', 'Sound', '六首配樂', 'Copyright © 2027 Old Siao. All rights reserved.', '權利人同意'])
    assert.ok(credits.includes(text), 'Missing production credit: '+text)
  await snap('credits')
  await tap('about')
  await page.clock.setFixedTime(new Date(2027, 0, 1))
  await tap('credits')
  assert.ok((await page.locator('dialog[open]').innerText()).includes('Copyright © 2027 Old Siao. All rights reserved.'))
  await snap('credits-2027')
  await tap('about')
  await page.clock.setFixedTime(new Date(2028, 0, 1))
  await tap('credits')
  assert.ok((await page.locator('dialog[open]').innerText()).includes('Copyright © 2028 Old Siao. All rights reserved.'))
  await page.clock.setFixedTime(new Date())
  await tap('sourceList')
  for(const [i,row] of sources.entries()){
    await tap('sourceCard.'+i)
    for(const id of row.courses){
      await tap(id)
      await tap('sourceCard.'+i)
      await title(row.title)
    }
    await tap('sourceList')
  }
  await tap('close')
  console.log('PASS | credits and round trips between all '+sources.flatMap(item=>item.courses).length+' courses and their sources')
  await steps('moonStudy','sourceCard.5','sourcePin.5','judge.5.0','sourceList','sourceList.review')
  assert.deepEqual(await get('.pre20'),old)
  assert.equal((await get()).tower.review,32)
  await steps('sourceCard.5','judge.5.1')
  await snap('source')
  await steps('close','academy','index')
  await page.fill('#query','NASA')
  await steps('sourceCard.5','sourceList','sourceList.pins','sourceCard.5','close')
  const saved=await get()
  assert.equal(saved.tower.review,0)
  assert.equal(saved.tower.study,32)
  assert.equal(saved.tower.pins,32)
  await steps('towerGate','towerDemo','pageSite.0','pageSet.0.3','pageCheck.0.3','towerMap','towerReady','towerFight.0','retreat','close','menu','home')
  assert.deepEqual(await get(),saved)
  console.log('PASS | upgrade, source search, pins, review, correction, isolated trial and retreat')
  await steps('sideShelf','towerCover','towerGate','towerMap','pageSite.0','pageCheck.0.0')
  assert.ok((await get()).moonReview & 8)
  await snap('dial')
  for(const [i,n] of [3,4,6].entries()){
    if(i)await tap('pageSite.'+i)
    await steps('pageSet.'+i+'.'+n,'pageCheck.'+i+'.'+n,'towerMap')
  }
  assert.equal((await get()).moonReview,0)
  await snap('map')
  await steps('towerGear','towerWear.2')
  await snap('gear')
  await steps('towerMap','towerReady','towerFight.0')
  await cast(await answer())
  await cast(await answer())
  await tap('guardPage')
  assert.match(await page.innerText('.feedback'),/護卷/)
  await win()
  await steps('towerChoice','towerEnd.舟','towerMap','towerChoice','towerEnd.書','towerMap','towerChoice','towerEnd.名','towerMap','close')
  const state=await get()
  assert.ok(usable(state))
  for(const k of ['note','x','y','map','victories'])assert.equal(state[k],saved[k])
  assert.deepEqual(state.tower.book,['舟','書','名'])
  assert.equal(state.tower.levels[0],1)
  await page.reload()
  assert.deepEqual(await get(),state)
  console.log('PASS | three pages, moon puzzle, ink gear, guard, training, three endings and continuity')
  await steps('sideShelf','towerCover','towerGate','towerMap','towerReady.1','towerFight.1')
  for(const [width,height] of [[1440,900],[320,568],[568,320],[390,844]]){
    await page.setViewportSize({width,height})
    await snap('eclipse'+width)
    assert.deepEqual(await page.locator('#duel button:visible').evaluateAll(items=>items.filter(b=>{
      const r=b.getBoundingClientRect()
      return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }).map(b=>b.dataset.do)),[])
  }
  await win()
  const best=await get()
  assert.equal(best.tower.best[1],9)
  assert.equal(best.tower.levels[0],2)
  await steps('close','profile','record','towerBook')
  await snap('log')
  await steps('towerRead.名','close','profile','reset','erase')
  const again=await get()
  assert.ok(usable(again))
  assert.deepEqual(again.tower,{...fresh().tower,book:best.tower.book,best:best.tower.best,study:32,pins:32})
  assert.deepEqual(errors,[])
  console.log('PASS | ten-round eclipse, member history, restart and offline isolation')
}finally{
  await snap('last')
  if(errors.length)console.error(errors)
  await browser.close()
}
