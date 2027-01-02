// Isolated browser contexts and synthetic saves only. Listens to what reaches the speakers.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { fresh, usable } from './rules.mjs'
import { afterMoon } from './fixture.mjs'
import { effects } from './score.mjs'
import { readFileSync } from 'node:fs'

const engine=process.env.TIANJI_ENGINE || 'chromium'
// The strict rule visitors meet, whatever this browser build allows by itself.
const launch=policy=>({chromium,firefox,webkit}[engine]).launch(engine==='chromium'?{args:['--autoplay-policy='+policy]}:{})
const browser=await launch('document-user-activation-required')
const errors=[], key='tianji.zhaoye.1'
const open=async(save,choice,{from=browser,size=[390,844]}={})=>{
  const context=await from.newContext({viewport:{width:size[0],height:size[1]},hasTouch:true,reducedMotion:'reduce'})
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
const arrival=async()=>{
  // A page has to stay silent until it is tapped. The speaker shows that, and a line of words tells what to do.
  const hint=g=>g.page.locator('#tapHint'), speaker=g=>g.page.locator('.member [data-do="sound"]').getAttribute('aria-pressed')
  const quiet=async(g,why)=>{ await g.page.waitForTimeout(400); assert.equal(await g.tune(),'',why) }
  const waiting=async g=>{
    await hint(g).waitFor()
    await quiet(g,'music before the first tap')
    assert.equal(await speaker(g),'false','the speaker promises music nobody hears')
  }
  const sounding=async g=>{
    await g.playing('home')
    await hint(g).waitFor({state:'hidden'})
    assert.equal(await speaker(g),'true')
  }
  const visits=[[320,568],[360,740],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1366,768]].map(size=>[size,0])
    .concat([[390,844],[844,390],[1366,768]].flatMap(size=>[5,10].map(cover=>[size,cover])))
  for (const [size,coverIndex] of visits) {
    const g=await open(coverIndex?{...fresh(),coverIndex}:null,null,{size})
    await waiting(g)
    assert.equal(await g.page.locator('#home').evaluate(el=>el.inert),false,'the page cannot be used at once')
    const faults=await g.page.evaluate(()=>{
      const out=[], hint=document.querySelector('#tapHint'), h=hint.getBoundingClientRect(), walk=document.createTreeWalker(document.querySelector('#home'),NodeFilter.SHOW_TEXT)
      if (h.left<4 || h.right>innerWidth-4 || h.top<4 || h.bottom>innerHeight-4) out.push('leaves the screen')
      if (parseFloat(getComputedStyle(hint).fontSize)<13 || h.height>44) out.push('is hard to read')
      while (walk.nextNode()) {
        const el=walk.currentNode.parentElement, r=document.createRange()
        r.selectNodeContents(walk.currentNode)
        const t=r.getBoundingClientRect()
        if (hint.contains(el) || !t.width || !walk.currentNode.data.trim() || getComputedStyle(el).visibility==='hidden') continue
        if (Math.min(t.right,h.right)-Math.max(t.left,h.left)>1 && Math.min(t.bottom,h.bottom)-Math.max(t.top,h.top)>1) out.push('covers '+walk.currentNode.data.trim())
      }
      if (document.elementFromPoint(h.x+h.width/2,h.y+h.height/2).closest('#tapHint')) out.push('takes the tap itself')
      return out
    })
    assert.deepEqual(faults,[],`the hint at ${size.join('x')}, cover ${coverIndex}`)
    // People tap the words that tell them to tap.
    const {x,y,width,height}=await hint(g).boundingBox()
    await g.page.touchscreen.tap(x+width/2,y+height/2)
    await sounding(g)
    if (size[0]===390 && !coverIndex) {
      await g.page.waitForTimeout(500)
      assert.ok(await g.loud()>.01,'the home page is silent after the first tap')
      // A reload takes the permission away again.
      await g.page.reload()
      await waiting(g)
      await g.page.keyboard.press('Escape')
      await waiting(g)
      await g.tap('learn')
      await sounding(g)
      assert.equal(await g.page.locator('dialog[open]').count(),1,'the first tap closes what it opened')
      // The reported fault: the first tap on the speaker turned off what had never been heard.
      await g.page.reload()
      await g.tap('sound')
      await sounding(g)
      await g.tap('sound')
      await quiet(g,'the speaker no longer turns music off')
      assert.equal(await speaker(g),'false')
      assert.equal(await g.choice(),'off')
      await g.page.reload()
      await g.page.waitForTimeout(300)
      assert.equal(await hint(g).isVisible(),false,'a quiet traveller is asked for music')
      await g.tap('about','close')
      await quiet(g,'a quiet traveller hears music')
    }
    await g.close()
  }
  if (engine==='chromium') {
    const trusting=await launch('no-user-gesture-required'), g=await open(null,null,{from:trusting})
    await sounding(g)
    await trusting.close()
  }
  console.log('PASS | the home page tells that a tap brings the music, and the speaker tells the truth')
}
const arriving=async()=>{
  // On a slow connection the page comes long before its program. The title may be read meanwhile. A button or link that does nothing yet must not show up.
  const file=new URL('./dist/TianJi-RPG.html',import.meta.url), menu=p=>p.evaluate(()=>{
    const seen=[...document.querySelectorAll('#home :is(button,a)')].map(el=>{let o=1;for(;el;el=el.parentElement)o*=getComputedStyle(el).opacity;return o})
    return [Math.min(...seen),Math.max(...seen)]
  })
  const half=await browser.newContext(), early=await half.newPage()
  await early.setContent(readFileSync(file,'utf8').replace(/<script>[^]*<\/script>/,''))
  assert.deepEqual(await menu(early),[0,0],'a menu without its program is shown')
  await half.close()
  const off=await browser.newContext({javaScriptEnabled:false}), plain=await off.newPage()
  await plain.goto(file.href)
  assert.deepEqual(await menu(plain),[1,1],'without JavaScript the page is empty')
  assert.equal(await plain.evaluate(()=>getComputedStyle(document.querySelector('.launch'),'::before').content),'none','without JavaScript nothing is on its way')
  await off.close()
  const g=await open({...fresh(),sound:false})
  assert.deepEqual(await menu(g.page),[1,1])
  await g.close()
  console.log('PASS | the menu appears together with the program that answers it')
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
const blows=async()=>{
  // The switch in the menu covers the fight, and a fight is heard without music.
  for (const sound of [true,false]) {
    const g=await open({...afterMoon(fresh()),map:1,x:838,y:457,sound},'off')
    await g.tap('start')
    await g.page.locator('.poi[data-do="to.beast"]').dispatchEvent('click')
    await g.page.locator('#fightHud [data-do="cast.5"]').waitFor()
    await g.page.waitForTimeout(900)
    await g.page.locator('#fightHud [data-do="cast.5"]').tap()
    const peak=await g.loud(2)
    if (sound) assert.ok(peak>.015 && peak<.6,'a blow reaches the speakers with '+peak)
    else assert.ok(peak<.001,'a fight makes noise although effects are off')
    await g.close()
  }
  console.log('PASS | blows are heard without music and obey the effects switch')
}
const softness=async()=>{
  // Players hear these hundreds of times. They asked for soft sounds, so sharp highs and sudden clicks are measured.
  const context=await browser.newContext(), page=await context.newPage()
  await page.goto('about:blank')
  await page.addScriptTag({type:'module',content:readFileSync(new URL('./score.mjs',import.meta.url),'utf8')+'\nwindow.effect=effect'})
  await page.waitForFunction(()=>window.effect)
  for (const name of Object.keys(effects)) {
    const m=await page.evaluate(async name=>{
      const rate=44100, ctx=new OfflineAudioContext(2,rate*3.5,rate)
      window.effect(ctx,name)
      const buffer=await ctx.startRendering(), wave=buffer.getChannelData(0), other=buffer.getChannelData(1)
      let peak=0, sum=0, high=0, low=0, first=-1, tail=0
      const a=1-Math.exp(-2*Math.PI*5000/rate)
      for (let i=0;i<wave.length;i++) {
        const v=(wave[i]+other[i])/2
        peak=Math.max(peak,Math.abs(wave[i]),Math.abs(other[i]))
        low+=(v-low)*a
        sum+=v*v
        high+=(v-low)**2
        if (first<0 && Math.abs(v)>.004) first=i/rate
        if (i>rate*3) tail=Math.max(tail,Math.abs(v))
      }
      return {peak,high:high/sum,first,tail}
    },name)
    assert.ok(m.peak>.03 && m.peak<.42,name+' has a peak of '+m.peak)
    assert.ok(m.high<.12,name+' is sharp: '+m.high)
    assert.ok(m.first>=0 && m.first<.07,name+' starts after '+m.first)
    assert.ok(m.tail<.004,name+' never ends')
    if (process.env.TIANJI_LEVELS) console.log(name.padEnd(8),'peak',m.peak.toFixed(3),'high',m.high.toFixed(3),'first',m.first.toFixed(3))
  }
  await context.close()
  console.log('PASS | '+Object.keys(effects).length+' fight sounds are soft, prompt and end by themselves')
}
try {
  await Promise.all([arrival(),arriving()])
  await Promise.all([newcomer(),earlier(),journey(),battle()])
  await Promise.all([blows(),softness()])
  assert.deepEqual(errors,[])
} finally { await browser.close() }
