// Synthetic completed ninth volume shared by the migration journeys.
export function afterMoon(student) {
  const journey={...student,started:true,mirror:true,fox:true,fire:true,thunder:true,wolf:true,
    ending:'村',victories:12,tide:4,finale:'燈',honours:['燈'],peak:6,starlit:true,skyEnding:'路',skies:['路'],
    clock:3,gears:7,valve:'火',best:10,cityEnd:'晨',clocks:['晨'],mist:3,tiles:7,crossing:'舟',
    marshEnd:'圖',marshBook:['圖'],recordTurns:12,wind:3,kites:15,trails:[0,0,0,0,0,15,0,0,0,0,0],
    windBest:11,windEnd:'返',flights:['返'],sand:3,mirrors:15,map:12,x:835,y:769,
    sandBest:11,sandEnd:'名',caravans:['名'],ranks:[1,0,0,0,0,0,0,1,0,0,0],companion:'stag',reserve:'fox'}

  Object.assign(journey,{map:14,rain:3,rainEnd:'還',rains:['還'],drops:7,rainBest:12,victories:14})

  Object.assign(journey,{map:16,moon:3,moonEnd:'浮',moons:['浮'],beacons:7,moonBest:13,victories:16})
  return journey
}

// Completed pottery route, with no progress in the harvest chapter.
export function afterPottery(base) {
  const s={...afterMoon(base),map:27,x:756,y:734,patterns:15,silk:3,silkEnd:'織',silks:['織'],silkBest:14,
    victories:28,companion:'panda',bond:'金桂'}
  s.ranks[10]=3
  Object.assign(s.lamps,{won:true,best:14,found:7,choices:[1,1,2],end:'同',book:['同']})
  s.lamps.marks[0]=7
  Object.assign(s.forge,{met:true,style:1,gear:[4,4,5],clues:7,end:'渡',book:['渡'],floor:3,turns:27,best:[27,0]})
  s.forge.forms[10]=1
  Object.assign(s.forge.spring,{origin:'渡',seeds:7,stage:2,care:[10,10,10],end:'歸',book:['歸'],best:[12,0]})
  Object.assign(s.forge.frost,{origin:'歸',saved:7,stage:2,end:'驛',book:['驛'],best:[12,0]})
  Object.assign(s.forge.glaze,{origin:'驛',tiles:s.forge.glaze.tiles.map(row=>row.map(()=>0)),stage:2,song:true,end:'和',book:['和'],best:[13,0,0,0]})
  return s
}

// One irrigated channel and an archived ending at the foot of the observatory.
export function afterHarvest(base) {
  const s={...afterPottery(base),map:28,x:835,y:753}
  Object.assign(s.harvest,{origin:'和',found:1,gear:1,end:'留',book:['留'],wins:1,best:[7,0]})
  s.harvest.tiles[0]=[1,0,0,2,0,0,0,3,1]
  s.harvest.levels[10]=1
  return s
}
// Somebody who has passed the opening in this tab. Takes a page or a context, before its first visit.
export const inside=(target)=>target.addInitScript(()=>sessionStorage.setItem('tianji.zhaoye.1.opened','1'))
