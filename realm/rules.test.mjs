import test from 'node:test'
import assert from 'node:assert/strict'
import { afterPottery, afterHarvest } from './fixture.mjs'
import {
  cloudStep,
  fresh,
  usable,
  gua,
  inside,
  route,
  quest,
  stance,
  duel,
  turn,
  herbsCount,
  distance,
} from './rules.mjs'

const silkKeys=['orbit','harvest','flight','tower','bridge','bellStudy','bellReview','reflectionStudy','reflectionReview','watchStudy','watchReview','termStudy','termReview','forge','lamps','silk','patterns','silkBest','silkEnd','silks','silkStudy','silkReview','wefts','plan']
const moonKeys=[...silkKeys,'moon','beacons','moonEnd','moons','moonBest','moonStudy','moonReview']
const rainKeys=[...moonKeys,'rain','drops','ties','rainEnd','rains','rainBest']
const sandKeys = [...rainKeys,'phaseReview','hourReview','sand','mirrors','sandEnd','caravans','sandBest','compass','review','links']
const windKeys = [...sandKeys,'wind','season','kites','loop','windEnd','flights','windBest','trails','calendar','observations','pins']

test('trigram codes are read up from the base', () => {
  assert.deepEqual(
    gua.map((g) => g[0] + g[1]),
    ['坤地', '震雷', '坎水', '兌澤', '艮山', '離火', '巽風', '乾天'],
  )
})
test('paths connect every quest, herb and inscription without leaving the terrain', () => {
  const points = [
    [
      [792, 578],
      [807, 331],
      [505, 437],
      [1172, 425],
      [320, 660],
      [780, 261],
      [1219, 699],
      [1440, 365],
      [520, 630],
      [991, 373],
      [1002, 683],
      [1164, 524],
      [1100, 570], [704,556],
    ],
    [
      [807, 735],
      [838, 457],
      [424, 469],
      [1210, 459],
      [829, 791],
      [473, 590],
      [540, 539],
      [1090, 580],
      [813, 676],
    ],
    [
      [830,744], [990,598], [374,464], [1240,411], [830,317], [773,478],
      [830,798], [486,597], [1232,554], [523,330],
    ],
    [[820,766],[430,486],[448,633],[1182,490],[835,365],[820,805],[1024,652],[613,402]],
    [[830,774],[838,320],[739,460],[374,423],[830,810],[1228,475]],
    [[830,740],[1180,604],[520,532],[1110,475],[1190,530],[760,554],[840,409],[840,826],[432,690]],
    [[835,809],[727,500],[838,407],[364,480],[1264,470],[837,850]],
    [[782,720],[830,790],[1150,606],[383,510],[1290,513],[822,374],[830,865]],
    [[782,720],[830,795],[389,524],[1280,537],[736,548],[838,387],[830,858]],
    [[823,740],[1125,527],[824,496],[375,440],[1240,577],[515,620],[1180,397],[829,286],[822,849]],
    [[830,773],[840,423],[448,580],[1060,608],[831,848]],
    [[835,769],[1090,620],[394,482],[1265,512],[495,690],[834,372],[831,830],[820,526],[722,638]],
    [[838,768],[716,520],[385,518],[834,390],[820,840],[1255,530]],
    [[835,780],[1004,627],[834,422],[446,512],[1233,530],[471,706],[1225,695],[835,819]],
    [[835,780],[746,554],[835,412],[437,542],[1241,547],[835,815]],
    [[835,780],[644,674],[835,400],[383,534],[835,614],[1280,550],[835,814]],
    [[835,780],[894,645],[835,442],[389,533],[1260,531],[835,817]],
    [[835,780],[626,629],[831,433],[348,541],[674,514],[1298,540],[1114,705],[835,824]],
    [[835,780],[777,596],[832,412],[383,513],[1282,537],[835,821]],
    [[835,780],[753,506],[1090,591],[501,635],[1250,725],[835,820]],
    [[835,780],[531,630],[835,450],[348,549],[1265,571],[1075,723],[835,824]],
    [[835,780],[865,626],[835,481],[392,606],[1233,624],[835,825]],
    [[835,780],[580,638],[382,527],[1290,547],[1094,761],[835,450],[835,824]],
    [[835,780],[926,641],[718,478],[1288,565],[398,592],[835,824]],
    [[704,606],[562,463],[481,659],[1237,486],[1082,622],[911,381],[580,802]],
    [[773,709],[850,633],[385,512],[1300,491],[835,810]],
    [[790,655],[478,424],[553,609],[1276,436],[1124,593],[836,391],[835,820]],
    [[756,734],[876,585],[382,543],[835,444],[1354,541],[835,820]],
    [[835,753],[1210,555],[437,523],[1078,548],[616,535],[840,438],[825,853]],
    [[835,768],[379,525],[265,612],[810,450],[1285,490],[845,630],[1120,682],[835,850]],
  ]
  for (const [map, ps] of points.entries()) {
    for (const [x, y] of ps)
      for (const [a, b] of ps) {
        let prev = { x, y }
        const path = route(map, prev, { x: a, y: b })
        assert.deepEqual(path.at(-1), { x: a, y: b })
        for (const next of path) {
          const n = Math.ceil(distance(prev, next))
          for (let k = 0; k < n; k++)
            assert.ok(inside(map, prev.x + ((next.x - prev.x) * k) / n, prev.y + ((next.y - prev.y) * k) / n))
          prev = next
        }
      }
  }
})
test('clicking a pond snaps to the nearest reachable point', () => {
  for (const map of [0, 1, 2, 3, 4, 5, 6]) {
    const p = route(map, { x: 812, y: 468 }, { x: 1655, y: 925 }).at(-1)
    assert.ok(inside(map, p.x, p.y))
  }
})
test('invalid or inconsistent saves cannot be restored', () => {
  assert.ok(usable(fresh()))
  for (const patch of [
    { schema: 24 },
    { x: NaN },
    { x: 1658 },
    { fox: true },
    { garden: 2 },
    { fire: true },
    { lights: 4 },
    { chase: true },
    { marks: [2, 2] },
    { learned: [8] },
    { marks: null },
    { cards: [] },
    { cards: Array(8).fill(3) },
    { cards: Array(8).fill('字'.repeat(43)) },
    { ending: '山' },
    { note: '字'.repeat(1201) },
    { extra: 'no' },
  ]) {
    assert.equal(usable({ ...fresh(), ...patch }), false)
  }
})
test('the route follows progress regardless of seal order', () => {
  const s = fresh()
  for (const [patch, next] of [
    [{}, 'master'],
    [{ mirror: true }, 'spring'],
    [{ fox: true }, 'gate'],
    [{ map: 1, thunder: true }, 'flame'],
    [{ fire: true }, 'beast'],
    [{ wolf: true, victories: 1 }, 'exit'],
    [{ map: 0 }, 'gate'],
    [{ ending: '山' }, 'ferry'],
  ]) {
    Object.assign(s, patch)
    assert.equal(quest(s)[0], next)
    assert.ok(usable(s))
  }
})
test('the same herb never counts twice and a completed errand increases medicine', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(herbsCount), [0, 1, 1, 2, 1, 2, 2, 3])
  assert.equal(duel({ garden: 2 }).meds, 2)
  assert.equal(duel(fresh()).meds, 1)
})
test('correct counters negate attacks, build chi and end a replay battle', () => {
  for (const wolf of [false, true]) {
    let b = duel({ ...fresh(), wolf })
    while (b.enemy && b.round < 10) b = turn(b, b.chi === 2 ? 8 : stance(b)[2], '月白')
    assert.equal(b.hp, 100)
    assert.equal(b.enemy, 0)
    assert.equal(turn(b, 2, '月白'), null)
  }
})
test('fireflies and knots change combat, illegal commands do not spend a turn', () => {
  const start = duel({ ...fresh(), lights: 3, bond: '青竹' })
  assert.equal(start.chi, 1)
  assert.equal(turn(start, 8, '青竹'), null)
  assert.equal(turn(start, 9, '青竹'), null)
  const next = turn(start, -1, '青竹')
  assert.equal(next.hp, 91)
  assert.equal(next.chi, 2)
  assert.equal(turn(next, 8, '金桂').damage, 52)
  assert.equal(turn(next, 8, '月白').hp, 100)
  assert.equal(turn(next, 9, '月白').meds, 0)
})
test('missing a counter can lead to defeat, retry starts at full health', () => {
  let b = duel(fresh())
  while (b.hp) b = turn(b, stance(b)[2] === 5 ? 2 : 5, '青竹')
  assert.ok(b.enemy > 0)
  assert.equal(turn(b, 8, '青竹'), null)
  assert.equal(duel(fresh()).hp, 100)
})

test('a returning traveller keeps the old journey and gets an empty study record', async () => {
  const { loadJourney } = await import('./rules.mjs')
  const old = {
    schema: 1, map: 0, x: 792, y: 578, started: true, mirror: true, fox: true,
    fire: false, thunder: false, wolf: false, ending: '', herbs: 0, garden: 0,
    bond: '青竹', lights: 0, chase: false, marks: [2], learned: [2], note: '聽泉',
    sound: false, victories: 0, revision: 3,
  }
  assert.deepEqual(loadJourney(old), { ...fresh(), ...old, schema: 23, name: '', face: 0, lessons: [] })
  assert.equal(loadJourney({ ...old, name: '冒名' }), null)
  assert.equal(loadJourney({ ...old, schema: 3 }), null)
  assert.equal(old.schema, 1)
  const second = { ...old, schema: 2, name: '聽泉', face: 4, lessons: [0] }
  assert.deepEqual(loadJourney(second), { ...fresh(), ...second, schema: 23 })
  assert.equal(loadJourney({ ...second, seals: 8 }), null)
})

test('member details and learning stamps are validated before import', () => {
  const student = { ...fresh(), name: '流雲', face: 4, lessons: [1, 0] }
  assert.ok(usable(student))
  assert.ok(usable({ ...student, face: 9 }))
  assert.ok(usable({ ...student, face: 10 }))
  assert.ok(usable({ ...student, face: 11 }))
  for (const patch of [{ name: '字'.repeat(13) }, { name: 3 }, { face: 12 }, { lessons: [2,2] },
    { lessons: [3] }, { lessons: [null] }, { lessons: {} }, { revision: Number.MAX_SAFE_INTEGER }])
    assert.equal(usable({ ...student, ...patch }), false)
})

test('completing the academy and restoring the bell each grant one opening charge', () => {
  const s = { ...fresh(), lessons: [2, 0] }
  assert.equal(duel(s).chi, 0)
  s.lessons.push(1)
  assert.equal(duel(s).chi, 1)
  assert.equal(duel({ ...s, lights: 3 }).chi, 2)
})

test('only the three hidden river inscriptions earn the ferryman’s medicine', () => {
  const s = { ...fresh(), learned: [6, 3, 1] }
  assert.equal(duel(s).meds, 1)
  s.learned.push(0)
  assert.equal(duel(s).meds, 2)
  assert.equal(duel({ ...s, garden: 2 }).meds, 3)
})

test('only a traveller who has finished the story and lit all eight seals may call the wolf', () => {
  const end = { ...fresh(), started: true, mirror: true, fox: true, fire: true, thunder: true,
    victories: 1, wolf: true, ending: '山', seals: 8, companion: 'wolf' }
  assert.ok(usable(end))
  for (const patch of [{ ending: '' }, { seals: 7 }, { seals: 9 }, { seals: 0.5 }, { companion: 'enemy' },
    { map: 1, chase: true }])
    assert.equal(usable({ ...end, ...patch }), false)
  const wolf = turn(duel(end), 5, '月白')
  const fox = turn(duel({ ...end, companion: 'fox' }), 5, '月白')
  assert.equal(wolf.damage, fox.damage + 6)
  assert.equal(turn(duel(end), -1, '青竹').damage, 15)
})

test('the eight clues correspond to different trigrams and never skip a wrong guess', async () => {
  const { lightSeal } = await import('./rules.mjs')
  const solutions = [2, 5, 1, 6, 4, 3, 0, 7]
  for (const [index, answer] of solutions.entries()) {
    for (let i = 0; i < 8; i++) assert.equal(lightSeal(index, i), i === answer ? index + 1 : index)
  }
  assert.equal(lightSeal(8, 7), 8)
})

const island = () => ({ ...fresh(), started: true, mirror: true, fox: true, fire: true, thunder: true,
  victories: 1, wolf: true, ending: '村', map: 2, x: 830, y: 744 })

test('schema 3 saves continue at the ferry without inventing missing data', async () => {
  const { loadJourney } = await import('./rules.mjs')
  const s = { ...island(), map: 0, name: '雨', note: '船', seals: 8, companion: 'wolf' }
  const old = { ...s, schema: 3 }
  for (const k of [...windKeys,'mist','tiles','crossing','marshEnd','marshBook','recordTurns','square','awakened','teams','clock','gears','hour','blueprint','valve','studies','cityEnd','clocks','best','reserve','paths','coverIndex','peak','feathers','starlit','skyEnding','skies','cards','tide','finale','shells','ranks','studyRing','honours','title']) Reflect.deleteProperty(old, k)
  assert.deepEqual(loadJourney(old), s)
  assert.equal(loadJourney({ ...old, tide: 3 }), null)
  assert.equal(loadJourney({ ...old, map: 2 }), null)
  delete old.sound
  assert.equal(loadJourney(old), null)
})
test('the first ending determines which altar opens first and the second ending permits dragon travel', () => {
  const s = island()
  assert.ok(usable(s))
  assert.equal(quest(s)[0], 'keeper')
  s.tide = 1
  assert.equal(quest(s)[0], 'lotus')
  assert.equal(quest({ ...s, ending: '山' })[0], 'bell')
  for (const patch of [{ map: 3 }, { ending: '' }, { companion: 'dragon' }, { tide: 5 },
    { finale: '燈' }, { chase: true }, { shells: 8 }, { ranks: [0,1,0,0,0,0,0,0,0,0,0] }, { ranks: [4,0,0,0,0,0,0,0,0,0,0] },
    { studyRing: 1024 }, { title: '隨意' }, { honours: ['燈','燈'] }])
    assert.equal(usable({ ...s, ...patch }), false)
  assert.ok(usable({ ...s, tide: 4, victories: 2, finale: '燈', honours: ['燈'], companion: 'dragon' }))
})
test('generation and overcoming are different cycles, dragon armour uses the inverse relation', async () => {
  const { relation, tideWeak } = await import('./rules.mjs')
  assert.deepEqual(Array.from({length:10}, (_, n) => relation(n)), [1,2,3,4,0,2,3,4,0,1])
  let b = duel(island())
  for (let round = 0; round < 5; round++) {
    const weak = tideWeak(b)
    assert.equal(relation(weak + 5), stance(b)[2])
    const miss = turn(b, 10 + (weak + 1) % 5, '月白')
    assert.ok(miss.hp < b.hp)
    assert.equal(turn(b, 2, '月白'), null)
    b = turn(b, 10 + weak, '月白')
    assert.equal(b.hp, 100)
  }
  assert.equal(turn(duel(fresh()), 10, '月白'), null)
})
test('training spends finite rewards for the active spirit and changes battle', async () => {
  const { pearls, train } = await import('./rules.mjs')
  const s = island()
  assert.equal(pearls(s), 1)
  assert.ok(train(s))
  assert.equal(train(s), false)
  assert.deepEqual(s.ranks, [1,0,0,0,0,0,0,0,0,0,0])
  assert.equal(usable({ ...s, ranks: [2,0,0,0,0,0,0,0,0,0,0] }), false)
  assert.ok(duel(s).guard > duel(island()).guard)
  s.shells = 7
  assert.equal(pearls(s), 3)
  assert.ok(train(s))
  assert.ok(train(s))
  assert.equal(train(s), false)
  assert.ok(usable(s))
})

const summit = () => ({ ...island(), tide:4, victories:4, finale:'燈', honours:['燈'], map:3 })
test('volume two saves keep their progress and gain an empty fourth bond', async () => {
  const { loadJourney } = await import('./rules.mjs')
  const current = { ...summit(), map:2, companion:'dragon', ranks:[1,0,3,0,0,0,0,0,0,0,0], note:'歸潮' }
  const old = { ...current, schema:4, ranks:[1,0,3] }
  for (const k of [...windKeys,'mist','tiles','crossing','marshEnd','marshBook','recordTurns','square','awakened','teams','clock','gears','hour','blueprint','valve','studies','cityEnd','clocks','best','reserve','paths','coverIndex','peak','feathers','starlit','skyEnding','skies']) Reflect.deleteProperty(old,k)
  assert.deepEqual(loadJourney(old), current)
  for (const patch of [{ peak:1 }, { map:3 }, { ranks:[1,0,3,0] }, { companion:'bird' }])
    assert.equal(loadJourney({ ...old, ...patch }), null)
})
test('snow pass follows the previous ending and gates the summit and secret ending', () => {
  const s = summit()
  assert.ok(usable(s))
  assert.equal(quest({ ...s, peak:1 })[0], 'maple')
  assert.equal(quest({ ...s, peak:1, finale:'潮' })[0], 'ice')
  for (const patch of [{ map:4 }, { peak:5 }, { feathers:8 }, { ranks:[0,0,0,1,0,0,0,0,0,0,0] }, { companion:'bird' },
    { peak:6, starlit:true, skyEnding:'信', skies:['信'] }, { skies:['天','天'] }, { skies:['風'] }])
    assert.equal(usable({ ...s, ...patch }), false)
  assert.ok(usable({ ...s, peak:6, starlit:true, skyEnding:'信', skies:['信'], feathers:7, companion:'bird' }))
})
test('two counters open one double strike and a storm changes the attack pattern', () => {
  let b = duel(summit())
  const first = stance(b)
  for (let i=0; i<2; i++) b = turn(b, stance(b)[2], '月白')
  assert.equal(b.stagger, 2)
  b = turn(b, 8, '月白')
  assert.equal(b.damage, 88)
  assert.equal(b.stagger, 0)
  assert.equal(b.hp, 100)
  assert.ok(stance(b)[3] > first[3])
  assert.equal(stance(b)[1], '暴雪')
})
test('active arts require training, have distinct effects and recharge in three turns', () => {
  const use = (b) => turn(b,15,'月白')
  const b = duel({ ...summit(), map:4 })
  assert.equal(use(b), null)
  const trained = { ...b, hp:50, rank:1 }
  let fox = use(trained)
  assert.equal(fox.hp,85)
  assert.equal(use({ ...trained, companion:'dragon' }).chi, 2)
  assert.equal(use({ ...trained, companion:'wolf' }).damage, 58)
  assert.equal(use({ ...trained, companion:'bird' }).stagger, 2)
  for (let i=0; i<3; i++) {
    assert.equal(use(fox), null)
    fox = turn(fox,stance(fox)[2],'月白')
  }
  assert.ok(use(fox))
})

const market = () => ({ ...summit(), peak:6, starlit:true, skyEnding:'路', skies:['路'],
  map:5, x:830,y:740, ranks:[1,0,2,1,0,0,0,0,0,0,0], companion:'dragon', reserve:'bird' })
test('a schema 5 journey keeps all four ranks and opens the city from the observatory',async () => {
  const { loadJourney } = await import('./rules.mjs')
  const now = { ...market(), map:4, reserve:'', note:'雲上來信' }
  const old = { ...now, schema:5, ranks:now.ranks.slice(0,4) }
  for (const k of [...windKeys,'mist','tiles','crossing','marshEnd','marshBook','recordTurns','square','awakened','teams','clock','gears','hour','blueprint','valve','studies','cityEnd','clocks','best','reserve','paths','coverIndex']) Reflect.deleteProperty(old,k)
  assert.deepEqual(loadJourney(old),now)
  assert.equal(quest(now)[0],'dial')
  for (const patch of [{clock:0},{ranks:now.ranks},{map:5},{companion:'qilin'},{face:10}])
    assert.equal(loadJourney({...old,...patch}),null)
})
test('the watch crosses midnight and awards only one pearl for all twelve branches', async () => {
  const { hourAt, hours, pearls } = await import('./rules.mjs')
  assert.equal(Array.from({length:24},(_,h)=>hours[hourAt(h)]).join(''),'子丑丑寅寅卯卯辰辰巳巳午午未未申申酉酉戌戌亥亥子')
  assert.equal(pearls({...fresh(),studies:4094}),0)
  assert.equal(pearls({...fresh(),studies:4095}),1)
})
test('the city gates, training and remembered endings reject invalid saves',()=>{
  const s = market()
  assert.ok(usable(s))
  for (const patch of [{reserve:'dragon'},{reserve:'wolf'},{reserve:'qilin'},{paths:[1,0,0,0,0,0,0,0,0,0,0]},
    {hour:12},{studies:4096},{gears:1},{blueprint:true},{map:6},{clock:2},{valve:'水'},
    {clocks:['晨','晨']},{clocks:['toString']},{coverIndex:11},{cityEnd:'晨'},{companion:'qilin'}])
    assert.equal(usable({...s,...patch}),false)
  const end = {...s,clock:3,gears:7,map:6,valve:'水',victories:6,best:10,clocks:['傳'],cityEnd:'傳'}
  assert.equal(usable(end),false)
  assert.ok(usable({...end,blueprint:true,companion:'qilin'}))
  assert.equal(quest({...s,clock:1,hour:3})[0],'wheel')
  assert.equal(quest({...s,clock:1,hour:3,gears:1})[0],'sundial')
})
test('one relay keeps the round, grants energy and swaps the active art and training', async () => {
  const { relay } = await import('./rules.mjs')
  const s = market()
  const b = turn(duel(s),15,'月白')
  const ally = relay(b)
  assert.equal(ally.round,b.round)
  assert.equal(ally.companion,'bird')
  assert.equal(ally.cooldown,0)
  assert.equal(turn(ally,15,'月白').stagger,2)
  assert.equal(relay(ally),null)
  assert.equal(s.companion,'dragon')
  assert.equal(relay({...duel(s),chi:0}).chi,1)
  assert.equal(relay({...duel(s),hp:0}),null)
  assert.equal(turn(duel({...s,paths:[0,0,1,0,0,0,0,0,0,0,0]}),21,'月白').damage,39)
  assert.equal(duel({...s,paths:[0,0,2,0,0,0,0,0,0,0,0]}).guard,6)
})
test('valves alter combat and the fourth bell requires a joint attack or art',()=>{
  const s = {...market(),map:6,clock:2,gears:7,victories:5}
  const fire = duel({...s,valve:'火'}), water = duel({...s,valve:'水'})
  assert.equal(stance(fire)[2],21)
  assert.equal(turn(fire,2,'月白'),null)
  assert.equal(turn(fire,21,'月白').damage,turn(water,21,'月白').damage+12)
  assert.equal(turn(fire,20,'月白').received,turn(water,20,'月白').received+16)
  const heavy = {...fire,round:3,chi:2}
  assert.equal(stance(heavy)[1],'碎鐘')
  assert.ok(turn(heavy,20,'月白').received>0)
  assert.equal(turn(heavy,8,'月白').received,0)
  assert.equal(stance({...heavy,round:5,enemy:100})[1],'逆轉')
  const q = turn(duel({...s,companion:'qilin',ranks:[0,0,0,1,1,0,0,0,0,0,0]}),15,'月白')
  assert.equal(q.chi,1)
})

const marsh = () => ({ ...market(),clock:3,gears:7,cityEnd:'晨',clocks:['晨'],best:9,
  valve:'火',map:7,victories:6,x:830,y:790 })
test('old city saves keep ranks and talents and cannot smuggle new progress into a migration', async () => {
  const {loadJourney} = await import('./rules.mjs')
  const now = {...marsh(),map:6,paths:[0,0,2,0,0,0,0,0,0,0,0]}
  const old = {...now,schema:6,paths:now.paths.slice(0,5),ranks:now.ranks.slice(0,5)}
  for(const k of [...windKeys,'mist','tiles','crossing','marshEnd','marshBook','recordTurns','square','awakened','teams']) Reflect.deleteProperty(old,k)
  assert.deepEqual(loadJourney(old),now)
  for(const patch of [{teams:[]},{square:1},{coverIndex:5},{paths:now.paths},{map:7},{face:11}])
    assert.equal(loadJourney({...old,...patch}),null)
})
test('the court requires two rubbings and the shared crossing requires the third',()=>{
  const m = marsh()
  assert.ok(usable(m))
  assert.equal(quest(m)[0],'sister')
  for(const patch of [{map:8},{tiles:1},{mist:2,tiles:3},{mist:1,tiles:4},{square:4},
    {teams:[null,['fox','fox','月白']]},{teams:[null,['tiger','','青竹']]},{awakened:['dragon']}])
    assert.equal(usable({...m,...patch}),false)
  const end = {...m,map:8,mist:3,tiles:7,crossing:'舟',recordTurns:12,victories:8,marshBook:['圖'],
    marshEnd:'圖',companion:'tiger',teams:[['tiger','dragon','金桂'],null]}
  assert.ok(usable(end))
  for(const patch of [{tiles:3},{recordTurns:0},{marshBook:['圖','圖']},{crossing:''},{marshEnd:''}])
    assert.equal(usable({...end,...patch}),false)
})
test('all eight lines of the Luo square total fifteen, including reflections', async()=>{
  const {aligned,luo,lines,lineSum,pearls} = await import('./rules.mjs')
  assert.equal(lines.length,8)
  assert.equal(aligned(luo),8)
  assert.equal(aligned([...luo].reverse()),8)
  assert.equal(lineSum(luo,[0,4,8]),15)
  assert.equal(aligned([9,4,2,3,5,7,8,1,6]),5)
  assert.equal(pearls({...fresh(),square:3}),1)
})
test('every formation offers exactly one answer, the mirror pairs sum to ten and moonfall needs a joint strike',async()=>{
  const {moves} = await import('./rules.mjs')
  const start=duel({...marsh(),map:8,crossing:'橋'})
  for(const enemy of [start.total,240]) for(let round=0;round<24;round++){
    const b={...start,round,enemy,chi:2}
    const [clue,skill,weak]=stance(b)
    const options=moves(b).map(m=>m[2])
    assert.equal(new Set(options).size,6)
    assert.ok(options.includes(weak))
    if(round%5===4) assert.equal(weak,8)
    else {
      const nums=clue.match(/\d+/g).map(Number)
      const total=nums.pop()
      assert.equal(total,skill==='照鏡'?10:15)
      assert.equal(weak-30+nums.reduce((a,n)=>a+n,0),total)
    }
    const wrong=options.slice(0,4).find(id=>id!==weak)
    assert.equal(turn(b,weak,'金桂').received,0)
    assert.equal(turn(b,wrong,'金桂').received-turn({...b,crossing:'舟'},wrong,'金桂').received,20)
    assert.equal(turn(b,weak,'金桂').damage-turn({...b,crossing:'舟'},weak,'金桂').damage,14)
  }
})
test('only the active third-rank finisher awakens, including after a relay',async()=>{
  const {awaken,relay}=await import('./rules.mjs')
  const s={...marsh(),reserve:'bird',ranks:[1,0,2,3,0,0,0,0,0,0,0]}
  const b={...duel(s),enemy:1}
  assert.equal(awaken(s,turn(b,15,s.bond)),false)
  assert.equal(awaken(s,turn(relay(b),stance(b)[2],s.bond)),false)
  const final=turn(relay(b),15,s.bond)
  assert.equal(awaken(s,final),true)
  assert.equal(awaken(s,final),false)
  assert.deepEqual(s.awakened,['bird'])
  assert.equal(turn(relay(duel(s)),15,s.bond).cooldown,2)
  assert.ok(usable(s))
})

const valley = () => ({ ...marsh(),mist:3,tiles:7,crossing:'舟',recordTurns:12,victories:8,marshBook:['圖'],
  marshEnd:'圖',companion:'tiger',map:9,x:823,y:740 })
test('a v7 moon gate save can continue without losing its party or memories', async()=>{
  const {loadJourney} = await import('./rules.mjs')
  const now = {...valley(),map:8,face:11,coverIndex:5,teams:[['tiger','dragon','金桂'],null]}
  const old = {...now,schema:7,paths:now.paths.slice(0,6),ranks:now.ranks.slice(0,6)}
  for (const k of windKeys) Reflect.deleteProperty(old,k)
  assert.deepEqual(loadJourney(old),now)
  assert.equal(quest(now)[0],'moonGate')
  for (const patch of [{map:9},{kites:0},{face:13},{coverIndex:6},{companion:'hare'}])
    assert.equal(loadJourney({...old,...patch}),null)
})
test('only the active spirit learns its own seasons, and each season grants just one pearl',async()=>{
  const {collectKite,pearls,relay} = await import('./rules.mjs')
  const s=valley()
  assert.ok(usable(s))
  assert.equal(collectKite(s,0),false)
  s.wind=1
  const before=pearls(s)
  for (const i of [2,0,3,1]) {
    s.season=i
    assert.equal(quest(s)[0],'kite'+i)
    assert.equal(collectKite(s,(i+1)%4),false)
    assert.ok(collectKite(s,i))
    assert.equal(collectKite(s,i),false)
    assert.ok(usable(s))
  }
  assert.equal(quest(s)[0],'cloudBridge')
  s.companion='fox'
  s.reserve='dragon'
  assert.ok(collectKite(s,1))
  assert.equal(pearls(s),before+4)
  assert.equal(duel(s).trail,2)
  assert.equal(relay(duel(s)).trail,0)
  for(const patch of [{calendar:0x1000000},{pins:[0,0]},{pins:[24]},{observations:Array(24).fill('x'.repeat(81))},
    {trails:[0,0,0,0,0,0,15,0,0,0,0]},{trails:Array(7).fill(0)},{windEnd:'遠'},{season:4},{loop:true},{wind:2},{map:10}])
    assert.equal(usable({...s,...patch}),false)
})
test('the sun advances in 15 degree steps, a complete calendar rewards study once',async()=>{
  const {terms,longitude,pearls} = await import('./rules.mjs')
  assert.equal(new Set(terms).size,24)
  assert.deepEqual(['春分','夏至','秋分','冬至'].map(t=>longitude(terms.indexOf(t))),[0,90,180,270])
  terms.forEach((_,i)=>assert.equal(longitude(i),(315+15*i)%360))
  const s=fresh()
  s.calendar=0x7fffff
  assert.equal(pearls(s),0)
  s.calendar |= 1<<23
  assert.ok(usable(s))
  assert.equal(pearls(s),1)
})
test('wind battle tracks the wheel, rewards familiar seasons and announces the sixth attack',async()=>{
  const {moves,forecast,seasons} = await import('./rules.mjs')
  const s={...valley(),map:10,wind:2,kites:15,victories:9,trails:[0,0,0,0,0,15,0,0,0,0,0]}
  assert.ok(usable(s))
  let b=duel(s)
  assert.equal(turn(b,41,s.bond).received,51)
  assert.equal(turn(b,41,s.bond).dial,1)
  assert.equal(turn(b,42,s.bond).damage-turn({...b,trail:0},42,s.bond).damage,12)
  assert.equal(forecast(b,5),-1)
  const borrowed=turn({...b,stagger:2},43,s.bond)
  assert.equal(borrowed.damage,(31+30+12)*2)
  assert.equal(borrowed.received,0)
  assert.equal(borrowed.chi,b.chi)
  assert.equal(turn(b,43,s.bond).received,51)
  assert.notEqual(forecast(b,1),forecast({...b,enemy:1},1))
  while(b.enemy) {
    const weak=stance(b)[2]
    if (weak!==8) assert.equal(moves(b)[weak-40][0],seasons[forecast(b)])
    b=turn(b,weak,s.bond)
    assert.equal(b.hp,100)
  }
  const healed=turn({...duel({...s,companion:'hare'}),rank:1,hp:68,chi:0},15,s.bond)
  assert.equal(healed.hp,93)
  assert.equal(healed.chi,2)
})

const oasisSave = ()=>({...valley(),wind:3,kites:15,victories:10,trails:[0,0,0,0,0,15,0,0,0,0,0],
  windEnd:'返',flights:['返'],windBest:14,map:11,x:835,y:769})
test('the v8 terrace upgrades to the caravan route with its stories, notes and spirits intact',async()=>{
  const {loadJourney}=await import('./rules.mjs')
  const s={...oasisSave(),map:10,pins:[5],face:13,companion:'hare',coverIndex:6}
  s.observations[5]='茶香'
  const old={...s,schema:8}
  for(const k of sandKeys) Reflect.deleteProperty(old,k)
  for(const k of ['trails','paths','ranks']) old[k]=old[k].slice(0,7)
  assert.deepEqual(loadJourney(old),s)
  assert.equal(quest(s)[0],'reel')
  for(const patch of [{face:15},{sand:1},{coverIndex:7},{companion:'stag'},{map:11},{trails:s.trails}])
    assert.equal(loadJourney({...old,...patch}),null)
  for(const patch of [{mirrors:1},{sand:2},{map:12},{sandEnd:'燈'},{caravans:['路','路']},{review:256},
    {links:[0]},{links:Array(28).fill(1)},{compass:-1},{windEnd:''},{companion:'stag'}])
    assert.equal(usable({...s,...patch}),false)
})
test('every mirror array has a unique path, and the hint repairs any wrong turn',async()=>{
  const {mirrorBoards,lightPath,mirrorHint}=await import('./rules.mjs')
  for(const [i,board] of mirrorBoards.entries()){
    assert.ok(!lightPath(i,board.start).solved)
    const all=Array.from({length:1<<board.tiles.length},(_,j)=>j)
    assert.equal(all.filter(m=>lightPath(i,m).solved).length,1)
    for(let mask of all){
      for(let j=0;j<board.tiles.length && !lightPath(i,mask).solved;j++) mask^=1<<mirrorHint(i,mask)
      assert.ok(lightPath(i,mask).solved)
      assert.deepEqual(lightPath(i,mask).points.at(-1),board.goal)
    }
  }
})
test('opposite bearings, clockwise turns and eclipses stay playable for all prior endings',async()=>{
  const {compassGua,bearings,moves,bearingAttack}=await import('./rules.mjs')
  assert.deepEqual(compassGua.map((n,i)=>gua[n][0]+bearings[i]),['坎北','艮東北','震東','巽東南','離南','坤西南','兌西','乾西北'])
  for(const windEnd of ['返','遠','環']){
    const s={...oasisSave(),windEnd,flights:[windEnd],loop:true,map:12,sand:2,mirrors:7,victories:11}
    assert.ok(usable(s))
    let b=duel(s)
    assert.equal(stance({...b,round:4})[2],8)
    assert.equal(bearingAttack({...b,enemy:3}).rotation,4)
    assert.equal(bearingAttack({...b,round:3}).rotation,2)
    while(b.enemy){
      const id=stance(b)[2]
      assert.ok(moves(b).some(a=>a[2]===id))
      b=turn(b,id,s.bond)
      assert.equal(b.hp,100)
      assert.ok(b.round<30)
    }
  }
})
test('a pair shares its stars when swapped and at three stars relay can heal once',async()=>{
  const {duos,duoIndex,deepen,relay}=await import('./rules.mjs')
  const s={...oasisSave(),map:12,sand:2,mirrors:7,victories:13,reserve:'dragon'}
  assert.equal(duos.length,55)
  s.ranks[5]=1
  const id=duoIndex(s)
  const weak=stance(duel(s))[2]
  const hit=()=>turn(duel(s),weak,s.bond).damage
  const before=hit()
  for(let i=0;i<3;i++) assert.ok(deepen(s))
  assert.equal(deepen(s),false)
  assert.equal(hit(),before+9)
  const open={...duel(s),stagger:2,chi:2}
  assert.equal(turn(open,8,s.bond).damage-turn({...open,link:0},8,s.bond).damage,2*(9+24))
  assert.ok(usable(s))
  const swapped={...s,companion:'dragon',reserve:'tiger'}
  assert.equal(duoIndex(swapped),id)
  const second=relay({...duel(swapped),hp:61})
  assert.equal(second.hp,81)
  assert.equal(relay(second),null)
  const stag=turn({...duel(s),rank:1,companion:'stag',meds:0},15,s.bond)
  assert.equal(stag.stagger,2)
  assert.equal(stag.meds,1)
})

test('schema 9 retains pending bearings, and accepts only bounded new review masks',async()=>{
  const {loadJourney}=await import('./rules.mjs')
  const current={...oasisSave(),review:129,note:'燈下'}
  const old={...current,schema:9}
  for (const k of rainKeys) Reflect.deleteProperty(old,k)
  for (const k of ['ranks','paths','trails','links']) old[k]=old[k].slice(0,k==='links'?28:8)
  delete old.phaseReview
  delete old.hourReview
  assert.deepEqual(loadJourney(old),current)
  assert.equal(loadJourney({...old,phaseReview:0}),null)
  assert.ok(usable({...current,phaseReview:1023,hourReview:4095}))
  for (const patch of [{hourReview:4096},{hourReview:-1},{phaseReview:1024},{phaseReview:0.5}])
    assert.equal(loadJourney({...current,...patch}),null)
})

test('rollback counts compare actual changes even if totals match',async()=>{
  const {rollbackCounts}=await import('./rules.mjs')
  const a={...fresh(),note:'風',pins:[3],marks:[2,4],flights:['返']}
  const b={...fresh(),note:'月',pins:[2],marks:[2,3],flights:['環']}
  a.cards[2]=b.cards[2]='河'
  a.observations[4]='春'
  a.cards[4]='山'
  assert.deepEqual(rollbackCounts(a,b),{notes:2,cards:1,collections:2,endings:1})
  assert.deepEqual(rollbackCounts(a,a),{notes:0,cards:0,collections:0,endings:0})
})

test('wrong counters point to the same lessons even after the boss changes direction',async()=>{
  const {missedLesson,tideWeak,relation}=await import('./rules.mjs')
  for (let round=0;round<8;round++) {
    const b={...duel(island()),round}
    const phase=missedLesson(b,10+(tideWeak(b)+1)%5)
    assert.equal(phase.field,'phaseReview')
    assert.equal(relation(phase.index),stance(b)[2])
    assert.equal(missedLesson(b,10+tideWeak(b)),null)
    const clock={...duel(market()),round}
    const expected=stance(clock)[2]-20
    assert.deepEqual(missedLesson(clock,20+(expected+1)%4),{field:'hourReview',index:expected*3})
  }
  const b={...duel({...oasisSave(),map:12}),round:3}
  assert.deepEqual(missedLesson(b,51),{field:'review',origin:1,rotation:2,target:3,index:3,chosen:1})
  for (const id of [8,9,15,53]) assert.equal(missedLesson(b,id),null)
  assert.equal(missedLesson({...b,round:4},52),null)
  assert.equal(missedLesson({...duel({...market(),map:6}),round:3},20),null)
})

test('all three pair arts work in either order, once, without a turn, and can defeat the stag',async()=>{
  const {relay,pets}=await import('./rules.mjs')
  for (const [a,b] of [['fox','hare'],['wolf','tiger'],['dragon','qilin']]) {
    for (const [companion,reserve] of [[a,b],[b,a]]) {
      const s={...oasisSave(),map:12,companion,reserve,sand:2,mirrors:7,seals:8,victories:15}
      s.ranks[pets.indexOf(reserve)]=1
      assert.ok(usable(s))
      let fight=relay({...duel(s),chi:0})
      assert.equal(fight.round,0)
      assert.equal(relay(fight),null)
      if (a==='fox') {
        assert.equal(fight.shield,40)
        const hit=turn(fight,52,s.bond)
        assert.equal(hit.shield,0)
        assert.equal(hit.received,8-fight.guard)
      } else if (a==='wolf') assert.equal(fight.stagger,2)
      else assert.equal(fight.chi,2)
      while(fight.enemy && fight.round<32) fight=turn(fight,stance(fight)[2],s.bond)
      assert.equal(fight.enemy,0)
      assert.equal(fight.hp,100)
    }
  }
})

const rainSave=()=>({...oasisSave(),map:13,sand:3,sandBest:10,sandEnd:'名',mirrors:15,caravans:['名'],victories:12})
test('v10 keeps the exact 28 bonds, notes and ranks and adds only empty new entries',async()=>{
  const {loadJourney,duoIndex}=await import('./rules.mjs')
  const old={...rainSave(),schema:10,map:12,seals:8,coverIndex:7,note:'聽泉',victories:60,
    ranks:Array(8).fill(1),paths:Array(8).fill(0),trails:[0,0,0,0,0,15,0,0],
    links:Array.from({length:28},(_,i)=>i%3+1)}
  for (const k of rainKeys) Reflect.deleteProperty(old,k)
  const next=loadJourney(old)
  assert.ok(next && usable(next))
  assert.equal(next.note,old.note)
  assert.deepEqual(next.links,[...old.links,...Array(27).fill(0)])
  const eight=['fox','wolf','dragon','bird','qilin','tiger','hare','stag']
  let index=0
  for (const [i,companion] of eight.entries())
    for (const reserve of eight.slice(i+1)) assert.equal(duoIndex({companion,reserve}),index++)
  for (const a of ['paths','trails','ranks']) assert.deepEqual(next[a],[...old[a],0,0,0])
  for (const patch of [{map:13},{links:next.links},{rain:1},{face:17},{coverIndex:8}])
    assert.equal(loadJourney({...old,...patch}),null)
})
test('three routes steer the waterworks and the first attack, with a fourth optional channel',async()=>{
  const {rainPath}=await import('./rules.mjs')
  assert.deepEqual([0,1,2,3].map(rainPath),[[0,1,2,4],[4,1,2,4,0],[3,4,1,0,2],[2,0,1,0,2,0]])
  for (const [i,sandEnd] of ['名','燈','路'].entries()) {
    const s={...rainSave(),rain:1,sandEnd,caravans:[sandEnd]}
    assert.ok(usable(s))
    assert.equal(quest(s)[0],'channel'+i)
    assert.equal(stance(duel(s))[2],[61,63,60][i])
    for (const patch of [{map:14},{drops:8},{ties:4},{rain:2,victories:14},{rainEnd:'還'},{companion:'crane'}])
      assert.equal(usable({...s,...patch}),false)
    const end={...s,map:14,rain:3,drops:7,rainBest:11,victories:14,rainEnd:'續',rains:['續']}
    assert.equal(usable(end),false)
    assert.ok(usable({...end,drops:15}))
  }
})
test('both rain fights can be won without taking damage including reversed flows and broken strings',async()=>{
  const {moves,missedLesson,rainAttack}=await import('./rules.mjs')
  for (const map of [13,14]) {
    const s={...rainSave(),map,rain:2,drops:7,victories:13}
    let b=duel(s)
    assert.equal(stance(b)[2],map===13?61:62)
    assert.equal(missedLesson(b,64).index,map===13?0:1)
    while (b.enemy && b.round<40) {
      const id=stance(b)[2]
      assert.ok(moves(b).some(m=>m[2]===id))
      assert.equal(id===8,map===14 && b.round%6===5)
      assert.equal(rainAttack(b).step<0,map===14 && b.enemy*2<=b.total)
      b=turn(b,id,s.bond)
    }
    assert.equal(b.enemy,0)
    assert.equal(b.hp,100)
  }
})
test('old bells reward the whole rain party, crane ward and relay protect in both orders',async()=>{
  const {relay,pearls}=await import('./rules.mjs')
  for (const [companion,reserve] of [['stag','crane'],['crane','stag']]) {
    const s={...rainSave(),map:14,rain:3,rainEnd:'還',rains:['還'],drops:7,victories:15,rainBest:12,
      companion,reserve,ranks:[0,0,0,0,0,0,0,1,1,0,0],ties:3}
    assert.ok(usable(s))
    assert.equal(pearls(s)-pearls({...s,ties:0}),2)
    assert.equal(duel(s).shield,20)
    assert.equal(duel({...s,map:12}).shield,0)
    assert.equal(duel(s).bonus,6)
    const b=relay(duel(s))
    assert.equal(b.shield,20)
    assert.equal(b.stagger,2)
    assert.equal(relay(b),null)
    if (reserve==='crane') assert.equal(turn(b,15,s.bond).shield,30)
  }
})

const portSave=()=>({...rainSave(),map:15,rain:3,drops:15,rainBest:16,rainEnd:'還',rains:['還'],victories:14})
test('v11 preserves the 36 existing pairs and cannot smuggle future rewards',async()=>{
  const {loadJourney,duoIndex,pets}=await import('./rules.mjs')
  const old={...portSave(),map:14,schema:11,seals:8,face:17,coverIndex:8,note:'聽雨',victories:60,
    links:Array(36).fill(1),ranks:Array(9).fill(1),paths:Array(9).fill(0)}
  old.trails=old.trails.slice(0,9)
  for (const k of moonKeys) Reflect.deleteProperty(old,k)
  const upgraded=loadJourney(old)
  assert.ok(usable(upgraded))
  assert.equal(upgraded.note,old.note)
  assert.deepEqual(upgraded.links,[...old.links,...Array(19).fill(0)])
  for (let i=0;i<9;i++) {
    if (i<8) assert.equal(duoIndex({companion:pets[i],reserve:'crane'}),28+i)
    assert.equal(duoIndex({companion:'turtle',reserve:pets[i]}),36+i)
  }
  for (const patch of [{map:15},{face:18},{coverIndex:9},{moons:[]},{links:upgraded.links}])
    assert.equal(loadJourney({...old,...patch}),null)
})
test('the inherited rain ending determines the first seal and opening attack',()=>{
  for(const [i,rainEnd] of ['還','藏','續'].entries()){
    const s={...portSave(),rainEnd,rains:[rainEnd],moon:1}
    assert.ok(usable(s))
    assert.equal(quest(s)[0],'dialMoon'+i)
    assert.equal(stance(duel(s))[2],[71,74,77][i])
    for(const patch of [{map:16},{moon:2},{beacons:8},{moonStudy:256},{moonReview:-1},{companion:'turtle'}])
      assert.equal(usable({...s,...patch}),false)
    const done={...s,map:16,moon:3,beacons:7,moonBest:12,victories:16,moonEnd:'渡',moons:['渡']}
    assert.equal(usable(done),false)
    assert.ok(usable({...done,beacons:15}))
  }
})
test('moon counters reverse at half health, spend three charges on a joint attack and log only genuine misses',async()=>{
  const {moves,moonAttack,missedLesson}=await import('./rules.mjs')
  for(const map of [15,16]){
    const s={...portSave(),map,moon:2,beacons:7,victories:15}
    let b=duel(s)
    assert.deepEqual(missedLesson(b,72),{field:'moonReview',index:1})
    while (b.enemy && b.round<40) {
      const id=stance(b)[2]
      assert.ok(moves(b).some(m=>m[2]===id))
      assert.equal(missedLesson(b,id),null)
      assert.equal(id===8,map===16 && b.round%5===4)
      assert.equal(moonAttack(b).step<0,map===16 && b.enemy*2<=b.total)
      const next=turn(b,id,s.bond)
      if(id===8) {
        assert.equal(b.swell,3)
        assert.equal(next.swell,0)
        assert.equal(next.shield,20)
        assert.equal(next.damage-turn({...b,swell:0},8,s.bond).damage,b.stagger===2?80:40)
      }
      b=next
    }
    assert.equal(b.enemy,0)
    assert.equal(b.hp,100)
  }
})
test('turtle scales its ward with rank and shares a charged shield with the dragon in either order',async()=>{
  const {relay}=await import('./rules.mjs')
  for(const rank of [1,2,3]){
    const s={...portSave(),moon:3,beacons:7,moonEnd:'沉',moons:['沉'],moonBest:15,victories:16,
      companion:'turtle',reserve:'dragon'}
    s.ranks[9]=rank
    assert.ok(usable(s))
    const art=turn(duel(s),15,s.bond)
    assert.equal(art.shield,25+5*rank)
    assert.equal(art.stagger,2)
    for (const party of [s,{...s,companion:'dragon',reserve:'turtle'}]) {
      const result=relay(duel(party))
      assert.equal(result.shield,30)
      assert.equal(result.chi,2)
    }
  }
})

const silkSave=()=>({...portSave(),map:17,moon:3,moonEnd:'渡',moons:['渡'],beacons:15,moonBest:14,victories:16})
test('v12 keeps every bond in place and cannot carry future gear or study fields',async()=>{
  const {loadJourney,duoIndex,pets}=await import('./rules.mjs')
  const old={...silkSave(),map:16,schema:12,seals:8,face:18,coverIndex:9,victories:60,
    links:Array(45).fill(1),ranks:Array(10).fill(1),paths:Array(10).fill(0)}
  old.trails=old.trails.slice(0,10)
  for (const k of silkKeys) Reflect.deleteProperty(old,k)
  const upgraded=loadJourney(old)
  assert.ok(usable(upgraded))
  assert.deepEqual(upgraded.links,[...old.links,...Array(10).fill(0)])
  for(let i=0;i<10;i++) assert.equal(duoIndex({companion:'panda',reserve:pets[i]}),45+i)
  for(const patch of [{map:17},{face:19},{coverIndex:10},{links:upgraded.links},...silkKeys.map(k=>({[k]:upgraded[k]}))])
    assert.equal(loadJourney({...old,...patch}),null)
})
test('the moon ending changes both the weaving route and first warp, without bypassing the fourth pattern',()=>{
  for(const [i,moonEnd] of ['浮','沉','渡'].entries()){
    const s={...silkSave(),moonEnd,moons:[moonEnd],silk:1}
    assert.ok(usable(s))
    assert.equal(duel(s).warp,1<<i)
    for(let j=0;j<3;j++){
      const next=(i+j)%3
      assert.equal(quest(s)[0],'loom'+next)
      s.patterns|=1<<next
    }
    assert.equal(quest(s)[0],'redBridge')
    for(const patch of [{map:18},{silk:2},{patterns:8},{silkReview:256},{silkStudy:256},{companion:'panda'},
      {plan:['academy','academy']},{plan:['unknown']},{plan:['academy','terms','trial','hours']}])
      assert.equal(usable({...s,...patch}),false)
    const end={...s,map:18,silk:3,silkBest:14,silkEnd:'織',silks:['織'],victories:18}
    assert.equal(usable(end),false)
    assert.ok(usable({...end,patterns:15}))
  }
})
test('silk counters rotate the warp, record only genuine misses and spend both spools once',async()=>{
  const {mend,moves,missedLesson,silkAttack}=await import('./rules.mjs')
  for(const map of [17,18]){
    const s={...silkSave(),map,silk:2,patterns:7,victories:17}
    let b=duel(s)
    const wrong=moves(b).find(m=>m[2]!==stance(b)[2])[2]
    assert.deepEqual(missedLesson(b,wrong),{field:'silkReview',index:stance(b)[2]-80})
    assert.equal(turn(b,wrong,s.bond).warp,wrong-80)
    while(b.enemy && b.round<40){
      const id=stance(b)[2]
      assert.equal(missedLesson(b,id),null)
      assert.equal(id===8,map===18 && b.round%5===4)
      const next=turn(b,id,s.bond)
      if(id===8){
        assert.equal(missedLesson(b,moves(b)[0][2]),null)
        assert.equal(b.spools,2)
        assert.equal(next.spools,0)
        assert.equal(next.damage-turn({...b,spools:0},8,s.bond).damage,b.stagger===2?92:46)
      } else {
        const change=silkAttack(b).change
        assert.ok((map===18 && b.enemy*2<=b.total?[3,5,6,7]:[1,2,4,7]).includes(change))
        assert.equal(next.warp,b.warp^change)
      }
      if(b.spools===2){
        const healed=mend({...b,hp:56})
        assert.equal(healed.hp,74)
        assert.equal(healed.shield,25)
        assert.equal(healed.round,b.round)
        assert.equal(mend(healed),null)
        assert.equal(mend({...b,shield:40}).shield,40)
      } else assert.equal(mend(b),null)
      b=next
    }
    assert.equal(b.enemy,0)
    assert.equal(b.hp,100)
    assert.equal(mend(b),null)
  }
})
test('ribbons apply to trained companions, unequipping preserves a valid save, and panda relays work both ways',async()=>{
  const {tieWeft,relay}=await import('./rules.mjs')
  const s={...silkSave(),silk:1,patterns:1,companion:'fox',reserve:''}
  s.ranks[0]=1
  assert.equal(tieWeft(s,10,1),false)
  assert.equal(tieWeft(s,0,2),false)
  const plain=duel(s)
  assert.equal(tieWeft(s,0,1),true)
  const id=stance(plain)[2]
  assert.equal(turn(duel(s),id,s.bond).damage-turn(plain,id,s.bond).damage,8)
  Object.assign(s,{map:18,silk:3,patterns:15,silkEnd:'織',silks:['織'],silkBest:13,victories:18})
  s.ranks[9]=s.ranks[10]=1
  for (const index of [9,10]) assert.equal(tieWeft(s,index,2),true)
  s.title='百衲衣'
  assert.ok(usable(s))
  assert.ok(tieWeft(s,0,0))
  assert.equal(s.title,'')
  assert.ok(usable(s))
  for(const [companion,reserve] of [['panda','turtle'],['turtle','panda']]){
    const b=duel({...s,companion,reserve})
    assert.equal(b.shield,18)
    const swap=relay({...b,hp:64,shield:0})
    assert.equal(swap.shield,18)
    assert.equal(swap.hp,89)
    assert.equal(swap.stagger,2)
    if(companion==='panda'){
      const art=turn({...b,hp:60},15,s.bond)
      assert.equal(art.hp,78)
      assert.equal(art.chi,2)
    }
  }
})

const quaySave=()=>({...silkSave(),map:19,silk:3,silkBest:12,patterns:15,silkEnd:'織',silks:['織'],victories:18})
test('schema 13 preserves plans and chapter history without importing new lamps or route flags',async()=>{
  const {loadJourney}=await import('./rules.mjs')
  const old={...quaySave(),map:18,plan:['terms','moonStudy','silkStudy'],schema:13}
  for(const k of ['orbit','harvest','flight','tower','bridge','bellStudy','bellReview']) Reflect.deleteProperty(old,k)
  Reflect.deleteProperty(old,'reflectionStudy')
  Reflect.deleteProperty(old,'reflectionReview')
  Reflect.deleteProperty(old,'watchStudy')
  Reflect.deleteProperty(old,'watchReview')
  Reflect.deleteProperty(old,'termStudy')
  Reflect.deleteProperty(old,'termReview')
  Reflect.deleteProperty(old,'forge')
  Reflect.deleteProperty(old,'lamps')
  const saved=loadJourney(old)
  assert.deepEqual(saved,{...old,schema:23,orbit:fresh().orbit,harvest:fresh().harvest,flight:fresh().flight,tower:fresh().tower,bridge:fresh().bridge,bellStudy:0,bellReview:0,reflectionStudy:0,reflectionReview:0,watchStudy:0,watchReview:0,termStudy:0,termReview:0,lamps:fresh().lamps,forge:fresh().forge})
  for(const patch of [{map:19},{lamps:saved.lamps},{plan:['lampLesson']}])
    assert.equal(loadJourney({...old,...patch}),null)
  for(const invalid of [null,{marks:null},{trip:1},{found:8},{course:256},{choices:[1,0,0]},
    {won:true},{end:'海',book:['海']},{book:['同','同']},{book:['岸','幻']},{marks:[1]},{hidden:true}])
    assert.equal(loadJourney({...saved,lamps:invalid && {...saved.lamps,...invalid}}),null)
  assert.equal(usable({...silkSave(),map:19}),false)
})
test('return visits train each companion independently and never repay or change a settled choice',async()=>{
  const {lampMaps,tendLamp,pearls,pets,guardLamp,relay}=await import('./rules.mjs')
  const s={...quaySave(),seals:8,companion:'panda',reserve:'fox'}
  s.ranks[0]=1
  const l=s.lamps, balance=pearls(s)
  for(const [i,map] of lampMaps.entries()){
    s.map=map
    l.trip=i+1
    assert.equal(quest(s)[0],'lampClue')
    assert.equal(tendLamp(s,1),false)
    l.found|=1<<i
    assert.equal(quest(s)[0],'lampKeeper')
    for(const id of pets){
      s.companion=id
      s.reserve=''
      assert.equal(tendLamp(s,2),true)
      assert.equal(tendLamp(s,1),false)
      assert.equal(tendLamp(s,2),false)
      assert.equal(quest(s)[0],'exit')
      assert.ok(usable(s))
    }
    assert.equal(pearls(s),balance+i+1)
  }
  l.trip=0
  Object.assign(s,{map:19,companion:'panda',reserve:'fox'})
  const b=duel(s)
  assert.equal(b.shield,30)
  const first=guardLamp(b)
  assert.equal(first.shield,66)
  assert.equal(first.round,0)
  assert.equal(guardLamp(first),null)
  assert.equal(guardLamp(relay(first)).shield,102)
  assert.equal(guardLamp({...b,hp:0}),null)
  assert.equal(guardLamp({...b,enemy:0}),null)
  assert.equal(guardLamp(duel(quaySave())),null)
})
test('two lamps unlock the whale while the shared crossing requires all three and a victory',async()=>{
  const {rollbackCounts}=await import('./rules.mjs')
  const s=quaySave()
  assert.equal(quest(s)[0],'boat')
  const l=s.lamps
  Object.assign(l,{choices:[1,1,0],found:3})
  l.marks[0]=3
  assert.equal(quest(s)[0],'whale')
  l.end='岸'
  l.book=['岸']
  assert.equal(usable(s),false)
  l.won=true
  l.best=11
  s.victories++
  assert.ok(usable(s))
  assert.equal(rollbackCounts(s,quaySave()).endings,1)
  l.end='同'
  l.book=['同']
  assert.equal(usable(s),false)
  l.choices[2]=2
  l.found=l.marks[0]=7
  assert.ok(usable(s))
})
test('direction puzzles and whale counters agree on the changed lines, including the second phase',async()=>{
  const {compassGua,lampPuzzle,whaleWave,missedLesson,moves,countBits}=await import('./rules.mjs')
  for(let i=0;i<8;i++) {
    const {origin,change}=lampPuzzle(i,i>=4)
    assert.equal(compassGua[origin]^change,compassGua[i])
  }
  for(const silkEnd of ['剪','留','織']){
    const s={...quaySave(),silkEnd,silks:[silkEnd]}
    Object.assign(s.lamps,{found:3,choices:[1,1,0],course:255})
    s.lamps.marks[0]=3
    let b=duel(s)
    const weak=stance(b)[2]
    assert.equal(turn(b,weak,s.bond).damage-turn({...b,glow:0},weak,s.bond).damage,8)
    while(b.enemy && b.round<40) {
      const id=stance(b)[2]
      assert.ok(moves(b).some(m=>m[2]===id))
      assert.equal(id===8,b.round%5===4)
      if(id!==8) {
        const {origin,change}=whaleWave(b)
        assert.equal(countBits(change)>1,b.enemy*2<=b.total)
        assert.equal(compassGua[origin]^change,compassGua[id-90])
        const wrong=moves(b).find(m=>m[2]!==id)[2]
        assert.deepEqual(missedLesson(b,wrong),{field:'silkReview',index:compassGua[id-90]})
      }
      assert.equal(missedLesson(b,id),null)
      b=turn(b,id,s.bond)
    }
    assert.equal(b.enemy,0)
    assert.equal(b.hp,100)
  }
})

function forgeSave() {
  const s={...quaySave(),map:21,victories:19,companion:'panda',reserve:'fox',bond:'金桂'}
  Object.assign(s.lamps,{won:true,best:14,found:7,choices:[1,1,2],end:'同',book:['同']})
  s.lamps.marks[0]=7
  s.ranks[0]=s.ranks[10]=3
  s.forge.met=true
  return s
}
test('schema 14 keeps the lantern ending but cannot import later gear, forms or courses',async()=>{
  const {loadJourney,gearOpen}=await import('./rules.mjs')
  const old={...forgeSave(),map:19,schema:14,plan:['lampLesson']}
  for(const k of ['orbit','harvest','flight','tower','bridge','bellStudy','bellReview']) Reflect.deleteProperty(old,k)
  Reflect.deleteProperty(old,'reflectionStudy')
  Reflect.deleteProperty(old,'reflectionReview')
  Reflect.deleteProperty(old,'watchStudy')
  Reflect.deleteProperty(old,'watchReview')
  Reflect.deleteProperty(old,'termStudy')
  Reflect.deleteProperty(old,'termReview')
  Reflect.deleteProperty(old,'forge')
  const save=loadJourney(old)
  assert.deepEqual(save,{...old,schema:23,orbit:fresh().orbit,harvest:fresh().harvest,flight:fresh().flight,tower:fresh().tower,bridge:fresh().bridge,bellStudy:0,bellReview:0,reflectionStudy:0,reflectionReview:0,watchStudy:0,watchReview:0,termStudy:0,termReview:0,forge:fresh().forge})
  for(const patch of [{forge:save.forge},{map:20},{plan:['forgeStudy']}])
    assert.equal(loadJourney({...old,...patch}),null)
  const s=forgeSave()
  assert.ok(usable(s))
  for(const patch of [{clues:8},{style:4},{gear:[2,0,0]},{gear:[0,4,1]},{hard:true},{floor:1},
    {best:[0,30]},{forms:[1]},{sets:[[1,1,1,4],null,null]},{master:true},{study:1024}])
    assert.equal(usable({...s,forge:{...s.forge,...patch}}),false)
  assert.equal(gearOpen(s.forge,2,4),false)
  assert.equal(gearOpen(s.forge,1,3),false)
  assert.equal(gearOpen(s.forge,0,1),true)
})
test('relics enable reversible forms for trained companions, including the reserve',async()=>{
  const {evolve,relay,badges}=await import('./rules.mjs')
  const s=forgeSave()
  assert.equal(evolve(s,10,1),false)
  s.forge.clues=1
  assert.equal(evolve(s,9,1),false)
  assert.equal(evolve(s,10,3),false)
  const b=duel(s)
  assert.ok(evolve(s,10,1) && evolve(s,0,2))
  const fire=duel(s)
  assert.equal(turn(fire,100,s.bond).damage-turn(b,100,s.bond).damage,6)
  assert.equal(turn(fire,15,s.bond).damage-turn(b,15,s.bond).damage,22)
  const frost=relay(fire)
  assert.equal(frost.form,2)
  assert.equal(frost.shield,25)
  assert.ok(badges(s).some(([name,earned])=>name==='雙相同行' && earned))
  s.title='雙相同行'
  assert.ok(evolve(s,10,0))
  assert.equal(s.title,'')
  assert.equal(s.ranks[10],3)
  assert.ok(usable(s))
})
test('gear and styles change damage, shield, energy, cooldown and the third counter',()=>{
  const s=forgeSave()
  const basic=duel(s)
  Object.assign(s.forge,{gear:[1,1,1],style:1})
  const b=duel(s)
  assert.equal(b.chi,Math.min(2,basic.chi+1))
  const strike=x=>turn(x,stance(x)[2],s.bond)
  assert.equal(strike(b).damage-strike(basic).damage,6)
  const chain=strike(strike(b))
  assert.equal(strike(chain).damage-strike({...chain,style:0}).damage,96)
  assert.equal(strike(chain).combo,0)
  assert.equal(turn(chain,15,s.bond).combo,0)
  const wall={...b,style:2}
  assert.equal(strike(wall).shield,9)
  assert.equal(turn(basic,102,s.bond).received-turn(wall,102,s.bond).received,12)
  const spirit=turn({...basic,style:3,blade:3},15,s.bond)
  assert.equal(spirit.cooldown,2)
  assert.equal(spirit.damage-turn(basic,15,s.bond).damage,50)
  assert.equal(turn({...basic,chi:2,coat:3},8,s.bond).shield,20)
  assert.equal(turn({...basic,hp:50,blade:1,charm:4},9,s.bond).damage,0)
})
test('reverse cycles include repeated steps and an available answer, and mistakes reach review',async()=>{
  const {moves,elements,missedLesson,furnacePlan}=await import('./rules.mjs')
  const chains=new Set()
  for(const hard of [false,true]) for(let level=0;level<3;level++) for(let round=0;round<12;round++) {
    const b={...duel(forgeSave()),round,level,hard,enemy:round<6?520:230}
    const [,skill,weak]=stance(b)
    const choices=moves(b).map(m=>m[2])
    assert.ok(choices.includes(weak))
    if(round%4===3) {
      assert.equal(weak,8)
      assert.equal(missedLesson(b,choices[0]),null)
      continue
    }
    const {chain,answer}=furnacePlan(b)
    chains.add(chain)
    const index=[...chain].reduce((n,step)=>(n+(step==='生'?1:2))%5,answer)
    assert.equal(skill,chain+' → '+elements[index])
    assert.equal(weak,100+answer)
    assert.equal(missedLesson(b,weak),null)
    assert.deepEqual(missedLesson(b,choices.find(n=>n!==weak)),
      {field:'phaseReview',index:answer+(chain[0]==='剋'?5:0)})
  }
  assert.deepEqual(chains,new Set(['生','剋','生剋','剋生','生生','剋剋']))
})
test('timeout cannot pay out, but a killing blow on the last turn counts exactly once',async()=>{
  const {finishFloor}=await import('./rules.mjs')
  const s=forgeSave()
  const b={...duel(s),round:15,chi:2}
  const lost=turn(b,8,s.bond)
  assert.ok(lost.expired && !lost.hp)
  assert.equal(finishFloor(s,lost),false)
  assert.equal(s.victories,19)
  const win=turn({...b,enemy:1},8,s.bond)
  assert.ok(!win.expired && finishFloor(s,win))
  assert.equal(finishFloor(s,win),false)
  assert.equal(s.victories,20)
  assert.equal(s.forge.turns,16)
  assert.ok(usable(s))
})
test('all three styles can clear both modes without the hard-only prize',async()=>{
  const {finishFloor,gearOpen,evolve}=await import('./rules.mjs')
  for(const style of [1,2,3]){
    const s=forgeSave(), f=s.forge
    Object.assign(f,{style,gear:[2,2,2],clues:7})
    s.paths[10]=1
    evolve(s,10,1)
    for(const hard of [false,true]){
      if(hard) Object.assign(f,{floor:0,turns:0,end:'渡',book:['渡'],hard,gear:[style===3?3:2,2,3]})
      for(let floor=0;floor<3;floor++){
        assert.ok(usable(s))
        let b=duel(s)
        while(b.hp && b.enemy) {
          const id=style===3 && b.stagger===2 && !b.cooldown?15:stance(b)[2]
          b=turn(b,id,s.bond)
          if(hard && b.round===1) assert.equal(b.shield,style===2?27:18)
        }
        assert.ok(finishFloor(s,b),'style '+style+' floor '+floor+' hard '+hard)
        assert.ok(gearOpen(f,floor,3))
        assert.ok(usable(s))
      }
      assert.equal(gearOpen(f,2,4),hard)
      assert.equal(f.best[Number(hard)],f.turns)
    }
  }
})

function brookSave() {
  const s={...forgeSave(),map:22,victories:22}
  Object.assign(s.forge,{clues:7,end:'渡',book:['渡'],floor:3,turns:27,best:[27,0]})
  return s
}
test('schema 15 preserves forge builds, and rejects premature seasons, courses and new gear',async()=>{
  const {loadJourney}=await import('./rules.mjs')
  const s={...brookSave(),map:21,plan:['forgeStudy']}
  s.forge.gear=[2,2,3]
  s.forge.sets[1]=[1,2,2,3]
  const old=structuredClone(s)
  old.schema=15
  delete old.orbit
  delete old.harvest
  delete old.flight
  delete old.tower
  delete old.bridge
  delete old.bellStudy
  delete old.bellReview
  delete old.reflectionStudy
  delete old.reflectionReview
  delete old.forge.glaze
  delete old.watchStudy
  delete old.watchReview
  delete old.forge.frost
  delete old.termStudy
  delete old.termReview
  delete old.forge.spring
  assert.deepEqual(loadJourney(old),s)
  for(const patch of [{map:22},{plan:['springStudy']},{termReview:1},{termStudy:1},{forge:s.forge}])
    assert.equal(loadJourney({...old,...patch}),null)
  for(const patch of [{map:23},{termStudy:0x1000000},{termReview:-1},{forge:{...s.forge,gear:[4,0,0]}}])
    assert.equal(usable({...s,...patch}),false)
  for(const patch of [{origin:'守'},{origin:3},{seeds:1},{book:['信']},{stage:1},{letter:true},
    {care:[0,0,0]},{seeds:7,origin:'渡',care:[-1,-1,11]},{best:[1,19]},{end:'信'}])
    assert.equal(usable({...s,forge:{...s.forge,spring:{...s.forge.spring,...patch}}}),false)
})
test('season wheel preserves the position in each season and links only missed answers to review',async()=>{
  const {seasonRiddle,moves,missedLesson,longitude,pearls}=await import('./rules.mjs')
  const s=brookSave()
  s.forge.spring.origin='斷'
  const b=duel(s), distinct=new Set()
  for(let round=0;round<24;round++){
    const current={...b,round}
    const [origin,label,weak]=stance(current)
    const source=round*5%24
    distinct.add(origin)
    assert.equal(weak-110,(source+({進一季:6,退一季:18,隔兩季:12})[label])%24)
    assert.equal((longitude(weak-110)-longitude(source)+360)%360,({進一季:90,退一季:270,隔兩季:180})[label])
    const choices=moves(current).slice(0,4).map(a=>a[2])
    assert.equal(new Set(choices).size,4)
    assert.ok(choices.includes(weak))
    assert.equal(seasonRiddle(source).answer,weak-110)
    assert.deepEqual(missedLesson(current,choices.find(i=>i!==weak)),{field:'termReview',index:source})
    for(const id of [weak,8,9,15]) assert.equal(missedLesson(current,id),null)
  }
  assert.equal(distinct.size,24)
  assert.equal(pearls({...s,termStudy:0xffffff}),pearls(s)+1)
  assert.equal(duel({...s,termStudy:0xffffff}).chi,Math.min(2,b.chi+1))
})
test('each seed unlocks only its named gear, and set bonuses follow the active loadout',async()=>{
  const {gearOpen,validBuild}=await import('./rules.mjs')
  const s=brookSave(), f=s.forge
  f.spring.origin='渡'
  f.spring.seeds=1
  assert.ok(gearOpen(f,0,4))
  assert.equal(gearOpen(f,1,4),false)
  assert.equal(gearOpen(f,2,5),false)
  assert.equal(validBuild(f,[1,4,4,5]),false)
  f.spring.seeds=7
  assert.ok(validBuild(f,[1,4,4,5]))
  const hit=b=>turn(b,stance(b)[2],s.bond)
  const bare=duel(s)
  f.gear=[4,0,0]
  const one=duel(s)
  f.gear=[4,4,0]
  const two=duel(s)
  f.gear=[4,4,5]
  const three=duel(s)
  assert.equal(hit(one).damage-hit(bare).damage,14)
  assert.equal(hit(two).damage-hit(one).damage,7)
  assert.equal(two.shield,33)
  assert.equal(hit({...three,stagger:2}).damage-hit({...two,stagger:2}).damage,32)
  assert.equal(turn(three,15,s.bond).damage-turn(two,15,s.bond).damage,16)
  assert.ok(usable(s))
})
test('feeding binds its bonus to the current pet, while the charged koi can guard or strike only once',async()=>{
  const {feedKoi,relay,koiArt}=await import('./rules.mjs')
  const s=brookSave()
  Object.assign(s.forge.spring,{origin:'渡',seeds:3})
  assert.ok(feedKoi(s,0))
  assert.equal(feedKoi(s,0),false)
  assert.equal(feedKoi(s,2),false)
  const b=duel(s)
  assert.equal(b.affinity,1)
  assert.equal(relay(b).affinity,0)
  assert.equal(koiArt(b,'strike'),null)
  const hit=x=>turn(x,stance(x)[2],s.bond)
  const charged=hit(hit(b))
  assert.equal(charged.ripple,2)
  const ward=koiArt({...charged,hp:60},'guard')
  assert.equal(ward.hp,66)
  assert.equal(ward.shield,17)
  assert.equal(koiArt(ward,'guard'),null)
  const strike=koiArt(charged,'strike')
  assert.equal(strike.round,charged.round)
  assert.equal(hit(strike).damage-hit(charged).damage,64)
  assert.equal(hit(strike).splash,0)
  assert.equal(duel({...s,map:21}).koi,1)
  assert.equal(duel({...s,map:19}).koi,0)
  assert.ok(usable(s))
})
test('two seeds open the bridge, all three and a letter unlock the reunion, and drought has a deadline',async()=>{
  const {finishSpring,koiArt,feedKoi,rollbackCounts}=await import('./rules.mjs')
  const s=brookSave(),p=s.forge.spring
  assert.equal(quest(s)[0],'miller')
  p.origin='渡'
  p.seeds=1
  assert.equal(quest(s)[0],'seed1')
  p.seeds=3
  assert.equal(quest(s)[0],'redBridge')
  const win=()=>{
    let b=duel(s)
    while(b.hp && b.enemy && b.round<50) {
      if(b.ripple===2) b=koiArt(b,'strike')
      b=turn(b,stance(b)[2],s.bond)
    }
    assert.ok(finishSpring(s,b))
    assert.ok(usable(s))
    return b
  }
  const shadow=win()
  assert.equal(finishSpring(s,shadow),false)
  s.map=23
  assert.equal(quest(s)[0],'koi')
  win()
  assert.equal(quest(s)[0],'tree')
  p.end='信'
  p.book=['信']
  assert.equal(usable(s),false)
  p.letter=true
  assert.equal(usable(s),false)
  p.seeds=7
  for(let i=0;i<3;i++) assert.ok(feedKoi(s,i))
  assert.ok(usable(s))
  s.forge.gear=[4,4,5]
  s.forge.style=1
  const last={...duel(s),round:17}
  const lost=turn(last,stance(last)[2],s.bond)
  assert.ok(lost.expired && !lost.hp)
  assert.equal(finishSpring(s,lost),false)
  assert.equal(p.best[1],0)
  const victory=win()
  assert.equal(finishSpring(s,victory),false)
  assert.equal(p.best[1],victory.round)
  assert.ok(p.best[1]<=18)
  assert.equal(rollbackCounts(s,brookSave()).endings,1)
})

function postSave() {
  const s={...brookSave(),map:24,victories:24}
  Object.assign(s.forge.spring,{origin:'渡',seeds:7,stage:2,care:[10,0,10],end:'歸',book:['歸'],best:[12,0]})
  return s
}
test('schema 16 keeps the spring collection and builds without granting snow gear or entry',async()=>{
  const {loadJourney}=await import('./rules.mjs')
  const s={...postSave(),map:23,plan:['springStudy']}
  s.forge.sets[0]=[2,4,4,5]
  const old=structuredClone(s)
  old.schema=16
  delete old.orbit
  delete old.harvest
  delete old.flight
  delete old.tower
  delete old.bridge
  delete old.bellStudy
  delete old.bellReview
  delete old.reflectionStudy
  delete old.reflectionReview
  delete old.forge.glaze
  delete old.watchStudy
  delete old.watchReview
  delete old.forge.frost
  assert.deepEqual(loadJourney(old),s)
  for(const patch of [{map:24},{plan:['watchLesson']},{watchStudy:0},{watchReview:1},{forge:s.forge}])
    assert.equal(loadJourney({...old,...patch}),null)
  for(const patch of [{map:25},{watchReview:4096},{watchStudy:-1},{forge:{...s.forge,gear:[5,0,0]}}])
    assert.equal(usable({...s,...patch}),false)
  for(const patch of [{origin:'信'},{saved:1},{stage:1},{mentors:[10,-1,-1]},{clue:true},
    {tracks:[1]},{end:'家'},{best:[12,17]},{book:['驛']},{origin:'歸',saved:7,mentors:[11,0,1]}])
    assert.equal(usable({...s,forge:{...s.forge,frost:{...s.forge.frost,...patch}}}),false)
})
test('watch dial wraps in both directions, counts a full course once and reviews only mistaken guesses',async()=>{
  const {watchRiddle,missedLesson,moves,pearls}=await import('./rules.mjs')
  const s=postSave()
  Object.assign(s.forge.frost,{origin:'歸',saved:1})
  const b=duel(s)
  for(const [i,expected] of [6,5,10,9,8,1,0,11,4,3,2,7].entries()){
    const q=watchRiddle(i)
    assert.equal(q.answer,expected)
    const current={...b,offset:i}
    assert.equal(stance(current)[2],140+expected)
    const choices=moves(current).slice(0,4).map(m=>m[2])
    assert.equal(new Set(choices).size,4)
    assert.ok(choices.includes(140+expected))
    assert.deepEqual(missedLesson(current,choices.find(id=>id!==140+expected)),{field:'watchReview',index:i})
    for(const id of [8,9,15,140+expected]) assert.equal(missedLesson(current,id),null)
  }
  const complete={...s,watchStudy:4095}
  assert.equal(pearls(complete),pearls(s)+1)
  assert.equal(duel(complete).heat,1)
})
test('rescues unlock individual equipment and transferable training follows the active spirit',async()=>{
  const {gearOpen,trainSnow,relay}=await import('./rules.mjs')
  const s=postSave()
  Object.assign(s.forge.frost,{origin:'歸',saved:1})
  assert.ok(gearOpen(s.forge,0,5))
  assert.ok(!gearOpen(s.forge,1,5))
  assert.ok(!trainSnow(s,1))
  const initial=duel(s)
  assert.ok(trainSnow(s,0))
  const trained=duel(s)
  const hit=b=>turn(b,stance(b)[2],s.bond)
  assert.equal(hit(trained).damage-hit(initial).damage,10)
  assert.equal(relay(trained).training[0],false)
  s.companion='fox'
  s.reserve='panda'
  s.forge.frost.saved=7
  for(const i of [0,1,2]) assert.ok(trainSnow(s,i))
  assert.deepEqual(s.forge.frost.mentors,[0,0,0])
  assert.equal(hit(duel(s)).shield,8)
  assert.deepEqual(relay(duel(s)).training,[false,false,false])
  assert.ok(usable(s))
})
test('heat gained on the storm turn prevents frostbite, spending it risks damage and armor mitigates it',()=>{
  const s=postSave()
  Object.assign(s.forge.frost,{origin:'歸',saved:7})
  s.forge.gear=[5,5,6]
  const b={...duel(s),round:3,chi:2}
  assert.equal(b.heat,1)
  const safe=turn(b,stance(b)[2],s.bond)
  assert.deepEqual([safe.heat,safe.frostbite],[0,0])
  const flare=turn({...b,heat:2},8,s.bond)
  assert.deepEqual([flare.heat,flare.frostbite,flare.shield],[0,21,9])
  assert.equal(flare.damage-turn(b,8,s.bond).damage,128)
  assert.equal(turn({...b,coat:0},8,s.bond).frostbite,45)
  assert.equal(turn({...b,enemy:1},8,s.bond).frostbite,0)
})
test('in a storm the claws and the cold never add up, and a wrong answer never costs less than the right one',async()=>{
  const {moves,frostWind}=await import('./rules.mjs')
  const at=(map,again)=>{
    const s={...afterHarvest(fresh()),map}
    if(!again)Object.assign(s.forge.frost,{end:''})
    return {...duel(s),hp:100,shield:0,coat:0,guard:0,style:0,form:0}
  }
  for(const start of [at(24),at(25),at(25,true)]){
    const round=[...Array(8).keys()].find(round=>frostWind({...start,round}).storm), claws=stance(start)[3]
    for(const heat of [0,1,2,3])for(const coat of [0,5])for(const guard of [0,40,60]){
      const b={...start,round,heat,coat,guard}, right=stance(b)[2], name=`${b.enemyName} heat ${heat} coat ${coat} guard ${guard}`
      const lost=move=>{const n=turn(b,move,'月白');return b.hp+b.shield-n.hp-n.shield}
      const cold=heat>1?0:coat===5?21:45
      const wrong=moves(b).map(m=>m[2]).filter(m=>m>=140 && m!==right)
      assert.equal(wrong.length,3)
      for(const move of wrong){
        assert.equal(lost(move),Math.max(claws-guard,cold,0),name)
        assert.ok(lost(move)>=lost(right),name)
        assert.ok(!turn(b,move,'月白').msg.includes('避雪') || cold===0,name)
        assert.ok(turn(b,move,'月白').hp>0,name+': one mistake from full health')
      }
    }
  }
})
test('the leopard is a little lighter at first meeting, the wolf and the whiteout stay as they were',()=>{
  const total=(map,end)=>{const s={...afterHarvest(fresh()),map};s.forge.frost.end=end;return duel(s).total}
  assert.deepEqual([total(24,''),total(25,''),total(25,'驛')],[760,1200,2100])
})
test('a defeat points at pearls only when somebody on the journey can still grow with them',async()=>{
  const {idlePearls,pets}=await import('./rules.mjs')
  const at=(ranks,victories,more)=>{const s={...fresh(),fox:true,victories,...more}; ranks.forEach((n,i)=>{s.ranks[pets.indexOf(['fox','dragon'][i])]=n}); return s}
  const dragon={finale:'燈'}
  assert.equal(idlePearls(fresh()),0,'nobody to train yet')
  assert.equal(idlePearls(at([0],0)),0,'no pearl')
  assert.equal(idlePearls(at([0],2)),2)
  assert.equal(idlePearls(at([3],5)),0,'the only companion is fully grown')
  assert.equal(idlePearls(at([3,0],5,dragon)),2,'a second companion could join')
  assert.equal(idlePearls(at([3,1],6,{...dragon,reserve:'dragon'})),2,'the reserve can still grow')
  assert.equal(idlePearls(at([3,3],9,{...dragon,reserve:'dragon'})),0,'the team is fully grown')
})
test('last hit at the whiteout deadline wins once and only the finishing spirit earns a track',async()=>{
  const {finishFrost,relay}=await import('./rules.mjs')
  const s={...postSave(),map:25,victories:26}
  Object.assign(s.forge.frost,{origin:'歸',saved:3,stage:2,end:'途',book:['途'],best:[13,0]})
  const b={...relay(duel(s)),round:15}
  assert.equal(b.limit,16)
  const timeout=turn(b,stance(b)[2],s.bond)
  assert.ok(timeout.expired && !timeout.hp && !finishFrost(s,timeout))
  const victory=turn({...b,enemy:1},stance({...b,enemy:1})[2],s.bond)
  assert.ok(finishFrost(s,victory))
  assert.ok(!finishFrost(s,victory))
  assert.equal(s.forge.frost.tracks[0],1)
  assert.equal(s.forge.frost.tracks[10],0)
  assert.deepEqual(s.forge.frost.best,[13,16])
  assert.ok(usable(s))
})

function potterySave() {
  const s={...postSave(),map:26,victories:26}
  Object.assign(s.forge.frost,{origin:'歸',saved:7,stage:2,end:'驛',book:['驛'],best:[14,0]})
  s.forge.frost.tracks[10]=2
  return s
}
test('schema 17 keeps snow builds but cannot import a palace, ceramic gear or pre-solved mirror cards',async()=>{
  const {loadJourney}=await import('./rules.mjs')
  const s={...potterySave(),map:25,plan:['watchLesson']}
  s.forge.sets[0]=[1,5,5,6]
  const old=structuredClone(s)
  old.schema=17
  delete old.orbit
  delete old.harvest
  delete old.flight
  delete old.tower
  delete old.bridge
  delete old.bellStudy
  delete old.bellReview
  delete old.reflectionStudy
  delete old.reflectionReview
  delete old.forge.glaze
  assert.deepEqual(loadJourney(old),s)
  for(const patch of [{map:26},{plan:['reflectionLesson']},{reflectionStudy:0},{reflectionReview:1},{forge:s.forge}])
    assert.equal(loadJourney({...old,...patch}),null)
  for(const patch of [{map:27},{reflectionStudy:65536},{reflectionReview:-1},{forge:{...s.forge,gear:[6,0,0]}}])
    assert.equal(usable({...s,...patch}),false)
  for(const patch of [{origin:'家'},{stage:1},{hot:true},{song:true},{best:[10,0,19,0]},
    {tiles:[[0,0,0,0],[0,0,0,0],[0,0,0,0]]},{tiles:[[],null,[]]},{mastery:[3]},{dyes:[1]},{end:'和'},{book:['默']}])
    assert.equal(usable({...s,forge:{...s.forge,glaze:{...s.forge.glaze,...patch}}}),false)
})
test('a partial plate survives reload, a restored plate locks and unlocks only its own gear and dye',async()=>{
  const {gearOpen,loadJourney,rotateShard,paintSpirit,restored}=await import('./rules.mjs')
  let s=potterySave()
  assert.equal(rotateShard(s,0,1),false)
  s.forge.glaze.origin='驛'
  for(const args of [[-1,0],[3,0],[1,4],[.5,2],[1,NaN]]) assert.equal(rotateShard(s,...args),false)
  assert.ok(rotateShard(s,0,0))
  s=loadJourney(JSON.parse(JSON.stringify(s)))
  assert.deepEqual(s.forge.glaze.tiles[0],[2,3,2,1])
  assert.ok(!gearOpen(s.forge,0,6) && !paintSpirit(s,1))
  for(const j of [0,0,1,2,2,3,3,3]) assert.ok(rotateShard(s,0,j))
  assert.equal(restored(s.forge.glaze),1)
  assert.ok(gearOpen(s.forge,0,6) && !gearOpen(s.forge,1,6))
  assert.ok(!rotateShard(s,0,1) && paintSpirit(s,1) && !paintSpirit(s,2))
  assert.ok(usable(s))
})
test('all eight trigrams can flip or reverse, including symmetric reversals and combat corrections',async()=>{
  const {reflection,moves,missedLesson,pearls}=await import('./rules.mjs')
  const s=potterySave()
  s.forge.glaze.origin='驛'
  const b=duel(s)
  for(const [i,answer] of [7,6,5,4,3,2,1,0,0,4,2,6,1,5,3,7].entries()){
    assert.equal(reflection(i).answer,answer)
    const state={...b,offset:i%8,hot:i>=8}
    assert.equal(stance(state)[2],160+answer)
    const choices=moves(state).slice(0,4).map(row=>row[2])
    assert.equal(new Set(choices).size,4)
    assert.ok(choices.includes(160+answer))
    assert.deepEqual(missedLesson(state,choices.find(n=>n!==160+answer)),{field:'reflectionReview',index:i})
    for(const n of [8,9,15,160+answer]) assert.equal(missedLesson(state,n),null)
  }
  const graduate={...s,reflectionStudy:65535}
  assert.equal(pearls(graduate)-pearls(s),1)
  assert.equal(duel(graduate).shield-b.shield,18)
})
function repairedSave() {
  const s=potterySave()
  Object.assign(s.forge.glaze,{origin:'驛',tiles:Array.from({length:3},()=>[0,0,0,0])})
  return s
}
test('only a matching single strips armor, then exactly two moves benefit from exposed porcelain',()=>{
  const s=repairedSave()
  const hit=b=>turn(b,stance(b)[2],s.bond)
  const b=duel(s)
  assert.equal(b.shell,3)
  assert.equal(turn({...b,chi:2},8,s.bond).shell,3)
  assert.equal(turn(b,15,s.bond).shell,3)
  const crack=hit(hit(hit(b)))
  assert.deepEqual([crack.shell,crack.exposed],[0,2])
  const first=turn(crack,8,s.bond)
  assert.deepEqual([first.shell,first.exposed],[0,1])
  const second=hit(first)
  assert.deepEqual([second.shell,second.exposed],[3,0])
  assert.ok(first.damage>2*turn({...crack,shell:2,exposed:0},8,s.bond).damage)
})
test('hot kiln exchanges a layer for damage, the robe reduces burn and the chosen dye follows a relay',async()=>{
  const {paintSpirit,relay}=await import('./rules.mjs')
  const s=repairedSave()
  s.forge.glaze.hot=true
  assert.ok(paintSpirit(s,1))
  const b=duel(s)
  const hit=b=>turn(b,stance(b)[2],s.bond)
  assert.equal(b.shell,2)
  assert.equal(hit(b).received,9)
  assert.equal(hit({...b,coat:6}).received,4)
  assert.equal(hit({...b,enemy:1}).received,0)
  assert.equal(hit(hit(b)).shield,24)
  assert.equal(hit(hit({...b,mastery:1})).shield,42)
  assert.equal(relay(b).dye,0)
  assert.ok(hit({...b,shell:1,dye:3,mastery:4}).damage>hit({...b,shell:1,dye:3}).damage)
  const open={...b,shell:0,exposed:1,dye:2,chi:2}
  assert.ok(turn({...open,mastery:2},8,s.bond).damage>turn(open,8,s.bond).damage)
})
test('refiring honors the final turn, credits one finishing pet and keeps heat records separate',async()=>{
  const {finishGlaze,paintSpirit,rollbackCounts}=await import('./rules.mjs')
  const s={...repairedSave(),map:27,victories:28}
  const p=s.forge.glaze
  Object.assign(p,{stage:2,end:'默',book:['默'],best:[12,0,0,0]})
  for(const hot of [true,false]){
    p.hot=hot
    assert.ok(paintSpirit(s,hot?3:2))
    const b={...duel(s),round:17}
    const lose=turn(b,stance(b)[2],s.bond)
    assert.ok(lose.expired && !finishGlaze(s,lose))
    const win=turn({...b,enemy:1},15,s.bond)
    assert.ok(finishGlaze(s,win))
    assert.ok(!finishGlaze(s,win))
    assert.ok(usable(s))
  }
  assert.equal(p.mastery[10],6)
  assert.deepEqual(p.best,[12,0,18,18])
  assert.equal(rollbackCounts(s,potterySave()).endings,1)
})

const firstBridge=()=>({...fresh(),started:true,mirror:true,fox:true})
test('schema 18 opens at the same position, with no invented bridge progress or lessons',async()=>{
  const {loadJourney}=await import('./rules.mjs')
  const current={...island(),note:'橋',plan:['reflectionLesson']}
  const old={...current,schema:18}
  delete old.orbit
  delete old.harvest
  delete old.flight
  delete old.tower
  delete old.bridge
  delete old.bellStudy
  delete old.bellReview
  assert.deepEqual(loadJourney(old),current)
  for(const patch of [{bridge:current.bridge},{bellStudy:0},{bellReview:1},{plan:['bellLesson']}])
    assert.equal(loadJourney({...old,...patch}),null)
  for(const patch of [{bellStudy:8},{bellReview:-1},{bridge:null}])
    assert.equal(loadJourney({...current,...patch}),null)
  for(const patch of [{gear:2},{book:['岸']},{book:['渡','渡'],best:[3,0]},{wins:1},
    {best:[6,11],book:['岸']},{marks:[1]},{end:'橋'},{found:1,gear:1},{other:1}])
    assert.equal(loadJourney({...current,bridge:{...current.bridge,...patch}}),null)
})

test('water, fire and thunder rings each need their own diagram and can be found in any order',async()=>{
  const {ringBell,bridgeDuel}=await import('./rules.mjs')
  assert.equal(ringBell(fresh(),0,2),false)
  for(const [i,answer] of [2,5,1].entries())for(let pattern=0;pattern<8;pattern++){
    const s=firstBridge()
    assert.equal(bridgeDuel(s),null)
    assert.equal(ringBell(s,i,pattern),answer===pattern)
    if(answer!==pattern) {
      assert.equal(s.bellReview,1<<i)
      assert.equal(s.bridge.found,0)
      assert.ok(ringBell(s,i,answer))
    }
    assert.equal(s.bellReview,0)
    assert.equal(s.bellStudy,1<<i)
    assert.equal(s.bridge.gear,i+1)
    assert.equal(ringBell(s,i,0),false)
    assert.equal(s.bellReview,0)
    assert.equal(stance(bridgeDuel(s))[2],answer)
    assert.ok(usable(s))
  }
})

test('wolf mistakes reach the correct lesson, while a slash, healing and team attacks are not guesses',async()=>{
  const {missedLesson}=await import('./rules.mjs')
  const b=duel({...firstBridge(),map:1})
  for(let round=0;round<3;round++){
    const turnState={...b,round,offset:0}
    const right=[2,5,1][round]
    for(const move of [-1,8,9,15,right])assert.equal(missedLesson(turnState,move),null)
    assert.deepEqual(missedLesson(turnState,right===1?5:1),{field:'bellReview',index:round})
  }
})

test('bell effects apply only to the wolf and bridge, including resonance on a matching bell',async()=>{
  const {ringBell}=await import('./rules.mjs')
  const s=island()
  const outside=duel(s), base=duel({...s,map:1})
  for(const [i,n] of [2,5,1].entries())assert.ok(ringBell(s,i,n))
  for(const gear of [1,2,3]){
    s.bridge.gear=gear
    const b=duel({...s,map:1})
    assert.equal(b.shield-base.shield,gear===1?30:0)
    const hit=(b,id)=>turn({...b,chi:2},id,s.bond).damage
    assert.equal(hit(b,stance(b)[2])-hit(base,stance(base)[2]),gear===2?9:0)
    assert.equal(hit(b,8)-hit(base,8),gear===3?32:0)
    assert.deepEqual(duel(s),outside)
    const resonating={...b,chimes:1<<(gear-1)}
    assert.equal(hit(resonating,8)-hit(b,8),8)
    assert.equal(hit(resonating,-1),hit(b,-1))
  }
})

test('bridge victory trains the active finisher once, with no change to the party, chapter or pearl balance',async()=>{
  const {bridgeDuel,bridgeWin,ringBell,relay,pearls}=await import('./rules.mjs')
  const s={...island(),seals:8,reserve:'wolf'}
  s.ranks[1]=1
  assert.ok(usable(s))
  const balance=pearls(s)
  ringBell(s,1,5)
  let b=bridgeDuel(s)
  assert.equal(bridgeWin(s,b),false)
  b=relay(b)
  while(b.enemy)b=turn(b,stance(b)[2],s.bond)
  assert.ok(bridgeWin(s,b))
  assert.equal(bridgeWin(s,b),false)
  assert.equal(s.bridge.wins,1)
  assert.equal(s.bridge.marks[0],0)
  assert.equal(s.bridge.marks[1],2)
  assert.equal(s.companion,'fox')
  assert.equal(s.map,2)
  assert.equal(pearls(s),balance)
  assert.ok(usable(s))
})

test('storm forecast uses the chosen bond, never writes, and the tenth turn can still win',async()=>{
  const {bridgeDuel,bridgeWin,bridgePreview,ringBell,rollbackCounts}=await import('./rules.mjs')
  const s=firstBridge()
  for(const [i,n] of [2,5,1].entries())ringBell(s,i,n)
  assert.equal(bridgeDuel(s,true),null)
  let b=bridgeDuel(s)
  while(b.enemy)b=turn(b,stance(b)[2],s.bond)
  assert.ok(bridgeWin(s,b))
  Object.assign(s.bridge,{end:'橋',book:['橋']})
  const snapshot=structuredClone(s)
  assert.deepEqual(bridgePreview(s,3,true),{shield:0,turns:10,remaining:7})
  assert.deepEqual(bridgePreview({...s,bond:'金桂'},3,true),{shield:0,turns:9,remaining:0})
  assert.deepEqual(s,snapshot)
  const last={...bridgeDuel(s,true),round:9}
  const timeout=turn(last,stance(last)[2],s.bond)
  assert.ok(timeout.expired)
  assert.equal(bridgeWin(s,timeout),false)
  const win=turn({...last,enemy:1},stance({...last,enemy:1})[2],s.bond)
  assert.ok(!win.expired && bridgeWin(s,win))
  assert.equal(s.bridge.best[1],10)
  assert.equal(rollbackCounts(s,fresh()).endings,1)
  assert.ok(usable(s))
})

test('v19 keeps bridge progress and private writing, rejecting mixed or impossible tower saves',async()=>{
  const {loadJourney,ringBell}=await import('./rules.mjs')
  const s={...firstBridge(),note:'船燈'}
  ringBell(s,2,1)
  const old={...s,schema:19}
  delete old.orbit
  delete old.harvest
  delete old.flight
  delete old.tower
  assert.deepEqual(loadJourney(old),s)
  assert.equal(loadJourney({...old,tower:s.tower}),null)
  for(const patch of [{gear:2},{found:8},{found:1,gear:3},{wins:1},{study:8,review:8},{pins:256},
    {book:['名']},{book:['舟','舟'],best:[5,0]},{best:[6,11],book:['舟']},{levels:[4]},{end:'書'},{other:1}])
    assert.equal(loadJourney({...s,tower:{...s.tower,...patch}}),null)
})

test('every study course has a reference, a plain reading and a separate game interpretation',async()=>{
  const {sources,courseIds,sourceAnswer,rollbackCounts}=await import('./rules.mjs')
  assert.deepEqual(sources.flatMap(item=>item.courses).sort(),[...courseIds].sort())
  const s=fresh()
  for(const [i,answer] of [true,false,false,true,false,true,false,true].entries()){
    const {cite,plain,fiction}=sources[i]
    assert.ok(cite && plain && fiction && plain!==fiction)
    assert.equal(sourceAnswer(s.tower,i,!answer),false)
    assert.equal(s.tower.review,1<<i)
    assert.equal(sourceAnswer(s.tower,i,answer),true)
    assert.equal(s.tower.review,0)
  }
  assert.equal(s.tower.study,255)
  s.tower.pins=65
  assert.equal(rollbackCounts(s,fresh()).collections,2)
  assert.ok(usable(s))
})

test('the three lost pages require their own phases, unlock gear and only record incorrect answers',async()=>{
  const {bindPage,towerDuel}=await import('./rules.mjs')
  const s=firstBridge()
  assert.equal(towerDuel(s),null)
  assert.equal(bindPage(fresh(),0,3),false)
  for(const [i,n] of [3,4,6].entries()){
    assert.equal(bindPage(s,i,0),false)
    assert.equal(s.moonReview,1<<n)
    assert.ok(bindPage(s,i,n))
    assert.equal(bindPage(s,i,0),false)
    assert.equal(s.moonReview,0)
    assert.equal(s.tower.gear,1)
    assert.equal(towerDuel(s,true),null)
    assert.ok(usable(s))
  }
  const start=duel(s)
  const hit=(b,id)=>turn({...b,chi:2},id,s.bond).damage
  const base=towerDuel(s)
  for(const gear of [1,2,3]){
    s.tower.gear=gear
    const b=towerDuel(s)
    assert.equal(b.shield,gear===1?36:0)
    assert.equal(hit(b,stance(b)[2])-hit(base,stance(base)[2]),gear===2?16:0)
    assert.equal(hit(b,8)-hit(base,8),gear===3?34:0)
    assert.deepEqual(duel(s),start)
  }
  s.tower.study=255
  assert.equal(towerDuel(s).shield,20)
})

test('tower reverses below half, shielding costs two tide levels without spending a turn',async()=>{
  const {guardPage,bindPage,towerDuel,moonAttack,moves,missedLesson}=await import('./rules.mjs')
  const s=firstBridge()
  bindPage(s,1,4)
  const b=towerDuel(s)
  assert.equal(guardPage(b),null)
  for(let round=0;round<8;round++){
    const next={...b,round,enemy:157}
    assert.equal(moonAttack(next).step,-(1+round%3))
    assert.ok(moves(next).some(row=>row[2]===stance(next)[2]))
    assert.equal(moonAttack({...next,enemy:158}).step,1+round%3)
  }
  const guarded=guardPage({...b,swell:2})
  assert.deepEqual([guarded.round,guarded.shield,guarded.swell],[0,32,0])
  assert.equal(guardPage(guarded),null)
  const miss=moves(b).find(row=>row[2]!==stance(b)[2])[2]
  assert.equal(missedLesson(b,miss).field,'moonReview')
  assert.equal(turn(b,miss,s.bond).received,36)
  assert.equal(turn(guarded,miss,s.bond).shield,32)
  assert.equal(turn(guarded,miss,s.bond).held,false)
})

test('tower practice goes to the finisher up to rank three and cannot mint chapter rewards',async()=>{
  const {bindPage,towerDuel,towerWin,relay,pearls}=await import('./rules.mjs')
  const s={...island(),seals:8,reserve:'wolf'}
  s.ranks[1]=1
  bindPage(s,0,3)
  const balance=pearls(s)
  let first
  for(let run=0;run<4;run++){
    let b=relay(towerDuel(s))
    assert.equal(towerWin(s,b),false)
    b=turn(b,stance(b)[2],s.bond)
    if(!run)first=b.damage
    assert.equal(b.damage,first+4*run)
    while(b.enemy)b=turn(b,stance(b)[2],s.bond)
    assert.ok(towerWin(s,b))
    assert.equal(towerWin(s,b),false)
  }
  assert.deepEqual(s.tower.levels.slice(0,2),[0,3])
  assert.equal(pearls(s),balance)
  assert.ok(usable(s))
})

test('eclipse requires a recorded ending and all pages, with a hard limit of ten rounds',async()=>{
  const {bindPage,towerDuel,towerWin,rollbackCounts}=await import('./rules.mjs')
  const s=firstBridge()
  bindPage(s,0,3)
  let b=towerDuel(s)
  while(b.enemy)b=turn(b,stance(b)[2],s.bond)
  assert.ok(towerWin(s,b))
  Object.assign(s.tower,{end:'書',book:['書']})
  assert.equal(towerDuel(s,true),null)
  bindPage(s,1,4)
  bindPage(s,2,6)
  const last={...towerDuel(s,true),round:9}
  const fail=turn(last,stance(last)[2],s.bond)
  assert.ok(fail.expired && !fail.hp)
  assert.equal(towerWin(s,fail),false)
  assert.equal(s.tower.best[1],0)
  const win=turn({...last,enemy:1},stance(last)[2],s.bond)
  assert.ok(towerWin(s,win))
  assert.equal(s.tower.best[1],10)
  assert.equal(rollbackCounts(s,fresh()).endings,1)
  assert.ok(usable(s))
})

test('v20 journeys add a clean kite, reject smuggled data and impossible landings',async()=>{
  const {loadJourney}=await import('./rules.mjs')
  const s={...fresh(),started:true,mirror:true,fox:true,note:'舊卷'}
  const old={...s,schema:20}
  delete old.orbit
  delete old.harvest
  delete old.flight
  assert.deepEqual(loadJourney(old),s)
  assert.equal(loadJourney({...old,flight:s.flight}),null)
  for(const patch of [{pos:3},{pos:13},{pos:0},{pos:21},{gear:1},{found:1,gear:3},{lesson:256},
    {wins:1},{levels:[1]},{book:['家']},{extra:0},{end:'橋'}])
    assert.equal(loadJourney({...s,flight:{...s.flight,...patch}}),null)
})
test('adjacent kite steps respect cliffs and edge wraps, collect all tails and preserve gear',async()=>{
  const {flyKite,flightDuel}=await import('./rules.mjs')
  const s=fresh()
  assert.equal(flyKite(s,10),null)
  Object.assign(s,{started:true,mirror:true,fox:true})
  assert.equal(flightDuel(s),null)
  for(const to of [14,15,9,10.5])assert.equal(flyKite(s,to),null)
  for(const to of [10,5,0,1,2,3])assert.notEqual(flyKite(s,to),null)
  assert.equal(s.flight.pos,8)
  assert.equal(flyKite(s,13),null)
  for(const to of [9,4,9,14,19])assert.notEqual(flyKite(s,to),null)
  assert.equal(s.flight.found,7)
  assert.equal(s.flight.gear,1)
  assert.equal(flightDuel(s,true),null)
  assert.ok(usable(s))
  for(const to of [18,17])flyKite(s,to)
  assert.equal(s.flight.pos,12)
})
test('wind power can be spent on a shield or a dive, training follows the finishing pet',async()=>{
  const {flightDuel,flightWin,reel,relay}=await import('./rules.mjs')
  const s={...fresh(),started:true,fox:true,mirror:true,fire:true,thunder:true,wolf:true,ending:'村',victories:5,seals:8,reserve:'wolf'}
  s.ranks[1]=1
  Object.assign(s.flight,{found:7,gear:3})
  assert.ok(usable(s))
  const fight=()=>flightDuel(s)
  let b=fight()
  assert.equal(reel(b),null)
  assert.equal(stance(b)[2],52)
  b=turn(b,52)
  assert.equal(stance(b)[2],57)
  b=turn(b,57)
  const shield=reel(b)
  assert.equal(shield.shield,b.shield+35)
  assert.equal(reel(shield),null)
  assert.equal(turn(b,8).damage-turn(shield,8).damage,108)
  b=turn(relay(b),8)
  assert.equal(flightWin(s,b),true)
  assert.equal(flightWin(s,b),false)
  assert.deepEqual(s.flight.levels.slice(0,2),[0,1])
  assert.equal(relay(fight()).windcraft,1)
  Object.assign(s.flight,{end:'橋',book:['橋']})
  for(let i=0;i<4;i++) {
    b=flightDuel(s,true)
    while(b.enemy && b.hp)b=turn(b,b.stagger===2?8:stance(b)[2])
    assert.ok(flightWin(s,b))
  }
  assert.equal(s.flight.levels[0],3)
  assert.ok(usable(s))
  assert.equal(flightWin(s,{...b,before:s.flight.wins,round:11}),false)
  b={...flightDuel(s,true),round:9}
  b=turn(b,stance(b)[2])
  assert.ok(b.expired && !b.hp)
})
test('five-person pilot counts dropouts and timeouts, rejects mismatches, duplicates and extra fields',async()=>{
  const {pilotSummary}=await import('./rules.mjs')
  const group=[...'ABCDE'].map((seat,i)=>({format:'tianji-pilot-2',build:'0123456789abcdef',seat,
    touch:true,portrait:true,landscape:false,help:0,rating:0,elapsed:900,resume:true,prompted:false,times:[3,10,34,51+i]}))
  group[4].times=[5,null,null,null]
  const report=pilotSummary(group)
  assert.equal(report.passed,4)
  assert.deepEqual(report.stages[3],{n:4,median:52.5})
  assert.equal(pilotSummary(group.slice(0,4)).complete,false)
  for(const patch of [{resume:false},{resume:null},{prompted:true},{elapsed:901}])
    assert.equal(pilotSummary([{...group[0],...patch},...group.slice(1)]).passed,3)
  for(const patch of [{seat:'B'},{name:''},{build:'1123456789abcdef'},{times:[1,null,4,5]},
    {times:[1,2,3,901]},{times:[2,1,3,4]},{prompted:1},{rating:7},{resume:'1'}])
    assert.equal(pilotSummary([{...group[0],...patch},...group.slice(1)]),null)
})

function field(){
  const s={...afterPottery(fresh()),map:28,x:835,y:753}
  s.harvest.origin='和'
  return s
}
const canalsSolved=[[3,2,5,5],[3,1,1,1,2,5,8,8],[6,8,8,8,5,4,3,0,0,1]]
test('v21 keeps pottery and cannot introduce harvest routes, study or rewards',async()=>{
  const {loadJourney}=await import('./rules.mjs')
  const s=afterPottery(fresh())
  const old={...s,schema:21}
  delete old.orbit
  delete old.harvest
  assert.deepEqual(loadJourney(old),s)
  for(const patch of [{harvest:s.harvest},{map:28,x:835,y:753},{plan:['grainStudy']}])
    assert.equal(loadJourney({...old,...patch}),null)
  for(const patch of [{origin:'鳴'},{found:1,gear:1},{gear:1},{tiles:[]},{tiles:[[4],[],[]]},{study:32},{study:-1},{wins:1}])
    assert.equal(loadJourney({...s,harvest:{...s.harvest,...patch}}),null)
  assert.equal(usable({...fresh(),harvest:{...s.harvest,origin:'和'}}),false)
})
test('canals connect through matching ports, lock separately and survive a partial save',async()=>{
  const {turnCanal,waterway,loadJourney,harvestDuel}=await import('./rules.mjs')
  let s=field()
  assert.equal(harvestDuel(s),null)
  for(const j of [-1,9,2.5])assert.equal(turnCanal(s,0,j),false)
  for(const [i,steps] of canalsSolved.entries()){
    for(const j of steps){
      const w=waterway(s.harvest,i)
      assert.equal(w.open,false)
      assert.equal(w.hint,j)
      assert.ok(turnCanal(s,i,j))
      s=loadJourney(structuredClone(s))
      assert.ok(s)
    }
    assert.ok(waterway(s.harvest,i).open)
    assert.equal(s.harvest.gear,1)
    assert.equal(turnCanal(s,i,steps[0]),false)
    assert.equal(harvestDuel(s,true),null)
  }
  assert.equal(s.harvest.found,7)
  s.harvest.tiles[0][3]++
  assert.equal(usable(s),false)
})
test('sluice costs two levels, trading a doubled burst for a shield, overflow hurts even on a correct answer',async()=>{
  const {turnCanal,harvestDuel,openSluice,grainFlow,missedLesson}=await import('./rules.mjs')
  const s=field()
  for(const j of canalsSolved[0])turnCanal(s,0,j)
  let b=harvestDuel(s)
  assert.equal(b.shield,duel(s).shield+48)
  assert.equal(stance(b)[2],61)
  assert.deepEqual(missedLesson(b,63),{field:'phaseReview',index:0})
  assert.deepEqual([0,1,2,3,4].map(i=>grainFlow(i).target),[3,0,0,2,1])
  s.harvest.study=31
  assert.equal(harvestDuel(s).shield,b.shield+24)
  b=turn(b,61)
  assert.equal(openSluice(b),null)
  b=turn(b,stance(b)[2])
  const safer=openSluice(b)
  assert.equal(safer.round,b.round)
  assert.equal(safer.shield,b.shield+52)
  assert.equal(openSluice(safer),null)
  assert.equal(turn(b,8).damage-turn(safer,8).damage,132)
  assert.equal(turn(b,8).reservoir,0)
  const full={...b,reservoir:3,shield:0}
  const flood=turn(full,stance(full)[2])
  assert.equal(flood.hp,full.hp-40)
  assert.equal(flood.reservoir,0)
})
test('training belongs to the finisher only, caps at three and does not pay twice, deluge ends on round ten',async()=>{
  const {turnCanal,harvestDuel,harvestWin,relay}=await import('./rules.mjs')
  const s=field()
  canalsSolved.forEach((row,i)=>row.forEach(j=>turnCanal(s,i,j)))
  for(let i=0;i<4;i++){
    let b=relay(harvestDuel(s))
    assert.equal(b.irrigation,i)
    while(b.hp && b.enemy)b=turn(b,b.stagger===2 && b.chi===2?8:stance(b)[2],s.bond)
    assert.ok(harvestWin(s,b))
    assert.equal(harvestWin(s,b),false)
  }
  assert.equal(s.harvest.levels[0],3)
  assert.equal(s.harvest.levels[10],0)
  Object.assign(s.harvest,{end:'共',book:['共']})
  assert.ok(usable(s))
  const last={...harvestDuel(s,true),round:9}
  assert.ok(turn(last,stance(last)[2]).expired)
  const win=turn({...last,enemy:1},stance(last)[2])
  assert.equal(harvestWin(s,{...win,round:11}),false)
  assert.ok(harvestWin(s,win))
  assert.equal(s.harvest.best[1],10)
  assert.ok(usable(s))
})

function observatory() {
  const s={...afterHarvest(fresh()),map:29,x:835,y:768}
  s.orbit.origin='留'
  return s
}
const trailsInSky=[[16,12,7,3,9],[17,11,5,1,7,8,14],[6,2,8,14,18,22,16,12,13]]
test('v22 migration keeps the grain ledger, rejects unearned star charts, skills and course credit',async()=>{
  const {loadJourney}=await import('./rules.mjs')
  const s=afterHarvest(fresh())
  const old={...s,schema:22}
  delete old.orbit
  assert.deepEqual(loadJourney(old),s)
  for(const patch of [{orbit:s.orbit},{map:29,x:835,y:768},{plan:['starStudy']}])
    assert.equal(loadJourney({...old,...patch}),null)
  for(const patch of [{origin:'橋'},{steps:[1,0,0]},{steps:[-1,0,0]},{steps:[5,0,0],origin:'留'},
    {found:1,gear:1,origin:'留'},{steps:[0,0,0,0]},{study:256},{review:1,study:1},{arts:s.orbit.arts.map(()=>1)}])
    assert.equal(loadJourney({...s,orbit:{...s.orbit,...patch}}),null)
  assert.equal(usable({...fresh(),map:29,x:835,y:768}),false)
})
test('each star trail advances by adjacent compass steps and locks permanently at the last star',async()=>{
  const {nextStar,traceStar,starDuel,loadJourney}=await import('./rules.mjs')
  let s=observatory()
  assert.equal(starDuel(s),null)
  assert.equal(traceStar(afterHarvest(fresh()),0,16),false)
  for(const i of [2,0,1]){
    for(const j of trailsInSky[i]){
      const {from,to,dir}=nextStar(s.orbit,i)
      assert.equal(to,j)
      assert.equal(Math.max(Math.abs(to%5-from%5),Math.abs(Math.floor(to/5)-Math.floor(from/5))),1)
      assert.equal(to-from,[-5,-4,1,6,5,4,-1,-6][dir])
      for(const cell of [from,-1,25,'16',undefined])assert.equal(traceStar(s,i,cell),false)
      assert.ok(traceStar(s,i,j))
      s=loadJourney(structuredClone(s))
      assert.ok(s)
    }
    assert.equal(s.orbit.gear,3)
    assert.equal(traceStar(s,i,undefined),false)
    assert.equal(starDuel(s,true),null)
  }
  assert.equal(s.orbit.found,7)
  assert.equal(quest(s)[0],'devour')
})
test('the navigation lesson counts a corrected bearing once and gives the shield only for eight correct bearings',async()=>{
  const {traceStar,studyStar,starDuel}=await import('./rules.mjs')
  const s=observatory()
  trailsInSky[0].forEach(j=>traceStar(s,0,j))
  const before=starDuel(s)
  assert.equal(before.shield,duel(s).shield+30)
  assert.equal(studyStar(s.orbit,0,9),null)
  assert.equal(studyStar(s.orbit,0,0),false)
  assert.equal(s.orbit.review,1)
  for(const [i,answer] of [1,4,7,2,7,6,5,4].entries()){
    assert.equal(starDuel(s).shield,before.shield)
    assert.ok(studyStar(s.orbit,i,answer))
  }
  assert.equal(s.orbit.review,0)
  assert.equal(starDuel(s).shield,before.shield+24)
  assert.ok(usable(s))
})
test('a meteor hits through a successful counter, interception consumes stars once and chase leaves a star with the sun art',async()=>{
  const {traceStar,intercept,starDuel,meteorDue}=await import('./rules.mjs')
  const s=observatory()
  trailsInSky[0].forEach(j=>traceStar(s,0,j))
  let b=starDuel(s)
  assert.equal(intercept(b),null)
  for(let i=0;i<2;i++)b=turn(b,stance(b)[2])
  assert.ok(meteorDue(b))
  assert.equal(intercept({...b,charge:1}),null)
  const blocked=intercept({...b,starArt:1})
  assert.equal(blocked.round,2)
  assert.equal(blocked.charge,1)
  assert.equal(intercept(blocked),null)
  const clean=turn(blocked,stance(blocked)[2])
  const hit=turn(b,stance(b)[2])
  assert.equal(clean.damage-hit.damage,68+48+52)
  assert.equal(clean.shield-hit.shield,42)
  assert.equal(clean.intercept,false)
  const solar=turn({...b,starArt:2},8)
  assert.equal(solar.charge,1)
  assert.equal(solar.damage-turn({...b,charge:2},8).damage,(106+42)*2)
  assert.equal(turn(b,8).charge,0)
})
test('nightfall trains the finisher, never grants duplicate victories and closes after ten rounds',async()=>{
  const {traceStar,starDuel,starWin,intercept,relay}=await import('./rules.mjs')
  const s=observatory()
  trailsInSky.forEach((steps,i)=>steps.forEach(j=>traceStar(s,i,j)))
  const fight=b=>{
    while(b.hp && b.enemy) {
      b=intercept(b) ?? b
      b=turn(b,b.stagger===2 && b.chi===2?8:stance(b)[2],s.bond)
    }
    assert.ok(starWin(s,b))
    assert.equal(starWin(s,b),false)
  }
  fight(relay(starDuel(s)))
  assert.equal(s.orbit.levels[0],1)
  assert.equal(s.orbit.levels[10],0)
  Object.assign(s.orbit,{end:'橋',book:['橋']})
  s.orbit.arts[0]=1
  assert.equal(usable(s),false)
  s.orbit.arts[0]=0
  for(let n=0;n<4;n++)fight(starDuel(s))
  assert.equal(s.orbit.levels[10],3)
  s.orbit.arts[10]=1
  assert.ok(usable(s))
  const last={...starDuel(s,true),round:9}
  assert.equal(last.starArt,1)
  assert.ok(turn(last,stance(last)[2]).expired)
  const win=turn({...last,enemy:1},stance(last)[2])
  assert.equal(starWin(s,{...win,round:11}),false)
  assert.ok(starWin(s,win))
  assert.equal(s.orbit.best[1],10)
  assert.ok(usable(s))
})
test('blows that need strength saved up are foretold two rounds ahead, never wrongly',async()=>{
  const {moves,relay,omen,frostWind}=await import('./rules.mjs')
  const blows={6:'碎鐘',8:'吞月',10:'斷線',12:'日蝕',14:'斷弦',16:'黑潮',18:'斷錦',19:'吞燈',21:'劍雨',23:'吞歲',24:'暴雪',25:'暴雪'}
  let seed=7
  const roll=n=>(seed=(seed*48271)%2147483647)%n
  // First meetings and the harder returns; a plain party and a trained one, so that slow and fast fights both count.
  const start=(map,again,trained)=>{
    const s={...afterHarvest(fresh()),map,companion:'fox',reserve:'dragon'}
    if(!again)Object.assign(s.forge,{spring:{...s.forge.spring,end:''},frost:{...s.forge.frost,end:''}})
    if(!trained)Object.assign(s,{ranks:s.ranks.map(()=>0),links:s.links.map(()=>0),forge:{...s.forge,gear:[0,0,0]}})
    s.forge.hard=again
    return duel(s)
  }
  for(let map=1;map<=27;map++)if(map!==20)for(const again of [false,true])for(const trained of [false,true]){
    let came=0
    for(let play=0;play<40;play++){
      let b=start(map,again,trained), told=[]
      const timed=b.furnace || b.drought || b.whiteout
      while(b.enemy && b.round<30 && !(timed && b.round>=b.limit)){
        const now=b.frost?frostWind(b).storm:stance(b)[2]===8, due=told.filter(o=>o.at===b.round)
        if(now){
          came++
          assert.ok(b.round<1 || due.some(o=>o.ahead===1),`map ${map}: no word the round before round ${b.round}`)
          assert.ok(b.round<2 || b.lotus || due.some(o=>o.ahead===2),`map ${map}: no word two rounds before round ${b.round}`)
          assert.ok(due.every(o=>o.name===blows[map]),`map ${map}: called ${due.map(o=>o.name)}`)
        }
        else assert.ok(due.every(o=>o.half),`map ${map}: round ${b.round} was called and nothing came`)
        const o=omen(b)
        if(o){
          told.push({...o,at:b.round+o.ahead})
          assert.ok(!timed || b.round+o.ahead<b.limit,`map ${map}: told of a round after the end`)
        }
        if(b.reserve && !roll(12))b=relay(b)
        const good=b.sea?10+(stance(b)[2]+3)%5:stance(b)[2]
        const list=[good,good,8,15,...moves(b).map(m=>m[2])]
        let next=null
        while(!next)next=turn(b,list[roll(list.length)],'月白')
        b={...next,hp:100}
      }
    }
    assert.equal(came>0,map in blows,`map ${map}: ${came} blows`)
  }
})

test('a device that hears from the cloud never replaces progress on its own', () => {
  const state = { who: 'me', version: 'v1', revision: 10, sent: [] }
  const cloud = (version, mine = null, who = 'me') => ({ who, version, mine })
  const step = (...a) => { const { step, state } = cloudStep(...a); return [step, state?.version, state?.revision] }
  // Nobody is signed in: what this device remembers stays for the next sign-in.
  assert.deepEqual(step(state, { who: null }, 12, false), ['out', 'v1', 10])
  assert.deepEqual(step(state, cloud('v1'), 10, false), ['same', 'v1', 10])
  assert.deepEqual(step(state, cloud('v1'), 12, false), ['send', 'v1', 10])
  assert.deepEqual(step(state, cloud('v9'), 10, false), ['take', 'v1', 10])
  assert.deepEqual(step(state, cloud('v9'), 12, false), ['ask', 'v1', 10])
  // The first visit with this account.
  assert.deepEqual(step(null, cloud(''), 12, false), ['new', undefined, undefined])
  assert.deepEqual(step(null, cloud('v9'), 12, false), ['ask', undefined, undefined])
  assert.deepEqual(step(null, cloud('v9'), 0, true), ['take', undefined, undefined])
  // Another account on the same device must not receive the journey of the one before.
  assert.deepEqual(step(state, cloud('', null, 'other'), 10, false), ['new', undefined, undefined])
  assert.deepEqual(step(state, cloud('v9', null, 'other'), 10, false), ['ask', undefined, undefined])
  // Deleted on another device: it stays deleted.
  assert.deepEqual(step(state, cloud(''), 12, false), ['gone', undefined, undefined])
  // A browser that was cleared has nothing to lose, even if it still remembers an exchange.
  assert.deepEqual(step(state, cloud('v9'), 1, true), ['take', 'v1', 10])
})
test('a save whose answer got lost counts as sent, and one that never arrived does not', () => {
  const state = { who: 'me', version: 'v1', revision: 10, sent: [{ version: 'v2', revision: 12 }, { version: 'v3', revision: 14 }] }
  const step = (...a) => { const { step, state } = cloudStep(...a); return [step, state?.version, state?.revision, state?.sent.length] }
  // The page was closed while sending v3, and nothing else happened.
  assert.deepEqual(step(state, { who: 'me', version: 'v3', mine: 'v3' }, 14, false), ['same', 'v3', 14, 0])
  assert.deepEqual(step(state, { who: 'me', version: 'v3', mine: 'v3' }, 15, false), ['send', 'v3', 14, 0])
  // Then another device went on from there. That is no conflict, and nobody should be asked.
  assert.deepEqual(step(state, { who: 'me', version: 'v9', mine: 'v3' }, 14, false), ['take', 'v3', 14, 0])
  assert.deepEqual(step(state, { who: 'me', version: 'v9', mine: 'v3' }, 15, false), ['ask', 'v3', 14, 0])
  // v3 was lost on the way: what it held is known to this device only.
  assert.deepEqual(step(state, { who: 'me', version: 'v9', mine: 'v2' }, 14, false), ['ask', 'v2', 12, 0])
  assert.deepEqual(step(state, { who: 'me', version: 'v1', mine: null }, 14, false), ['send', 'v1', 10, 0])
  // The very first save got lost. This is not a deleted journey.
  assert.deepEqual(step({ who: 'me', version: '', revision: -1, sent: [{ version: 'v1', revision: 5 }] }, { who: 'me', version: '', mine: null }, 5, false), ['send', '', -1, 0])
})
