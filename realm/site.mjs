// Static host rehearsal only. Each mount uses a fresh origin and a disposable browser profile.
import assert from 'node:assert/strict'
import { readFile, rm } from 'node:fs/promises'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { chromium, firefox, webkit } from '@playwright/test'
import { serve } from '../tests/e2e/server.ts'

import { stageSite } from './stage.mjs'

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
    page.on('response',r=>{if(r.status()>=400)errors.push(r.status())})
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
    await page.setViewportSize({width:390,height:844})
    await tap('sideShelf')
    const cards=page.locator('.sideShelf button')
    assert.equal(await cards.count(),10)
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
    await tap('sound','rescue')
    assert.notEqual((await download('export')).sound,JSON.parse(newer).sound)
    assert.equal(await saved(),newer)
    await tap('close','school')
    await page.tap('dialog a')
    await page.waitForSelector('#app button')
    assert.equal(page.url(),host.url+'duchuan/')
    assert.deepEqual(errors,[])
    await context.close()
    console.log('PASS | '+engine+' '+base+' site headers, covers, backup checks, concurrent tabs, quota rescue and classic')
    if (base==='/') {
      host.gone=/^\/art\/lake\.webp$/
      await assert.rejects(inspect(host.url),error=>error.code===1 && /lake\.webp: status 404/.test(error.stderr))
      console.log('PASS | missing web artwork holds release')
    }
  } finally {await host.stop()}
}
try {for (const base of ['/','/tianji/']) await run(base)}
finally {
  await browser.close()
  await rm(directory,{recursive:true,force:true})
}
