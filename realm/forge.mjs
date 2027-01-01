// Isolated browser contexts and synthetic saves only.
import { chromium, firefox, webkit } from '@playwright/test'
import { afterMoon, inside } from './fixture.mjs'
import assert from 'node:assert/strict'
import { usable, stance, duel, turn, fresh } from './rules.mjs'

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
const route=new URL('./dist/TianJi-RPG.html#forge',import.meta.url).href
const settle=()=>page.waitForSelector('#notice.visible',{state:'hidden'})
try {
  await page.setViewportSize({width:1440,height:900})
  await page.goto(route)
  await snap('swordGate')
  await page.setViewportSize({width:390,height:844})
  await snap('forgePhone')
  await click('forgeStudy')
  await snap('reverse')
  for(let i=0;i<10;i++) {
    await click('forgeTest.'+i)
    if(!i) {
      await click('steelAnswer.3')
      assert.ok((await get()).phaseReview & 1)
    }
    await click('steelAnswer.'+i%5)
    await heading('解開了')
    await click('forgeStudy')
  }
  await click('studyPlan')
  await click('pinStudy.forgeStudy')
  await click('close')
  const student=await get()
  assert.ok(!student.phaseReview && student.forge.study===1023)
  assert.deepEqual(student.plan,['forgeStudy'])
  await click('forgeGate')
  await click('forgeDemo.海')
  await click('track')
  await heading('雪上來客')
  await click('takeSteel')
  await click('armory.3')
  await click('style.3')
  await click('close')
  await click('menu')
  await click('home')
  assert.deepEqual(await get(),student)
  console.log('PASS | reverse cycle course, corrections, plan and trial isolation')

  const old={...afterMoon(fresh()),map:19,patterns:15,silk:3,silkEnd:'織',silks:['織'],silkBest:14,
    victories:19,schema:14,companion:'panda',bond:'金桂'}
  old.ranks[10]=3
  Object.assign(old.lamps,{won:true,best:14,found:7,choices:[1,1,2],end:'同',book:['同']})
  old.lamps.marks[0]=7
  for(const k of ['orbit','harvest','flight','tower','bridge','bellStudy','bellReview']) Reflect.deleteProperty(old,k)
  Reflect.deleteProperty(old,'reflectionStudy')
  Reflect.deleteProperty(old,'reflectionReview')
  Reflect.deleteProperty(old,'watchStudy')
  Reflect.deleteProperty(old,'watchReview')
  Reflect.deleteProperty(old,'termStudy')
  Reflect.deleteProperty(old,'termReview')
  Reflect.deleteProperty(old,'forge')
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await click('forgeGate')
  await click('enterPass')
  assert.deepEqual(await get('.pre15'),old)
  assert.ok(usable(await get()))
  await page.setViewportSize({width:1440,height:900})
  await settle()
  await snap('pass')
  await click('track')
  await heading('雪上來客')
  await click('takeSteel')
  assert.ok(await page.isDisabled('[data-do="equip.0.2"]'))
  await click('close')
  for(const [i,n] of [4,2,3].entries()){
    await click('map')
    await click('to.relic'+i)
    await heading('刻痕')
    await click('steelAnswer.'+n)
    await heading('出土')
    await click('armory.'+i)
    const before=await get()
    await click('compareGear.'+i)
    await heading('試裝')
    assert.deepEqual(await get(),before)
    assert.equal(await page.locator('.gearTest[aria-pressed=true]').count(),1)
    if(i===0) {
      const hit=n=>page.locator('[data-do="equip.0.'+n+'"] span').nth(1).innerText()
      assert.equal(Number(await hit(2))-Number(await hit(0)),18)
      await snap('compare')
    }
    await click('equip.'+i+'.2')
    if(i<2) await click('close')
  }
  await page.setViewportSize({width:390,height:844})
  await snap('armory')
  await click('ascendPet.10')
  await click('shape.10.1')
  await snap('evolution')
  await click('armory')
  await click('buildBook')
  await click('saveBuild.0')
  await click('armory')
  await click('equip.0.0')
  await click('armory.3')
  await click('style.2')
  await click('buildBook')
  await click('saveBuild.0')
  await click('buildBook')
  await click('loadBuild.0')
  const {forge}=await get()
  assert.deepEqual(forge.gear,[2,2,2])
  assert.equal(forge.style,1)
  assert.equal(forge.forms[10],1)
  await click('close')
  await click('track')
  await heading('地火門')
  await click('enterKiln')
  await page.setViewportSize({width:1440,height:900})
  await settle()
  await snap('kiln')
  console.log('PASS | v14 recovery copy, three relics, evolution and build slots')

  for(const hard of [false,true]) {
    for(let floor=0;floor<3;floor++) {
      await click('track')
      await heading(['銅傀','炎麟','吞鋒'][floor])
      await click('fight')
      const s=await get()
      assert.ok(usable(s) && s.forge.floor===floor && s.forge.hard===hard)
      let b=duel(s)
      if(floor===2 && hard) {
        for(const [width,height] of [[1440,900],[320,568],[568,320],[390,844]]) {
          await page.setViewportSize({width,height})
          await snap('beast'+width)
          const life=await page.locator('.life').boundingBox()
          const intent=await page.locator('.intent').boundingBox()
          assert.ok(life.y+life.height<=intent.y,'health must be visible at '+width)
          assert.ok(await page.locator('.spell').evaluateAll(items=>items.length===6 && items.every(el=>{
            const r=el.getBoundingClientRect()
            return r.x>=-1 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1
          })))
        }
      }
      while(b.enemy && b.hp) {
        const id=stance(b)[2]
        await click('cast.'+id)
        await page.waitForFunction(()=>!document.querySelector('.fx'))
        b=turn(b,id,s.bond)
      }
      await heading('火未熄')
      const won=await get()
      assert.ok(usable(won) && won.forge.floor===floor+1 && won.forge.turns===s.forge.turns+b.round)
      if(!hard && !floor) {
        await page.reload()
        await click('forgeRecord')
        await click('enterKiln')
      }
    }
    await click('track')
    if(!hard) {
      await heading('九尺')
      const before=await get()
      for(const end of ['斷','守','渡']) {
        if(end!=='斷') {
          await seed(before)
          await click('journey')
          await click('guide')
          await heading('九尺')
        }
        await click('forgeEnd.'+end)
        assert.deepEqual((await get()).forge.book,[end])
      }
      await click('forgeRecord')
      await click('recast')
      await click('forgeEnd.斷')
      assert.deepEqual((await get()).forge.book,['渡','斷'])
      await click('forgeRecord')
      await click('runKiln.1')
      await click('beginRun.1')
    }
  }
  await heading('劍爐戰錄')
  await snap('score')
  await click('armory')
  await click('armory.2')
  await click('equip.2.4')
  const win=await get()
  assert.ok(usable(win) && win.forge.master && win.forge.gear[2]===4)
  await click('close')
  await click('profile')
  await click('buildBook')
  await click('forgeRecord')
  await click('readForge.渡')
  await heading('風雪裡的橋')
  await click('close')
  await click('profile')
  await click('reset')
  await click('erase')
  const replay=await get()
  assert.ok(usable(replay))
  assert.deepEqual(replay.forge,{...fresh().forge,book:['渡','斷'],best:win.forge.best,study:win.forge.study})
  await page.goto(route.split('#')[0])
  await page.reload()
  for(const [width,height] of [[320,568],[568,320]]) {
    await page.setViewportSize({width,height})
    await click('sideShelf')
    await click('forgeCover')
    await click('forgeGate')
    await heading('寒鐵關')
    await click('close')
    await click('cover.0')
  }
  assert.deepEqual(errors,[])
  console.log('PASS | six floors, three endings, restart, hard reward and member records')
} finally {
  await snap('forgeLast')
  if(errors.length) console.error(errors)
  await browser.close()
}
