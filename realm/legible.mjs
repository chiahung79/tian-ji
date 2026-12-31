// Opens every kind of fight on phone-sized screens. Checks that its words can be read, never what a fight scores.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { duel, starDuel, harvestDuel, flightDuel, towerDuel, bridgeDuel, fresh } from './rules.mjs'
import { afterMoon } from './fixture.mjs'

const engine=process.env.TIANJI_ENGINE || 'chromium'
const smallest=12
const save=map=>{
  const s={...afterMoon(fresh()),map,silk:3,silkEnd:'織',peak:6,companion:'stag',reserve:'crane'}
  s.ranks=s.ranks.map(()=>3)
  s.lamps.marks=s.lamps.marks.map(()=>7)
  Object.assign(s.lamps,{won:true,end:'同',choices:[1,1,2]})
  Object.assign(s.forge,{end:'渡',gear:[4,4,5],style:1})
  Object.assign(s.forge.spring,{origin:'渡',stage:2,care:[10,10,10],end:'歸'})
  Object.assign(s.forge.frost,{origin:'歸',saved:7,stage:2,end:'驛'})
  Object.assign(s.forge.glaze,{origin:'驛',stage:2,end:'和'})
  for (const name of ['bridge','tower','flight','harvest','orbit']) Object.assign(s[name],{gear:1,found:7,end:'一'})
  return s
}
const guests={bridge:[1,bridgeDuel],tower:[0,towerDuel],flight:[0,flightDuel],harvest:[28,harvestDuel],orbit:[29,starDuel]}
const fights=Array.from({length:27},(_,i)=>i+1).filter(map=>map!==20)
  .map(map=>['map '+map,map,duel(save(map))])
  .concat(Object.entries(guests).map(([name,[map,make]])=>[name,map,make(save(map),true)]))
// A busy moment of each: long numbers, a shield, the tenth round, a broken stance and an art that is resting.
for (const [name,,b] of fights) {
  assert.ok(b,name)
  Object.assign(b,{shield:88,round:9,hp:87,chi:2,stagger:1})
}

// The game keeps its functions to itself. The test page gets one door to the fight screen and nothing else.
const door='function fight(encounter) {', html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8')
assert.equal(html.split(door).length,2)
const page=html.replace(door,'window.meet=(b,map)=>{s={...s,map,sound:false};play=true;fight(b)}\n'+door)
const browser=await ({chromium,firefox,webkit}[engine]).launch(), faults=[]
const sizes=[[320,568],[360,740],[390,844],[430,932],[568,320],[740,360],[844,390]]
try {
  await Promise.all(sizes.map(async([width,height])=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,reducedMotion:'reduce',bypassCSP:true}), p=await context.newPage()
    p.on('pageerror',e=>faults.push(e.message))
    await p.route('**/*',route=>route.request().url().endsWith('/realm/')?route.fulfill({contentType:'text/html',body:page}):route.abort())
    await p.goto('http://localhost/realm/')
    for (const [name,map,b] of fights) for (const [mood,extra] of [['fresh',{cooldown:0}],['resting',{cooldown:3,stagger:2}]]) {
      const found=await p.evaluate(([b,map,smallest])=>{
        window.meet(b,map)
        const hud=document.querySelector('#fightHud'), out=[], box=el=>el.getBoundingClientRect(), id=el=>(el.closest('[data-do]')?.dataset.do.replace(/\d+/,'#') ?? '')+' '+el.tagName.toLowerCase()+(el.classList[0]?'.'+el.classList[0]:'')+' in '+(el.parentElement.classList[0] ?? el.parentElement.id)
        const walk=document.createTreeWalker(hud,NodeFilter.SHOW_TEXT)
        while (walk.nextNode()) {
          const el=walk.currentNode.parentElement, r=document.createRange()
          r.selectNodeContents(walk.currentNode)
          const t=r.getBoundingClientRect(), text=walk.currentNode.data.trim()
          if (!text || !t.width || getComputedStyle(el).visibility==='hidden') continue
          const size=parseFloat(getComputedStyle(el).fontSize)
          if (size<smallest) out.push(`${size}px ${id(el)}`)
          if (t.left<-1 || t.right>innerWidth+1 || t.top<-1 || t.bottom>innerHeight+1) out.push(`off screen ${id(el)} "${text}"`)
          if (el.matches('.life>span,.health b,.health small') && r.getClientRects().length && t.height>size*1.9) out.push(`broken line ${id(el)} "${text}"`)
          const b=el.closest('button,.intent,.health,.sealGrid')
          if (b && (t.left<box(b).left-1 || t.right>box(b).right+1 || t.top<box(b).top-2 || t.bottom>box(b).bottom+2)) out.push(`spills ${id(el)} "${text}"`)
        }
        const parts=['.life','.sealGrid','.intent','.artbar','.koiBar','.feedback','.spellbar'].flatMap(q=>[...hud.querySelectorAll(q)].map(el=>[q,box(el)])).filter(([,r])=>r.width && r.height)
        parts.forEach(([q,a],i)=>parts.slice(i+1).forEach(([k,c])=>{
          const x=Math.min(a.right,c.right)-Math.max(a.left,c.left), y=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)
          if (x>2 && y>2) out.push(`${q} and ${k} overlap ${Math.round(y)}px`)
        }))
        const hidden=box(document.querySelector('.ally')).bottom-box(hud.querySelector('.commands')).top
        if (hidden>4) out.push(`the panel covers ${Math.round(hidden)}px of the companion`)
        return out
      },[{...b,...extra},map,smallest])
      faults.push(...found.map(f=>`${width}x${height} ${name} ${mood}: ${f}`))
    }
    await context.close()
  }))
} finally { await browser.close() }
if (process.env.TIANJI_LIST) console.log(faults.join('\n'))
assert.equal(faults.length,0,faults.length+' faults, first '+faults.slice(0,5).join(' | '))
console.log(`PASS | ${engine} ${fights.length} kinds of fight can be read on ${sizes.length} phone sizes`)
