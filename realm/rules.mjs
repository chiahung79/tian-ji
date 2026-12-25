// Bit 0 is the lowest line. The last field describes fictional uses only.
export const gua = [
  ['坤', '地', '三層都是斷線，像疊起來的田壟。', '山門下，苔痕覆住了三道石縫。'],
  ['震', '雷', '最底下一道實線，像地底傳來一聲雷。', '喚醒雷柱，能打斷墨狼的蓄勢。'],
  ['坎', '水', '上下斷，中間相連，像兩岸之間一條河。', '解開泉封，能洗去墨狼的炎甲。'],
  ['兌', '澤', '頂端開口，下兩道完整。', '水面開了一道口，浮起一枚狐印。'],
  ['艮', '山', '山頂一橫連成稜線，山腰和山腳都有缺口。', '古山印藏在藥簍的夾層裡。'],
  ['離', '火', '上下都是實線，只有火心留空。', '點亮燈臺，能熔化墨狼的霜甲。'],
  ['巽', '風', '風從底下的缺口吹進來，上兩道相連。', '檐下的風鈴記得舊主人的聲音。'],
  ['乾', '天', '三道相連的實線，沒有缺口。', '鐘響時，雲層裂出三道金光。'],
]
// The eight questions are a memory exercise. The array order is the order of play.
export const trials = [
  [2, '兩岸之間，清泉奔流'],
  [5, '燈芯一點，照亮山徑'],
  [1, '春天第一聲轟鳴'],
  [6, '看不見，卻吹動簷鈴'],
  [4, '石徑盡頭，群峰聳立'],
  [3, '一池蘆葦，水鳥棲息'],
  [0, '承載萬物的土壤'],
  [7, '群星高懸的穹頂'],
]
export const lightSeal = (step, id) => trials[step]?.[0] === id ? step + 1 : step
export const wolfReady = (s) => !!s.ending && s.seals === trials.length
export const fresh = () => ({
  schema: 3,
  seals: 0,
  companion: 'fox',
  name: '',
  face: 0,
  lessons: [],
  map: 0,
  x: 792,
  y: 578,
  started: false,
  mirror: false,
  fox: false,
  fire: false,
  thunder: false,
  wolf: false,
  ending: '',
  herbs: 0,
  garden: 0,
  bond: '月白',
  lights: 0,
  chase: false,
  marks: [],
  learned: [],
  note: '',
  sound: true,
  victories: 0,
  revision: 0,
})
export const unique = (list, i) => (list.includes(i) ? list : [...list, i])
export const herbsCount = (n) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1)
export function loadJourney(value) {
  if (value?.schema === 1) {
    if (['name', 'face', 'lessons'].some((k) => Object.hasOwn(value, k))) return null
    value = { ...value, schema: 2, name: '', face: 0, lessons: [] }
  }
  if (value?.schema === 2) {
    if (Object.hasOwn(value, 'seals') || Object.hasOwn(value, 'companion')) return null
    value = { ...value, schema: 3, seals: 0, companion: 'fox' }
  }
  return usable(value) ? value : null
}
export function usable(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s) || s.schema !== 3) return false
  const blank = fresh()
  if (
    Object.keys(s).length !== Object.keys(blank).length ||
    !Object.keys(blank).every((k) => Object.hasOwn(s, k) && typeof s[k] === typeof blank[k])
  )
    return false
  if (s.name.length > 12 || ![0, 4, 5, 6, 7].includes(s.face) || s.revision >= Number.MAX_SAFE_INTEGER)
    return false
  if (!Array.isArray(s.lessons) || !s.lessons.every((n) => [0, 1, 2].includes(n)) ||
      new Set(s.lessons).size !== s.lessons.length) return false
  if (s.seals > trials.length || (s.companion !== 'fox' && !(s.companion === 'wolf' && wolfReady(s))))
    return false
  const ints = [s.seals, s.revision, s.herbs, s.garden, s.victories, s.map, s.lights]
  if (
    !ints.every((n) => Number.isSafeInteger(n) && n >= 0) ||
    s.herbs > 7 ||
    s.map > 1 ||
    s.garden > 2 ||
    s.lights > 3
  )
    return false
  if (![s.x, s.y].every(Number.isFinite) || !inside(s.map, s.x, s.y)) return false
  if (
    !['月白', '金桂', '青竹'].includes(s.bond) ||
    !['', '山', '村', '鈴'].includes(s.ending) ||
    s.note.length > 1200
  )
    return false
  if (
    ![s.marks, s.learned].every(
      (a) =>
        Array.isArray(a) &&
        a.length === new Set(a).size &&
        a.every((n) => Number.isInteger(n) && n >= 0 && n < 8),
    )
  )
    return false
  if (
    (s.chase && (!s.map || s.lights === 3 || s.companion !== 'fox')) ||
    (s.lights && !s.fox) ||
    (s.ending === '鈴' && s.lights !== 3) ||
    (s.fox && !s.mirror) ||
    ((s.fire || s.thunder || s.map) && !s.fox) ||
    (s.wolf && !(s.fire && s.thunder && s.victories)) ||
    (s.ending && !s.wolf) ||
    (s.garden === 2 && s.herbs !== 7) ||
    (s.herbs && !s.garden) ||
    (s.victories && !s.wolf)
  )
    return false
  return true
}
export const terrains = [
  [
    [266, 403],
    [402, 351],
    [518, 344],
    [691, 289],
    [708, 225],
    [847, 225],
    [875, 290],
    [1080, 353],
    [1202, 394],
    [1318, 314],
    [1440, 324],
    [1600, 315],
    [1600, 367],
    [1430, 410],
    [1150, 454],
    [1272, 562],
    [1121, 648],
    [1333, 700],
    [1318, 749],
    [1100, 683],
    [959, 716],
    [857, 880],
    [661, 880],
    [702, 744],
    [625, 675],
    [531, 650],
    [383, 710],
    [277, 706],
    [246, 655],
    [330, 560],
    [265, 487],
  ],
  [
    [315, 445],
    [460, 359],
    [650, 342],
    [726, 258],
    [955, 258],
    [1020, 345],
    [1195, 384],
    [1360, 455],
    [1330, 590],
    [1170, 650],
    [1040, 731],
    [986, 886],
    [660, 886],
    [604, 736],
    [503, 671],
    [339, 603],
  ],
]
export function inside(map, x, y) {
  const polygon = terrains[map]
  let hit = false
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [a, b] = polygon[i],
      [c, d] = polygon[j]
    if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) hit = !hit
  }
  return hit
}
export const distance = (p, q) => Math.hypot(p.x - q.x, p.y - q.y)
const graphs = []
function graph(map) {
  if (graphs[map]) return graphs[map]
  const nodes = [],
    grid = new Map()
  for (let y = 8; y < 941; y += 16)
    for (let x = 8; x < 1672; x += 16)
      if (inside(map, x, y)) {
        const n = { x, y, links: [] }
        for (const [dx, dy] of [
          [-16, 0],
          [0, -16],
          [16, -16],
          [-16, -16],
        ]) {
          const near = grid.get((y + dy) * 2000 + x + dx)
          if (near && clear(map, n, near)) {
            near.links.push(n)
            n.links.push(near)
          }
        }
        nodes.push(n)
        grid.set(y * 2000 + x, n)
      }
  graphs[map] = nodes
  return nodes
}
// Reject any segment intersecting the polygon boundary, including short
// crossings at reflex corners that fixed-distance sampling could miss.
function clear(map, a, b) {
  const dx = b.x - a.x,
    dy = b.y - a.y
  const polygon = terrains[map]
  for (let i = 0; i < polygon.length; i++) {
    const [x, y] = polygon[i],
      [x1, y1] = polygon[(i + 1) % polygon.length]
    const ex = x1 - x,
      ey = y1 - y
    const det = dx * ey - dy * ex
    if (!det) continue
    const t = ((x - a.x) * ey - (y - a.y) * ex) / det
    if (t <= 0 || t >= 1) continue
    const u = ((x - a.x) * dy - (y - a.y) * dx) / det
    if (u >= 0 && u <= 1) return false
  }
  return true
}
// Find a route around corners, then remove visible intermediate steps.
export function route(map, from, to) {
  const nodes = graph(map)
  const nearest = (p) => nodes.reduce((a, b) => (distance(a, p) < distance(b, p) ? a : b))
  const target = inside(map, to.x, to.y) ? to : nearest(to)
  if (clear(map, from, target)) return [{ x: target.x, y: target.y }]
  const start = nearest(from),
    end = nearest(target),
    queue = [start],
    prev = new Map([[start, null]])
  for (let k = 0; k < queue.length && !prev.has(end); k++) {
    const current = queue[k]
    for (const n of current.links)
      if (!prev.has(n)) {
        prev.set(n, current)
        queue.push(n)
      }
  }
  if (!prev.has(end)) return []
  const steps = [target],
    result = []
  for (let n = end; n; n = prev.get(n)) steps.push(n)
  let p = from
  while (steps.length) {
    const i = steps.findIndex((n) => clear(map, p, n))
    if (i < 0) return []
    p = steps[i]
    result.push({ x: p.x, y: p.y })
    steps.length = i
  }
  return result
}
export function quest(s) {
  if (!s.mirror) return ['master', '銅鐘為何不響？', '找茶樓前的晏師父']
  if (!s.fox) return ['spring', '泉底的呼救', '在西南的泉眼排出坎卦']
  if (s.wolf && !s.ending)
    return s.map
      ? ['exit', '把鐘聲帶回家', '沿石階返回棲霞村']
      : ['gate', '鐘聲該留給誰？', '走到北門，用殘音敲鐘']
  if (s.ending)
    return ['free', '山水有相逢', s.garden !== 2 ? '替青禾採藥，或再訪舊林' : '自由探索，或重返舊林試劍']
  if (!s.map) return ['gate', '追蹤墨跡', '穿過村北的鐘門']
  if (!s.fire) return ['flame', '林中雙印', '在西側燈臺排出離卦']
  if (!s.thunder) return ['bolt', '林中雙印', '在東側雷柱排出震卦']
  return ['beast', '被吞下的聲音', '與月門前的墨狼交手']
}
export const foe = [
  ['炎甲', '焰爪', 2, 22],
  ['霜甲', '冰牙', 5, 24],
  ['蓄勢', '裂地', 1, 47],
]
export const spells = [
  ['斬', '流雲斬', -1],
  ['水', '坎水', 2],
  ['火', '離火', 5],
  ['雷', '震雷', 1],
  ['狐', '靈獸合擊', 8],
  ['藥', '回春散', 9],
]
export const riverMarks = [
  [3, '釣台', '船匠阿沅', '我把一小片銅藏在船底。等它生了綠鏽，這口鐘就跟我一樣老了。'],
  [6, '風鈴', '測繪師末青', '我量過河岸，量過橋。可這張圖上，該用多少墨畫出一聲鐘響？'],
  [0, '殘碑', '記錄者阿禾', '我把前兩人的話留在這裡。誰聽見鐘聲，請替我回一聲。'],
]
export const hasAlbum = (s) => riverMarks.every(([id]) => s.learned?.includes(id))
export const medicine = (s) => 1 + Number(s.garden === 2) + Number(hasAlbum(s))
export function duel(s) {
  return {
    hp: 100,
    companion: s.companion,
    enemy: s.wolf ? 180 : 138,
    total: s.wolf ? 180 : 138,
    round: 0,
    chi: Number(s.lights === 3) + Number(s.lessons?.length === 3),
    meds: medicine(s),
    offset: s.wolf ? 1 : 0,
    guard: s.bond === '青竹' ? 4 : 0,
  }
}
export const stance = (b) => foe[(b.round + b.offset) % 3]
export function turn(b, move, bond) {
  if (
    !spells.some((a) => a[2] === move) ||
    !b.hp ||
    !b.enemy ||
    (move === 8 && b.chi < 2) ||
    (move === 9 && (!b.meds || b.hp === 100))
  )
    return null
  const [armor, skill, weak, force] = stance(b)
  const matched = weak === move,
    joint = move === 8,
    heal = move === 9,
    normal = move === -1
  const counter = b.companion === 'wolf' ? 37 : 31
  const damage = joint ? (bond === '金桂' ? 52 : 44) : matched ? counter : normal ? 15 : heal ? 0 : 7
  const enemy = Math.max(0, b.enemy - damage)
  const received = !enemy || matched || joint ? 0 : Math.max(0, force - b.guard - (normal ? 9 : 0))
  const gain = heal ? Math.min(100 - b.hp, 55) : joint && bond === '月白' ? Math.min(100 - b.hp, 25) : 0
  const hp = Math.max(0, b.hp + gain - received)
  const msg =
    (matched ? armor + '破碎！' : joint ? (b.companion === 'wolf' ? '墨狼，合擊！' : '小白，合擊！') : heal ? '回春散' : '') +
    (damage ? ' 墨狼 −' + damage : '') +
    (gain ? ' 你 ＋' + gain : '') +
    (received ? ' ・ ' + skill + ' −' + received : enemy ? ' ・ 已截斷攻勢' : ' ・ 勝！')
  return {
    ...b,
    hp,
    enemy,
    round: b.round + 1,
    chi: joint ? 0 : Math.min(2, b.chi + Number(normal || matched)),
    meds: b.meds - Number(heal),
    msg,
    damage,
    gain,
    received,
  }
}
