// Isolated browser contexts and synthetic saves only.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { usable, stance, duel, turn, mend } from './rules.mjs'

const browser=await ({chromium,firefox,webkit}[process.env.TIANJI_ENGINE || 'chromium']).launch()
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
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
const win=async()=>{
  const save=await get()
  let b=duel(save)
  while (b.enemy && b.round<40) {
    const id=stance(b)[2]
    await click('cast.'+id)
    await page.waitForFunction(()=>!document.querySelector('.fx'))
    b=turn(b,id,save.bond)
    if (b.round===2 && b.silk) {
      await snap(b.highLoom?'silkFinal':'silkBattle')
      await click('mend')
      b=mend(b)
      assert.match(await page.innerText('.life'),/盾25/)
      assert.equal(await page.locator('[data-do="mend"]').count(),0)
    }
  }
  assert.equal((await get()).victories,save.victories+1)
  assert.ok(usable(await get()))
}

try {
  await page.goto(new URL('./dist/TianJi-RPG.html',import.meta.url).href)

  await click('cover.9')
  await snap('silkPhone')
  await page.setViewportSize({width:1440,height:900})
  await snap('silkHome')
  await click('scrollGallery')
  assert.equal(await page.locator('.silkGallery button').count(),10)
  await snap('silkGallery')
  await click('atlas.17')
  await click('silkStudy')
  await click('silkStudy.1')
  await snap('silkStudy')
  await click('silkQuiz.2')
  await click('correct.6')
  assert.equal((await get()).silkReview,4)
  await click('reviewList')
  await click('revise.silkReview.2')
  await click('correct.2')
  await click('close')
  await click('studyPlan')
  for(const id of ['silkStudy','terms','hours']) await click('pinStudy.'+id)
  assert.ok(await page.isDisabled('[data-do="pinStudy.chart"]'))
  await click('pinStudy.terms')
  await click('pinStudy.chart')
  await snap('plan')
  await page.reload()
  const student=await get()
  assert.deepEqual(student.plan,['silkStudy','hours','chart'])
  assert.equal(student.silkStudy,4)
  assert.equal(student.silkReview,0)
  await click('cover.9')
  await click('silkStudy')
  for (const i of [0,1,3,4,5,6,7]) {
    await click('silkQuiz.'+i)
    await click('correct.'+i)
  }
  assert.match(await page.innerText('#correction'),/潮珠 ＋1/)
  assert.equal((await get()).silkStudy,255)
  await click('silkStudy.7')
  await click('silkQuiz.7')
  await click('correct.7')
  assert.doesNotMatch(await page.innerText('#correction'),/潮珠 ＋1/)
  await click('close')
  const trained=await get()
  await click('previewSilk')
  await click('borrowSilk.渡')
  await click('track')
  await click('takeShuttle')
  await heading('曬架')
  await click('close')
  await click('menu')
  await click('home')
  assert.deepEqual(await get(),trained)
  console.log('PASS | ten-volume gallery, plan limits and persistence, changing lines and isolated route')
  const journey={...student,started:true,mirror:true,fox:true,fire:true,thunder:true,wolf:true,
    ending:'村',victories:12,tide:4,finale:'燈',honours:['燈'],peak:6,starlit:true,skyEnding:'路',skies:['路'],
    clock:3,gears:7,valve:'火',best:10,cityEnd:'晨',clocks:['晨'],mist:3,tiles:7,crossing:'舟',
    marshEnd:'圖',marshBook:['圖'],recordTurns:12,wind:3,kites:15,trails:[0,0,0,0,0,15,0,0,0,0,0],
    windBest:11,windEnd:'返',flights:['返'],sand:3,mirrors:15,map:12,x:835,y:769,
    sandBest:11,sandEnd:'名',caravans:['名'],ranks:[1,0,0,0,0,0,0,1,0,0,0],companion:'stag',reserve:'fox'}

  Object.assign(journey,{map:14,rain:3,rainEnd:'還',rains:['還'],drops:7,rainBest:12,victories:14})

  Object.assign(journey,{map:16,moon:3,moonEnd:'浮',moons:['浮'],beacons:7,moonBest:13,victories:16})
  const old={...journey,schema:12,links:journey.links.slice(0,45)}
  for (const k of ['ranks','paths','trails']) old[k]=journey[k].slice(0,10)
  for (const k of ['silk','patterns','silkBest','silkEnd','silks','silkStudy','silkReview','wefts','plan']) Reflect.deleteProperty(old,k)
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,old])
  await page.reload()
  await click('start')
  assert.equal((await get()).schema,13)
  assert.deepEqual(await get('.pre13'),old)
  await click('track')
  await click('enterSilk')
  await page.waitForSelector('#notice.visible',{state:'hidden'})
  await snap('villageSilk')
  await click('track')
  await click('takeShuttle')
  await heading('水輪')
  await click('finishCloth')
  assert.match(await page.innerText('#loomState'),/差異/)
  await click('clothHint')
  await snap('pattern')
  const weave=async n=>{
    for (let i=0;i<n;i++) await click('thread.'+i)
    await click('finishCloth')
  }
  for(const [i,n] of [2,2,3].entries()) {
    await heading('補錦')
    await weave(n)
    await heading('紋')
    assert.equal((await get()).patterns,(2<<i)-1)
    if(i===0) {
      await click('ribbonsHall')
      assert.ok(await page.isDisabled('[data-do="tieWeft.7.2"]'))
      await click('tieWeft.7.1')
      assert.equal((await get()).wefts[7],1)
      await click('close')
    }
    await click('track')
  }
  await click('fight')
  await win()
  await click('ascendLoom')
  await page.waitForSelector('#notice.visible',{state:'hidden'})
  await snap('sky')
  await click('track')
  await click('fight')
  for (const [width,height] of [[320,568],[568,320],[390,844]]) {
    await page.setViewportSize({width,height})
    await snap('duel'+width)
    assert.ok(await page.locator('.spell').evaluateAll(items=>items.length===6 && items.every(el=>{
      const r=el.getBoundingClientRect()
      return r.x>=-1 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1
    })))
  }
  await win()
  const defeated=await get()
  assert.equal(defeated.silk,3)
  for(const id of ['剪','留']) {
    await seed(defeated)
    await click('start')
    await click('track')
    await heading('織機前')
    assert.equal(await page.locator('[data-do="silkEnd.織"]').count(),0)
    await click('silkEnd.'+id)
    assert.equal((await get()).silkEnd,id)
  }
  await seed(defeated)
  await click('start')
  await click('track')
  await heading('織機前')
  await click('to.loom3')
  await heading('反面繡')
  await weave(3)
  await click('track')
  await click('silkEnd.織')
  await click('spirits')
  await click('invite.panda')
  await click('spirits')
  await click('train')
  await click('ribbonsHall')
  await click('tieWeft.10.2')
  await snap('weft')
  await click('close')
  const final=await get()
  assert.ok(usable(final) && final.ranks[10]===1 && final.silkEnd==='織' && final.wefts[10]===2)
  await click('profile')
  await click('record')
  await click('branch.10')
  await click('alternate.10.剪')
  assert.deepEqual(await get(),final)
  await click('close')
  await click('profile')
  await click('studyPlan')
  await click('pinStudy.silkStudy')
  await click('close')
  await click('profile')
  await click('reset')
  await click('erase')
  const replay=await get()
  assert.ok(usable(replay))
  assert.deepEqual(replay.plan,['silkStudy'])
  assert.deepEqual(replay.silks,['織'])
  assert.equal(replay.silkBest,final.silkBest)
  assert.ok(!replay.silk && !replay.patterns && !replay.silkEnd && !replay.wefts.some(Boolean))
  assert.deepEqual(errors,[])
  console.log('PASS | v12 upgrade, four patterns, two silk battles, bonus repair, endings and wefts')
} finally {
  if(errors.length) console.error(errors)
  await browser.close()
}
