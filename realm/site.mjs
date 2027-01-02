// Static host rehearsal only. Each mount uses a fresh origin and a disposable browser profile.
import assert from 'node:assert/strict'
import { readFile, readdir, rm } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { join } from 'node:path'
import { brotliCompressSync } from 'node:zlib'
import { chromium, firefox, webkit } from '@playwright/test'
import { serve } from '../tests/e2e/server.ts'

import { stageSite } from './stage.mjs'
import { afterMoon } from './fixture.mjs'
import { fresh } from './rules.mjs'

const engine=process.env.TIANJI_ENGINE || 'chromium'
const browser=await ({chromium,firefox,webkit}[engine]).launch()
const {directory,web,realmPolicy}=stageSite()
const inspect=url=>promisify(execFile)(process.execPath,['scripts/check-host.ts','--site',url])
const saveKey='tianji.zhaoye.1'
const run=async(base)=>{
  const host=await serve(web,{proper:true,base,realmPolicy})
  try {
    const {stdout}=await inspect(host.url)
    assert.match(stdout,/\n0 problems/)
    const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
    const page=await context.newPage()
    const errors=[]
    page.on('pageerror',e=>errors.push(e.name))
    page.on('request',r=>{
      if (r.url().startsWith('http') && !r.url().startsWith(host.url)) errors.push('outside mount')
    })
    // This host has no server for the cloud save. An empty browser asks for it once and has to live with the answer.
    page.on('response',r=>{if(r.status()>=400 && !r.url().endsWith('/api/save'))errors.push(r.status()+' '+r.url())})
    page.setDefaultTimeout(8000)
    const tap=async(...ids)=>{
      for(const id of ids) {
        const parent=await page.locator('dialog[open]').count()?'dialog ':''
        await page.locator(parent+'[data-do="'+id+'"]:visible').first().tap()
      }
    }
    const saved=()=>page.evaluate(k=>localStorage.getItem(k),saveKey)
    const download=async id=>{
      const event=page.waitForEvent('download')
      await tap(id)
      return JSON.parse(await readFile(await (await event).path(),'utf8'))
    }
    await page.goto(host.url)
    for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[768,1024],[1440,900]]) {
      await page.setViewportSize({width,height})
      assert.equal(await page.evaluate(()=>{
        const links=document.querySelector('.trailLinks').getBoundingClientRect()
        return [...document.querySelectorAll('header,.eyebrow,article h1,article p,.launch,aside')].some(el=>{
          const r=el.getBoundingClientRect()
          return r.left<links.right && r.right>links.left && r.top<links.bottom && r.bottom>links.top
        })
      }),false,'overlap at '+width)
    }
    // A shared link is read from the head alone: whole addresses, and a picture that is really there.
    const head=Object.fromEntries(await page.locator('meta[property^="og:"],meta[name^="twitter:"]')
      .evaluateAll(tags=>tags.map(tag=>[tag.getAttribute('property') ?? tag.name,tag.content])))
    const home='https://tianji.oldsiao.com/'
    assert.equal(head['og:url'],home)
    assert.equal(head['og:title'],await page.title())
    assert.equal(head['twitter:card'],'summary_large_image')
    assert.ok(head['og:description'].length>20 && head['og:image:alt'].length>5)
    assert.ok(head['og:image'].startsWith(home))
    const touch=await page.getAttribute('link[rel="apple-touch-icon"]','href')
    const size=src=>page.evaluate(async src=>{const image=new Image;image.src=src;await image.decode();return [image.naturalWidth,image.naturalHeight]},src)
    assert.deepEqual(await size(head['og:image'].slice(home.length)),[head['og:image:width'],head['og:image:height']].map(Number))
    assert.deepEqual(await size(touch),[180,180])
    await page.setViewportSize({width:390,height:844})
    await tap('sideShelf')
    const cards=page.locator('.sideShelf button')
    assert.equal(await cards.count(),10)
    // Ten full maps are four megabytes, far too much to wait for on a phone for ten small cards.
    assert.deepEqual(await page.evaluate(()=>[...new Set([...document.querySelectorAll('dialog *')].flatMap(el=>[null,'::before','::after']
      .flatMap(part=>[...getComputedStyle(el,part).backgroundImage.matchAll(/art\/(\w+)/g)].map(m=>m[1]))))]),['shelf'])
    assert.equal(new Set(await cards.evaluateAll(items=>items.map(b=>getComputedStyle(b,'::before').backgroundPosition))).size,10,'two cards show the same picture')
    assert.ok(await cards.evaluateAll(items=>items.every(b=>b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)))
    await page.keyboard.press('Escape')
    await page.locator('dialog').waitFor({state:'hidden'})
    await tap('sound','profile','travelDesk')
    const original=await saved()
    const pack=await download('exportAll')
    assert.deepEqual(pack.current,JSON.parse(original))
    const check=data=>page.setInputFiles('#inspectBackup',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
    await check({...pack,slots:[{},null,null]})
    await page.locator('dialog .alert').filter({hasText:'無法讀取'}).waitFor()
    await check(pack)
    await page.locator('dialog h2').filter({hasText:'備份可讀取'}).waitFor()
    assert.equal(await page.locator('dialog [data-do^=apply]').count(),0)
    await tap('travelDesk')
    await check(pack.current)
    await page.locator('dialog h2').filter({hasText:'備份可讀取'}).waitFor()
    assert.equal(await saved(),original)
    await tap('close')
    const other=await page.context().newPage()
    await other.goto(host.url)
    await other.tap('[data-do="sound"]:visible')
    await page.waitForSelector('#storageWarning:visible')
    const newer=await saved()
    assert.notEqual(newer,original)
    await other.close()
    await tap('rescue')
    assert.deepEqual(await download('export'),pack.current)
    assert.equal(await saved(),newer)
    await page.reload()
    assert.equal(await page.isVisible('#storageWarning'),false)
    await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')}})
    // After a reload the first tap only lets the music be heard, the second turns it off and has to be saved.
    await tap('sound','sound','rescue')
    assert.notEqual((await download('export')).sound,JSON.parse(newer).sound)
    assert.equal(await saved(),newer)
    await tap('close','school')
    await page.tap('dialog a')
    await page.waitForSelector('#app button')
    assert.equal(page.url(),host.url+'duchuan/')
    assert.deepEqual(errors,[])
    await context.close()
    console.log('PASS | '+engine+' '+base+' site headers, covers, link preview, backup checks, concurrent tabs, quota rescue and classic')
    if (base==='/') {
      host.gone=/^\/art\/lake\.webp$/
      await assert.rejects(inspect(host.url),error=>error.code===1 && /lake\.webp: status 404/.test(error.stderr))
      console.log('PASS | missing web artwork holds release')
    }
  } finally {await host.stop()}
}
// On a slow line the page arrives in pieces, and five seconds of an empty screen look broken. Its first bytes bring the lake, the words follow,
// and what can be pressed waits for the program. Nothing may jump when that arrives.
const pieces=async()=>{
  const host=await serve(web,{proper:true,realmPolicy})
  try {
    const whole=await readFile(join(web,'index.html'),'utf8'), program=whole.lastIndexOf('<script>'), styles=whole.indexOf('<style>',whole.indexOf('<main id="home">'))
    assert.ok(brotliCompressSync(whole.slice(0,styles)).length<10_000,'the picture needs more than the first round trip')
    for(const [width,height,lake] of [[390,844,'lakeside'],[375,548,'lakeside'],[844,390,'lake'],[768,1024,'lake'],[1440,900,'lake']]) {
      const context=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}), page=await context.newPage(), where=width+'x'+height, asked=[]
      page.on('request',r=>asked.push(new URL(r.url()).pathname.split('/').pop()))
      const see=()=>page.evaluate(()=>{
        const clear=q=>{let o=1;for(let e=document.querySelector(q);e;e=e.parentElement)o*=getComputedStyle(e).opacity;return o}
        const box=q=>{const {x,y,width}=document.querySelector(q).getBoundingClientRect();return [x,y,width].map(Math.round)}
        return {title:clear('h1'),start:clear('#start'),link:clear('#home footer a'),at:[box('h1'),box('article p')],looks:getComputedStyle(document.querySelector('#home')).backgroundImage}
      })
      await page.route(host.url,route=>route.fulfill({contentType:'text/html',body:whole.slice(0,styles)}))
      await page.goto(host.url)
      const first=await page.evaluate(()=>({looks:getComputedStyle(document.querySelector('#home')).backgroundImage,tall:document.querySelector('#home').offsetHeight}))
      assert.match(first.looks,/data:image\/webp/,where+' no shape of the lake')
      assert.equal(first.tall,height,where)
      assert.deepEqual(asked.filter(name=>/^lake/.test(name)),[lake+'.webp'],where)
      await page.unroute(host.url)
      await page.route(host.url,route=>route.fulfill({contentType:'text/html',body:whole.slice(0,program)}))
      await page.goto(host.url)
      const before=await see()
      assert.deepEqual([before.title,before.start,before.link],[1,0,0],where+' words first, then buttons')
      assert.equal(before.looks,first.looks,where+' the picture changes with the large styles')
      await page.unroute(host.url)
      await page.goto(host.url)
      await page.waitForSelector('#home.ready')
      const after=await see()
      assert.deepEqual([after.title,after.start,after.link],[1,1,1],where)
      assert.deepEqual(after.at,before.at,where+' the words jump')
      await context.close()
    }
    // Somebody in volume three opens at volume three. The fox and the title of volume one would only flash by.
    const context=await browser.newContext({reducedMotion:'reduce'}), page=await context.newPage(), asked=[]
    await page.addInitScript(s=>localStorage.setItem('tianji.zhaoye.1',s),JSON.stringify({...fresh(),coverIndex:3}))
    page.on('request',r=>asked.push(new URL(r.url()).pathname.split('/').pop()))
    await page.route(host.url,route=>route.fulfill({contentType:'text/html',body:whole.slice(0,program)}))
    await page.goto(host.url)
    assert.deepEqual(await page.evaluate(()=>['h1','article p'].map(q=>getComputedStyle(document.querySelector(q)).opacity)),['0','0'],'volume one before volume three')
    await page.unroute(host.url)
    await page.goto(host.url)
    await page.waitForSelector('#home.ready.third')
    assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('h1')).opacity),'1')
    assert.deepEqual(asked.filter(name=>/^lake/.test(name)),[],'volume three does not need the lake')
    await context.close()
    console.log(`PASS | ${engine} the lake with the first bytes, then the words, then the buttons, and nothing jumps`)
  } finally { await host.stop() }
}
// Safari drops what a site keeps after seven days of use without a visit, and an icon on the home screen starts an empty journey.
// A player hears of both before anything is lost, and the browser is asked to keep the journey only where that is explained.
const keeping=async()=>{
  const host=await serve(web,{proper:true,realmPolicy})
  const open=async({answer,icon=false,save})=>{
    const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'}), page=await context.newPage()
    page.setDefaultTimeout(8000)
    await page.addInitScript(({answer,icon,save,saveKey})=>{
      window.asked=0
      StorageManager.prototype.persist=()=>{window.asked++;return answer===null?Promise.reject(new TypeError('no')):Promise.resolve(answer)}
      if(icon)Object.defineProperty(navigator,'standalone',{value:true})
      if(save)localStorage.setItem(saveKey,save)
    },{answer,icon,save,saveKey})
    await page.goto(host.url)
    return {page,notice:()=>page.locator('#notice.visible').count(),asked:()=>page.evaluate(()=>window.asked),close:()=>context.close()}
  }
  try {
    // The page about privacy keeps its looks under the headers of the host, and leads back into the game.
    // Google shows the name of the game at the sign-in only if the home page shows that name and the way to this page.
    // The file for a disk has neither a sign-in nor such a page.
    const front=await browser.newPage()
    await front.goto(host.url)
    await front.waitForSelector('#home.ready')
    assert.match(await front.innerText('#home footer'),/Tian Ji/)
    const [privacy]=await Promise.all([front.waitForEvent('popup'),front.click('#home footer a')])
    assert.equal(privacy.url(),host.url+'privacy/')
    assert.doesNotMatch(await readFile('realm/dist/TianJi-RPG.html','utf8'),/<footer/)
    assert.equal(await privacy.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(5, 36, 44)')
    await privacy.click('main a')
    await privacy.waitForSelector('#home')
    await front.context().close()
    for(const [answer,words] of [[true,/已答應/],[false,/沒有答應/],[null,/沒有答應/]]) {
      const a=await open({answer})
      await a.page.tap('[data-do="profile"]:visible')
      assert.equal(await a.asked(),0,'the browser is asked out of the blue')
      await a.page.tap('dialog [data-do="travelDesk"]')
      await a.page.locator('#kept').filter({hasText:words}).waitFor()
      assert.equal(await a.asked(),1)
      const said=await a.page.innerText('dialog')
      for(const danger of [/Safari[^。]*七天/,/主畫面[^。]*。[^。]*匯出[^。]*匯入/,/清除網站資料/])assert.match(said,danger)
      assert.equal(await a.page.locator('dialog [data-do="exportAll"]').count(),1)
      assert.equal(await a.notice(),0)
      await a.close()
    }
    const lost=await open({answer:true,icon:true})
    assert.match(await lost.page.locator('#notice.visible').innerText(),/Safari[^。]*匯出[^。]*匯入/,'an empty home screen journey looks like a lost one')
    for(const [width,height] of [[320,568],[390,844],[844,390]]) {
      await lost.page.setViewportSize({width,height})
      assert.equal(await lost.page.evaluate(()=>{
        const [a,b]=['#notice','#start'].map(q=>document.querySelector(q).getBoundingClientRect())
        return a.left<b.right && a.right>b.left && a.top<b.bottom && a.bottom>b.top
      }),false,'the advice hides the way in at '+width)
    }
    await lost.close()
    const known=await open({answer:true,icon:true,save:JSON.stringify({...fresh(),started:true})})
    assert.equal(await known.notice(),0,'a journey that is there needs no advice')
    await known.close()
    console.log('PASS | '+engine+' warnings before progress is lost, and the browser asked to keep it')
  } finally {await host.stop()}
}
// A slow connection brings the pictures seconds after the page. Here every picture waits until the test lets it through.
const arriving=async()=>{
  const host=await serve(web,{proper:true,realmPolicy})
  const everything=(await readdir(join(web,'art'))).filter(name=>!['lake.webp','icon.png','share.jpg'].includes(name))
  // Most of these checks look at one picture at a time. There the pictures nobody waits for stay behind the first two of them.
  const open=async(save,path='',sparing=false,rest=false)=>{
    const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:844}}), page=await context.newPage()
    const asked=[], held=new Map
    let gate=/^$/
    page.setDefaultTimeout(8000)
    if (save) await page.addInitScript(([k,v])=>localStorage.setItem(k,v),[saveKey,JSON.stringify(save)])
    if (sparing) await page.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}))
    await page.route('**/art/*',async route=>{
      const name=new URL(route.request().url()).pathname.split('/').pop()
      asked.push(name)
      if (!rest && /^(pets|regions)\./.test(name)) return
      if (gate.test(name)) await new Promise(done=>held.set(name,done))
      await route.continue().catch(()=>{})
    })
    await page.clock.install()
    return {page,asked,hold:r=>{ gate=r },free:name=>held.get(name)(),
      go:()=>page.goto(host.url+path,{waitUntil:'domcontentloaded'}),
      until:async name=>{ for (let i=0;!asked.includes(name);i++) { assert.ok(i<80,name+' was never asked for'); await page.waitForTimeout(50) } },
      veiled:()=>page.evaluate(()=>!!document.elementFromPoint(195,420).closest('.veil')),
      lifted:async wrong=>{ for (let i=0;await page.locator('.veil').count();i++) { assert.ok(i<60,wrong); await page.waitForTimeout(50) } },
      hint:()=>page.locator('#notice.visible').count(),
      close:()=>context.close()}
  }
  try {
    // Somebody new reads the cover: the village and the figures are on their way before the first tap.
    let a=await open()
    await a.go()
    await a.until('village.webp')
    await a.until('actors.webp')
    await a.close()

    // Whoever taps at once sees where the way leads, not half a picture, and can still turn back.
    a=await open()
    a.hold(/village|actors/)
    await a.go()
    await a.page.locator('#start').tap()
    await a.until('village.webp')
    await a.until('actors.webp')
    assert.equal(await a.veiled(),true,'half a village is on show')
    assert.match(await a.page.locator('.veil').innerText(),/棲霞村/)
    assert.equal(await a.page.evaluate(()=>{
      const r=document.querySelector('#pad').getBoundingClientRect()
      return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('#pad')
    }),true,'an early thumb on the joystick is ignored')
    assert.equal(await a.hint(),0,'the first hint is spent before the village is there')
    a.free('village.webp')
    await a.page.clock.runFor(600)
    assert.equal(await a.veiled(),true,'the village shows up without its people')
    await a.page.tap('#hud [data-do="home"]')
    await a.page.locator('#home').waitFor()
    await a.page.locator('#start').tap()
    a.free('actors.webp')
    await a.lifted('the veil never lifts')
    assert.equal(await a.hint(),1,'the first hint is lost')
    assert.match(await a.page.locator('#notice').innerText(),/搖桿/,'a phone has no arrow keys')
    assert.deepEqual([...new Set(a.asked)].sort(),[...a.asked].sort(),'a picture is loaded twice')
    // Back in a place that is here already nothing is in the way.
    await a.page.tap('#hud [data-do="home"]')
    await a.page.locator('#start').tap()
    assert.equal(await a.veiled(),false,'a known village hides again')
    await a.close()

    // Straight back out of a place that is still on its way: its veil goes with it, and the page still answers.
    a=await open({...afterMoon(fresh()),map:1,x:807,y:735})
    a.hold(/village/)
    await a.go()
    await a.page.locator('#start').tap()
    await a.lifted('the forest never shows')
    const travel=async(id,name,...ways)=>{
      await a.page.tap('#hud [data-do="map"]')
      for (const way of ['to.'+id,...ways]) await a.page.tap(`dialog [data-do="${way}"]`)
      for (let i=0;await a.page.locator('#place').innerText()!==name;i++) { assert.ok(i<80,'never arrives at '+name); await a.page.waitForTimeout(50) }
    }
    await travel('exit','棲霞村')
    assert.equal(await a.veiled(),true)
    let late
    await Promise.race([travel('gate','迴音林','enter').then(()=>a.hint()),new Promise((_,no)=>{ late=setTimeout(()=>no(Error('turning back at once freezes the page')),6000) })])
    clearTimeout(late)
    assert.equal(await a.page.locator('.veil').count(),0,'the veil of the last place covers this one')
    await a.close()

    // While a newcomer looks around the village, the forest behind the gate is fetched, but never before the village itself.
    a=await open({...fresh(),started:true,mirror:true,fox:true})
    a.hold(/village/)
    await a.go()
    await a.page.locator('#start').tap()
    await a.until('village.webp')
    await a.page.waitForTimeout(300)
    assert.ok(!a.asked.includes('grove.webp'),'the next place takes the line away from this one')
    a.free('village.webp')
    await a.lifted('the village never shows')
    await a.until('grove.webp')
    await a.page.waitForTimeout(300)
    // From here on no picture gets through: whatever is missing would leave a veil.
    a.hold(/./)
    await travel('gate','迴音林')
    assert.equal(await a.veiled(),false,'the forest was fetched and is waited for all the same')
    await a.close()

    // In a later chapter it is the first opponent, who does not stand on the map, and then the next place with its people.
    a=await open({...afterMoon(fresh()),map:13,x:835,y:780,rain:2,rainEnd:'',rains:[],rainBest:0,moon:0,moonEnd:'',moons:[],beacons:0,moonBest:0,victories:13})
    await a.go()
    await a.page.locator('#start').tap()
    await a.until('strings.svg')
    assert.ok(a.asked.indexOf('crane.webp')<a.asked.indexOf('strings.svg') && a.asked.includes('crane.webp'),'the opponent is not fetched first')
    await a.close()

    // Whoever asks the phone to save data gets a picture only when it is needed.
    a=await open({...fresh(),started:true,mirror:true,fox:true},'',true)
    await a.go()
    await a.page.locator('#start').tap()
    await a.until('village.webp')
    await a.lifted('the village never shows')
    await a.page.waitForTimeout(400)
    assert.ok(!a.asked.includes('grove.webp'),'the next place is fetched against the wish to save data')
    await a.close()

    // A picture that never arrives must not lock anybody out.
    a=await open()
    a.hold(/village/)
    await a.go()
    await a.page.locator('#start').tap()
    assert.equal(await a.veiled(),true)
    await a.page.clock.runFor(16000)
    await a.lifted('one lost picture locks the game')
    await a.page.waitForTimeout(300)
    assert.ok(!a.asked.includes('grove.webp'),'the next place is fetched while this one is still missing')
    a.free('village.webp')
    await a.until('grove.webp')
    await a.close()

    // The companion in reserve is fetched before it is called.
    a=await open({...afterMoon(fresh()),map:1,x:838,y:457,companion:'fox',reserve:'stag'})
    await a.go()
    await a.page.locator('#start').tap()
    await a.page.locator('.poi[data-do="to.beast"]').dispatchEvent('click')
    for (let i=0;!await a.page.locator('.combatScene').count();i++) { assert.ok(i<60,'no fight'); await a.page.clock.runFor(100) }
    await a.until('stag.webp')
    await a.close()

    // A fight in a new place is covered as well, while its moves can already be read.
    a=await open(null,'#spar')
    a.hold(/cavern/)
    await a.go()
    await a.page.tap('dialog [data-do="sparPair.0"]')
    await a.until('cavern.webp')
    assert.equal(await a.veiled(),true,'the fight starts in the dark')
    assert.equal(await a.page.evaluate(()=>{
      const r=document.querySelector('.spellbar button').getBoundingClientRect()
      return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('.spellbar')
    }),true,'the moves are covered too')
    a.free('cavern.webp')
    await a.lifted('the fight stays covered')
    await a.close()
    // Whoever opens a cover or a panel sees the view at once, blurred, and the large picture takes its place when it arrives.
    a=await open()
    const look=selector=>a.page.locator(selector).first().evaluate(el=>getComputedStyle(el).backgroundImage)
    const small=/url\("data:image\/webp/, settled=async(selector,large)=>{
      for (let i=0;;i++) { const now=await look(selector); if (large.test(now) && !small.test(now)) return; assert.ok(i<60,selector+' stays blurred'); await a.page.waitForTimeout(50) }
    }
    await a.go()
    await a.until('glimpse.json')
    await a.until('village.webp')
    a.hold(/sky|bird|isle|long|tiger/)
    await a.page.waitForTimeout(300)
    await a.page.locator('.eyebrow button').nth(1).tap()
    await a.page.locator('.eyebrow button').nth(2).tap()
    await a.until('sky.webp')
    await a.until('bird.webp')
    for (const part of ['#home','.coverDragon']) assert.match(await look(part),small,part+' is empty while its picture is on the way')
    // The cover that was left first arrives first. It must not take the small picture of this one away.
    for (const name of ['isle.webp','long.webp']) a.free(name)
    await a.page.waitForTimeout(300)
    for (const part of ['#home','.coverDragon']) assert.match(await look(part),small,part+' is emptied by the cover before it')
    assert.ok(!a.asked.includes('qilin.webp'),'the next cover takes the line away from this one')
    a.free('sky.webp')
    a.free('bird.webp')
    await settled('#home',/sky\.webp/)
    await settled('.coverDragon',/bird\.webp/)
    // Who leafs through the covers most likely opens the next one.
    await a.until('city.webp')
    await a.until('qilin.webp')
    a.hold(/court|tiger|marsh|terrace|lotus|hare/)
    await a.page.tap('nav [data-do="atlas"]')
    await a.page.locator('dialog [data-do="atlas.8"]').dispatchEvent('click')
    await a.until('court.webp')
    assert.match(await look('dialog .vista'),small,'a place in the atlas is empty while its picture is on the way')
    a.free('court.webp')
    await settled('dialog .vista',/court\.webp/)
    await a.page.keyboard.press('Escape')
    // Nine closed chapters must not fetch nine maps. The one somebody opens is there at once.
    await a.page.tap('nav [data-do="school"]')
    await a.page.waitForTimeout(300)
    assert.ok(!a.asked.includes('marsh.webp') && !a.asked.includes('terrace.webp'),'closed chapters fetch their pictures')
    await a.page.locator('dialog summary').filter({hasText:'卷六'}).tap()
    await a.until('terrace.webp')
    await a.page.waitForTimeout(100)
    assert.match(await look('dialog .windChapter'),small,'an opened chapter is empty while its picture is on the way')
    await a.close()

    // Somebody who sets out at once gets the village first. Somebody who looks around instead gets the small pictures at once.
    a=await open()
    a.hold(/village/)
    await a.go()
    await a.until('village.webp')
    await a.page.waitForTimeout(300)
    assert.ok(!a.asked.includes('glimpse.json'),'the small pictures take the line away from the village')
    a.hold(/village|sky|bird/)
    await a.page.locator('.eyebrow button').nth(2).tap()
    await a.until('glimpse.json')
    await a.page.waitForTimeout(300)
    assert.match(await look('#home'),small,'an early tap finds an empty cover')
    a.free('sky.webp')
    a.free('bird.webp')
    await a.until('city.webp')
    await a.close()

    // Whoever reloads the page on another cover is a visitor like any other.
    a=await open(null,'#stars')
    await a.go()
    await a.until('village.webp')
    await a.until('pets.webp')
    await a.close()

    // The strips of small pictures come after the place where the journey goes on.
    a=await open(null,'',false,true)
    a.hold(/village/)
    await a.go()
    await a.until('village.webp')
    await a.page.waitForTimeout(300)
    assert.ok(!a.asked.includes('pets.webp'),'the panels take the line away from the village')
    a.free('village.webp')
    for (const name of ['pets.webp','regions.webp','shelf.webp','tower.svg']) await a.until(name)
    await a.close()
    // In the end every picture is here, the covers before the other places.
    a=await open(null,'',false,true)
    await a.go()
    for (const name of everything) await a.until(name)
    assert.ok(a.asked.indexOf('panda.webp')<a.asked.indexOf('kiln.webp'),'the covers are not first')
    assert.deepEqual(a.asked.filter((name,i)=>a.asked.indexOf(name)!==i),[],'a picture is loaded twice')
    await a.close()
    // What somebody is waiting for goes before all that.
    a=await open(null,'',false,true)
    a.hold(/pets|regions|brocade|panda/)
    await a.go()
    await a.until('pets.webp')
    await a.until('regions.webp')
    await a.page.locator('.eyebrow button').nth(9).tap()
    await a.until('brocade.webp')
    await a.until('panda.webp')
    a.free('pets.webp')
    a.free('regions.webp')
    await a.page.waitForTimeout(400)
    assert.ok(!a.asked.includes('shelf.webp'),'the cover somebody has opened shares the line with pictures nobody waits for')
    a.free('brocade.webp')
    a.free('panda.webp')
    await a.until('shelf.webp')
    await a.close()
    // On a slow line only one picture nobody waits for is on its way at a time.
    a=await open(null,'',false,true)
    a.hold(/pets|regions|shelf|tower|isle/)
    await a.go()
    await a.until('pets.webp')
    await a.until('regions.webp')
    await a.page.clock.runFor(2000)
    a.free('pets.webp')
    a.free('regions.webp')
    await a.until('shelf.webp')
    await a.page.waitForTimeout(300)
    assert.ok(!a.asked.includes('tower.svg'),'two pictures nobody waits for share a slow line')
    await a.close()
    // So do the place somebody plays in and the next one on the road. The rest keeps coming during the game.
    a=await open({...fresh(),started:true,mirror:true,fox:true},'',false,true)
    a.hold(/village/)
    await a.go()
    await a.page.locator('#start').tap()
    await a.until('village.webp')
    a.free('village.webp')
    await a.lifted('the village never shows')
    for (const name of everything) await a.until(name)
    assert.ok(a.asked.indexOf('grove.webp')<a.asked.indexOf('pets.webp'),'the forest waits for pictures of other places')
    await a.close()
    a=await open(null,'',true)
    await a.go()
    await a.page.locator('.eyebrow button').nth(2).tap()
    await a.until('bird.webp')
    await a.page.waitForTimeout(300)
    assert.ok(!a.asked.some(name=>/glimpse|pets|city/.test(name)),'pictures are fetched ahead against the wish to save data')
    await a.close()

    console.log('PASS | '+engine+' pictures ahead of the first tap, a small one at once in covers and panels, a veil over half places and no lock without them')
  } finally {await host.stop()}
}
// A picture is asked for once. Safari drops what it has fetched ahead unless the page holds on to it, and then the place stands empty after all.
// On the next visit no browser even asks whether the picture has changed.
const again=async()=>{
  const sent=[], held=new Set, host=await serve(web,{proper:true,realmPolicy,spoil:file=>{ if (file.startsWith('/art/')) { sent.push(file); held.add(file) } }})
  const everything=(await readdir(join(web,'art'))).filter(name=>!['lake.webp','icon.png','share.jpg'].includes(name))
  const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:844}}), page=await context.newPage()
  page.setDefaultTimeout(8000)
  await page.addInitScript(([k,v])=>localStorage.setItem(k,v),[saveKey,JSON.stringify({...fresh(),started:true,mirror:true,fox:true,fire:true,thunder:true,companion:'fox',map:0,x:807,y:331})])
  // Many other pictures make a browser throw away those that nobody holds.
  const crowd=()=>page.evaluate(async()=>{
    const canvas=Object.assign(document.createElement('canvas'),{width:600,height:600}), pen=canvas.getContext('2d')
    for (let i=0;i<40;i++) {
      pen.fillStyle='hsl('+Math.random()*360+' 50% 50%)'
      pen.fillRect(0,0,600,600)
      const image=new Image
      image.src=canvas.toDataURL('image/png')
      await image.decode()
    }
  })
  const visit=async()=>{
    await page.goto(host.url)
    await page.locator('#start').waitFor()
    for (const i of [1,2,3,4,5]) {
      await page.locator('.eyebrow button').nth(i).tap()
      await page.waitForTimeout(700)
      await crowd()
    }
    await page.locator('#start').evaluate(()=>document.querySelector('[data-do="cover.0"]').click())
    await page.tap('#start')
    await page.waitForTimeout(1500)
    await crowd()
    await page.evaluate(()=>document.querySelector('.poi[data-do="to.gate"]').click())
    for (let i=0;await page.locator('#place').innerText()!=='迴音林';i++) { assert.ok(i<80,'never arrives in the forest'); await page.waitForTimeout(50) }
    await page.waitForTimeout(500)
    for (let i=0;everything.some(name=>!held.has('/art/'+name));i++) { assert.ok(i<200,'not every picture arrives'); await page.waitForTimeout(50) }
    return sent.splice(0)
  }
  try {
    const first=await visit()
    for (const name of ['bird','tiger','hare','grove']) assert.ok(first.includes('/art/'+name+'.webp'),name+' was never sent')
    assert.deepEqual(first.filter((file,i)=>first.indexOf(file)!==i),[],'pictures are sent twice in one visit')
    if (engine==='webkit') return console.log('PASS | webkit every picture is sent once') // This one keeps nothing between two pages here.
    await page.goto('about:blank')
    assert.deepEqual(await visit(),[],'pictures from the last visit are asked for again')
    console.log('PASS | '+engine+' every picture is sent once, and not again on the next visit')
  } finally {await context.close();await host.stop()}
}
try {
  for (const base of ['/','/tianji/']) await run(base)
  await pieces()
  await keeping()
  await arriving()
  await again()
}
finally {
  await browser.close()
  await rm(directory,{recursive:true,force:true})
}
