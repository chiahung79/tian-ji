// This server and all browser profiles are disposable. Never use the user's mailbox.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { mkdtemp,readFile,readdir,rm } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { fresh } from './rules.mjs'
import { startPreview } from './preview.mjs'
import { inside } from './fixture.mjs'

const root=await mkdtemp(join(tmpdir(),'tianji-preview-'))
const server=await startPreview(root,0)
const origin='http://127.0.0.1:'+server.httpServer.address().port
const browser=await ({chromium,firefox,webkit}[process.env.TIANJI_ENGINE || 'chromium']).launch()
const key='tianji.zhaoye.1'
const errors=[]
const click=async (page,id)=>{
  const parent=await page.locator('dialog[open]').count()?'dialog ':''
  await page.locator(parent+'[data-do="'+id+'"]:visible').first().tap()
}
const expectText=(page,text)=>page.locator('dialog[open]').filter({hasText:text}).waitFor()
const get=(page,suffix='')=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key+suffix)
const open=async(data,url=origin+'/#moon')=>{
  const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
  await inside(page)
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>errors.push(e.name))
  await page.goto(url)
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,data])
  await page.reload()
  await click(page,'profile')
  await click(page,'vault')
  return page
}
const download=async(page,id)=>{
  const event=page.waitForEvent('download')
  await click(page,id)
  return JSON.parse(await readFile(await (await event).path(),'utf8'))
}
try {
  const endpoint=origin+'/api/vault'
  assert.equal((await fetch(endpoint)).status,401)
  assert.equal((await fetch(endpoint,{method:'POST',headers:{origin:'https://example.invalid'}})).status,403)
  const bridge={...fresh().bridge,gear:1,found:1}
  const tower={...fresh().tower,found:7,gear:2,study:12,review:1,pins:5,levels:[1,...fresh().tower.levels.slice(1)],wins:1,best:[6,0],end:'舟',book:['舟']}
  const flight={...fresh().flight,pos:0,found:7,gear:3,lesson:16,levels:[1,...fresh().flight.levels.slice(1)],wins:1,best:[5,0],end:'橋',book:['橋']}
  const lesson={orbit:{...fresh().orbit,study:3,review:4},harvest:{...fresh().harvest,study:7},flight,tower,bridge,mirror:true,fox:true,started:true,bellStudy:1,bellReview:2,plan:['bellLesson','grainStudy','starStudy']}
  const alice={...fresh(),...lesson,name:'甲旅人',note:'合成手記',moonStudy:1}
  alice.observations[1]='測試節氣'
  alice.cards[0]='測試傳承箋'
  const bob={...fresh(),name:'乙旅人',note:'留在本機',moonStudy:4}
  const a=await open(alice)
  assert.deepEqual(await readdir(root),[])
  await click(a,'vaultCreate')
  const code=await a.inputValue('#issued')
  assert.ok(code.length===64)
  await click(a,'vault')
  await click(a,'vaultSave')
  await expectText(a,'1 個版本')
  const packet=await download(a,'vaultExport')
  assert.deepEqual(Object.keys(packet).sort(),['box','iv'])
  // Verify the payload before the receiving UI can merge its own local fields.
  const cipher=await crypto.subtle.importKey('raw',Buffer.from(code.slice(32),'hex'),'AES-GCM',false,['decrypt'])
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:Buffer.from(packet.iv,'base64')},cipher,Buffer.from(packet.box,'base64'))
  assert.deepEqual(JSON.parse(new TextDecoder().decode(plain)),{...fresh(),...lesson,moonStudy:1})
  const b=await open(bob)
  await b.fill('#accessCode',code)
  await click(b,'vaultLogin')
  await expectText(b,'1 個版本')
  await click(a,'vaultSave')
  await expectText(a,'2 個版本')
  await click(b,'vaultSave')
  await expectText(b,'另一處已存入新版本')
  assert.deepEqual(await get(b),bob)
  await click(b,'vaultSync')
  await expectText(b,'2 個版本')
  await click(b,'vaultSave')
  await expectText(b,'3 個版本')
  const folders=await readdir(root)
  assert.equal(folders.length,1)
  const dir=join(root,folders[0])
  assert.deepEqual((await readdir(dir)).sort(),['1','2','3'])
  assert.ok(!(await readFile(join(dir,'1'),'utf8')).includes('旅人'))
  await click(b,'vaultRead.1')
  await expectText(b,'同步這段旅途')
  await click(b,'apply')
  assert.deepEqual(await get(b,'.before'),bob)
  assert.deepEqual(await get(b),{...bob,...lesson,moonStudy:1,revision:1})
  await click(b,'profile')
  await click(b,'vault')
  await click(b,'vaultExit')
  assert.equal(await b.inputValue('#accessCode'),'')
  assert.ok(!(await b.evaluate(()=>JSON.stringify(localStorage))).includes(code))
  console.log('PASS | loopback mailbox, login, conflicting writers, version history, safe restore and logout')

  const offline=await open(fresh(),new URL('./dist/TianJi-RPG.html',import.meta.url).href)
  assert.equal(await offline.locator('[data-do="vaultLogin"]').count(),0)
  await offline.fill('#accessCode',code)
  const upload=data=>offline.setInputFiles('#packet',{name:'traveller.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
  await upload({...packet,iv:(packet.iv[0]==='A'?'B':'A')+packet.iv.slice(1)})
  await expectText(offline,'無法開啟信匣')
  assert.deepEqual(await get(offline),fresh())
  await upload(packet)
  await expectText(offline,'同步這段旅途')
  await click(offline,'apply')
  assert.deepEqual(await get(offline),{...fresh(),...lesson,moonStudy:1,revision:1})
  console.log('PASS | encrypted offline transfer, tamper rejection and private writing excluded')

  await click(b,'close')
  await click(b,'cover.9')
  for(const [width,height] of [[320,568],[568,320],[390,844],[844,390],[768,1024],[1366,768]]) {
    await b.setViewportSize({width,height})
    await b.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    const tabs=b.locator('.eyebrow button')
    assert.equal(await tabs.count(),10)
    assert.deepEqual(await b.locator('#home button:visible').evaluateAll(controls=>controls.filter(button=>{
      const r=button.getBoundingClientRect()
      return r.left<0 || r.top<0 || r.right>innerWidth+1 || r.bottom>innerHeight+1 ||
        !button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }).map(button=>button.dataset.do)),[],width+'×'+height)
  }
  await click(b,'school')
  assert.deepEqual(await b.locator('.chapter h3').evaluateAll(headings=>headings.map(h=>h.textContent.match(/卷./)[0])),
    [...'一二三四五六七八九十'].map(n=>'卷'+n))
  console.log('PASS | ten chapter tabs and reachable home controls in six viewports')
  await a.goto(origin+'/#pilot')
  await a.reload()
  await click(a,'pilotStart')
  await click(a,'track')
  await click(a,'mirror')
  await a.setViewportSize({width:844,height:390})
  await click(a,'menu')
  await click(a,'pilotReport')
  await expectText(a,'已橫向')
  await click(a,'pilotRate.1')
  const report=await download(a,'pilotExport')
  assert.deepEqual(report,{format:'tianji-pilot-1',times:[report.times[0],null,null,null],touch:true,portrait:true,landscape:true,help:0,rating:1})
  assert.ok(Number.isInteger(report.times[0]))
  await click(a,'pilotEnd')
  assert.deepEqual(await get(a),alice)
  assert.deepEqual(errors,[])
  console.log('PASS | guest pilot, anonymous report, touch and rotation, official progress intact')
} finally {
  await browser.close()
  await server.close()
  await rm(root,{recursive:true,force:true})
}
