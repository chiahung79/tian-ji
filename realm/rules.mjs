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
export const elements = ['木','火','土','金','水']
export const relation = (n) => (n + (n < 5 ? 1 : 2)) % 5
export const pets = ['fox', 'wolf', 'dragon', 'bird']
export const petNames = ['小白', '墨狼', '澄瀾', '霜翎']
export const arts = [
  ['春歸', '療傷 35，擋下本回合攻擊'],
  ['裂月', '突襲，造成高額傷害'],
  ['回瀾', '補滿靈力，準備合擊'],
  ['星火', '立即破勢，下一擊加倍'],
]
export const rankOf = (s) => s.ranks?.[pets.indexOf(s.companion)] ?? 0
export const pearls = (s) => s.victories + herbsCount(s.shells) + herbsCount(s.feathers) + Number(s.starlit) + Number(s.studyRing === 1023)
  + Number(s.garden === 2) + Number(s.lights === 3) - s.ranks.reduce((a, b) => a + b, 0)
export function train(s) {
  if (!s.fox || rankOf(s) >= 3 || pearls(s) < 1) return false
  s.ranks[pets.indexOf(s.companion)]++
  return true
}
export const badges = (s) => [
  ['守鐘人', !!s.ending, '完成卷一'],
  ['三代拾遺', hasAlbum(s), '集齊渡川手札'],
  ['八印行者', s.seals === 8, '點亮書院八印'],
  ['五行通明', s.studyRing === 1023, '完成五行十題'],
  ['掌燈使', s.honours.includes('燈'), '在潮音洲點燈'],
  ['聽潮客', s.honours.includes('潮'), '讓潮水帶信'],
  ['靈契師', s.ranks.includes(3), '任一靈獸達到三階'],
  ['辨北人', s.starlit, '在星圖上找到北極星'],
  ['披星客', s.feathers === 7, '拾回三根信羽'],
  ['引路人', s.skies.includes('路'), '點亮山路'],
  ['放星人', s.skies.includes('天'), '把星還給夜空'],
  ['共書者', s.skies.includes('信'), '集齊信羽，和旅人共寫星圖'],
]
const starDefaults = () => ({ peak: 0, feathers: 0, starlit: false, skyEnding: '', skies: [] })
const tideDefaults = () => ({
  cards: Array(8).fill(''),
  tide: 0, finale: '', shells: 0, ranks: [0,0,0], studyRing: 0, honours: [], title: '',
})
export const fresh = () => ({
  schema: 5,
  ...tideDefaults(),
  ...starDefaults(),
  ranks: [0,0,0,0],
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
  if (value?.schema === 3) {
    const extras = tideDefaults()
    if (value.map === 2 || Object.keys(extras).some((k) => Object.hasOwn(value, k))) return null
    value = { ...value, ...extras, schema: 4 }
  }
  // Early local volume-two previews did not yet have individual study cards.
  if (value?.schema === 4 && !Object.hasOwn(value, 'cards')) value = { ...value, cards: Array(8).fill('') }
  if (value?.schema === 4) {
    const extras = starDefaults()
    if (value.map > 2 || value.face === 9 || value.companion === 'bird' ||
      !Array.isArray(value.ranks) || value.ranks.length !== 3 ||
      Object.keys(extras).some((k) => Object.hasOwn(value,k))) return null
    value = { ...value, ...extras, schema: 5, ranks: [...value.ranks,0] }
  }
  return usable(value) ? value : null
}
export function usable(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s) || s.schema !== 5) return false
  const blank = fresh()
  if (
    Object.keys(s).length !== Object.keys(blank).length ||
    !Object.keys(blank).every((k) => Object.hasOwn(s, k) && typeof s[k] === typeof blank[k])
  )
    return false
  if (s.name.length > 12 || ![0, 4, 5, 6, 7, 8, 9].includes(s.face) || s.revision >= Number.MAX_SAFE_INTEGER)
    return false
  if (!Array.isArray(s.cards) || s.cards.length !== 8 ||
    !s.cards.every((v) => typeof v === 'string' && v.length <= 42 && !/[\r\n]/.test(v))) return false
  if (!Array.isArray(s.lessons) || !s.lessons.every((n) => [0, 1, 2].includes(n)) ||
      new Set(s.lessons).size !== s.lessons.length) return false
  if (s.seals > trials.length || !pets.includes(s.companion) ||
    (s.companion === 'wolf' && !wolfReady(s)) || (s.companion === 'dragon' && !s.finale))
    return false
  const ints = [s.peak, s.feathers, s.tide, s.shells, s.studyRing, s.seals, s.revision, s.herbs, s.garden, s.victories, s.map, s.lights]
  if (
    !ints.every((n) => Number.isSafeInteger(n) && n >= 0) ||
    s.herbs > 7 ||
    s.map > 4 || s.peak > 6 || s.feathers > 7 ||
    ((s.map >= 3 || s.peak || s.feathers) && !s.finale) ||
    (s.map === 4 && s.peak < 4) || (s.peak >= 4 && s.victories < 3) ||
    (s.peak >= 5 && !s.starlit) || (s.peak === 6 && s.victories < 4) ||
    !Array.isArray(s.skies) || !s.skies.every((n) => ['路','天','信'].includes(n)) ||
    new Set(s.skies).size !== s.skies.length ||
    (s.skyEnding && (s.peak !== 6 || !s.skies.includes(s.skyEnding))) ||
    (s.skyEnding === '信' && s.feathers !== 7) ||
    s.tide > 4 || s.shells > 7 || s.studyRing > 1023 ||
    ((s.map === 2 || s.tide || s.shells) && !s.ending) ||
    (s.tide === 4 && s.victories < 2) ||
    !Array.isArray(s.honours) || !s.honours.every((n) => ['燈','潮'].includes(n)) ||
    new Set(s.honours).size !== s.honours.length ||
    (s.finale && (s.tide !== 4 || !s.honours.includes(s.finale))) ||
    !Array.isArray(s.ranks) || s.ranks.length !== 4 ||
    !s.ranks.every((n) => Number.isInteger(n) && n >= 0 && n <= 3) ||
    (s.ranks[0] && !s.fox) || (s.ranks[1] && !wolfReady(s)) || (s.ranks[2] && !s.finale) ||
    ((s.ranks[3] || s.companion === 'bird') && !s.skyEnding) || pearls(s) < 0 ||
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
    (s.title && !badges(s).some(([name, earned]) => earned && s.title === name)) ||
    (s.chase && (s.map !== 1 || s.lights === 3 || s.companion !== 'fox')) ||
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
  [
    [252,365],[472,267],[733,256],[762,199],[905,199],[934,256],[1170,258],
    [1300,359],[1390,453],[1270,640],[935,663],[948,868],[722,868],
    [741,663],[410,644],[315,545],
  ],
  [
    [306,510],[491,382],[675,294],[791,241],[907,241],[1060,355],[1190,390],[1390,503],
    [1240,557],[1400,684],[1040,802],[930,905],[690,905],[431,731],[262,640],[407,605],
  ],
  [
    [172,466],[300,365],[570,284],[774,274],[784,234],[886,234],[898,274],[1150,293],
    [1390,375],[1500,482],[1370,594],[1110,703],[992,734],[1024,910],[639,910],[681,735],
    [461,697],[255,598],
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
export const firstAltar = (s) => s.ending === '山' ? 'bell' : 'lotus'
export function quest(s) {
  if (s.skyEnding) return ['free', {路:'人間燈火',天:'星河入海',信:'眾人之圖'}[s.skyEnding], '尋訪信羽、再戰或返回故鄉']
  if (s.finale) {
    if (!s.map) return ['ferry','雪山來信','乘舟回潮音洲，尋找歸潮盤']
    if (s.map === 1) return ['exit','雪山來信','返回棲霞村搭船']
    if (s.map === 2) return ['compass','卷三・星落關','在歸潮盤追尋一枚雪羽']
    if (s.map === 3) {
      if (!s.peak) return ['inn','雪中客棧','去西邊客棧尋找晏師父']
      if (s.peak < 3) return (s.peak === 1) === (s.finale === '燈')
        ? ['maple','最後一盞燈','在紅楓下接住燈花']
        : ['ice','被凍住的潮聲','到東邊的冰泉聽回音']
      return s.peak === 3 ? ['cross','雪地狼蹤','擊退吊橋前的霜狼'] : ['cross','雲上之路','過吊橋前往觀星臺']
    }
    if (s.peak === 4) return ['dial','斗柄所指','在渾儀前連星辨北']
    if (s.peak === 5) return ['phoenix','孤星','在臺心喚醒守星的雪鳳']
    return ['dial','誰來引路？','到渾儀前交還星火']
  }
  if (s.ending && !s.finale) {
    if (!s.map) return ['ferry', '卷二・無人渡', '前往東南渡口，登船赴潮音洲']
    if (s.map === 1) return ['exit', '遠方的潮聲', '返回棲霞村搭船']
    if (!s.tide) return ['keeper', '一封濕透的信', '問問碼頭旁的青禾']
    if (s.tide <= 2) {
      const west = (s.tide === 1) === (firstAltar(s) === 'lotus')
      return west ? ['lotus', '蓮池借火', '到西側蓮池排出相生之序'] : ['bell', '金鈴止浪', '到東側鈴亭排出相剋之序']
    }
    if (s.tide === 3) return ['warden', '鎖潮之契', '在北方月門解開龍身的五行鎖']
    return ['compass', '寫給明天的信', '在中央陣盤交還龍珠']
  }
  if (!s.mirror) return ['master', '銅鐘為何不響？', '找茶樓前的晏師父']
  if (!s.fox) return ['spring', '泉底的呼救', '在西南的泉眼排出坎卦']
  if (s.wolf && !s.ending)
    return s.map
      ? ['exit', '把鐘聲帶回家', '沿石階返回棲霞村']
      : ['gate', '鐘聲該留給誰？', '走到北門，用殘音敲鐘']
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
export const tideSpells = [
  ...elements.map((name, i) => [name, ['青藤','流焰','重岩','飛刃','寒泉'][i], i + 10]),
  spells[4],
]
export function duel(s) {
  const sea = s.map === 2
  const peak = s.map >= 3
  const total = peak ? (s.map === 4 ? 420 : 245) + (s.skyEnding ? 80 : 0) : sea ? (s.finale ? 268 : 210) : s.wolf ? 180 : 138
  const rank = rankOf(s)
  return {
    sea, rank, peak, cooldown: 0, stagger: 0,
    enemyName: peak ? (s.map === 4 ? '霜翎' : '霜狼') : sea ? '五行鎖' : s.wolf ? '墨狼殘影' : '墨狼',
    hp: 100,
    companion: s.companion,
    enemy: total,
    total,
    round: 0,
    chi: Math.min(2, Number(s.lights === 3) + Number(s.lessons?.length === 3) +
      Number(sea && s.studyRing === 1023) + Number(s.companion === 'dragon')),
    meds: medicine(s),
    offset: peak ? Number(s.finale === '燈') : sea ? ({ 村: 4, 山: 1, 鈴: 3 }[s.ending] ?? 0) : s.wolf ? 1 : 0,
    guard: (s.bond === '青竹' ? 4 : 0) + (s.companion === 'fox' ? rank * 3 : 0),
  }
}
export function stance(b) {
  if (b.peak) {
    const storm = b.enemy * 2 <= b.total
    const [armor, , weak, force] = foe[(b.offset + b.round * (storm ? 2 : 1)) % 3]
    return [armor, storm ? '暴雪' : '冰刃', weak, force + (storm ? 17 : 6)]
  }
  if (!b.sea) return foe[(b.round + b.offset) % 3]
  const i = (b.offset + b.round * (b.enemy * 2 > b.total ? 1 : 2)) % 5
  return [elements[i] + '鎖', ['纏枝','燎原','山崩','刃雨','怒潮'][i], i, b.enemy * 2 > b.total ? 26 : 39]
}
export const tideWeak = (b) => (stance(b)[2] + 3) % 5
export function turn(b, move, bond) {
  const art = move === 15
  if (
    (art ? !b.rank || b.cooldown : !(b.sea ? tideSpells : spells).some((a) => a[2] === move)) ||
    !b.hp ||
    !b.enemy ||
    (move === 8 && b.chi < 2) ||
    (move === 9 && (!b.meds || b.hp === 100))
  )
    return null
  const [armor, skill, weak, force] = stance(b)
  const matched = b.sea ? move === 10 + tideWeak(b) : weak === move,
    joint = move === 8,
    heal = move === 9,
    normal = move === -1
  const counter = b.companion === 'wolf' ? 37 + b.rank * 3 : 31
  const surge = b.companion === 'dragon' ? b.rank * 8 : 0
  const open = b.stagger === 2
  const power = { fox: 12, wolf: 52, dragon: 24, bird: 24 }[b.companion] + b.rank * 6
  const strike = b.companion === 'bird' ? 24 + b.rank * 6 : 15
  const base = art ? power : joint ? (bond === '金桂' ? 52 : 44) + surge : matched ? counter : normal ? strike : heal ? 0 : 7
  const damage = open ? base * 2 : base
  const stagger = art && b.companion === 'bird' ? 2 : open ? 0 : b.stagger + Number(b.peak && matched)
  const enemy = Math.max(0, b.enemy - damage)
  const received = !enemy || matched || joint || art || open ? 0 : Math.max(0, force - b.guard - (normal ? 9 : 0))
  const gain = art && b.companion === 'fox' ? Math.min(100 - b.hp, 35) : heal ? Math.min(100 - b.hp, 55) : joint && bond === '月白' ? Math.min(100 - b.hp, 25) : 0
  const hp = Math.max(0, b.hp + gain - received)
  const msg =
    (open ? '破勢 ×2 ' : '') + (art ? arts[pets.indexOf(b.companion)][0] : matched ? armor + '破碎！' : joint ? petNames[pets.indexOf(b.companion)] + '，合擊！' : heal ? '回春散' : '') +
    (damage ? ' ' + b.enemyName + ' −' + damage : '') +
    (gain ? ' 你 ＋' + gain : '') +
    (received ? ' ・ ' + skill + ' −' + received : enemy ? ' ・ 已截斷攻勢' : ' ・ 勝！')
  return {
    ...b,
    hp,
    enemy,
    round: b.round + 1,
    stagger,
    cooldown: art ? 3 : Math.max(0,b.cooldown - 1),
    chi: art && b.companion === 'dragon' ? 2 : joint ? 0 : Math.min(2, b.chi + Number(normal || matched)),
    meds: b.meds - Number(heal),
    msg,
    damage,
    gain,
    received,
  }
}
