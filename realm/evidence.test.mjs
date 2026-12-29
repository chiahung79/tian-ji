import test from 'node:test'
import assert from 'node:assert/strict'
import { deviceTests, deviceTypes } from './rules.mjs'
import { evaluateEvidence } from './evidence.mjs'

const build='0123456789abcdef'
const devices=deviceTypes.slice(1).map(device=>({
  format:'tianji-device-1',device,build,checks:deviceTests.map(name=>[name,'通過']),
}))
const trials=[...'ABCDE'].map(seat=>({
  format:'tianji-pilot-2',build,seat,times:[5,10,20,899],touch:true,portrait:true,
  landscape:false,help:1,rating:2,resume:true,elapsed:900,prompted:seat==='E',
}))
const review={format:'duchuan-review-1',build:'fixture',devices:true,intro:true,players:8,first:7,cause:6,resume:7,replay:4,loss:0}
const batch=[...devices,...trials,review]
const passes=rows=>Object.values(evaluateEvidence(rows,build,'fixture')).every(Boolean)
test('one complete synthetic batch at both thresholds reaches manual review',()=>{
  assert.ok(passes(batch))
  assert.ok(!passes([]))
  for (const row of batch) assert.ok(!passes(batch.filter(r=>r!==row)))
  for (const extra of [devices[0],trials[1],review,{},null]) assert.ok(!passes([...batch,extra]))
})
test('wrong builds, simulation, skipped checks, repeat seats and a fourth late player cannot qualify',()=>{
  for (const change of [
    b=>b[0].device=deviceTypes[0], b=>b[0].device=b[1].device, b=>b[1].checks.pop(),
    b=>b[1].checks[0][1]='未測', b=>b[1].checks[1]=b[1].checks[0],
    b=>b[0].build='old', b=>b[2].build='old', b=>b[2].elapsed=901,
    b=>b[2].seat='B', b=>b[3].resume=false, b=>b[3].prompted=true,
    b=>b[7].first=6, b=>b[7].cause=5, b=>b[7].resume=6, b=>b[7].replay=3,
    b=>b[7].loss=1, b=>b[7].intro=false, b=>b[7].devices=false, b=>b[7].players=7,
    b=>b[7].build='old', b=>b[7].extra=true, b=>b[7].first='7',
  ]) {
    const copy=structuredClone(batch)
    change(copy)
    assert.ok(!passes(copy),String(change))
  }
})
