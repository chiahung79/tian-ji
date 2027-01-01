// Isolated browser contexts and synthetic saves only.
import { chromium, firefox, webkit } from '@playwright/test'
import { afterMoon, inside } from './fixture.mjs'
import assert from 'node:assert/strict'
import { usable, stance, duel, turn, fresh, koiArt, watchRiddle } from './rules.mjs'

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
const route=new URL('./dist/TianJi-RPG.html#frost',import.meta.url).href
const settle=()=>page.waitForSelector('#notice.visible',{state:'hidden'})
const fight=async name=>{
  await heading(name)
  const s=await get()
  let b=duel(s)
  await click('fight')
  if(b.lake && !b.whiteout){
    for(const [width,height] of [[1440,900],[320,568],[568,320],[390,844]]) {
      await page.setViewportSize({width,height})
      await snap('ice'+width)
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
      const mode=!b.lake?'guard':'strike'
      await click('koiArt.'+mode)
      b=koiArt(b,mode)
    }
    const id=stance(b)[2]
    await click('cast.'+id)
    await page.waitForFunction(()=>!document.querySelector('.fx'))
    b=turn(b,id,s.bond)
  }
  assert.equal(b.enemy,0)
  await heading(b.whiteout?'踏破白夜':b.lake?'鈴聲停了':'鐘門開了')
  const win=await get()
  assert.ok(usable(win))
  assert.equal(win.victories,s.victories+1)
  if(b.lake) assert.equal(win.forge.frost.best[Number(b.whiteout)],b.round)
}
try {
  await page.setViewportSize({width:1440,height:900})
  await page.goto(route)

  await snap('frost')
  await page.setViewportSize({width:390,height:844})
  await snap('phone')
  await click('watchLesson')
  await click('watchLesson.0')
  await snap('clock')
  await click('watchQuiz.0')
  await click('watchPick.0')
  assert.equal((await get()).watchReview,1)
  await click('close')
  await click('watchLesson')
  await click('studyPlan')
  await click('pinStudy.watchLesson')
  await click('reviewList')
  await click('revise.watchReview.0')
  await click('correct.2')
  await click('watchLesson.0')
  await click('watchQuiz.1')
  for(let i=1;i<12;i++){
    const {answer,options}=watchRiddle(i)
    await click('watchPick.'+options.indexOf(answer))
    if(i<11) await click('watchQuiz.'+(i+1))
  }
  await click('close')
  const student=await get()
  assert.equal(student.watchStudy,4095)
  assert.equal(student.watchReview,0)
  assert.deepEqual(student.plan,['watchLesson'])
  for(const [origin,phrase] of [['歸','水車'],['留','大貓'],['信','信紙']]){
    await click('frostGate')
    await click('frostDemo.'+origin)
    await click('track')
    await heading('值夜人')
    assert.ok((await page.innerText('dialog')).includes(phrase))
    await click('takeStamp')
    await click('track')
    await heading('覆雪車')
    await click('watchPick.2')
    await click('snowCamp')
    await click('trainSnow.0')
    await click('close')
    await click('menu')
    await click('home')
    assert.deepEqual(await get(),student)
  }
  console.log('PASS | watch lessons, corrections, learning plan and all three isolated demo routes')

  const old={...afterMoon(fresh()),map:23,schema:16,patterns:15,silk:3,silkEnd:'織',silks:['織'],silkBest:14,
    victories:24,companion:'panda',bond:'金桂'}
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
  delete old.watchStudy
  delete old.watchReview
  delete old.forge.frost
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await click('frostGate')
  await click('goPost')
  assert.deepEqual(await get('.pre17'),old)
  assert.ok(usable(await get()))
  await page.setViewportSize({width:1440,height:900})
  await settle()
  await snap('post')
  await click('track')
  await heading('阿苓')
  await click('takeStamp')
  await click('close')
  for(const [i,j] of [0,7,11].entries()){
    await click('map')
    await click('to.rescue'+i)
    await heading('求援')
    if(i===1){
      await click('watchLesson.7.1')
      await click('watchLesson.8.1')
      await click('resumeRescue.1')
      await heading('馬棚')
    }
    const {answer,options}=watchRiddle(j)
    await click('watchPick.'+options.indexOf(answer))
    await heading('獲救')
    await click('snowCamp')
    await click('trainSnow.'+i)
    if(i===2) await snap('camp')
    await click('armory')
    await click('armory.'+i)
    await click('equip.'+i+'.'+[5,5,6][i])
    if(i===2) await snap('gear')
    await click('close')
  }
  const saved=await get()
  assert.deepEqual(saved.forge.gear,[5,5,6])
  assert.deepEqual(saved.forge.sets[1],old.forge.sets[1])
  assert.deepEqual(saved.forge.frost.mentors,[10,10,10])
  assert.deepEqual(saved.forge.spring,old.forge.spring)
  await click('track')
  await fight('風雪狼')
  await click('goLake')
  await settle()
  await snap('lake')
  await seed(await get())
  await click('journey')
  await click('guide')
  console.log('PASS | v16 backup, rescue, training, old build preserved, new gear, gate battle and reload')
  await fight('銜鈴')
  await click('track')
  await heading('交印亭')
  assert.equal(await page.locator('[data-do="frostEnd.家"]').count(),0)
  await click('to.pine')
  await heading('手套')
  await click('track')
  for(const ending of ['途','驛','家']){
    await heading('交印亭')
    await click('frostEnd.'+ending)
    if(ending!=='家'){
      await click('close')
      await click('track')
    }
  }
  await click('frostBook')
  await click('goLake')
  await click('map')
  await click('to.leopard')
  await fight('銜鈴')
  await click('close')
  await click('profile')
  await click('record')
  await click('frostBook')
  await snap('records')
  const p=(await get()).forge.frost
  assert.deepEqual(p.book,['途','驛','家'])
  assert.equal(p.tracks[10],3)
  await click('frostRead.家')
  await heading('兩副手套')
  await click('glazeGate')
  await click('goPottery')
  await click('track')
  await heading('無聲的陶師')
  assert.match(await page.innerText('dialog'),/銜鈴/)
  await click('takeClay')
  const next=await get()
  assert.ok(usable(next))
  assert.equal(next.forge.glaze.origin,'家')
  assert.deepEqual(next.forge.frost,p)
  await click('close')
  await click('profile')
  await click('reset')
  await click('erase')
  const replay=await get()
  assert.ok(usable(replay))
  assert.deepEqual(replay.forge.frost,{...fresh().forge.frost,book:p.book,best:p.best})
  assert.equal(replay.watchStudy,2177)
  assert.deepEqual(errors,[])
  console.log('PASS | mirrored lake, hidden clue, three endings, whiteout, tracks, best turns and restart')
} finally {
  await snap('last')
  if(errors.length) console.error(errors)
  await browser.close()
}
