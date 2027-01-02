// Opens the covers, the maps, the panels and every kind of fight on phone-sized screens, and the fights on tablets too. Checks that the words can be read, never what a fight scores.
import { chromium, firefox, webkit } from '@playwright/test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { duel, starDuel, harvestDuel, flightDuel, towerDuel, bridgeDuel, fresh, omen } from './rules.mjs'
import { afterMoon } from './fixture.mjs'

const engine=process.env.TIANJI_ENGINE || 'chromium'
const smallest=12, longest=3
// What the pictures of a panel may weigh together when it opens, in kilobytes. Four large scenes fit, a list drawn with large pictures does not.
const heaviest=2200, pictures=new URL('./art/',import.meta.url)
const weights=Object.fromEntries(readdirSync(pictures).map(name=>[name,Math.round(statSync(new URL(name,pictures)).size/1024)]))
const save=map=>{
  const s={...afterMoon(fresh()),map,silk:3,silkEnd:'織',peak:6,companion:'stag',reserve:'crane'}
  s.ranks=s.ranks.map(()=>3)
  s.lamps.marks=s.lamps.marks.map(()=>7)
  Object.assign(s.lamps,{won:true,end:'同',choices:[1,1,2]})
  Object.assign(s.forge,{met:true,end:'渡',gear:[4,4,5],style:1})
  Object.assign(s.forge.spring,{origin:'渡',stage:2,care:[10,10,10],end:'歸'})
  Object.assign(s.forge.frost,{origin:'歸',saved:7,stage:2,end:'驛'})
  Object.assign(s.forge.glaze,{origin:'驛',stage:2,end:'和',tiles:s.forge.glaze.tiles.map(row=>row.map(()=>0))})
  for (const [name,end] of Object.entries({bridge:'岸',tower:'舟',flight:'家',harvest:'留',orbit:'守'})) Object.assign(s[name],{gear:1,found:7,end,book:[end]})
  s.harvest.origin='和'
  s.orbit.origin='留'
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

// The same moment one and two rounds before a blow that needs strength saved up, in the tenth round or later.
const foretold=b=>[1,2].flatMap(ahead=>{
  const round=[9,10,11,12,13,14,15,16].find(round=>omen({...b,round})?.ahead===ahead)
  return round ? [['foretold '+ahead,{cooldown:0,round}]] : []
})
assert.equal(fights.flatMap(([,,b])=>foretold(b)).length,24,'twelve fights have such a blow')

// Every command the game knows. Those that write files, sign in or time a trial are other suites' work.
const commands=[...new Set([...readFileSync(new URL('./game.mjs',import.meta.url),'utf8').matchAll(/^ +case '([a-zA-Z]+)'/gm)].map(m=>m[1]))]
  .filter(cmd=>!/export|backup|rescue|vault|pilot|share|print|reload|load|restore|reset|erase|import|home|full|classic|card/i.test(cmd))
  .concat('reset','pilot') // These two only ask.
const nights=['starwatch','harvest','flight','tower','bridge','glaze','frost','spring','forge',true]

// The game keeps its functions to itself. The test page gets doors to its screens and nothing else.
const door='function fight(encounter) {', html=readFileSync(new URL('./dist/index.html',import.meta.url),'utf8')
assert.equal(html.split(door).length,2)
const page=html.replace(door,'window.meet=(b,map)=>{s={...s,map,sound:false};play=true;fight(b)}\n'
  +'window.at={command(cmd){if(battle)leaveBattle();command(cmd)},points:()=>objects.map(o=>o.id),touch:interact,cover,home,start,put(x){s=structuredClone(x);official=legacy=null},panel:()=>panel}\n'+door)
// All words on show under an element, each with the size it has on the glass once scaling is counted.
const words=()=>{
  window.words=root=>{
    const out=[], walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
    while (walk.nextNode()) {
      const el=walk.currentNode.parentElement, r=document.createRange(), style=getComputedStyle(el)
      r.selectNodeContents(walk.currentNode)
      const t=r.getBoundingClientRect(), text=walk.currentNode.data.trim(), svg=el.closest('svg')
      if (!text || !t.width || style.visibility==='hidden') continue
      let scale=svg?svg.getScreenCTM().a:1
      if (!svg) for (let e=el;e;e=e.parentElement) {
        const m=new DOMMatrix(getComputedStyle(e).transform)
        scale*=Math.hypot(m.a,m.b)
      }
      out.push({el,node:walk.currentNode,text,t,size:Math.round(parseFloat(style.fontSize)*scale*10)/10})
    }
    return out
  }
}
const browser=await ({chromium,firefox,webkit}[engine]).launch(), faults=[], opened=new Set()
const sizes=[[320,568],[360,740],[390,844],[430,932],[568,320],[740,360],[844,390]]
const tablets=[[768,1024],[820,1180],[1024,768],[1180,820],[1366,768]]
try {
  const visit=async([width,height])=>{
    const context=await browser.newContext({viewport:{width,height},hasTouch:true,reducedMotion:'reduce',bypassCSP:true}), p=await context.newPage()
    p.on('pageerror',e=>faults.push(e.message))
    // Words only. This check runs every command and changes places hundreds of times without a pause, so each tune would start
    // before the last one is cleared away. That once filled the memory of a whole computer.
    await p.addInitScript(()=>{ delete window.AudioContext })
    await p.route('**/*',route=>route.request().url().endsWith('/realm/')?route.fulfill({contentType:'text/html',body:page}):route.abort())
    await p.addInitScript(words)
    await p.goto('http://localhost/realm/')
    if (!tablets.some(([w])=>w===width)) {
      const seen=await p.evaluate(({commands,nights,saves,smallest,longest,heaviest,weights})=>{
        const out=new Set(), panels=new Set(), $=q=>document.querySelector(q), box=el=>el.getBoundingClientRect()
        const cross=(a,c)=>Math.min(a.right,c.right)-Math.max(a.left,c.left)>1 && Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>1
        const read=(root,where)=>{
          for (const {el,node,text,t,size} of window.words(root)) {
            if (size<smallest) out.add(`${where}: ${size}px "${text}"`)
            // A thumb that rests on a word must not pick it up. What a player writes stays theirs to select.
            if (getComputedStyle(el).webkitUserSelect!=='none' && !el.closest('textarea')) out.add(`${where}: a long press selects "${text}"`)
            for (const {0:count,index} of node.data.matchAll(/\d+\s\/\s\d+/g)) {
              const r=document.createRange()
              r.setStart(node,index)
              r.setEnd(node,index+count.length)
              if (box(r).height>size*1.9) out.add(`${where}: "${count}" is split over two lines`)
            }
            if (!el.closest('#world') && (t.left<-1 || t.right>innerWidth+1)) out.add(`${where}: off screen "${text}"`)
          }
        }
        // Labels that share a row, a ring or a corner must stay inside their own button and clear of the next one.
        // Stories may run on. A rule or a note that takes more than a few lines has to be broken up.
        const crammed=where=>{
          if (innerWidth!==390 || $('dialog').classList.contains('dialogue')) return
          for (const el of $('dialog').querySelectorAll('p,small,dd,li,.sheet>div')) {
            if (el.querySelector('p,small,dd,li,div,button,b,h3')) continue
            const r=document.createRange(), style=getComputedStyle(el)
            r.selectNodeContents(el)
            const lines=Math.round(box(r).height/parseFloat(style.lineHeight))
            // A short text beside a picture may wrap more often.
            if (lines>longest && el.textContent.trim().length>60) out.add(`${where}: ${lines} lines in one block "${el.textContent.trim().slice(0,30)}"`)
          }
        }
        const handy=where=>{
          if (innerWidth!==390) return
          for (const b of $('dialog').querySelectorAll('button')) {
            const {width,height}=box(b)
            if (width && Math.min(width,height)<24) out.add(`${where}: a finger misses "${b.innerText.trim()}", ${Math.round(width)} by ${Math.round(height)}px`)
          }
        }
        const light=where=>{
          if (innerWidth!==390) return
          const art=new Set()
          for (const el of $('dialog').querySelectorAll('*')) if (el.checkVisibility()) for (const part of [null,'::before','::after'])
            for (const [,name] of getComputedStyle(el,part).backgroundImage.matchAll(/art\/([\w.]+)/g)) art.add(name)
          const sum=[...art].reduce((total,name)=>total+weights[name],0)
          if (sum>heaviest) out.add(`${where}: ${art.size} pictures of ${sum} KB`)
        }
        const apart=(root,q,where)=>{
          // The plate in the middle of the watch dial hides whatever lies under it, not just under its words.
          const labels=window.words(root).filter(({el})=>el.closest(q)).map(word=>word.el.matches('.watchDial b')?{...word,t:box(word.el)}:word)
          labels.forEach(({el,text,t,size},i)=>{
            const b=box(el.closest(q))
            if (t.left<b.left-1 || t.right>b.right+1 || t.top<b.top-2 || t.bottom>b.bottom+2) out.add(`${where}: "${text}" leaves its button`)
            if (!el.matches('.watchDial b') && t.height>size*1.9 && getComputedStyle(el).writingMode==='horizontal-tb') out.add(`${where}: "${text}" breaks its line`)
            for (const other of labels.slice(i+1)) if (other.el.closest(q)!==el.closest(q) && cross(t,other.t)) out.add(`${where}: "${text}" runs into "${other.text}"`)
          })
        }
        const home=where=>{
          read($('#home'),where)
          apart($('#home'),'button',where)
          const title=box($('h1 .brush')), seal=box($('h1 span'))
          if (seal.left<title.right) out.add(`${where}: the seal covers the title by ${Math.round(title.right-seal.left)}px`)
          for (const {text,t} of window.words($('#home'))) if (t.top<-1 || t.bottom>innerHeight+1) out.add(`${where}: off screen "${text}"`)
        }
        const open=(cmd,where,go=window.at.command)=>{
          // Out of its place a command may have nothing to open. The count of panels below keeps this honest.
          try { go(cmd) } catch { return }
          if (!$('dialog').open || /undefined|NaN/.test($('dialog').innerText)) return
          const name=window.at.panel()
          panels.add(name)
          for (const el of $('dialog').querySelectorAll('input:not([type=file]),textarea')) if (getComputedStyle(el).webkitUserSelect==='none') out.add(`${where} ${name}: nothing can be selected in #${el.id}`)
          light(`${where} ${name}`)
          $('dialog').querySelectorAll('details').forEach(fold=>{ fold.open=true }) // Folded words get read as well.
          read($('dialog'),`${where} ${name}`)
          crammed(`${where} ${name}`)
          handy(`${where} ${name}`)
          apart($('dialog'),'.hourWheel button,.watchDial :is(b,button),.trailSteps span,.beasts button',`${where} ${name}`)
        }
        window.at.put(saves[0])
        for (let i=0;i<10;i++) { window.at.cover(i); home('cover '+(i+1)) }
        for (const night of nights) { window.at.cover(9,night); home('cover '+night) }
        for (const cmd of commands) for (const arg of ['','.0','.1']) {
          window.at.home()
          window.at.put(saves[0])
          open(cmd+arg,'home')
        }
        for (const s of saves) {
          window.at.home()
          window.at.put(s)
          window.at.start()
          const where='map '+s.map
          read(document.body,where)
          apart($('#hud'),'button,.location',where)
          const parts=['.location','.tools','#task','#side','#pad'].map(q=>[q,box($(q))]).filter(([,r])=>r.width && r.height)
          parts.forEach(([q,a],i)=>parts.slice(i+1).forEach(([k,c])=>{ if (cross(a,c)) out.add(`${where}: ${q} and ${k} overlap`) }))
          if (box($('#pad')).width && [...document.querySelectorAll('#hud kbd')].some(key=>box(key).width)) out.add(`${where}: a keyboard hint beside the joystick`)
          for (const id of window.at.points()) {
            window.at.home()
            window.at.put(s)
            window.at.start()
            open(id,where+' '+id,window.at.touch)
          }
          if (s.map%5===0 || s.map>27) for (const cmd of commands.filter(c=>!c.startsWith('preview'))) {
            window.at.put(s)
            open(cmd,where)
          }
        }
        window.at.home()
        return {out:[...out],panels:[...panels]}
      },{commands,nights,saves:Array.from({length:30},(_,map)=>save(map)),smallest,longest,heaviest,weights})
      faults.push(...seen.out.map(f=>`${width}x${height} ${f}`))
      seen.panels.forEach(name=>opened.add(name))
    }
    for (const [name,map,b] of fights) for (const [mood,extra] of [['fresh',{cooldown:0}],['resting',{cooldown:3,stagger:2}],...foretold(b)]) {
      const found=await p.evaluate(([b,map,smallest,wanted])=>{
        window.meet(b,map)
        const hud=document.querySelector('#fightHud'), out=[], box=el=>el.getBoundingClientRect(), id=el=>(el.closest('[data-do]')?.dataset.do.replace(/\d+/,'#') ?? '')+' '+el.tagName.toLowerCase()+(el.classList[0]?'.'+el.classList[0]:'')+' in '+(el.parentElement.classList[0] ?? el.parentElement.id)
        for (const {el,text,t,size} of window.words(hud)) {
          if (size<smallest) out.push(`${size}px ${id(el)}`)
          if (t.left<-1 || t.right>innerWidth+1 || t.top<-1 || t.bottom>innerHeight+1) out.push(`off screen ${id(el)} "${text}"`)
          if (el.matches('.life>span,.health b,.health small') && t.height>size*1.9) out.push(`broken line ${id(el)} "${text}"`)
          const b=el.closest('button,.omen,.intent,.health,.sealGrid')
          if (b && (t.left<box(b).left-1 || t.right>box(b).right+1 || t.top<box(b).top-2 || t.bottom>box(b).bottom+2)) out.push(`spills ${id(el)} "${text}"`)
        }
        // The row of arts is as wide as the panel. What counts is where its buttons end.
        const reach=el=>{ const all=[...el.children].map(box); return {left:Math.min(...all.map(r=>r.left)),right:Math.max(...all.map(r=>r.right)),top:Math.min(...all.map(r=>r.top)),bottom:Math.max(...all.map(r=>r.bottom)),width:1,height:1} }
        const parts=['.life','.sealGrid','.intent','.omen','.artbar','.koiBar','.feedback','.spellbar'].flatMap(q=>[...hud.querySelectorAll(q)].map(el=>[q,q==='.artbar'?reach(el):box(el)])).filter(([,r])=>r.width && r.height)
        parts.forEach(([q,a],i)=>parts.slice(i+1).forEach(([k,c])=>{
          if (k==='.omen' && q==='.intent' && c.left>=a.left) return // Its second line, where there is room for one.
          const x=Math.min(a.right,c.right)-Math.max(a.left,c.left), y=Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)
          if (x>2 && y>2) out.push(`${q} and ${k} overlap ${Math.round(y)}px`)
        }))
        if (!!hud.querySelector('.omen')!==wanted) out.push(wanted?'no word of the coming blow':'a word of a blow that is not due')
        const hidden=box(document.querySelector('.ally')).bottom-box(hud.querySelector('.commands')).top
        if (hidden>2) out.push(`the panel covers ${Math.round(hidden)}px of the companion`)
        return out
      },[{...b,...extra},map,smallest,!!omen({...b,...extra})])
      faults.push(...found.map(f=>`${width}x${height} ${name} ${mood}: ${f}`))
    }
    await context.close()
  }
  await Promise.all(sizes.map(visit))
  await Promise.all(tablets.map(visit))
} finally { await browser.close() }
if (process.env.TIANJI_LIST) console.log(faults.join('\n'))
assert.equal(faults.length,0,faults.length+' faults, first '+faults.slice(0,5).join(' | '))
assert.ok(opened.size>=120,'only '+opened.size+' panels were opened')
console.log(`PASS | ${engine} 20 covers, 30 maps, ${opened.size} panels and ${fights.length} kinds of fight can be read on ${sizes.length} phone sizes, the fights on ${tablets.length} larger ones too`)
