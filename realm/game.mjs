import {
  gua,
  trials,
  lightSeal,
  wolfReady,
  riverMarks,
  hasAlbum,
  medicine,
  fresh,
  unique,
  loadJourney,
  inside,
  route,
  distance,
  herbsCount,
  quest,
  duel,
  stance,
  spells,
  turn,
} from './rules.mjs'
const $ = (s) => document.querySelector(s)
const icons = {
  gamepad: 'M7 6h10c3 0 4 5 5 10s-4 4-6 0H8c-2 4-7 5-6 0S4 6 7 6ZM6 11h5M8.5 8.5v5M16 10h.4M18 13h.4',
  user: 'M8 9a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c0-9 16-9 16 0',
  map: 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6 3V6',
  home: 'M2 11l10-9 10 9H2m3 0v9h14v-9m-9 9v-6h4v6',
  book: 'M12 6Q8 2 2 4v15q6-2 10 1 4-3 10-1V4q-6-2-10 2v14',
  bag: 'M7 8 5 3l7 1 7-1-2 5m-10 0c-8 7-6 14 5 13 11 1 13-6 5-13ZM6 8h12m-6 3 3 3-3 3-3-3z',
  fox: 'M3 3l6 4 3-1 3 1 6-4-1 8 1 3-9 7-9-7 1-3zM7 12l2 2m8-2-2 2m-4 3h2',
  menu: 'M3 6h18M3 12h18M3 18h18',
  cross: 'M5 5l14 14M19 5 5 19',
  music: 'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
  muted: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  pin: 'M12 2l9 10-9 10-9-10zM9 12l3-3 3 3-3 3z',
  star: 'M12 2l2.8 6.4 7.2 1-5.2 4.9 1.3 7.2L12 18l-6.1 3.5 1.3-7.2L2 9.4l7.2-1z',
}
const icon = (name) =>
  `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[name]}"/></svg>`
for (const n of document.querySelectorAll('[data-icon]'))
  n.insertAdjacentHTML('afterbegin', icon(n.dataset.icon))
const btn = (act, label, cls = '', attrs = '') =>
  `<button data-do="${act}" class="${cls}" ${attrs}>${label}</button>`
const avatar = (n, cls = '') => `<i class="actor a${n} ${cls}" aria-hidden="true"></i>`
const escapeText = (str) => str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const key = 'tianji.zhaoye.1',
  modal = $('#modal'),
  world = $('#world'),
  field = $('#field')
let s = fresh(),
  raw = null,
  blocked = '',
  timer,
  ctx
let play = false,
  panel = '',
  battle = null,
  animating = false,
  study = 0,
  puzzle = null,
  detail = 2,
  imported
try {
  raw = localStorage.getItem(key)
  if (raw !== null) {
    const saved = loadJourney(JSON.parse(raw))
    if (saved) s = saved
    else blocked = '舊檔格式異常，原檔已保留'
  }
} catch {
  blocked = '無法讀取存檔'
}
function toast(msg, ms = 2650) {
  if (modal.open) {
    let feedback = modal.querySelector('.alert')
    if (!feedback) {
      feedback = document.createElement('p')
      feedback.className = 'alert warning'
      feedback.role = 'status'
      $('.sheet').append(feedback)
    }
    feedback.textContent = msg
    feedback.scrollIntoView({ block: 'nearest' })
    return
  }
  $('#notice').textContent = msg
  $('#notice').classList.add('visible')
  clearTimeout(timer)
  timer = setTimeout(() => $('#notice').classList.remove('visible'), ms)
}
function storeGame(candidate = s) {
  if (blocked) {
    if (candidate !== s) toast(blocked + '。未取代目前進度。')
    return false
  }
  try {
    if (localStorage.getItem(key) !== raw) throw new Error('conflict')
    const next = JSON.stringify({ ...candidate, revision: s.revision + 1 })
    localStorage.setItem(key, next)
    s = candidate
    s.revision++
    raw = next
    return true
  } catch (e) {
    blocked = e.message === 'conflict' ? '其他分頁已存檔，請先匯出進度再重整' : '無法寫入本機，請匯出進度'
    toast(blocked, 6000)
    return false
  }
}
window.addEventListener('storage', (e) => {
  if ((e.key === key || e.key === null) && e.newValue !== raw) {
    blocked = '其他分頁已變更存檔，請先匯出再重整'
    toast(blocked, 6000)
  }
})
// Short synthesized interface and impact effects. No external audio.
function sound(type = 'tap') {
  if (!s.sound || !window.AudioContext) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const [from, to, duration] = {
      bell: [820, 812, 1.7],
      wind: [160, 700, 0.46],
      hit: [185, 42, 0.32],
      tap: [510, 385, 0.065],
      bad: [148, 88, 0.23],
    }[type]
    const time = ctx.currentTime
    for (const factor of type === 'bell' ? [1, 1.51, 2.47] : [1]) {
      const o = ctx.createOscillator(),
        gain = ctx.createGain()
      o.type = type === 'hit' ? 'triangle' : 'sine'
      o.frequency.setValueAtTime(from * factor, time)
      o.frequency.exponentialRampToValueAtTime(to * factor, time + duration)
      gain.gain.setValueAtTime(0.001, time)
      gain.gain.exponentialRampToValueAtTime(0.06 / factor, time + 0.009)
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration)
      o.connect(gain).connect(ctx.destination)
      o.start()
      o.stop(time + duration)
    }
  } catch {
    return
  }
}
const keys = new Set()
let path = [],
  target = '',
  objects = [],
  zoom = 1,
  walked = false,
  stick = [0, 0],
  finger = null
let pet = { x: s.x - 80, y: s.y + 25 }
function stop() {
  keys.clear()
  path = []
  target = ''
  stick = [0, 0]
  finger = null
  $('#pad i').style.transform = ''
  $('#ring').hidden = true
  if (walked) {
    walked = false
    storeGame()
  }
  $('#hero i').className = 'actor a0'
}
function close() {
  panel = ''
  if (modal.open) modal.close()
  if (play && !battle) refresh()
}
function show(id, title, html, kicker = '天機　／　照夜行', type = '') {
  stop()
  panel = id
  modal.className = type
  modal.innerHTML = `<div class="sheet"><div class="kicker">${kicker}</div><h2 id="head">${title}</h2>${btn('close', icon('cross'), 'close', 'aria-label="關閉"')}${html}</div>`
  if (!modal.open) {
    $('#notice').classList.remove('visible')
    modal.showModal()
  }
  modal.querySelector('.close').focus({ preventScroll: true })
  modal.scrollTop = 0
}
const actions = (...options) =>
  '<div class="choices">' +
  options.map(([cmd, text], i) => btn(cmd, text, i === 0 ? 'primary' : 'line')).join('') +
  '</div>'
function talk(who, title, body, ...options) {
  show(
    'talk',
    title,
    `<p>${body}</p>${actions(...(options.length ? options : [['close', '離開']]))}${avatar(who, 'portrait')}`,
    '棲霞異聞',
    'dialogue',
  )
}
function menu() {
  show(
    'menu',
    '旅途選單',
    `<div class="gridmenu">${[
      ['map', '輿圖尋路'],
      ['party', '靈獸與隊伍'],
      ['oracle', '觀命閣'],
      ['library', '藏經閣'],
      ['journal', '悟道閣'],
      ['academy', '傳承書院'],
      ['school', '冒險篇章'],
      ['profile', '我的行囊'],
      ['help', '遊玩說明'],
      ['sound', s.sound ? '關閉音效' : '開啟音效'],
      ['home', '返回首頁'],
    ]
      .map(([cmd, label]) => btn(cmd, label, 'line'))
      .join('')}</div>`,
  )
}
function help() {
  show(
    'help',
    '怎麼玩',
    `<dl><dt>探索</dt><dd>點地面行走，點人物或上方名牌會自動走近調查。金色菱形指向主線，點任務可直接帶路。</dd>
  <dt>操作</dt><dd>方向鍵或 WASD 移動，E 或空白鍵互動。M 開地圖，Esc 開選單或關閉視窗。手機也能用左下搖桿。</dd>
  <dt>破印</dt><dd>從下往上看三條爻。點一下，就能把實線與斷線互換。想先練習，可去觀命閣。</dd>
  <dt>戰鬥</dt><dd>觀察墨狼的架勢再出招。普攻與破招能積蓄靈力，滿兩格可合擊。沒有倒數，撤離後可以重新挑戰。</dd></dl>${actions([play ? 'close' : 'start', play ? '回到旅途' : '進入遊戲'])}`,
  )
}
function home() {
  clearTimeout(timer)
  $('#notice').classList.remove('visible')
  stop()
  play = false
  close()
  field.hidden = true
  $('#home').hidden = false
  $('#duel').hidden = true
  $('#start').innerHTML = (s.started ? '繼續旅途' : '啟程入谷') + icon('arrow')
  const audio = $('.member [data-do="sound"]')
  audio.innerHTML = icon(s.sound ? 'music' : 'muted')
  audio.setAttribute('aria-pressed', String(s.sound))
  $('#storageWarning').textContent = blocked ? blocked + ' · 暫存遊玩' : ''
}
function start() {
  close()
  play = true
  $('#home').hidden = true
  field.hidden = false
  const first = !s.started
  s.started = true
  pet = { x: s.x - 86, y: s.y + 14 }
  refresh()
  camera()
  storeGame()
  if (blocked) toast(blocked + '。此局僅暫存，請匯出備份。', 5500)
  else if (first) toast('點擊晏師父，或用方向鍵走近他。', 3800)
}
function switchMap(map) {
  stop()
  s.chase = false
  s.map = map
  s.x = 807
  s.y = map ? 735 : 331
  pet = { x: s.x - 85, y: s.y + 10 }
  storeGame()
  close()
  camera()
  if (!reduced.matches) world.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 580 })
  sound('wind')
  toast(map ? '夜巡　·　迴音林' : '歸途　·　棲霞村')
}
function locations() {
  const obj = (id, label, x, y, px, py, actor = -1, kind = '') => ({ id, label, x, y, px, py, actor, kind })
  if (s.map)
    return [
      obj('beast', s.wolf ? '墨狼殘影' : '墨狼', 837, 344, 838, 457, 7),
      obj('flame', s.fire ? '離火 · 已解' : '長明燈', 295, 290, 424, 469, -1, s.fire ? 'lit' : ''),
      obj('bolt', s.thunder ? '震雷 · 已解' : '雷晶柱', 1412, 325, 1210, 459, -1, s.thunder ? 'lit' : ''),
      obj('exit', '返回棲霞村', 829, 819, 829, 791),
      obj('stone', '殘碑', 337, 610, 473, 590, -1, 'hiddenTreasure'),
    ]
  const group = [
    obj('master', '晏師父', 395, 417, 505, 437, 5),
    obj('girl', '青禾', 1280, 406, 1172, 425, 6, 'sidequest'),
    obj('spring', s.fox ? '湧泉' : '封印的泉眼', 192, 590, 320, 660, -1, s.fox ? 'lit' : ''),
    obj('gate', s.wolf && !s.ending ? '無聲鐘' : '鐘門 · 迴音林', 777, 175, 780, 261),
    obj('dock', '釣台', 1268, 701, 1219, 699, -1, 'hiddenTreasure'),
    obj('bridge', '風鈴', 1483, 333, 1440, 365, -1, 'hiddenTreasure'),
  ]
  if (s.garden === 1)
    [
      [520, 630],
      [991, 373],
      [1002, 683],
    ].forEach(([x, y], i) => {
      if (!(s.herbs & (1 << i))) group.push(obj('herb' + i, '星芒草', x, y, x, y, -1, 'herb'))
    })
  return group
}
const pos = (x, y) => `left:${x}px;top:${y}px`
function refresh() {
  objects = locations()
  const [goal, name, hint] = quest(s)
  $('#stars').hidden = !s.map || !s.fox || s.lights === 3
  $('#stars').innerHTML = s.chase
    ? '追螢　' + s.lights + ' / 3　·　暫停'
    : '帶小白追螢　' + s.lights + ' / 3　›'
  $('#stars').classList.toggle('lower', s.garden === 1)
  $('#wisp').hidden = !s.chase
  $('#needle').hidden = !s.chase
  if (s.chase) fly(0)
  const terrain = s.map ? 'grove' : 'village'
  world.className =
    terrain +
    (s.ending === '鈴' || (s.ending === '村' && !s.map) ? ' dawn' : '') +
    (s.ending === '山' && s.map ? ' dawn' : '')
  $('#pet').hidden = !s.fox
  $('#pet i').className = s.companion === 'wolf' ? 'actor a7' : 'actor a4'
  $('#pet').className = 'entity pet' + ['月白', '金桂', '青竹'].indexOf(s.bond)
  $('#place').textContent = s.map ? '迴音林' : '棲霞村'
  $('#task').innerHTML = `${icon('pin')}<span><b>${name}</b><small>${hint}</small></span>${icon('arrow')}`
  $('#side').hidden = !s.garden || s.garden === 2
  $('#side').textContent =
    '支線　' + (s.herbs === 7 ? '回報青禾' : '星芒草　' + herbsCount(s.herbs) + ' / 3') + '　›'
  $('#places').innerHTML = objects
    .map(
      (
        o,
      ) => `<button class="poi ${o.actor >= 0 ? 'npc' : ''} ${o.id === goal ? 'objective' : ''} ${o.kind}" style="${pos(o.x, o.y)};z-index:${o.y}" data-do="to.${o.id}" aria-label="${o.label}">
    ${o.actor >= 0 ? avatar(o.actor) : '<i class="glow"></i>'}<span>${o.label}</span></button>`,
    )
    .join('')
  updateNearby()
}
function mapScreen() {
  const main = quest(s)[0]
  show(
    'map',
    s.map ? '迴音林' : '棲霞村',
    `<div class="mini ${s.map ? 'grove' : 'village'}">${objects
      .map((o, i) =>
        btn(
          'to.' + o.id,
          String(i + 1),
          o.id === main ? 'goldspot' : '',
          `style="left:${o.x / 16.72}%;top:${o.y / 9.41}%" aria-label="前往${o.label}"`,
        ),
      )
      .join('')}
    <i style="left:${s.x / 16.72}%;top:${s.y / 9.41}%"></i></div><div class="maplist">${objects
      .map((o, i) => btn('to.' + o.id, i + 1 + '　' + o.label, o.id === main ? 'active' : ''))
      .join('')}</div>`,
    '輿圖　／　點選地點自動前往',
  )
}
function goto(id) {
  if (!play) start()
  close()
  stop()
  const o = objects.find((a) => a.id === id)
  if (!o) return
  target = o.id
  moveTo({ x: o.px, y: o.py })
}
function moveTo(to) {
  path = route(s.map, s, to)
  const end = path.at(-1)
  if (!end) {
    stop()
    return
  }
  $('#ring').style.cssText = pos(end.x, end.y)
  $('#ring').hidden = false
}
function near() {
  return objects
    .filter((p) => Math.hypot(s.x - p.px, s.y - p.py) < 92 || distance(p, s) < 125)
    .sort((a, b) => distance(a, s) - distance(b, s))[0]
}
function updateNearby() {
  const o = near(),
    el = $('#action')
  el.hidden = !o || path.length > 0
  if (o) el.innerHTML = '<kbd>E</kbd> ' + o.label + '　›'
}
function camera() {
  const w = field.clientWidth,
    h = field.clientHeight
  zoom = Math.max(w / 1672, h / 941, Math.min(0.78, Math.max(0.61, h / 1100)))
  const dx = Math.min(0, Math.max(w - 1672 * zoom, w * 0.5 - s.x * zoom))
  const dy = Math.min(0, Math.max(h - 941 * zoom, h * 0.56 - s.y * zoom))
  world.style.transform = `translate(${dx}px,${dy}px) scale(${zoom})`
  world.style.setProperty('--ui', Math.max(0.85, Math.min(1.75, 0.9 / zoom)))
  for (const [el, p] of [
    [$('#hero'), s],
    [$('#pet'), pet],
  ]) {
    el.style.transform = `translate(${p.x}px,${p.y}px)`
    el.style.zIndex = String(Math.floor(p.y) + 5)
  }
}
function axis(a, b) {
  return Number(keys.has(a) || keys.has(b))
}
let last = 0,
  frame = ''
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  requestAnimationFrame(tick)
  if (!play || modal.open || battle) return
  if (s.chase) fly(dt)
  if (
    !walked &&
    !path.length &&
    !target &&
    !keys.size &&
    !stick[0] &&
    !stick[1] &&
    (!s.fox || distance(s, pet) <= 85) &&
    !s.chase
  )
    return
  const step = dt * 365
  let dx = axis('d', 'arrowright') - axis('a', 'arrowleft') + stick[0],
    dy = axis('s', 'arrowdown') - axis('w', 'arrowup') + stick[1]
  const startX = s.x,
    startY = s.y
  if (dx || dy) {
    path = []
    target = ''
    $('#ring').hidden = true
    const len = Math.hypot(dx, dy)
    dx *= step / len
    dy *= step / len
    if (inside(s.map, s.x + dx, s.y)) s.x += dx
    if (inside(s.map, s.x, s.y + dy)) s.y += dy
  } else if (path.length) {
    const p = path[0],
      len = distance(p, s)
    if (len <= step) {
      s.x = p.x
      s.y = p.y
      path.shift()
    } else {
      s.x += ((p.x - s.x) * step) / len
      s.y += ((p.y - s.y) * step) / len
    }
  }
  dx = s.x - startX
  dy = s.y - startY
  const moving = !!(dx || dy)
  if (moving || walked || target) {
    const hero = $('#hero i')
    const next = moving
      ? 'actor running a' + (dy < -Math.abs(dx) * 1.6 ? 3 : 1 + (Math.floor(now / 155) % 2))
      : 'actor a0'
    if (next !== frame || hero.className !== next) {
      hero.className = next
      frame = next
    }
    hero.style.setProperty('--flip', dx < 0 ? '-1' : '1')
    walked = walked || moving
    if (!path.length && !keys.size && !stick[0] && !stick[1]) {
      const id = target
      stop()
      if (id) interact(id)
    }
    camera()
    updateNearby()
  }
  const gap = distance(s, pet)
  if (!battle && !modal.open && s.chase && distance(light, s) < 73) catchLight()
  if (s.fox && gap > 85 && dt > 0) {
    const speed = Math.min((gap - 84) / gap, dt * 6)
    pet.x += (s.x - pet.x) * speed
    pet.y += (s.y - pet.y) * speed
    $('#pet i').style.setProperty('--flip', (s.x < pet.x) !== (s.companion === 'wolf') ? '-1' : '1')
    camera()
  }
}
$('#camera').addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || e.target.closest('button')) return
  const rect = world.getBoundingClientRect()
  stop()
  moveTo({ x: (e.clientX - rect.left) / zoom, y: (e.clientY - rect.top) / zoom })
})
function handlePad(e) {
  if (e.pointerId !== finger) return
  const r = $('#pad').getBoundingClientRect(),
    dx = e.clientX - r.left - r.width / 2,
    dy = e.clientY - r.top - r.height / 2
  const n = Math.max(1, Math.hypot(dx, dy))
  stick = n > 6 ? [dx / n, dy / n] : [0, 0]
  $('#pad i').style.transform = `translate(${stick[0] * 23}px,${stick[1] * 23}px)`
}
$('#pad').onpointerdown = (e) => {
  stop()
  finger = e.pointerId
  e.currentTarget.setPointerCapture(finger)
  handlePad(e)
}
$('#pad').onpointermove = handlePad
$('#pad').onlostpointercapture = () => stop()
window.addEventListener('resize', () => {
  if (play) camera()
})
window.addEventListener('blur', stop)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stop()
})
window.addEventListener('pagehide', stop)

function learn(i) {
  s.learned = unique(s.learned, i)
  storeGame()
}
function interact(id) {
  stop()
  const give = (n, title, body, actor) => {
    learn(n)
    sound('bell')
    const inscription = riverMarks.find(([id]) => id === n)
    if (inscription) {
      talk(actor, title, body + '　背面還有一行小字，落款是「' + inscription[2] + '」。',
        ['river', hasAlbum(s) ? '拼合三代手札' : '查看渡川手札'], ['read.' + n, '看卦象'], ['close', '收下拓印'])
    } else talk(actor, title, body, ['read.' + n, '翻閱「' + gua[n][0] + '」卦'], ['close', '收下拓印'])
  }
  if (id.startsWith('herb')) {
    if (s.garden !== 1) return
    s.herbs |= 1 << Number(id.at(-1))
    storeGame()
    refresh()
    sound('wind')
    toast(s.herbs === 7 ? '星芒草已集齊，交給青禾吧。' : '採得星芒草　' + herbsCount(s.herbs) + ' / 3')
  }
  if (id === 'master') {
    if (!s.mirror)
      talk(
        5,
        '晏師父',
        '昨晚我敲了十二下鐘，山上卻只回了一聲狼嚎。你聽，西南邊那口泉裡，有東西在撓石頭。',
        ['mirror', '接過三爻鏡'],
        ['close', '再等等'],
      )
    else if (s.ending)
      give(
        7,
        '晏師父',
        s.ending === '鈴'
          ? '小白如今走到哪裡，都有人聽得出牠的鈴聲。'
          : s.ending === '村'
            ? '孩子又會踩著鐘聲去上學了。可那頭狼，再也沒來過。'
            : '昨晚村裡沒響鐘。人人都到橋上，等山谷那一聲回唱。',
        5,
      )
    else
      talk(
        5,
        '晏師父',
        s.fox
          ? '這小傢伙名叫小白。牠的鈴鐺曾經和山裡的狼一起唱歌。'
          : '把鏡子借給泉水。兩岸斷開，河心相連，就能聽見藏在水裡的聲音。',
        ['track', '循線前往'],
        ['close', '知道了'],
      )
  }
  if (id === 'girl') {
    if (!s.garden)
      talk(
        6,
        '青禾',
        '我在替受傷的山獸配藥，還差三株星芒草。往村裡找找，草尖帶著一點金光。',
        ['accept', '幫忙採藥'],
        ['close', '稍後再來'],
      )
    else if (s.garden === 2)
      talk(
        6,
        '青禾',
        '回春散已包好了。每次交手都能多帶一包，別捨不得用。',
        ['read.4', '看看藥簍上的山印'],
        ['close', '道別'],
      )
    else if (s.herbs === 7)
      talk(6, '青禾', '你也發現了吧？那道狼爪印只有三趾。牠負了傷，才一路拖著墨痕下山。', [
        'give',
        '交出三株草藥',
      ])
    else
      talk(
        6,
        '青禾',
        '已找到 ' + herbsCount(s.herbs) + ' 株。打開輿圖找「星芒草」，我在這裡等你。',
        ['map', '攤開輿圖'],
        ['close', '我再找找'],
      )
  }
  if (id === 'gate') {
    if (!s.fox)
      talk(
        0,
        '無聲鐘',
        '一縷黑霧死死纏著鐘舌。西南方傳來細小的抓撓聲。',
        ['track', '去看看'],
        ['close', '返回'],
      )
    else if (s.wolf && !s.ending)
      talk(
        4,
        '小白',
        '殘音只夠敲一次。讓它留在村裡，渡船就能照舊報時。讓它回到山裡，墨狼就能聽見同伴。',
        ['finish.村', '為渡船報時'],
        ['finish.山', '為山林引路'],
        ...(s.lights === 3 ? [['finish.鈴', '借小白的鈴聲合鳴']] : []),
        ['close', '再想一想'],
      )
    else if (s.ending)
      talk(
        4,
        '小白',
        '風裡還有舊日的氣味。要重返迴音林，與墨狼的殘影再戰嗎？',
        ['enter', '返回迴音林'],
        ['read.7', '看鐘上的乾卦'],
        ['close', '留在村裡'],
      )
    else switchMap(1)
  }
  if (id === 'exit') switchMap(0)
  if (id === 'spring') {
    if (!s.mirror)
      talk(
        4,
        '泉底的聲音',
        '「喂，別踩我的尾巴！」水面浮起三道刻痕。也許茶樓前的老人知道怎麼解。',
        ['to.master', '去找晏師父'],
        ['close', '離開'],
      )
    else if (s.fox) party()
    else seal(2)
  }
  if (id === 'flame') {
    if (s.fire) book(5)
    else seal(5)
  }
  if (id === 'bolt') {
    if (s.thunder) book(1)
    else seal(1)
  }
  if (id === 'beast') {
    if (!s.thunder || !s.fire)
      talk(
        7,
        '墨狼',
        '一團黑影從石門後撲來。小白咬住你的衣角，把你往後拉了兩步。先解開林中兩道封印！',
        ['track', '去破印'],
        ['close', '退後'],
      )
    else fight()
  }
  if (id === 'dock') give(3, '一尾銀魚', '魚尾拍開了水面，釣線底下卻鉤著一片刻有澤紋的銅箔。', 0)
  if (id === 'bridge') give(6, '橋邊的風鈴', '你掀起風鈴下擺。風穿過缺口，發出小小一聲，銅舌上刻著巽紋。', 0)
  if (id === 'stone') give(0, '崩落的碑文', '你撥開青苔，看見三排斷開的石痕。泥土裡藏著一枚坤印。', 4)
}
function seal(i) {
  puzzle = i
  study = 0
  mirrorView()
}
function bars(n) {
  return (
    '<span class="bars" aria-hidden="true">' +
    [2, 1, 0].map((bit) => '<i class="' + (n & (1 << bit) ? 'solid' : 'split') + '"></i>').join('') +
    '</span>'
  )
}
function mirrorView() {
  const real = puzzle !== null,
    g = gua[real ? puzzle : study]
  show(
    'mirror',
    real ? { 1: '雷晶柱', 2: '泉眼', 5: '長明燈' }[puzzle] : '三爻鏡',
    `
  <div class="mirror"><div class="dial">${[2, 1, 0]
    .map((i) => {
      const solid = !!(study & (1 << i))
      return btn(
        'flip.' + i,
        `<i class="${solid ? 'solid' : 'split'}"></i>`,
        'stroke',
        `aria-label="${['下', '中', '上'][i]}爻，${solid ? '陽' : '陰'}" aria-pressed="${solid}"`,
      )
    })
    .join('')}</div><div>
  <div class="result">${real ? '所需卦象' : '當前卦象'}</div><h3>${g[0]}為${g[1]}</h3><p>${g[2]}</p><small>點選爻線切換陰陽<br>從下往上讀，實為陽、斷為陰。</small></div></div>
  <div class="reading" aria-live="polite">鏡面　·　${gua[study][0]}為${gua[study][1]}　／　${[1, 2, 4].map((b) => (study & b ? '陽' : '陰')).join('　')}</div>
  ${real ? actions(['unlock', '破除封印'], ['hint', '查看圖示']) : actions(['read.' + study, '查閱卦象'], ['journal', '記下心得'])}
  <div id="hint" role="status"></div>`,
    real ? '三爻鏡　／　解印' : '觀命閣　／　八卦取象練習',
  )
}
function unlock() {
  if (puzzle === null) return
  if (study !== puzzle) {
    sound('bad')
    $('#hint').textContent =
      '鏡面還沒對上。再看看' +
      ['最下面', '中間', '最上面'][[1, 2, 4].findIndex((b) => !!((study ^ puzzle) & b))] +
      '那一爻。'
    return
  }
  const n = puzzle
  puzzle = null
  if (n === 2) s.fox = true
  if (n === 5) s.fire = true
  if (n === 1) s.thunder = true
  pet = { x: s.x + 68, y: s.y + 31 }
  learn(n)
  refresh()
  sound('bell')
  if (n === 2)
    talk(
      4,
      '小白，加入隊伍',
      '「總算出來了！那頭狼連我的鈴聲都吞了。喂，你往北走，我來聞路。」牠甩甩尾巴，抖了你一身水。',
      ['party', '看看小白'],
      ['close', '一起出發'],
    )
  else {
    close()
    toast(
      '習得「' +
        gua[n][0] +
        gua[n][1] +
        '」　' +
        (s.fire && s.thunder ? '月門的黑霧散開了。' : '還有一道封印。'),
    )
  }
}
function party() {
  show(
    'party',
    '同行之人',
    `<div class="party">${avatar(0)}<div><h3>沈硯</h3><p>棲霞村的守鐘人弟子　·　氣血 100</p><small>${s.mirror ? '三爻鏡已裝備' : '尚未取得三爻鏡'}　／　回春散 × ${medicine(s)}</small></div></div>
    ${
      s.fox
        ? `<div class="party">${avatar(s.companion === 'wolf' ? 7 : 4)}<div><h3>${s.companion === 'wolf' ? '墨狼' : '小白'}</h3><p>${s.companion === 'wolf' ? '破招傷害 ＋6' : '山裡的鈴狐　·　合擊夥伴'}</p><small>選一枚結繩改變戰力。追螢 ${s.lights} / 3。${s.lights === 3 ? '開戰靈力 ＋1' : ''}</small></div></div>
    <div class="bonds">${['月白', '金桂', '青竹'].map((b, i) => btn('bond.' + i, b + '<small>' + ['合擊回血 25', '合擊傷害 ＋8', '受傷減少 4'][i] + '</small>', s.bond === b ? 'primary' : 'line')).join('')}</div>`
        : '<p>泉眼下似乎有什麼正等著你。</p>'
    }
    ${actions(['close', play ? '繼續探索' : '回首頁'], ['spirits', '靈獸閣'])}`,
    '天機　／　隊伍',
  )
}
function ending(choice) {
  s.ending = choice
  learn(7)
  refresh()
  sound('bell')
  if (choice === '鈴') {
    talk(
      4,
      '隱章・雙聲',
      '小白躍上鐘架，放出三隻流螢。船家聽見了鐘，狼群聽見了鈴。從此，每逢歸渡，兩岸都有回音。',
      ['journal', '記下這一夜'],
      ['spirits', '探望墨狼'],
      ['close', '回村探索'],
    )
    return
  }
  talk(
    choice === '山' ? 4 : 5,
    choice === '村' ? '尾聲・歸渡' : '尾聲・山鳴',
    choice === '村'
      ? '鐘響時，最後一班渡船正好靠岸。小白站在橋上，等了很久，山裡沒有回聲。'
      : '那一夜，渡船點了三盞燈才找到岸。山巔卻先後傳來兩聲長嚎。小白的尾巴搖個不停。',
    ['journal', '翻開遊記'],
    ['spirits', '探望墨狼'],
    ['close', '留在村裡探索'],
  )
}
let phase = 0
const light = { x: 0, y: 0 }
function fly(dt) {
  const [x, y] = [
    [540, 487],
    [1090, 528],
    [813, 624],
  ][s.lights]
  if (!reduced.matches) phase += dt * 1.23
  light.x = x + 98 * Math.sin(phase)
  light.y = y + 52 * Math.cos(phase * 1.6)
  $('#wisp').style.transform = 'translate(' + light.x + 'px,' + light.y + 'px)'
  const dx = light.x - s.x,
    dy = light.y - s.y
  $('#needle').style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)'
  $('#needle').hidden = false
}
function catchLight() {
  s.lights++
  phase = 0
  sound('bell')
  if (s.lights === 3) {
    s.chase = false
    stop()
    refresh()
    storeGame()
    talk(
      4,
      '靈獸成長・雙音鈴',
      '三點星火鑽進小白的銅鈴。鈴聲回來了！從現在開始，開戰便有一格靈力。' +
        (s.ending ? '' : '在鐘門敲鐘時，試著讓牠加入。'),
      ['close', '摸摸小白'],
    )
  } else {
    refresh()
    storeGame()
    toast('收下螢光　' + s.lights + ' / 3　·　跟著箭頭跑！', 1250)
  }
}
function chase() {
  if (s.chase) {
    s.chase = false
    storeGame()
    refresh()
    return
  }
  talk(
    4,
    '追螢・找回鈴聲',
    '帶我靠近三隻金色流螢，說不定鈴鐺就會再響！跟著腳邊的金箭頭移動，或直接點螢光。不計時，隨時可以停。',
    ['hunt', s.companion === 'wolf' ? '換小白同行，一起追螢' : '一起跑！'],
    ['close', '下次再說'],
  )
}
function fight() {
  clearTimeout(timer)
  $('#notice').classList.remove('visible')
  stop()
  close()
  battle = duel(s)
  field.hidden = true
  $('#duel').hidden = false
  $('#duel').innerHTML =
    `<div class="combatScene">${avatar(0, 'fighter')}${avatar(s.companion === 'wolf' ? 7 : 4, 'ally')}${avatar(7, 'monster')}<div id="impact"></div><b id="damage"></b></div><div id="fightHud"></div>`
  fightHud()
}
function fightHud() {
  const b = battle,
    [armor, skill, weak, power] = stance(b)
  const health = (name, n, max) =>
    `<div class="health"><b>${name}</b><small>${n} / ${max}</small><div><i style="width:${(100 * n) / max}%"></i></div></div>`
  $('#fightHud').innerHTML = `<div class="life">${health('沈硯', b.hp, 100)}
    <span>第 ${b.round + 1} 回合</span>${health(s.wolf ? '墨狼殘影' : '墨狼', b.enemy, b.total)}</div>
    <div class="intent"><b>${armor}　·　${skill}</b>　傷害 ${power} <em>${[, '以雷打斷', '以水洗去', , , '以火融化'][weak]}</em></div>
    <div class="commands"><div class="feedback"><span>靈力　${'◆'.repeat(b.chi) + '◇'.repeat(2 - b.chi)}</span><span role="status">${b.msg || '看準敵方架勢，用卦術破招！'}</span>${btn('retreat', '撤離')}</div>
    <div class="spellbar">${spells
      .map(([symbol, label, id], i) =>
        btn(
          'cast.' + id,
          `${id >= 0 && id < 8 ? bars(id) : '<strong>' + (id === 8 && b.companion === 'wolf' ? '狼' : symbol) + '</strong>'}<span>${label}<small>${['傷害 15・格擋', '破炎甲', '破霜甲', '斷蓄勢', '消耗兩格', '＋55　×' + b.meds][i]}</small></span>`,
          'spell skill' + i,
          (id === 8 && b.chi < 2) || (id === 9 && (!b.meds || b.hp === 100)) ? 'disabled' : '',
        ),
      )
      .join('')}</div></div>`
}
function leaveBattle() {
  battle = null
  $('#duel').hidden = true
  field.hidden = false
  refresh()
  camera()
}
function cast(id) {
  if (!battle || animating) return
  const b = turn(battle, id, s.bond)
  if (!b) return
  animating = true
  battle = b
  const el = $('.combatScene')
  el.className = 'combatScene fx fx' + id + (b.received ? ' counter' : '')
  $('#damage').textContent = b.damage ? '−' + b.damage : '＋' + b.gain
  sound(id === 9 ? 'bell' : id === 8 ? 'wind' : 'hit')
  setTimeout(
    () => {
      animating = false
      el.className = 'combatScene'
      if (b.enemy && b.hp) {
        fightHud()
        return
      }
      leaveBattle()
      if (!b.hp) {
        talk(
          4,
          '先退一步',
          '小白用尾巴替你擋住了最後一爪。看清墨狼的架勢，破招就能讓牠停手。藥和氣血都已補滿。',
          ['fight', '再戰一次'],
          ['close', '回林中整備'],
        )
        return
      }
      const again = s.wolf
      s.wolf = true
      s.victories++
      storeGame()
      refresh()
      sound('bell')
      if (again)
        talk(
          4,
          '試劍成功',
          '打散了墨狼的殘影。你和小白這次用了 ' + b.round + ' 回合。',
          ['fight', '再練一場'],
          ['close', '繼續探索'],
        )
      else
        talk(
          7,
          '墨狼的殘音',
          '墨色散去。獨狼咬著半截鐘繩，對著空谷一聲聲地叫。牠只是想再聽一回同伴的回應。',
          ['return', '帶殘音回村'],
          ['close', '再留一會兒'],
        )
    },
    reduced.matches ? 90 : 740,
  )
}

const lessons = [
  {
    name: '陰陽與爻', image: 1, prompt: '一聲春雷',
    text: '三爻鏡裡，每一橫叫作「爻」。連成一線的是陽爻，中間留空的是陰爻。讀卦從下往上，像一株草從土裡冒出頭。',
    question: '請看左邊的震卦。陽爻在哪一層？',
    choices: ['最上方', '最下方', '正中央'], answer: 1,
    why: '震為雷。最底下的一道陽爻，像一道從地底傳出的雷聲。',
  },
  {
    name: '水火取象', image: 2, prompt: '泉底與燈心',
    text: '坎為水，上下兩道都是陰爻，中間為陽。離為火，恰好相反。記住泉眼和燈心，一個中間連著，一個中間留空。',
    question: '若把坎卦的三道爻全都翻轉，會看到哪一卦？',
    choices: ['離為火', '震為雷', '巽為風'], answer: 0,
    why: '從下往上，陰陽陰翻成陽陰陽。迴音林的長明燈正等著這個卦象。',
  },
  {
    name: '山澤辨象', image: 4, prompt: '山巔與湖口',
    text: '艮為山，頂上一道陽爻像山稜。兌為澤，頂上一道陰爻像打開的湖口。試著從上往下比一比，再按下、中、上的順序讀。',
    question: '水面泛起銀光，拓印從下往上是陽、陽、陰。這枚銅箔上刻著什麼？',
    choices: ['艮為山', '坎為水', '兌為澤'], answer: 2,
    why: '兌卦只有頂端是陰爻。到棲霞村東南的釣台走走，看看能不能找到它。',
  },
]
function trial() {
  const step = s.seals
  const target = trials[step]
  const message = target ? target[1] : s.ending ? '墨狼聽見了你的呼喚。' : '完成《照夜行》，就能與墨狼結契。'
  const ring = [7, 3, 5, 1, 0, 4, 2, 6].map((id, i) => {
    const lit = trials.slice(0, step).some(([n]) => n === id)
    const angle = i * Math.PI / 4
    const position = 'left:' + (50 + 40 * Math.sin(angle)) + '%;top:' + (50 - 40 * Math.cos(angle)) + '%'
    return btn('seal.' + id, bars(id) + gua[id][0], lit ? 'lit' : '',
      'style="' + position + '" aria-label="' + gua[id][0] + '卦"' + (lit ? ' disabled' : ''))
  })
  show('trial', '八卦試煉', `
    <div class="circle">${ring.join('')}
      <div class="riddle"><small>${step} / 8</small><h3>${message}</h3></div>
    </div>
    <p id="clue" role="status">${target ? '讀中央的線索，點選相應的卦象。' : '八印齊明。可到靈獸閣查看墨狼。'}</p>
    ${actions(target ? ['clue', '請師父提示'] : ['spirits', '前往靈獸閣'], ['academy', '返回書院'])}`,
  '傳承書院　／　取象練習', 'trial')
}
function chooseSeal(id) {
  const next = lightSeal(s.seals, id)
  if (next === s.seals) {
    $('#clue').textContent = gua[id][0] + '為' + gua[id][1] + '，再試另一卦。'
    sound('bad')
    return
  }
  s.seals = next
  storeGame()
  sound('bell')
  trial()
  if (next < trials.length) $('#clue').textContent = gua[id][0] + '為' + gua[id][1] + '，點亮了！再看下一個線索。'
}
function academy() {
  show('academy', '傳承書院', `
    <div class="studyIntro">${avatar(5)}<p>「會看山水，就會讀卦。先跟我學三課，再到村裡試試。」<small>晏師父</small></p></div>
    ${lessons.map(({ name, image, prompt }, i) => btn('lesson.' + i,
      bars(image) + '<span>' + name + '<small>' + prompt + '</small></span>' +
      (s.lessons.includes(i) ? '已修習' : '入課') + icon('arrow'), 'course')).join('')}
    <p>修習 ${s.lessons.length} / 3　·　${s.lessons.length === 3 ? '已領悟「靜心」，開戰靈力 ＋1。' : '完成三課可領悟「靜心」，開戰靈力 ＋1。'}</p>
    ${btn('trial', '八卦試煉　' + s.seals + ' / 8　·　點亮八印　›', 'line wide')}
    <small>卦象取自《周易・說卦傳》。比喻是記憶提示，封印與招式為故事創作。</small>
    ${actions(['oracle', '三爻鏡練習'], ['library', '查閱八卦'])}`, '天機　／　八卦入門')
}
let lessonId = 0
function lesson(i) {
  lessonId = i
  const l = lessons[i]
  show('lesson', l.prompt, `
    <div class="lesson">${bars(l.image)}<p>${l.text}</p></div>
    <p>${l.question}</p>
    <div class="answers">${l.choices.map((c, n) => btn('answer.' + n, c, 'line')).join('')}</div>
    <p id="feedback" role="status"></p>
    ${actions(['academy', '返回書院'], ['practice.' + l.image, '試著變卦'])}`, '傳承書院　／　' + l.name)
}
function answer(n) {
  const l = lessons[lessonId]
  const result = $('#feedback')
  if (n !== l.answer) {
    result.textContent = '再試一次。留意連成一線的陽爻，以及中間斷開的陰爻。'
    return
  }
  if (!s.lessons.includes(lessonId)) {
    s.lessons.push(lessonId)
    storeGame()
  }
  modal.querySelectorAll('.answers button').forEach((b, i) => {
    if (i === n) b.className = 'primary'
    else b.disabled = true
  })
  result.textContent = '答對了！' + l.why + (s.lessons.length === 3 ? '　已領悟「靜心」。' : '')
  sound('bell')
}
function spirits() {
  const level = s.fox ? 1 + s.lights : 0
  show('spirits', '靈獸閣', `
    <div class="companion">${avatar(4)}<div><h3>鈴狐・小白</h3>
    <p>${['棲霞村的泉水下，傳來微弱的鈴聲。', '初契　·　習得靈獸合擊', '相知　·　第一點螢光', '相伴　·　鈴聲漸響', '共鳴　·　雙音鈴已甦醒'][level]}</p>
    <small>羈絆　${'◆'.repeat(level) + '◇'.repeat(4-level)}</small></div></div>
    <div class="companion">${avatar(7)}<div><h3>墨狼</h3>
    <p>${wolfReady(s) ? '與墨狼合力，破招傷害 ＋6。' : '完成《照夜行》並點亮八印，邀牠同行。'}</p>
    <small>八卦試煉　${s.seals} / 8</small></div></div>
    ${wolfReady(s) ? btn('swap', s.companion === 'wolf' ? '換小白同行' : s.chase ? '暫停追螢，邀墨狼同行' : '邀墨狼同行', 'primary wide') : btn('trial', '挑戰八卦試煉', 'line wide')}
    <dl><dt>結繩</dt><dd>${s.fox ? (s.companion === 'wolf' ? '墨狼' : '小白') + '已繫上「' + s.bond + '」。在隊伍裡更換結繩，調整合擊療傷、傷害或防禦。' : '向晏師父借三爻鏡，去西南泉眼解印。小白入隊後就能選擇結繩。'}</dd>
    <dt>追螢　${s.lights} / 3</dt><dd>帶小白去迴音林，靠近三點流螢。雙音鈴會在開戰時多給一格靈力，也能改變鐘聲的去處。</dd></dl>
    ${actions(s.fox ? ['party', '選擇結繩'] : ['start', s.started ? '繼續尋找' : '啟程入谷'], ...(s.fox ? [['start', '回到旅途']] : []))}`, '天機　／　山靈契約')
}
function about() {
  show('about', '關於天機', `
    <p>渡口有一口鐘。百年前，它聽三代人商量一條河的去向。百年後，山裡的狼偷走了它的聲音。</p>
    <p>《照夜行》從這個夜晚開始。你可以帶著白狐進林尋聲，或是翻開《渡川》，親自做出當年改變渡口的六次抉擇。兩篇都能獨立遊玩。</p>
    <p>在傳承書院練習辨卦，把路上見到的卦象收進圖鑑，也可以把自己的理解寫進手記。</p>
    <small>天機是單人冒險與傳統文化學習空間。故事借用八卦意象，不預測個人命運。進度只存在此瀏覽器。</small>
    ${actions(['school', '挑選篇章'], ['academy', '進入書院'])}`, '天機　／　守鐘人的故事')
}
const faces = [[0, '沈硯'], [4, '小白'], [6, '青禾'], [5, '晏師父'], [7, '墨狼']]
let face
function editMember() {
  face = s.face
  show('edit', '編輯旅人檔案', `
    <label for="alias">旅人稱號　<small>最多 12 字，請使用暱稱</small></label>
    <input id="alias" maxlength="12" autocomplete="off" placeholder="無名旅人">
    <div class="faces">${faces.map(([n, label]) => btn('face.' + n, avatar(n), '',
      'aria-label="' + label + '" aria-pressed="' + (face === n) + '"')).join('')}</div>
    ${actions(['saveMember', '儲存檔案'], ['profile', '取消'])}`, '會員中心　／　本機會員')
  $('#alias').value = s.name
}
function school() {
  show(
    'school',
    '冒險篇章',
    `<div class="chapter">${avatar(4)}<h3>照夜行</h3><p>與白狐同行，習得坎、離、震三道卦術。</p>${btn('start', s.started ? '繼續旅途' : '啟程入谷', 'primary')}</div>
  <p><b>渡川　·　前傳</b><br>鐘聲尚在的年代。化身渡口的鐘，聽三代人的心願，六次抉擇改寫兩岸風景。獨立雙卷存檔。</p>
  ${btn('river', '尋找三代人的手札', 'line')}
  ${classic ? `<a href="${classic}" class="line asbtn">進入《渡川》　↗</a>` : '<small>單檔版僅收錄《照夜行》。完整專案保留《渡川》入口。</small>'}`,
    '天機　／　冒險與傳承',
  )
}
function book(i = detail) {
  detail = i
  const [a, b, tip, fiction] = gua[i]
  show(
    'library',
    '八卦圖鑑',
    `<div class="catalog">${gua.map(([name, attribute], n) => btn('read.' + n, bars(n) + '<span>' + name + '・' + attribute + (s.marks.includes(n) ? ' ★' : '') + '</span>', (n === i ? 'chosen ' : '') + (s.learned.includes(n) ? 'learned' : ''))).join('')}</div>
  <div class="entry"><h3>${a}為${b}</h3>${btn('mark', icon('star') + (s.marks.includes(i) ? '已收藏' : '收藏'), 'favorite')}<p>${tip}</p><small>${s.learned.includes(i) ? '已拓印' : '未拓印'}　／　遊戲故事</small><p>${fiction}</p></div>
  <small>取象參考《周易・說卦傳》、臺大開放式課程《周易哲學》八卦取象。記憶提示為改寫，卦術與戰鬥效果為遊戲創作。</small>
  ${actions(['practice.' + i, '用三爻鏡練習'], ['journal', '我的遊記'])}`,
    '藏經閣　／　拓印 ' + s.learned.length + ' / 8',
  )
}
function river() {
  const pages = riverMarks.map(([id, site, author, words], i) => {
    const found = s.learned.includes(id)
    return `<div class="fragment">${bars(id)}<div>
      <small>${i === 2 ? '迴音林' : '棲霞村'}　／　${site}</small>
      <h3>${found ? author : '尚未拓印'}</h3>
      ${found ? '<p>' + words + '</p>' : ''}
    </div></div>`
  })
  show('river', '渡川手札', pages.join('') +
    (hasAlbum(s)
      ? '<p>三張拓印疊在一起，竟是一張渡口的舊藥方。小白嗅了嗅，帶你找齊了藥材。每場戰鬥多一包回春散。</p>'
      : '<p>打開輿圖，尋找三處微光。收齊三代人的留字，能找回守渡人的藥方。</p>') +
    actions(play ? ['map', '打開輿圖'] : ['start', '前往探索'], ['school', '冒險篇章']),
    '支線　／　鐘聲的來處')
}
function journal() {
  const log = []
  if (s.mirror) log.push('在茶樓前，晏師父把三爻鏡交給了我。')
  if (s.fox) log.push('我用坎水破了泉封。小白說牠來帶路。')
  if (s.garden === 2) log.push('青禾替我包了兩份回春散。')
  if (s.fire) log.push('長明燈裡，火心留了一道缺口。')
  if (s.thunder) log.push('雷從下方升起，我聽見石門在顫。')
  if (s.wolf) log.push('墨狼交出了殘音。原來牠也在尋人。')
  if (s.lights === 3) log.push('三點螢光回到小白的鈴裡。')
  if (s.ending)
    log.push(
      s.ending === '鈴'
        ? '雙聲　／　鐘鈴相和，兩岸都有回音。'
        : s.ending === '山'
          ? '山鳴　／　我把鐘聲還給山林。'
          : '歸渡　／　我留下了報時的鐘聲。',
    )
  show(
    'journal',
    '我的遊記',
    `${btn('river', '渡川手札　' + riverMarks.filter(([id]) => s.learned.includes(id)).length + ' / 3　›', 'line')}
  <ul>${log.map((v) => '<li>' + v + '</li>').join('') || '<li>開始旅途後，經歷會記在這裡。</li>'}</ul>
  <label for="memo">手記　·　記下你在旅途中發現的事</label>
  <textarea id="memo" maxlength="1200" placeholder="若只有一次敲鐘的機會，我會留給誰？">${escapeText(s.note)}</textarea>
  <small id="saved">僅保存在此瀏覽器，可隨行囊匯出。</small>
  ${actions(['close', '收起遊記'], ['library', '翻查圖鑑'])}`,
    '悟道閣　／　私人手記',
  )
  $('#memo').oninput = (e) => {
    s.note = e.target.value
    $('#saved').textContent = storeGame() ? '已儲存在此裝置。' : '暫存中，請至行囊匯出。'
  }
}
function profile() {
  show(
    'profile',
    '會員中心',
    `<div class="identity">${avatar(s.face)}<div><h3>${escapeText(s.name) || '無名旅人'}</h3><small>書院修習 ${s.lessons.length} / 3　${s.lessons.length === 3 ? '靜心' : ''}</small></div>${btn('edit','編輯','line')}</div>
  <div class="stats"><div><b>${s.learned.length} / 8</b>卦象拓印</div><div><b>${s.victories}</b>戰鬥勝利</div><div><b>${herbsCount(s.herbs)} / 3</b>星芒草</div></div>
  <p>${s.started ? (s.map ? '迴音林' : '棲霞村') + '　／　' + quest(s)[1] : '尚未啟程'}</p>
  ${btn('trial', '八卦試煉　' + s.seals + ' / 8　›', 'line wide')}
  <p class="marks">收藏　${s.marks.map((i) => btn('read.' + i, gua[i][0] + gua[i][1], 'line')).join('') || '在藏經閣可收藏卦象'}</p>
  <small>會員檔案僅存於此瀏覽器，沒有雲端同步。備份含稱號、手記、收藏、修習、靈獸與《照夜行》進度。換裝置前請先匯出。戰鬥中斷會回到開戰前。</small>
  ${blocked ? '<p class="warning">' + blocked + '。目前只暫存於記憶體。</p>' : ''}
  ${actions(['export', '匯出存檔'], ['import', '匯入'], ['journal', '手記'])}
  ${btn('reset', '重新開始故事', 'reset')}`,
    '天機　／　本機旅人',
  )
}
function backup() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'TianJi-Zhaoye-' + Date.now() + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
$('#restore').onchange = async (e) => {
  const f = e.target.files[0]
  e.target.value = ''
  if (!f) return
  try {
    if (f.size > 40000) throw new Error()
    const data = loadJourney(JSON.parse(await f.text()))
    if (!data) throw new Error()
    if (panel !== 'profile') return
    imported = data
    show(
      'confirm',
      '載入此旅途？',
      '<p>卦象拓印 ' +
        data.learned.length +
        ' / 8，勝利 ' +
        data.victories +
        ' 次。匯入會換掉會員檔案、修習、照夜行進度、手記與收藏。</p>' +
        actions(['profile', '取消'], ['apply', '確認匯入'], ['export', '先備份目前進度']),
    )
  } catch {
    toast('存檔不完整或版本不符，未變更目前的旅途。')
  }
}
function command(cmd) {
  const [act, arg] = cmd.split('.')
  if (battle) {
    if (animating) return
    if (act === 'cast') cast(Number(arg))
    if (act === 'retreat') {
      leaveBattle()
      toast('已退回林中，隨時可以重新挑戰。')
    }
    return
  }
  if (act !== 'sound') sound()
  switch (act) {
    case 'chase':
      chase()
      break
    case 'hunt':
      s.companion = 'fox'
      s.chase = true
      storeGame()
      close()
      break
    case 'start':
      start()
      break
    case 'home':
      home()
      break
    case 'close':
      close()
      break
    case 'sound':
      s.sound = !s.sound
      storeGame()
      if (play) menu()
      else home()
      sound('bell')
      break
    case 'map':
      mapScreen()
      break
    case 'help':
      help()
      break
    case 'menu':
      menu()
      break
    case 'to':
      goto(arg)
      break
    case 'track': {
      const id = quest(s)[0]
      if (id === 'free') mapScreen()
      else goto(id)
      break
    }
    case 'side':
      if (s.herbs === 7) goto(s.map ? 'exit' : 'girl')
      else if (s.map) goto('exit')
      else mapScreen()
      break
    case 'interact':
      if (near()) interact(near().id)
      else toast('靠近人物或機關後再試。')
      break
    case 'mirror':
      s.mirror = true
      storeGame()
      close()
      toast('取得三爻鏡　·　西南泉眼傳來一陣抓撓聲')
      break
    case 'accept':
      s.garden = 1
      storeGame()
      close()
      toast('支線　·　在棲霞村採集三株星芒草')
      break
    case 'give':
      s.garden = 2
      learn(4)
      close()
      toast('獲得艮卦拓印　·　每場戰鬥多一份回春散')
      break
    case 'enter':
      switchMap(1)
      break
    case 'return':
      switchMap(0)
      break
    case 'finish':
      ending(arg)
      break
    case 'party':
      party()
      break
    case 'bond':
      s.bond = ['月白', '金桂', '青竹'][Number(arg)]
      storeGame()
      party()
      break
    case 'fight':
      fight()
      break
    case 'oracle':
    case 'practice':
      puzzle = null
      study = Number(arg || 0)
      mirrorView()
      break
    case 'flip':
      study ^= 1 << Number(arg)
      mirrorView()
      modal.querySelector('[data-do="' + cmd + '"]').focus({ preventScroll: true })
      break
    case 'hint':
      $('#hint').innerHTML = bars(puzzle) + '<span>請讓鏡面與左方三道爻線相同。</span>'
      break
    case 'unlock':
      unlock()
      break
    case 'about':
      about()
      break
    case 'spirits':
      spirits()
      break
    case 'trial':
      trial()
      break
    case 'seal':
      chooseSeal(Number(arg))
      break
    case 'clue':
      $('#clue').textContent = gua[trials[s.seals][0]][2]
      break
    case 'swap':
      if (!wolfReady(s)) break
      s.chase = false
      s.companion = s.companion === 'wolf' ? 'fox' : 'wolf'
      storeGame()
      party()
      break
    case 'academy':
      academy()
      break
    case 'lesson':
      lesson(Number(arg))
      break
    case 'answer':
      answer(Number(arg))
      break
    case 'edit':
      editMember()
      break
    case 'face':
      face = Number(arg)
      modal.querySelectorAll('.faces button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.do === cmd)))
      break
    case 'saveMember':
      s.name = $('#alias').value.trim()
      s.face = face
      storeGame()
      profile()
      break
    case 'school':
      school()
      break
    case 'library':
      book()
      break
    case 'read':
      book(Number(arg))
      break
    case 'mark':
      s.marks = s.marks.includes(detail) ? s.marks.filter((n) => n !== detail) : unique(s.marks, detail)
      storeGame()
      book()
      break
    case 'river':
      river()
      break
    case 'journal':
      journal()
      break
    case 'profile':
      profile()
      break
    case 'export':
      backup()
      break
    case 'import':
      $('#restore').click()
      break
    case 'apply':
      if (panel === 'confirm' && imported) {
        if (!storeGame({ ...imported, revision: s.revision })) break
        imported = null
        home()
        toast(blocked || '旅途已匯入')
      }
      break
    case 'reset':
      show(
        'confirm',
        '從頭啟程？',
        '<p>角色、靈獸與拓印將從頭開始。你的會員檔案、修習、手記、收藏和《渡川》存檔都會保留。</p>' +
          actions(['profile', '先不要'], ['export', '先匯出'], ['erase', '確認重玩']),
      )
      break
    case 'erase':
      if (panel === 'confirm') {
        const { revision, name, face, lessons, seals, marks, note, sound } = s
        if (!storeGame({ ...fresh(), revision, name, face, lessons, seals, marks, note, sound })) break
        home()
      }
      break
  }
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('[data-do]')
  if (button && !button.disabled) {
    button.focus({ preventScroll: true })
    command(button.dataset.do)
  }
})
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  close()
})
modal.addEventListener('click', (e) => {
  if (e.target === modal) close()
})
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.metaKey || e.ctrlKey || modal.open || !play) return
  const k = e.key.toLowerCase()
  if (battle) {
    if (!e.repeat && /^[1-6]$/.test(k)) cast(spells[Number(k) - 1][2])
    return
  }
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
    e.preventDefault()
    keys.add(k)
    return
  }
  if (e.repeat || (e.key === ' ' && e.target.closest('button'))) return
  const cmd = { e: 'interact', ' ': 'interact', m: 'map', b: 'profile', escape: 'menu' }[k]
  if (typeof cmd === 'string') {
    e.preventDefault()
    command(cmd)
  }
})
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()))
function lights(el, num) {
  const stars = document.createElement('div')
  stars.className = 'stars'
  stars.setAttribute('aria-hidden', 'true')
  stars.innerHTML = Array.from(
    { length: num },
    (_, i) =>
      `<i style="left:${(17 + i * 37) % 100}%;top:${((i * 53) % 95) + 5}%;animation-delay:-${(i * 7.13) % 6}s;animation-duration:${4 + (i % 4)}s"></i>`,
  ).join('')
  el.append(stars)
}
lights($('#sparkles'), 53)
lights($('#home'), 30)
home()
requestAnimationFrame(tick)
