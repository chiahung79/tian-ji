// Isolated browser contexts and synthetic saves only. Listens to what reaches the speakers.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { fresh, usable } from './rules.mjs'
import { afterMoon } from './fixture.mjs'

const browser=await ({chromium,firefox,webkit}[process.env.TIANJI_ENGINE || 'chromium']).launch()
const errors=[], key='tianji.zhaoye.1'
const open=async(save,choice)=>{
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{ if (/^https?:/.test(r.url())) errors.push(r.url()) })
  page.setDefaultTimeout(12000)
  if (save) assert.ok(usable(save))
  await page.addInitScript(([k,save,choice])=>{
    if (!sessionStorage.seeded) {
      if (save) localStorage.setItem(k,JSON.stringify(save))
      if (choice) localStorage.setItem(k+'.ambience',choice)
      sessionStorage.seeded='1'
    }
    const connect=AudioNode.prototype.connect
    window.outputs=0
    AudioNode.prototype.connect=function(to,...rest) {
      if (to===this.context.destination) {
        if (!window.ear) { window.ear=this.context.createAnalyser(); window.ear.fftSize=32768 }
        window.outputs++
        connect.call(this,window.ear)
      }
      return connect.call(this,to,...rest)
    }
  },[key,save,choice])
  await page.goto(new URL('./dist/TianJi-RPG.html',import.meta.url).href)
  const tap=async(...ids)=>{
    for (const id of ids) {
      const root=await page.locator('dialog[open]').count()?'dialog ':''
      await page.locator(root+'[data-do="'+id+'"]:visible').first().tap()
    }
  }
  const tune=()=>page.locator('#score').getAttribute('data-tune').then(t=>t ?? '')
  const playing=id=>page.waitForFunction(id=>(document.querySelector('#score').dataset.tune ?? '')===id,id)
  // Peak of the last .7 seconds at the speakers, highest of several looks.
  const loud=(looks=5)=>page.evaluate(async looks=>{
    let peak=0
    for (let i=0;i<looks;i++) {
      await new Promise(done=>setTimeout(done,350))
      if (!window.ear) continue
      const wave=new Float32Array(window.ear.fftSize)
      window.ear.getFloatTimeDomainData(wave)
      for (const v of wave) peak=Math.max(peak,Math.abs(v))
    }
    return peak
  },looks)
  return {page,tap,tune,playing,loud,outputs:()=>page.evaluate(()=>window.outputs),
    choice:()=>page.evaluate(k=>localStorage.getItem(k+'.ambience'),key),
    close:()=>context.close()}
}
const newcomer=async()=>{
  const g=await open()
  assert.equal(await g.outputs(),0,'sound before the player touched the page')
  assert.equal(await g.tune(),'')
  await g.tap('about')
  await g.playing('home')
  await g.page.waitForTimeout(500)
  assert.ok(await g.loud()>.01,'home is silent')
  await g.tap('close','start')
  await g.playing('village')
  await g.tap('home')
  await g.playing('home')
  // The header has one speaker button, so it has to silence everything on this page.
  await g.tap('sound')
  await g.playing('')
  assert.equal(await g.choice(),'off')
  await g.page.waitForTimeout(3200)
  assert.ok(await g.loud(2)<.001,'the speaker button left something playing')
  await g.tap('sound')
  await g.playing('home')
  assert.equal(await g.choice(),'on')
  await g.close()
  console.log('PASS | first tap starts the home tune, the village follows, one button silences the home page')
}
const earlier=async()=>{
  const muted=await open({...fresh(),sound:false})
  await muted.tap('about','close','start')
  await muted.page.waitForTimeout(300)
  assert.equal(await muted.tune(),'','a muted save started playing music')
  assert.equal(await muted.outputs(),0)
  await muted.close()
  const refused=await open(fresh(),'off')
  await refused.tap('start')
  await refused.page.waitForTimeout(300)
  assert.equal(await refused.tune(),'','an earlier choice to turn music off was ignored')
  await refused.close()
  const effects=await open(fresh())
  await effects.tap('start')
  await effects.playing('village')
  await effects.tap('menu','sound')
  await effects.page.reload()
  await effects.tap('start')
  await effects.playing('village')
  await effects.close()
  console.log('PASS | a muted save and an earlier "off" stay quiet, and turning off effects keeps the music')
}
const journey=async()=>{
  // Effects are off here, so every new output is a tune starting.
  const g=await open({...afterMoon(fresh()),map:14,x:835,y:780,sound:false},'on')
  await g.tap('start')
  await g.playing('valley')
  assert.ok(await g.loud()>.01,'music needs effects to be on')
  const before=await g.outputs()
  await g.tap('map','to.exit')
  await g.page.waitForFunction(()=>document.querySelector('#place').textContent==='聽雨坪')
  assert.equal(await g.tune(),'valley')
  assert.equal(await g.outputs(),before,'the tune restarted between two places that share it')
  await g.tap('map','to.exit')
  await g.playing('lantern')
  await g.page.waitForFunction(()=>document.querySelector('#score').currentTime>0)
  await g.tap('menu','ambience')
  await g.playing('')
  assert.ok(await g.page.locator('#score').evaluate(el=>el.paused))
  assert.equal(await g.choice(),'off')
  await g.tap('ambience','close')
  await g.playing('lantern')
  await g.page.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  assert.equal(await g.tune(),'','music kept playing in a hidden tab')
  await g.page.evaluate(()=>{
    delete document.hidden
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await g.playing('lantern')
  await g.close()
  console.log('PASS | shared tune carries on, recorded track, menu switch, hidden tab')
}
const battle=async()=>{
  const g=await open({...afterMoon(fresh()),map:13,x:835,y:780,rain:1,rainEnd:'',rains:[],rainBest:0,victories:13,
    moon:0,moonEnd:'',moons:[],beacons:0,moonBest:0,sound:false},'on')
  await g.tap('start')
  await g.playing('valley')
  await g.tap('track','fight')
  await g.playing('battle')
  assert.ok(await g.loud()>.01,'battle is silent')
  await g.tap('retreat')
  await g.playing('valley')
  await g.tap('home')
  await g.playing('home')
  await g.close()
  console.log('PASS | battle tune starts with the fight and hands back to the place it came from')
}
try {
  await Promise.all([newcomer(),earlier(),journey(),battle()])
  assert.deepEqual(errors,[])
} finally { await browser.close() }
