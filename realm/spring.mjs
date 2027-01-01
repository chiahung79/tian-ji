// Isolated browser contexts and synthetic saves only.
import { chromium, firefox, webkit } from '@playwright/test'
import { afterMoon, inside } from './fixture.mjs'
import assert from 'node:assert/strict'
import { usable, stance, duel, turn, fresh, koiArt, seasonRiddle } from './rules.mjs'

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
const route=new URL('./dist/TianJi-RPG.html#spring',import.meta.url).href
const settle=()=>page.waitForSelector('#notice.visible',{state:'hidden'})
const fight=async name=>{
  await heading(name)
  const s=await get()
  let b=duel(s)
  await click('fight')
  if(b.lotus && !b.drought){
    for(const [width,height] of [[1440,900],[320,568],[568,320],[390,844]]) {
      await page.setViewportSize({width,height})
      await snap('year'+width)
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
      const mode=!b.lotus?'guard':'strike'
      await click('koiArt.'+mode)
      b=koiArt(b,mode)
    }
    const id=stance(b)[2]
    await click('cast.'+id)
    await page.waitForFunction(()=>!document.querySelector('.fx'))
    b=turn(b,id,s.bond)
  }
  assert.equal(b.enemy,0)
  await heading(b.drought?'枯水生蓮':b.lotus?'三十圈年輪':'倒影散去')
  const win=await get()
  assert.ok(usable(win))
  assert.equal(win.victories,s.victories+1)
  if(b.lotus) assert.equal(win.forge.spring.best[Number(b.drought)],b.round)
}
try {
  await page.setViewportSize({width:1440,height:900})
  await page.goto(route)
  await snap('spring')
  await page.setViewportSize({width:390,height:844})
  await snap('springPhone')
  await click('springStudy')
  await click('springStudy.3')
  await snap('dial')
  await click('termPuzzle.3')
  await click('termPick.0')
  assert.equal((await get()).termReview,8)
  await click('close')
  await click('springStudy')
  await click('studyPlan')
  await click('pinStudy.springStudy')
  await click('reviewList')
  await click('revise.termReview.3')
  await click('correct.1')
  assert.equal((await get()).termReview,0)
  await click('close')
  await click('springStudy')
  for(let i=0;i<24;i++) {
    if(i===3) continue
    const {answer,options}=seasonRiddle(i)
    await click('springStudy.'+i)
    await click('termPuzzle.'+i)
    await click('termPick.'+options.indexOf(answer))
    await click('springStudy.'+i)
  }
  await click('close')
  const student=await get()
  assert.equal(student.termStudy,0xffffff)
  assert.deepEqual(student.plan,['springStudy'])
  await click('springGate')
  await click('springDemo.守')
  await click('track')
  await heading('阿苓')
  assert.match(await page.innerText('dialog'),/封住了/)
  await click('takeBowl')
  await click('track')
  await heading('水車')
  await click('termPick.1')
  await click('koiHouse')
  await click('feedKoi.0')
  await click('giveSeed.0')
  await click('close')
  await click('menu')
  await click('home')
  assert.deepEqual(await get(),student)
  console.log('PASS | wheel, 24 lessons, corrections, learning plan, inherited story and preview isolation')

  const old={...afterMoon(fresh()),map:21,schema:15,patterns:15,silk:3,silkEnd:'織',silks:['織'],silkBest:14,
    victories:22,companion:'panda',bond:'金桂'}
  old.ranks[10]=3
  Object.assign(old.lamps,{won:true,best:14,found:7,choices:[1,1,2],end:'同',book:['同']})
  old.lamps.marks[0]=7
  Object.assign(old.forge,{met:true,style:1,gear:[2,2,3],clues:7,end:'渡',book:['渡'],floor:3,turns:27,best:[27,0]})
  old.forge.forms[10]=1
  old.forge.sets[1]=[1,2,2,3]
  for(const k of ['orbit','harvest','flight','tower','bridge','bellStudy','bellReview','reflectionStudy','reflectionReview','watchStudy','watchReview','termStudy','termReview']) Reflect.deleteProperty(old,k)
  Reflect.deleteProperty(old.forge,'glaze')
  Reflect.deleteProperty(old.forge,'frost')
  Reflect.deleteProperty(old.forge,'spring')
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await click('springGate')
  await click('goBrook')
  assert.deepEqual(await get('.pre16'),old)
  assert.ok(usable(await get()))
  await page.setViewportSize({width:1440,height:900})
  await settle()
  await snap('brook')
  await click('track')
  await heading('阿苓')
  assert.match(await page.innerText('dialog'),/修的橋/)
  await click('takeBowl')
  await click('close')
  for(const [i,answer] of [1,2,3].entries()) {
    await click('map')
    await click('to.seed'+i)
    await heading('歲籽')
    await click('termPick.'+answer)
    await heading('回來了')
    await click('koiHouse')
    await click('feedKoi.'+i)
    if(!i){
      await click('koiHouse')
      assert.deepEqual((await get()).forge.spring.care,[-1,-1,-1])
      await click('feedKoi.0')
    }
    await click('giveSeed.'+i)
    if(i===2) await snap('nursery')
    assert.ok(await page.isDisabled('[data-do="feedKoi.'+i+'"]'))
    await click('armory')
    await click('armory.'+i)
    await click('equip.'+i+'.'+[4,4,5][i])
    if(i===2) await snap('springSet')
    await click('close')
  }
  const gear=await get()
  assert.deepEqual(gear.forge.gear,[4,4,5])
  assert.deepEqual(gear.forge.sets[1],old.forge.sets[1])
  assert.deepEqual(gear.forge.spring.care,[10,10,10])
  await click('track')
  await fight('守歲影')
  await click('goLotus')
  await settle()
  await snap('lotus')
  const saved=await get()
  await seed(saved)
  await click('journey')
  await click('guide')
  console.log('PASS | schema 15, archived loadout, seeds, feeding, three-piece set, shadow and reload')
  await fight('流年')
  await click('track')
  await heading('桃樹下')
  assert.equal(await page.locator('[data-do="springEnd.信"]').count(),0)
  await click('to.letter')
  await heading('母親的信')
  await click('track')
  for(const key of ['歸','留','信']){
    await heading('桃樹下')
    await click('springEnd.'+key)
    if(key!=='信'){
      await click('close')
      await click('track')
    }
  }
  await click('springBook')
  await snap('springBook')
  await click('goLotus')
  await click('map')
  await click('to.koi')
  await fight('流年')
  await click('springBook')
  const p=(await get()).forge.spring
  assert.deepEqual(p.book,['歸','留','信'])
  await click('springRead.信')
  await heading('明年見')
  await click('close')
  await click('profile')
  await click('record')
  await click('springBook')
  await snap('springBest')
  await click('close')
  await click('profile')
  await click('reset')
  await click('erase')
  const replay=await get()
  assert.ok(usable(replay))
  assert.deepEqual(replay.forge.spring,{...fresh().forge.spring,book:p.book,best:p.best})
  assert.equal(replay.termStudy,7)
  assert.deepEqual(errors,[])
  console.log('PASS | lotus, two koi skills, letter, three endings, drought, best records and reset')
} finally {
  await snap('springLast')
  if(errors.length) console.error(errors)
  await browser.close()
}
