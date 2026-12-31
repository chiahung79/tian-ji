import { test } from 'node:test'
import assert from 'node:assert/strict'
import { looks, gifts, duets, voices } from './motion.mjs'
import { effects } from './score.mjs'
import { pairArts, pets, gua, compassGua, elements, hours } from './rules.mjs'

// Picture numbers: the eleven companions in the order of `pets`, then opponents that never travel along.
const companions=[4,7,8,9,10,11,13,15,17,18,19], opponents=[20,21,22,23,24,25]

test('every figure in a fight has parts that sway, all inside its picture',()=>{
  for (const n of [0,1,2,3,...companions,...opponents]) {
    const {sway,chest}=looks[n]
    assert.ok(sway.length>0 && sway.length<=8,'picture '+n+' has '+sway.length+' parts')
    for (const [x,y,tx,ty,width,reach] of sway) {
      assert.ok([x,y,tx,ty].every(v=>v>=0 && v<=1),'picture '+n+' sways outside its edge')
      assert.ok(Math.hypot(tx-x,ty-y)>.04,'picture '+n+' has a part without length')
      assert.ok(width>0 && width<=.5 && reach>0 && reach<=.05,'picture '+n+' would tear')
    }
    assert.ok(chest[3]<=.015)
  }
})
test('each companion performs a signature move of its own that shows what the move does',()=>{
  // Matches the effects listed in `arts` in rules.mjs.
  const effects={4:['heal'],7:[],8:['gather'],9:['break'],10:['heal','gather'],11:[],13:['heal','gather'],15:['break'],
    17:['shield','gather'],18:['shield','break'],19:['heal','gather']}
  assert.deepEqual(Object.keys(gifts).map(Number).sort((a,b)=>a-b),companions)
  for (const n of companions) assert.deepEqual([...gifts[n].boons].sort(),[...effects[n]].sort(),'picture '+n)
  const styles=companions.map(n=>[gifts[n].move,gifts[n].ink,gifts[n].mark].join())
  assert.equal(new Set(styles).size,companions.length,'two companions look the same')
})

test('two companions that belong together show both emblems and what their bond brings',()=>{
  // Matches the effects listed in `pairArts` in rules.mjs.
  const brings={guard:['shield'],break:['break'],charge:['gather'],mist:['break','shield'],tide:['gather','shield'],stitch:['break','heal']}
  assert.deepEqual(Object.keys(duets).sort(),pairArts.map(a=>a.type).sort())
  for (const {type,pair} of pairArts) {
    const {on,boons}=duets[type]
    assert.deepEqual(Object.keys(on).map(Number).sort((a,b)=>a-b),pair.map(p=>companions[pets.indexOf(p)]).sort((a,b)=>a-b),type)
    assert.deepEqual([...boons].sort(),brings[type],type)
    // Protection is drawn on the hero, a broken stance on the opponent.
    if (boons.some(b=>b!=='break')) assert.ok(Object.values(on).includes('hero'),type)
    if (boons.includes('break')) assert.ok(Object.values(on).includes('foe'),type)
  }
})
test('every turn has a voice that fits it, and every voice exists',()=>{
  const calm={enemy:90,received:0,damage:20,gain:0}, all=v=>[...v.start,...v.hit,...v.back,...v.end]
  assert.ok(voices(5,calm,4,7).hit.includes('fire'))
  assert.ok(voices(2,calm,4,7).hit.includes('water'))
  assert.ok(voices(1,calm,4,7).hit.includes('bolt'))
  assert.deepEqual(all(voices(9,{...calm,damage:0,gain:55},4,7)),['heal'])
  assert.deepEqual(voices(5,calm,4,7).back,[],'an opponent that was stopped makes no sound')
  assert.equal(voices(5,{...calm,received:12},4,7).back.length,1)
  assert.deepEqual(voices(5,{...calm,enemy:0},4,7).end,['calm'])
  const arts=companions.map(n=>{
    const v=voices(15,calm,n,7)
    for (const boon of gifts[n].boons) assert.ok(v.hit.includes(boon),'picture '+n+' hides what its move does')
    return v.hit.join()
  })
  assert.ok(new Set(arts).size>=companions.length-1,'signature moves sound alike')
  const used=[...[-1,1,2,5,8,9,15,10,11,12,13,14].flatMap(id=>companions.flatMap(n=>[7,8,18].flatMap(foe=>
    [calm,{...calm,received:9},{...calm,enemy:0}].flatMap(b=>all(voices(id,b,n,foe)))))),...Object.values(duets).flatMap(d=>d.boons),'relay','land']
  for (const name of used) assert.ok(effects[name],name+' has no sound')
  for (const name of Object.keys(effects)) assert.ok(used.includes(name),name+' is never heard')
})

test('a move looks and sounds like what it is called, in every kind of fight',()=>{
  const calm={enemy:90,received:0,damage:20,gain:0}, of=id=>voices(id,calm,4,7).hit[0]
  const named={地:'gold',雷:'bolt',水:'water',澤:'water',山:'jade',火:'fire',風:'spirit',天:'star'}
  gua.forEach(([name,image],i)=>assert.equal(of(160+i),named[image],name))
  // The compass begins in the north and names its moves after the trigrams.
  compassGua.forEach((n,i)=>{ for (const set of [50,90]) assert.equal(of(set+i),named[gua[n][1]],gua[n][0]+'印') })
  const five={木:'leaf',火:'fire',土:'gold',金:'gold',水:'water'}
  elements.forEach((e,i)=>{ for (const set of [10,60,100]) assert.equal(of(set+i),five[e],e) })
  // The branches of the twelve hours belong to the five elements, and so do the four seasons.
  ;[...'水土木木土火火土金金土水'].forEach((e,i)=>assert.equal(of(140+i),five[e],hours[i]))
  ;[0,3,6,9].forEach((h,i)=>assert.equal(of(20+i),of(140+h),hours[h]))
  for (let i=0;i<24;i++) assert.equal(of(110+i),five['木火金水'[Math.floor(i/6)]],'solar term '+i)
  assert.ok([70,73,77].every(id=>of(id)==='moon') && [81,84,87].every(id=>of(id)==='silk') && [31,39].every(id=>of(id)==='jade') && of(42)==='spirit')
  assert.equal(of(-1),'gold') // The sword.
})
