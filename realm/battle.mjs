// Isolated browser contexts, the save-free sparring match and one synthetic save. Checks how figures move, never what a fight scores.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { fresh, usable } from './rules.mjs'
import { afterMoon, inside } from './fixture.mjs'

const engine=process.env.TIANJI_ENGINE || 'chromium'
const browser=await ({chromium,firefox,webkit}[engine]).launch(engine==='chromium'?{args:['--enable-unsafe-swiftshader']}:{})
const errors=[]
const open=async(reducedMotion='no-preference',webgl=true,save=null)=>{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion})
  const page=await context.newPage()
  await inside(page)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{ if (/^https?:/.test(r.url())) errors.push(r.url()) })
  page.setDefaultTimeout(30000)
  if (save) assert.ok(usable(save))
  await page.addInitScript(([webgl,save])=>{
    if (save) localStorage.setItem('tianji.zhaoye.1',JSON.stringify(save))
    const get=HTMLCanvasElement.prototype.getContext
    window.contexts=new Set
    window.draws=0
    window.frames=0
    const next=window.requestAnimationFrame
    window.requestAnimationFrame=fn=>{ window.frames++; return next(fn) }
    HTMLCanvasElement.prototype.getContext=function(type,...rest) {
      if (!type.startsWith('webgl')) return get.call(this,type,...rest)
      if (!webgl) return null
      const g=get.call(this,type,...rest)
      if (g && !window.contexts.has(g)) {
        window.contexts.add(g)
        const draw=g.drawArrays
        g.drawArrays=function(...a) { window.draws++; return draw.apply(this,a) }
      }
      return g
    }
  },[webgl,save])
  await page.goto(new URL('./dist/TianJi-RPG.html'+(save?'':'#spar'),import.meta.url).href)
  const tap=async(...ids)=>{
    for (const id of ids) {
      const root=await page.locator('dialog[open]').count()?'dialog ':''
      await page.locator(root+'[data-do="'+id+'"]:visible').first().tap()
    }
  }
  const alive=n=>page.waitForFunction(n=>document.querySelectorAll('.combatScene .actor.live canvas').length===n,n)
  const round=()=>page.locator('.life>span').innerText().then(t=>Number(t.match(/\d+/)[0]))
  // Plays one move inside the page. Distances and length come from the animations themselves, not from watching frames,
  // so a slow machine gives the same answer as a fast one.
  const play=(want,skipAt)=>page.evaluate(async([want,skipAt])=>{
    const scene=()=>document.querySelector('.combatScene'), left=q=>scene().querySelector(q).getBoundingClientRect().left
    const pause=ms=>new Promise(done=>setTimeout(done,ms))
    const reach=(q,way)=>Math.max(0,...scene().querySelector(q).getAnimations().flatMap(a=>a.effect.getKeyframes()).map(k=>way*parseFloat(k.translate) || 0))
    const spells=[...document.querySelectorAll('.spellbar [data-do^="cast."]:not(:disabled)')].filter(b=>!/\.(8|9)$/.test(b.dataset.do))
    const hero=left('.fighter'), foe=left('.monster'), start=performance.now()
    ;(typeof want==='string'?document.querySelector(`#fightHud [data-do="${want}"]`):spells[want % spells.length]).click()
    const frames=q=>scene().querySelector(q).getAnimations().flatMap(a=>a.effect.getKeyframes())
    const seen={counter:scene().classList.contains('counter'),hero:reach('.fighter',1),foe:reach('.monster',-1),ally:reach('.ally',1),
      bow:-parseFloat(frames('.monster').at(-1)?.rotate) || 0, // Degrees the head is lowered at the end.
      length:Math.max(0,...scene().querySelector('.monster').getAnimations().map(a=>a.effect.getTiming().duration).filter(Number.isFinite))}
    if (skipAt) {
      await pause(skipAt)
      document.querySelector('.spellbar button:not(:disabled)').click()
      await pause(0)
      seen.skipped=!scene().classList.contains('fx')
    }
    while (scene()?.classList.contains('fx')) {
      await pause(20)
      if (performance.now()-start>20000) throw Error('the fight never handed control back')
    }
    seen.took=performance.now()-start
    if (document.querySelector('#duel').hidden) return seen
    await new Promise(requestAnimationFrame)
    return {...seen,home:Math.abs(left('.fighter')-hero)+Math.abs(left('.monster')-foe),
      hidden:getComputedStyle(document.querySelector('#damage')).opacity}
  },[want,skipAt])
  return {page,tap,alive,round,play,close:()=>context.close()}
}
const moving=async()=>{
  const g=await open()
  await g.tap('sparPair.0')
  await g.alive(3)
  const box=await g.page.locator('.combatScene .monster').boundingBox(), clip={...box,x:Math.max(0,box.x)}
  clip.width=Math.min(clip.width,390-clip.x)
  const first=await g.page.screenshot({clip})
  await g.page.waitForTimeout(700)
  assert.ok(!first.equals(await g.page.screenshot({clip})),'the opponent stands frozen between turns')

  let traded, solo
  for (let i=0;i<7 && !(traded && solo);i++) {
    const before=await g.round(), t=await g.play(i)
    // A wrong direction offers a lesson before the controls are updated.
    if (await g.page.locator('dialog[open]').count()) await g.tap('close')
    if (!await g.page.locator('#duel:visible').count()) break
    assert.equal(await g.round(),before+1)
    assert.ok(t.hero>20,'the hero never leaves his spot')
    assert.ok(t.home<2,'someone did not return to their place')
    assert.equal(t.hidden,'0')
    if (t.counter) {
      assert.ok(t.foe>20,'the opponent deals damage without moving')
      traded=t
    } else {
      assert.ok(t.foe<6,'the opponent attacks although its move was broken')
      solo=t
    }
  }
  assert.ok(traded,'no exchange of blows was seen')
  // Players repeat this hundreds of times: the longest exchange has to stay short.
  assert.ok(traded.length<1500,'an exchange lasts '+traded.length+' ms')
  await g.close()
  console.log('PASS | both sides move, return to their place and trade blows in '+traded.length+' ms')
}
const skipping=async()=>{
  const g=await open()
  await g.tap('sparPair.0')
  await g.alive(3)
  const before=await g.round(), t=await g.play(0,220)
  assert.ok(t.skipped,'a tap did not end the animation')
  assert.ok(t.home<2,'a skipped fighter stayed out of place')
  await g.page.waitForTimeout(500)
  assert.equal(await g.round(),before+1,'the tap that skips also spent a turn')
  // Switching spirits redraws the ally in the middle of a fight.
  assert.equal(await g.page.evaluate(()=>{
    document.querySelector('[data-do="relay"]').click()
    return document.querySelectorAll('.combatScene .actor:not(.live)>canvas').length
  }),0,'the old spirit is drawn over the new one')
  await g.alive(3)
  // Someone who turns on reduced motion halfway gets the still pictures, and only those.
  await g.page.emulateMedia({reducedMotion:'reduce'})
  await g.page.waitForFunction(()=>!document.querySelector('.combatScene .live'))
  assert.equal(await g.page.locator('.combatScene .actor canvas').count(),0,'the still picture and the moving one are shown together')
  await g.close()
  console.log('PASS | one tap skips to the result without spending another turn')
}
// The companions change places in front of the player, who does not have to wait for it.
const swapping=async()=>{
  const g=await open()
  await g.tap('sparPair.0')
  await g.alive(3)
  const seen=await g.page.evaluate(async()=>{
    const q=s=>document.querySelector('.combatScene '+s), pause=()=>new Promise(requestAnimationFrame), start=performance.now()
    const before=q('.ally').className, place=q('.ally').offsetLeft
    document.querySelector('[data-do="relay"]').click()
    const seen={changed:q('.ally').className!==before,left:q('.leaving')?.getAnimations().length ?? 0,from:0,emblem:false}
    while (performance.now()-start<15000 && !(seen.from && seen.emblem && !q('.leaving') && !q('.ally').getAnimations().length)) {
      await pause()
      seen.from ||= Math.hypot(...(q('.ally').getAnimations().find(a=>a.effect.getKeyframes()[0].translate)?.effect.getKeyframes()[0].translate ?? '0').split(' ').map(parseFloat))
      // The bond shows on the hero, in the layer that holds the effects.
      const sky=q('.sparks'), hero=q('.fighter'), r=sky?.width/sky?.offsetWidth
      if (seen.from && sky && !seen.emblem) seen.emblem=sky.getContext('2d')
        .getImageData((hero.offsetLeft+hero.offsetWidth*.1)*r,(hero.offsetTop-sky.offsetTop)*r,hero.offsetWidth*.8*r,hero.offsetHeight*.8*r).data.filter((v,i)=>i%4===3 && v>60).length>150
    }
    return {...seen,over:!q('.leaving') && getComputedStyle(q('.ally')).opacity==='1' && q('.ally').offsetLeft===place}
  })
  assert.ok(seen.changed)
  assert.ok(seen.left,'the old companion vanishes without leaving')
  assert.ok(seen.from>40,'the new companion is suddenly there')
  assert.ok(seen.emblem,'the bond of the two is only a line of text')
  assert.ok(seen.over,'something of the change stays behind')
  await g.tap('endSpar')
  await g.tap('sparPair.3')
  await g.alive(3)
  const before=await g.round()
  await g.page.evaluate(()=>document.querySelector('[data-do="relay"]').click())
  await g.play(0)
  if (await g.page.locator('dialog[open]').count()) await g.tap('close')
  assert.equal(await g.round(),before+1,'the change makes the player wait')
  assert.equal(await g.page.locator('.leaving').count(),0)
  assert.equal(await g.page.locator('.combatScene .ally').evaluate(el=>getComputedStyle(el).opacity),'1')
  await g.close()
  console.log('PASS | one companion leaves, the other leaps in with their bond, and the next move need not wait')
}
// On the map only the hero and the companion come alive.
const walking=async()=>{
  const save={...afterMoon(fresh()),map:1,x:838,y:457}, g=await open('no-preference',true,save)
  await g.tap('start')
  const figures=n=>g.page.waitForFunction(n=>[...document.querySelectorAll('#world canvas')].filter(c=>c.closest('#hero,#pet')).length===n,n)
  await figures(2)
  assert.ok(await g.page.locator('#hero i,#pet i').evaluateAll(list=>list.every(el=>getComputedStyle(el).backgroundImage==='none')),'the still picture shows through')
  const draws=()=>g.page.evaluate(()=>window.draws), standing=await draws()
  await g.page.waitForTimeout(500)
  assert.ok(await draws()>standing,'hair and tail hang still while they wait')
  const walk=await g.page.evaluate(async()=>{
    const at=q=>document.querySelector(q).style.transform.match(/-?[\d.]+/g).map(Number)
    const gap=()=>Math.hypot(at('#hero')[0]-at('#pet')[0],at('#hero')[1]-at('#pet')[1])
    const press=type=>window.dispatchEvent(new KeyboardEvent(type,{key:'a',bubbles:true})), steps=new Set, from=at('#hero')[0]
    // The offline edition holds its pictures in the styles, so a slow phone needs a tenth of a second for each touch of the backdrop.
    let touched=0
    const watch=new MutationObserver(list=>{ touched+=list.length })
    watch.observe(document.querySelector('#world'),{attributes:true})
    press('keydown')
    for (let i=0;i<400 && from-at('#hero')[0]<330;i++) {
      await new Promise(requestAnimationFrame)
      steps.add(document.querySelector('#pet canvas').style.transform)
    }
    press('keyup')
    const far=gap(), way=from-at('#hero')[0]
    let frames=0
    while (gap()>86 && frames<600) { await new Promise(requestAnimationFrame); frames++ }
    watch.disconnect()
    return {way,far,frames,touched,steps:steps.size,rest:gap()}
  })
  assert.ok(walk.way>200,'the hero is stuck')
  assert.equal(walk.touched,0,'the backdrop is restyled in every step')
  assert.ok(walk.steps>5,'the companion slides over the ground')
  assert.ok(walk.far>100 && walk.far<200,'the companion hangs on a stick of '+walk.far)
  assert.ok(walk.frames>3 && walk.rest<=86,'the companion stops dead or never arrives')
  await g.tap('menu')
  const covered=await draws()
  await g.page.waitForTimeout(400)
  assert.equal(await draws(),covered,'figures are drawn behind a dialog')
  await g.tap('close')
  await g.page.locator('.poi[data-do="to.beast"]').dispatchEvent('click')
  await g.alive(3)
  await figures(0)
  assert.ok(await g.page.evaluate(()=>window.contexts.size)<=3,'the map needs its own graphics memory')
  await g.tap('retreat')
  await figures(2)
  await g.page.emulateMedia({reducedMotion:'reduce'})
  await figures(0)
  assert.ok(await g.page.locator('#hero i,#pet i').evaluateAll(list=>list.every(el=>getComputedStyle(el).backgroundImage!=='none')),'nobody is left on the map')
  const poses=await g.page.evaluate(async()=>{
    const press=type=>window.dispatchEvent(new KeyboardEvent(type,{key:'d',bubbles:true})), seen=new Set
    press('keydown')
    for (let i=0;i<200 && seen.size<2;i++) {
      await new Promise(requestAnimationFrame)
      seen.add(document.querySelector('#hero i').className.match(/running a\d/)?.[0])
      seen.delete(undefined)
    }
    press('keyup')
    return seen.size
  })
  assert.equal(poses,2,'the still hero slides on one leg')
  await g.close()
  console.log('PASS | hero and companion move on the map, rest behind dialogs and share their canvases with the fight')
}
// The two of them strike together, and a beaten opponent lowers its head before the story goes on.
const ending=async()=>{
  const g=await open('reduce',true,{...afterMoon(fresh()),map:1,x:838,y:457})
  await g.tap('start')
  await g.page.emulateMedia({reducedMotion:'no-preference'})
  await g.page.locator('.poi[data-do="to.beast"]').dispatchEvent('click')
  await g.alive(3)
  let joint, last
  for (let i=0;i<14 && await g.page.locator('#duel:visible').count();i++) {
    const hint=await g.page.locator('.intent em').innerText()
    const both=!joint && await g.page.locator('#fightHud [data-do="cast.8"]:not(:disabled)').count()
    last=await g.play(both?'cast.8':'cast.'+(hint.includes('火')?5:hint.includes('水')?2:1),220)
    if (both) joint=last
    else if (await g.page.locator('#duel:visible').count()) assert.equal(last.bow,0,'an opponent that is still fighting gives up')
    if (await g.page.locator('dialog[open]').count()) break
  }
  assert.ok(joint,'the joint attack was never ready')
  assert.ok(joint.hero>20 && joint.ally>20,'the joint attack leaves one of them standing')
  assert.ok(last.bow>5,'the beaten opponent vanishes without a reaction')
  await g.close()
  console.log('PASS | hero and spirit strike together, a beaten opponent lowers its head')
}
const lasting=async()=>{
  // Loops per displayed frame, so a slow machine gives the same answer as a fast one.
  const g=await open(), loops=()=>g.page.evaluate(async()=>{
    const from=window.frames
    for (let i=0;i<12;i++) await new Promise(requestAnimationFrame)
    return Math.round((window.frames-from)/12)
  })
  const calm=await loops()
  for (let i=0;i<4;i++) {
    await g.tap('sparPair.'+i)
    await g.alive(3)
    await g.tap('endSpar')
  }
  assert.ok(await g.page.evaluate(()=>window.contexts.size)<=3,'every fight leaves graphics memory behind')
  assert.equal(await loops(),calm,'the animation loop of an earlier fight is still running')
  const draws=await g.page.evaluate(()=>window.draws)
  assert.ok(draws>0)
  await g.page.waitForTimeout(400)
  assert.equal(await g.page.evaluate(()=>window.draws),draws,'figures are still drawn after the fight ended')

  // Phones take the graphics context away from pages in the background.
  await g.tap('sparPair.0')
  await g.alive(3)
  await g.page.evaluate(()=>{ for (const c of window.contexts) c.getExtension('WEBGL_lose_context').loseContext() })
  await g.page.waitForFunction(()=>!document.querySelector('.combatScene .live'))
  const before=await g.round()
  await g.play(0)
  assert.equal(await g.round(),before+1)
  await g.close()
  console.log('PASS | fights reuse three contexts, stop drawing when they end and survive a lost context')
}
const still=async()=>{
  for (const [motion,webgl,limit] of [['reduce',true,700],['no-preference',false,2500]]) {
    const g=await open(motion,webgl)
    await g.tap('sparPair.0')
    await g.page.waitForTimeout(500)
    assert.equal(await g.page.locator('.combatScene canvas').count(),0)
    assert.ok(await g.page.locator('.combatScene .actor').evaluateAll(list=>list.every(el=>getComputedStyle(el).backgroundImage!=='none')))
    const before=await g.round(), t=await g.play(0)
    assert.equal(await g.round(),before+1)
    assert.ok(t.took<limit)
    if (motion==='reduce') assert.ok(t.hero<1 && t.foe<1,'reduced motion still moves the fighters')
    await g.close()
  }
  console.log('PASS | reduced motion and browsers without WebGL keep the still pictures')
}
try {
  // One page at a time: drawing without a graphics card is slow enough on its own.
  for (const part of [moving,skipping,swapping,walking,ending,lasting,still]) await part()
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
