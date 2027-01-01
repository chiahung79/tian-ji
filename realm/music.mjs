// Isolated browser contexts and synthetic saves only. Listens to what reaches the speakers.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { fresh, usable } from './rules.mjs'
import { afterMoon, inside } from './fixture.mjs'
import { effects } from './score.mjs'
import { readFileSync } from 'node:fs'

const engine=process.env.TIANJI_ENGINE || 'chromium'
// The strict rule visitors meet, whatever this browser build allows by itself.
const launch=policy=>({chromium,firefox,webkit}[engine]).launch(engine==='chromium'?{args:['--autoplay-policy='+policy]}:{})
const browser=await launch('document-user-activation-required')
const errors=[], key='tianji.zhaoye.1'
const open=async(save,choice,{arriving=false,hash='',from=browser,size=[390,844]}={})=>{
  const context=await from.newContext({viewport:{width:size[0],height:size[1]},hasTouch:true,reducedMotion:'reduce'})
  const page=await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{ if (/^https?:/.test(r.url())) errors.push(r.url()) })
  page.setDefaultTimeout(12000)
  if (save) assert.ok(usable(save))
  if (!arriving) await inside(page)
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
  await page.goto(new URL('./dist/TianJi-RPG.html',import.meta.url).href+hash)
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
  // A page has to stay silent until it is tapped. The opening asks for that tap, so whoever reaches the home page hears it.
  const opening=g=>g.page.locator('#opening').isVisible(), speaker=g=>g.page.locator('.member [data-do="sound"]').getAttribute('aria-pressed')
  const quiet=async(g,why)=>{ await g.page.waitForTimeout(400); assert.equal(await g.tune(),'',why) }
  for (const size of [[320,568],[390,844],[844,390],[1366,768]]) {
    const g=await open(null,null,{arriving:true,size})
    assert.equal(await opening(g),true,'nobody is asked for the first tap')
    await quiet(g,'music before the first tap')
    const faults=await g.page.evaluate(()=>{
      // A font keeps empty room above and below its letters, so heights are those of the lines.
      const out=[], box=el=>{
        const r=document.createRange(), {top,bottom,height}=el.getBoundingClientRect()
        r.selectNodeContents(el)
        const {left,right}=r.getBoundingClientRect()
        return {left,right,top,bottom,height}
      }
      const words=['#enter b','#enter span','#enterQuiet'].map(q=>document.querySelector(q)), boxes=words.map(box)
      boxes.forEach((r,i)=>{
        if (r.left<8 || r.right>innerWidth-8 || r.top<8 || r.bottom>innerHeight-8) out.push(words[i].textContent+' leaves the screen')
        if (i<2 && r.height>parseFloat(getComputedStyle(words[i]).fontSize)*1.9) out.push(words[i].textContent+' breaks')
        if (parseFloat(getComputedStyle(words[i]).fontSize)<14) out.push(words[i].textContent+' is too small')
        if (i && r.top<boxes[i-1].bottom) out.push(words[i].textContent+' overlaps')
      })
      if (document.querySelector('#enterQuiet').getBoundingClientRect().height<44) out.push('the quiet way is hard to hit')
      if (document.elementFromPoint(innerWidth/2,innerHeight/3)?.closest('#enter')===null) out.push('a tap on the picture is lost')
      if (!document.querySelector('#home').inert) out.push('the page behind takes the keyboard')
      return out
    })
    assert.deepEqual(faults,[],size.join('x'))
    await g.page.touchscreen.tap(size[0]/2,size[1]/3)
    await g.playing('home')
    await g.page.locator('#opening').waitFor({state:'hidden'})
    assert.equal(await g.page.locator('#home').evaluate(el=>el.inert),false)
    assert.equal(await speaker(g),'true')
    if (size[0]===390) {
      await g.page.waitForTimeout(500)
      assert.ok(await g.loud()>.01,'the home page is silent after the opening')
      // A reload takes the permission away again, but nobody wants the opening twice. The speaker tells the truth meanwhile.
      await g.page.reload()
      assert.equal(await opening(g),false,'the opening comes back with a reload')
      await quiet(g)
      await g.page.keyboard.press('Escape')
      assert.equal(await speaker(g),'false','the speaker promises music nobody hears')
      await g.tap('learn')
      await g.playing('home')
      assert.equal(await g.page.locator('dialog[open]').count(),1,'the first tap closes what it opened')
      assert.equal(await speaker(g),'true')
      // The reported fault: the first tap on the speaker turned off what had never been heard.
      await g.page.reload()
      await g.tap('sound')
      await g.playing('home')
      assert.equal(await speaker(g),'true')
      await g.tap('sound')
      await quiet(g,'the speaker no longer turns music off')
      assert.equal(await speaker(g),'false')
      assert.equal(await g.choice(),'off')
    }
    await g.close()
  }
  const silent=await open(null,null,{arriving:true})
  await silent.page.tap('#enterQuiet')
  await silent.page.locator('#opening').waitFor({state:'hidden'})
  await silent.tap('about','close')
  await quiet(silent,'the quiet way in plays music')
  assert.equal(await silent.choice(),'off')
  assert.equal(await silent.outputs(),0)
  await silent.page.evaluate(()=>sessionStorage.removeItem('tianji.zhaoye.1.opened'))
  await silent.page.reload()
  assert.equal(await opening(silent),false,'a quiet traveller is asked again')
  await silent.close()
  const keys=await open(null,null,{arriving:true})
  await keys.page.keyboard.press('Shift')
  await quiet(keys,'a key on the way to the quiet button plays music')
  assert.equal(await opening(keys),true)
  await keys.page.keyboard.press('Enter')
  await keys.playing('home')
  await keys.page.locator('#opening').waitFor({state:'hidden'})
  await keys.close()
  const linked=await open(null,null,{arriving:true,hash:'#spar'})
  assert.equal(await opening(linked),false,'the opening stands in front of a link to something else')
  await linked.close()
  if (engine==='chromium') {
    const trusting=await launch('no-user-gesture-required'), g=await open(null,null,{arriving:true,from:trusting})
    await g.playing('home')
    await g.page.locator('#opening').waitFor({state:'hidden'})
    await trusting.close()
  }
  console.log('PASS | the opening gives the home page its music, once in a tab, with a quiet way in, and the speaker tells the truth')
}
const arriving=async()=>{
  // On a slow connection the words of the page come long before its program. A menu that does nothing yet must not show up, only to be replaced by the opening.
  const file=new URL('./dist/TianJi-RPG.html',import.meta.url), words=p=>p.locator('#home article').evaluate(el=>getComputedStyle(el).opacity)
  const half=await browser.newContext(), early=await half.newPage()
  await early.setContent(readFileSync(file,'utf8').replace(/<script>[^]*<\/script>/,''))
  assert.equal(await words(early),'0','a menu without its program is shown')
  assert.equal(await early.locator('#opening').isVisible(),false)
  await half.close()
  const off=await browser.newContext({javaScriptEnabled:false}), plain=await off.newPage()
  await plain.goto(file.href)
  assert.equal(await words(plain),'1','without JavaScript the page is empty')
  await off.close()
  const g=await open({...fresh(),sound:false})
  assert.equal(await words(g.page),'1')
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
