import test from 'node:test'
import assert from 'node:assert/strict'
import {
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
      [1100, 570],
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
  for (const map of [0, 1, 2, 3, 4]) {
    const p = route(map, { x: 812, y: 468 }, { x: 1655, y: 925 }).at(-1)
    assert.ok(inside(map, p.x, p.y))
  }
})
test('invalid or inconsistent saves cannot be restored', () => {
  assert.ok(usable(fresh()))
  for (const patch of [
    { schema: 6 },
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
  assert.deepEqual(loadJourney(old), { ...fresh(), ...old, schema: 5, name: '', face: 0, lessons: [] })
  assert.equal(loadJourney({ ...old, name: '冒名' }), null)
  assert.equal(loadJourney({ ...old, schema: 3 }), null)
  assert.equal(old.schema, 1)
  const second = { ...old, schema: 2, name: '聽泉', face: 4, lessons: [0] }
  assert.deepEqual(loadJourney(second), { ...fresh(), ...second, schema: 5 })
  assert.equal(loadJourney({ ...second, seals: 8 }), null)
})

test('member details and learning stamps are validated before import', () => {
  const student = { ...fresh(), name: '流雲', face: 4, lessons: [1, 0] }
  assert.ok(usable(student))
  assert.ok(usable({ ...student, face: 9 }))
  for (const patch of [{ name: '字'.repeat(13) }, { name: 3 }, { face: 10 }, { lessons: [2,2] },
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
  for (const k of ['peak','feathers','starlit','skyEnding','skies','cards','tide','finale','shells','ranks','studyRing','honours','title']) Reflect.deleteProperty(old, k)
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
    { finale: '燈' }, { chase: true }, { shells: 8 }, { ranks: [0,1,0,0] }, { ranks: [4,0,0,0] },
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
  assert.deepEqual(s.ranks, [1,0,0,0])
  assert.equal(usable({ ...s, ranks: [2,0,0,0] }), false)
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
  const current = { ...summit(), map:2, companion:'dragon', ranks:[1,0,3,0], note:'歸潮' }
  const old = { ...current, schema:4, ranks:[1,0,3] }
  for (const k of ['peak','feathers','starlit','skyEnding','skies']) Reflect.deleteProperty(old,k)
  assert.deepEqual(loadJourney(old), current)
  for (const patch of [{ peak:1 }, { map:3 }, { ranks:[1,0,3,0] }, { companion:'bird' }])
    assert.equal(loadJourney({ ...old, ...patch }), null)
})
test('snow pass follows the previous ending and gates the summit and secret ending', () => {
  const s = summit()
  assert.ok(usable(s))
  assert.equal(quest({ ...s, peak:1 })[0], 'maple')
  assert.equal(quest({ ...s, peak:1, finale:'潮' })[0], 'ice')
  for (const patch of [{ map:4 }, { peak:5 }, { feathers:8 }, { ranks:[0,0,0,1] }, { companion:'bird' },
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
