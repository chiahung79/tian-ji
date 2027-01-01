// The cloud save on two devices, with the real server on a database in memory and a Google of our own. Nothing leaves this computer.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:https'
import { tmpdir } from 'node:os'
import { extname, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'
import { fresh, usable } from './rules.mjs'
import { afterMoon } from './fixture.mjs'
import worker from './worker.mjs'

const engine=process.env.TIANJI_ENGINE || 'chromium', shots=process.env.TIANJI_SHOTS
const key='tianji.zhaoye.1', dist=fileURLToPath(new URL('./dist/',import.meta.url))
// The sign-in cookie is for secure pages only, so the check needs a certificate. It is made here and thrown away.
const safe=mkdtempSync(join(tmpdir(),'tianji-cloud-'))
execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','2','-subj','/CN=localhost','-keyout',join(safe,'key'),'-out',join(safe,'cert')],{stdio:'ignore'})

const db=new DatabaseSync(':memory:')
const env={GOOGLE_ID:'test-id',GOOGLE_SECRET:'test-secret',CLOUD_KEY:'only-for-this-check-'.repeat(3),CLOUD_OPEN:'yes',DB:{
  prepare:sql=>({run:async()=>db.exec(sql),bind:(...v)=>({
    first:async()=>db.prepare(sql).get(...v) ?? null,
    run:async()=>({meta:{changes:Number(db.prepare(sql).run(...v).changes)}}),
  })})}}
// The table is made at the first sign-in.
const rows=()=>{ try { return db.prepare('SELECT * FROM saves').all() } catch { return [] } }, row=()=>rows()[0]
const real=globalThis.fetch
globalThis.fetch=async(url,options)=>{
  if (String(url)!=='https://oauth2.googleapis.com/token') return real(url,options)
  const [sub,nonce]=options.body.get('code').split('~')
  return Response.json({id_token:'x.'+Buffer.from(JSON.stringify({iss:'https://accounts.google.com',aud:env.GOOGLE_ID,exp:Date.now()/1000+600,sub,nonce})).toString('base64url')+'.x'})
}
// What may go wrong on the way: no answer at all, a save that arrives without an answer, and a slow answer.
const trouble={down:false,deaf:false,slow:0}, calls=[], errors=[]
const types={'.html':'text/html; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg'}
const server=createServer({key:readFileSync(join(safe,'key')),cert:readFileSync(join(safe,'cert'))},async(request,response)=>{
  const url=new URL(request.url,site), parts=[]
  for await (const part of request) parts.push(part)
  if (!url.pathname.startsWith('/api/') && url.pathname!=='/google') {
    const file=join(dist,url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname)
    let bytes
    try { bytes=readFileSync(file) } catch { return response.writeHead(404).end() }
    return response.writeHead(200,{'content-type':types[extname(file)] ?? 'application/octet-stream'}).end(bytes)
  }
  if (url.pathname==='/google') {
    const q=url.searchParams, to=more=>q.get('redirect_uri')+'?'+new URLSearchParams({state:q.get('state'),...more}).toString().replaceAll('&','&amp;')
    return response.writeHead(200,{'content-type':'text/html'}).end(['110001','220002'].map((sub,i)=>`<a id="${'ab'[i]}" href="${to({code:sub+'~'+q.get('nonce')})}">${sub}</a> `).join('')+`<a id="no" href="${to({error:'access_denied'})}">no</a>`)
  }
  calls.push(request.method+' '+url.pathname)
  if (trouble.down) return response.destroy()
  if (trouble.slow) await new Promise(r=>setTimeout(r,trouble.slow))
  const headers=Object.fromEntries(Object.entries(request.headers).filter(([k])=>!k.startsWith(':')))
  const answer=await worker.fetch(new Request(url,{method:request.method,headers,body:parts.length?Buffer.concat(parts):undefined}),env)
  if (trouble.deaf && request.method==='PUT') return response.destroy()
  // A browser check cannot catch a redirect to another site, so this server plays Google itself.
  const sent=Object.fromEntries(answer.headers)
  if (sent.location) sent.location=sent.location.replace('https://accounts.google.com/o/oauth2/v2/auth?',site+'google?')
  response.writeHead(answer.status,{...sent,'set-cookie':answer.headers.getSetCookie()}).end(Buffer.from(await answer.arrayBuffer()))
})
await new Promise(r=>server.listen(0,'localhost',r))
const site='https://localhost:'+server.address().port+'/'
const browser=await ({chromium,firefox,webkit}[engine]).launch()

const until=async(what,test,ms=12000)=>{
  for (const end=Date.now()+ms;;) {
    if (await test()) return
    assert.ok(Date.now()<end,what)
    await new Promise(r=>setTimeout(r,50))
  }
}
async function device(size=[390,844],agent) {
  const context=await browser.newContext({viewport:{width:size[0],height:size[1]},reducedMotion:'reduce',ignoreHTTPSErrors:true,...(agent?{userAgent:agent}:{})})
  context.setDefaultTimeout(12000)
  const p=await context.newPage()
  p.on('pageerror',e=>errors.push(e.message))
  p.on('console',m=>{ if (/Content.Security.Policy/i.test(m.text())) errors.push(m.text()) })
  const put=async save=>{
    assert.ok(usable(save),'the check uses a journey the game would refuse')
    await p.evaluate(([k,save])=>localStorage.setItem(k,JSON.stringify(save)),[key,save])
    await p.reload()
  }
  return {context,p,put,
    saved:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),
    memory:()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k+'.cloud')),key),
    // Progress made on this device since the last exchange.
    play:async more=>{ const now=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key); await put({...now,...more,revision:now.revision+1}) },
    // The same without a connection. The page has to notice that before the line comes back.
    offline:async function(more) {
      const before=calls.length
      trouble.down=true
      await this.play(more)
      await until('nothing was tried without a connection',()=>calls.length>before)
      await p.waitForTimeout(400)
      trouble.down=false
    },
    tap:cmd=>p.click(`dialog [data-do="${cmd}"]`),
    member:async()=>{ if (!await p.locator('dialog[open] #cloud').count()) await p.click('#home [data-do="profile"]'); await p.waitForSelector('#cloud h3') },
    login:async who=>{ await p.click('#cloud a.google'); await p.click('#'+who) },
    says:words=>p.waitForFunction(words=>[...document.querySelectorAll('dialog[open], #notice.visible')].some(el=>el.textContent.includes(words)),words),
    // Somebody changes to another tab, or comes back.
    look:(away=false)=>p.evaluate(away=>{
      Object.defineProperty(document,'hidden',{configurable:true,get:()=>away})
      document.dispatchEvent(new Event('visibilitychange'))
    },away),
    // Every new page has to fit the smallest phone: no word beside the edge or under the button that closes it, and room for a finger.
    shot:async name=>{
      await p.setViewportSize({width:320,height:568})
      assert.deepEqual(await p.evaluate(()=>{
        const dialog=document.querySelector('dialog[open]'), box=el=>el.getBoundingClientRect(), close=box(dialog.querySelector('.close')), out=[]
        for (const el of dialog.querySelectorAll('.choices > *, #cloud a, #cloud button')) if (box(el).height<43.5) out.push('too small: '+el.textContent)
        const words=document.createRange()
        words.selectNodeContents(dialog.querySelector('h2'))
        for (const r of words.getClientRects()) if (r.right>close.left && r.bottom>close.top && r.top<close.bottom) out.push('the title is under the button')
        if (dialog.scrollWidth>dialog.clientWidth) out.push('wider than the phone')
        for (const el of dialog.querySelectorAll('#cloud *, .sides *, .choices *')) if (parseFloat(getComputedStyle(el).fontSize)<13) out.push('tiny: '+el.textContent)
        return out
      }),[],name)
      await p.setViewportSize({width:size[0],height:size[1]})
      if (shots) {
        await p.waitForTimeout(400)
        await p.screenshot({path:join(shots,name+'.png')})
      }
    },
  }
}
const step=async(name,run)=>{
  try { await run(); console.log('ok  '+name) } catch (error) {
    console.log('NOT '+name,calls.slice(-12),rows().map(r=>[r.version,r.updated,JSON.parse(r.data).victories]))
    for (const context of browser.contexts()) for (const p of context.pages()) console.log(await p.evaluate(k=>[localStorage.getItem(k+'.cloud'),JSON.parse(localStorage.getItem(k))?.revision,document.querySelector('dialog[open], #notice.visible')?.innerText.slice(0,120)],key).catch(e=>e.message))
    throw error
  }
}
const veteran=(n,more={})=>({...afterMoon(fresh()),victories:n,name:'阿晏',note:'只給自己看',...more})
const version=async d=>(await d.memory())?.version

try {
  const a=await device(), b=await device([1280,800])
  await step('a visitor who never signs in sends no progress, and once a journey has begun nothing at all',async()=>{
    await a.p.goto(site)
    await a.p.click('#start')
    await a.p.waitForFunction(()=>document.querySelector('#home').hidden)
    await a.p.goto('about:blank')
    // An empty browser may belong to somebody whose journey Safari threw away, so it asks once.
    assert.deepEqual(calls,['GET /api/save'])
    await a.p.goto(site)
    await a.p.waitForTimeout(300)
    assert.deepEqual(calls,['GET /api/save'])
    await a.member()
    assert.deepEqual(calls,['GET /api/save','GET /api/save'])
  })
  await step('a cancelled sign-in comes back to the game with a word about it',async()=>{
    await a.login('no')
    await a.says('登入沒有完成')
    assert.equal(a.p.url(),site)
    await a.member()
    await a.p.locator('#cloud').scrollIntoViewIfNeeded()
    await a.shot('1-member')
    assert.equal(rows().length,0)
  })
  await step('the first sign-in asks before it saves, and another account can be chosen instead',async()=>{
    await a.put(veteran(16))
    await a.member()
    await a.login('b')
    await a.says('這個 Google 帳號裡沒有存檔')
    await a.shot('2-new')
    await a.p.click('dialog a[href="./api/login"]')
    await a.p.click('#a')
    await a.says('這個 Google 帳號裡沒有存檔')
    assert.equal(rows().length,0,'something was stored before the player agreed')
    await a.tap('cloudStart')
    await a.says('已同步')
    assert.equal(rows().length,1)
  })
  await step('nothing the player wrote, and no number of an account, is in the cloud',async()=>{
    await a.put(veteran(17,{revision:900,observations:['霧很大',...fresh().observations.slice(1)]}))
    await until('the newer journey never arrived',()=>JSON.parse(row().data).victories===17)
    const everything=JSON.stringify(rows())
    for (const secret of ['阿晏','只給自己看','霧很大','110001']) assert.ok(!everything.includes(secret),secret)
  })
  await step('a new device gets the journey at its first sign-in without being asked',async()=>{
    await b.p.goto(site)
    await b.member()
    await b.login('a')
    await b.says('已接上雲端進度')
    assert.deepEqual([(await b.saved()).victories,(await b.saved()).name],[17,fresh().name])
  })
  await step('playing and leaving brings the newest journey to the other device, which keeps its own words',async()=>{
    const before=row().version
    await b.p.click('#start')
    await b.p.waitForFunction(()=>document.querySelector('#home').hidden)
    await b.p.goto('about:blank')
    await until('leaving the page sent nothing',()=>row().version!==before)
    await b.p.goto(site)
    await b.play({victories:20})
    await until('the next opening sent nothing',()=>JSON.parse(row().data).victories===20)
    await a.p.goto(site)
    await a.says('已接上雲端進度')
    const now=await a.saved()
    assert.deepEqual([now.victories,now.name,now.note,now.observations[0]],[20,'阿晏','只給自己看','霧很大'])
  })
  await step('a browser that threw everything away except the sign-in gets the journey back by itself',async()=>{
    for (const late of [false,true]) {
      // Late: the line was down at the start, so that only the member centre finds the journey.
      trouble.down=late
      const before=calls.length
      await b.p.evaluate(()=>localStorage.clear())
      await b.p.reload()
      if (late) {
        await until('an empty browser asked nobody',()=>calls.length>before)
        await b.p.waitForTimeout(300)
        trouble.down=false
        assert.equal(await b.saved(),null)
        await b.p.click('#home [data-do="profile"]')
      }
      await b.says('已接上雲端進度')
      assert.equal((await b.saved()).victories,20)
    }
  })
  await step('a tab that was left open learns about the other device when it is looked at again, in the middle of a walk too',async()=>{
    const both=()=>until('the devices are not in step',async()=>await version(a)===row().version && await version(b)===row().version)
    await b.play({victories:21})
    await until('not sent',()=>JSON.parse(row().data).victories===21)
    await a.look()
    await until('the old tab stays on the old journey',async()=>(await a.saved()).victories===21)
    await both()
    await a.p.click('#start')
    await a.p.waitForFunction(()=>document.querySelector('#home').hidden)
    await a.look(true)
    await until('a hidden tab sent nothing',async()=>await version(a)===row().version)
    await b.look()
    await both()
    await b.play({victories:22})
    await until('not sent',()=>JSON.parse(row().data).victories===22)
    await a.look()
    await until('the walk goes on with an old journey',async()=>(await a.saved()).victories===22)
    assert.equal(await a.p.locator('#home').isVisible(),true)
  })
  await step('a slow answer does not let somebody play on for an hour from an old journey',async()=>{
    await b.p.goto('about:blank')
    await b.p.goto(site)
    await until('not in step',async()=>await version(b)===row().version)
    await b.play({victories:23})
    await until('not sent',()=>JSON.parse(row().data).victories===23)
    trouble.slow=1500
    await a.p.goto(site)
    await a.p.click('#start')
    await until('the journey of the other device never came',async()=>(await a.saved()).victories===23)
    trouble.slow=0
    assert.equal(await a.p.locator('#home').isVisible(),true)
  })
  await step('progress on both sides is a question, and the other journey stays in the cloud',async()=>{
    await a.offline({victories:30})
    await b.p.goto('about:blank')
    await b.p.goto(site)
    await until('not in step',async()=>await version(b)===row().version)
    await b.play({victories:24})
    await until('not sent',()=>JSON.parse(row().data).victories===24)
    await a.p.reload()
    await a.says('要用哪一份')
    await a.shot('4-choice')
    assert.equal((await a.saved()).victories,30,'replaced before anybody chose')
    await a.p.click('dialog .close')
    await a.member()
    await a.says('選好之前不會上傳')
    assert.equal(JSON.parse(row().data).victories,24)
    await a.tap('cloudChoose')
    await a.tap('cloudKeep.cloud')
    await a.says('已改用雲端進度')
    assert.equal((await a.saved()).victories,24)
    assert.deepEqual([JSON.parse(row().data).victories,JSON.parse(row().previous).victories],[24,30])
  })
  await step('a question that finds a page open waits until it is closed',async()=>{
    await b.p.reload()
    await until('not in step',async()=>await version(b)===row().version)
    await b.play({victories:26})
    await until('not sent',()=>JSON.parse(row().data).victories===26)
    trouble.slow=800
    await a.p.reload()
    await a.p.click('#home [data-do="academy"]')
    await a.p.waitForTimeout(1200)
    trouble.slow=0
    assert.ok(await a.p.locator('dialog[open]').count(),'a page was closed under the eyes of its reader')
    assert.equal((await a.saved()).victories,24)
    await a.p.click('dialog .close')
    await until('the newer journey was forgotten',async()=>(await a.saved()).victories===26)
    // Back to where the next step begins.
    await a.play({victories:24})
    await until('not sent',()=>JSON.parse(row().data).victories===24)
  })
  await step('the journey that was not chosen can be brought back, and back again',async()=>{
    for (const [now,then] of [[30,24],[24,30]]) {
      await a.member()
      await a.tap('cloudPrevious')
      await a.says('還原上一份？')
      await a.shot('5-restore')
      await a.tap('cloudRestore')
      await a.says('已還原')
      assert.equal((await a.saved()).victories,now)
      assert.deepEqual([JSON.parse(row().data).victories,JSON.parse(row().previous).victories],[now,then])
      await a.p.reload()
    }
  })
  await step('choosing the journey of this device keeps the other one too',async()=>{
    await b.p.reload()
    await until('not in step',async()=>await version(b)===row().version)
    await b.play({victories:25})
    await until('not sent',()=>JSON.parse(row().data).victories===25)
    await a.offline({victories:31})
    await a.p.reload()
    await a.tap('cloudKeep.here')
    await a.says('已改用這台裝置的進度')
    assert.deepEqual([JSON.parse(row().data).victories,JSON.parse(row().previous).victories],[31,25])
  })
  await step('starting the story anew leaves the old journey in the cloud, even if the first answer gets lost',async()=>{
    await a.p.reload()
    await a.member()
    await a.tap('reset')
    trouble.deaf=true
    await a.tap('erase')
    await a.p.goto('about:blank')
    await until('not sent',()=>JSON.parse(row().data).victories===0)
    trouble.deaf=false
    await a.p.goto(site)
    await until('a lost answer was not recognised',async()=>await version(a)===row().version)
    assert.equal(await a.p.locator('dialog[open]').count(),0,'the player is asked about their own save')
    await a.play(veteran(17))
    await until('not sent',()=>JSON.parse(row().data).victories===17)
    assert.equal(JSON.parse(row().previous).victories,31)
  })
  await step('without a connection the game goes on, says so and catches up later',async()=>{
    trouble.down=true
    await a.play({victories:18})
    await a.member()
    await a.says('雲端暫時連不上')
    await a.p.click('dialog .close')
    trouble.down=false
    await a.member()
    await a.says('已同步')
    assert.equal(JSON.parse(row().data).victories,18)
  })
  await step('a server in trouble, or one that is used up for today, is no connection and no other question',async()=>{
    const prepare=env.DB.prepare
    env.DB.prepare=()=>{ throw Error('used up, on purpose') }
    const quiet=console.error
    console.error=()=>{}
    await a.play({victories:19})
    await a.member()
    await a.says('雲端暫時連不上')
    Object.assign(env.DB,{prepare})
    console.error=quiet
    await a.p.click('dialog .close')
    await a.member()
    await a.says('已同步')
    assert.equal(JSON.parse(row().data).victories,19)
    await a.play({victories:18})
    await until('not sent',()=>JSON.parse(row().data).victories===18)
  })
  await step('a try-out never reaches the cloud',async()=>{
    const before=row().version
    await a.p.goto('about:blank')
    await a.p.goto(site+'#pilot')
    await a.p.waitForTimeout(600)
    await a.p.goto('about:blank')
    await a.p.goto(site+'#spar')
    await a.p.waitForTimeout(600)
    await a.p.goto('about:blank')
    await a.p.goto(site)
    await a.p.waitForFunction(()=>document.querySelector('#home.ready'))
    assert.equal(JSON.parse(row().data).victories,18)
    assert.ok(row().version===before || JSON.parse(row().data).victories===18)
  })
  await step('a sign-in that has ended is named, deletes nothing and can be renewed',async()=>{
    await a.p.reload()
    await a.member()
    await a.says('已同步')
    await a.context.clearCookies()
    await a.tap('cloudDelete')
    await a.tap('cloudErase')
    await a.says('登入已到期')
    assert.equal(rows().length,1)
    await a.login('a')
    await a.says('已同步')
    await a.shot('3-synced')
    const seen=await a.p.locator('#cloud h3').evaluate(el=>{ const r=el.getBoundingClientRect(); return [r.top,r.bottom,innerHeight,el.closest('dialog').scrollTop] })
    assert.ok(seen[0]>=0 && seen[1]<=seen[2],'the answer to the sign-in is out of sight: '+seen)
  })
  await step('another account on the same device starts anew and does not get the journey of the one before unasked',async()=>{
    await a.context.clearCookies()
    await a.p.reload()
    await a.says('登入已到期')
    await a.member()
    await a.login('b')
    await a.says('這個 Google 帳號裡沒有存檔')
    assert.equal(rows().length,1)
    await a.p.click('dialog a[href="./api/login"]')
    await a.p.click('#a')
    await a.says('要用哪一份')
    await a.tap('cloudKeep.cloud')
    await a.says('已改用雲端進度')
  })
  await step('signing out sends the last progress first and then nothing more',async()=>{
    await a.member()
    await a.tap('cloudOut')
    await a.says('已登出')
    assert.equal(await a.memory(),null)
    const before=row().version
    await a.play({victories:19})
    await a.p.waitForTimeout(500)
    assert.equal(row().version,before)
    await a.member()
    await a.login('a')
    await a.says('要用哪一份')
    await a.tap('cloudKeep.here')
    await a.says('已改用這台裝置的進度')
  })
  await step('deleting empties the cloud, keeps both devices whole, and the other one does not bring it back',async()=>{
    await a.p.reload()
    await a.member()
    await a.tap('cloudDelete')
    await a.says('無法復原')
    await a.shot('6-delete')
    await a.tap('cloudErase')
    await a.says('雲端存檔已刪除')
    assert.equal(rows().length,0)
    assert.equal((await a.saved()).victories,19)
    await b.play({victories:40})
    await b.says('已在另一台裝置刪除')
    await b.play({victories:41})
    await b.p.waitForTimeout(500)
    assert.equal(rows().length,0)
    assert.equal((await b.saved()).victories,41)
  })
  await step('the button stays away while the cloud is closed, and a page without a server looks as before',async()=>{
    for (const change of [{CLOUD_OPEN:undefined},{GOOGLE_SECRET:undefined}]) {
      const before={...env}
      Object.assign(env,change)
      const c=await device()
      await c.p.goto(site)
      await c.p.click('#home [data-do="profile"]')
      await c.p.waitForTimeout(400)
      assert.equal(await c.p.locator('#cloud *').count(),0)
      await c.p.goto('about:blank')
      await c.p.goto(site+'#cloud')
      await c.p.waitForSelector('#cloud',{state:'attached'})
      await c.p.waitForTimeout(400)
      assert.equal(await c.p.locator('#cloud a.google').count(),change.GOOGLE_SECRET===undefined && 'GOOGLE_SECRET' in change?0:1)
      await c.context.close()
      Object.assign(env,before)
    }
  })
  await step('inside other apps, where Google refuses, the page names the way out',async()=>{
    for (const [agent,words] of [['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari Line/14.0.0','改用手機的瀏覽器開啟'],['Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148 Instagram 300.0','請用 Safari 或 Chrome 開啟']]) {
      const c=await device([390,844],agent)
      await c.p.goto(site)
      await c.member()
      await c.says(words)
      assert.equal(await c.p.locator('#cloud a.google').count(),0)
      if (words.startsWith('改用')) await c.shot('7-line')
      await c.context.close()
    }
  })
  await step('the page about privacy opens, fits a phone and reads without the game',async()=>{
    const c=await device([320,568])
    await c.p.goto(site+'privacy/')
    assert.match(await c.p.textContent('main'),/不會存：.*姓名和 email/s)
    assert.ok(await c.p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if (shots) await c.p.screenshot({path:join(shots,'8-privacy.png'),fullPage:true})
    await c.context.close()
  })
  assert.deepEqual(errors,[])
  console.log(`cloud save: ${engine}, two devices, ${calls.length} requests`)
} finally {
  await browser.close()
  server.closeAllConnections()
  server.close()
  rmSync(safe,{recursive:true})
}
