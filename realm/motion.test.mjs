import { test } from 'node:test'
import assert from 'node:assert/strict'
import { looks, gifts } from './motion.mjs'

// Picture numbers: the eleven companions in the order of `pets`, then opponents that never travel along.
const companions=[4,7,8,9,10,11,13,15,17,18,19], opponents=[20,21,22,23,24,25]

test('every figure in a fight has parts that sway, all inside its picture',()=>{
  for (const n of [0,1,2,...companions,...opponents]) {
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
