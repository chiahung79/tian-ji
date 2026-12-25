import {
  gua,
  arts, pets, petNames, rankOf, pearls, train, elements, relation, badges, tideSpells, tideWeak,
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
const terrainsCSS = ['village', 'grove', 'isle', 'snow', 'sky']
const places = ['棲霞村', '迴音林', '潮音洲', '星落關', '觀星臺']
const sprites = [4,7,8,9]
const petId = () => sprites[pets.indexOf(s.companion)]
const allyName = () => petNames[pets.indexOf(s.companion)]
let official = null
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
  if (official) return false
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
      ['atlas', '山海誌'],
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
  <dt>渡海</dt><dd>卷一敲鐘後，前往村東南搭船。卷二的蓮池與金鈴亭用到五行，書院可以先練習。</dd>
  <dt>靈獸</dt><dd>從隊伍進入靈獸閣，用潮珠培育同行夥伴。每場戰鬥勝利可獲得一顆潮珠。</dd>
  <dt>戰鬥</dt><dd>觀察墨狼的架勢，或用相剋招式擊破五行鎖。普攻與破招能積蓄靈力，滿兩格可合擊。按 1 至 6 出招，靈獸升至一階後可用 7 施展契技，需等三回合。雪山戰中破招兩次，下一回合免傷且傷害加倍。撤離後可以重新挑戰。</dd></dl>${actions([play ? 'close' : 'start', play ? '回到旅途' : '進入遊戲'])}`,
  )
}
const covers = ['#village','#tide','#stars']
function cover(volume) {
  const second = volume === 1, third = volume === 2
  const demo = third ? !s.finale : second && !s.ending
  $('#home').classList.toggle('second', second || third)
  $('#home').classList.toggle('third', third)
  for (const [i, el] of [...document.querySelectorAll('.eyebrow button')].entries())
    el.setAttribute('aria-pressed', String(i === volume))
  $('h1 span').textContent = ['卷一','卷二','卷三'][volume]
  $('h1').setAttribute('aria-label', '照夜行，' + $('h1 span').textContent)
  $('article p').innerHTML = third
    ? '大雪封關，星光一夜之間落盡。<br>循信羽登上觀星臺，替雪鳳找回北方。'
    : second
    ? '空船逆流而上，載來一封百年前的信。<br>渡海赴潮音洲，解開青龍的五行鎖。'
    : '村裡的鐘，昨夜被一頭狼偷走了聲音。<br>帶上三爻鏡，和白狐一起追進山林。'
  $('#start').dataset.do = demo ? (third ? 'previewStars' : 'preview') : 'start'
  $('#start').innerHTML = (demo ? (third ? '試玩卷三' : '試玩卷二') : s.started ? '繼續旅途' : '啟程入谷') + icon('arrow')
}
function previewTide() {
  show('preview', '借一段旅途', `<div class="vista isle"></div>
    <p>這艘空船，只在黃昏靠岸。選一種鐘聲，直接體驗卷二。不同鐘聲會改變島上的線索和戰鬥順序。</p>
    <small>試玩不存檔，回首頁即結束。正篇進度、會員和手記都會保留。</small>
    ${actions(['demo.村','留給村民'], ['demo.山','還給山林'], ['demo.鈴','鐘鈴合鳴'])}`, '照夜行　／　獨立試玩')
}
function previewStars() {
  show('previewStars','雪落渡口',`<div class="vista snow"></div>
    <p>一封信凍在你的船槳上。青禾說，星落關的客棧昨夜住進了七個人，今早卻只剩七雙鞋。</p>
    <small>選擇卷二的結局，帶澄瀾上山。試玩不存檔，回首頁即結束。</small>
    ${actions(['borrow.燈','我點亮了渡燈'],['borrow.潮','我把信交給海潮'])}`,'照夜行　／　卷三試玩')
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
  if (official) {
    s = official
    official = null
    $('#guest').hidden = true
  }
  const volume = covers.indexOf(location.hash)
  cover(volume >= 0 ? volume : s.finale ? 2 : Number(!!s.ending))
  $('.account').lastChild.textContent = s.name || '會員中心'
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
  if (official) toast('點左上任務可自動帶路。')
  else if (blocked) toast(blocked + '。此局僅暫存，請匯出備份。', 5500)
  else if (first) toast('點擊晏師父，或用方向鍵走近他。', 3800)
}
function switchMap(map) {
  stop()
  s.chase = false
  const [x,y] = map === 0 && s.map === 2 ? [1100,570] : map === 3 && s.map === 4 ? [835,365]
    : [[807,331], [807,735], [830,744], [820,766], [830,774]][map]
  s.map = map
  s.x = x
  s.y = y
  pet = { x: s.x - 85, y: s.y + 10 }
  storeGame()
  close()
  camera()
  if (!reduced.matches) world.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 580 })
  sound('wind')
  toast(['歸途　·　棲霞村','夜巡　·　迴音林','卷二　·　潮音洲','卷三　·　星落關','雲端　·　觀星臺'][map])
}
function locations() {
  const obj = (id, label, x, y, px, py, actor = -1, kind = '') => ({ id, label, x, y, px, py, actor, kind })
  if (s.map >= 3) {
    const sites = s.map === 3 ? [
      obj('inn','晏師父',310,461,430,486,5),
      obj('maple','楓燈',210,688,448,633),
      obj('ice','冰泉',1385,452,1182,490),
      obj('cross',s.peak >= 4 ? '吊橋・觀星臺' : '霜狼',836,273,835,365,s.peak >= 4 ? -1 : 7),
      obj('exit','返回潮音洲',820,865,820,805),
    ] : [
      obj('dial','渾儀',838,187,838,320),
      obj('phoenix','霜翎',838,493,739,460,9),
      obj('pavilion','問星亭',189,348,374,423),
      obj('exit','返回星落關',830,863,830,810),
    ]
    for (const [i,[map,x,y,px,py]] of [[3,1190,700,1024,652],[3,552,313,613,402],[4,1310,409,1228,475]].entries())
      if (map === s.map && !(s.feathers & (1 << i))) sites.push(obj('feather' + i,'信羽',x,y,px,py,-1,'hiddenTreasure'))
    return sites
  }
  if (s.map === 2) {
    const sites = [
      obj('keeper', '青禾', 1070, 594, 990, 598, 6, 'sidequest'),
      obj('lotus', '映火蓮池', 231, 458, 374, 464),
      obj('bell', '金鈴亭', 1413, 352, 1240, 411),
      obj('warden', s.finale ? '潮影' : '澄瀾', 829, 266, 830, 317, 8),
      obj('compass', '歸潮盤', 842, 448, 773, 478),
      obj('exit', '乘舟返村', 830, 841, 830, 798),
    ]
    for (const [i, [x,y,px,py]] of [[350,670,486,597],[1390,587,1232,554],[423,244,523,330]].entries())
      if (!(s.shells & (1 << i))) sites.push(obj('shell' + i, '潮珠', x, y, px, py, -1, 'hiddenTreasure'))
    return sites
  }
  if (s.map === 1)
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
  if (s.ending) group.push(obj('ferry', '乘舟・潮音洲', 1440, 543, 1164, 524))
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
  $('#stars').hidden = s.map !== 1 || !s.fox || s.lights === 3
  $('#stars').innerHTML = s.chase
    ? '追螢　' + s.lights + ' / 3　·　暫停'
    : '帶小白追螢　' + s.lights + ' / 3　›'
  $('#stars').classList.toggle('lower', s.garden === 1)
  $('#wisp').hidden = !s.chase
  $('#needle').hidden = !s.chase
  if (s.chase) fly(0)
  const terrain = terrainsCSS[s.map]
  world.className =
    terrain +
    ((s.ending === '鈴' && s.map < 2) || (s.ending === '村' && !s.map) ? ' dawn' : '') +
    (s.ending === '山' && s.map === 1 ? ' dawn' : '') +
    (s.map === 4 && s.skyEnding ? ' star' + s.skyEnding : '') +
    (s.map === 2 && s.finale ? (s.finale === '燈' ? ' lanterns' : ' moonlit') : '')
  $('#pet').hidden = !s.fox
  $('#pet i').className = 'actor a' + petId()
  $('#pet').className = 'entity pet' + ['月白', '金桂', '青竹'].indexOf(s.bond)
  $('#place').textContent = places[s.map]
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
    places[s.map],
    `<div class="mini ${terrainsCSS[s.map]}">${objects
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
    $('#pet i').style.setProperty('--flip', (s.x < pet.x) !== (s.companion !== 'fox') ? '-1' : '1')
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
  if (s.map >= 3) return summitInteraction(id)
  if (s.map === 2) return islandInteraction(id)
  if (id === 'ferry') return talk(6, '遲了百年的信',
    '船自己靠了岸。艙裡只有半封信，落款是阿禾。你看，她把收信人寫成了「下一個敲鐘的人」。',
    ['sail','隨青禾渡海'],['close','稍後再去'])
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
function islandInteraction(id) {
  if (id === 'exit') return switchMap(0)
  if (id.startsWith('shell')) {
    const i = Number(id.at(-1))
    if (s.shells & (1 << i)) return
    s.shells |= 1 << i
    storeGame()
    refresh()
    sound('bell')
    return talk(petId(), '潮珠・' + herbsCount(s.shells) + ' / 3',
      ['蚌殼裡睡著一小片晚霞。你碰了碰它，聽見有人在削船槳。', '潮水把一串舊銅錢推了上來。最小的那枚，穿著一顆珠子。', '你搖了搖桃枝。落下來的珠子，裡頭有一艘很小很小的船。'][i] +
      '　潮珠 ＋1。可以在靈獸閣培育夥伴。', ['spirits','前往靈獸閣'],['close','繼續找'])
  }
  const next = quest(s)[0]
  if (id === 'keeper') {
    if (!s.tide) return talk(6, '青禾・潮音洲', {
      村: '昨夜船都回了家。可山裡沒了聲音，只有蓮池還在回唱。先去西邊聽聽。',
      山: '狼群歸了山，卻有一艘船整夜找不著岸。東邊的金鈴一直替它報時。',
      鈴: '昨夜鐘鈴一同響，我才聽出第三個聲音。它從蓮池一路傳進了海裡。',
    }[s.ending] + '信上寫著「解開兩道鎖，替我把名字還給龍」。', ['letter','接過阿禾的信'],['close','等等'])
    return talk(6, '青禾', s.finale ? '我會把今天的事寫進船簿。一百年後，還會有人讀到我們的名字。' :
      '信角的字跡被海水泡開了。記得，蓮池要借力生長，金鈴要用力制止。', ['phases','讀五行圖'],['close','回廣場'])
  }
  if (id === 'compass' && s.tide === 4 && !s.finale)
    return talk(8, '歸潮盤・最後一封信', '「澄瀾，不必再等我了。往後，你想把船帶到哪裡？」龍把珠子交給你。點亮渡燈，能替夜航的船照路。交給海潮，每封沒寄出的信都會漂向遠方。',
      ['resolve.燈','點亮渡燈'], ['resolve.潮','交給海潮'], ['close','再想一下'])
  if (id === 'warden' && (s.tide === 3 || s.finale))
    return talk(8, s.finale ? '潮影試劍' : '澄瀾・最後一道鎖', s.finale ? '再與我的潮影切磋一次？勝出可再得一顆潮珠。' :
      '我叫澄瀾，是阿禾的渡船。她走那天，吩咐我等她。如今連鱗片都長成了鎖。請你用相剋的招式打碎它，鎖弱時會變得更快。', ['fight','迎戰五行鎖'], ['phases','先看五行圖'], ['close','整備'])
  if (id === 'lotus' || id === 'bell') {
    if (id === next) {
      weave = [id === 'lotus' ? 4 : 3]
      return altar()
    }
    if (s.finale) return phases(id === 'lotus' ? 0 : 5)
  }
  if (s.finale) return talk(8, '從雪山寄來的信',
    '七個旅人消失了，只留下七雙鞋。信紙背面是晏師父的字跡。「沈硯，帶上三爻鏡。這一次換你來找我。」',
    ['ascend','循雪羽去星落關'], ['recall','回想卷二結局'], ['close','暫留島上'])
  talk(8, '潮聲未歇', '還有一件事。' + quest(s)[2] + '。', ['track','循聲前往'],['close','繼續探索'])
}

const elementButtons = (cmd) => '<div class="elements">' + elements.map((el,i) =>
  btn(cmd + '.' + i, el, 'el el' + i)).join('') + '</div>'
const ringGuide = '<small>相生　木 → 火 → 土 → 金 → 水 → 木<br>相剋　木 → 土 → 水 → 火 → 金 → 木</small>'
let weave = []
function altar() {
  const west = quest(s)[0] === 'lotus'
  show('altar', west ? '映火蓮池' : '金鈴亭', `
    <p>${west ? '水裡映出一盞沒有火的燈。讓五行依次相生，點亮五瓣蓮花。' : '金鈴顫動，浪越湧越高。從金開始，依序選出它所剋的下一行。'}</p>
    <div class="chain">${elements.map((_,i) => '<b>' + (elements[weave[i]] || '·') + '</b>').join('')}</div>
    ${elementButtons('weave')}<p role="status" id="answer">下一步，${elements[weave.at(-1)]}${west ? '生' : '剋'}什麼？</p>
    ${ringGuide}`, '潮音洲　／　' + (west ? '相生' : '相剋'))
}
function weaveNext(i) {
  const west = quest(s)[0] === 'lotus'
  const last = weave.at(-1)
  if (relation(last + (west ? 0 : 5)) !== i) {
    $('#answer').textContent = '沒有回應。從' + elements[last] + '沿著相' + (west ? '生' : '剋') + '的箭頭再走一步。'
    return
  }
  weave.push(i)
  if (weave.length < 5) return altar()
  s.tide++
  storeGame()
  refresh()
  sound('bell')
  talk(8, west ? '蓮心的筆跡' : '金鈴裡的名字', west ?
    '蓮燈映出阿禾的字。「水漲那年，我把最後一個孩子抱上了船。澄瀾卻不肯走，非要等我上船。」' :
    '鈴舌上刻著一個又一個名字。每唸一個，潮水就退一分。唸到最後，你才發現，船簿上從來沒有阿禾。',
    ['track', quest(s)[1]], ['close','留在原地'])
}
const letters = [
  '「雪裡瞧不見石階，我在每個轉彎都打了結。」紙角有半截紅繩。',
  '「我眼睛不好，師父說，聽到水聲就往左。」這張紙有一股鹹味。',
  '「我們七個約好，誰先到家，就把自己走過的那一段畫下來。」最後一筆拐向客棧。',
]
function summitInteraction(id) {
  if (id === 'exit') return switchMap(s.map - 1)
  if (id.startsWith('feather')) {
    const i = Number(id.at(-1))
    if (s.feathers & (1 << i)) return
    s.feathers |= 1 << i
    storeGame()
    refresh()
    sound('bell')
    return talk(6,'旅人的信羽・' + herbsCount(s.feathers) + ' / 3',letters[i] +
      '　潮珠 ＋1。' + (s.feathers === 7 ? '三羽拼出一張空白的圖。到渾儀前，讓旅人自己畫完它。' : '星落關有兩片，觀星臺有一片。'),
      ['journal','讀信'],['close','收起信羽'])
  }
  const next = quest(s)[0]
  if (id === 'inn' && !s.peak) return talk(5,'晏師父・七雙鞋',
    '那晚，大雪把山路蓋平了。七個客人各脫下一雙濕鞋，說要借我的筆。天亮時，人都走了。你聽，樓上卻還有筆尖刮紙的聲音。' +
    (s.finale === '燈' ? '渡燈照到了楓葉，先去看那裡。' : '你寄出的信回來了，在冰泉底下。'),
    ['acceptSnow','接過空白的客簿'],['close','再等等'])
  if (id === 'inn') return talk(5,'晏師父','在兩處山坡和臺邊的松樹下，找找帶字的羽毛。你已帶回 ' +
    herbsCount(s.feathers) + ' 片。', ['map','看輿圖'],['journal','翻閱信羽'])
  if (id === 'maple' || id === 'ice') {
    const lamp = id === 'maple'
    const seen = s.peak >= 3 || (s.peak === 2 && lamp === (s.finale === '燈'))
    if (next === id || seen) {
      if (!seen) {
        s.peak++
        storeGame()
        refresh()
      }
      return talk(lamp ? 0 : 8, lamp ? '楓下的燈花' : '冰裡的回聲', (lamp ?
        '我把渡燈舉高，雪地裡浮出七行足跡。每行都停在同一塊石板前。石板下藏著七支筆，每一支都還是溫的。' :
        '冰面下有七個人影，赤著腳，圍著一隻白鳥。他們說「別再拿自己的羽毛填路了，我們可以自己走。」') +
        (s.peak === 3 ? '　客簿上浮出兩個字「抬頭」。一頭狼守在吊橋口。' : ''),
        ['close','收起三爻鏡'])
    }
  }
  if (id === 'cross' && s.peak >= 4) return talk(5,'腳下的雲海','橋的另一邊，雪落到一半就成了星光。',
    ['summit','走上觀星臺'],['fight','再戰霜狼'],['close','回客棧附近'])
  if (id === 'cross' && s.peak === 3) return talk(7,'霜狼・斷橋',
    '這是七個人留在雪地裡的恐懼。看準架勢，破招兩次就能讓牠失衡。趁機合擊，傷害加倍！',
    ['fight','守住吊橋'],['spirits','培育靈獸'],['close','再找線索'])
  if (id === 'pavilion') return talk(5,'問星亭','斗口有兩顆指極星。從天璇往天樞的方向看，沿線再走約五個星距。今晚的北方，就在那裡。',
    ['chart','展開星圖'],['close','回到臺上'])
  if (id === 'dial' && s.peak === 4) return chart(0,true)
  if (id === 'phoenix' && s.peak >= 5) return talk(9,'雪鳳・霜翎',s.peak === 5 ?
    '我拔下七根羽毛，把七個人送進天上。他們再走一步就是懸崖。若我熄了星火，誰來替他們照路？' :
    '我還記得那場暴雪。要跟我再走一回嗎？', ['fight',s.peak === 5 ? '迎著暴雪上前' : '再戰雪鳳'],['spirits','調整隊伍'],['close','稍候'])
  if (id === 'dial' && s.peak === 6) {
    if (s.skyEnding) return starEpilogue()
    const choices = [['starEnd.路','把星火留在山路'],['starEnd.天','讓七星回到夜空']]
    if (s.feathers === 7) choices.push(['starEnd.信','攤開旅人的圖'])
    return talk(9,'七個人的歸途','七個旅人都醒了。要是把星火鋪在山路，他們今晚就能回家。若讓七星升空，往後每一個迷路的人都能看見。' +
      (s.feathers === 7 ? '有人把筆遞給了你。' : '還缺 ' + (3-herbsCount(s.feathers)) + ' 片信羽，或許還有別的辦法。'),
      ...choices,['close','再走走'])
  }
  talk(5,'雪裡的腳印',quest(s)[2] + '。', ['track','循跡前往'],['close','繼續探索'])
}
function starEpilogue() {
  const story = {
    路:'七雙鞋在門口排了一夜。天亮時，鞋裡都是熱的。七個人輪流在關口掌燈，等下一個晚歸的人。',
    天:'霜翎收起翅膀。七人一同等到天亮，辨清北方才下山。許多年後，青禾在船上認出了那七點光。',
    信:'每人只記得一小段路。一人畫水聲，一人畫紅繩，最後一人把圖貼在客棧門上。天上的星沒少，地上的人也都回來了。',
  }
  talk(9,'卷三・' + quest(s)[1],story[s.skyEnding] + '　霜翎已結契。', ['spirits','邀霜翎同行'],['journal','翻開遊記'],['close','留在臺上'])
}

// Schematic diagrams. The second view zooms out to show five pointer spacings.
const dipper = [['天樞',90,35],['天璇',81,78],['天璣',59,77],['天權',55,39],
  ['玉衡',39,28],['開陽',24,23],['搖光',9,48]]
let chartStep = 0, atDial = false
function chart(step = 0, story = false) {
  chartStep = step
  atDial = story
  const seek = step === 7
  const nodes = seek ? [['甲',19,27],['乙',76,15],['丙',75,68]] : dipper
  const lines = dipper.slice(0, step).map(([,x,y]) => x + ',' + y).join(' ')
  const hint = seek ? '從天璇經天樞，再延伸約五倍間距。哪一顆最接近北極星？'
    : (step < 4 ? '先連斗身' : '再沿斗柄向外') + '　·　請點「' + dipper[step][0] + '」'
  show('chart', '北斗辨北', `<p>${hint}</p>
    <div class="nightChart">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${seek ? '<path d="M28 93 L36 80 M28 93 H14 L20 80 H36"/>' :
          '<polyline points="' + lines + '"/>' + (step >= 4 ? '<path d="M55 39 L90 35"/>' : '')}
      </svg>
      ${seek ? '<span style="left:28%;top:93%">天璇</span><span style="left:36%;top:80%">天樞</span>' : ''}
      ${nodes.map(([name,x,y],i) => btn('star.'+i,'✦<small>'+name+'</small>',!seek && i < step ? 'lit' : '',
        'style="left:'+x+'%;top:'+y+'%"' + (!seek && i < step ? ' disabled' : ''))).join('')}
    </div>
    <p id="starHint" role="status">${seek ? '斗口兩顆星是辨認方向的線索。' : '天樞 → 天璇 → 天璣 → 天權 → 玉衡 → 開陽 → 搖光'}</p>
    <small>示意圖，非即時星空。首次辨北可得一顆潮珠。</small>`, '傳承書院　／　觀星　' + step + ' / 8')
}
function pickStar(i) {
  if (panel !== 'chart') return
  if (i !== (chartStep === 7 ? 1 : chartStep)) {
    $('#starHint').textContent = chartStep === 7 ? '再試試，沿左下往右上看，超過天樞後再量五段。' : '這是' + dipper[i][0] + '，先找' + dipper[chartStep][0] + '。'
    return
  }
  sound('bell')
  if (chartStep < 7) return chart(chartStep+1,atDial)
  const first = !s.starlit
  s.starlit = true
  if (atDial) s.peak = 5
  storeGame()
  show('north','找到北極星',`<div class="vista sky"></div>
    <p>北極星在小熊座，並非北斗七星之一。它靠近北天極，在北半球可用來辨認北方。${first ? '　潮珠 ＋1。' : ''}</p>
    ${atDial ? '<p>渾儀一轉，七雙鞋的主人出現在雲上。霜翎展翼攔住了你。</p>' : ''}
    ${actions(atDial ? ['track','走向霜翎'] : ['academy','回書院'], ['chart','再練一次'],['close','收起星圖'])}`, '傳承書院　／　辨北人')
}

function epilogue() {
  const lamp = s.finale === '燈'
  talk(8, lamp ? '卷二・長明之渡' : '卷二・潮來有信', (lamp ?
    '第一盞燈亮起時，船夫在船簿最後添了一行。「阿禾，今日到岸。」此後每逢黃昏，澄瀾都會銜燈去接最後一班船。' :
    '青禾把半封信摺成紙船。月光下，岸邊漂來一整片白帆。澄瀾認出最前頭那一艘，船頭畫著阿禾的小指印。') +
    '　澄瀾已結契，可在靈獸閣邀牠同行。', ['ascend','前往星落關'], ['spirits','邀請新夥伴'], ['journal','翻開遊記'], ['close','繼續探索'])
}

function atlas(i = s.map) {
  show('atlas', '山海誌', `
    <div class="atlasTabs">${places.map((name,j) => btn('atlas.' + j, name, i === j ? 'chosen' : '')).join('')}</div>
    <div class="vista ${terrainsCSS[i]}"></div>
    <h3>${['渡鐘下的村子','林中有兩種聲音','海上來信','七雙空鞋','天上的渡口'][i]}</h3>
    <p>${['西南的泉眼藏著鈴狐。替青禾採集三株星芒草，或沿河尋訪三代人的足跡。','從北門進林，帶小白追逐三點流螢。西邊的火光和東邊的雷聲，都是通向月門的鑰匙。','敲響渡鐘後，東南方的空船將帶你前往潮音洲。走訪映火蓮池與金鈴亭，找回守潮龍的名字。','從潮音洲的歸潮盤入山。訪客棧、探冰泉，找回兩片信羽，再闖吊橋。','對照斗口找北極星，突破雪鳳的暴雪。松樹下的最後一片信羽，藏著第三條路。'][i]}</p>
    <small>${['採藥　' + herbsCount(s.herbs) + ' / 3', '追螢　' + s.lights + ' / 3', '潮珠　' + herbsCount(s.shells) + ' / 3', '信羽　' + herbsCount(s.feathers) + ' / 3', '卷三結局　' + s.skies.length + ' / 3'][i]}</small>
    ${actions(i >= 3 && !s.finale && !official ? ['previewStars','試玩卷三'] : i === 2 && !s.ending ? ['preview','試玩卷二'] : ['guide','追蹤主線'], i >= 3 ? ['chart','學習辨北'] : i === 2 ? ['phases','修習五行'] : ['river','渡川手札'])}`, '天機　／　行旅指南')
}

const ringScore = () => s.studyRing.toString(2).replaceAll('0','').length
let question = 0
function phases(n = -1) {
  question = n < 0 ? Math.max(0, Array.from({length:10}, (_,i) => i).findIndex(i => !(s.studyRing & (1 << i)))) : n
  const step = question < 5 ? 1 : 2
  const kind = step === 1 ? '生' : '剋'
  const points = [[150,35],[258,113],[217,240],[83,240],[42,113]]
  const lines = points.map(([x,y],i) => {
    const [a,b] = points[(i+step)%5]
    return `<path d="M${x} ${y} L${x+(a-x)*.69} ${y+(b-y)*.69}" marker-end="url(#tip)"/>`
  }).join('')
  show('phases','五行相' + kind, `
    <div class="atlasTabs">${btn('phases.0','相生 · 促進', step === 1 ? 'chosen' : '')}${btn('phases.5','相剋 · 制約', step === 2 ? 'chosen' : '')}</div>
    <div class="wheel">
    <svg viewBox="0 0 300 280" aria-hidden="true"><defs><marker id="tip" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="currentColor"/></marker></defs><g stroke="currentColor" stroke-width="2" fill="none">${lines}</g></svg>
    ${points.map(([x,y],i) => btn('cycle.'+i, elements[i], 'el el'+i+(i === question%5?' origin':''), `style="left:${x/3}%;top:${y/2.8}%"`)).join('')}</div>
    <h3>${elements[question%5]}${kind}什麼？　<small>修習 ${ringScore()} / 10</small></h3>
    <p id="answer" role="status">從發亮的字沿箭頭走一步，點選答案。</p>
    <div id="nextStep"></div>
    ${ringGuide}
    <p><small>參考臺師大《華文絮語》五行教案。此圖呈現傳統文化意象，戰鬥招式為故事創作。</small></p>
    ${actions(['academy','回書院'],[play?'close':'profile', play?'繼續探索':'我的修習'])}`, '傳承書院　／　五行篇')
}
function cycle(i) {
  const source = elements[question%5]
  const result = $('#answer')
  if (i !== relation(question)) {
    result.textContent = '再看一次。找從「' + source + '」出發的箭頭，注意方向。'
    return
  }
  const complete = s.studyRing === 1023
  s.studyRing |= 1 << question
  storeGame()
  sound('bell')
  for (const b of modal.querySelectorAll('.wheel button')) b.disabled = true
  const hints = ['木柴燃起火光','火熄之後，灰燼歸土','土裡藏著礦石','想像金器上凝了水珠','水滋養樹木',
    '樹根穿透土層','水能滅火','土堤擋住洪水','金斧能伐木','烈火能熔金']
  result.textContent = source + (question < 5 ? '生' : '剋') + elements[i] + '。記憶提示：' + hints[question] + '。' +
    (!complete && s.studyRing === 1023 ? '十題完成！獲得潮珠一顆，五行鎖戰鬥起始靈力 ＋1。' : '')
  modal.querySelector('h3 small').textContent = '修習 ' + ringScore() + ' / 10'
  $('#nextStep').innerHTML = btn(s.studyRing === 1023 ? 'phases.' + ((question+1)%10) : 'phases',
    s.studyRing === 1023 ? '再練一題' : '繼續下一題', 'primary wide')
}

function party() {
  show(
    'party',
    '同行之人',
    `<div class="party">${avatar(0)}<div><h3>沈硯</h3><p>棲霞村的守鐘人弟子　·　氣血 100</p><small>${s.mirror ? '三爻鏡已裝備' : '尚未取得三爻鏡'}　／　回春散 × ${medicine(s)}</small></div></div>
    ${
      s.fox
        ? `<div class="party">${avatar(petId())}<div><h3>${allyName()}　${rankOf(s)} 階</h3><p>${growth[pets.indexOf(s.companion)](rankOf(s))}</p><small>選一枚結繩改變戰力。追螢 ${s.lights} / 3。${s.lights === 3 ? '開戰靈力 ＋1' : ''}</small></div></div>
    <div class="bonds">${['月白', '金桂', '青竹'].map((b, i) => btn('bond.' + i, b + '<small>' + ['合擊回血 25', '合擊傷害 ＋8', '受傷減少 4'][i] + '</small>', s.bond === b ? 'primary' : 'line')).join('')}</div>`
        : '<p>泉眼下似乎有什麼正等著你。</p>'
    }
    ${actions(['close', play ? '繼續探索' : '回首頁'], ['spirits', '靈獸閣 · 潮珠 × ' + pearls(s)])}`,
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
      ['track', '卷二・去渡口'], ['journal', '記下這一夜'],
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
    ['track', '卷二・去渡口'], ['journal', '翻開遊記'],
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
    ['hunt', s.companion !== 'fox' ? '換小白同行，一起追螢' : '一起跑！'],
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
  $('#duel').className = battle.peak ? terrainsCSS[s.map] + 'Duel' : battle.sea ? 'seaDuel' : ''
  $('#duel').innerHTML =
    `<div class="combatScene">${avatar(0, 'fighter')}${avatar(petId(), 'ally')}${avatar(s.map === 4 ? 9 : battle.sea ? 8 : 7, 'monster')}<div id="impact"></div><b id="damage"></b></div><div id="fightHud"></div>`
  fightHud()
}
function fightHud() {
  const b = battle,
    [armor, skill, weak, power] = stance(b)
  const [art, effect] = arts[pets.indexOf(b.companion)]
  const burst = b.stagger === 2
  const health = (name, n, max) =>
    `<div class="health"><b>${name}</b><small>${n} / ${max}</small><div><i style="width:${(100 * n) / max}%"></i></div></div>`
  $('#fightHud').innerHTML = `<div class="life">${health('沈硯', b.hp, 100)}
    <span>第 ${b.round + 1} 回合</span>${health(b.enemyName, b.enemy, b.total)}</div>
    <div class="intent"><b>${armor}　·　${skill}</b>　傷害 ${burst ? 0 : power} <em>${burst ? '破勢！本回合傷害 ×2' : b.sea ? '以' + elements[tideWeak(b)] + '剋' + elements[weak] : [, '以雷打斷', '以水洗去', , , '以火融化'][weak]}</em></div>
    <div class="commands">
    ${(b.rank || b.peak) ? `<div class="artbar">
      ${b.peak ? '<strong>' + (burst ? '破勢 ×2' : '破勢 ' + b.stagger + '/2') + '</strong>' : ''}
      ${b.rank ? btn('cast.15', '契技・' + art + (b.cooldown ? '　' + b.cooldown + ' 回合' : '　' + effect),
        '', b.cooldown ? 'disabled' : '') : '破招兩次，下一回合免傷、攻擊加倍'}
    </div>` : ''}
    <div class="feedback"><span>靈力　${'◆'.repeat(b.chi) + '◇'.repeat(2 - b.chi)}</span><span role="status">${b.msg || (b.sea ? '觀察鎖印，以相剋之術破鎖！' : '看準敵方架勢，用卦術破招！')}</span>${btn('retreat', '撤離')}</div>
    <div class="spellbar">${(b.sea ? tideSpells : spells)
      .map(([symbol, label, id], i) =>
        btn(
          'cast.' + id,
          `${id >= 0 && id < 8 ? bars(id) : '<strong>' + (id === 8 ? ['狐','狼','龍','鳳'][pets.indexOf(b.companion)] : symbol) + '</strong>'}<span>${label}<small>${b.sea ? (id === 8 ? '消耗兩格' : '剋' + elements[relation(i+5)]) : ['傷害 ' + (b.companion === 'bird' ? 24 + b.rank * 6 : 15) + '・格擋', '破炎甲', '破霜甲', '斷蓄勢', '消耗兩格', '＋55　×' + b.meds][i]}</small></span>`,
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
          petId(),
          '先退一步',
          allyName() + '替你擋下最後一擊。' + (b.peak ? '暴雪時架勢會變快。破招兩次，下一回合合擊就能打出雙倍傷害。' : b.sea ? '留意鎖上的五行，每回合用相剋的招式破開它。' : '看清墨狼的架勢，破招就能讓牠停手。藥和氣血都已補滿。'),
          ['fight', '再戰一次'],
          ['close', '回去整備'],
        )
        return
      }
      if (b.peak) {
        const wolf = s.map === 3
        const again = s.peak >= (wolf ? 4 : 6)
        if (!again) s.peak++
        s.victories++
        storeGame()
        refresh()
        sound('bell')
        if (again) return talk(wolf ? 7 : 9,'雪中試劍','第 ' + b.round + ' 回合，風雪止息。潮珠 ＋1。',
          ['fight','再切磋一次'],['spirits','培育夥伴'],['close','繼續探索'])
        return wolf ? talk(7,'爪印的盡頭','霜狼散成一陣雪。吊橋上，每一塊木板都寫著同一句話。「我怕我回不去。」　潮珠 ＋1。',
          ['summit','過橋登臺'],['close','留在關口']) :
          talk(9,'第八顆星','七個旅人把手攤開，每人掌心都有一點星火。最後一點在你手裡。霜翎說，這是讓你自己選路的。　潮珠 ＋1。',
            ['track','前往渾儀'],['close','尋找信羽'])
      }
      if (b.sea) {
        s.victories++
        s.tide = 4
        storeGame()
        refresh()
        sound('bell')
        if (s.finale) return talk(8, '潮影散去', '潮珠 ＋1。這一回，我們只用了 ' + b.round + ' 招。',
          ['fight','再切磋一次'], ['spirits','培育靈獸'], ['close','繼續探索'])
        return talk(8, '鎖下的名字', '潮珠 ＋1。阿禾把名字刻進我的鱗片，讓我等她回來。我守了一百年，才知道她留給我的是一封辭行信。把龍珠放回歸潮盤吧，我想自己選一條路。',
          ['track','前往歸潮盤'], ['close','再想想'])
      }
      const again = s.wolf
      s.wolf = true
      s.victories++
      storeGame()
      refresh()
      sound('bell')
      if (again)
        talk(
          petId(),
          '試劍成功',
          '潮珠 ＋1。打散了墨狼的殘影。你和' + allyName() + '這次用了 ' + b.round + ' 回合。',
          ['fight', '再練一場'],
          ['close', '繼續探索'],
        )
      else
        talk(
          7,
          '墨狼的殘音',
          '潮珠 ＋1。墨色散去。獨狼咬著半截鐘繩，對著空谷一聲聲地叫。牠只是想再聽一回同伴的回應。',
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
  const message = target ? target[1] : s.ending ? '墨狼聽見了你的呼喚。' : '完成卷一，就能與墨狼結契。'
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
    ${btn('chart', '北斗辨北　' + (s.starlit ? '已修習' : '連星尋北') + '　·　卷三觀星　›', 'line wide')}
    ${btn('phases', '五行相生相剋　' + ringScore() + ' / 10　·　卷二修習　›', 'line wide')}
    ${btn('trial', '八卦試煉　' + s.seals + ' / 8　·　點亮八印　›', 'line wide')}
    <small>卦象取自《周易・說卦傳》。比喻是記憶提示，封印與招式為故事創作。</small>
    ${actions(['oracle', '三爻鏡練習'], ['library', '查閱八卦'])}`, '天機　／　八卦・五行・觀星')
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
const growth = [
  (n) => n ? '護主　每次受傷減少 ' + n*3 : '護主　培育後能抵擋傷害',
  (n) => '裂甲　破招傷害 ＋' + (6 + n*3),
  (n) => '湧泉　起始靈力 ＋1' + (n ? '，合擊傷害 ＋' + n*8 : ''),
  (n) => '振羽　流雲斬傷害 ＋' + (9 + n*6),
]
function spirits() {
  const active = pets.indexOf(s.companion)
  const cards = pets.map((id,i) => {
    const available = [s.fox, wolfReady(s), s.finale, s.skyEnding][i]
    const current = available && active === i
    const rank = s.ranks[i]
    const locked = ['向晏師父借鏡，在村西南的泉眼解印。','完成卷一並點亮八印。','渡海解開五行鎖，完成卷二。','登上觀星臺，完成卷三。'][i]
    const desc = ['追螢 ' + s.lights + ' / 3' + (s.lights === 3 ? '　雙音鈴・開戰靈力 ＋1' : '　到迴音林尋找流螢'),
      '八卦試煉 ' + s.seals + ' / 8', '潮音洲的守渡龍','信羽 ' + herbsCount(s.feathers) + ' / 3'][i]
    return `<div class="companion${current ? ' following' : ''}">${avatar(sprites[i])}<div>
      <h3>${['鈴狐・小白','墨狼','潮龍・澄瀾','雪鳳・霜翎'][i]}${current ? '<small>　同行中</small>' : ''}</h3>
      <p>${available ? growth[i](rank) : locked}</p>
      <small>${desc}</small>
      <small>${rank ? '契技' : '一階解鎖'}・${arts[i].join('　')}</small>
      ${available ? '<div class="rank">' + '◆'.repeat(rank) + '◇'.repeat(3-rank) + '　' + ['初契','相知','守望','共鳴'][rank] + '</div>' : ''}
      ${current && rank < 3 ? btn('train', '培育 · 潮珠 × 1', 'line', pearls(s) ? '' : 'disabled') + '<small>下階　' + growth[i](rank+1) + '</small>' : ''}
      ${available && !current ? btn(i === 1 ? 'swap' : 'invite.' + id, (s.chase ? '暫停追螢，' : '') + '邀' + petNames[i] + '同行', 'line') : ''}
    </div></div>`
  })
  show('spirits', '靈獸閣', `
    <p>潮珠 × ${pearls(s)}　<small>每次勝戰可得一珠。完成採藥、追螢、五行十題或拾珠、辨北、收集信羽也能獲得。一珠升一階，一階可施展契技，升階提高契技傷害。</small></p>
    ${cards.join('')}
    ${!wolfReady(s) ? btn('trial','挑戰八卦試煉','line wide') : ''}
    ${actions(s.fox ? ['party','選擇結繩'] : ['start','尋找小白'],['phases','修習五行'])}`, '天機　／　山靈契約')
}
function medals() {
  show('medals', '旅人印記', '<p>點選已獲得的印記，把稱號掛在會員檔案上。再點一次可卸下。</p>' +
    badges(s).map(([name,earned,hint],i) => btn('title.' + i, icon(earned ? 'star':'pin') +
      '<span>' + name + '<small>' + hint + '</small></span>' + (s.title === name ? '佩戴中' : earned ? '佩戴' : '未取得'),
      'course', earned ? '' : 'disabled')).join('') + actions(['profile','回會員中心']), '會員中心　／　印記簿')
}
function about() {
  show('about', '關於天機', `
    <p>渡口有一口鐘。百年前，它聽三代人商量一條河的去向。百年後，山裡的狼偷走了它的聲音。</p>
    <p>《照夜行》從這個夜晚開始。你可以帶著白狐進林尋聲，或是翻開《渡川》，親自做出當年改變渡口的六次抉擇。兩篇都能獨立遊玩。</p>
    <p>卷二《潮音洲》接著那一聲鐘響。讀一封舊信，替曾經是渡船的潮龍解開五行鎖。從山海誌能查看各地圖的故事與探索進度。</p>
    <p>卷三《星落關》裡，七個人消失在雪夜。找到三片信羽，或許就能聽見他們自己的說法。</p>
    <p>在傳承書院練習辨卦、五行與觀星，把路上見到的卦象收進圖鑑，也可以把自己的理解寫進手記。</p>
    <small>天機是單人冒險與傳統文化學習空間。故事借用八卦意象，不預測個人命運。進度只存在此瀏覽器。</small>
    ${actions(['school', '挑選篇章'], ['academy', '進入書院'])}`, '天機　／　守鐘人的故事')
}
const faces = [[0, '沈硯'], [4, '小白'], [6, '青禾'], [5, '晏師父'], [7, '墨狼'], [8, '澄瀾'], [9, '霜翎']]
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
    `<div class="chapter">${avatar(4)}<h3>照夜行・卷一</h3><p>與白狐同行，習得坎、離、震三道卦術。</p>${btn('start', s.started ? '繼續旅途' : '啟程入谷', 'primary')}</div>
  <div class="chapter isleChapter">${avatar(8)}<h3>卷二・潮音洲</h3><p>循信渡海，為潮龍解開五行鎖。通關卷一後從村東南搭船。</p>
    ${s.ending ? btn('guide','接續旅程','primary') : btn('preview','獨立試玩','primary')}</div>
  <div class="chapter skyChapter">${avatar(9)}<h3>卷三・星落關</h3><p>循羽入雪，連星辨北。卷二落幕後，前往歸潮盤。</p>
    ${s.finale || official ? btn('guide','接續旅程','primary') : btn('previewStars','獨立試玩','primary')}</div>
  <p><b>渡川　·　前傳</b><br>鐘聲尚在的年代。化身渡口的鐘，聽三代人的心願，六次抉擇改寫兩岸風景。獨立雙卷存檔。</p>
  ${btn('river', '尋找三代人的手札', 'line')}
  ${classic ? `<a href="${classic}" class="line asbtn">進入《渡川》　↗</a>` : '<small>單檔版僅收錄《照夜行》。完整專案保留《渡川》入口。</small>'}`,
    '天機　／　冒險與傳承',
  )
}
// Render the same local canvas for preview and download. No profile or journal fields are drawn.
function card(i) {
  detail = i
  const [name, element, tip] = gua[i]
  show('card', '傳承箋・' + name, `
    <canvas id="paper" width="1200" height="900" aria-label="${name}為${element}。${tip}"></canvas>
    <label for="reflection">我會這樣解釋　<small>最多 42 字</small></label>
    <input id="reflection" maxlength="42" placeholder="寫一句自己的體會，留白則只印卦象">
    <small id="inkState">只匯出畫面中的箋文，不含暱稱或遊記。請勿填寫私人資料。</small>
    ${actions(['downloadCard','下載 PNG'],['read.' + i,'回圖鑑'],['profile','會員中心'])}`, '藏經閣　／　我的八卦')
  const input = $('#reflection')
  input.value = s.cards[i]
  const c = $('#paper').getContext('2d')
  function draw() {
    const sky = c.createLinearGradient(0,0,0,900)
    sky.addColorStop(0,'#09232e')
    sky.addColorStop(.68,'#185059')
    sky.addColorStop(1,'#53847e')
    c.fillStyle = sky
    c.fillRect(0,0,1200,900)
    c.fillStyle = '#fee1a8'
    c.beginPath()
    c.arc(986,655,89,0,Math.PI*2)
    c.fill()
    for (const [j,color] of ['#367070','#214e56','#0a303d'].entries()) {
      c.fillStyle = color
      c.beginPath()
      c.moveTo(0,900)
      for (let x=0; x<=1200; x+=4) {
        const t = x + j * 170
        c.lineTo(x, 785 + j*62 - Math.abs(x-600)*.36 + 53*Math.sin(t/94) + 18*Math.cos(t/35) + 4*Math.sin(t/5))
      }
      c.lineTo(1200,900)
      c.fill()
    }
    c.lineWidth = 2
    c.strokeStyle = '#eac381'
    for (const d of [30,42]) c.strokeRect(d,d,1200-d*2,900-d*2)
    c.textAlign = 'center'
    const line = (text,y,size,color='#fce7b6') => {
      c.fillStyle = color
      c.font = '600 ' + size + 'px "Songti TC",serif'
      c.fillText(text,600,y,1030)
    }
    line('天 機　◆　傳 承 書 院',124,40)
    for (let row=0; row<3; row++) {
      const y = 295-row*54
      c.fillRect(465,y,270,31)
      if (!(i & (1<<row))) {
        c.fillStyle = sky
        c.fillRect(576,y,48,31)
        c.fillStyle = '#fce7b6'
      }
    }
    line(name + ' 為 ' + element,440,80)
    line(tip,526,40,'#fff8df')
    const glyphs = Array.from(input.value.trim())
    const rows = Math.ceil(glyphs.length / 14)
    const width = Math.ceil(glyphs.length / Math.max(1, rows))
    for (let j=0; j<rows; j++) line(glyphs.slice(j*width,(j+1)*width).join(''),615+j*56,39,'#fff9e9')
    line('《說卦傳》取象　·　個人習記',822,30)
  }
  draw()
  input.oninput = () => {
    draw()
    s.cards[i] = input.value
    $('#inkState').textContent = official ? '試玩不存檔，可下載圖卡。' :
      storeGame() ? '已存於本機會員檔案。' : '未寫入本機，請先下載圖卡。'
  }
}
function book(i = detail) {
  detail = i
  const [a, b, tip, fiction] = gua[i]
  show(
    'library',
    '八卦圖鑑',
    `<div class="catalog">${gua.map(([name, attribute], n) => btn('read.' + n, bars(n) + '<span>' + name + '・' + attribute + (s.marks.includes(n) ? ' ★' : '') + '</span>', (n === i ? 'chosen ' : '') + (s.learned.includes(n) ? 'learned' : ''))).join('')}</div>
  <div class="entry"><h3>${a}為${b}</h3>${btn('mark', icon('star') + (s.marks.includes(i) ? '已收藏' : '收藏'), 'favorite')}<p>${tip}</p><small>${s.learned.includes(i) ? '已拓印' : '未拓印'}　／　遊戲故事</small><p>${fiction}</p></div>
  ${btn('card.' + i, s.cards[i] ? '編輯這一卦的傳承箋' : '製作傳承箋','primary wide')}
  ${btn('phases','五行相生相剋圖　›','line wide')}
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
  if (s.tide) log.push('潮音洲　／　阿禾留了一封給下一個敲鐘人的信。')
  if (s.tide >= 3) log.push('映火蓮池與金鈴亭的鎖都開了。阿禾沒有在船簿上簽名。')
  if (s.tide === 4) log.push('我替澄瀾解開了五行鎖。')
  if (s.finale) log.push(s.finale === '燈' ? '長明之渡　／　阿禾，今日到岸。' : '潮來有信　／　白帆把信送到了遠方。')
  if (s.peak) log.push('星落關　／　七雙鞋旁，落著一片帶字的羽毛。')
  if (s.peak >= 4) log.push('吊橋上，七個人都害怕自己走不到家。')
  if (s.peak >= 5) log.push('天璇到天樞，沿線再走約五個星距。我在雲上看見了他們。')
  letters.forEach((line,i) => { if (s.feathers & (1 << i)) log.push('信羽　／　' + line) })
  if (s.skyEnding) log.push(quest(s)[1] + '　／　霜翎把最後一點星火交給了我。')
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
  if (official) $('#saved').textContent = '試玩手記會在離開時消失。'
  $('#memo').oninput = (e) => {
    s.note = e.target.value
    if (official) return
    $('#saved').textContent = storeGame() ? '已儲存在此裝置。' : '暫存中，請至行囊匯出。'
  }
}
function profile() {
  if (official) return show('profile', '獨立試玩中', '<p>這段旅途只供體驗，無法儲存或匯入。離開試玩後即可回到你的正篇進度。</p>' +
    actions(['close','繼續試玩'],['home','結束試玩']), '天機　／　臨時行囊')
  show(
    'profile',
    '會員中心',
    `<div class="identity">${avatar(s.face)}<div><small>${s.title || "天機旅人"}</small><h3>${escapeText(s.name) || '無名旅人'}</h3><small>書院修習 ${s.lessons.length} / 3　${s.lessons.length === 3 ? '靜心' : ''}</small></div>${btn('edit','編輯','line')}</div>
  <div class="stats"><div><b>${s.learned.length} / 8</b>卦象拓印</div><div><b>${s.victories}</b>戰鬥勝利</div><div><b>${herbsCount(s.herbs)} / 3</b>星芒草</div></div>
  ${btn('guide', s.started ? places[s.map] + '　／　' + quest(s)[1] + '　›' : '啟程入谷', 'primary wide')}
  ${btn('slots','旅途存檔　·　三個本機欄位　›','line wide')}
  ${btn('chart','北斗辨北　' + (s.starlit ? '已修習' : '進入星圖') + '　›','line wide')}
  ${btn('atlas.4','卷三結局　' + s.skies.length + ' / 3　·　信羽　' + herbsCount(s.feathers) + ' / 3　›','line wide')}
  ${btn('medals', '旅人印記　' + badges(s).filter((b) => b[1]).length + ' / ' + badges(s).length + '　·　佩戴稱號　›', 'line wide')}
  ${btn('phases', '五行修習　' + ringScore() + ' / 10　›', 'line wide')}
  ${btn('trial', '八卦試煉　' + s.seals + ' / 8　›', 'line wide')}
  <p class="marks">收藏　${s.marks.map((i) => btn('read.' + i, gua[i][0] + gua[i][1], 'line')).join('') || '在藏經閣可收藏卦象'}</p>
  <p class="marks">傳承箋　${s.cards.map((v,i) => v.trim() ? btn('card.'+i,gua[i][0]+gua[i][1],'line') : '').join('') || btn('library','到圖鑑選一卦製作','line')}</p>
  <small>會員檔案僅存於此瀏覽器，沒有雲端同步。備份含稱號、傳承箋、手記、收藏、修習、靈獸與《照夜行》進度。換裝置前請先匯出。戰鬥中斷會回到開戰前。</small>
  ${blocked ? '<p class="warning">' + blocked + '。目前只暫存於記憶體。</p>' : ''}
  ${actions(['export', '匯出存檔'], ['import', '匯入'], ['journal', '手記'])}
  ${btn('reset', '重新開始故事', 'reset')}`,
    '天機　／　本機旅人',
  )
}
const slotKey = (i) => key + '.slot.' + i
let snapshots = []
function slots() {
  if (official) return
  try {
    snapshots = [1,2,3].map((i) => localStorage.getItem(slotKey(i)))
  } catch {
    return toast('無法讀取本機欄位。請先匯出目前進度。')
  }
  show('slots','旅途存檔',`<p>在抉擇前留下一份旅途。每格獨立保存當時的會員、修習、手記與進度。自動存檔只更新目前旅途。</p>
    ${snapshots.map((value,n) => {
      let data
      try { data = loadJourney(JSON.parse(value)) } catch { data = null }
      const summary = data ? places[data.map] + '　·　' + quest(data)[1] : value === null ? '尚未使用' : '存檔異常，已保留'
      return `<div class="slot"><div><h3>${n+1}　${summary}</h3>
        ${data ? '<small>' + escapeText(data.name || '無名旅人') + '　勝利 ' + data.victories + ' 次</small>' : ''}</div>
        ${data ? btn('restoreSlot.' + n,'讀取','line') : ''}
        ${data || value === null ? btn('writeSlot.' + n,data ? '覆寫' : '存入','line') : ''}</div>`
    }).join('')}
    <small>僅存在這個瀏覽器。匯出只會備份目前的旅途。</small>
    ${actions(['profile','回會員中心'])}`, '會員中心　／　本機行囊')
}
function confirmSlot(n, read) {
  if (panel !== 'slots' || official) return
  show('confirmSlot',(read ? '讀取' : snapshots[n] === null ? '存入' : '覆寫') + '第 ' + (n+1) + ' 格？',
    '<p>' + (read ? '將取代目前的自動存檔，包含會員檔案、靈獸、修習和手記。其他欄位不變。' :
      '記錄目前的旅途「' + quest(s)[1] + '」。' + (snapshots[n] === null ? '' : '原本這一格的內容會被取代。')) +
    '</p>' + actions(['slots','取消'],[(read ? 'loadSlot.' : 'saveSlot.') + n,read ? '確認讀取' : '確認存入'],['export','先匯出目前旅途']))
}
function applySlot(n, read) {
  if (panel !== 'confirmSlot' || official) return
  try {
    const id = slotKey(n+1)
    if (localStorage.getItem(id) !== snapshots[n]) return toast('欄位已變更，請取消並重新選擇。')
    if (read) {
      const data = loadJourney(JSON.parse(snapshots[n]))
      if (!data) return toast('存檔無法讀取，已保留目前進度。')
      if (!storeGame({ ...data, revision:s.revision })) return
      home()
      toast('已讀取第 ' + (n+1) + ' 格')
    } else {
      if (blocked || localStorage.getItem(key) !== raw) return toast(blocked || '旅途已變更，請先匯出。')
      localStorage.setItem(id,JSON.stringify(s))
      slots()
      toast('已存入第 ' + (n+1) + ' 格')
    }
  } catch {
    toast('無法存取本機欄位，請先匯出旅途。')
  }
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
      toast('已撤離，隨時可以重新挑戰。')
    }
    return
  }
  if (act !== 'sound') sound()
  switch (act) {
    case 'cover':
      cover(Number(arg))
      if (location.protocol !== 'file:') history.replaceState(null, '', covers[Number(arg)])
      break
    case 'previewStars':
      previewStars()
      break
    case 'borrow':
      if (panel !== 'previewStars' || official) break
      official = s
      s = { ...fresh(), started:true, fox:true, mirror:true, fire:true, thunder:true, wolf:true, ending:'鈴',
        lights:3, seals:8, victories:5, tide:4, finale:arg, honours:[arg], ranks:[1,1,1,0], companion:'dragon',
        sound:s.sound, map:3, x:820, y:766 }
      $('#guest').hidden = false
      start()
      break
    case 'preview':
      previewTide()
      break
    case 'demo':
      if (panel !== 'preview' || official) break
      official = s
      s = { ...fresh(), started: true, fox: true, mirror: true, fire: true, thunder: true, wolf: true,
        ending: arg, lights: arg === '鈴' ? 3 : 0, seals: 8, victories: 1, sound: s.sound, map: 2, x: 830, y: 744 }
      $('#guest').hidden = false
      start()
      break
    case 'guide':
      if (!play) start()
      command('track')
      break
    case 'atlas':
      atlas(arg ? Number(arg) : s.map)
      break
    case 'ascend':
      switchMap(3)
      break
    case 'recall':
      epilogue()
      break
    case 'acceptSnow':
      s.peak = 1
      storeGame()
      close()
      toast(quest(s)[2])
      break
    case 'summit':
      switchMap(4)
      break
    case 'chart':
      chart()
      break
    case 'star':
      pickStar(Number(arg))
      break
    case 'starEnd':
      if (s.peak !== 6 || s.skyEnding || (arg === '信' && s.feathers !== 7)) break
      s.skyEnding = arg
      s.skies = unique(s.skies,arg)
      storeGame()
      refresh()
      sound('bell')
      starEpilogue()
      break
    case 'sail':
      switchMap(2)
      break
    case 'letter':
      s.tide = 1
      storeGame()
      close()
      toast(quest(s)[2])
      break
    case 'weave':
      weaveNext(Number(arg))
      break
    case 'resolve':
      if (s.tide !== 4 || s.finale) break
      s.finale = arg
      s.honours = unique(s.honours, arg)
      storeGame()
      refresh()
      sound('bell')
      epilogue()
      break
    case 'phases':
      phases(arg ? Number(arg) : -1)
      break
    case 'cycle':
      cycle(Number(arg))
      break
    case 'train':
      if (train(s)) {
        storeGame()
        spirits()
        sound('bell')
        toast(allyName() + '已升至第' + rankOf(s) + '階。')
      }
      break
    case 'medals':
      medals()
      break
    case 'title': {
      const [title, earned] = badges(s)[Number(arg)]
      if (!earned) break
      s.title = s.title === title ? '' : title
      storeGame()
      medals()
      break
    }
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
    case 'invite':
      if (act === 'swap' && !wolfReady(s)) break
      if ((arg === 'dragon' && !s.finale) || (arg === 'bird' && !s.skyEnding)) break
      s.chase = false
      s.companion = act === 'swap' ? 'wolf' : arg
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
      $('.account').lastChild.textContent = s.name || '會員中心'
      storeGame()
      profile()
      break
    case 'school':
      school()
      break
    case 'card':
      card(Number(arg))
      break
    case 'downloadCard': {
      const a = document.createElement('a')
      a.download = '天機傳承箋-' + gua[detail][0] + '.png'
      a.href = $('#paper').toDataURL('image/png')
      a.click()
      break
    }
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
    case 'slots':
      slots()
      break
    case 'writeSlot':
    case 'restoreSlot':
      confirmSlot(Number(arg), act === 'restoreSlot')
      break
    case 'saveSlot':
    case 'loadSlot':
      applySlot(Number(arg), act === 'loadSlot')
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
        '<p>三卷故事、靈獸、升階、拓印與當前稱號將重設。卷二、三的結局印記和三個存檔欄位會保留。你的會員檔案、修習、傳承箋、手記、收藏和《渡川》存檔都會保留。</p>' +
          actions(['profile', '先不要'], ['export', '先匯出'], ['erase', '確認重玩']),
      )
      break
    case 'erase':
      if (panel === 'confirm') {
        const { revision, name, face, lessons, seals, marks, note, sound, studyRing, honours, cards, starlit, skies } = s
        if (!storeGame({ ...fresh(), revision, name, face, lessons, seals, marks, note, sound, studyRing, honours, cards, starlit, skies })) break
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
    if (!e.repeat && k === '7') cast(15)
    if (!e.repeat && /^[1-6]$/.test(k)) cast((battle.sea ? tideSpells : spells)[Number(k) - 1][2])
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
