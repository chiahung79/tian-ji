// Match the exported forms exactly. Physical devices and consent still need an observer.
import { deviceTests, deviceTypes, pilotSummary } from './rules.mjs'

export function evaluateEvidence(records,build,classic) {
  const devices=records.filter(r=>r?.format==='tianji-device-1')
  const trials=records.filter(r=>r?.format==='tianji-pilot-2')
  const old=records.filter(r=>r?.format==='duchuan-review-1')
  const summary=pilotSummary(trials)
  const passes=deviceTypes.slice(1).map(name=>{
    const rows=devices.filter(row=>row.device===name)
    const row=rows[0]
    return rows.length===1 && row.build===build && Object.keys(row).length===4 &&
      Array.isArray(row.checks) && row.checks.length===deviceTests.length &&
      deviceTests.every((label,i)=>{
        const pair=row.checks[i]
        return Array.isArray(pair) && pair.length===2 && pair[0]===label && pair[1]==='通過'
      })
  })
  const review=old[0]
  const counts=['first','cause','resume','replay','loss']
  const valid=old.length===1 && review.build===classic && Object.keys(review).length===10 &&
    review.players===8 && counts.every(k=>Number.isInteger(review[k]) && review[k]>=0 && review[k]<=8)
  return {
    '紀錄類型與批次':records.length===devices.length+trials.length+old.length &&
      devices.length===2 && trials.length===5 && old.length===1,
    'iPhone Safari':passes[0],
    'Android Chrome':passes[1],
    '照夜行五人試走':!!summary?.complete && summary.passed>=4 && trials[0].build===build,
    '渡川實機預試與介紹短測':valid && review.devices===true && review.intro===true,
    '渡川八人試玩':valid && review.first>=7 && review.cause>=6 && review.resume>=7 && review.replay>=4 && review.loss===0,
  }
}
