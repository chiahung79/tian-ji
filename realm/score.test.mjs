import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pieces, notes, tuneAt, effects } from './score.mjs'

const maps={
  village:[0,2,5,15,17,22,26,28],
  valley:[1,7,9,10,13,14],
  snow:[3,4,19,20,23,24,25,29],
  palace:[6,8,16,18,21,27],
  inn:[11],lantern:[12],
}
test('every place plays the tune approved for it, and the two recorded tracks stay where they were',()=>{
  assert.equal(tuneAt.length,30)
  for (const [tune,places] of Object.entries(maps))
    assert.deepEqual(tuneAt.flatMap((t,i)=>t===tune?[i]:[]),places,tune)
})
test('six composed tunes keep every note inside the loop and inside the range of the instruments',()=>{
  assert.deepEqual(Object.keys(pieces).sort(),['battle','home','palace','snow','valley','village'])
  for (const [id,piece] of Object.entries(pieces)) for (const pass of [0,1]) for (const roll of [0,.5,.999]) {
    const list=notes(piece,()=>roll,pass), end=piece.bars*240/piece.bpm
    assert.ok(list.length>100,id)
    for (const n of list) {
      assert.ok(n.t>=0 && n.t<end+.01,id+' starts a note outside the loop')
      assert.ok(n.s>0 && n.v>0 && n.v<=1.5,id+' has a silent or oversized note')
      assert.ok(n.m===0 || (n.m>=28 && n.m<=100),id+' leaves the instrument range')
    }
    assert.deepEqual(list.map(n=>n.t),list.map(n=>n.t).sort((a,b)=>a-b),id)
  }
})
test('a second time through is arranged differently, so a long stay does not loop one recording',()=>{
  const shape=(piece,pass)=>notes(piece,()=>.5,pass).map(n=>n.i+n.m+'@'+n.t).join()
  for (const id of ['home','village','battle','valley','snow','palace'])
    assert.notEqual(shape(pieces[id],0),shape(pieces[id],1),id)
})

test('fight sounds answer at once, end soon and stay in the key of the battle tune',()=>{
  const scale=[9,0,2,4,7] // A minor pentatonic, the notes the battle tune is built from.
  for (const [name,parts] of Object.entries(effects)) {
    assert.ok(Math.min(...parts.map(p=>p.at))<=.03,name+' comes late')
    // Only the end of a fight may ring on.
    assert.ok(Math.max(...parts.map(p=>p.at+p.d))<=(name==='calm'?2.2:1.3),name+' is still sounding in the next move')
    for (const p of parts) {
      assert.ok(p.v>0 && p.d>0,name)
      if (p.m!==undefined) assert.ok(scale.includes(p.m%12),name+' clashes with the music')
    }
  }
  const shapes=Object.values(effects).map(parts=>JSON.stringify(parts))
  assert.equal(new Set(shapes).size,shapes.length,'two effects sound the same')
})
