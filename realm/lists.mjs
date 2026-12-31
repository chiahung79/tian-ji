// The long lists on a phone: each destination has one home, nothing tells of a road not yet taken, and a page stays short.
import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { constellations, courseIds, fresh, pets, towerSites, usable } from './rules.mjs'
import { afterHarvest } from './fixture.mjs'

const veteran=afterHarvest(fresh())
veteran.lights=3
veteran.bellStudy=1
Object.assign(veteran.bridge,{found:1,gear:1,wins:1,best:[9,0],end:'岸',book:['岸']}).marks[0]=1
for (const [name,end] of [['orbit','守'],['tower','舟'],['flight','家']])
  Object.assign(veteran[name],{found:1,gear:1,wins:1,best:[9,0],end,book:[end]}).levels[0]=1
veteran.orbit.origin='留'
veteran.orbit.steps[0]=constellations[0].path.length-1
const html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8')
// Any page may lead to these. They are pages of their own, not entries of a list.
const hubs=['close','menu','profile','academy','record','library','oracle','journal','spirits','party','guide']
const books=['orbitBook','harvestBook','flightBook','towerBook','bridgeBook','glazeBook','frostBook','springBook','forgeRecord','lampLog']

const browser=await chromium.launch()
try {
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'}), errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/*',route=>route.request().url().endsWith('/realm/')?route.fulfill({contentType:'text/html',body:html}):route.abort())
  const begin=async save=>{
    await p.goto('http://localhost/realm/')
    await p.evaluate(save=>{ localStorage.clear(); if (save) localStorage.setItem('tianji.zhaoye.1',JSON.stringify(save)) },save)
    await p.reload()
    await p.tap('#start')
  }
  const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('tianji.zhaoye.1')))
  const tap=cmd=>p.tap(`dialog [data-do="${cmd}"]`)
  // The way in is another suite's matter, so a page opens here by its command alone.
  const open=id=>p.evaluate(id=>{
    const dialog=document.querySelector('dialog'), door=document.createElement('button')
    if (dialog.open) dialog.querySelector('.close').click()
    door.dataset.do=id
    document.body.append(door)
    door.click()
    door.remove()
    return {screens:dialog.scrollHeight/dialog.clientHeight,
      entries:[...dialog.querySelectorAll('[data-do]')].map(el=>el.dataset.do).filter(cmd=>!cmd.startsWith('sourceCard'))}
  },id)
  const pages=async(longest)=>{
    const seen={}
    for (const id of ['menu','profile','academy','record']) {
      const {screens,entries}=await open(id)
      assert.ok(screens<=longest,`${id} is ${screens.toFixed(1)} screens long`)
      for (const cmd of new Set(entries.filter(cmd=>!hubs.includes(cmd)))) (seen[cmd]??=[]).push(id)
    }
    assert.deepEqual(Object.entries(seen).filter(([,homes])=>homes.length>1),[],'entries with more than one home')
    return seen
  }

  // A newcomer is not told how the later chapters end.
  await begin()
  const first=await pages(2)
  assert.deepEqual(Object.keys(first).filter(cmd=>books.includes(cmd) || /^(read|recap|branch)/.test(cmd)),[])
  assert.ok(Object.values(first).filter(([home])=>home==='profile').length<=12,'the member centre is crowded on the first day')

  // At the end of the road everything is still there.
  assert.ok(usable(veteran))
  await begin(veteran)
  const last=await pages(2.5)
  assert.deepEqual(books.filter(cmd=>last[cmd]?.[0]!=='record'),[],'books missing from the record')
  assert.deepEqual(courseIds.filter(cmd=>cmd!=='academy' && last[cmd]?.[0]!=='academy'),[],'courses missing from the academy')
  const courses=(await open('academy')).entries
  assert.ok(courses.indexOf('lesson.0')<Math.min(...courseIds.map(id=>courses.indexOf(id)).filter(i=>i>=0)),'the first lessons come first')

  // The spirits: pick one, then read and train that one alone.
  const hall=await open('spirits')
  assert.ok(hall.screens<=2.5,`the spirit hall is ${hall.screens.toFixed(1)} screens long`)
  assert.equal(hall.entries.filter(cmd=>/^beast\./.test(cmd)).length,pets.length)
  assert.match(await p.innerText('.companion'),/緋梭/) // the one who walks with the traveller
  for (const [i,name] of [[7,'星砂'],[0,'小白']]) {
    await tap('beast.'+i)
    assert.equal(await p.locator('.companion').count(),1)
    assert.match(await p.innerText('.companion'),new RegExp(name))
    assert.equal(await p.getAttribute(`[data-do="beast.${i}"]`,'aria-pressed'),'true')
  }
  await tap('support.fox') // Changing one spirit must not turn the page to another.
  assert.match(await p.innerText('.companion'),/小白/)
  assert.notEqual((await saved()).reserve,veteran.reserve)

  // The journal tells the story in the order it happened, one volume at a time, with the notes within reach.
  const {screens}=await open('journal')
  assert.ok(screens<=2,`the journal is ${screens.toFixed(1)} screens long`)
  assert.deepEqual((await p.locator('dialog summary').allInnerTexts()).map(t=>t.split('・')[0].trim()),
    ['卷一','螢橋溪','月汐書樓','風鳶峽','卷二','卷三','卷四','卷五','卷六','卷七','卷八','卷九','卷十','歸燈夜','劍爐篇','借春','雪驛','聽瓷','穗燈','星渡'])
  assert.equal(await p.locator('dialog details[open]').count(),1)
  assert.ok((await p.locator('#memo').boundingBox()).y<844,'the notes are below the first screen')
  const told=await p.locator('dialog details').allTextContents()
  assert.ok(told.every(text=>text.length>12),'an empty volume')
  const volume=name=>told.find(text=>text.startsWith(name))
  assert.match(volume('卷九'),/明天的信/)
  // The three roads that open beside the first volume: what was found there, and how each ended.
  for (const [name,clue,end] of [['螢橋溪','濕透的紙船','岸邊的燈'],['月汐書樓',towerSites[0][0],'一船星火'],['風鳶峽','竹節刻下女兒的身高','逆風歸人']]) {
    assert.match(volume(name),new RegExp(clue))
    assert.match(volume(name),new RegExp(end))
  }
  assert.deepEqual(errors,[])
  console.log('PASS | one home for every entry, a quiet first day, all books and courses, one spirit at a time, the journal in order')
} finally { await browser.close() }
