// Isolated browser contexts and synthetic saves only.
import { chromium, firefox, webkit } from '@playwright/test'
import { afterMoon, inside } from './fixture.mjs'
import assert from 'node:assert/strict'
import { usable, stance, duel, turn, fresh, koiArt, reflection } from './rules.mjs'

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
const route=new URL('./dist/TianJi-RPG.html#glaze',import.meta.url).href
const settle=()=>page.waitForSelector('#notice.visible',{state:'hidden'})
const fight=async name=>{
  await heading(name)
  const s=await get()
  let b=duel(s)
  await click('fight')
  if(b.palace && !b.refire){
    for(const [width,height] of [[1440,900],[320,568],[568,320],[390,844]]) {
      await page.setViewportSize({width,height})
      await snap('dragon'+width)
      const life=await page.locator('.life').boundingBox()
      const intent=await page.locator('.intent').boundingBox()
      assert.ok(life.y+life.height<=intent.y,'health hidden at '+width)
      assert.ok(await page.locator('.spell, .koiBar button, .artbar button').evaluateAll(items=>items.every(el=>{
        const r=el.getBoundingClientRect()
        const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
        return r.left>=-1 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1 && el.contains(hit)
      })),'unreachable command at '+width)
    }
  }
  while(b.hp && b.enemy && b.round<32){
    if(b.ripple===2){
      const mode=!b.palace?'guard':'strike'
      await click('koiArt.'+mode)
      b=koiArt(b,mode)
    }
    const id=b.exposed && b.chi===2?8:stance(b)[2]
    await click('cast.'+id)
    await page.waitForFunction(()=>!document.querySelector('.fx'))
    b=turn(b,id,s.bond)
  }
  assert.equal(b.enemy,0)
  await heading(b.refire?'復燒出窯':b.palace?'龍回首':'火中開門')
  const win=await get()
  assert.ok(usable(win))
  assert.equal(win.victories,s.victories+1)
  if(b.palace) assert.equal(win.forge.glaze.best[Number(b.hot)+2*Number(b.refire)],b.round)
}
try {
  await page.setViewportSize({width:1440,height:900})
  await page.goto(route)
  await snap('glaze')
  await page.setViewportSize({width:390,height:844})
  await snap('phone')
  await click('reflectionLesson')
  await click('reflectionLesson.9')
  await snap('mirror')
  await click('reflectionQuiz.9')
  await click('correct.0')
  assert.equal((await get()).reflectionReview,512)
  await click('close')
  await click('reflectionLesson')
  await click('studyPlan')
  await click('pinStudy.reflectionLesson')
  await click('reviewList')
  await click('revise.reflectionReview.9')
  await click('correct.2')
  await click('reflectionLesson.9')
  for(let i=0;i<16;i++){
    if(i===9) continue
    await click('reflectionQuiz.'+i)
    const {answer,options}=reflection(i)
    await click('correct.'+options.indexOf(answer))
  }
  await click('close')
  const student=await get()
  assert.equal(student.reflectionStudy,65535)
  assert.equal(student.reflectionReview,0)
  assert.deepEqual(student.plan,['reflectionLesson'])
  for(const [origin,phrase] of [['驛','便箋'],['途','車轍'],['家','銜鈴']]){
    await click('glazeGate')
    await click('glazeDemo.'+origin)
    await click('track')
    await heading('無聲的陶師')
    assert.ok((await page.innerText('dialog')).includes(phrase))
    await click('takeClay')
    await click('track')
    await heading('雨荷盞')
    await click('rotateShard.0.0')
    await snap('shards')
    await click('close')
    await click('menu')
    await click('home')
    assert.deepEqual(await get(),student)
  }
  console.log('PASS | mirror lessons, plan, corrections and three isolated snow origins')
  const old={...afterMoon(fresh()),map:25,schema:17,patterns:15,silk:3,silkEnd:'織',silks:['織'],silkBest:14,
    victories:26,companion:'panda',bond:'金桂'}
  old.ranks[10]=3
  Object.assign(old.lamps,{won:true,best:14,found:7,choices:[1,1,2],end:'同',book:['同']})
  old.lamps.marks[0]=7
  Object.assign(old.forge,{met:true,style:1,gear:[4,4,5],clues:7,end:'渡',book:['渡'],floor:3,turns:27,best:[27,0]})
  old.forge.forms[10]=1
  old.forge.sets[1]=[1,4,4,5]
  Object.assign(old.forge.spring,{origin:'渡',seeds:7,stage:2,care:[10,10,10],end:'歸',book:['歸'],best:[12,0]})
  delete old.orbit
  delete old.harvest
  delete old.flight
  delete old.tower
  delete old.bridge
  delete old.bellStudy
  delete old.bellReview
  delete old.reflectionStudy
  delete old.reflectionReview
  delete old.forge.glaze

  Object.assign(old.forge.frost,{origin:'歸',saved:7,stage:2,end:'驛',book:['驛'],best:[12,0]})
  old.forge.frost.tracks[10]=2
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await click('glazeGate')
  await click('goPottery')
  assert.deepEqual(await get('.pre18'),old)
  assert.ok(usable(await get()))
  await page.setViewportSize({width:1440,height:900})
  await settle()
  await snap('pottery')
  await click('track')
  await heading('無聲的陶師')
  await click('takeClay')
  await click('track')
  await heading('雨荷盞')
  await click('rotateShard.0.0')
  const partial=await get()
  assert.deepEqual(partial.forge.glaze.tiles[0],[2,3,2,1])
  await seed(partial)
  await click('glazeGate')
  await click('goPottery')
  for(const [i,row] of partial.forge.glaze.tiles.entries()){
    await click('map')
    await click('to.vessel'+i)
    await page.waitForSelector('.shard')
    for(const [j,n] of row.entries())
      for(let k=n;k<4;k++) await click('rotateShard.'+i+'.'+j)
    await page.waitForSelector('.porcelain.complete')
    await snap('plate'+i)
    await click('glazeStudio')
    await click('paintSpirit.'+(i+1))
    if(i===2) await snap('studio')
    await click('armory')
    await click('armory.'+i)
    await click('equip.'+i+'.'+[6,6,7][i])
    if(i===2) await snap('gear')
    await click('close')
  }
  const saved=await get()
  assert.deepEqual(saved.forge.gear,[6,6,7])
  assert.deepEqual(saved.forge.sets[1],old.forge.sets[1])
  assert.deepEqual(saved.forge.frost,old.forge.frost)
  assert.equal(saved.forge.glaze.dyes[10],3)
  await click('track')
  await fight('窯中麟')
  await click('goPalace')
  await settle()
  await snap('palace')
  assert.equal((await get()).forge.glaze.mastery[10],4)
  console.log('PASS | v17 backup, partial repair reload, all vessels, gear, dye, first battle and mastery')
  await click('map')
  await click('to.brazier')
  await click('paintSpirit.2')
  await click('close')
  await click('track')
  await fight('迴青')
  await click('track')
  await heading('月洞門')
  assert.equal(await page.locator('[data-do="glazeEnd.和"]').count(),0)
  await click('to.resonance')
  await heading('試音臺')
  await click('echoNote.2')
  assert.match(await page.innerText('dialog'),/餘音散了/)
  await snap('resonance')
  for(const n of [0,1,2]) await click('echoNote.'+n)
  await heading('第四個音')
  await click('track')
  for(const ending of ['鳴','默','和']){
    await heading('月洞門')
    await click('glazeEnd.'+ending)
    if(ending!=='和'){
      await click('close')
      await click('track')
    }
  }
  await click('glazeBook')
  await click('goPalace')
  await click('menu')
  await click('glazeStudio')
  await click('paintSpirit.1')
  await click('close')
  for(const hot of [false,true]){
    await click('map')
    await click('to.loong')
    await heading('迴青')
    if(hot) await click('fireMode.1')
    await fight('迴青')
    await click('close')
  }
  await click('profile')
  await click('record')
  await click('glazeBook')
  await snap('records')
  const p=(await get()).forge.glaze
  assert.deepEqual(p.book,['鳴','默','和'])
  assert.equal(p.mastery[10],7)
  assert.ok(p.best[0] && !p.best[1] && p.best[2] && p.best[3])
  await click('glazeRead.和')
  await heading('合一窯雨')
  await click('close')
  await click('profile')
  await click('reset')
  await click('erase')
  const replay=await get()
  assert.ok(usable(replay))
  assert.deepEqual(replay.forge.glaze,{...fresh().forge.glaze,book:p.book,best:p.best})
  assert.deepEqual(errors,[])
  console.log('PASS | shell breaks, sound puzzle, three endings, both refires, best records and reset')
} finally {
  await snap('last')
  if(errors.length) console.error(errors)
  await browser.close()
}
