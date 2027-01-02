import {
  orbitDefaults, constellations, nextStar, traceStar, chartTurn, studyStar, starEnds, starDuel, starWin, meteorDue, intercept,
  canals, waterway, turnCanal, harvestDefaults, grainEnds, grainFlow, harvestDuel, openSluice, harvestWin,
  deviceTests, deviceTypes, pilotSummary, flightDefaults, tails, kiteEnds, gusts, cliffs, canFly, flyKite, windLesson, flightDuel, reel, flightWin,
  sources, sourceAnswer, towerSites, towerEnds, towerDefaults, bindPage, towerDuel, towerWin, guardPage,
  foe, bells, bellEnds, bridgeDefaults, ringBell, bridgeDuel, bridgeWin, bridgePreview,
  kilnBurn, glazeDefaults, glazeEnds, glazeGear, vessels, vesselSites, dyes, restored, paintSpirit, rotateShard, reflection, glazeWave, finishGlaze,
  frostDefaults, frostEnds, rescueSites, frostGear, snowSkills, trainSnow, watchRiddle, frostWind, finishFrost,
  springDefaults, springEnds, seedNames, springSet, setPieces, koiRank, feedKoi, seasonRiddle, springWave, koiArt, finishSpring,
  forgeDefaults, forgeEnds, forgeGear, forgeSlotNames, forgeStyles, forgeClues, forms, gearOpen, validBuild, evolve, floorNames, forgeQuestion, finishFloor, furnacePlan,
  lampNames, lampMaps, lampEnds, lampCount, lampPuzzle, whaleWave, guardLamp, tendLamp,
  rollbackCounts, pairArts, pairArt, missedLesson,
  silkEndings, patterns, lineName, tieWeft, mend, courseIds,
  moonEndings, moonNames, moonAttack, rainBoards, rainPath, rainEndings, flowLabel, rainAttack, mirrorBoards, lightPath, mirrorHint, bearingAttack, bearings, compassGua, duos, duoIndex, deepen, sandEndings,
  seasons, terms, longitude, ribbons, collectKite, windEndings, forecast, countBits,
  gua, luo, lines, lineSum, aligned, marshEndings, awaken, formation,
  arts, pets, petNames, rankOf, pearls, idlePearls, train, elements, relation, badges, tideWeak,
  hours, hourAt, hoursScore, shifts, shiftHours, starTitles, cityEndings, availablePet, moves, relay, omen,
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
  turn,
} from './rules.mjs'
import { perform, tuneAt, effect, stage } from './score.mjs'
import { arena, voices } from './motion.mjs'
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
// A count such as 0 / 3 stays on one line.
// A count such as 0 / 3 stays on one line.
const whole = text => String(text).replace(/(\d) \/ (?=\d)/g, '$1\u00a0/\u00a0')
const btn = (act, label, cls = '', attrs = '') =>
  `<button data-do="${act}" class="${cls}" ${attrs}>${whole(label)}</button>`
const avatar = (n, cls = '') => `<i class="actor a${n} ${cls}" style="--face:${n}" aria-hidden="true"></i>`
const escapeText = (str) => str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const key = 'tianji.zhaoye.1',
  modal = $('#modal'),
  world = $('#world'),
  field = $('#field')
const terrainsCSS = ['village', 'grove', 'isle', 'snow', 'sky', 'city', 'forge', 'marsh', 'court', 'valley', 'terrace', 'oasis', 'cavern', 'rain', 'strings', 'harbor', 'deep', 'brocade', 'loom', 'quay', 'pass', 'kiln', 'brook', 'lotus', 'post', 'aurora', 'pottery', 'palace', 'harvest', 'starwatch']
const places = ['棲霞村', '迴音林', '潮音洲', '星落關', '觀星臺', '百工城', '藏鐘室', '霧隱澤', '沉玉庭', '棲風谷', '懸歲臺', '流沙驛', '千燈窟', '聽雨坪', '懸琴臺', '望潮港', '潮下城', '丹楓里', '雲錦臺', '歸燈渡', '寒鐵關', '逆火劍爐', '桃溪埠', '沉月臺', '白松驛', '鏡雪湖', '柿雨窯', '回音殿', '千穗原', '天衡臺']
const sprites = [4,7,8,9,10,11,13,15,17,18,19]
const petId = () => sprites[pets.indexOf(s.companion)]
// The scenes of the covers two to ten, then their spirits.
const coverLooks = ['isle','sky','city','marsh','terrace','cavern','rain','harbor','brocade',...sprites.slice(2).map((n) => 'actor a' + n)]
const allyName = () => petNames[pets.indexOf(s.companion)]
let legacyKey=key+'.pre23'
let legacy=null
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
    const data=JSON.parse(raw)
    const saved=loadJourney(data)
    if (saved) {
      s=saved
      if (data.schema<=21) legacyKey=key+'.pre'+Math.max(11,data.schema+1)
      if (data.schema<saved.schema) legacy=raw
    } else blocked = '舊檔格式異常，原檔已保留'
  }
} catch {
  blocked = '無法讀取存檔'
}
// Online, a slow connection brings the pictures seconds after the page, and the offline edition holds them all.
// Nobody should look at half a place: a veil hides it until it is complete, or for fifteen seconds at most.
// The pictures themselves are kept: Safari throws away what it has fetched as soon as nothing holds it.
// Those in "here" are unpacked as well and can be shown at once. All of them unpacked would take 300 MB.
const held = new Map(), here = new Set()
let wanted = Promise.resolve()
function fetchOne(url) {
  if (!held.has(url)) {
    const image = held.set(url, new Image).get(url)
    image.onerror = () => held.delete(url)
    image.src = url
  }
  return held.get(url)
}
const artOf = (els) => [...new Set(els.flatMap((el) =>
  [...getComputedStyle(el).backgroundImage.matchAll(/url\("(?!data:)(.+?)"\)/g)].map((m) => m[1])))].filter((url) => !here.has(url))
function bring(urls) {
  const coming = Promise.all(urls.map(async (url) => {
    await fetchOne(url).decode().catch(() => {}) // A place without its picture is still a place to play in.
    here.add(url)
  }))
  wanted = Promise.all([wanted, coming])
  return coming
}
function artFor(...looks) {
  const probes = looks.map((look) => Object.assign(document.createElement('i'), { className: look, hidden: true }))
  document.body.append(...probes)
  const urls = artOf(probes)
  for (const el of probes) el.remove()
  return urls
}
function fetchAhead(...looks) {
  if (classic && !navigator.connection?.saveData) return bring(artFor(...looks))
}
// In the end every picture is here: the strips of the panels, the covers, then all the rest, two at a time.
// What somebody is waiting for goes first. On a slow line two others on their way would hold it up for seconds, so there only one is.
async function fetchAll() {
  const lake = getComputedStyle(document.documentElement).getPropertyValue('--lake')
  const rest = [...document.querySelectorAll('style')].flatMap((el) => el.textContent.match(/art\/\w+\.\w+\?v=\w+/g) ?? [])
    .filter((src) => !src.includes('/lake') || lake.includes(src)) // An upright screen has a lake of its own.
  const queue = [...new Set([...['art/pets.webp', 'art/regions.webp', 'art/shelf.webp', 'art/tower.svg', ...artFor(...coverLooks), ...rest]
    .map((src) => new URL(src, document.baseURI).href)])]
  const lane = async (spare) => {
    for (let url; (url = queue.shift());) {
      for (let now; now !== wanted;) {
        await (now = wanted)
        await new Promise((done) => setTimeout(done)) // Whoever waited for that may want the next thing.
      }
      const image = fetchOne(url), start = performance.now()
      if (!image.complete) await new Promise((done) => ['load', 'error'].forEach((type) => image.addEventListener(type, done)))
      if (spare && performance.now() - start > 1500) return
    }
  }
  await Promise.all([lane(), lane(true)])
}
// Covers and panels show a small blurred picture at once. All small ones come in one file, named like the large ones, which replace them on arrival.
let small = {}, stock, sharp = Promise.resolve()
const fetchSmall = () => navigator.connection?.saveData ? undefined : stock ??= fetch('art/glimpse.json').then((r) => r.json())
  .then((all) => { small = all; void glimpse($('#home'), $('.coverDragon'), ...modal.querySelectorAll('[class]')) })
  .catch(() => {}) // Without them a picture is simply waited for.
async function glimpse(...els) {
  if (!classic) return
  // A closed chapter needs no picture yet.
  await Promise.all(els.filter((el) => !el.closest('details:not([open])')).map(async (el) => {
    const turn = el.turn = {}
    el.style.backgroundImage = ''
    const missing = artOf([el]), stands = (url) => small[/(\w+)\.\w+(\?|$)/.exec(url)?.[1]]
    if (!missing.length) return
    // Somebody looks around before the page has fetched what comes first.
    if (document.readyState === 'complete') void fetchSmall()
    if (missing.some(stands)) el.style.backgroundImage = missing.reduce((look, url) =>
      stands(url) ? look.replace(url, 'data:image/webp;base64,' + stands(url)) : look, getComputedStyle(el).backgroundImage)
    await bring(missing)
    if (el.turn === turn) el.style.backgroundImage = ''
  }))
}
modal.addEventListener('toggle', (e) => void glimpse(...e.target.querySelectorAll('[class]')), true)
// Who leafs through covers or places most likely opens the next one.
function leaf(...looks) {
  const now = sharp
  void now.then(() => { if (sharp === now && !play) void fetchAhead(...looks) })
}
// Once this place is complete, whoever waits here for a fight is fetched, then the next place on the road with its people.
async function scout() {
  const from = place
  await bring(artOf([world, ...world.querySelectorAll('.actor')]))
  if (place !== from || !play || official || s.lamps.trip) return
  await fetchAhead('actor a' + rival(duel(s)))
  if (place !== from) return
  const now = s, map = s.map ? s.map + 1 : s.wolf ? 2 : 1
  if (map === places.length) return
  let people
  try { s = { ...now, map }; people = locations() } finally { s = now }
  await fetchAhead(terrainsCSS[map], ...people.filter((o) => o.actor >= 0).map((o) => 'actor a' + o.actor))
}
async function veil(els, text, put) {
  const missing = classic ? artOf(els).filter((url) => !held.get(url)?.complete) : []
  if (!missing.length) return
  const el = document.createElement('div')
  el.className = 'veil'
  el.role = 'status'
  el.innerHTML = `<i></i><p>${text}</p><small>網路較慢，圖片還在路上</small>`
  put(el)
  await Promise.race([bring(missing), new Promise((done) => setTimeout(done, 15000))])
  el.style.pointerEvents = 'none'
  if (!reduced.matches) await el.animate({ opacity: 0 }, 280).finished.catch(() => {})
  el.remove()
}
let place = -1, coming = Promise.resolve()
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
  if (play && !battle && field.querySelector('.veil')) {
    void coming.then(() => play && !battle && !modal.open && toast(msg, ms))
    return
  }
  $('#notice').textContent = msg
  $('#notice').classList.add('visible')
  clearTimeout(timer)
  timer = setTimeout(() => $('#notice').classList.remove('visible'), ms)
}
function saveWarning() {
  $('#storageWarning').hidden = !blocked
  $('#storageWarning button').title = blocked
}
function storeGame(candidate = s) {
  trialProgress()
  if (official) return false
  if (blocked) {
    if (candidate !== s) toast(blocked + '。未取代目前進度。')
    return false
  }
  try {
    if (localStorage.getItem(key) !== raw) throw new Error('conflict')
    // Retain the original bytes before the first write by this schema.
    if (legacy!==null) {
      if (localStorage.getItem(legacyKey)===null) localStorage.setItem(legacyKey,legacy)
      if (localStorage.getItem(legacyKey)!==legacy) throw new Error('conflict')
      legacy=null
    }
    const next = JSON.stringify({ ...candidate, revision: s.revision + 1 })
    localStorage.setItem(key, next)
    s = candidate
    s.revision++
    raw = next
    cloudSoon()
    return true
  } catch (e) {
    blocked = e.message === 'conflict' ? '其他分頁已存檔，請先匯出進度再重整' : '無法寫入本機，請匯出進度'
    saveWarning()
    toast(blocked, 6000)
    return false
  }
}
window.addEventListener('storage', (e) => {
  if ((e.key === key || e.key === null) && e.newValue !== raw) {
    blocked = '其他分頁已變更存檔，請先匯出再重整'
    saveWarning()
    toast(blocked, 6000)
  }
})
// Short synthesized interface effects. No external audio.
function sound(type = 'tap') {
  if (!s.sound || !window.AudioContext) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    const [from, to, duration] = {
      drop: [1160, 780, 0.45], breeze: [340, 480, 0.8], chuckle: [720, 1030, 0.32],
      bell: [820, 812, 1.7],
      wind: [160, 700, 0.46],
      tap: [510, 385, 0.065],
      bad: [148, 88, 0.23],
    }[type]
    const time = ctx.currentTime
    for (const factor of type === 'bell' ? [1, 1.51, 2.47] : [1]) {
      const o = ctx.createOscillator(),
        gain = ctx.createGain()
      o.type = 'sine'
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
// Sounds of a fight, by the names in score.mjs. An empty list only gets everything ready.
function hear(names, late = 0) {
  if (!s.sound || !window.AudioContext) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state === 'suspended') void ctx.resume()
    stage(ctx)
    for (const name of names) effect(ctx, name, late)
  } catch {
    return
  }
}
// The music and generated wind share a switch separate from interface effects.
const score=$('#score')
const ambienceKey=key+'.ambience'
// Without a recorded choice, music follows the effects setting, so a muted journey stays quiet.
function musicChoice() {
  try { return (localStorage.getItem(ambienceKey) ?? (s.sound?'on':'off'))==='on' } catch { return s.sound }
}
function setMusic(on) {
  ambience=on
  if (official) return
  try { localStorage.setItem(ambienceKey,on?'on':'off') }
  catch { toast('此偏好只保留至本頁關閉。') }
}
let ambience=musicChoice(), breeze, hush, touched=false
function landscape() {
  const tune=!ambience || !touched || document.hidden || !window.AudioContext ? '' :
    !play ? 'home' : battle ? 'battle' : tuneAt[s.map]
  // Places that share a tune carry it on without a restart.
  if (tune===(score.dataset.tune ?? '')) return
  score.dataset.tune=tune
  hush?.()
  hush=null
  score.pause()
  score.removeAttribute('src')
  score.load()
  if (breeze) {
    breeze.stop()
    breeze.disconnect()
    breeze=null
  }
  if (!tune) return
  try {
    ctx ??= new AudioContext()
    if (ctx.state==='suspended') void ctx.resume()
    if (tune!=='inn' && tune!=='lantern') {
      hush=perform(ctx,tune)
      return
    }
    const cave=tune==='lantern'
    score.src=cave?'sound/lantern.mp3':'sound/inn.mp3'
    score.volume=.56
    score.play().catch(e=>{
      // Some phones only start a recording during a tap, so the next one tries again.
      if (e.name==='NotAllowedError') score.dataset.tune=''
      else if (e.name!=='AbortError') toast('無法播放配樂，請在選單重新開啟。')
    })
    const sample=ctx.createBuffer(1,ctx.sampleRate*12,ctx.sampleRate)
    const channel=sample.getChannelData(0)
    for (let i=0;i<channel.length;i++) {
      const phase=2*Math.PI*i/channel.length
      const air=.045+.022*Math.sin(phase*(cave?1:3))+.01*Math.sin(phase*7)
      channel[i]=(Math.random()*2-1)*air
    }
    const filter=ctx.createBiquadFilter()
    filter.type='bandpass'
    filter.frequency.value=cave?176:620
    filter.Q.value=cave?3:.8
    breeze=ctx.createBufferSource()
    breeze.buffer=sample
    breeze.loop=true
    breeze.connect(filter).connect(ctx.destination)
    breeze.start()
  } catch {
    breeze=null
    toast('此瀏覽器無法播放環境聲。')
  }
}
document.addEventListener('visibilitychange',landscape)
// The speaker on the home page shows what is heard, so it stays crossed out until the page may sound.
function speaker() {
  const audio = $('.member [data-do="sound"]'), heard = touched && (s.sound || ambience)
  audio.innerHTML = icon(heard ? 'music' : 'muted')
  audio.setAttribute('aria-pressed', String(heard))
  $('#tapHint').hidden = touched || !ambience || !window.AudioContext
}
function awake() {
  touched=true
  landscape()
  speaker()
}
// Browsers allow sound only after the player acts. This runs after the button's own command.
for (const type of ['click','keydown']) window.addEventListener(type,e=>{
  // To a browser Escape gives no permission.
  if (e.key==='Escape') return
  if (!touched) awake()
  if (ctx && ctx.state!=='running') void ctx.resume()
  landscape()
})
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
let afterReplay = null
function close() {
  if (panel==='vault') {
    if ($('#issued')) vaultSession=null
    modal.replaceChildren()
  }
  panel = ''
  if (modal.open) modal.close()
  if (afterReplay) {
    const settle=afterReplay
    afterReplay=null
    settle()
  } else if (battle) fightHud()
  else if (play) refresh()
}
function show(id, title, html, kicker = '天機　／　照夜行', type = '') {
  stop()
  panel = id
  const lesson=({library:'trial',luo:'square',learnedTime:'hours',practiceRain:'phases'})[id] || id
  const source=sources.findIndex(row=>row.courses.includes(lesson))
  if(source>=0)html+=btn('sourceCard.'+source,'查閱出處　·　'+sources[source].title+'　›','sourceLink wide')
  modal.className = type
  modal.innerHTML = `<div class="sheet"><div class="kicker">${kicker}</div><h2 id="head">${title}</h2>${btn('close', icon('cross'), 'close', 'aria-label="關閉"')}${html}</div>`
  if (!modal.open) {
    $('#notice').classList.remove('visible')
    modal.showModal()
  }
  modal.querySelector('.close').focus({ preventScroll: true })
  modal.scrollTop = 0
  sharp = glimpse(...modal.querySelectorAll('[class]'))
}
const actions = (...options) =>
  '<div class="choices">' +
  options.map(([cmd, text], i) => btn(cmd, text, i === 0 ? 'primary' : 'line')).join('') +
  '</div>'
// Rules get read in the middle of a game, so each has its own line with its name in front.
const rules = (...rows) => '<dl class="rules">' + rows.filter(Boolean)
  .map(([name, text]) => `<div><dt>${name}</dt><dd>${whole(text)}</dd></div>`).join('') + '</dl>'
const stats = (...rows) => '<div class="stats">' + rows.map(([name, value]) => `<div><b>${value}</b>${name}</div>`).join('') + '</div>'
const gearRows = (cmd, rows, p) => rows.map(([name, effect, place], i) => btn(cmd+'.'+i,
  '<span>'+name+'<small>'+effect+'</small></span><b>'+(!(p.found & (1<<i))?place:p.gear===i+1?'已帶':'選用')+'</b>',
  'sourceRow wide','aria-pressed="'+(p.gear===i+1)+'"'+(p.found & (1<<i)?'':' disabled'))).join('')
// Entries of a list, two or more to a row: command, name, a note under it, how much of it is done and what else the button needs.
const tiles = (...rows) => '<div class="tiles">' + rows.filter(Boolean).map(([cmd, name, note='', share=0, attrs='']) =>
  btn(cmd, name+(note?'<small>'+note+'</small>':'')+(share?'<i style="width:'+share*100+'%"></i>':''), 'line', attrs)).join('') + '</div>'
let newAwakening = ''
function talk(who, title, body, ...options) {
  if (newAwakening) {
    body += '　' + newAwakening + ' 已覺醒！契技冷卻縮短一回合。'
    newAwakening = ''
  }
  show(
    'talk',
    title,
    `<p>${body}</p>${actions(...(options.length ? options : [['close', '離開']]))}${avatar(who, 'portrait')}`,
    play && s.map===29 ? '星渡　／　天衡臺' : play && s.map===28 ? '穗燈　／　千穗原' : play && s.map>=26 ? '聽瓷　／　'+places[s.map] : play && s.map>=24 ? '雪驛　／　'+places[s.map] : play && s.map>=22 ? '借春　／　'+places[s.map] : play && s.map>=20 ? '劍爐篇　／　'+places[s.map] : play && (s.map===19 || s.lamps.trip) ? '歸燈夜　／　渡川舊事' : play && s.map>=17 ? '丹楓里　／　反面繡' : play && s.map>=15 ? '望潮港　／　明日郵戳' : play && s.map>=13 ? '聽雨坪　／　留聲琴' : play && s.map >= 11 ? '流沙驛　／　長明錄' : play && s.map >= 9 ? '棲風谷　／　歲時書' : play && s.map >= 7 ? '霧隱澤　／　橋下記' : '棲霞異聞',
    'dialogue',
  )
}
function menu() {
  const f=s.forge
  show('menu','旅途選單',[
    ['旅途',[
      ...(pilot?[['pilotReport','試走紀錄']]:[]),
      ['map','輿圖尋路'],['firstRoad','初行路書'],['school','冒險篇章'],['atlas','山海誌'],
      ...(s.fox?[['bridgeGate','螢橋溪'],['towerGate','月汐書樓'],['flightGate','風鳶峽']]:[]),
      ...(f.glaze.end?[['harvestGate','千穗原']]:[]),
      ...(s.harvest.end?[['orbitGate','天衡臺']]:[]),
    ]],
    ['夥伴與行裝',[
      ['party','靈獸與隊伍'],
      ...(f.met?[['armory','行裝與流派']]:[]),
      ...(f.spring.origin?[['koiHouse','育鯉池']]:[]),
      ...(f.frost.origin?[['snowCamp','雪地習藝']]:[]),
      ...(f.glaze.origin?[['glazeStudio','靈獸描釉']]:[]),
      ...(f.glaze.end?[['harvestGear','水車工坊']]:[]),
      ...(s.harvest.end?[['orbitGear','星器與靈修']]:[]),
    ]],
    ['書冊',[
      ['library','藏經閣'],['oracle','觀命閣'],['academy','傳承書院'],['journal','悟道閣'],
      // Guests keep no travel record, so what they earn on trial is listed here.
      ...(official?books().map(([cmd,name])=>[cmd,name]):[['record','紀行簿']]),
      ['profile','我的行囊'],
    ]],
    ['設定',[
      gripButton(),['help','遊玩說明'],
      ['sound',s.sound?'關閉音效':'開啟音效'],['ambience',(ambience?'關閉':'開啟')+'配樂'],['home','返回首頁'],
    ]],
  ].map(([title,rows])=>'<h3>'+title+'</h3>'+tiles(...rows)).join(''))
}
// Maps, title and rules of every place whose fights follow a rule of their own.
const tactics = [
  [[0,1],'卷一・墨狼',[['破招','炎甲用水，霜甲用火，蓄勢用雷。']]],
  [[2],'卷二・潮音洲',[['破招','用相剋的招式解開五行鎖。'],['相剋','木剋土，土剋水，水剋火，火剋金，金剋木。'],['練習','蓮池與金鈴亭也用到五行，可以先到書院練習。']]],
  [[3,4],'卷三・星落關',[['破招','和卷一相同，看甲選水、火、雷。'],['破勢','從這一卷開始，破招兩次就會破勢。']]],
  [[5,6],'卷四・百工城',[['破招','看架勢上的時刻，選出對應的時辰。'],['碎鐘','晷明每四回合一次，用合擊或契技攔下。']]],
  [[7,8],'卷五・霧隱澤',[['破招','選出缺的數，讓一線相加得十五。'],['照鏡','隔著中心的兩數，相加得十。'],['吞月','照影每五回合一次，用合擊或契技攔下。']]],
  [[9,10],'卷六・棲風谷',[['破招','看風向，讓招式的落點與當前來風相同。'],['借風','破勢時可選下一道風，多 30 傷害再翻倍。這一招不蓄靈力。'],['斷線','望舒每六回合一次，用合擊或契技攔下。']]],
  [[11,12],'卷七・流沙驛',[['破招','依後天八卦辨認方位，選出對應的卦。'],['轉向','順轉沿順時針走兩格，對向走四格。'],['日蝕','星砂每五回合一次，用合擊或契技攔下。']]],
  [[13,14],'卷八・聽雨坪',[['破招','沿木、火、土、金、水循環找落點。'],['走法','生走一格，剋走兩格。逆則倒推。'],['斷弦','弦歌每六回合一次，用合擊或契技攔下。']]],
  [[15,16],'卷九・望潮港',[['破招','看月盤，順時針進，逆時針退。'],['潮力','滿三層時合擊，多 40 傷害，護盾至少 20。'],['黑潮','澗墨每五回合一次，用合擊或契技攔下。']]],
  [[17,18],'卷十・丹楓里',[['破招','將所有金線翻轉，選出結果的卦。'],['織梭','集滿兩梭可以補衣，或讓合擊多 46 傷害。'],['斷錦','緋梭每五回合一次，用合擊或契技攔下。']]],
  [[20,21],'劍爐篇',[['破招','沿木、火、土、金、水，從右往左逆推。'],['走法','生退一位，剋退兩位。'],['劍雨','每四回合一次，用合擊或契技擋下。'],['重來','撤離後可以重新挑戰。']]],
  [[24,25],'雪驛',[['驛印','從阿苓手裡接過，才能上路。'],['破招','對望走六格，順四、逆四各走四格。'],['爐火','答對加一火。兩火以上合擊，會燃盡爐火。'],['暴雪','結算前先加火。風雪將至時可以先留火。'],['習藝','找阿苓替同行靈獸改派技藝。']]],
  [[26,27],'聽瓷',[['拼瓷','找阿岫接泥板。點瓷片順轉，拼成金邊圓盤。'],['火候','文火三層甲。武火兩層，但會灼傷。'],['露胎','單招破甲後有兩回合，趁機合擊。']]],
  [[],'風鳶峽',[['入峽','與小白同行後，從選單進入。'],['放鳶','點亮圈或按方向鍵移動，拾取金色地標的燕尾。'],['風勢','破招兩次後，合擊俯衝或收線換盾。']]],
]
function help() {
  show(
    'help',
    '怎麼玩',
    `<h3>探索</h3>${rules(
      ['走動','點地面行走。手機也能用左下搖桿。'],
      ['調查','點人物或上方名牌，會自動走近。'],
      ['找路','金色菱形指向主線，點任務可直接帶路。'],
      ['破印','從下往上看三條爻，點一下就能互換實線與斷線。想先練習，可去觀命閣。'],
      ['渡海','卷一敲鐘後，前往村東南搭船。'],
      ['靈獸','從隊伍進入靈獸閣，用潮珠培育同行夥伴。每勝一場得一顆潮珠。'],
      ['鍵盤','方向鍵或 WASD 移動，E 或空白鍵互動。M 開地圖，Esc 開選單或關閉視窗。'])}
    <h3>戰鬥</h3>${rules(
      ['破招','招式上方寫著對手的架勢。選能剋它的招式，這回合就不會受傷。'],
      ['靈力','普攻和破招各積一格，最多兩格。'],
      ['合擊','靈力滿兩格時，與靈獸一起出手。'],
      ['契技','靈獸升至一階後可用。用過通常需等三回合。'],
      ['破勢','卷三起，破招兩次後的下一回合免傷，傷害加倍。'],
      ['換獸','後援每場可換上一次。特定搭檔會發動專技。'],
      ['訂正','五行、時辰、八方與月相的失誤會收進錯題簿，戰鬥中就能訂正。'],
      ['鍵盤','1 至 6 出招，7 契技，8 換獸。'])}
    <h3>各卷戰法</h3><small>點開看那一卷怎麼破招。其他支線開戰前會說明。</small>
    ${tactics.map(([maps,title,rows],i)=>`<details class="tactic"${(play?maps.includes(s.map):!i)?' open':''}><summary>${title}</summary>${rules(...rows)}</details>`).join('')}
    ${actions([play ? 'close' : 'start', play ? '回到旅途' : '進入遊戲'])}`,
  )
}
const covers = ['#village','#tide','#stars','#clock','#mist','#wind','#sand','#rain','#moon','#silk']
function sideShelf() {
  // In the order of the pictures in shelf.webp.
  const panels=[
    ['bridge','螢橋溪','循鈴聲渡溪'],
    ['tower','月汐書樓','補全月相'],
    ['flight','風鳶峽','御風放鳶'],
    ['glaze','聽瓷','拼合碎瓷'],
    ['frost','雪驛','踏雪尋跡'],
    ['spring','借春','撥動四時'],
    ['forge','寒鐵關','淬鍊斷劍'],
    ['night','歸燈夜','引燈渡河'],
    ['harvest','千穗原','開渠分洪'],
    ['orbit','星渡','番外 · 連星定向'],
  ]
  show('sideShelf','山河別卷',`<p>選一幅畫卷看封面。進入獨立試玩時，正篇進度會保留。</p>
    <div class="sideShelf">${panels.map(([id,title,detail],i)=>
      btn(id+'Cover','<strong>'+title+'</strong><small>'+detail+'</small>','','style="--n:'+i+'"')
    ).join('')}</div>`,'照夜行　／　別卷選集')
}
function cover(volume,night=false) {
  if (panel==='sideShelf') close()
  $('#home').classList.toggle('orbitCover',night==='starwatch')
  $('#home').classList.toggle('harvestCover',night==='harvest')
  $('#home').classList.toggle('flightCover',night==='flight')
  $('#home').classList.toggle('towerCover',night==='tower')
  $('#home').classList.toggle('bridgeCover',night==='bridge')
  $('#home').classList.toggle('glazeCover',night==='glaze')
  $('#home').classList.toggle('frostCover',night==='frost')
  $('#home').classList.toggle('springCover',night==='spring')
  $('#home').classList.toggle('forgeCover',night==='forge')
  $('#home').classList.toggle('nightCover',night===true)
  const second = volume === 1, third = volume === 2, fourth = volume === 3, fifth = volume === 4, sixth = volume === 5, seventh = volume === 6, eighth = volume === 7, ninth = volume === 8, tenth = volume === 9
  const demo = ![true,s.ending,s.finale,s.skyEnding,s.cityEnd,s.marshEnd,s.windEnd,s.sandEnd,s.rainEnd,s.moonEnd][volume]
  $('#home').classList.toggle('second', volume > 0)
  $('#home').classList.toggle('fourth', fourth)
  $('#home').classList.toggle('fifth', fifth)
  $('#home').classList.toggle('sixth', sixth)
  $('#home').classList.toggle('seventh', seventh)
  $('#home').classList.toggle('tenth', tenth)
  $('#home').classList.toggle('ninth', ninth)
  $('#home').classList.toggle('eighth', eighth)
  $('#home').classList.toggle('third', third)
  for (const [i, el] of [...document.querySelectorAll('.eyebrow button')].entries())
    el.setAttribute('aria-pressed', String(!night && i === volume))
  $('h1 span').textContent = ['卷一','卷二','卷三','卷四','卷五','卷六','卷七','卷八','卷九','卷十'][volume]
  $('h1').setAttribute('aria-label', '照夜行，' + $('h1 span').textContent)
  $('article p').innerHTML = tenth ? '城裡的燈節只過了一夜。<br>妹妹卻在一匹錦裡，長大了三百天。' : ninth ? '海底寄來一封信，郵戳是明天。<br>乘上玄龜，去一座沉沒的城赴約。' : eighth ? '每逢下雨，山裡就有人喊她回家。<br>可那個人，早在十年前就走進了風沙。' : seventh ? '八個人，牽著九道影子回到驛站。<br>那最後一道影子，手裡還提著燈。' : sixth ? '二十四封家書，變成了紙鳶。<br>月亮升起之前，誰能把風留住？' : fifth ? '霧裡的橋，每十年吃掉一個人。<br>這一回，橋上刻著你的名字。' : fourth
    ? '百工城的燈節，已經過了三百次。<br>轉動十二時辰，找回被困住的明天。'
    : third
    ? '大雪封關，星光一夜之間落盡。<br>循信羽登上觀星臺，替雪鳳找回北方。'
    : second
    ? '空船逆流而上，載來一封百年前的信。<br>渡海赴潮音洲，解開青龍的五行鎖。'
    : '村裡的鐘，昨夜被一頭狼偷走了聲音。<br>帶上三爻鏡，和白狐一起追進山林。'
  $('#start').dataset.do = demo ? ['','preview','previewStars','previewCity','previewMarsh','previewWind','previewSand','previewRain','previewMoon','previewSilk'][volume] : 'start'
  $('#start').innerHTML = (demo ? '試玩' + $('h1 span').textContent : s.started ? '繼續旅途' : '玩冒險') + icon('arrow')
  $('#coverLinks').innerHTML = tenth ?
    btn('scrollGallery','十卷山河　↗') + btn('silkStudy','變爻課　↗') + btn('ribbonsHall','織坊　↗') + btn('studyPlan','修習清單　↗') : ninth ?
    btn('moonStudy','觀月圖　↗') + btn('atlas.15','海港導覽　↗') + btn('spirits','靈獸閣　↗') + btn('pilot','新手試走　↗') : eighth ?
    btn('index','知識索引　↗') + btn('atlas.13','雨坪導覽　↗') + btn('bonds','雙鈴記　↗') + btn('practiceRain.0','引水習題　↗') : seventh ?
    btn('directions','八方圖　↗') + btn('atlas.11','沙海導覽　↗') + btn('duos','同行譜　↗') + btn('spar','八方演武　↗') : sixth ?
    btn('terms','節氣圖　↗') + btn('atlas.9','棲風導覽　↗') + btn('spirits','靈獸圖錄　↗') : fifth ?
    btn('square','洛書九宮　↗') + btn('atlas.7','霧澤導覽　↗') + btn('spirits','靈獸圖錄　↗') : fourth ? btn('hours','十二時辰　↗') + btn('atlas.5','城中導覽　↗') + btn('spirits','靈獸圖錄　↗') : ''
  if(night==='starwatch') {
    $('h1 span').textContent='星渡'
    $('h1').setAttribute('aria-label','照夜行，星渡')
    $('article p').innerHTML='天上才過一晚，人間已等百年。<br>點亮三幅星圖，為最後一班船引路。'
    $('#start').dataset.do='orbitGate'
    $('#start').innerHTML='登天衡臺'+icon('arrow')
    $('#coverLinks').innerHTML=btn('starStudy','星舟定向　↗')+btn('atlas.29','天衡圖　↗')+btn('orbitBook','星渡錄　↗')
  } else if(night==='harvest') {
    $('h1 span').textContent='千穗'
    $('h1').setAttribute('aria-label','照夜行，千穗原')
    $('article p').innerHTML='借了一斗米，她還了一百年。<br>循著稻浪去找穀倉裡最後一張借據。'
    $('#start').dataset.do='harvestGate'
    $('#start').innerHTML='循燈入村'+icon('arrow')
    $('#coverLinks').innerHTML=btn('grainStudy','五行引渠　↗')+btn('atlas.28','稻田圖　↗')+btn('harvestBook','穗燈簿　↗')
  } else if(night==='flight') {
    $('h1 span').textContent='風鳶'
    $('h1').setAttribute('aria-label','照夜行，風鳶峽')
    $('article p').innerHTML='一線橫過萬丈雲海，牽著失蹤的女兒。<br>乘風放鳶，聽聽線那頭的聲音。'
    $('#start').dataset.do='flightGate'
    $('#start').innerHTML='放鳶入峽'+icon('arrow')
    $('#coverLinks').innerHTML=btn('windStudy','轉向課　↗')+btn('flightBook','放鳶記　↗')+btn('mobile','手機試走　↗')
  } else if(night==='tower') {
    $('h1 span').textContent='月汐'
    $('h1').setAttribute('aria-label','照夜行，月汐書樓')
    $('article p').innerHTML='每逢月圓，海上升起一座書樓。<br>借走最後一本書的人，已經三年沒有靠岸。'
    $('#start').dataset.do='towerGate'
    $('#start').innerHTML='夜渡書樓'+icon('arrow')
    $('#coverLinks').innerHTML=btn('sourceList','出處手札　↗')+btn('moonStudy','觀月圖　↗')+btn('towerBook','書樓紀行　↗')
  } else if(night==='bridge') {
    $('h1 span').textContent='螢橋'
    $('h1').setAttribute('aria-label','照夜行，螢橋溪')
    $('article p').innerHTML='每當有人提燈過橋，白鷺就偷走一盞。<br>今晚，跟小白去找最後一盞燈。'
    $('#start').dataset.do='bridgeGate'
    $('#start').innerHTML='走入螢橋溪'+icon('arrow')
    $('#coverLinks').innerHTML=btn('firstRoad','初行路書　↗')+btn('bellLesson','水火雷　↗')+btn('bridgeBook','螢橋錄　↗')
  } else if(night==='glaze') {
    $('h1 span').textContent='聽瓷'
    $('h1').setAttribute('aria-label','照夜行，聽瓷')
    $('article p').innerHTML='雨停了，巷子裡沒人說話。<br>只有一隻缺角的碗，還在笑。'
    $('#start').dataset.do='glazeGate'
    $('#start').innerHTML='走入柿雨窯'+icon('arrow')
    $('#coverLinks').innerHTML=btn('reflectionLesson','雙面卦影　↗')+btn('atlas.26','窯村圖　↗')+btn('glazeBook','瓷聲譜　↗')
  } else if(night==='frost') {
    $('h1 span').textContent='雪驛'
    $('h1').setAttribute('aria-label','照夜行，雪驛')
    $('article p').innerHTML='第一場雪，送來一輛空車。<br>湖心有鈴響。是誰還在等她？'
    $('#start').dataset.do='frostGate'
    $('#start').innerHTML='踏入白松驛'+icon('arrow')
    $('#coverLinks').innerHTML=btn('watchLesson','十二更籌　↗')+btn('atlas.24','雪道圖　↗')+btn('frostBook','雪驛名冊　↗')
  } else if(night==='spring') {
    $('h1 span').textContent='借春'
    $('h1').setAttribute('aria-label','照夜行，借春')
    $('article p').innerHTML='桃花開了三十年。<br>她還在等，娘許給她的第一場雪。'
    $('#start').dataset.do='springGate'
    $('#start').innerHTML='啟程桃溪埠'+icon('arrow')
    $('#coverLinks').innerHTML=btn('springStudy','四時輪　↗')+btn('koiHouse','育鯉池　↗')+btn('springBook','借春手卷　↗')
  } else if(night==='forge') {
    $('h1 span').textContent='試劍'
    $('h1').setAttribute('aria-label','照夜行，逆火劍爐')
    $('article p').innerHTML='父親留下一柄斷劍。<br>劍的另一端，還有人等著過河。'
    $('#start').dataset.do='forgeGate'
    $('#start').innerHTML='踏入寒鐵關'+icon('arrow')
    $('#coverLinks').innerHTML=btn('armory','行裝　↗')+btn('forgeStudy','逆推課　↗')+btn('forgeRecord','戰錄　↗')
  } else if(night) {
    $('h1 span').textContent='外傳'
    $('h1').setAttribute('aria-label','照夜行，歸燈夜')
    $('article p').innerHTML='河上有一艘從不靠岸的船。<br>渡了千萬人，誰來渡他？'
    $('#start').dataset.do='lampGate'
    $('#start').innerHTML='歸燈夜'+icon('arrow')
    $('#coverLinks').innerHTML=btn('lampLesson','引燈課　↗')+btn('lampLog','歸燈簿　↗')+btn('scrollGallery','十卷山河　↗')
  }
  sharp = glimpse($('#home'), $('.coverDragon'))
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
function previewCity() {
  show('previewCity','百工城的第三百夜',`<div class="vista city"></div>
    <p>你從山上帶回來的東西，決定了機關獸第一招落在哪個時辰。選一個卷三結局，和霜翎、澄瀾組隊入城。</p>
    <small>這段試玩不會寫入正篇。回首頁或重整後，試玩進度會消失。</small>
    ${actions(['visit.路','提著山燈'],['visit.天','循星而來'],['visit.信','帶著旅人的圖'])}`,'照夜行　／　卷四試玩')
}
function home() {
  pilot=null
  $('#guest').textContent='獨立試玩 · 不存檔'
  clearTimeout(timer)
  $('#notice').classList.remove('visible')
  stop()
  play = false
  close()
  field.hidden = true
  $('#home').hidden = false
  $('#duel').hidden = true
  if (official) {
    spar=false
    s = official
    official = null
    ambience=musicChoice()
    $('#guest').hidden = true
  }
  landscape()
  const volume = location.hash==='#spar' ? 6 : covers.indexOf(location.hash)
  if(location.hash==='#starwatch')cover(9,'starwatch')
  else if(location.hash==='#harvest')cover(9,'harvest')
  else if(location.hash==='#flight')cover(9,'flight')
  else if(location.hash==='#tower') cover(9,'tower')
  else if(location.hash==='#bridge') cover(9,'bridge')
  else if(location.hash==='#glaze') cover(9,'glaze')
  else if(location.hash==='#frost') cover(9,'frost')
  else if(location.hash==='#spring') cover(9,'spring')
  else if(location.hash==='#forge') cover(9,'forge')
  else if(location.hash==='#lantern') cover(9,true)
  else cover(volume >= 0 ? volume : s.coverIndex ? s.coverIndex-1 : s.moonEnd ? 9 : s.rainEnd ? 8 : s.sandEnd ? 7 : s.windEnd ? 6 : s.marshEnd ? 5 : s.cityEnd ? 4 : s.skyEnding ? 3 : s.finale ? 2 : Number(!!s.ending))
  $('.account').lastChild.textContent = s.name || '會員中心'
  speaker()
  saveWarning()
  if (waiting) void cloudMeet()
}
function start() {
  close()
  play = true
  landscape()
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
  else if (first) toast('點擊晏師父，或用' + (getComputedStyle($('#pad')).display === 'none' ? '方向鍵' : '搖桿') + '走近他。', 3800)
}
function switchMap(map,trip=0) {
  s.lamps.trip=trip
  stop()
  s.chase = false
  const [x,y] = map === 0 && s.map === 2 ? [1100,570] : map === 3 && s.map === 4 ? [835,365]
    : [[807,331], [807,735], [830,744], [820,766], [830,774], [830,740], [835,809], [782,720], [782,720], [823,740], [830,773], [835,769], [838,768],[835,780],[835,780],[835,780],[835,780],[835,780],[835,780],[835,780],[835,780],[835,780],[835,780],[835,780],[704,606],[773,709],[790,655],[756,734],[835,753],[835,768]][map]
  s.map = map
  landscape()
  s.x = x
  s.y = y
  pet = { x: s.x - 85, y: s.y + 10 }
  storeGame()
  close()
  camera()
  if (!reduced.matches) world.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 580 })
  sound('wind')
  toast(['歸途　·　棲霞村','夜巡　·　迴音林','卷二　·　潮音洲','卷三　·　星落關','雲端　·　觀星臺','卷四　·　百工城','機關　·　藏鐘室','卷五　·　霧隱澤','水下　·　沉玉庭','卷六　·　棲風谷','雲上　·　懸歲臺','卷七　·　流沙驛','地下　·　千燈窟','卷八　·　聽雨坪','雲海　·　懸琴臺','卷九　·　望潮港','海底　·　潮下城','卷十　·　丹楓里','雲上　·　雲錦臺','外傳　·　歸燈渡','試劍　·　寒鐵關','地下　·　逆火劍爐','借春　·　桃溪埠','月下　·　沉月臺','雪驛　·　白松驛','白夜　·　鏡雪湖','聽瓷　·　柿雨窯','釉下　·　回音殿','穗燈　·　千穗原','星渡　·　天衡臺'][map])
}
function locations() {
  const obj = (id, label, x, y, px, py, actor = -1, kind = '') => ({ id, label, x, y, px, py, actor, kind })
  if (s.map===29)return orbitPlaces(obj)
  if (s.map===28)return harvestPlaces(obj)
  if (s.map>=26) return glazePlaces(obj)
  if (s.map>=24) return frostPlaces(obj)
  if (s.map>=22) return springPlaces(obj)
  if (s.map>=20) return forgePlaces(obj)
  if (s.map===19 || s.lamps.trip) return lampPlaces(obj)
  if (s.map===17) return [
    obj('weaver','阿織',531,634,626,629,6),
    obj('redBridge',s.silk>=2?'上雲錦臺':'朱橋',850,307,831,433),
    ...[[277,343,348,541],[581,392,674,514],[1350,411,1298,540]].map((p,i)=>
      obj('loom'+i,patterns[i].name+(s.patterns & (1<<i)?' ✓':''),...p)),
    obj('ribbonShop','靈獸織坊',1212,721,1114,705),
    obj('exit','回潮下城',835,876,835,824),
  ]
  if (s.map===18) return [
    obj('shuttle',s.silk===3?'緋梭・試劍':'錦靈・緋梭',906,595,777,596,19),
    obj('skyLoom','雲上織機',835,253,832,412),
    obj('loom3',s.patterns===15?'反面繡 ✓':'反面繡',281,389,383,513),
    obj('bobbin','線軸',1412,410,1282,537),
    obj('exit','回丹楓里',835,876,835,821),
  ]
  if (s.map===15) return [
    obj('post','青禾',548,667,644,674,6),
    obj('beacon',s.moon>=2?'潛入潮下城':'分海燈',835,287,835,400),
    ...[[291,441,383,534],[835,530,835,614],[1376,451,1280,550]].map((p,i)=>
      obj('dialMoon'+i,['魚市','潮盤','帆船'][i]+(s.beacons & (1<<i)?' ✓':''),...p)),
    obj('exit','回懸琴臺',835,873,835,814),
  ]
  if (s.map===16) return [
    obj('tortoise',s.moon===3?'澗墨・試劍':'玄龜・澗墨',1001,622,894,645,18),
    obj('gateMoon','月門',835,287,835,442),
    obj('dialMoon3',s.beacons===15?'沉鐘 ✓':'沉鐘',265,409,389,533),
    obj('office','無人郵局',1370,411,1260,531),
    obj('exit','回望潮港',835,882,835,817),
  ]
  if (s.map===13) return [
    obj('rainGuide','岑絮',1100,627,1004,627,16),
    obj('rainBell',s.rain>=2?'上懸琴臺':'雨鐘',834,307,834,422),
    ...[[320,406,446,512],[1365,422,1233,530],[332,720,471,706]].map((p,i)=>
      obj('channel'+i,channels[i]+(s.drops & (1<<i)?' ✓':''),...p)),
    obj('bonds','雙鈴記',1340,731,1225,695),
    obj('exit','回千燈窟',835,881,835,819),
  ]
  if (s.map===14) return [
    obj('rainBird',s.rain===3?'弦歌・試劍':'琴鶴・弦歌',866,582,746,554,17),
    obj('harp','留聲琴',835,302,835,412),
    obj('channel3',s.drops===15?'殘弦 ✓':'殘弦',325,494,437,542),
    obj('bonds','雙鈴記',1335,536,1241,547),
    obj('exit','回聽雨坪',835,873,835,815),
  ]
  if (s.map===11) return [
    ...(s.sandEnd?[obj('bond1','星砂・舊鈴'+(s.ties & 2?' ✓':''),618,672,722,638,15)]:[]),
    obj('keeper','引路人・岑絮',1176,626,1090,620,16),
    obj('sandGate',s.sand>=2?'千燈窟':'沙海之門',834,300,834,372),
    obj('compassRose','八方盤',826,503,820,526),
    ...[[258,443,394,482],[1390,422,1265,512],[311,737,495,690]].map((p,i)=>
      obj('glass'+i,mirrorNames[i]+(s.mirrors & (1<<i)?' ✓':''),...p)),
    obj('exit','返回懸歲臺',858,873,831,830),
  ]
  if (s.map===12) return [
    obj('lampDeer',s.sand===3?'星砂・試劍':'燈鹿・星砂',842,552,716,520,15),
    obj('glass3',s.mirrors===15?'壁畫・已照亮':'褪色壁畫',274,413,385,518),
    obj('sunDisk','日輪',834,283,834,390),
    obj('carving','無名碑',1395,416,1255,530),
    obj('exit','返回流沙驛',852,875,820,840),
  ]
  if (s.map === 9) return [
    obj('artisan','鳶匠・阿衡',1128,495,1125,527,14),
    obj('vane','風標・'+seasons[s.season],825,467,824,496),
    obj('cloudBridge',s.wind >= 2 ? '懸歲臺' : '雲橋',829,246,829,286),
    obj('exit','返回沉玉庭',824,883,822,849),
    ...[[277,368,375,440],[1408,618,1240,577],[378,687,515,620],[1376,358,1180,397]].map((p,i) =>
      obj('kite'+i,seasons[i]+'・'+ribbons[i]+(s.trails[pets.indexOf(s.companion)] & (1<<i) ? ' ✓' : ''),...p,-1,
        i===s.season ? 'inSeason' : 'dormant')),
  ]
  if (s.map === 10) return [
    obj('moonHare',s.wind === 3 ? '望舒・試劍' : '月兔・望舒',1140,624,1060,608,13),
    obj('windKnot',s.loop ? '環結・已繫' : '斷開的風結',383,575,448,580),
    obj('reel','天輪',835,331,840,423),
    obj('exit','返回棲風谷',838,876,831,848),
  ]
  if (s.map === 7) return [
    obj('sister','阿荇',1250,647,1150,606,12),
    obj('westSeal',s.tiles & 1 ? '渡船・已拓' : '渡船',244,436,383,510),
    obj('eastSeal',s.tiles & 2 ? '朱亭・已拓' : '朱亭',1440,385,1290,513),
    obj('causeway',s.mist >= 2 ? '石橋・沉玉庭' : '橋上虎影',820,338,822,374,s.mist >= 2 ? -1 : 11),
    obj('exit','返回藏鐘室',997,878,830,865),
  ]
  if (s.map === 8) return [
    obj('oar','斷槳與橋釘',304,484,389,524),
    obj('rubbing',s.tiles === 7 ? '合拓・已解' : '缺角石碑',1370,500,1280,537,-1,'hiddenTreasure'),
    obj('guardian',s.mist === 3 ? '照影・試劍' : '翼虎・照影',845,586,736,548,11),
    obj('moonGate','月門',838,300,838,387),
    obj('exit','返回霧隱澤',997,878,830,858),
  ]
  if (s.map === 5) {
    const sites = [
      obj('weaver','阿織',1306,628,1180,604,6),
      obj('sundial','轉動日晷',840,495,760,554),
      obj('tower',s.clock >= 2 ? '下樓・藏鐘室' : '銅衛',842,345,840,409,s.clock >= 2 ? -1 : 10),
      obj('exit','返回觀星臺',840,886,840,826),
    ]
    const active = shiftHours.indexOf(s.hour)
    if (s.clock && active >= 0) {
      const [id,name] = shifts[active]
      sites.push(obj(id,name,...[[1350,360,1110,475],[1498,493,1190,530],[253,390,520,532]][active],
        -1,s.gears & (1 << active) ? 'lit' : ''))
    }
    if (!s.hour && s.gears === 7) sites.push(obj('chest',s.blueprint ? '舊匣・已開' : '子時木匣',250,624,432,690))
    return sites
  }
  if (s.map === 6) return [
    obj('keeperTime',s.clock === 3 ? '晷明・試劍' : '晷明',840,538,727,500,10),
    obj('greatBell','百工鐘',838,263,838,407),
    obj('kiln',s.valve === '火' ? '爐火・已開' : '爐火',230,370,364,480),
    obj('sluice',s.valve === '水' ? '引水・已開' : '引水',1450,380,1264,470),
    obj('exit','返回百工城',837,898,837,850),
  ]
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
  if (s.sandEnd) group.push(obj('bond0','小白・舊鈴'+(s.ties & 1?' ✓':''),618,565,704,556,4))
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
    terrain + (s.map===22?' bloom'+countBits(s.forge.spring.seeds):'') + (s.lamps.trip?' nightVisit':'') +
    ((s.ending === '鈴' && s.map < 2) || (s.ending === '村' && !s.map) ? ' dawn' : '') +
    (s.ending === '山' && s.map === 1 ? ' dawn' : '') +
    (s.map===15 ? ' gleam'+countBits(s.beacons & 7) : '') +
    (s.map===11 ? ' lit'+countBits(s.mirrors & 7) : '') +
    (s.map === 9 ? ' season' + s.season : '') +
    (s.map === 7 ? ' mist' + herbsCount(s.tiles) : '') +
    (s.map === 8 ? ' ford' + s.crossing : '') +
    (s.map === 5 ? ' watch' + s.hour : '') +
    (s.map === 6 ? ' valve' + s.valve : '') +
    (s.map === 4 && s.skyEnding ? ' star' + s.skyEnding : '') +
    (s.map === 2 && s.finale ? (s.finale === '燈' ? ' lanterns' : ' moonlit') : '')
  $('#pet').hidden = !s.fox
  $('#pet i').className = 'actor a' + petId()+' form'+s.forge.forms[pets.indexOf(s.companion)]
  stride(0)
  $('#pet').className = 'entity pet' + ['月白', '金桂', '青竹'].indexOf(s.bond)
  $('#pet').classList.toggle('echo',!!(s.ties & ({fox:1,stag:2}[s.companion] || 0)))
  $('#place').textContent = (s.lamps.trip?'歸燈夜・':'')+places[s.map] + (s.map === 9 ? '・'+seasons[s.season] : s.map === 5 ? '・' + hours[s.hour] : '')
  $('#task').innerHTML = `${icon('pin')}<span><b>${name}${!s.fox && !s.map?' ・ 點此帶路':''}</b><small>${hint}</small></span>${icon('arrow')}`
  $('#side').hidden = s.map>=19 || !!s.lamps.trip || !s.garden || s.garden === 2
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
  if (play && place !== s.map) {
    place = s.map
    // The last place may still be on its way. Left here, its veil would cover this one and toast would wait for it forever.
    field.querySelector('.veil')?.remove()
    coming = veil([world, ...world.querySelectorAll('.actor')], '正在前往' + places[place], (el) => $('#hud').before(el))
    void scout()
  }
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
let nearLabel = ''
function updateNearby() {
  const o = near(),
    el = $('#action')
  // Runs in every step, so it leaves the page alone unless something else is near.
  const label = o && !path.length ? '<kbd>E</kbd> ' + o.label + '　›' : ''
  if (label === nearLabel && el.hidden === !label) return
  nearLabel = label
  el.hidden = !label
  if (label) el.innerHTML = label
}
// Sets a style variable only when it changes: even the same value makes the browser restyle the element.
function vary(el, name, value) {
  if (el.style.getPropertyValue(name) !== String(value)) el.style.setProperty(name, value)
}
function camera() {
  const w = field.clientWidth,
    h = field.clientHeight
  zoom = Math.max(w / 1672, h / 941, Math.min(0.78, Math.max(0.61, h / 1100)))
  const dx = Math.min(0, Math.max(w - 1672 * zoom, w * 0.5 - s.x * zoom))
  const dy = Math.min(0, Math.max(h - 941 * zoom, h * 0.56 - s.y * zoom))
  $('#view').style.transform = `translate(${dx}px,${dy}px) scale(${zoom})`
  vary(world, '--ui', Math.max(0.85, Math.min(1.75, 0.9 / zoom)))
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
// The two figures on the map move with the steps of the game. pose: picture of the hero; spirit: 0 at rest, 1 at a run.
let drawn = false
function stride(dt, pose = 0, spirit = 0) {
  if (!play || battle) return
  drawn = arena.stroll('fighter', $('#hero i'), Number(pose > 0), dt, zoom, pose)
  if (s.fox) arena.stroll('ally', $('#pet i'), spirit, dt, zoom)
}
let last = 0,
  frame = ''
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  requestAnimationFrame(tick)
  if (!play || modal.open || battle) return
  if(pilot?.study) {
    const seconds=Math.max(0,900-Math.floor((now-pilot.start)/1000))
    if(seconds!==pilot.remaining) {
      pilot.remaining=seconds
      $('#guest').textContent=seconds?'試走 '+Math.floor(seconds/60)+' 分 '+seconds%60+' 秒剩餘':'時間到 · 從選單結束試走'
    }
  }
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
    return stride(dt)
  const step = dt * 365
  let dx = axis('d', 'arrowright') - axis('a', 'arrowleft') + stick[0],
    dy = axis('s', 'arrowdown') - axis('w', 'arrowup') + stick[1]
  const startX = s.x,
    startY = s.y
  if (dx || dy) {
    path = []
    target = ''
    if (!$('#ring').hidden) $('#ring').hidden = true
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
  const pose = !moving ? 0 : dy < -Math.abs(dx) * 1.6 ? 3 : 1 + (Math.floor(now / 155) % 2)
  if (moving || walked || target) {
    const hero = $('#hero i')
    const next = moving ? 'actor running a' + (drawn ? 1 : pose) : 'actor a0'
    if (next !== frame || hero.className !== next) {
      hero.className = next
      frame = next
    }
    vary(hero, '--flip', dx < 0 ? '-1' : '1')
    walked = walked || moving
    if (!path.length && !keys.size && !stick[0] && !stick[1]) {
      const id = target
      stop()
      if (id) interact(id)
    }
    updateNearby()
  }
  const gap = distance(s, pet)
  if (!battle && !modal.open && s.chase && distance(light, s) < 73) catchLight()
  const trails = s.fox && gap > 85 && dt > 0
  if (trails) {
    // Falls back a little at a run and catches up gently.
    const speed = ((gap - 84) / gap) * (1 - Math.exp(-dt * 7))
    pet.x += (s.x - pet.x) * speed
    pet.y += (s.y - pet.y) * speed
    vary($('#pet i'), '--flip', (s.x < pet.x) !== (s.companion !== 'fox') ? '-1' : '1')
  }
  if (moving || trails) camera()
  stride(dt, pose, trails ? Math.min(1, (gap - 84) / 52) : 0)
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
  if(finger!==null || e.button!==0)return
  stop()
  finger = e.pointerId
  e.currentTarget.setPointerCapture(finger)
  handlePad(e)
}
$('#pad').onpointermove = handlePad
for(const type of ['pointerup','pointercancel','lostpointercapture'])
  $('#pad').addEventListener(type,e=>{if(e.pointerId===finger)stop()})
window.matchMedia('(orientation: portrait)').addEventListener('change',()=>{if(finger!==null || keys.size)stop()})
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
  if (id==='bonds') return bonds()
  if (id==='bond0' || id==='bond1') return oldBell(Number(id.at(-1)))
  if (s.map===29)return orbitInteraction(id)
  if (s.map===28)return harvestInteraction(id)
  if (s.map>=26) return glazeInteraction(id)
  if (s.map>=24) return frostInteraction(id)
  if (s.map>=22) return springInteraction(id)
  if (s.map>=20) return forgeInteraction(id)
  if (s.map===19 || s.lamps.trip) return lampInteraction(id)
  if (s.map>=17) return silkInteraction(id)
  if (s.map>=15) return moonInteraction(id)
  if (s.map>=13) return rainInteraction(id)
  if (s.map>=11) return sandInteraction(id)
  if (s.map >= 9) return windInteraction(id)
  if (s.map >= 7) return marshInteraction(id)
  if (s.map >= 5) return clockInteraction(id)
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
function bars(n,highlight=0) {
  return (
    '<span class="bars" aria-hidden="true">' +
    [2, 1, 0].map((bit) => '<i class="' + (n & (1 << bit) ? 'solid' : 'split') + (highlight & (1<<bit)?' turnLine':'') + '"></i>').join('') +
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
      ['bridgeGate','支線・螢橋溪'],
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
const starEndings = {
  路:[starTitles.路,'七雙鞋在門口排了一夜。天亮時，鞋裡都是熱的。七個人輪流在關口掌燈，等下一個晚歸的人。'],
  天:[starTitles.天,'霜翎收起翅膀。七人一同等到天亮，辨清北方才下山。許多年後，青禾在船上認出了那七點光。'],
  信:[starTitles.信,'每人只記得一小段路。一人畫水聲，一人畫紅繩，最後一人把圖貼在客棧門上。天上的星沒少，地上的人也都回來了。'],
}
function starEpilogue() {
  talk(9,'卷三・' + starTitles[s.skyEnding],starEndings[s.skyEnding][1] + '　霜翎已結契。' + {路:'燈下多了一尾紙魚。',天:'有一顆星，落在一尾紙魚上。',信:'旅人把圖摺成一尾紙魚。'}[s.skyEnding] +
    '魚尾寫著「請把明天還給我們」。', ['enterCity','跟著魚燈去百工城'],['spirits','邀霜翎同行'],['journal','翻開遊記'],['close','留在臺上'])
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

const padHour = (h) => String((h + 24) % 24).padStart(2,'0')
const range = (i) => padHour(2*i-1) + '–' + padHour(2*i+1)
const moments = [0,2,3,6,8,10,12,14,16,18,20,22]
let hourQuestion = 0
function timeWheel(inCity = false, review = false) {
  const quiz = !inCity && !review
  if (quiz && s.studies !== 4095)
    hourQuestion = [6,0,9,3,11,5,1,8,10,4,7,2].find(i => !(s.studies & (1 << i)))
  const hour = moments[hourQuestion]
  const prompt = inCity ? '城裡現在是' + hours[s.hour] + '時。輕觸地支轉動日晷。'
    : review ? '一日十二辰，每一辰約等於現今兩小時。點任一地支查看時段。'
      : '漏壺記下了 ' + padHour(hour) + ':30。這是哪個時辰？'
  const center = inCity ? hours[s.hour] + '時' : review ? '地支' : padHour(hour) + ':30'
  const list = shifts.map(([,label],i) => (s.gears & (1 << i) ? '✓ ' : '') +
    ['06:00','12:00','18:00'][i] + ' ' + label).join('　')
  show(inCity ? 'sundial' : 'hours',inCity ? '百工日晷' : '十二時辰',`<p>${prompt}</p>
    <div class="hourWheel"><strong>${center}</strong>
    ${hours.map((name,i) => {
      const angle = i*Math.PI/6
      return btn((inCity ? 'wind.' : review ? 'studyTime.' : 'guessTime.') + i,
        name + (quiz ? '' : '<small>' + range(i) + '</small>'),
        (inCity ? s.hour === i : !review && (s.studies & (1 << i))) ? 'lit' : '',
        'style="left:'+(50+42*Math.sin(angle))+'%;top:'+(50-42*Math.cos(angle))+'%"')
    }).join('')}</div>
    <p role="status" id="clockHint">${inCity ? list + (s.gears === 7 ? '　23:30 找木匣' : '') :
      review ? '子時從前一晚 23 時起，到隔日 1 時前。時段以起點計入。' :
        '已識 ' + hoursScore(s) + ' / 12　·　集齊十二辰可得一顆潮珠。'}</p>
    ${actions(review ? ['hours','開始練習'] : ['timeTable','查看對照'],play && s.map === 5 && s.clock && !inCity ? ['sundial','返回日晷'] : ['close','收起'])}`,
    inCity ? '百工城　／　回聲 ' + herbsCount(s.gears) + ' / 3' : '傳承書院　／　地支紀時')
}
function guessTime(i) {
  if (panel !== 'hours') return
  if (hourAt(moments[hourQuestion]) !== i) {
    s.hourReview |= 1<<hourQuestion
    storeGame()
    $('#clockHint').textContent = hours[i] + '時是 ' + range(i) + ' 時。從子時起，每兩小時往前一格。再試一次。'
    return
  }
  const first = s.studies !== 4095
  s.hourReview &= ~(1<<hourQuestion)
  s.studies |= 1 << i
  storeGame()
  sound('bell')
  hourQuestion = (i+5)%12
  const done = s.studies === 4095
  show('learnedTime',hours[i] + '時・' + range(i) + ' 時',`<p>${['夜半','雞鳴前的深夜','天色將明','晨光初現','早晨','近午','正午前後','午後','日漸西斜','黃昏','入夜','深夜'][i]}。${i === 0 ? '23:30 和 00:30 都是子時。' : '上一個時辰是' + hours[i-1] + '時，接下來是' + hours[(i+1)%12] + '時。'}</p>
    <p>已識 ${hoursScore(s)} / 12　${first && done ? '知時客印記・潮珠 ＋1' : ''}</p>
    ${actions(['hours',done ? '再練一題' : '下一題'],['timeTable','對照時盤'],['close','收起'])}`,'傳承書院　／　答對了')
}
const echoes = [
  '水車撈起一枚齒輪。木頭裡傳來一個男人的笑聲。「阿織，手別伸進去。等妳長高，爹就教妳修鐘。」',
  '梭子每來回一次，布上就多一道刻痕。第三百道下面，她織進一句話。「我比爹高了，他卻不在了。」',
  '紙魚一開口，說的卻是阿織的聲音。「晷明，求你把這一晚留下。我還沒學會怎麼跟他道別。」',
]
function clockInteraction(id) {
  if (id === 'exit') return switchMap(s.map-1)
  if (id === 'weaver') return talk(6,'阿織・第三百夜',!s.clock ?
    '昨晚爹說要去鐘樓修最後一根軸。今早我一開門，還是昨晚。三百次了，只有你是第一次來。這枚發條給你。先去西邊查魚燈，再到廣場轉日晷。' :
    s.gears === 7 ? '原來是我請晷明停下來的。爹的木匣只在子時出現，藏在魚燈鋪南邊。你願意幫我打開嗎？' :
    '清晨六點水車轉，中午十二點織布，傍晚六點掛魚燈。日晷會把你送回那一刻。',
    !s.clock ? ['startClock','接下發條'] : ['sundial','轉動日晷'],['close','留在街上'])
  if (!s.clock) return talk(6,'燈下有人','織坊前的姑娘一直在數日子。',['track','找她問問'])
  if (id === 'sundial') return timeWheel(true)
  const index = shifts.findIndex(([key]) => key === id)
  if (index >= 0 && shiftHours[index] === s.hour) {
    const first = !(s.gears & (1 << index))
    if (first) {
      s.gears |= 1 << index
      storeGame()
      refresh()
      sound('bell')
    }
    return talk(index === 0 ? 5 : 6,hours[s.hour] + '時・' + shifts[index][1],echoes[index] +
      (first ? '　潮珠 ＋1。' : '') + (s.gears === 7 ? '　齒輪合攏，露出一句小字「子時，鋪南開匣」。' : ''),
      s.gears === 7 ? ['to.tower','去鐘樓'] : ['sundial','轉動日晷'],
      ...(s.gears === 7 ? [['sundial','尋找木匣']] : []),['close','留在此時'])
  }
  if (id === 'chest' && !s.hour && s.gears === 7) {
    const first = !s.blueprint
    s.blueprint = true
    storeGame()
    refresh()
    return talk(5,'子時・百家鐘譜','木匣裡有一百張小鐘的圖樣，背面寫著「阿織，爹不在時，找街坊一起修。誰也不必獨自看守整座城。」' +
      (first ? '　潮珠 ＋1。已取得鐘譜。' : ''),['to.tower','前往鐘樓'],['close','收好圖紙'])
  }
  if (id === 'tower') {
    if (s.gears !== 7) return talk(10,'不動的銅衛','還差 ' + (3-herbsCount(s.gears)) + ' 段回聲，銅衛不肯讓路。',['sundial','查看日晷'])
    return talk(10,'鐘樓・銅衛',s.clock >= 2 ? '石階下傳來機輪咬合的聲音。' :
      '報時正確，才能拆開這身銅甲。看清鐘面上的時間，選對子、卯、午、酉。破勢後可以合擊。',
      ...(s.clock >= 2 ? [['descend','下到藏鐘室']] : []),['fight',s.clock >= 2 ? '再戰銅衛' : '迎戰銅衛'],['timeTable','看時辰表'],['close','先整備'])
  }
  if (id === 'kiln' || id === 'sluice') return talk(10,'水火機關','只能開啟一側。爐火讓每次攻擊多造成 12 點傷害，引水能讓每次受傷減少 16 點。戰前可重新選擇。' +
    (s.valve ? '　目前已開啟' + s.valve + '。' : ''),['valve.火','添爐火'],['valve.水','引流水'],['close','稍後再說'])
  if (id === 'keeperTime' && s.valve) return talk(10,'守鐘麒麟・晷明', (s.clock === 2 ?
    '阿織要我留一夜。可我一生只聽過一個命令，沒有人教我，什麼時候可以停。' :
    '再和我對一回鐘吧。最佳紀錄是 ' + s.best + ' 回合。') +
    '　每第四回合「碎鐘」無法靠對時打斷，留好合擊或契技。' + (s.valve === '火' ? '爐火已燃。' : '水輪已轉。'),
    ['fight','挑戰晷明'],['spirits','編排後援'],['close','先等等'])
  if (id === 'greatBell' && s.clock === 3) {
    if (s.cityEnd) return cityFinale(s.cityEnd)
    return talk(6,'明日的鐘聲','「要是明天來了，我會不會忘記他的聲音？」阿織摸著鐘上的指印。晷明把最後一根發條放進她手心。' +
      (s.blueprint ? '你把一百張圖紙攤在她面前。' : '西邊魚燈鋪南側，子時還有一只木匣。'),
      ['cityEnd.晨','敲響明晨的鐘'],['cityEnd.夜','留一盞魚燈'],...(s.blueprint ? [['cityEnd.傳','把鐘譜交給百家']] : []),['close','再考慮'])
  }
  talk(10,'鐘聲未歇',quest(s)[2] + '。',['track','循聲前往'],['close','稍候'])
}
function cityFinale(choice, replay = false) {
  const [name,body] = cityEndings[choice]
  talk(10,'卷四・' + name,body + (replay ? '' : '　晷明已結契，可以邀牠同行。'),
    ...(replay ? [['record','回紀行簿']] : [['enterMarsh','沿暗河去霧隱澤'],['spirits','邀晷明同行'],['journal','翻開遊記'],['close','自由探索']]))
}

const fragments = [
  ['渡船・半幅石拓','船底貼著哥哥的字條。「阿荇，今年水大。妳先用這船接人，別來找我。」'],
  ['朱亭・半幅石拓','舊簿上每隔十年就少一個名字。末頁還沒乾。上一行是阿荇的哥哥，下一行竟是沈硯。'],
  ['兩張石拓・一座橋','把拓片迎光一疊，碑上那句「一人守一生」下面，露出一道舊刻痕。「一人守一程」。'],
]
const channels=['水車','琴亭','竹筧','殘弦']
const rainEchoes=[
  '水車吱呀地轉，軸心藏著一截磨白的筷子。「爹等我吃飯時，總拿筷子這麼敲。」',
  '亭柱上刻著一排身高。最後一道橫線，停在岑絮現在的肩膀。「這一道，是我自己添的。」',
  '水流過竹筧，發出一聲長、兩聲短的哨音。岑絮把兩指放在唇邊，回了兩長一短。',
  '斷弦的另一頭繫在一根白羽上。你試著撥弦，山腳下立刻傳來自己的笑聲。也許還有第三個辦法。',
]
const ceramicColors=['#0d766d','#22558b','#af4424']
const bellName=i=>gua[foe[i][2]].slice(0,2).join('')
const bellTitle=()=>s.bridge.gear?bells[s.bridge.gear-1][1]:'未佩鈴'
const flightLink=()=>btn('flightGate','風鳶峽　·　燕尾 '+countBits(s.flight.found)+' / 3　›','flightLink wide')
const galeView='<div class="galeView">'+avatar(9)+'</div>'
function flightGate() {
  show('flightGate','風鳶峽',galeView+
    '<p>「線在抖，她還在那頭！」老篾匠將紙鳶塞給你。'+(s.tower.end?'從書樓帶回的紙上慢慢浮出兩個字，小滿。':'他女兒小滿去渡口送傘，三天沒回家。')+'順風拾取燕尾，找出誰在拉線。</p>'+
    actions(s.fox?['flightMap','放鳶入峽']:['guide','去找小白'],...(!official && !play?[['flightDemo','獨立試玩']]:[]),['windStudy','練習轉向'],['flightBook','放鳶記'])+
    '<small>與小白結契後即可帶隊出發。獨立試玩附墨狼後援，回首頁即清除。</small>','雲海支線　／　燕尾傳書')
}
function flightMap(note='點亮圈或按方向鍵飛一格。箭頭會送你順風走，避開山峰。') {
  if(!s.fox)return flightGate()
  if(!play)start()
  const p=s.flight
  const cells=Array.from({length:20},(_,i)=>{
    const j=tails.findIndex(([at])=>i===at),active=canFly(p.pos,i)
    const label=j>=0?((p.found & (1<<j)?'✓ ':'')+tails[j][1]):cliffs.includes(i)?'▲':i===3?'↓':i===11?'→':i===17?'↑':i===15?'起點':'·'
    return btn('fly.'+i,p.pos===i?'':'<span>'+label+'</span>',j>=0?'ribbon':cliffs.includes(i)?'rock':'',
      'aria-label="第'+(Math.floor(i/5)+1)+'列第'+(i%5+1)+'格 '+(p.pos===i?'紙鳶':label)+'" '+(active?'':'disabled'))
  }).join('')
  show('flightMap','風鳶峽',`<div class="galeMap">${cells}<i class="paperKite" aria-hidden="true"></i></div>
    <p role="status">${note}</p><small>燕尾 ${countBits(p.found)}/3　·　${tails[p.gear-1]?.[2] || '尋找金色地標'}　·　${allyName()} 馭風 ${p.levels[pets.indexOf(s.companion)]}/3</small>
    ${actions(...(p.wins?[['flightChoice',p.end?'重選結局':'收起長線']]:[]),...(p.found?[['flightReady','迎戰風翎'],['flightGear','裝備']]:[]),...(p.end && p.found===7?[['flightReady.1','逆風試煉']]:[]),['windStudy','轉向課'],['flightReset','回起點'],['close','離峽'])}`,'雲海　／　尋找小滿','kitePanel')
  const kite=$('.paperKite')
  kite.style.left=(p.pos%5*20+10)+'%'
  kite.style.top=(Math.floor(p.pos/5)*25+12.5)+'%'
}
function flyStep(to) {
  const note=flyKite(s,to)
  if(note===null)return
  storeGame()
  flightMap(note || (gusts[to]?'一陣疾風托起紙鳶，多飛了一格。':undefined))
}
function flightGear() {
  const p=s.flight
  show('flightGear','繫上燕尾',rules(['燕尾','峽中一次繫一件。'],['馭風','勝利時場上的夥伴升一級，上限三級。每級破招與合擊 ＋5。'])+
    gearRows('kiteWear',tails.map(([,place,name,effect])=>[name,effect,place]),p)+
    actions(['flightMap','回峽谷'],['spirits','換夥伴'],['party','選結繩']),'放鳶記　／　'+allyName()+' 馭風 '+p.levels[pets.indexOf(s.companion)]+'/3')
}
function flightReady(hard) {
  const b=flightDuel(s,hard)
  if(!b)return flightMap()
  show('flightReady',b.enemyName,galeView+
    '<p>風翎的爪子纏滿紅線。</p>'+stats(['敵方氣血',b.total],['開場盾',b.shield],['器物',tails[b.kite-1][2]])+
    rules(['破招','看亮起的來風，選落點的卦。順轉九十度走兩格，對向走四格。'],['半血後','留心對向。'],
      ['風勢','破招兩次蓄滿。選「收線」換 35 盾，或合擊俯衝多打 54 點。'],hard && ['限時','十回合內擊敗。'])+
    actions(['flightFight.'+Number(hard),'解開紅線'],['flightGear','換裝'],['windStudy','練轉向'],['flightMap','回峽谷']),'風鳶峽　／　'+(hard?'逆風試煉':'雲端決鬥'))
}
function flightBook() {
  const p=s.flight
  show('flightBook','放鳶記',galeView+'<p>最快回合　風翎 '+(p.best[0] || '—')+'　／　逆風 '+(p.best[1] || '—')+'</p>'+
    '<small>'+ (p.levels.map((v,i)=>v?petNames[i]+' '+v+'/3':'').filter(Boolean).join('　') || '戰勝風翎，讓夥伴學會馭風。')+'</small>'+
    tails.map(([,place,,,story],i)=>p.found & (1<<i)?'<p>'+place+'　·　'+story+'</p>':'').join('')+
    Object.entries(kiteEnds).map(([k,[title]])=>btn('flightRead.'+k,p.book.includes(k)?title+'　›':k==='橋'?'尋齊燕尾':'未收錄','line wide',p.book.includes(k)?'':'disabled')).join('')+
    actions(['flightGate','回風鳶峽'],['windStudy','轉向 '+countBits(p.lesson)+'/8'],['close','收起']),'會員手札　／　結局 '+p.book.length+' / 3')
}
function windStudy(i=0,choice) {
  const {origin,rotation,target}=windLesson(i),answered=choice!==undefined
  const name=n=>bearings[n]+'・'+gua[compassGua[n]][0]
  const correct=choice===target
  if(correct) {
    s.flight.lesson|=1<<i
    storeGame()
  }
  const next=Array.from({length:8},(_,n)=>(i+n+1)%8).find(n=>!(s.flight.lesson & (1<<n))) ?? (i+1)%8
  show('windStudy','來風自'+name(origin),`<small>上北下南，順時針一格 45°。轉向是遊戲規則，方位依後天八卦排列。</small>
    <p>${rotation===2?'順轉九十度':'轉到對向'}，紙鳶會落在哪一卦？</p>
    <div class="studyRose">${bearingOrder.map(n=>n<0?'<span>風</span>':btn('windPick.'+i+'.'+n,bearings[n]+'<strong>'+gua[compassGua[n]][0]+'</strong>',answered && target===n?'known':choice===n?'retry':n===i?'primary':'')).join('')}</div>
    <p role="status">${answered?(correct?'答對了！':'你選了'+name(choice)+'。')+'從'+name(i)+'順走'+rotation/2+'格，經'+name((i+1)%8)+'到'+name(target)+'。':'八方都答對，峽中開場盾 ＋16。'}</p>
    ${actions([answered && !correct?'windStudy.'+i:'windStudy.'+next,answered && !correct?'再試一次':'換一題'],['directions','八方圖與出處'],play && s.fox?['flightMap','回風鳶峽']:['flightGate','去放鳶'])}`,'傳承書院　／　轉向 '+countBits(s.flight.lesson)+' / 8')
}
const towerLink=()=>btn('towerGate','月汐書樓　·　殘頁 '+countBits(s.tower.found)+' / 3　›','towerLink wide')
function sourceList(filter='all') {
  const p=s.tower
  const list=sources.map(({title,cite},i)=>{
    const bit=1<<i
    if(filter==='pins' && !(p.pins & bit) || filter==='review' && !(p.review & bit))return ''
    return btn('sourceCard.'+i,'<span>'+(p.pins & bit?'★ ':'')+title+'<small>'+cite+'</small></span><b>'+(p.review & bit?'待訂正':p.study & bit?'✓':'試讀')+'</b>','sourceRow wide')
  }).join('')
  show('sourceList','出處手札',`<p>校對八條記載，書樓開戰護盾 ＋20。已答對 ${countBits(p.study)}&nbsp;/&nbsp;8</p>
    <div class="choices">${[['all','全覽'],['pins','收藏 '+countBits(p.pins)],['review','待訂正 '+countBits(p.review)]].map(([id,label])=>btn('sourceList.'+id,label,id===filter?'primary':'line')).join('')}</div>
    ${list || '<p>'+(filter==='pins'?'翻開條目，點「收藏出處」便能留在這裡。':'目前沒有待訂正的題目。')+'</p>'}
    ${actions(['academy','傳承書院'],['towerGate','月汐書樓'],['towerBook','我的手札'])}`,'藏經閣　／　典籍與實證')
}
function sourceCard(i,feedback='') {
  const item=sources[i],p=s.tower
  const pinned=p.pins & (1<<i)
  show('sourceCard',item.title,`<div class="folio">
    <small>查閱依據</small><h3>${item.cite}</h3>
    <small>白話解讀</small><p>${item.plain}</p>
    <small>遊戲設定</small><p>${item.fiction}</p></div>
    <h3>辨一辨　·　${item.question}</h3>
    <div role="status">${feedback || (p.review & (1<<i)?'上次未答對，再讀一次白話解讀。':p.study & (1<<i)?'✓ 已校對':'')}</div>
    ${actions(['judge.'+i+'.1','正確'],['judge.'+i+'.0','有誤'])}
    ${actions(['sourcePin.'+i,pinned?'★ 取消收藏':'收藏出處'],['sourceCard.'+((i+1)%8),'下一條'],['sourceList','回手札'])}
    <small>回到課程</small><div class="choices">${studyCourses().filter(([cmd])=>item.courses.includes(cmd)).map(([cmd,label])=>btn(cmd,label,'line')).join('')}</div>`,'出處手札　／　'+(i+1)+' · 8')
}
function towerGate() {
  const p=s.tower
  show('towerGate','月汐書樓',`<div class="towerView">${avatar(20)}</div>
    <p>${p.end?'又到了借書的日子。無舟把三盞燈依次點起，等你挑一頁重讀。':s.bridge.end==='渡'?'那隻從螢橋漂走的紙船，正擱在書樓的屋脊上。你聽見有人隔著水喊：「那本書，還不能還！」':'每到月圓，海上就升起一座書樓。守卷的鯨說，借走最後一本書的人，已經三年沒有靠岸。'}</p>
    <small>${official?'回首頁或重整即清除試玩進度。':s.fox?'同行隊伍與裝備隨你入樓。離開後回正篇原地。':'在棲霞村救出小白便能存下進度。也可以先獨立試玩。'}</small>
    ${actions(s.fox?['towerMap','乘船入樓']:['guide','去找小白'],...(!official && !play?[['towerDemo','獨立試玩']]:[]),['sourceCard.5','讀月相'],['towerBook','書樓紀行'])}`,'夜航支線　／　三張借書單')
}
function towerMap() {
  if(!s.fox)return towerGate()
  if(!play)start()
  const p=s.tower
  show('towerMap','月汐書樓',`<div class="towerSea">
    ${avatar(0,'reader')+avatar(petId(),'friend')}
    ${towerSites.map(([name],i)=>btn('pageSite.'+i,(p.found & (1<<i)?'✓ ':'')+name,'pier pier'+i)).join('')}
    ${p.found?btn('towerReady',avatar(20)+'<b>無舟</b>','ferry','aria-label="守卷鯨無舟"'):''}</div>
    <p>${!p.found?'紙船、拱橋、樓閣各有一頁。先選一處，轉動月盤找回日期。':!p.wins?'守卷鯨浮出水面。配好器物，請牠打開封存的借書單。':!p.end?'書頁上有三種筆跡，你會留下哪一種？':p.found===7?'月蝕將至。十回合內守住書樓。':'找齊三頁，揭開紙背被擦掉的字。'}</p>
    <small>${allyName()}　·　習潮 ${p.levels[pets.indexOf(s.companion)]}/3　·　${towerSites[p.gear-1]?.[3] || '尚無器物'}</small>
    ${actions(...(p.wins?[['towerChoice',p.end?'重讀結局':'打開借書單']]:[]),...(p.found?[['towerReady','迎戰無舟'],['towerGear','更換器物']]:[]),...(p.end && p.found===7?[['towerReady.1','蝕月試煉']]:[]),['towerBook','書樓紀行'],['close','回'+places[s.map]])}`,'月汐書樓　／　殘頁 '+countBits(p.found)+' · 3','towerPanel')
}
function pageSite(i,n=0,wrong=false) {
  const [place,clue,phase,item,effect,story]=towerSites[i]
  if(s.tower.found & (1<<i))return show('pageStory',place+'・'+item,
    '<div class="lunarChart">'+moonDisc(phase)+'<h3>'+moonNames[phase]+'　·　'+effect+'</h3></div><p>'+story+'</p>'+
    actions(['towerMap','回書樓'],['towerGear','試戴器物']),'殘頁　／　'+(i+1))
  const dial='<div class="tideDial">'+moonNames.map((label,j)=>btn('pageSet.'+i+'.'+j,moonDisc(j)+label,'','style="--n:'+j+'" aria-pressed="'+(j===n)+'"')).join('')+'<strong>'+moonDisc(n)+moonNames[n]+'</strong></div>'
  show('pagePuzzle',place+'・補月',`<p>借書單上寫著「${clue}」。順時針進、逆時針退，點月相或撥動月盤。</p>
    ${dial}<small role="status">${wrong?'日期不合，已記入月相錯題。再試一次。':'盤上一格是一個代表月相。'}</small>
    ${actions(['pageSet.'+i+'.'+((n+7)%8),'退一格'],['pageCheck.'+i+'.'+n,'拓印此相'],['pageSet.'+i+'.'+((n+1)%8),'進一格'],['towerMap','回書樓'])}`,'失落的借書單　／　'+(i+1))
}
function towerGear() {
  const p=s.tower
  show('towerGear','書樓三器',`${rules(['器物','書樓內一次帶一件。'],['習潮','取勝時，最後在場的靈獸升一級，最多三級。每級單招破招與合擊各加 4。'])}
    ${towerSites.map(([place,,n,name,effect],i)=>btn('towerWear.'+i,moonDisc(n)+'<span>'+name+'<small>'+effect+'</small></span><b>'+(!(p.found & (1<<i))?place:p.gear===i+1?'已帶':'選用')+'</b>','sourceRow wide','aria-pressed="'+(p.gear===i+1)+'"'+(p.found & (1<<i)?'':' disabled'))).join('')}
    ${actions(['towerMap','回書樓'],['party','選結繩'],['spirits','選夥伴'])}`,'習潮　／　'+allyName()+' '+p.levels[pets.indexOf(s.companion)]+'/3')
}
function towerReady(hard) {
  const b=towerDuel(s,hard)
  if(!b)return towerMap()
  show('towerReady',b.enemyName,`<div class="towerView">${avatar(20)}</div>
    ${stats(['敵方氣血',b.total],['開場盾',b.shield],['器物',towerSites[b.ink-1][3]])}
    ${rules(['破招','從發亮的月相出發，依提示進退一至三格。半血後逆行。'],['合擊','破勢時出手。三層潮力另加 40 傷害。'],
      ['護卷','花兩層潮力，補盾 32 並擋下本回合潮擊。'],hard?['限時','十回合。可先提升習潮等級，帶上潮聲硯。']:['撤離','可隨時撤離。'])}
    ${actions(['towerFight.'+Number(hard),'翻開封頁'],['towerGear','更換器物'],['towerMap','回書樓'])}`,'書樓　／　'+(hard?'蝕月試煉':'守卷戰'))
}
function towerBook() {
  const p=s.tower
  show('towerBook','書樓紀行',`<div class="towerView">${avatar(20)}</div>
    <h3>本輪勝場 ${p.wins}　·　殘頁 ${countBits(p.found)}&nbsp;/&nbsp;3</h3>
    <small>最佳回合　守卷 ${p.best[0]||'—'}　／　蝕月 ${p.best[1]||'—'}</small>
    <p>習潮　${p.levels.map((n,i)=>n?petNames[i]+' '+n+'/3':'').filter(Boolean).join('　') || '與夥伴帶著器物贏得守卷戰。'}</p>
    ${Object.entries(towerEnds).map(([k,[title]])=>btn('towerRead.'+k,p.book.includes(k)?title+'　›':k==='名'?'尋齊三頁':'尚未收錄','line wide',p.book.includes(k)?'':'disabled')).join('')}
    ${actions(['towerGate','前往書樓'],['sourceList.pins','收藏出處 '+countBits(p.pins)],['sourceList.review','待訂正 '+countBits(p.review)],['sourceList','校對 '+countBits(p.study)+'/8'])}`,'借書單　／　結局 '+p.book.length+' · 3')
}
const bridgeLink=()=>btn('bridgeGate','螢橋溪　·　尋鈴 '+countBits(s.bridge.found)+' / 3　›','bridgeLink wide')
function firstRoad() {
  const steps=[['借三爻鏡',s.mirror],['救小白',s.fox],['破雙印',s.thunder && s.fire],['勝墨狼',s.wolf]]
  const [,name,hint]=quest(s)
  show('firstRoad','初行路書',`<div class="trailSteps">${steps.map(([label,done])=>'<span class="'+(done?'done':'')+'">'+(done?'✓ ':'')+label+'</span>').join('')}</div>
    <h3>${places[s.map]}　·　${name}</h3><p>${hint}。左上角任務能帶路，戰鬥中斷會回到開戰前。</p>
    ${actions(['guide',s.started?'帶我去下一站':'從晏師父開始'],['bellLesson','先學水火雷'])}
    ${orbitLink()}${harvestLink()}${flightLink()}${towerLink()}
    ${bridgeLink()}<small>選修支線。和小白結契後可帶隊進入，離開時回到原地。</small>
    ${!official?actions(['travelDesk','存檔與換機'],['reviewList','錯題簿 '+reviewCount()],['close','收起']):actions(['close','收起'])}`,'天機　／　'+(official?'獨立試玩':'我的旅程'))
}
function travelDesk() {
  if(official)return
  const state=blocked || (raw?'已存到此瀏覽器　·　第 '+s.revision+' 次寫入':'還沒有本機存檔')
  show('travelDesk','存檔與換機',`<div class="slot"><div><h3>${places[s.map]} · ${quest(s)[1]}</h3><small role="status">${state}</small></div></div>
    <h3>留一份備份</h3><p>${exchange()?'雲端存檔只帶旅程。暱稱、手記、傳承箋和三格存檔只在這個瀏覽器，這些情況會不見。':'旅程只存在這個瀏覽器，這些情況會不見。'}</p>
    ${rules(['太久沒來','用 Safari 上網滿七天，期間都沒回來玩，進度可能被清掉。'],
      ['主畫面','加到主畫面後從圖示打開，可能是另一份空白旅程。先在這裡匯出，再到那邊匯入。'],['清除紀錄','清除網站資料或關閉無痕視窗，進度會一起消失。'])}
    ${actions(['exportAll','匯出完整備份'],['import','匯入備份'])}
    <small id="kept" role="status">已請瀏覽器盡量保留進度，等它回覆。</small>
    <h3>想回到某個抉擇前</h3><p>三格存檔留在此瀏覽器，讀取前會先備份目前旅程。</p>
    ${btn('slots','管理存檔與還原　›','line wide')}
    <h3>換手機或電腦</h3>${rules(['完整備份','連手記與三格存檔一起帶走。請妥善保管明文檔。'],['加密轉移','信匣的加密檔只帶走目前旅程與修習。請分開保存通行碼。'])}
    ${btn('vault','加密轉移　›','line wide')}
    ${btn('checkBackup','檢查明文備份　·　只讀不匯入','line wide')}
    <small>本機信匣只供同一台電腦手動交換。${exchange()?'':'沒有自動雲端同步。'}《渡川》需另行備份。</small>
    ${actions(['profile','回會員中心'],['close','收起'])}`,'本機會員　／　旅程管理')
  void askToKeep()
}
// Some browsers put this question to the player, so it is asked only on the page that explains it.
// It covers 渡川 as well, and Safari does not promise that it stops the seven-day rule: a copy stays the advice.
async function askToKeep() {
  let kept=false
  try { kept=await navigator.storage.persist() } catch { /* an old browser, or a page opened from a file */ }
  if($('#kept'))$('#kept').textContent=kept?'瀏覽器已答應盡量保留進度。備份仍是最穩妥的。':'瀏覽器沒有答應長期保留，請留一份備份。'
}
function bridgeGate() {
  const p=s.bridge
  show('bridgeGate','螢橋溪',`<div class="bridgeVista">${avatar(25)}</div>
    <p>${p.wins?'照溪將長喙探進水裡，撈起一串濕淋淋的鈴。牠還記得上一次陪你來的腳步聲。':'「爹說，聽見三聲鈴，就可以過橋了。」柳下的孩子抱著竹簍，等了整整一晚。每當有人踏上橋，白鷺就銜走一盞燈。'}</p>
    <small>${official?'試玩進度僅保留至回首頁或重整。':s.fox?'支線會隨旅程儲存，不會移動正篇位置。':'先在村中與小白結契，或借一支隊伍試玩。獨立試玩回首頁即清除。'}</small>
    ${actions(...(s.fox?[['bridgeMap',p.found?'回到螢橋':'循燈入溪']]:[['guide','去找小白']]),...(!official && !play?[['bridgeDemo','獨立試玩']]:[]),['bellLesson','水火雷'],['bridgeBook','螢橋錄'],['close','收起'])}`,'卷一支線　／　夜渡')
}
function bridgeMap() {
  if(!s.fox)return bridgeGate()
  if(!play)start()
  const p=s.bridge
  const points=bells.map(([place],i)=>btn('bellSite.'+i,(p.found & (1<<i)?'✓ ':'')+place,'spot spot'+i)).join('')
  const tip=!p.found?'點亮任一地點的卦印，白鷺才肯現身。':!p.wins?'白鷺落在橋心。換一枚鈴，牠的起手式也會改變。':!p.end?'替提燈的孩子選一條路。':p.found<7?'尋齊三鈴，可開啟第三個結局與驟雨試煉。':'三聲齊了。試試在驟雨封橋前擊敗照溪。'
  show('bridgeMap','螢橋溪',`<div class="creek">${points}
    ${avatar(0,'traveler')}${avatar(petId(),'partner')}
    ${p.found?btn('bridgeReady',avatar(25)+'<b>照溪</b>','birdSpot','aria-label="挑戰白鷺照溪"'):''}
    </div><p>${tip}</p><small>${allyName()}　·　${bellTitle()}　／　尋鈴 ${countBits(p.found)} / 3</small>
    ${actions(...(p.wins?[['bridgeChoice',p.end?'重選結局':'橋下的孩子']]:[]),...(p.found?[['bridgeReady','迎戰照溪'],['bellGear','換鈴']]:[['bellSite.0','從溪瀑開始']]),...(p.end && p.found===7?[['bridgeReady.1','驟雨試煉']]:[]),['bridgeBook','螢橋錄'],['close','回'+places[s.map]])}`,'卷一支線　／　'+(official?'試玩不存檔':'尋回三聲鈴'),'bridgePanel')
}
let bellPuzzle
function bellSite(i,pattern=0,wrong=false) {
  const [place,item,effect,story]=bells[i], code=foe[i][2]
  if(s.bridge.found & (1<<i)) return show('bellSite',item,`<p>${story}</p><div class="bellFind">${bars(code)}<b>${bellName(i)}　·　${effect}</b></div>
    <small>${s.bridge.gear===i+1?'現正佩戴':'可在換鈴時佩戴'}。鈴飾在螢橋溪與墨狼戰生效。</small>
    ${actions(['bridgeMap','回螢橋'],['bellGear','比較鈴飾'])}`,'螢橋溪　／　'+place)
  bellPuzzle={i,pattern}
  show('bellPuzzle',place+'的卦印',`<p>${['水聲從兩岸之間傳來。','燈芯熄了，只剩上下兩點火光。','雷從腳底升起。'][i]}點橫線切換陰陽，由下往上讀。</p>
    <div class="bellPuzzle">${[2,1,0].map(bit=>btn('bellFlip.'+bit,'<small>'+['初爻','二爻','上爻'][bit]+'</small><i></i><b>'+(pattern & (1<<bit)?'陽':'陰')+'</b>','','aria-pressed="'+!!(pattern & (1<<bit))+'"')).join('')}</div>
    <p role="status">${wrong?'鈴沒有響，已收進錯題簿。':''}${bellName(i)}　·　${gua[code][2]}</p>
    ${actions(['bellCheck','敲響'+item],['bridgeMap','回螢橋'])}`,'螢橋溪　／　拼卦')
}
function bellEstimate(gear,storm) {
  const estimate=bridgePreview(s,gear,storm)
  if(!estimate)return ''
  return (estimate.remaining?'封橋時尚餘 '+estimate.remaining+' 氣血':estimate.turns+' 回合取勝')+'・開場盾 '+estimate.shield
}
function bellGear() {
  const p=s.bridge,i=pets.indexOf(s.companion)
  const storm=!!p.end && p.found===7
  show('bellGear','三鈴擇一',`<div class="party">${avatar(petId())}<div><h3>${allyName()}　·　${bellTitle()}</h3><small>共鳴 ${countBits(p.marks[i])} / 3</small></div></div>
    ${rules(['生效','墨狼戰與螢橋溪。獨立於行裝。'],['共鳴','佩鈴擊敗照溪，最後上場的夥伴學會該鈴音。再佩同鈴時，破招與合擊額外增傷 8。'],
      ['試算',`${storm?'驟雨':'守橋'}戰，使用目前隊伍，單招都答對，破勢且靈力滿時合擊。可先選結繩或換夥伴再比較。`])}
    <div class="bellOptions">${bells.map(([place,name,effect],n)=>btn('wearBell.'+n,bars(foe[n][2])+'<span>'+name+'<small>'+effect+'</small><small>'+bellEstimate(n+1,storm)+'</small></span><b>'+(!(p.found & (1<<n))?'到'+place:p.marks[i] & (1<<n)?'已共鳴':'待修習')+'</b>','','aria-pressed="'+(p.gear===n+1)+'"'+(p.found & (1<<n)?'':' disabled'))).join('')}</div>
    ${actions(['bridgeMap','回螢橋'],['party','選結繩'],['spirits','選擇夥伴'],['close','完成'])}`,'靈獸閣　／　點選即佩戴')
}
function bridgeReady(storm) {
  const b=bridgeDuel(s,storm)
  if(!b)return bridgeMap()
  show('bridgeReady',b.enemyName,`<div class="bridgeVista">${avatar(25)}</div>
    ${storm?'':'<p>照溪張開翅膀。水裡的倒影卻還收著翅膀，像在護著什麼。</p>'}
    ${stats(['敵方氣血',b.total],['對手起手',stance(b)[0]],['鈴飾',bellTitle()])}
    ${rules(storm?['限時','十回合內擊敗照溪。']:['半血後','招式會倒著走。'],['破勢','破招兩次後，趁破勢用合擊加倍。'],
      ['試算',`${allyName()}同行，預計 ${bellEstimate(s.bridge.gear,storm)}。`],storm && ['搶快','可佩驚雷鈴、繫金桂結。'])}
    ${actions(['bridgeFight.'+Number(storm),'踏上紅橋'],['bellGear','換鈴'],['bellLesson','學破招'],['bridgeMap','回螢橋'])}`,'螢橋溪　／　'+(storm?'驟雨試煉':'守橋戰'))
}
function bridgeChoice() {
  const p=s.bridge
  show('bridgeChoice','橋下的孩子',`<p>白鷺讓開翅膀。橋墩上刻著一道水線，正好淹到孩子的肩頭。牠每次銜走燈，都是怕有人摸黑過橋。孩子問：「那我怎麼告訴爹，我在這裡？」</p>
    ${actions(['bridgeEnd.岸','點亮柳岸'],['bridgeEnd.渡','放走紙船'],...(p.found===7?[['bridgeEnd.橋','讓三鈴齊響']]:[]),['bridgeMap','再找找看'])}`,'螢橋溪　／　去留')
}
function bridgeBook() {
  const p=s.bridge
  show('bridgeBook','螢橋錄',`<div class="bridgeVista">${avatar(25)}</div>
    <h3>本輪勝場 ${p.wins}　·　${bellTitle()}</h3>
    <small>最佳回合　守橋 ${p.best[0]||'—'}　／　驟雨 ${p.best[1]||'—'}</small>
    <p>${p.marks.map((m,i)=>m?petNames[i]+' '+countBits(m)+'/3':'').filter(Boolean).join('　')||'帶夥伴佩鈴過橋，留下第一道共鳴。'}</p>
    ${Object.entries(bellEnds).map(([k,[name]])=>btn('bellRead.'+k,p.book.includes(k)?name+'　›':'未收錄　·　'+(k==='橋'?'尋齊三鈴':'守橋戰後選擇'),'line wide',p.book.includes(k)?'':'disabled')).join('')}
    ${actions(['bridgeGate','前往螢橋溪'],['bellLesson','水火雷'],['close','收起'])}`,'會員中心　／　結局 '+p.book.length+' / 3')
}
function bellLesson(i=0) {
  const code=foe[i][2]
  show('bellLesson','水火雷・破招入門',`<div class="bellOptions">${foe.map(([armor,,n],j)=>btn('bellLesson.'+j,bars(n)+'<span>'+bellName(j)+'<small>破'+armor+'</small></span><b>'+(s.bellStudy & (1<<j)?'✓ 已修':'看卦')+'</b>','','aria-pressed="'+(i===j)+'"')).join('')}</div>
    <p>《周易・說卦》取象　${gua[code][0]}為${gua[code][1]}。${gua[code][2]}</p>
    ${rules(['破招',`見${foe[i][0]}選「${bellName(i)}」，免受這次攻擊。`],['合擊','靈力滿兩格後可用。'],['訂正','答錯可在戰中訂正，不耗回合。'])}
    ${actions(['bellQuiz.'+i,'試答一題'],['bridgeGate','到螢橋溪'],['studyPlan','修習清單'],['close','收起'])}`,'傳承書院　／　已修 '+countBits(s.bellStudy)+' / 3')
}

const vesselSounds=['雨','風','笑']
const chimes=['drop','breeze','chuckle']
const scoreOrder=()=>({驛:[0,1,2],途:[1,2,0],家:[2,0,1]})[s.forge.glaze.origin]
const fireName=hot=>hot?'武火':'文火'
const orbitLink=()=>btn('orbitGate','星渡　·　天衡臺　'+countBits(s.orbit.found)+' / 3　›','orbitLink wide')
const skyView='<div class="skyView"></div>'
function orbitGate() {
  show('orbitGate','星渡 · 天衡臺',skyView+
    '<p>米袋裡落出一張濕透的船票。票上沒有渡口，只有八個卦。一滴水滾到「坎」字上，一座石階就從田埂升到了雲端。</p>'+
    actions(s.harvest.end?['goOrbit',s.map===29?'接續任務':'登天衡臺']:['harvestGate','去千穗原'],
      ...(!official && !play?[['orbitDemo','獨立試玩']]:[]),['starStudy','星舟定向'],['orbitBook','星渡錄'])+
    '<small>完成《穗燈》任一結局即可前往。獨立試玩從「留一倉春」出發，回首頁不留進度。</small>','穗燈後日談　／　誰在等船')
}
function orbitPlaces(obj) {
  const p=s.orbit
  return [obj('ferryman','守渡人・石伯',365,462,379,525,5,'boatman'),
    ...[[212,575,265,612],[819,336,810,450],[1362,353,1285,490]].map((xy,i)=>
      obj('chart'+i,constellations[i].name+(p.found & (1<<i)?' ✓':'星圖'),...xy,-1,p.found & (1<<i)?'litStar':'')),
    obj('devour',p.end && p.found===7?'長夜試煉':'巡天・吞辰',835,550,845,630,9),
    obj('scope','星器・靈修',1170,637,1120,682),obj('exit','回千穗原',835,899,835,850)]
}
function orbitInteraction(id) {
  const p=s.orbit
  if(id==='exit')return switchMap(28)
  if(id==='scope')return orbitGear()
  if(!p.origin) {
    if(id!=='ferryman')return talk(5,'星舟無舵','船上的粥還冒著熱氣。去西亭找找主人。',['track','去西亭'])
    const echo={留:'你捧出一小袋種穀。',渡:'你說起下游來幫忙收割的船。',共:'你將兩岸平分的借據攤開。'}
    return talk(5,'半張船票',echo[s.harvest.end]+'老人急得打翻了碗。「阿禾說今晚來接我。渾儀上只剩三盞燈，我怎麼認得回家的路？」',['starTicket','接過星盤'],['close','稍後再來'])
  }
  if(id.startsWith('chart'))return plotStars(Number(id.at(-1)))
  if(id==='devour' && p.found)return orbitReady(!!p.end && p.found===7)
  if(id==='ferryman' && p.wins)return orbitChoice()
  return talk(5,'夜航','「從亮星往旁邊走一格。卦位指方向，別把船開進星雨裡。」',['track','追蹤任務'],['starStudy','學定向'])
}
function plotStars(i,tip='') {
  const p=s.orbit,c=constellations[i],n=p.steps[i]
  if(p.found & (1<<i)){
    const next=constellations.findIndex((_,j)=>!(p.found & (1<<j)))
    return show('starClue',c.name+'已點亮',skyView+'<p>'+c.clue+'</p><small>'+c.gear+'　·　'+c.effect+'</small>'+
      actions(['to.devour','迎戰吞辰'],...(next>=0?[['to.chart'+next,'找'+constellations[next].name]]:p.wins?[['to.ferryman','找石伯']]:[]),['orbitGear','星器與靈修'],['close','回天衡臺']),'星渡　／　星圖 '+countBits(p.found)+' / 3')
  }
  const {from,to,dir}=nextStar(p,i),trail=c.path.slice(0,n+1)
  const points=trail.map(j=>10+j%5*20+','+(10+Math.floor(j/5)*20)).join(' ')
  const cells=Array.from({length:25},(_,j)=>{
    const here=j===from,lit=trail.includes(j),hint=tip==='hint' && j===to
    return btn('traceStar.'+i+'.'+j,here?'✦':lit?'✧':'•',hint?'starHint':here?'starHead':lit?'charted':'',
      'aria-label="第'+(Math.floor(j/5)+1)+'列 第'+(j%5+1)+'欄'+(here?' 起點':hint?' 下一星':lit?' 已走過':'')+'"')
  }).join('')
  show('plotStars',c.name+'星圖',`<div class="starGrid"><svg viewBox="0 0 100 100" aria-hidden="true"><polyline points="${points}"/></svg>${cells}</div>
    <p role="status">由金星往<b>${gua[compassGua[dir]][0]}</b>走一格。${tip==='miss'?'方向偏了，試試'+bearings[dir]+'方。':tip==='hint'?'點亮框處。':i===0?'上北下南，'+bearings[dir]+'方。':'看卦位找鄰星。'}</p>
    <small>乾西北　坎北　艮東北<br>兌西　　　✦　　　震東<br>坤西南　離南　巽東南</small>
    ${actions(['starHint.'+i,'指路'],['starUndo.'+i,'退一格'],['close','離開'])}`,'星渡　／　連星 '+n+' / '+(c.path.length-1),'starPanel')
}
function orbitGear() {
  const p=s.orbit,j=pets.indexOf(s.companion),lv=p.levels[j],art=p.arts[j]
  show('orbitGear','星器與靈修',`<small>選一件星器，與行裝同用。</small>
    ${gearRows('lens',constellations.map(c=>[c.gear,c.effect,c.name]),p)}
    <h3>${allyName()}　觀星 ${lv} / 3</h3>${rules(['觀星','獲勝時在場的靈獸升一級。每級破招和合擊加 6。'],['專長','二級起可隨時改選一項，只在天衡臺生效。'])}
    ${['攬月　截星反擊 ＋48','逐日　追星 ＋42 並留一星'].map((name,i)=>btn('orbitArt.'+(i+1),name+(art===i+1?'　✓':''),art===i+1?'primary wide':'line wide',lv<2?'disabled':'')).join('')}
    ${actions(['spirits','換夥伴'],['armory','行裝'],['track','追蹤任務'],['close','收起'])}`,'天衡臺　／　'+(art?art===1?'攬月':'逐日':'未選專長'))
}
function orbitReady(hard) {
  const b=starDuel(s,hard)
  if(!b)return
  show('orbitReady',b.enemyName,skyView+stats(['敵方氣血',b.total],['星雨傷害',hard?68:42],['星器',constellations[b.lens-1].gear])+
    rules(['破招','看方位順時針數格，一格 45°。單招破招得一星。'],['截星','每三回合落星雨。消耗兩星可擋下，並反擊 68。'],
      ['追星','留滿三星再合擊，多 106 傷害。'],hard && ['限時','十回合內擊敗。'])+
    actions(['orbitFight.'+Number(hard),'迎戰吞辰'],...(hard?[['orbitReady.0','普通練習']]:[]),['orbitGear','星器與靈修'],['starStudy','星舟定向']),'星渡　／　'+(hard?'長夜試煉':'巡天戰'))
}
function orbitChoice() {
  const p=s.orbit
  show('orbitChoice','一碗還熱的粥','<p>「我只來替她買一盞燈。」石伯看著票上的年份，第一次沒有去扶那隻碗。船身正慢慢離岸，這一班只夠一個人坐。</p>'+
    actions(['orbitEnd.守','替他守渡'],['orbitEnd.歸','送他回家'],...(p.found===7?[['orbitEnd.橋','拆下渾儀']]:[]),['close','再找線索']),'星渡　／　離岸之前')
}
function orbitBook() {
  const p=s.orbit
  show('orbitBook','星渡錄',skyView+'<p>巡天 '+(p.best[0]||'—')+' 回合　／　長夜 '+(p.best[1]||'—')+' 回合</p>'+
    constellations.map((c,i)=>'<p>'+c.name+'　'+(p.found & (1<<i)?c.clue:p.steps[i]+' / '+(c.path.length-1))+'</p>').join('')+
    '<small>觀星　'+(p.levels.map((lv,i)=>lv?petNames[i]+' '+lv+'級'+['','・攬月','・逐日'][p.arts[i]]:'').filter(Boolean).join('　')||'尚未習得')+'</small>'+
    Object.entries(starEnds).map(([k,[name]])=>btn('starRead.'+k,p.book.includes(k)?name+'　›':k==='橋'?'點亮全部星圖':'尚未收錄','line wide',p.book.includes(k)?'':'disabled')).join('')+
    actions(['orbitGate','去天衡臺'],['starStudy','定向 '+countBits(p.study)+'/8'],['close','收起']),'會員手札　／　星渡 '+p.book.length+' / 3')
}
function starStudy(i,choice) {
  const p=s.orbit
  if(i===undefined)i=Math.max(0,bearings.findIndex((_,j)=>(p.review || (255^p.study)) & (1<<j)))
  const {rotation,target}=chartTurn(i),answered=choice!==undefined
  const hit=answered && studyStar(p,i,choice)
  if(answered)storeGame()
  const next=Array.from({length:8},(_,n)=>(i+n+1)%8).find(j=>!(p.study & (1<<j))) ?? (i+1)%8
  show('starStudy','從'+bearingLabel(i)+'啟航',`<small>上北下南。按後天八卦排列，順時針一格 45°。星舟航線為遊戲創作。</small>
    <p>順走 ${rotation} 格，在哪一方靠岸？</p>
    <div class="studyRose">${bearingOrder.map(n=>n<0?'<span>舟</span>':btn('starPick.'+i+'.'+n,bearings[n]+'<strong>'+gua[compassGua[n]][0]+'</strong>',answered && target===n?'known':choice===n?'retry':n===i?'primary':'')).join('')}</div>
    <p role="status">${answered?(hit?'答對了。':'你選了'+bearingLabel(choice)+'。')+Array.from({length:rotation+1},(_,n)=>bearings[(i+n)%8]).join(' → ')+'，落在'+bearingLabel(target)+'。':'八題全對，天衡臺開場盾加 24。'}</p>
    ${actions([hit?'starStudy.'+next:'starStudy.'+i,hit?'下一題':'再試一次'],...(p.review?[['starStudy','訂正 '+countBits(p.review)]]:[]),['studyPlan','修習清單'],s.map===29?['close','回天衡臺']:['orbitGate','去星渡'])}`,'傳承書院　／　星舟定向 '+countBits(p.study)+' / 8')
}

const harvestLink=()=>btn('harvestGate','千穗原　·　通水 '+countBits(s.harvest.found)+' / 3　›','grainLink wide')
const harvestView='<div class="grainView">'+avatar(10)+'</div>'
function harvestGate() {
  const open=s.forge.glaze.end
  show('harvestGate','千穗原',harvestView+
    '<p>一碗米從回音殿漂了下來。米粒裡封著一聲咳嗽。稻浪起伏，守倉的麒麟卻說，這村子去年就沒人了。</p>'+
    actions(...(open?[['goHarvest',s.map===28?'接續任務':'沿水入村']]:[['glazeGate','去聽瓷']]),...(!official && !play?[['harvestDemo','獨立試玩']]:[]),['grainStudy','五行推演'],['harvestBook','穗燈簿'])+
    '<small>正篇完成聽瓷即可入村。獨立試玩借用「合奏」結局，回首頁清除。點左上任務可帶路。</small>','聽瓷後日談　／　最後一斗米')
}
function harvestPlaces(obj) {
  const p=s.harvest
  return [obj('keeper','守田人・阿禾',1320,512,1210,555,12),
    ...[[306,371,437,523],[1130,430,1078,548],[354,595,616,535]].map((xy,i)=>
      obj('ditch'+i,canals[i].name+(p.found & (1<<i)?' ✓':''),...xy,-1,p.found & (1<<i)?'irrigated':'')),
    obj('granary',p.end && p.found===7?'決堤試煉':'守倉・禾伯',838,352,840,438,10),
    obj('mill','換裝・馭水',700,363,690,467),
    obj('exit','回音殿',835,896,825,853)]
}
function harvestInteraction(id) {
  const p=s.harvest
  if(id==='exit')return switchMap(27)
  if(id==='mill')return harvestGear()
  if(!p.origin) {
    if(id!=='keeper')return talk(10,'空倉','渠口鎖著。銀杏亭裡，只有一個女孩還在淘米。',['track','去銀杏亭'])
    const reply={鳴:'你敲響瓷碗，女孩停下了手。',默:'你在碗底寫下一個問號。',和:'你輕叩碗沿，她竟接上了迴青的曲子。'}
    return talk(12,'一斗新米',reply[s.forge.glaze.end]+'「娘說，借一斗，還一斗。可我數了一百年，還是差一斗。」她把三枚閘匙塞給你。',['takeKey','接過閘匙'],['close','等等'])
  }
  if(id.startsWith('ditch'))return canal(Number(id.at(-1)))
  if(id==='granary' && p.found)return harvestReady(!!p.end && p.found===7)
  if(id==='keeper' && p.wins)return grainChoice()
  const next=canals.findIndex((_,i)=>!(p.found & (1<<i)))
  return talk(12,'稻浪裡的聲音',p.found?'「禾伯守的是借據。水流過去，墨跡就會浮起來。」':'「從木輪開始，水得從左邊進、右邊出。」',
    ['track','前往任務'],...(next>=0?[['to.ditch'+next,'去'+canals[next].name]]:[]),['harvestGear','查看器物'])
}
function canal(i,hint=false) {
  const p=s.harvest,c=canals[i],flow=waterway(p,i)
  if(flow.open) {
    const next=canals.findIndex((_,n)=>!(p.found & (1<<n)))
    return show('canalDone',c.name+'・通水','<div class="grainView"></div><p>'+c.clue+'</p><small>取得'+c.gear+'　·　'+c.effect+'</small>'+
      actions(['to.granary','去穀倉'],...(next>=0?[['to.ditch'+next,'去'+canals[next].name]]:p.wins?[['to.keeper','找阿禾']]:[]),['harvestGear','換裝'],['close','繼續探索']),'千穗原　／　通水 '+countBits(p.found)+' / 3')
  }
  const tiles=flow.ports.map((mask,j)=>{
    const toward=['上','右','下','左'].filter((_,d)=>mask & (1<<d)).join('')
    const path=['50 0','100 50','50 100','0 50'].map((xy,d)=>mask & (1<<d)?'M50 50L'+xy:'').join('')
    const water=flow.wet.has(j),mark=hint && j===flow.hint
    return btn('pipe.'+i+'.'+j,`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${path}" stroke-width="40"/><path d="${path}" stroke-width="27"/><path d="${path}" stroke-width="4"/></svg>`,
      (water?'flowing ':'')+(mark?'nextPipe':''),'aria-label="第'+(j+1)+'格 '+toward+(water?' 有水':'')+(mark?' 建議旋轉':'')+'"')
  }).join('')
  show('canal',c.name,`<div class="canal" style="--in:${(c.start/3+.5)*100/3}%;--out:${(Math.floor(c.exit/3)+.5)*100/3}%">${tiles}</div>
    <p role="status">${hint?'試轉金框這格，沿著水路往下看。':'點水槽順轉九十度，讓水從左側流到右側。'}已流經 ${flow.wet.size} 格。</p>
    ${actions(['pipeHint.'+i,'指點一格'],['pipeReset.'+i,'重排本渠'],['close','離開'])}`,'千穗原　／　分水閘 '+(i+1),'canalPanel')
}
function harvestGear() {
  const p=s.harvest
  show('harvestGear','水車工坊',`${rules(['器物','帶一件水利器物，能與行裝同用。'],['馭水','勝利時場上的夥伴升一級，最高三級。每級破招與合擊 ＋6。'])}
    ${gearRows('grainWear',canals.map(c=>[c.gear,c.effect,c.name]),p)}
    ${actions(...(s.map===28?[['track','前往任務']]:[]),['spirits','選夥伴'],...(s.forge.met?[['armory','行裝']]:[]),['close','收起'])}`,'千穗原　／　'+allyName()+' 馭水 '+p.levels[pets.indexOf(s.companion)]+'/3')
}
function harvestReady(hard) {
  const b=harvestDuel(s,hard)
  if(!b)return
  show('harvestReady',b.enemyName,harvestView+stats(['敵方氣血',b.total],['開場盾',b.shield],['器物',canals[b.tool-1].gear])+
    rules(['破招','沿木、火、土、金、水循環，生進一格、剋進兩格。'+(hard?'每招走兩步。':'半血後要連推兩步。')],
      ['水位','每回合升一格。滿三格仍不洩水，回合末溢堤受傷 '+(hard?72:40)+'。'],['洩水','兩格起可合擊放流多打 66，或分洪換 52 盾。'],
      hard && ['限時','十回合內擊敗。'])+
    actions(['grainFight.'+Number(hard),'迎戰禾伯'],...(hard?[['harvestReady','普通練習']]:[]),['harvestGear','換裝'],['grainStudy','五行推演']),'千穗原　／　'+(hard?'決堤試煉':'守倉戰'))
}
function grainChoice() {
  const p=s.harvest
  if(s.map!==28 || !p.wins)return
  show('grainChoice','借據上的名字','<p>「這是最後一斗。」禾伯鬆開爪子。帳上只有阿禾的指印。窗外稻穗一排排低下頭，你才看清，每一穗都繫著一戶人家的名牌。</p>'+
    actions(['grainEnd.留','留下種穀'],['grainEnd.渡','送米下游'],...(p.found===7?[['grainEnd.共','拓下石刻']]:[]),['close','再找線索']),'穗燈簿　／　誰欠了誰')
}
function harvestBook() {
  const p=s.harvest
  show('harvestBook','穗燈簿',harvestView+'<p>守倉 '+(p.best[0] || '—')+' 回合　／　決堤 '+(p.best[1] || '—')+' 回合</p>'+
    '<small>'+ (p.levels.map((v,i)=>v?petNames[i]+' '+v+'/3':'').filter(Boolean).join('　') || '戰勝禾伯，培育夥伴的馭水本領。')+'</small>'+
    canals.map((c,i)=>p.found & (1<<i)?'<p>'+c.name+'　·　'+c.clue+'</p>':'').join('')+
    Object.entries(grainEnds).map(([k,[title]])=>btn('grainRead.'+k,p.book.includes(k)?title+'　›':k==='共'?'三渠通水':'尚未收錄','line wide',p.book.includes(k)?'':'disabled')).join('')+
    actions(['harvestGate','回千穗原'],['grainStudy','推演 '+countBits(p.study)+'/5'],['close','收起']),'會員手札　／　結局 '+p.book.length+' / 3')
}
function grainStudy(i=0,choice) {
  const {step,second,middle,target}=grainFlow(i),hit=choice===target
  if(hit) {
    s.harvest.study|=1<<i
    storeGame()
  }
  const next=Array.from({length:5},(_,n)=>(n+i+1)%5).find(n=>!(s.harvest.study & (1<<n))) ?? (i+1)%5
  show('grainStudy','五行引渠',`<small>循木火土金水，生走一格，剋走兩格。引水和護盾為遊戲設定。</small>
    <div class="grainSteps"><b>${elements[i]}</b>${flowLabel(step)}<b>${choice===undefined?'？':elements[middle]}</b>${flowLabel(second)}<b>${choice===undefined?'？':elements[target]}</b></div>
    <p role="status">${choice===undefined?'選最後的落點。全對時千穗原開場盾 ＋24。':(hit?'答對了。':'你選了'+elements[choice]+'。')+elements[i]+flowLabel(step)+elements[middle]+'，'+elements[middle]+flowLabel(second)+elements[target]+'。'}</p>
    <div class="grainPicks">${elements.map((e,n)=>btn('grainPick.'+i+'.'+n,e,choice===n?'primary':'line')).join('')}</div>
    ${actions([hit?'grainStudy.'+next:'grainStudy.'+i,hit?'下一題':'重新推演'],['phases','五行基礎'],s.map===28?['close','回田裡']:['harvestGate','去千穗原'])}`,'傳承書院　／　五行推演 '+countBits(s.harvest.study)+' / 5')
}
function glazeGate() {
  const p=s.forge.glaze
  show('glazeGate','柿雨窯',`<div class="vista pottery"></div>
    <p>白松驛送來一隻包得嚴嚴實實的碗。拆開時，碗裡傳出一個小孩的笑聲。巷子裡，整條街的人都張著嘴，沒有聲音。</p>
    <small>${s.forge.frost.end?'從雪驛接續，保留夥伴、裝備與配裝。':'正篇在雪驛結局後接續。選一種來路獨立試玩，回首頁或重整即結束，進度不會存入正篇。'}</small>
    ${s.forge.frost.end?actions(['goPottery','進入柿雨窯'],...(p.stage?[['goPalace','續行回音殿']]:[]),['glazeBook','瓷聲譜']):official?actions(['guide','續行試玩']):actions(...Object.entries(frostEnds).map(([k,[title]])=>['glazeDemo.'+k,title]))}
    ${actions(['reflectionLesson','先學卦影'],['frostGate','回雪驛'],['close','收起'])}`,'照夜行　／　聽瓷')
}
function glazePlaces(obj) {
  const p=s.forge.glaze, fixed=restored(p)
  if(s.map===26) return [
    obj('potter','陶師・阿岫',339,391,478,424,5),
    ...[[412,723,553,609],[1420,313,1276,436],[1390,689,1124,593]].map((pt,i)=>
      obj('vessel'+i,fixed & (1<<i)?vessels[i]+' ✓':vesselSites[i],...pt)),
    obj('firedoor',p.stage?'回音殿':'窯門',843,304,836,391,fixed && !p.stage?10:-1),
    obj('exit','返回鏡雪湖',845,887,835,820),
  ]
  return [
    obj('loong',p.end?'復燒試煉':'瓷龍・迴青',1083,596,876,585,24),
    obj('resonance',p.song?'合奏 ✓':'試音臺',224,488,382,543),
    obj('arch','月洞門',835,311,835,444),
    obj('brazier','調火・'+fireName(p.hot),1466,472,1354,541),
    obj('exit','返回柿雨窯',835,891,835,820),
  ]
}
function glazeInteraction(id) {
  const p=s.forge.glaze
  if(id==='exit') return switchMap(s.map-1)
  if(!p.origin) return talk(5,'無聲的陶師',
    ({驛:'阿苓寄來燈下寫的便箋。',途:'車轍邊落了一封信。',家:'銜鈴用爪子把信推到你腳邊。'})[s.forge.frost.end]+
    '「請把這隻碗還給做它的人。」阿岫認出碗底的手印，急急在泥板上寫道：「師父走前，說想再聽一次窯裡的聲音。我把整條街都燒進去了。」',
    ['takeClay','接過泥板'],['reflectionLesson','看碗底的卦影'],['close','收起'])
  if(id==='potter') return glazeStudio()
  if(id.startsWith('vessel')) return mendVessel(Number(id.slice(-1)))
  if(id==='firedoor' && p.stage) return switchMap(27)
  if(id==='resonance') return playEcho([])
  if(id==='arch' || (id==='loong' && p.stage===2 && !p.end)) {
    if(p.stage<2) return talk(5,'月洞門','門環一動，龍便驚醒。牠還守著滿窯聲音。',['track','找迴青'])
    return talk(5,'月洞門','阿岫舉起師父的碗。碗裡，所有人都在呼喚自己最想念的人。他把碗遞給你，等你做決定。',
      ['glazeEnd.鳴','敲碎舊碗'],['glazeEnd.默','把碗留下'],p.song?['glazeEnd.和','與迴青合奏']:['to.resonance','先去試音臺'],['close','再想想'])
  }
  if(!restored(p)) return talk(5,'缺了一角','窯門要聽見一件完整的瓷器才肯打開。',['track','到荷塘尋瓷'])
  if(id==='brazier') return glazeStudio()
  const b=duel(s)
  show('glazeFight',b.enemyName,`<div class="pairScene ${b.palace?'palace':'pottery'}">${avatar(petId(),'form'+b.form)}${avatar(b.palace?24:10)}</div>
    <p>${b.refire?'窯口的灰裡，兩叢火各自亮起。挑一種火候，再聽一次瓷龍的回聲。':b.palace?'「我在等最後一個聲音。」龍攤開爪子。那是一片燒硬的泥，上面歪歪斜斜寫著「師父」。':'窯裡的火捲成一頭麒麟。牠低頭以角撥灰，露出三道忽明忽暗的爻紋。'}</p>
    ${stats(['敵方氣血',b.total],['層甲',b.layers],['每回灼傷',kilnBurn(b)])}
    ${rules(['火候','文火三層甲。武火兩層甲，但每回合灼傷 9。'],['破甲','單招答對去一層。有甲減傷兩成，破甲這一擊不減傷。'],
      ['露胎','破甲後兩回合，傷害 ×1.75。'],['卦影','陰陽互換改每一爻，上下倒讀只換首尾。'],b.refire && ['復燒','限 18 回合，每回合額外灼傷 3。'])}
    <div class="kilnInfo">釉色　<b>${dyes[b.dye][0]}${b.dye && (b.mastery & (1<<(b.dye-1)))?'・精通':''}</b></div>
    ${actions(['fight',fireName(p.hot)+'應戰'],['fireMode.'+Number(!p.hot),'換成'+fireName(!p.hot)],['glazeStudio','描釉'],['armory','行裝'],['reflectionLesson','卦影'])}`,'聽瓷　／　'+places[s.map])
}
// Each button shows one quadrant of the same porcelain design.
function plate(i,j=0,whole=false) {
  const c=ceramicColors[i], petals=[10,8,6][i]
  const motif=[
    'M0 -14 Q-38 -46 0 -74 Q38 -46 0 -14 M0 -23 V-60',
    'M0 -18 Q-27 -52 0 -64 Q26 -73 18 -48 Q6 -35 -3 -47 Q-8 -58 5 -55',
    'M0 -20 C-37 -38 -32 -74 0 -64 C32 -74 37 -38 0 -20 M0 -28 V-52',
  ][i]
  return `<svg aria-hidden="true" viewBox="${whole?'0 0 200 200':(j%2)*100+' '+Math.floor(j/2)*100+' 100 100'}">
    <g transform="translate(100 100)" stroke="${c}" fill="none">
    <circle r="97" fill="#f7f3dc" stroke="#d1a65e" stroke-width="4"/>
    <circle r="89" stroke-width="6" stroke-dasharray="8 2 2 2"/>
    <circle r="81" stroke-width="2"/>
    ${Array.from({length:petals},(_,n)=>`<g transform="rotate(${n*360/petals})">
      <path d="${motif}" fill="${c}" fill-opacity=".12" stroke-width="2"/>
      <path d="M0 -77 Q8 -74 13 -78 Q10 -69 0 -77" fill="${c}"/>
      <circle cy="-12" r="3" fill="${c}"/></g>`).join('')}
    <circle r="8" fill="#eab954"/><path d="M-98 0 H98 M0 -98 V98" stroke="#bf8b3b" stroke-width="2"/></g></svg>`
}
function mendVessel(i,focus=-1) {
  const p=s.forge.glaze, done=restored(p) & (1<<i)
  show('mendVessel',vessels[i],`<div class="porcelain ${done?'complete':''}">${done?plate(i,0,true):p.tiles[i].map((n,j)=>
    btn('rotateShard.'+i+'.'+j,plate(i,j),'shard','style="--turn:'+n*90+'deg" aria-label="'+['左上','右上','左下','右下'][j]+(n?'順轉九十度':'已對齊')+'"')).join('')}</div>
    ${done?`<p>${['雨滴敲打荷葉。阿岫伸出手，雨聲在他指尖響了起來。','風穿過竹架。盤背映出一個小男孩，第一次牽著師父的手捏泥。','熟透的柿子掉在泥裡，孩子笑彎了腰。阿岫指著自己，紅了眼。'][i]}</p>
    <small>收回「${vesselSounds[i]}」聲，獲得${forgeGear[i][glazeGear[i]][0]}，可描${dyes[i+1][0]}釉。</small>
    ${actions(['glazeStudio','替靈獸描釉'],['armory.'+i,'試裝'],['track','前往窯門'],['close','繼續尋瓷'])}`:
    `<p role="status">輕點瓷片順轉九十度。把金邊接成一圈，讓花心回到中央。已對齊 ${p.tiles[i].filter(n=>!n).length} / 4</p>
    ${actions(['close','保留進度，稍後再補'])}`}`,'聽瓷　／　'+vesselSites[i])
  if(!done && focus>=0) {
    const tile=modal.querySelectorAll('.shard')[focus]
    tile.focus({preventScroll:true})
    if(!reduced.matches) tile.querySelector('svg').animate([{rotate:'-90deg'},{rotate:'0deg'}],{duration:155,easing:'ease-out'})
  }
}
let played=[]
function playEcho(notes) {
  const p=s.forge.glaze
  if(restored(p)!==7) return talk(5,'還少了聲音','三件瓷器都要接好。回柿雨窯看看荷塘、青瓷架和柿樹。',['goPottery','回窯補瓷'],['close','收起'])
  const wrong=notes.some((n,i)=>n!==scoreOrder()[i])
  played=wrong?[]:notes
  if(played.length===3) {
    p.song=true
    storeGame()
    refresh()
    return talk(5,'第四個音','三聲落下，石壁裡有人笑了。「阿岫，別光顧著聽。你也敲一下。」阿岫用指節碰了碰碗沿。',['track',p.stage===1?'去找迴青':'回月洞門'],['close','收起'])
  }
  show('playEcho','試音臺',`<p>驛信上寫著「${scoreOrder().map(i=>vesselSounds[i]).join('、')}」。按順序敲響三件器物。</p>
    <div class="seedRow plates">${vessels.map((name,i)=>btn('echoNote.'+i,plate(i,0,true)+'<b>'+vesselSounds[i]+'</b><small>'+name+'</small>','line')).join('')}</div>
    <p role="status">${wrong?'餘音散了。從第一聲再試一次。':played.map(i=>vesselSounds[i]).join(' → ')||'等你起音'}　${played.length} / 3</p>
    ${actions(['close','收起'])}`,'聽瓷　／　回音殿')
}
function glazeStudio() {
  const p=s.forge.glaze, i=pets.indexOf(s.companion)
  if(!p.origin) return glazeGate()
  show('glazeStudio','靈獸描釉',`<div class="steelHero">${avatar(petId(),'glazed'+p.dyes[i])}<div><b>${allyName()}　·　${dyes[p.dyes[i]][0]}</b>
    <small>每隻夥伴可換釉。戴著釉紋在聽瓷戰鬥中留到勝利，就能精通此釉。改色保留精通。</small></div></div>
    <div class="glazeList">${vessels.map((name,j)=>btn('paintSpirit.'+(j+1),plate(j,0,true)+'<span><b>'+dyes[j+1][0]+(p.mastery[i] & (1<<j)?'　精通':'')+'</b><small>'+(restored(p) & (1<<j)?dyes[j+1][1]:'先修好'+name)+'</small></span>','steelItem','aria-pressed="'+(p.dyes[i]===j+1)+'"'+(restored(p) & (1<<j)?'':' disabled'))).join('')}</div>
    ${actions(['spirits','更換夥伴'],['fireMode.'+Number(!p.hot),fireName(p.hot)+' → '+fireName(!p.hot)],['armory','行裝'],['glazeBook','瓷聲譜'],['close','完成'])}`,'靈獸閣　／　聽瓷戰鬥生效')
}
function glazeBook() {
  const p=s.forge.glaze
  const learned=p.mastery.map((v,i)=>v?petNames[i]+'・'+dyes.slice(1).filter((_,j)=>v & (1<<j)).map(d=>d[0]).join('、'):'').filter(Boolean)
  show('glazeBook','瓷聲譜',`<div class="seedRow plates">${vessels.map((name,i)=>btn(p.origin?'glazeStudio':'glazeGate',plate(i,0,true)+'<small>'+name+'</small>','line'+(restored(p)&(1<<i)?'':' missingPlate'))).join('')}</div>
    <small>本輪精通　${learned.join('　')||'尚未描釉取勝'}。集齊三聲可到試音臺合奏。</small>
    <div class="snowScores">${['文火','武火','復燒・文','復燒・武'].map((name,i)=>`<div><small>${name}・最佳</small><b>${p.best[i]?p.best[i]+' 回合':'未通關'}</b></div>`).join('')}</div>
    <div class="clockBook">${Object.entries(glazeEnds).map(([key,[title]])=>btn('glazeRead.'+key,p.book.includes(key)?title:'未收錄','line',p.book.includes(key)?'':'disabled')).join('')}</div>
    ${actions(p.stage?['goPalace','回音殿']:['glazeGate','柿雨窯'],...(p.origin?[['goPottery','回窯補瓷']]:[]),['reflectionLesson','卦影'],['close','收起'])}`,'會員中心　／　聽瓷')
}
function glazeWon(b) {
  if(!finishGlaze(s,b)) throw new Error('聽瓷戰鬥進度不符')
  deepen(s)
  storeGame()
  refresh()
  sound('bell')
  talk(b.palace?24:10,b.refire?'復燒出窯':b.palace?'龍回首':'火中開門',
    (b.refire?'碎瓷再入窯，釉面浮出此前沒有的星光。':b.palace?'白瓷上的裂痕慢慢合攏。迴青把碗放回阿岫掌心，留下一滴還沒燒乾的淚。':'麒麟踏進火裡，火向兩旁分開。')+
    '　'+fireName(b.hot)+' '+b.round+' 回合，潮珠 ＋1。'+(b.dye?petNames[pets.indexOf(b.companion)]+' 精通'+dyes[b.dye][0]+'。':''),
    b.refire?['glazeBook','查看戰績']:b.palace?['track','前往月洞門']:['goPalace','進入回音殿'],['glazeStudio','描釉'],['close','收起'])
}
function reflectionLesson(i=0) {
  const {source,answer,label}=reflection(i)
  const next=Array.from({length:16},(_,j)=>j).find(j=>!(s.reflectionStudy & (1<<j)))
  show('reflectionLesson','雙面卦影',`<div class="mirrorLesson palace"><div>${bars(source)}${gua[source][0]+gua[source][1]}</div><b>${label} →</b><div>${bars(answer)}${gua[answer][0]}${gua[answer][1]}</div></div>
    ${rules(['陰陽互換','把每道實線改為斷線，斷線改為實線。'],['上下倒讀','只交換最上和最下兩道。'+(source===answer?'這一卦上下對稱，倒讀仍是原卦。':'')])}
    <div class="mirrorGrid">${Array.from({length:16},(_,j)=>btn('reflectionLesson.'+j,gua[j%8][0]+(j<8?'・換':'・倒')+(s.reflectionStudy & (1<<j)?' ✓':''),'line','aria-pressed="'+(j===i)+'"')).join('')}</div>
    <small>修完十六題，潮珠 ＋1，聽瓷開場盾 ＋18。答錯可在錯題簿訂正。</small>
    ${actions(['reflectionQuiz.'+i,'試答此題'],...(next===undefined?[]:[['reflectionQuiz.'+next,'接續修習']]),['studyPlan','修習清單'],['close','收起'])}`,'傳承書院　／　'+countBits(s.reflectionStudy)+' / 16')
}

const rescueStories=[
  ['車伕','翻覆的車底傳來兩聲輕敲。','「拉車的馬都放跑了，還有誰記得我？」車伕把斷轅削成一柄刀，替你分開積雪。'],
  ['繡娘','馬背的披風下還有呼吸。','繡娘醒來先問銅鈴還在不在。「那隻豹子頸上的紅巾，是我照一雙手套的花樣繡的。」'],
  ['小驛卒','橋下有人用冰柱敲著石頭。','「三十年前，送信的婆婆救了隻幼豹。年年落雪，牠都來等她。」孩子把銅鈴放進你手心。'],
]
function frostGate() {
  const p=s.forge.frost
  show('frostGate','白松驛',`<div class="vista post"></div>
    <p>阿苓說想親手接住第一場雪。到了山口，迎她的是一輛空車。車上三盞手燈，還熱著。</p>
    <small>${s.forge.spring.end?'承接本輪借春結局，保留配裝與歲鯉。':'正篇接在借春之後。選一種結局獨立試玩，回首頁或重整即清除試玩進度。'}</small>
    ${s.forge.spring.end?actions(['goPost','踏入白松驛'],...(p.stage?[['goLake','續行鏡雪湖']]:[]),['frostBook','雪驛名冊']):official?actions(['guide','續行試玩']):actions(...Object.entries(springEnds).map(([k,[t]])=>['frostDemo.'+k,t]))}
    ${actions(['watchLesson','先學十二更籌'],['springGate','回借春'],['close','收起'])}`,'照夜行　／　雪驛')
}
function frostPlaces(obj) {
  const p=s.forge.frost
  if(s.map===24) return [
    obj('keeper','阿苓',499,405,562,463,6),
    ...[[289,708,481,659],[1420,395,1237,486],[1240,709,1082,622]].map((pt,i)=>
      obj('rescue'+i,p.saved & (1<<i)?rescueStories[i][0]+' ✓':rescueSites[i],...pt)),
    obj('chime',p.stage?'往鏡雪湖':'鐘門',961,290,911,381,p.saved && !p.stage?7:-1),
    obj('exit','返回沉月臺',528,892,580,802),
  ]
  return [
    obj('leopard',p.end?'白夜試煉':'銜鈴',1038,622,850,633,23),
    obj('pine',p.clue?'手套 ✓':'老松',235,384,385,512),
    obj('tower','交印亭',1440,348,1300,491),
    obj('exit','返回白松驛',835,891,835,810),
  ]
}
function frostInteraction(id) {
  const p=s.forge.frost
  if(id==='exit') return switchMap(s.map-1)
  if(!p.origin) return talk(6,'值夜人・阿苓',
    ({歸:'「水車又轉了，連麵粉也磨得比從前細。」',留:'「今年春分，門口的麵被一隻大貓吃掉了。」',信:'「信紙背面畫著這座山。娘就是從這裡寄出信的。」'})[s.forge.spring.end]+
    '阿苓抖開值夜簿。「出車三人，回來的只有馬。你去找人，我替他們守著火。」',
    ['takeStamp','接過驛印'],['watchLesson','讀值夜簿'],['close','稍後回來'])
  if(id==='keeper') return snowCamp()
  if(id.startsWith('rescue')) {
    const j=Number(id.slice(-1))
    if(p.saved & (1<<j)) return snowCamp()
    return watchQuiz([0,7,11][j],j)
  }
  if(id==='chime') {
    if(p.stage) return switchMap(25)
    if(!p.saved) return talk(6,'鐘聲太輕','得有人幫我拉鐘繩。先去找車伕。',['track','看車轍'])
  }
  if(id==='pine') {
    if(p.saved!==7) return talk(6,'松下的包裹','布包繫了三個結，得請車上三人一起解開。',['goPost','回驛尋人'],['close','收起'])
    p.clue=true
    storeGame()
    refresh()
    return talk(6,'松下的手套','左手掌心繡著小小的「苓」。指尖全是細碎的牙印。阿苓看了好久，才把右手那隻戴上。',['track',p.stage===1?'去湖心':'回交印亭'],['close','收起'])
  }
  if(id==='tower') {
    if(p.stage<2) return talk(6,'冰封的驛印','湖心那隻雪豹還咬著印綬。',['track','前往湖心'])
    return talk(6,'交印亭','「娘曾替整座山送信。」阿苓輕輕摸了摸豹頸的紅巾。「下一班車，誰來領路？」',
      ['frostEnd.驛','留驛守燈'],['frostEnd.途','送車下山'],p.clue?['frostEnd.家','讓牠試戴手套']:['to.pine','去老松找線索'],['close','再想想'])
  }
  if(id==='leopard' && p.stage===2 && !p.end) return frostInteraction('tower')
  const b=duel(s)
  show('frostFight',b.enemyName,`<div class="pairScene ${b.lake?'aurora':'post'}">${avatar(petId(),'form'+b.form)}${avatar(b.lake?23:7)}</div>
    <p>${b.whiteout?'白夜裡，試著跟上銜鈴的腳步。天亮前再走一次那條驛路。':b.lake?'雪豹寸步不讓。牠用爪子在冰上寫下一個歪斜的「苓」。驛印上還留著同樣的字。':'雪狼咬住了鐘繩。每次銅鐘一響，對岸就有一聲小鈴回應。'}</p>
    ${stats(['敵方氣血',b.total],['開場盾',b.shield],['回合上限',b.whiteout?16:'不限'])}
    ${rules(['破招','對望走六格，順四、逆四各走四格。'],['爐火',`單招答對加一火，上限三火。合擊有兩火就會用盡，增傷 ${b.charm===6?128:80}。`],
      ['暴雪',`每${b.whiteout?'三':'四'}回合扣兩火，不足受傷 45。同時答錯，只算較重的一項。`])}
    ${actions(['fight','踏雪應戰'],['snowCamp','靈獸習藝'],['armory','行裝'],['watchLesson','十二更籌'])}`,b.whiteout?'雪驛　／　白夜試煉':places[s.map])
}
function frostWon(b) {
  if(!finishFrost(s,b)) throw new Error('雪驛戰鬥進度不符')
  deepen(s)
  storeGame()
  refresh()
  sound('bell')
  const i=pets.indexOf(b.companion)
  talk(b.lake?23:7,b.whiteout?'踏破白夜':b.lake?'鈴聲停了':'鐘門開了',
    (b.whiteout?'山路盡頭，驛舍升起炊煙。':b.lake?'牠鬆開牙關，把驛印推到阿苓腳邊。紅巾下有道舊傷，剛好一隻手掌那麼大。':'雪狼跑到前方，又回頭等你。牠在帶路。')+
    '　'+b.round+' 回合，潮珠 ＋1。'+petNames[i]+' 足印 '+s.forge.frost.tracks[i]+' / 3。',
    b.whiteout?['frostBook','查看戰績']:b.lake?['track','前往交印亭']:['goLake','前往鏡雪湖'],['snowCamp','習藝'],['close','收起'])
}
function snowCamp() {
  const p=s.forge.frost
  if(!p.origin) return frostGate()
  show('snowCamp','雪地習藝',`<div class="steelHero">${avatar(petId())}<div><b>${allyName()}　·　足印 ${p.tracks[pets.indexOf(s.companion)]} / 3</b></div></div>
    ${rules(['足印','雪驛每勝一戰，最後在場的夥伴留一道。每道出招 ＋4。'],['技藝','旅人各教一獸，可改派，僅雪驛生效。'])}
    <div class="steelItems">${snowSkills.map(([name,desc],i)=>btn('trainSnow.'+i,`<b>${name}　·　${petNames[p.mentors[i]] || (p.saved & (1<<i)?'交給'+allyName():'待救援')}</b><small>${rescueSites[i]}　／　${desc}</small>`,'steelItem',
      'aria-pressed="'+(pets[p.mentors[i]]===s.companion)+'"'+(p.saved & (1<<i)?'':' disabled'))).join('')}</div>
    ${actions(['spirits','改換同行'],['armory','行裝'],['frostBook','名冊'],['close','完成'])}`,'靈獸閣　／　點選技藝交給同行夥伴')
}
function frostBook() {
  const p=s.forge.frost
  show('frostBook','雪驛名冊',`<div class="vista aurora"></div>
    <div class="snowScores">${['鏡雪湖','白夜試煉'].map((name,i)=>`<div><small>${name}・最佳</small><b>${p.best[i]?p.best[i]+' 回合':'尚未通關'}</b></div>`).join('')}</div>
    <div class="seedRow">${rescueSites.map((site,i)=>btn(p.origin?'snowCamp':'frostGate','<b>'+rescueStories[i][0]+'</b><small>'+(p.saved & (1<<i)?petNames[p.mentors[i]]||'已救回':site)+'</small>','line')).join('')}</div>
    <small>足印　${p.tracks.map((v,i)=>v?petNames[i]+' ×'+v:'').filter(Boolean).join('　')||'尚無足印'}　·　全員到齊後到湖西老松尋物。</small>
    <div class="clockBook">${Object.entries(frostEnds).map(([key,[title]])=>btn('frostRead.'+key,p.book.includes(key)?title:'未收錄','line',p.book.includes(key)?'':'disabled')).join('')}</div>
    ${p.end?btn('glazeGate','聽瓷　·　赴柿雨窯　›','glazeLink wide'):''}
    ${actions(p.stage?['goLake','前往鏡雪湖']:['frostGate','白松驛'],...(p.origin?[['goPost','回驛尋人']]:[]),['watchLesson','十二更籌'],['close','收起'])}`,'會員中心　／　雪驛')
}
function watchLesson(i=0,site=-1) {
  const suffix=site<0?'':'.'+site
  const {answer,label}=watchRiddle(i)
  const next=hours.findIndex((_,j)=>!(s.watchStudy & (1<<j)))
  show('watchLesson','十二更籌',`<div class="watchDial" style="--from:${i*30}deg;--to:${answer*30}deg">
    ${hours.map((t,j)=>btn('watchLesson.'+j+suffix,t,(j===i?'origin':j===answer?'target':'')+(s.watchStudy & (1<<j)?' done':''),'style="--a:'+j*30+'deg"')).join('')}
    <b>${hours[i]}　${label}　${hours[answer]}</b></div>
    <p>${hours[i]}時 ${range(i)} 時　→　${hours[answer]}時 ${range(answer)} 時</p>
    ${rules(['時辰','一天十二時辰，每格兩小時。'],['對望','雪驛的暗號，取正對面。'],['順四逆四','依鐘面方向前進、倒退四格。'],
      ['獎勵','修完得一潮珠，雪驛開場多一火。'])}
    ${site>=0?actions(['resumeRescue.'+site,'回到'+rescueSites[site]+'求援'],['close','收起']):actions(['watchQuiz.'+i,'試答此題'],...(next<0?[]:[['watchQuiz.'+next,'接續修習']]),['studyPlan','修習清單'],['close','收起'])}`,'傳承書院　／　'+countBits(s.watchStudy)+' / 12')
}
let watchTask
function watchQuiz(i,site=-1) {
  watchTask={i,site}
  const [prompt,labels]=reviewQuestion('watchReview',i)
  show('watchQuiz',site<0?'雪驛暗號':rescueSites[site]+'・求援',`<div class="yearPrompt post">${prompt}</div>
    <div class="seedRow four">${labels.map((t,j)=>btn('watchPick.'+j,'<b>'+t+'</b><small>'+range(hours.indexOf(t))+'</small>','line')).join('')}</div>
    <p id="watchTip" role="status">${site<0?'以子為起點，沿鐘面順排十二地支。':rescueStories[site][1]+'回應暗號，讓對方知道援手到了。'}</p>
    ${actions(['watchLesson.'+i+'.'+site,'看更籌盤'],['close','收起'])}`,'雪驛　／　'+hours.join(''))
}
function watchPick(j) {
  if(panel!=='watchQuiz') return
  const {i,site}=watchTask
  const [,labels,answer]=reviewQuestion('watchReview',i)
  if(j!==answer) {
    s.watchReview|=1<<i
    storeGame()
    $('#watchTip').textContent='從'+hours[i]+'起，'+['向前六格','向前四格','向後四格'][i%3]+'，起點不算。'
    return
  }
  const before=pearls(s)
  s.watchStudy|=1<<i
  s.watchReview&=~(1<<i)
  if(site>=0) s.forge.frost.saved|=1<<site
  storeGame()
  if(play) refresh()
  sound('bell')
  const text=hours[i]+'時 → '+labels[j]+'時。'+(pearls(s)>before?'修完十二更籌，潮珠 ＋1。':'')
  if(site>=0) return talk(6,rescueStories[site][0]+'獲救',text+rescueStories[site][2]+'　獲得'+forgeGear[site][frostGear[site]][0]+'。',
    ['snowCamp','靈獸習藝'],['armory.'+site,'試裝'],['close','繼續尋訪'])
  const next=hours.findIndex((_,k)=>!(s.watchStudy & (1<<k)))
  show('watchDone','更籌相接','<p>'+text+'</p>'+actions(...(next<0?[]:[['watchQuiz.'+next,'下一題']]),['watchLesson.'+i,'回更籌盤'],['close','完成']))
}

const springStories={
  斷:'「你的犁送到了，可我家田裡一粒穀子也沒有。」她挑開一把稻草，裡頭全是桃花。',
  守:'「聽說你把劍封住了。能不能幫我把春天也封回去？」她舉起一截結滿花苞的枯枝。',
  渡:'「你修的橋上昨晚過來一個人，說今年冬天一定回家。」她看著一樹的花。「可是冬天要從哪兒來？」',
}
const springSeeds=[
  '水車又轉了。第一桶水裡躺著一雙小草鞋。鞋底寫著「立夏，苓兒總算敢下水了」。',
  '一隻斷線的燕子落回竹架。背面有兩道歪歪扭扭的筆畫。「娘要到秋天才教我寫最後一筆。」',
  '石燈吐出一團白氣。阿苓左右手各套一隻手套，一大一小。「她說等我長到能戴這一隻，我們就一起去看雪。」',
]
const springScales=['夏','秋','冬']
function springGate() {
  const p=s.forge.spring
  show('springGate','桃溪埠',`<div class="vista brook"></div>
    <p>桃樹開了整整三十年的花。磨坊裡的女兒，還在等母親許給她的第一場雪。</p>
    <small>過朱橋，養歲鯉，從沉月臺找回村人借走的三季。${s.forge.end?'沿用本輪行裝和靈獸。':'正篇在劍爐結局後接續。獨立試玩可選來路，回首頁或重新整理就會清除試玩進度。'}</small>
    ${s.forge.end?actions([p.stage?'goLotus':'goBrook',p.stage?'續行沉月臺':'前往桃溪埠'],['springBook','借春手卷']):official?actions(['guide','續行試玩']):actions(['springDemo.斷','碎刃為犁'],['springDemo.守','封劍守關'],['springDemo.渡','架劍成橋'])}
    ${actions(['springStudy','先學四時輪'],['forgeGate','回劍爐篇'],['close','收起'])}`,'照夜行　／　借春')
}
function springPlaces(obj) {
  const p=s.forge.spring
  if(s.map===22) return [
    obj('miller','磨坊・阿苓',489,620,580,638,6),
    ...[[221,407,382,527],[1457,431,1290,547],[1222,748,1094,761]].map((pt,i)=>
      obj('seed'+i,seedNames[i]+(p.seeds & (1<<i)?' ✓':''),...pt)),
    obj('redBridge',p.stage?'渡向沉月臺':countBits(p.seeds)>=2?'守歲影':'朱橋',836,356,835,450,p.origin && !p.stage && countBits(p.seeds)>=2?18:-1),
    obj('exit','返回寒鐵關',835,884,835,824),
  ]
  return [
    obj('koi',p.end?'枯水試煉':'歲鯉・流年',1087,603,926,641,22),
    obj('tree','百年桃樹',702,337,718,478),
    obj('letter',p.letter?'母親的信 ✓':'月下殘箋',1422,457,1288,565),
    obj('pond','育鯉池',253,524,398,592),
    obj('exit','返回桃溪埠',835,884,835,824),
  ]
}
function springInteraction(id) {
  const p=s.forge.spring
  if(id==='exit') return switchMap(s.map===23?22:20)
  if(!p.origin) return talk(6,'磨坊・阿苓',springStories[s.forge.end]+'「我娘離家那天，我許了個願。要是她回來時，院裡的桃花還開著就好了。」',
    ['takeBowl','接下養魚的粗瓷碗'],['springStudy','查看碗底節氣'],['close','再等等'])
  if(id==='miller' || id==='pond') return koiHouse()
  if(id.startsWith('seed')) {
    const i=Number(id.at(-1))
    if(p.seeds & (1<<i)) return talk(6,seedNames[i],springSeeds[i],['koiHouse','照顧歲鯉'],['close','收起'])
    return termPuzzle([0,2,1][i],i)
  }
  if(id==='redBridge') {
    if(p.stage) return switchMap(23)
    if(countBits(p.seeds)<2) return talk(6,'朱橋','橋上的影子不讓人過。先在水車、紙鳶鋪、石燈找回兩枚歲籽。',['track','去尋歲籽'])
  }
  if(id==='letter') {
    if(koiRank(p)<3) return talk(22,'月下殘箋','一封信卡在石縫裡。三階歲鯉才能把它銜出水面。',['koiHouse','照顧歲鯉'],['goBrook','回村尋歲籽'],['close','收起'])
    p.letter=true
    storeGame()
    refresh()
    return talk(22,'母親的信','信封上貼著一片雪白的鱗。裡頭是一張量過手掌的紙樣，邊上寫著「今年冬天，換我牽妳過橋」。',['track','去找流年'],['close','收起'])
  }
  if(id==='tree' || p.stage===2 && !p.end) {
    if(p.stage<2) return talk(6,'樹下那個人','樹皮底下是三十圈年輪，只有最外一圈還在生長。碗裡的小魚把頭抵在另一尾大魚的影子上。',['to.koi','靠近歲鯉'],['close','收起'])
    return springChoice()
  }
  const b=duel(s)
  show('springFight',b.enemyName,`<div class="pairScene ${b.lotus?'lotus':'brook'}">${avatar(petId(),'form'+b.form)}${avatar(b.lotus?22:18)}</div>
    <p>${b.drought?'桃樹落盡最後一片葉。沒有水的時候，魚又要往哪裡游？':b.lotus?'「我把孩子托付給你了。」大魚開口說。「我替她留住了那天，可她再也不能長大了。把三十年從我身上取回去吧。」':'橋上浮起一頭玄龜的倒影。「我是她等不到的冬天。答得出夏天後面是什麼，我就讓你過。」'}</p>
    ${stats(['敵方氣血',b.total],['開場盾',b.shield],['回合上限',b.drought?18:'不限'])}
    ${rules(['破招','每季六個節氣，按提示選同一位置的節氣。'],b.lotus && ['吞歲',(b.drought?'':'半血後')+'每四回合一次，用合擊或契技擋下。'],
      b.drought && ['枯水','每回合灼傷 6。'])}
    ${actions(['fight','應戰'],['koiHouse','育鯉'],['armory','行裝'],['springStudy','四時輪'])}`,'借春　／　'+(b.drought?'枯水試煉':places[s.map]))
}
function springChoice() {
  const p=s.forge.spring
  talk(6,'桃樹下的約定','「我怕她回來，認不出長大的我。」阿苓踮腳，把一根褪色的髮帶繫上桃枝。'+(p.end?'改選會更新本輪結局，手卷保留已收錄的故事。':''),
    ['springEnd.歸','讓河水流走'],['springEnd.留','留一日桃花'],p.letter?['springEnd.信','把信交給她']:['to.letter','先去找月下殘箋'],['close','再想想'])
}
function springFinale(key) {
  const [title,body]=springEnds[key]
  talk(6,title,body,...(s.forge.spring.end?[['frostGate','赴白松驛']]:[]),['springBook','借春手卷'],['koiHouse','看看小鯉'],['close','收起'])
}
function springWon(b) {
  if(!finishSpring(s,b)) throw new Error('借春戰鬥進度不符')
  const gain=deepen(s)
  storeGame()
  refresh()
  sound('bell')
  talk(b.lotus?22:18,b.drought?'枯水生蓮':b.lotus?'三十圈年輪':'倒影散去',
    (b.drought?'一尾小魚躍過乾涸的河床，沿途開滿了蓮花。':b.lotus?'阿苓的影子忽然長高了。桃樹下，一根紅髮帶無風自動。':'玄龜沉入水中。你踏上朱橋，橋的另一頭已是夜晚。')+
    '　'+b.round+' 回合，潮珠 ＋1。'+(gain?'搭檔默契 ＋1。':''),
    b.drought?['springBook','查看戰績']:b.lotus?['track','前往桃樹']:['goLotus','前往沉月臺'],['koiHouse','育鯉'],['close','收起'])
}
function koiHouse() {
  const p=s.forge.spring
  if(!p.origin) return springGate()
  const rank=koiRank(p)
  show('koiHouse','歲鯉・小滿月',`<div class="koiPool lotus rank${rank}">${avatar(22)}<b>${['初遇','一階','二階','三階'][rank]}</b></div>
    ${rules(['餵食',`由同行的${allyName()}餵，一季一次。每枚歲籽讓餵養者的單招破招永久增加 3 傷害，本輪不能改派。`],
      ['助陣',`劍爐、借春、雪驛與聽瓷的戰鬥中，單招破招兩次可選逐浪或潤澤。${rank?'':'餵一次即可啟用。'}`],
      ['逐浪',`下次出招 ＋${20+12*rank}。`],['潤澤',`盾 ＋${10+7*rank}，回血 ${6*rank}。`])}
    <div class="seedRow">${p.care.map((n,i)=>btn('feedKoi.'+i,'<b>'+springScales[i]+'</b><small>'+(n>=0?petNames[n]+' ✓':p.seeds & (1<<i)?'餵歲籽':seedNames[i])+'</small>','line',n>=0 || !(p.seeds & (1<<i))?'disabled':'')).join('')}</div>
    ${actions(['spirits','換夥伴'],['armory','春水套裝'],p.seeds!==7?['goBrook','回村尋籽']:['springBook','手卷'],['close','完成'])}`,'靈獸閣　／　共養')
}
function springBook() {
  const p=s.forge.spring
  show('springBook','借春手卷',`<div class="vista lotus"></div>
    <div class="stats"><div><b>${koiRank(p)} / 3</b>養成</div><div><b>${p.best[0]||'—'}</b>歲鯉最佳</div><div><b>${p.best[1]||'—'}</b>枯水最佳</div></div>
    <p>${p.origin?'來路・'+forgeEnds[p.origin][0]+'　／　'+seedNames.map((name,i)=>name+(p.seeds & (1<<i)?' ✓':' ◇')).join('　'):'桃花初開，等你帶一把舊劍來。'}</p>
    ${rules(['戰績','以回合數計。'],['殘箋','三階歲鯉可銜起月下殘箋。'],['結局後','到桃樹改選，或找流年再戰枯水。'])}
    <div class="clockBook">${Object.entries(springEnds).map(([key,[title]])=>btn('springRead.'+key,p.book.includes(key)?title:'未收錄','line',p.book.includes(key)?'':'disabled')).join('')}</div>
    ${p.end?btn('frostGate','雪驛　·　赴白松驛　›','frostLink wide'):''}
    ${actions(p.stage?['goLotus','前往沉月臺']:['springGate','桃溪埠'],...(p.origin?[['koiHouse','共養紀錄']]:[]),['springStudy','四時輪'],['close','收起'])}`,'會員中心　／　借春')
}
function springStudy(i=0) {
  const {label,answer}=seasonRiddle(i)
  const next=terms.findIndex((_,j)=>!(s.termStudy & (1<<j)))
  show('springStudy','四時輪',`<div class="yearDial">${terms.map((t,j)=>btn('springStudy.'+j,t,(j===i?'origin':j===answer?'target':'')+(s.termStudy & (1<<j)?' done':''),'style="--a:'+j*15+'deg"')).join('')}
    <div><b>${terms[i]}</b><small>${label}</small><b>${terms[answer]}</b></div></div>
    <small>${terms[i]} ${longitude(i)}°　→　${terms[answer]} ${longitude(answer)}°。點輪上的節氣看推移，金點為已答對。</small>
    ${rules(['下一季','順時針走六格。'],['上一季','逆走六格。'],['隔兩季','走十二格，正好在對面。'],['獎勵','全修完獲潮珠與借春開場靈力一格。'])}
    ${actions(['termPuzzle.'+i,'挑戰這一題'],...(next<0?[]:[['termPuzzle.'+next,'接續修習']]),['terms.'+i,'看節氣圖'],['studyPlan','修習清單'])}`,'傳承書院　／　'+countBits(s.termStudy)+' / 24')
}
let termTask
function termPuzzle(i,seed=-1) {
  termTask={i,seed}
  const [prompt,labels]=reviewQuestion('termReview',i)
  show('termPuzzle',seed<0?'四時推移':seedNames[seed]+'・歲籽',`<div class="yearPrompt brook">${prompt}</div>
    <div class="seedRow four">${labels.map((name,j)=>btn('termPick.'+j,'<b>'+seasons[j]+'</b><small>'+name+'</small>','line')).join('')}</div>
    <p id="termTip" role="status">春、夏、秋、冬循環。每季各有六個節氣。</p>
    ${actions(['springStudy.'+i,'看四時輪'],['close','收起'])}`,'照夜行　／　四時')
}
function termPick(j) {
  if(panel!=='termPuzzle') return
  const {i,seed}=termTask
  const [,labels,answer]=reviewQuestion('termReview',i)
  if(j!==answer) {
    s.termReview|=1<<i
    storeGame()
    $('#termTip').textContent=labels[j]+'在'+seasons[j]+'季。從'+seasons[Math.floor(i/6)]+'季開始，'+seasonRiddle(i).label+'。'
    return
  }
  const before=pearls(s)
  s.termStudy|=1<<i
  s.termReview&=~(1<<i)
  if(seed>=0) s.forge.spring.seeds|=1<<seed
  storeGame()
  if(play) refresh()
  sound('bell')
  const text=terms[i]+' → '+labels[j]+'。'+(pearls(s)>before?'修完四時輪，潮珠 ＋1。':'')
  if(seed>=0) return talk(6,springScales[seed]+'回來了',text+springSeeds[seed]+'　獲得'+forgeGear[seed][springSet[seed]][0]+'與歲籽。',
    ['koiHouse','餵養小鯉'],['armory.'+seed,'試裝'],['close','繼續尋訪'])
  const next=terms.findIndex((_,j)=>!(s.termStudy & (1<<j)))
  show('termResult','四時相續','<p>'+text+'</p>'+actions(...(next<0?[]:[['termPuzzle.'+next,'下一題']]),['springStudy.'+i,'回四時輪'],['close','完成']))
}

const forgeActors=[10,11,21]
const forgeMemory=[
  '斷口沒有血，只有冰。劍身刻著兩個姓，一個是鑄劍師的，另一個是沈硯的。',
  '你掀開護心鏡，裡頭畫著一幅橋圖。兩段橋頭相隔九尺，正好是一把劍的長度。',
  '渡錢背面有一行小字。「師弟，等河封了，最後一班船就交給你。」',
]
const forgeEmblem=i=>`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${[
  'M12 32 31 8 42 5 39 16 16 35 M9 25 24 40 M15 32 6 41 8 43 17 34 M20 27 36 11',
  'M15 6 5 12 3 23 11 21 10 40 24 44 38 40 37 21 45 23 43 12 33 6 24 15Z M11 21 24 28 37 21 M11 30 24 36 37 30 M24 15V43',
  'M24 3 42 21 24 39 6 21Z M24 12 33 21 24 30 15 21Z M24 39V46 M18 34 17 43 M30 34 31 43'
][i]}"/></svg>`
function forgeGate() {
  show('forgeGate','寒鐵關',`<div class="vista pass"></div>
    <p>一截劍尖釘在渡鯨的舊船上。沈硯追到雪線，守關的老人卻說：「你爹當年要我鑄的，是一座橋。」</p>
    <small>尋回三件遺物，挑選兵器與流派，讓三階夥伴進化。劍爐每層都會恢復氣血。通關後可挑戰限回合的逆火試煉。</small>
    ${s.lamps.end?actions(['enterPass','前往寒鐵關'],['forgeRecord','劍爐戰錄']):official?actions(['guide','續行試玩']):`<p>正篇在《歸燈夜》結局後開放。可選一種來路獨立試玩，回首頁或重整即結束。</p>${actions(['forgeDemo.岸','岸上留燈'],['forgeDemo.海','陪他出海'],['forgeDemo.同','三燈同渡'])}`}
    ${actions(['forgeStudy','五行逆推'],['lampGate','前往歸燈夜'],['close','收起'])}`,'天機　／　劍爐篇')
}
function forgePlaces(obj) {
  const f=s.forge
  if(s.map===20) return [
    obj('smith','鑄劍師・陸九',433,625,531,630,5),
    obj('kilnGate','地火門',835,323,835,450),
    ...[[179,438,348,549],[1480,471,1265,571],[1166,762,1075,723]].map((p,i)=>
      obj('relic'+i,forgeClues[i]+(f.clues & (1<<i)?' ✓':''),...p)),
    obj('exit','回歸燈渡',835,885,835,824),
  ]
  return [
    obj('keeper',floorNames[Math.min(f.floor,2)],1004,615,865,626,forgeActors[Math.min(f.floor,2)]),
    obj('anvil','爐心',835,364,835,481),
    obj('rack','整備台',249,550,392,606),
    obj('monument','戰錄碑',1408,520,1233,624),
    obj('exit','回寒鐵關',835,878,835,825),
  ]
}
function forgeInteraction(id) {
  const f=s.forge
  if(id==='exit') return switchMap(s.map-1)
  if(!f.met) return talk(5,'陸九・雪上來客',({
    岸:'「岸上那口鈴一響，爐火又燒起來了。」',海:'「昨夜有船從海上來，送來你爹的劍尖。」',同:'「我在渡燈上看到了師兄的名字。三十年了。」',
  })[s.lamps.end]+'老人攤開兩隻空手。「那年封河，我答應過他讓人走過去。結果連他都沒能留下。你替我去問問爐底那頭獬，劍究竟錯在哪裡？」',
    ['takeSteel','接下三件行裝'],['forgeStudy','先學逆推'],['close','再想想'])
  if(id==='smith' || id==='rack') return armory()
  if(id.startsWith('relic')) {
    const i=Number(id.at(-1))
    if(f.clues & (1<<i)) return talk(0,forgeClues[i],forgeMemory[i],['armory','查看裝備'],['close','收起'])
    return forgeTest([4,7,3][i],i)
  }
  if(id==='kilnGate') return talk(5,'地火門・冰下有聲','「三層三問，爐火熄滅前得回答。先看終點，再把生剋順序倒著推回去。」尋回遺物 '+countBits(f.clues)+'&nbsp;/&nbsp;3，隨時可回山門拾遺。',
    ['enterKiln','下到逆火劍爐'],['armory','配裝與進化'],['forgeStudy','五行逆推'],['close','再找找'])
  if(id==='monument') return forgeRecord()
  if(f.floor===3) return f.end?forgeRecord():forgeChoice()
  const b=duel(s)
  show('keeper',floorNames[f.floor],`<div class="pairScene kiln">${avatar(petId(),'form'+b.form)}${avatar(forgeActors[f.floor])}</div>
    <p>${['銅傀守著一船未鑄成的釘。「只有一味火，猜出起點。」','炎麟咬住半截鏈條。「橋斷在正中間。再加一道火，又該怎麼走？」','吞鋒伏在那把劍上。「他要你們把劍架在兩岸。你們卻拿它分了兩岸。」'][f.floor]}</p>
    ${stats(['敵方氣血',b.total],['開場盾',b.shield],['回合上限',b.limit])}
    ${rules(['破招',b.hard?'從第一層開始雙步逆推。':'第二層半血後、第三層全程雙步逆推。'],['劍雨','每四回合一次，用合擊或契技擋下。'],
      b.hard && ['逆火','每回合灼傷 6。'])}
    ${actions(['fight','迎戰'],['armory','整備'],['forgeStudy','五行逆推'],['close','離開'])}`,(f.hard?'逆火':'試劍')+'　／　第 '+(f.floor+1)+' 層')
}
function forgeChoice() {
  talk(21,'爐心・九尺','你把劍放平，劍刃上的缺口正好卡住兩枚橋釘。吞鋒鬆開嘴。「如果這是你一生能鑄的最後一件東西呢？」'+(s.forge.end?'　新選擇會改變本輪結局，舊結局仍可在戰錄回看。':''),
    ['forgeEnd.斷','熔成農具'],['forgeEnd.守','封劍守關'],s.forge.clues===7?['forgeEnd.渡','把劍架成橋']:['enterPass','回山門尋齊三件遺物'],['close','再想想'])
}
function forgeFinale(key) {
  const [title,text]=forgeEnds[key]
  talk(21,title,text,['springGate','沿水路赴桃溪'],['forgeRecord','劍爐戰錄'],['armory','查看裝備'],['close','收起'])
}
function floorVictory(b) {
  if(!finishFloor(s,b)) throw new Error('劍爐進度與戰鬥不符')
  const f=s.forge
  const gain=deepen(s)
  storeGame()
  refresh()
  sound('bell')
  const prize=f.hard?(f.floor===3?'逆火珠已解鎖。':''):('可裝備'+forgeGear[b.level][3][0]+'。')
  talk(forgeActors[b.level],'第 '+f.floor+' 層・火未熄',[
    '一枚銅釘滾到你腳邊。釘帽刻著「左岸」。','鏈子斷開，裡頭嵌著第二枚銅釘，寫著「右岸」。','吞鋒吐出兩岸之間最後一截鐵。爐下露出一道河床。',
  ][b.level]+'　'+b.round+' 回合，潮珠 ＋1。'+prize+(gain?'搭檔默契 ＋1。':''),
    ['track',f.floor<3?'下一層':f.end?'查看戰錄':'前往爐心'],['armory','調整裝備'],['close','休息'])
}
function forgeRecord() {
  const f=s.forge
  show('forgeRecord','劍爐戰錄',`<div class="vista kiln"></div>
    <div class="stats"><div><b>${f.floor} / 3</b>${f.hard?'逆火':'試劍'}・${f.turns} 回</div><div><b>${f.best[0]||'—'}</b>試劍最佳</div><div><b>${f.best[1]||'—'}</b>逆火最佳</div></div>
    ${rules(['每層','獨立補滿，敗退保留已過層數。'],['戰績','總回合越低越好。'],['逆火',f.master?'已取得逆火珠。':'完成試劍結局解鎖，三層全勝可得逆火珠。'])}
    <div class="clockBook">${Object.entries(forgeEnds).map(([key,[title]])=>btn('readForge.'+key,f.book.includes(key)?title:'未收錄','line',f.book.includes(key)?'':'disabled')).join('')}</div>
    ${f.end?btn('springGate','新篇　·　借春　›','springLink wide'):''}
    ${f.end?actions(['runKiln.1','逆火挑戰'],['runKiln.0','重打試劍']):''}
    ${f.end && f.floor===3 && !f.hard?btn('recast','重回爐心，改鑄長劍　›','line wide'):''}
    ${actions(f.met?['enterKiln','續行劍爐']:['forgeGate','前往寒鐵關'],...(f.met?[['buildBook','配裝簿'],['armory','行裝']]:[]),['close','收起'])}`,'會員中心　／　試煉')
}
function compareGear(slot) {
  const f=s.forge
  if(!f.met || !forgeGear[slot])return
  const rows=forgeGear[slot].map(([item,description],n)=>{
    if(!gearOpen(f,slot,n))return ''
    const gear=[...f.gear]
    gear[slot]=n
    const b=duel({...s,map:21,forge:{...f,gear}})
    const single=turn(b,stance(b)[2],s.bond)
    const joint=turn({...b,chi:2},8,s.bond)
    return btn('equip.'+slot+'.'+n,'<b>'+item+'</b><span>'+b.shield+'</span><span>'+single.damage+'</span><span>'+joint.damage+'</span><small>'+(description||'卸下此欄')+'</small>',
      'gearTest','aria-pressed="'+(n===f.gear[slot])+'"')
  }).join('')
  show('compareGear',forgeSlotNames[slot]+'試裝',`<p>以逆火劍爐的開場試算，保留其餘裝備與夥伴。破招、滿靈合擊各算一次，未計破勢或其他地圖的特殊效果。</p>
    <div class="gearTest"><b>點選穿戴</b><span>開場盾</span><span>破招</span><span>合擊</span></div>
    ${rows}${actions(['armory.'+slot,'回行裝'],['close','收起'])}`,'行裝　／　'+allyName()+'・'+forgeStyles[f.style][0])
}
function armory(slot=0) {
  const f=s.forge
  if(!f.met) return forgeGate()
  const i=pets.indexOf(s.companion)
  const pane=slot===3?forgeStyles.map(([title,body],j)=>btn('style.'+j,`<b>${title}</b><small>${body}</small>`,'steelItem','aria-pressed="'+(j===f.style)+'"')).join(''):
    forgeGear[slot].map(([title,body],j)=>{
      const open=gearOpen(f,slot,j)
      const need=j===glazeGear[slot]?'修好'+vessels[slot]:j===frostGear[slot]?'白松驛・'+rescueSites[slot]:j===springSet[slot]?'桃溪埠・'+seedNames[slot]:j===2?'尋回'+forgeClues[slot]:j===3?'試劍過第 '+(slot+1)+' 層':'攻克逆火三層'
      return btn('equip.'+slot+'.'+j,`<b>${title}</b><small>${body||'卸下此欄'}${open?'':'　·　'+need}</small>`,'steelItem',
        'aria-pressed="'+(j===f.gear[slot])+'"'+(open?'':' disabled'))
    }).join('')
  show('armory','行裝與流派',`<div class="steelHero">${avatar(0)}<div><b>${forgeStyles[f.style][0]}　·　${allyName()} ${forms[f.forms[i]]}</b>
    <small>${forgeStyles[f.style][1]}</small></div></div>
    <div class="steelSlots">${[...forgeSlotNames,'流派'].map((label,j)=>btn('armory.'+j,(j<3?forgeEmblem(j):bars(7))+
      '<small>'+label+'</small><b>'+(j<3?forgeGear[j][f.gear[j]][0]:forgeStyles[f.style][0])+'</b>','','aria-pressed="'+(slot===j)+'"')).join('')}</div>
    ${f.spring.origin?'<small>春水套裝　'+setPieces(f.gear)+' / 3　·　兩件出招 ＋7、開場盾 ＋15。三件破勢另加 16 再翻倍。</small>':''}
    ${slot<3?btn('compareGear.'+slot,'試算'+forgeSlotNames[slot]+'　·　護盾與傷害比較　›','line wide'):''}
    <div class="steelItems">${pane}</div>
    ${actions(['buildBook','配裝簿'],['ascendPet.'+i,'靈獸進化'],['close','完成'])}`,'天機　／　切換即生效')
}
function buildBook() {
  const f=s.forge
  if(!f.met) return forgeGate()
  const describe=([style,...gear])=>forgeStyles[style][0]+'　·　'+gear.map((n,i)=>forgeGear[i][n][0]).join(' / ')
  show('buildBook','我的配裝簿',`<small>目前　${describe([f.style,...f.gear])}。儲存流派與三件裝備，不更換同行靈獸。${official?'試玩離開後清除。':''}</small>
    ${f.sets.map((set,i)=>`<div class="steelSet"><b>其${['一','二','三'][i]}　${set?describe(set):'尚未紀錄'}</b>
      ${actions(...(set?[['loadBuild.'+i,'套用']]:[]),['saveBuild.'+i,set?'覆寫':'儲存目前配裝'])}</div>`).join('')}
    ${actions(['armory','裝備'],['forgeRecord','戰錄'],['close','收起'])}`,'會員中心　／　行裝')
}
function ascendPet(i) {
  const f=s.forge
  const unlocked=f.met && f.clues && s.ranks[i]===3
  show('ascendPet',petNames[i]+'・'+forms[f.forms[i]],`<div class="steelPet pass">${avatar(sprites[i],'form'+f.forms[i])}</div>
    <small>${unlocked?'兩相皆可切換，保留覺醒與階級。':('拜訪陸九、解開一件遺物，再把夥伴培育到三階。目前 '+s.ranks[i]+' 階。')}</small>
    <div class="steelItems">${forms.map((name,n)=>btn('shape.'+i+'.'+n,'<b>'+name+'</b><small>'+['收起靈相','單招破招 ＋6，契技 ＋22','減傷 8，開場盾 ＋25，接戰護盾至少 25'][n]+'</small>','steelItem','aria-pressed="'+(f.forms[i]===n)+'"'+(unlocked?'':' disabled'))).join('')}</div>
    ${actions(['spirits','靈獸閣'],f.met?['armory','行裝']:['forgeGate','寒鐵關'],['close','完成'])}`,'靈獸進化　／　雙相')
}
function forgeStudy() {
  show('forgeStudy','五行逆推',`<div class="steelCycle">${elements.map((n,i)=>'<span>'+n+'<small>生'+elements[relation(i)]+'<br>剋'+elements[relation(i+5)]+'</small></span>').join('')}</div>
    ${rules(['讀法','從結果倒著走。'],['生剋→金','先找出火剋金，再找出木生火。起點是木。'],['剋剋→金','從金退兩格到火，再退兩格到水。'],
      ['題目','前五題問誰生，後五題問誰剋。'],['獎勵','全對獲一枚潮珠，劍爐開場多一格靈力（上限兩格）。'])}
    <div class="forgeGrid">${[2,4,1,0,3,8,6,9,7,5].map((n,i)=>btn('forgeTest.'+n,(i+1)+(s.forge.study & (1<<n)?' ✓':''),'line')).join('')}</div>
    ${actions(['phases','五行圖'],['studyPlan','修習清單'],['close','完成'])}`,'傳承書院　／　'+countBits(s.forge.study)+' / 10')
}
let steelQuiz
function forgeTest(question,clue=-1) {
  steelQuiz={question,clue}
  const [goal,verb]=forgeQuestion(question)
  show('forgeTest',clue<0?'逆推一行':forgeClues[clue]+'上的刻痕',`<div class="steelRiddle">？　${verb}　${goal}</div>
    <div class="forgeGrid">${elements.map((n,i)=>btn('steelAnswer.'+i,n,'line')).join('')}</div>
    <p id="steelTip" role="status">依木、火、土、金、水循環，生退一格，剋退兩格。</p>
    ${actions(['close','收起'])}`,'天機　／　五行')
}
function steelAnswer(n) {
  if(panel!=='forgeTest') return
  const {question,clue}=steelQuiz
  const [goal,verb,answer]=forgeQuestion(question)
  if(n!==answer) {
    s.phaseReview|=1<<question
    storeGame()
    $('#steelTip').textContent=elements[n]+verb+elements[relation(n+(question>=5?5:0))]+'。我們要找的是能'+verb+goal+'的一行。'
    return
  }
  const f=s.forge, before=pearls(s)
  f.study|=1<<question
  s.phaseReview&=~(1<<question)
  if(clue>=0) f.clues|=1<<clue
  storeGame()
  if(play) refresh()
  sound('bell')
  const result=elements[n]+verb+goal+'。'+(pearls(s)>before?'<br>十題全對，潮珠 ＋1。':'')
  if(clue<0) return show('steelDone','解開了',bars(7)+'<p>'+result+'</p>'+actions(['forgeStudy','繼續修習'],['close','收起']))
  talk(5,forgeClues[clue]+'・出土',result+forgeMemory[clue]+'　解鎖'+forgeGear[clue][2][0]+'，三階靈獸可進化。',
    ['armory.'+clue,'試裝'],['ascendPet.'+pets.indexOf(s.companion),'進化'],['close','繼續尋訪'])
}

const lampSites=[
  {who:5,name:'晏師父',clue:'泉下的銅片',ask:'你在湧泉裡摸到一片銅。背面是沈硯幼時的字。「我爹今天渡人，不收船錢。」',reply:'「最後一趟沒人上船。你爹還是把船撐了出去。」師父把銅片對準月光。缺口剛好是一隻鯨。',give:['把銅片補回渡鐘','留給等船的人'],after:['鐘響了半聲，另半聲從水底傳回。','師父用銅片敲敲石階。水底有誰也敲了兩下。']},
  {who:6,name:'阿織',clue:'日晷下的魚骨',ask:'晷影裡夾著一盞沒糊紙的魚燈。竹骨的尾巴繫著一段船纜，年年補，已經比船還長。',reply:'「小滿在錦裡學會了編繩。她說，鯨背上的人每晚都要摸著這條繩子找家。」阿織遞來漿糊。',give:['糊成一盞引路燈','編成一道扶手'],after:['魚燈逆著水游去，鯨影跟在後面。','你試著拉了三下。繩子另一頭輕輕拉了一下。']},
  {who:6,name:'青禾',clue:'壓在船底的信',ask:'船底有封沒有收信人的回信。拆開只見一枚指印，旁邊寫著「這回我想坐在船頭」。',reply:'「我找過每個乘客，都說不認得。」青禾把指印拓在船槳上，正合那個磨深了的凹痕。「原來是船夫。」',give:['吹響開船的哨子','在船頭留個座位'],after:['海面上，千百條空船一同調頭。','青禾把她的披風鋪在座上。「他總該歇一歇。」']},
]
const lampIntro={
  剪:'小滿回家那天，剪斷的紅線垂進井裡。那晚，井底有人問沈硯要不要過河。',
  留:'又到霜降。小滿從錦裡扔來一顆栗子。剝開來，裡面竟有一張回鄉的船票。',
  織:'小滿推開那扇織成的門。門後有條河，河上泊著沈硯小時候坐過的船。',
}
function lampGate() {
  const l=s.lamps
  show('lampGate','歸燈夜',`<div class="vista quay"></div>
    <p>${lampIntro[s.silkEnd] || '小滿送來一張船票。船上只有一位乘客，卻有三個故人記得替他留燈。'}</p>
    <p>渡鯨已繞城三百夜。今夜，牠銜著一枚啞鈴，等人叫出船夫的名字。</p>
    ${s.silkEnd?btn('quay','前往歸燈渡　·　已點 '+lampCount(l)+' / 3','primary wide'):official?btn('guide','接續旅程','primary wide'):
      '<small>選擇卷十的結局試玩。回首頁或重新整理即離開，不改寫正篇。</small>'+actions(['lampDemo.剪','剪斷紅線'],['lampDemo.留','留一寸白'],['lampDemo.織','織一扇門'])}
    ${actions(['lampLesson','引燈課'],['lampLog','我的燈簿'],['scrollGallery','十卷山河'])}`,'天機　／　卷十後日談')
}
function lampLog() {
  const l=s.lamps
  const i=pets.indexOf(s.companion)
  show('lampLog','我的歸燈簿',`<div class="vista quay"></div>
    ${rules(['乘船','點下方地點。尋兩盞燈可挑戰渡鯨，集齊三燈另有去路。'],['亮燈','每盞讓破招多 4 傷害。'],['暖燈','每盞讓開場多 10 護盾。'],
      ['守燈',`${allyName()} ${countBits(l.marks[i])} / 3。每盞提供 12 護盾，另補一格靈力，每隻每戰一次。換獸可在同一地再修習。`])}
    <div class="lampList">${lampSites.map((site,j)=>{
      const v=l.choices[j], lit=l.marks[i] & (1<<j)
      return btn('visitLamp.'+j,`<b>${places[lampMaps[j]]}・${site.name}　${lit?'◆':'◇'}</b>
        <small>${v?['','亮燈','暖燈'][v]+'　'+site.give[v-1]:l.found & (1<<j)?'已尋回信物':'尋找'+site.clue}</small>`,terrainsCSS[lampMaps[j]])
    }).join('')}</div>
    <small>靈鯨最佳　${l.best?l.best+' 回合':'尚未挑戰'}　·　結局　${l.book.length} / 3</small>
    <div class="clockBook">${Object.entries(lampEnds).map(([key,[title]])=>btn('readLamp.'+key,l.book.includes(key)?title:'未解鎖','line',l.book.includes(key)?'':'disabled')).join('')}</div>
    ${actions(s.silkEnd?['quay','回歸燈渡']:['lampGate','外傳入口'],['spirits','換夥伴'],['lampLesson','引燈課'])}`,'行旅紀錄　／　歸燈夜')
}
function lampPlaces(obj) {
  const l=s.lamps
  if(!l.trip) return [
    obj('boat','夜航・三地',748,413,753,506),
    obj('whale',l.end?'渡鯨・再戰':'渡鯨・無舟',1170,527,1090,591,20),
    obj('teacher','晏師父',376,637,501,635,5),
    obj('keepsake','舊船槳',1375,739,1250,725),
    obj('exit','回雲錦臺',835,878,835,820),
  ]
  const i=l.trip-1, site=lampSites[i]
  return [
    obj('lampClue',site.clue+(l.found & (1<<i)?' ✓':''),...[[192,590,320,660],[840,495,760,554],[1376,451,1280,550]][i]),
    obj('lampKeeper',site.name,...[[395,417,505,437],[1306,628,1180,604],[548,667,644,674]][i],site.who),
    obj('exit','回歸燈渡',...[[1268,701,1219,699],[840,886,840,826],[835,873,835,814]][i]),
  ]
}
function lampInteraction(id) {
  const l=s.lamps
  if(id==='exit') return switchMap(l.trip?19:18)
  if(id==='boat') return lampLog()
  if(id==='teacher') return talk(5,'晏師父・過河人',lampIntro[s.silkEnd]+'「鯨背上馱的，是渡船人沒來得及回家的夜晚。」',
    ['lampLog','乘船尋燈'],['lampLesson','請教引燈'],['close','四處看看'])
  if(id==='keepsake') return talk(0,'掌心的凹痕',l.choices[2]?'沈硯把手搭上船槳。原來父親的手和自己一般大。':'一把槳，握柄上有一道很深的凹痕。或許望潮港的青禾認得。',
    ...(l.end?[['forgeGate','沿劍尖上山']]:[]),['lampLog','查看燈簿'],['close','放回船頭'])
  if(id==='whale') {
    if(lampCount(l)<2) return talk(20,'啞鈴','鈴裡少了兩道回聲。去渡口的船上看看，還有誰沒回來。',['lampLog','乘船尋燈'])
    if(l.won && !l.end) return lastCrossing()
    return talk(20,'渡鯨・無舟','鯨尾的鈴響了。先看來襲方位的卦，再翻轉金爻，選出新卦所在的方位。半血後同時翻多爻，每五回合以合擊或契技攔下吞燈。',
      ['fight','登上鯨背'],['lampLesson','練習引燈'],['lampLog','再訪故人'],['close','整備'])
  }
  const i=l.trip-1, site=lampSites[i]
  if(id==='lampClue') {
    l.found|=1<<i
    storeGame()
    refresh()
    return talk(petId(),site.clue,allyName()+'停下了腳步。'+site.ask,['to.lampKeeper','去問'+site.name],['close','先收好'])
  }
  if(!(l.found & (1<<i))) return talk(site.who,site.name+'・一盞空燈','「你來得正好。替我找找'+site.clue+'。」',['track','跟著靈獸找'])
  if(l.marks[pets.indexOf(s.companion)] & (1<<i)) return talk(site.who,site.name,site.after[l.choices[i]-1],['quay','回歸燈渡'],['spirits','換靈獸'])
  talk(site.who,site.name+'・'+lampNames[i],site.reply,['lightPath','與'+allyName()+'一起引燈'],['close','再想想'])
}
let activeLamp
function lightWheel(target,story) {
  const {origin,change}=lampPuzzle(target,target>=4)
  activeLamp={target,story}
  show('lightWheel',story?lampNames[s.lamps.trip-1]+'・引燈':'八方引燈',`
    <div class="litDial">${bearings.map((name,i)=>btn('pointLamp.'+i,
      bars(compassGua[i])+name+'・'+gua[compassGua[i]][0],
      i===origin?'origin':'','style="--x:'+50*Math.sin(i*Math.PI/4)+'%;--y:'+(-50*Math.cos(i*Math.PI/4))+'%"')).join('')}
      <strong>${bars(compassGua[origin],change)}${bearingLabel(origin)}<br>變${lineName(change)}</strong></div>
    <p id="lightTip" role="status">從下向上讀，將金色的爻翻面，再選新卦所在的方位。</p>
    ${actions(['lightHint','看提示'],['close','收起'])}`,'傳承書院　／　後天八卦與變爻')
}
function lightAnswer(i) {
  if(panel!=='lightWheel') return
  const {target,story}=activeLamp, l=s.lamps
  if(i!==target) {
    $('#lightTip').textContent=bearingLabel(i)+'的卦形不同。再看'+lineName(compassGua[target]^compassGua[i])+'，實線與斷線要互換。'
    return
  }
  const reward=l.course!==255
  l.course|=1<<i
  storeGame()
  sound('bell')
  const result=bearingLabel(i)+'，'+gua[compassGua[i]].join('為')+'。'+(reward && l.course===255?'八方全亮，潮珠 ＋1！':'')
  if(!story) return show('lit','燈火已達'+bearings[i],'<p>'+result+'</p>'+actions(['lampLesson','回引燈課'],['close','收起']))
  const j=l.trip-1, site=lampSites[j]
  if(l.choices[j]) return saveLamp(l.choices[j])
  show('chooseLamp',site.name+'等你回話','<p>'+result+'　這盞燈該怎麼用？本輪選定後，故人會記住你的決定。</p>'+
    actions(['tend.1',site.give[0]+'・破招 ＋4'],['tend.2',site.give[1]+'・開場盾 ＋10']))
}
function saveLamp(n) {
  if(!tendLamp(s,n)) return
  storeGame()
  refresh()
  const j=s.lamps.trip-1, site=lampSites[j]
  talk(site.who,site.name+'・燈亮了',site.after[n-1]+'　'+allyName()+'記住了這盞燈。守燈護盾 ＋12。',
    ['quay','回歸燈渡'],['lampLog','下一站'],['spirits','換靈獸'])
}
function lastCrossing() {
  const voices=[
    ['','銅片補全了最後一聲鐘。','石階上的敲擊聲穿過河面。'],
    ['','一盞魚燈游到了船頭。','阿織的繩子穩穩牽住船。'],
    ['','哨聲過後，空船終於靠岸。','有人拂過青禾留下的披風。'],
  ]
  const echo=s.lamps.choices.map((choice,i)=>voices[i][choice]).join('')
  talk(20,'最後的乘客',echo+'鈴裡傳來父親的聲音。「我載人過了一輩子河。這一回，能不能換你搖槳？」　'+s.lamps.best+' 回合最佳。',
    ['sealLamp.岸','在岸上留一盞燈'],['sealLamp.海','陪他出海'],lampCount(s.lamps)===3?['sealLamp.同','三燈同渡']:['lampLog','再找一盞燈'],['close','晚點決定'])
}
function lampEpilogue(key) {
  const [title,body]=lampEnds[key]
  talk(20,title,body,['forgeGate','沿劍尖上山'],['lampLog','歸燈簿'],['close','收起'])
}

const silkScenes=[
  '水輪轉過一圈，洗去錦上的泥。畫裡兩個女孩挨著睡。阿織用指腹去摸，右邊那塊布還是溫的。',
  '染缸裡浮出一雙紅手印，一大一小。阿織把手貼上去。小的那一隻，從缸底拍了她一下。',
  '曬架上掛著三百幅同樣的燈節。每隔一幅，小女孩的辮子就長一點。百工城停下的那些日子，她一直在長大。',
  '你把繡框翻過來。背面密密縫著一句話。「姊，別剪。我也在織一條路。」末尾打著兩個小結，像一雙新鞋。',
]
let shuttle
function loomBoard(i,story) {
  shuttle={i,story,mask:0}
  const {name,goal,tools}=patterns[i]
  show('loomBoard',name+'・補錦',`<p>點梭子翻轉它標記的爻，再點一次可收回。把左邊的布樣織成右圖。</p>
    <div class="weaveBand"><div id="sample"></div><b>→</b><div>${bars(goal)}目標・${gua[goal][0]}</div></div>
    <div class="shuttles">${tools.map((mask,k)=>btn('thread.'+k,bars(mask)+lineName(mask),'line')).join('')}</div>
    <p id="loomState" role="status"></p>
    ${actions(['finishCloth','收梭驗紋'],['clothHint','看提示'],['close','離開'])}`,story?'丹楓里　／　經緯':'傳承書院　／　織樣練習')
  drawCloth()
}
function drawCloth() {
  const {i,mask}=shuttle
  const {start,tools,goal}=patterns[i]
  const value=tools.reduce((n,tool,k)=>mask & (1<<k)?n^tool:n,start)
  $('#sample').innerHTML=bars(value)+'現在・'+gua[value][0]
  for (const [k,el] of [...modal.querySelectorAll('.shuttles button')].entries())
    el.setAttribute('aria-pressed',String(!!(mask & (1<<k))))
  $('#loomState').textContent=value===goal?'織紋吻合，可以收梭了。':'初爻在底下，實線為陽，斷線為陰。'
  return value
}
function finishCloth() {
  if(panel!=='loomBoard') return
  const {i,story}=shuttle
  const {name,goal}=patterns[i]
  const diff=drawCloth()^goal
  if(diff) {
    $('#loomState').textContent='還有差異，請看「'+lineName(diff)+'」。'
    return
  }
  if(!story) return show('sampleDone',name+'・織成',bars(goal)+'<p>'+gua[goal][0]+'為'+gua[goal][1]+'。練習不消耗材料，也不推進故事。</p>'+
    actions(['practiceSilk.'+((i+1)%4),'下一幅'],['silkStudy','變爻課']),'傳承書院　／　練習')
  if(!s.silk || s.map!==(i===3?18:17) || s.patterns & (1<<i)) return
  s.patterns|=1<<i
  const reward=['','解鎖赤緯錦帶。','解鎖青經錦帶。','朱橋已通。','找到了雙面織法。'][countBits(s.patterns)]
  storeGame()
  refresh()
  sound('bell')
  talk(6,name+'・'+gua[goal][0]+'紋',silkScenes[i]+'　潮珠 ＋1。'+reward,
    ['track','繼續尋線'],['ribbonsHall','替靈獸繫錦帶'],['close','歇一會兒'])
}
function silkInteraction(id) {
  if(id==='exit') return switchMap(s.map-1)
  if(id==='ribbonShop') return ribbonsHall()
  if(id==='weaver' || !s.silk) return talk(6,'阿織・一隻小鞋',
    ({浮:'曬乾的信紙裡夾著一截紅線。',沉:'海底那扇窗亮起時，紅線纏住了你的手腕。',渡:'回信送來一隻小鞋，鞋帶一路拖到了山上。'})[s.moonEnd]+
    '「小滿只肯穿我做的鞋。」阿織蹲在朱橋邊。「那晚我求晷明把燈節留下。天亮以後，全城只有我記得有個妹妹。」',
    s.silk?['track','繼續尋線']:['takeShuttle','幫她重織那一夜'],['silkStudy','先學變爻'],['close','再想想'])
  if(id.startsWith('loom')) {
    const i=Number(id.at(-1))
    if(s.patterns & (1<<i)) return talk(6,patterns[i].name,silkScenes[i],['track','繼續尋線'],['practiceSilk.'+i,'再練一次'])
    return loomBoard(i,true)
  }
  if(id==='redBridge') {
    if((s.patterns & 7)!==7) return talk(6,'朱橋','橋板拆成了三股線，還差幾塊布樣。',['track','尋找織紋'])
    return talk(6,'線偶攔橋','橋頭的線偶抬起一隻手。它的手指，正被天上的梭子牽著。照提示改變亮起的爻，選出新卦。攢滿兩梭可合擊增傷，或點補衣護身。',
      ...(s.silk>=2?[['ascendLoom','踏上雲錦臺']]:[]),['fight','斬斷牽線'],['ribbonsHall','繫錦帶'],['close','稍後再來'])
  }
  if(id==='bobbin') return talk(6,'第三百零一夜','線軸背面留著一排刻痕。小滿每天量一次身高。最後一道刻在阿織肩膀上方。西邊的繡框還有字。',
    ['to.loom3','翻看反面繡'],['track','回去找緋梭'])
  if(id==='shuttle' || s.silk<3) return talk(19,'緋梭・不許剪',
    '緋梭一口咬住剪刀。「你們等了一個晚上。她在錦裡過了三百個晚上。先接住我這一梭，我才肯把她的明天交給你。」半血後同時變兩爻或三爻，每五回合以合擊或契技擋斷錦。',
    ['fight','接梭'],['to.bobbin','查看線軸'],['ribbonsHall','繫錦帶'],['close','再想想'])
  if(s.silkEnd) return silkFinale(s.silkEnd)
  talk(6,'織機前的剪刀','隔著一層薄紗，兩雙手在同一個地方打了結。「剪開，小滿就能回來。可她在那頭交的朋友、種的樹，都會散掉。」',
    ['silkEnd.剪','剪線接她回家'],['silkEnd.留','留下她的天地'],s.patterns===15?['silkEnd.織','一起織一扇門']:['to.loom3','找另一種織法'],['close','再想想'])
}
function silkFinale(id,replay=false) {
  const [title,body]=silkEndings[id]
  talk(19,'卷十・'+title,body+(replay?'':'　錦靈緋梭已結契。'),
    ...(replay?[['record','回紀行簿']]:[['lampGate','沿船票赴歸燈渡'],['spirits','邀緋梭同行'],['ribbonsHall','繫錦帶'],official?['home','結束試玩']:['record','紀行簿'],['close','自由探索']]))
}
function ribbonsHall() {
  const n=countBits(s.patterns)
  const rows=pets.map((id,i)=>!s.ranks[i]?'':`<div class="tieRow">${avatar(sprites[i])}<b>${petNames[i]}</b>
    ${['解下','赤緯','青經'].map((text,k)=>btn('tieWeft.'+i+'.'+k,text,'line','aria-pressed="'+(s.wefts[i]===k)+'"'+(k>n?' disabled':''))).join('')}</div>`).join('')
  show('ribbonsHall','靈獸織坊',`<div class="pairScene loom">${avatar(18)}${avatar(19)}</div>
    ${rules(['赤緯','修好一幅解鎖。單招破招加 8 傷害。'],['青經','修好兩幅解鎖。開場或接戰時護盾至少 18。'],
      ['繫法','每隻一階以上靈獸可繫一條，自由更換，所有地區都有效。'],['已繫',`${s.wefts.filter(Boolean).length} / 11`])}
    ${rows || '<p>先到靈獸閣培育一位夥伴。</p>'}
    ${actions(['spirits','靈獸閣'],s.moonEnd?['enterSilk','前往丹楓里']:official?['guide','接續旅程']:['previewSilk','體驗卷十'],['close','收起'])}`,'天機　／　同行與養成')
}
function silkStudy(n=0) {
  const next=gua.findIndex((_,i)=>!(s.silkStudy & (1<<i)))
  show('silkStudy','一爻之變',`<div class="weaveBand lessonGua"><div>${bars(n)}${gua[n][0]}為${gua[n][1]}</div><div>
    ${[2,1,0].map(bit=>btn('silkStudy.'+(n^(1<<bit)),lineName(1<<bit)+'　'+(n & (1<<bit)?'陽 → 陰':'陰 → 陽'),'line')).join('')}</div></div>
    ${rules(['讀法','從下往上，依次是初、中、上爻。'],['陰陽','實線是陽，斷線是陰。試著動一爻，看看哪條線改變了。'],['獎勵','答對八題得一枚潮珠，卷十開戰靈力加一。'])}
    <small>取象沿用書院《說卦傳》課程。織錦變爻是本作的圖形練習。</small>
    <div class="silkQuiz">${gua.map((_,i)=>btn('silkQuiz.'+i,'第'+(i+1)+'題'+(s.silkStudy & (1<<i)?' ✓':''),'line')).join('')}</div>
    ${actions(['silkQuiz.'+Math.max(0,next),next<0?'重新練習':'繼續答題'],['practiceSilk.0','補錦練習'],['reviewList','錯題簿'])}`,'傳承書院　／　變爻 '+countBits(s.silkStudy)+' / 8')
}
const moonClues=[
  ['鹽白的魚簍','朔過一格，漁人看見第一鉤光。',1,'魚簍裡的紙條寫道「漲水前別走西街」。青禾笑了。那是阿嬤賣魚的地方，她每回去都會摔一跤。'],
  ['逆走的潮盤','從望向前走兩格，左半輪掛在天邊。',6,'盤底刻著去年的日期。青禾拿信一比。每一年，海底都有人提前一天寄信，問岸上還有沒有人等。'],
  ['沒有人收的帆','從上弦再進兩格，月輪圓滿。',4,'帆布上縫著一千多個小袋。每隻袋子裡都有一把鑰匙。最後一把，一轉就打開了青禾家的鎖。'],
  ['沉鐘的背面','從眉月倒退兩格，等最後一彎光。',7,'鐘裡藏著另一枚郵戳。青禾試著在掌心蓋了一下，岸上也響了一聲。原來兩座城能互相回信。'],
]
function moonDisc(i) {
  // The lit edge stays on the right while waxing. Mirror it after full moon.
  const n=Math.min(i,8-i)
  const arc=n===2?'L20 2':'A12.73 18 0 0 '+Number(n===3)+' 20 2'
  return `<svg class="phaseDisc" aria-hidden="true" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="${n===4?'#ffe3a3':'#142939'}" stroke="#d7bc84"/>${n && n!==4?'<path fill="#ffe3a3" transform="'+(i>4?'translate(40) scale(-1 1)':'')+'" d="M20 2 A18 18 0 0 1 20 38 '+arc+'"/>':''}</svg>`
}
const phasesGrid=(action,current)=>'<div class="phasesGrid">'+moonNames.map((n,i)=>
  btn(action+'.'+i,moonDisc(i)+n+(s.moonStudy & (1<<i)?' ✓':''),i===current?'chosen':'line')).join('')+'</div>'
function moonStudy(i) {
  show('moonStudy','月有圓缺',`<div class="lunarChart">${moonDisc(i)}<div><small>第 ${i+1} 相　／　${moonNames[i]}</small>
    <h3>${['亮面背向地球','右側初見細弧','右半明亮','亮處過半，仍在增長','近側幾乎全亮','光從右緣退去','左半明亮','左側只餘一彎'][i]}</h3></div></div>
    ${phasesGrid('moonStudy',i)}
    <p>月球通常有一半受日照。它繞地球運行，我們看見的亮面比例隨之改變。從朔回到朔約 29.5 天。</p>
    <small>北半球示意，實際方向隨觀測角度改變。每格代表一種月相，並非一天。參考 NASA Science《Moon Phases》。</small>
    ${actions(['moonQuiz.'+((i+1)%8),'猜下一相'],['moonStudy.'+((i+1)%8),'往前一格'],['reviewList','錯題簿'])}`,'傳承書院　／　觀月 '+countBits(s.moonStudy)+' / 8')
}
function moonInteraction(id) {
  if (id==='exit') return switchMap(s.map-1)
  if (id==='post' || !s.moon) return talk(6,'青禾・明日的信',
    ({還:'雨停以後，魚市裡落下一封信。',藏:'我一撥短弦，潮盤就吐出這封信。',續:'新弦一響，無人的船便送來這封信。'})[s.rainEnd]+
    '「阿嬤的字！她叫我明天去潮下城收信。可是那座城，早就沉了啊。」信封背面有三枚褪色的月印。',
    s.moon?['track','繼續找路']:['openLetter','把信對著月光'],['moonStudy','觀月圖'],['close','等一等'])
  if (id.startsWith('dialMoon')) {
    const i=Number(id.at(-1))
    const [title,clue,,memory]=moonClues[i]
    if (s.beacons & (1<<i)) return talk(6,title,memory,['track','繼續尋路'],['close','再看看'])
    return show('dialMoon',title,'<p>'+clue+'</p><small>由左往右，上排接下排。殘月之後回到朔。</small>'+
      phasesGrid('lightMoon.'+i,-1)+'<p id="moonHint" role="status"></p>'+actions(['close','稍後再試']),'望潮港　／　月印')
  }
  if (id==='beacon') {
    if ((s.beacons & 7)!==7) return talk(6,'分海燈','還有月印看不清楚。',['track','去找月印'])
    return talk(6,'分海燈','海水退開，一頭巨獸的影子從腳下游過。循月相進退破招，集滿三層潮力後合擊，增傷 40 並取得 20 護盾。',
      ...(s.moon>=2?[['diveMoon','潛入潮下城']]:[]),['fight','迎戰潮影'],['moonStudy','觀月圖'],['close','留在岸上'])
  }
  if (id==='office') return talk(6,'無人郵局','「明天收信的人，今天還來得及回信。」青禾把信翻過來。紙背上，阿禾畫了一口鐘，旁邊歪歪斜斜寫著「敲兩下」。',
    ['to.dialMoon3','尋找沉鐘'],['track','繼續送信'])
  if (id==='tortoise' || s.moon<3) return talk(18,'澗墨・負城者','「我的背一抬，城裡的信就要見光。墨會褪，妳想好了嗎？」澗墨半血後倒推月相，每五回合用合擊或契技截斷黑潮。',
    ['fight','試著托住城池'],['to.office','先去郵局'],['close','再想想'])
  if (s.moonEnd) return moonFinale(s.moonEnd)
  talk(6,'明天見','「我寫過好多信，都沒寄。怕她記得我，也怕她不記得。」青禾捏著皺巴巴的紙。月門只開一夜。',
    ['moonEnd.浮','托城出海'],['moonEnd.沉','讓城留在水底'],s.beacons===15?['moonEnd.渡','重開郵路']:['to.dialMoon3','查看沉鐘'],['close','等等'])
}
function lightMoon(i,n) {
  if (panel!=='dialMoon'|| !s.moon || s.map!==(i===3?16:15) || s.beacons & (1<<i)) return
  const [title,,answer,memory]=moonClues[i]
  if (answer!==n) {
    s.moonReview|=1<<answer
    storeGame()
    $('#moonHint').textContent='再想一想。正確月相緊接在「'+moonNames[(answer+7)%8]+'」之後。'
    return
  }
  s.beacons|=1<<i
  storeGame()
  refresh()
  sound('bell')
  talk(6,title+'・'+moonNames[n],memory+'　潮珠 ＋1。',['track','繼續尋路'],['close','自由探索'])
}
function moonFinale(id,replay=false) {
  const [title,body]=moonEndings[id]
  talk(18,'卷九・'+title,body+(replay?'':'　玄龜澗墨已結契。'),
    ...(replay?[['record','回紀行簿']]:[['enterSilk','循紅線進山'],['spirits','邀澗墨同行'],['moonStudy','觀月圖'],official?['home','結束試玩']:['record','紀行簿'],['close','自由探索']]))
}
function rainInteraction(id) {
  if (id==='exit') return switchMap(s.map-1)
  if (id==='rainGuide' || !s.rain) return talk(16,'岑絮・雨打空山',
    ({名:'我一筆一筆刻完爹的名字，水車就動了。',燈:'爹留下的燈，昨夜自己飛進了琴亭。',路:'我們沿第九條路回家，走到竹筧下，爹就化成了一場雨。'})[s.sandEnd]+
    '「他說，我到家了。可每回我推開門，外頭只有雨。」三股水都往鐘裡流。或許讓鐘響一次，就能聽完那句話。',
    s.rain?['track','繼續尋聲']:['listen','替她引水'],['bonds','看看舊鈴'],['close','等一等'])
  if (id.startsWith('channel')) {
    const i=Number(id.at(-1))
    if (s.drops & (1<<i)) return talk(16,channels[i],rainEchoes[i],['practiceRain.'+i,'再次引水'],['track','繼續尋聲'])
    return waterBoard(i,true)
  }
  if (id==='rainBell') {
    if ((s.drops & 7)!==7) return talk(16,'還差一點','鐘舌懸在半空。還有水路沒通。',['track','去引水'])
    return talk(16,'雨傀・水做的衣裳','雨水撐起了一件舊蓑衣。它舉起兩隻空袖子，擋在鐘前。沿木火土金水循環，生走一步，剋走兩步，選落點破招。',
      ...(s.rain>=2?[['toStage','登上懸琴臺']]:[]),['fight',s.rain>=2?'再戰雨傀':'扣響雨鐘'],['close','稍後再來'])
  }
  if (id==='rainBird' || s.rain<3) return talk(17,'弦歌・守聲人',
    '「她若聽完那句話，就再也聽不見父親了。」白鶴展翼，五根弦一齊繃緊。依次走兩步，半血後第一步倒推。每六回合用合擊或契技擋斷弦。',
    ['fight','與弦歌交手'],['to.channel3','看西側殘弦'],['close','再想想'])
  if (s.rainEnd) return rainFinale(s.rainEnd)
  talk(16,'第五根弦','「我到家了。小絮，往後不用等我了。」雨裡的人終於說完了那句話。岑絮攥著琴弦，掌心被勒出一道紅痕。',
    ['rainEnd.還','鬆弦，讓雨停下'],['rainEnd.藏','留一聲在琴上'],
    s.drops===15?['rainEnd.續','換上白羽，接班']:['to.channel3','尋找殘弦'],['close','再想想'])
}
function rainFinale(id,replay=false) {
  const [title,body]=rainEndings[id]
  talk(17,'卷八・'+title,body+(replay?'':'　琴鶴弦歌已結契。'),
    ...(replay?[['record','回紀行簿']]:[['enterMoon','循信下山'],['spirits','邀弦歌同行'],['bonds','雙鈴記'],official?['home','結束試玩']:['record','紀行簿'],['close','自由探索']]))
}
let water
function waterBoard(i,story) {
  water={i,story,step:1,path:rainPath(i)}
  show('water',channels[i]+'・引水入弦',`<small>木 → 火 → 土 → 金 → 水 → 木。生往前一格，剋往前兩格，逆則往回。</small>
    <div id="waterway"></div><p id="ripple" role="status"></p>
    ${actions(['hintWater','看提示'],['resetWater','重來'],['close','離開'])}`,story?'聽雨坪　／　尋聲':'傳承書院　／　引水練習')
  drawWater()
}
function drawWater() {
  const {path,i,step}=water
  const col=(row,n)=>(n+row*2)%5
  const points=path.slice(0,step).map((n,j)=>(col(j,n)*20+10)+','+(10+j*20)).join(' ')
  $('#waterway').innerHTML=`<svg viewBox="0 0 100 ${20*path.length}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}"/></svg>`+
    path.map((n,j)=>'<div><small>'+(j?flowLabel(rainBoards[i][j]):'源')+'</small>'+
      elements.map((_,k)=>{
        const v=(k+10-j*2)%5
        return btn('water.'+v,elements[v],j<step && v===n?'wet':'',j===step?'':'disabled')
      }).join('')+'</div>').join('')
  $('#ripple').textContent='從「'+elements[path[step-1]]+'」出發，選下一行的「'+flowLabel(rainBoards[i][step])+'」。'
}
function waterStep(n) {
  const {i,story,path,step}=water
  if (path[step]!==n) {
    sound('bad')
    $('#ripple').textContent=elements[n]+'沒接上。'+waterHint()
    return
  }
  sound('bell')
  if (++water.step<path.length) return drawWater()
  if (!story) return show('waterDone','水路接通', '<p>'+path.map(n=>elements[n]).join(' → ')+'</p>'+
    actions(['practiceRain.'+((i+1)%4),'下一題'],['academy','回書院'],['close','離開']))
  if (!s.rain || s.map!==(i===3?14:13) || s.drops & (1<<i)) return
  s.drops |= 1<<i
  storeGame()
  refresh()
  talk(16,channels[i]+'・回音',rainEchoes[i]+'　潮珠 ＋1。',['track','循聲而去'],['close','留在這裡'])
}
function waterHint() {
  const move=rainBoards[water.i][water.step]
  return '從'+elements[water.path[water.step-1]]+(move<0?'往回':'往前')+'數'+Math.abs(move)+'格，是'+elements[water.path[water.step]]+'。'
}
function bonds() {
  show('bonds','雙鈴記',`<div class="pairScene rain">${avatar(4)}${avatar(15)}</div>
    <p>一枚鈴落在村裡，一枚跟著商隊走進了沙海。${s.sandEnd?'尋回後，卷八全隊獲得加護。':'完成卷七後可回舊地尋訪。'}</p>
    ${['小白　·　開戰護盾 20','星砂　·　攻擊 ＋6'].map((label,i)=>
      btn(s.ties & (1<<i)?'memory.'+i:'findBell.'+i,label+(s.ties & (1<<i)?'　✓ 回看':'　前往'),'line wide',s.sandEnd?'':'disabled')).join('')}
    ${actions(s.sandEnd?['enterRain','回聽雨坪']:['atlas.11','流沙驛導覽'],['spirits','靈獸閣'])}`,'靈獸閣　／　羈絆')
}
function oldBell(i) {
  if (s.ties & (1<<i)) return talk(i?15:4,i?'星砂・送燈':'小白・聽泉',
    i?({名:'青禾把八個人的名字寫在燈上。星砂走過，燈影排成一列，送他們回村。',燈:'青禾把鈴繫在燈下。星砂留在驛外，等最後一個趕路的人。',路:'青禾踩著星砂的腳印，把第九條路畫在鈴裡，往來的商旅都能借走它。'})[s.sandEnd]:
      '小白把鈴推給水裡的自己。水紋一開，鈴就落到了青禾掌心。她笑了：「這回，換我去送另一枚鈴。」',
    ['bonds','雙鈴記'],['enterRain','回聽雨坪'],['close','留下來'])
  const right=i?['名','燈','路'].indexOf(s.sandEnd):1
  talk(6,i?'青禾・一盞舊燈':'青禾・井裡的狐狸',i?
    ({山:'山上的鐘一響，',村:'村口的鐘一響，',鈴:'兩枚鈴同時作響，'})[s.ending]+
    '青禾追著商隊到了流沙驛。「星砂在等你。我帶來這枚空鈴，想讓牠記住你在日輪前做的決定。」':
    '「小白每天叼著鈴來，卻從不肯交給我。」青禾蹲在泉邊。小白只盯著水底另一隻一模一樣的狐狸。',
    ...(i?['刻下名字','提起長明燈','指向第九條路']:['搖響鈴鐺','把鈴放在倒影上']).map((text,j)=>[j===right?'tieBell.'+i:'listenAgain.'+i,text]),['close','稍後再來'])
}
const mirrorNames=['紅帳','茶樓','篷車','壁畫']
const reflections=[
  '你從帳底抽出半張驛簿。名冊有八行，每一行都只剩下「引路人」三個字。',
  '茶客指著地上。八個人的影子坐在一起喝茶，第九個卻踮著腳，要拿桌上的糖。',
  '車板刻著一把小尺。最矮的一道刻痕旁，歪歪扭扭地寫著「絮，七歲」。',
  '石壁上的九雙腳印繞過流沙，直通驛站。最後一雙很小。原來那天，是小岑絮帶大家走了出來。',
]
function sandInteraction(id) {
  if (id==='exit') return switchMap(s.map-1)
  if (id==='compassRose') return directions()
  if (id==='keeper') return talk(16,'岑絮・燈底下的人',
    '<span class="shadows" role="img" aria-label="第九道影子獨自向前">'+'<i></i>'.repeat(9)+'</span>第九道影子，比她先走了一步。'+
    ({返:'阿衡家門前，紙鳶落在一盞沙燈上。',遠:'遠行的紙鳶帶回一把黃沙，沙裡埋著一盞燈。',環:'沿著紙鳶的環線，你摸到一盞燈。'})[s.windEnd]+
    '「這是我爹的燈。十年前，他和七位引路人進了沙暴。昨夜八道影子回來了，還牽著個孩子。可我怎麼數，都數不到自己的影子。」',
    s.sand?['track','追尋燈影']:['seekGlass','替她點亮三面鏡'],['directions','看看八方盤'],['close','逛逛驛站'])
  if (!s.sand) return talk(16,'迷路的影子','提燈的女子正向你招手。',['track','去找她'])
  if (id.startsWith('glass')) {
    const i=Number(id.at(-1))
    if (s.mirrors & (1<<i)) return talk(16,mirrorNames[i]+'・舊影',reflections[i],['practiceGlass.'+i,'再試一次'],['close','收起'])
    return startGlass(i)
  }
  if (id==='sandGate') {
    if ((s.mirrors & 7)!==7) return talk(16,'風沙未歇','三道光要在城門交會，才能看清沙裡的東西。',['track','找下一面鏡'])
    return talk(16,'沙影・八方來襲','先看來襲方位，照八方盤選卦。派一隻一階以上靈獸當後援，搭檔每次勝利都能培養默契。',
      ...(s.sand>=2?[['toCave','進入千燈窟']]:[]),['fight','迎戰沙影'],['duos','選搭檔'],['close','返回驛站'])
  }
  if (id==='carving') return talk(16,'無名碑','「立此八燈，換一女平安。」我認得這筆字。小時候我寫壞一個字，爹就把紙翻過來，教我從另一面看。',['to.glass3','看對面壁畫'],['close','放下燈'])
  if (id==='lampDeer') return talk(15,'星砂・以名換命','「我將八人的姓名藏在燈裡，夜夜替人引路。還了名字，下一場沙暴，誰帶人回家？」每四回合順時針轉兩格，半血後其他方位改打對面。每五回合日蝕優先，用合擊或契技。',
    ['fight',s.sand===3?'再戰星砂':'奪回名字'],['duos','選搭檔'],['directions','溫習八方'],['close','再看看'])
  if (s.sand<3) return talk(15,'沒有倒影的日輪','燈鹿守住了鏡面。',['track','前往星砂身邊'])
  if (s.sandEnd) return sandFinale(s.sandEnd)
  talk(16,'岑絮・最後一筆','「十年前我只記得，爹鬆開我的手，要我朝著光走。現在，輪到我替他決定了嗎？」',
    ['sandEnd.名','為八人刻名'],['sandEnd.燈','留下長明燈'],s.mirrors===15?['sandEnd.路','畫下第九條路']:['to.glass3','去照亮壁畫'],['close','再想想'])
}
function sandFinale(id,replay=false) {
  const [title,body]=sandEndings[id]
  talk(15,'卷七・'+title,body+(replay?'':'　燈鹿星砂已結契。'),
    ...(replay?[['record','回紀行簿']]:[['enterRain','循雨聲上山'],['spirits','邀星砂同行'],['duos','翻開同行譜'],['close','自由探索']]))
}
let glassIndex=0, glassMask=0, glassTurns=0
function startGlass(i) {
  glassIndex=i
  glassMask=mirrorBoards[i].start
  glassTurns=0
  drawGlass()
}
function drawGlass(hint=false,focus=-1) {
  const i=glassIndex
  const board=mirrorBoards[i]
  const {points,solved}=lightPath(i,glassMask)
  const lit=hint?mirrorHint(i,glassMask):-1
  const posCell=([x,y])=>'left:'+((x+1.5)/7*100)+'%;top:'+((y+1.5)/7*100)+'%'
  const path=points.map(([x,y])=>[x+1.5,y+1.5].join(',')).join(' ')
  show('glass',mirrorNames[i]+'・引光入鏡',`
    <small>點鏡片旋轉，讓左側的光照進「燈」。每面斜鏡會把光折向直角。</small>
    <div class="glassBoard${solved?' solved':''}">
      <svg viewBox="0 0 7 7" aria-hidden="true"><polyline points="${path}"/></svg>
      <span style="${posCell(points[0])}">光</span><span style="${posCell(board.goal)}">燈</span>
      ${board.tiles.map((p,j)=>btn('rotateGlass.'+j,glassMask & (1<<j)?'╲':'╱',j===lit?'shine':'',
        'style="'+posCell(p)+'" aria-label="第'+(j+1)+'面鏡"')).join('')}
    </div>
    <div class="glassStatus" role="status">${solved?'燈已亮，鏡中有一段舊事。':hint?'請轉動發亮的鏡片。':'已轉動 '+glassTurns+' 次'}</div>
    ${actions(...(solved?[['lightGlass','映出舊影']]:[['hintGlass','提示一面鏡']]),['retryGlass','重排'],['close','離開'])}`, '流沙驛　／　鏡陣')
  if (focus>=0) $('[data-do="rotateGlass.'+focus+'"]').focus({preventScroll:true})
}
function finishGlass() {
  if (panel!=='glass' || !lightPath(glassIndex,glassMask).solved) return
  const reward=!(s.mirrors & (1<<glassIndex))
  if (reward) {
    s.mirrors |= 1<<glassIndex
    storeGame()
    refresh()
    sound('bell')
  }
  talk(16,mirrorNames[glassIndex]+'・舊影',reflections[glassIndex]+(reward?'　潮珠 ＋1。':''),
    s.sandEnd?['close','繼續探索']:['track','追尋燈影'],['journal','翻開遊記'])
}

const kiteLetters = [
  '「娘在門口栽了桃樹，照你的身量剪的枝。等你回來，咱們比高。」',
  '「今天下了一整天雨。你走時忘帶的傘，我替你補好了。」',
  '「雷一響，我便伸手去捂你的耳朵。摸到一床空被子，自己倒笑了。」',
  '「你走那天，桃樹還沒你高。今日一開窗，花都探進灶房了。」信紙上黏著一瓣乾花。',
  '「上山掃墓，給你阿公看了你畫的燕子。他若在，還要嫌你少畫一雙腳。」',
  '「今年頭一撮茶，替你封在白瓷罐裡。記得回來喝。」',
  '「你說城裡的水車有兩層樓高。你爹不信，拿竹竿量了半日。」',
  '「麥子快滿了。後院那一小片，還是照你的意思，留給鳥吃。」',
  '「忙著收麥，沒工夫寫信。這行字是我在田埂上寫的。」',
  '「水車壞了。你爹拿你的小木馬補了個缺。現在呀，牠一天能跑八百里。」',
  '「你寄來的扇子真好看。我拿去趕蒼蠅，給你爹念了一頓。」',
  '「熱得睡不著，數了半夜星子。你在山那邊，看得到哪幾顆？」',
  '「風裡有穀子的味道了。你做的紙鳶可也聞得見？」',
  '「你爹把屋瓦重排了一遍。東屋最涼，還是你住。」',
  '「今早去田裡，露水把鞋弄濕了。城裡有草地嗎？」',
  '「稻子倒了半畦，村裡都說今年難過。你寄來那點錢我沒動。外頭吃碗飯，貴吧？」',
  '「我織了兩雙襪子，不曉得你的腳還長不長。」',
  '「院裡落了一地白。我當是你裁紙剩下的碎屑，蹲下去才知道是霜。」',
  '「你爹搬了張凳子坐到門邊。說是曬太陽，眼睛卻只看山路。」',
  '「這幾年，總把日子記混。以後每年換個節氣給你寫，就不怕忘了。」',
  '「昨夜夢見一個做紙鳶的年輕人。我請他喝茶，他喊了我一聲娘。」',
  '「茶爐還是擺兩張凳。你若記不得路，就跟著紙鳶走。」爐底刻著二十四道短痕。',
  '「又夢見那孩子。他說他叫阿衡。我說巧了，等我家阿衡回來，你倆準能玩到一塊去。」',
  '「衡兒，娘若有一日認不出你，你就拿這封信給娘看。」紙背按著一大一小兩個指印。',
]
function windInteraction(id) {
  if (id === 'exit') return switchMap(s.map-1)
  if (id === 'artisan') return talk(14,'阿衡・認不得的故鄉',
    ({橋:'一隻紙鳶纏在新橋欄杆上。',舟:'槳上纏著一根風箏線。',圖:'你把九宮圖迎風展開，背面竟有一行字。'})[s.marshEnd] +
    '「衡兒，回來吃茶。」我離家二十四年，娘每年寄來的信都沒收到。回來時，谷裡連季節都亂了。能替我找找嗎？',
    s.wind ? ['to.vane','轉動風標'] : ['seekKites','尋找家書'],['terms','看節氣圖'],['close','在谷裡走走'])
  if (!s.wind) return talk(14,'風還沒到','有人向你招手。',['track','走近茶屋'])
  if (id === 'vane') {
    const mask = s.trails[pets.indexOf(s.companion)]
    return show('vane','風往哪裡吹？',`<div class="vista valley season${s.season}"></div>
      <p>已收回 ${countBits(s.kites)} / 4 束紙鳶。帶${allyName()}走訪當季地標，留下足跡，對應季節破招 ＋12。</p>
      <div class="windTabs">${seasons.map((name,i)=>btn('season.'+i,name+'・'+ribbons[i]+'<small>'+
        (mask & (1<<i) ? '同行過' : s.kites & (1<<i) ? '可重訪' : '待尋信')+'</small>','line','aria-pressed="'+(i===s.season)+'"')).join('')}</div>
      ${actions(['spirits','更換同行'],['terms.'+s.season*6,'當季節氣'],['close','收起'])}`, '棲風谷　／　四季風標')
  }
  if (id.startsWith('kite')) {
    const i=Number(id.at(-1))
    if (i!==s.season) return talk(14,'風還沒到','紙鳶只在'+seasons[i]+'天才落下。',['to.vane','去風標換季'],['close','離開'])
    const first=!(s.kites & (1<<i))
    const learned=collectKite(s,i)
    if (learned) {
      storeGame()
      refresh()
      sound('bell')
    }
    return talk(14,seasons[i]+'・'+ribbons[i],kiteLetters[i*6+3] + '　' + allyName() +
      (learned ? '記住了'+seasons[i]+'風，破招 ＋12。' : '認出了舊足跡。') + (first ? '潮珠 ＋1。' : ''),
      s.kites===15 ? ['to.cloudBridge','去雲橋'] : ['to.vane','轉動風標'],['terms.'+(i*6+3),'讀同季家書'],['close','收起家書'])
  }
  if (id==='cloudBridge') {
    if (s.kites!==15) return talk(14,'風牆','每一束紙鳶帶回六封信。湊齊二十四封，橋上的風才會停。',['track','繼續尋信'])
    return talk(14,'紙鳶靈・試風','牠模仿月兔的形貌，往四面揚風。看預報的第一字，招式上的季節是轉動後的落點。對準來風就能截斷攻勢。破勢時可改選預報第二字，借下道風增傷，但不蓄靈力。',
      ...(s.wind>=2 ? [['ascendWind','前往懸歲臺']] : []),['fight','迎戰紙鳶靈'],['spirits','整備靈獸'],['close','回谷裡'])
  }
  if (id==='windKnot') return knot(0)
  if (id==='moonHare') return talk(13,'望舒・最後的信差',
    '「你可知道，他娘已經不認得他了？我把信留在天上，好讓她永遠記得寫信那年的孩子。」望舒扯緊了線。半血後風向逆轉，每六回合斷線，留合擊或契技攔截。',
    ['fight',s.wind===3?'再戰望舒':'讓他親口喊一聲娘'],['spirits','整備靈獸'],['close','再想想'])
  if (s.wind<3) return talk(13,'天輪不動','最後一根線握在望舒手中。',['track','找望舒'])
  if (s.windEnd) return windFinale(s.windEnd)
  talk(14,'阿衡・放手或收線','山下的茶爐冒起一縷煙。阿衡把線軸放在你掌心。「我若捨不得放，別人家的信，又該怎麼辦？」',
    ['windEnd.返','收線回家'],['windEnd.遠','放飛紙鳶'],s.loop ? ['windEnd.環','繫成環結'] : ['to.windKnot','查看斷線'],['close','再想一想'])
}
function windFinale(id,replay=false) {
  const [title,story]=windEndings[id]
  talk(13,'卷六・'+title,story+(replay ? '' : '　月兔望舒已結契。'),
    ...(replay ? [['record','回紀行簿']] : [['enterSand','循燈前往流沙驛'],['spirits','邀望舒同行'],['notebook','風物手帳'],['close','自由探索']]))
}
let knots = 0
function knot(n) {
  knots=n
  if (n===4 && !s.loop) {
    s.loop=true
    storeGame()
    refresh()
  }
  if (s.loop) return talk(14,'來去自如的環結','四季接成了一個圓。天輪上多了一條通往家門的線。',
    s.windEnd ? ['close','收起'] : ['track','繼續旅程'])
  show('knot','四時接線',`<p>從春分起，每次沿太陽黃經前進 90°，繫起二分二至。繫錯可以原處再試。</p>
    <h3>${n*90}°　·　第 ${n+1} 結</h3>
    <div class="windTabs">${[21,9,3,15].map(i=>btn('tie.'+i,terms[i],'line',longitude(i)<n*90?'disabled':'')).join('')}</div>
    ${actions(['terms.'+(n*6+3),'查節氣圖'],['close','暫時離開'])}`,'懸歲臺　／　風結')
}

function marshInteraction(id) {
  if (id === 'exit') return switchMap(s.map - 1)
  if (id === 'sister') return talk(12,'阿荇・第十年',
    ({晨:'一早聽見鐘聲，哥哥的空船就回來了。',夜:'昨晚一盞魚燈漂進朱亭，燈下壓著哥哥的字。',傳:'城裡百鐘齊鳴時，我聽見哥哥在水下敲了九下。'})[s.cityEnd] +
    '他去守橋那年，我還搖不動槳。今天輪到下一個人了。沈硯，你也要一去十年嗎？',
    s.mist ? ['track','跟著石拓走'] : ['seek','一起找他'],['close','留在岸上'])
  if (!s.mist) return talk(12,'霧裡的槳聲','有人在喊你的名字。',['track','尋找聲音'])
  const i = ['westSeal','eastSeal','rubbing'].indexOf(id)
  if (i >= 0) {
    if (s.tiles & (1 << i)) return talk(12,...fragments[i],['close','收起'])
    return beginSquare(i,true)
  }
  if (id === 'causeway' && (s.tiles & 3) === 3) return talk(11,'影子先上了橋',
    '你走一步，橋上的白虎也走一步。橋墩亮起兩個數，補上第三個，讓三數相加等於十五。',
    ...(s.mist >= 2 ? [['dive','進入沉玉庭']] : []),['fight','迎戰虎影'],['close','先整備'])
  if (id === 'oar') return talk(12,'斷槳與橋釘','哥哥把槳折在這裡。他是怕我跟來，還是等著我來？挑一件帶上吧。這不影響最後的決定。',
    ['ford.舟','斷槳・減傷 20'],['ford.橋','橋釘・破招 ＋14'],['close','再看看'])
  if (id === 'guardian' && s.crossing) return talk(11,'照影・守橋的代價',
    '「橋心要有人。上次他說，等妹妹撐得動船就回家。她已經撐了十年。」　半血後留意照鏡，對宮相加為十。每五回合用合擊或契技擋吞月。',
    ['fight',s.mist === 3 ? '再戰照影' : '請你讓路'],['spirits','整備靈獸'],['close','回到庭中'])
  if (id === 'moonGate' && s.mist === 3) {
    if (s.marshEnd) return marshFinale(s.marshEnd)
    return talk(12,'月門・換守','哥哥從門後伸出手，掌心托著橋心那塊石板。「接下它，你替我守十年。砸碎它，兩岸只能擺渡。」' +
      (s.tiles === 7 ? '你攤開石拓。還有第三種辦法。' : '東邊的碑上，似乎還缺了些什麼。'),
      ['marshEnd.橋','接下石板'],['marshEnd.舟','拆橋行舟'],...(s.tiles === 7 ? [['marshEnd.圖','傳圖共守']] : []),['close','再想想'])
  }
  talk(11,'霧裡有人',quest(s)[2] + '。',['track','循跡前往'],['close','先等等'])
}
function marshFinale(id,replay=false) {
  const [title,body] = marshEndings[id]
  talk(11,'卷五・' + title,body + (replay ? '' : '　翼虎照影已結契。'),
    ...(replay ? [['record','回紀行簿']] : [['enterWind','追紙鳶至棲風谷'],['spirits','邀照影同行'],['journal','翻開遊記'],['close','自由探索']]))
}

// Board positions are transient. Only solved lessons and rubbings enter the save.
let board, selected, swaps, level, inMarsh
function beginSquare(n,story=false) {
  level = n
  inMarsh = story
  board = [...luo]
  selected = -1
  swaps = 0
  const pairs = story ? [[1,6],[3,8],[2,4]] : [[0,5],[2,7],[4,8]]
  for (const [i,j] of pairs.slice(0,n+1)) [board[i],board[j]] = [board[j],board[i]]
  show('square', story ? ['船底刻痕','朱亭殘卷','石碑合拓'][n] : '洛書九宮・' + ['辨行','觀列','合斜'][n],
    `<p>點兩塊玉石交換。讓三橫、三直和兩條斜線各自加到十五。</p>
     <div class="jadeBoard"></div>
     <div class="jadeSum" role="status"></div>
     <div class="clockBook">${btn('hintSquare','提示一步','line')}${btn('restartSquare','重新排陣','line')}
     ${story ? '' : btn('square','回書院','line')}</div>`,
    story ? '霧隱澤　／　石拓' : '傳承書院　／　九宮')
  paintSquare()
}
function paintSquare() {
  const lit = lines.filter(line => lineSum(board,line) === 15)
  const coord = i => (i%3*100+50) + ',' + (Math.floor(i/3)*100+50)
  $('.jadeBoard').innerHTML = board.map((n,i)=>btn('stone.'+i,n,'','aria-pressed="'+(selected===i)+'"')).join('') +
    '<svg viewBox="0 0 300 300" aria-hidden="true">' + lit.map(line=>'<polyline points="'+line.map(coord).join(' ')+'"/>').join('') + '</svg>'
  $('.jadeSum').innerHTML = '連線 ' + lit.length + ' / 8　·　交換 ' + swaps + ' 次<small>' +
    lines.map((line,i)=>
      (['橫','','','直','','','斜',''][i]) + ' ' + lineSum(board,line)).join(' ') + '</small>'
}
function swapStone(i) {
  if (panel !== 'square') return
  if (selected === -1) selected = i
  else {
    if (selected !== i) {
      const old = board[i]
      board[i] = board[selected]
      board[selected] = old
      swaps++
    }
    selected = -1
  }
  if (aligned(board) !== 8) {
    paintSquare()
    $('.jadeBoard button:nth-child('+(i+1)+')').focus({preventScroll:true})
    return
  }
  sound('bell')
  if (inMarsh) {
    s.tiles |= 1 << level
    storeGame()
    refresh()
    return talk(12,fragments[level][0],fragments[level][1] + '　潮珠 ＋1。',['track',quest(s)[1]],['close','繼續探索'])
  }
  const reward = level === 2 && s.square < 3
  s.square = Math.max(s.square,level+1)
  storeGame()
  show('squareDone','八線合十五',`<p>交換 ${swaps} 次完成。中宮是五，穿過它的每一對數都合十，例如四與六、九與一。${reward ? '獲得潮珠一顆。卷五開戰靈力 ＋1。' : ''}</p>
    ${actions(level < 2 ? ['studySquare.'+(level+1),'下一陣'] : ['academy','回傳承書院'],['square','查看九宮圖'],['close','收起'])}`)
}
const bearingOrder=[7,0,1,6,-1,2,5,4,3]
function bearingRose(study,question=false,origin=-1) {
  const cells=bearingOrder.map(i=>{
    if (i<0) return '<span>中</span>'
    const g=compassGua[i]
    const label=gua[g][0]
    if (!study) return '<b class="'+(i===origin?'incoming':'')+'">'+label+'</b>'
    return btn((question?'pickBearing.':'read.')+(question?i:g),question?bearings[i]:
      bearings[i]+'<strong>'+label+'・'+gua[g][1]+'</strong>',question?'':s.review & (1<<i)?'retry':s.compass & (1<<i)?'known':'')
  })
  return '<div class="'+(study?'studyRose':'sealGrid battleRose')+'">'+cells.join('')+'</div>'
}
let bearingQuestion=0
function directions() {
  show('directions','後天八卦・八方圖',`
    <small>此圖上北下南，左西右東。點任一方位看卦象。橘色為待複習，青色為已答對。</small>
    ${bearingRose(true)}
    ${rules(['轉向','從北方的坎開始，順時針每格 45°。'],['例','震在東，轉兩格到南方的離，轉四格到西方的兌。'],['獎勵','完成八方可得一顆潮珠，卷七開戰靈力 ＋1。'])}
    <small>參考國家文化記憶庫〈前殿繪「後天八卦」〉。卷七戰鬥為創作。</small>
    ${actions(['quizBearing',s.review?'複習錯題 '+countBits(s.review)+' 題':s.compass===255?'再練八方':'辨認方位'],['academy','回書院'],['close','收起'])}`,
    '傳承書院　／　方位　'+countBits(s.compass)+' / 8')
}
function quizBearing(i) {
  bearingQuestion=i
  const [name,image]=gua[compassGua[i]]
  show('quizBearing',name+'為'+image+'，位於哪一方？',`
    <small>上北下南，選擇對應位置。</small>${bearingRose(true,true)}
    ${actions(['directions','對照八方圖'])}`, '後天八卦　／　答對 '+countBits(s.compass)+' 方')
}
function checkBearing(j) {
  if (panel!=='quizBearing') return
  const i=bearingQuestion
  const correct=i===j
  const first=!(s.compass & (1<<i))
  if (correct) {
    s.compass |= 1<<i
    s.review &= ~(1<<i)
  } else s.review |= 1<<i
  storeGame()
  const next=bearings.findIndex((_,n)=>(s.review || (~s.compass & 255)) & (1<<n))
  show('bearingAnswer',correct?'方位正確':'記入複習',`<p>${correct?'':bearings[j]+'方是'+gua[compassGua[j]][0]+'。'}
    ${gua[compassGua[i]][0]}在${bearings[i]}方，對面是${bearings[(i+4)%8]}方的${gua[compassGua[(i+4)%8]][0]}。
    ${first && s.compass===255?'已完成八方，潮珠 ＋1。':''}</p>
    ${actions(['quizBearing',next<0?'再練一題':correct?'下一題':'再試一次'],['directions','回八方圖'],['close','收起'])}`,
    '傳承書院　／　待複習 '+countBits(s.review))
}
const studyMask=i=>[1,2,4,3,5,6,7,1][i]
const reviewSubjects = [
  { field:'bellReview', progress:'bellStudy', title:'水火雷', size:3 },
  { field:'reflectionReview', progress:'reflectionStudy', title:'雙面卦影', size:16 },
  { field:'watchReview', progress:'watchStudy', title:'十二更籌', size:12 },
  { field:'termReview', progress:'termStudy', title:'四時輪', size:24 },
  { field:'silkReview', progress:'silkStudy', title:'變爻', size:8 },
  { field:'moonReview', progress:'moonStudy', title:'月相', size:8 },
  { field:'review', progress:'compass', title:'八方', size:8 },
  { field:'phaseReview', progress:'studyRing', title:'五行', size:10 },
  { field:'hourReview', progress:'studies', title:'時辰', size:12 },
]
const reviewCount = () => reviewSubjects.reduce((n,{field})=>n+countBits(s[field]),0)
const reviewLink = () => btn('reviewList','錯題簿　·　待訂正 '+reviewCount()+' 題　›','line wide')
const bearingLabel = i => bearings[i]+'・'+gua[compassGua[i]][0]
let lastMiss=null, practice=null, spar=false
function reviewQuestion(field,i) {
  if(field==='bellReview')return [foe[i][0]+'來襲，哪一招能破？',[1,2,0].map(bellName),(i+2)%3]
  if(field==='reflectionReview') {
    const {source,answer,label,options}=reflection(i)
    return [gua[source][0]+'卦・'+label+'？',options.map(j=>gua[j][0]),options.indexOf(answer)]
  }
  if(field==='watchReview') {
    const {label,answer,options}=watchRiddle(i)
    return [hours[i]+'時・'+label+'？',options.map(j=>hours[j]),options.indexOf(answer)]
  }
  if(field==='termReview') {
    const {label,answer,options}=seasonRiddle(i)
    return [terms[i]+'・'+label+'？',options.map(j=>terms[j]),options.indexOf(answer)]
  }
  if (field==='silkReview') return [gua[i^studyMask(i)][0]+'卦變'+lineName(studyMask(i))+'，得哪一卦？',gua.map(([name])=>name),i]
  if (field==='moonReview') return [moonNames[(i+7)%8]+'之後是哪一相？',moonNames,i]
  if (field==='review') return [gua[compassGua[i]][0]+'卦在哪一方？',bearings,i]
  if (field==='phaseReview') return [elements[i%5]+(i<5?'生':'剋')+'什麼？',elements,relation(i)]
  return [padHour(moments[i])+':30 是哪個時辰？',hours,i]
}
function reviewList() {
  const rows=reviewSubjects.map(({field,title,size})=>{
    const list=Array.from({length:size},(_,i)=>s[field] & (1<<i)
      ? btn('revise.'+field+'.'+i,reviewQuestion(field,i)[0]+'　›','line'):'').join('')
    return '<h3>'+title+'　'+countBits(s[field])+'</h3><div class="pending">'+(list||'<small>已清</small>')+'</div>'
  }).join('')
  show('reviewList','錯題簿',`
    <small>課堂和戰鬥的錯題會收在這裡，同題只列一次。答對就移除。${official?'試玩中，只暫存至離開。':''}</small>
    ${battle && lastMiss?.field==='review'?btn('replay','重看上次轉向','line wide'):''}
    ${rows}
    ${spar && !battle ? actions(['fight','再戰一次'],['endSpar','換搭檔']) : battle ? actions(['close',afterReplay?'結束練習':'繼續戰鬥'], ...(!afterReplay?[spar?['endSpar','離開演武']:['backToField','撤離回戰前']]:[])) :
      actions(['directions','八方圖'],['phases','五行'],['hours','十二時辰'],['close','收起'])}`,
    (battle?'戰中暫停':'傳承書院')+'　／　待複習 '+reviewCount())
}
function revise(field,index,trace=null) {
  const [prompt,labels,answer]=reviewQuestion(field,index)
  practice={field,index,labels,answer}
  const choice=i=>btn('correct.'+i,(field==='bellReview'?bars(foe[(i+1)%3][2]):field==='reflectionReview'?bars(reflection(index).options[i]):field==='moonReview'?moonDisc(i):field==='silkReview'?bars(i):'')+labels[i],'line')
  const grid=field==='silkReview'?[2,6,3,0,7,4,1,5].map(choice).join(''):field==='review'?bearingOrder.map(i=>i<0?'<span>中</span>':choice(i)).join(''):labels.map((_,i)=>choice(i)).join('')
  show('revise',trace?'再走一次':prompt,`
    <small>${trace?bearings[trace.origin]+'起，'+rotationHint(trace.rotation)+'。落在哪一方？':field==='review'?'上北下南，左西右東。':'選出正確的字。'}${battle?'　練習不耗回合。':''}</small>
    ${field==='reflectionReview'?'<div class="weaveBand">'+bars(index%8)+' → ？</div>':field==='silkReview'?'<div class="weaveBand">'+bars(index^studyMask(index))+'變'+lineName(studyMask(index))+' → ？</div>':''}
    <div class="practice ${field}">${grid}</div>
    <p id="correction" role="status"></p>
    ${actions(['reviewList','回錯題簿'],['close',battle?'結束練習':'收起'])}`,'傳承書院　／　訂正')
}
function correct(i) {
  if (panel!=='revise' || !practice) return
  const {field,index,labels,answer}=practice
  if (i!==answer) {
    s[field] |= 1<<index
    storeGame()
    $('#correction').textContent=labels[i]+' 還不對。'+(field==='bellReview'?gua[foe[index][2]][2]:field==='reflectionReview'?(index<8?'每一條線都要換，實變斷，斷變實。':'把最上面和最下面的線交換，中間不變。'):field==='watchReview'?'依子丑寅卯辰巳午未申酉戌亥順排。對望六格，順四往前、逆四往後。':field==='termReview'?'沿春夏秋冬循環，一季有六格。':field==='silkReview'?'初爻在下。只翻動題目指定的線，實線和斷線互換。':field==='moonReview'?'從朔開始，經上弦到望，再到下弦。':field==='hourReview'?hours[i]+'時為 '+range(i)+' 時。':field==='review'?bearingLabel(i)+'，再看看方位。':'從木火土金水依序循環，相生走一步，相剋走兩步。')
    return
  }
  const {progress}=reviewSubjects.find(item=>item.field===field)
  const before=pearls(s)
  s[progress] |= 1<<index
  s[field] &= ~(1<<index)
  practice=null
  sound('bell')
  for (const el of modal.querySelectorAll('.practice button')) el.disabled=true
  modal.querySelector('[data-do="correct.'+i+'"]').classList.add('solved')
  const result=field==='bellReview'?labels[i]+'破'+foe[index][0]:field==='reflectionReview'?gua[index%8][0]+' → '+labels[i]:field==='watchReview'?hours[index]+' → '+labels[i]:field==='termReview'?terms[index]+' → '+labels[i]:field==='silkReview'?gua[index][0]+'為'+gua[index][1]:field==='moonReview'?moonNames[(index+7)%8]+' → '+moonNames[index]:field==='review'?bearingLabel(i):field==='hourReview'?hours[i]+'時，'+range(i)+' 時':elements[index%5]+(index<5?'生':'剋')+elements[i]
  $('#correction').textContent='答對了！'+result+'。待複習 '+reviewCount()+' 題。'+(pearls(s)>before?'潮珠 ＋1！':'')
  if(field==='bellReview' && !battle) {
    const next=foe.findIndex((_,j)=>!(s.bellStudy & (1<<j)))
    $('#correction').insertAdjacentHTML('afterend',next<0?bridgeLink():btn('bellLesson.'+next,'下一課　·　'+bellName(next),'primary wide'))
  }
  if(field==='reflectionReview' && !battle) {
    const next=Array.from({length:16},(_,j)=>j).find(j=>!(s.reflectionStudy & (1<<j)))
    $('#correction').insertAdjacentHTML('afterend',(next===undefined?'':btn('reflectionQuiz.'+next,'下一題','primary wide'))+
      btn('reflectionLesson.'+index,'回雙面卦影　›','line wide'))
  }
  if (field==='watchReview' && !battle) $('#correction').insertAdjacentHTML('afterend',btn('watchLesson.'+index,'回十二更籌　›','line wide'))
  if (field==='silkReview' && !battle) {
    const next=gua.findIndex((_,j)=>!(s.silkStudy & (1<<j)))
    $('#correction').insertAdjacentHTML('afterend',(next<0?'':btn('silkQuiz.'+next,'下一題','primary wide'))+
      btn('silkStudy.'+index,'回變爻課　›','line wide'))
  }
  if (field==='moonReview' && !battle) $('#correction').insertAdjacentHTML('afterend',btn('moonStudy.'+index,'回觀月圖　›','line wide'))
  storeGame()
}
const rotationHint = n => n===2?'順時針兩格':n===4?'對向四格':n?'順時針走'+n+'格':'原位不動'
function replay() {
  const {origin,rotation,target,chosen}=lastMiss
  const path=Array.from({length:rotation+1},(_,i)=>(origin+i)%8)
  const cells=bearingOrder.map(i=>{
    if (i<0) return '<span>中</span>'
    const step=path.indexOf(i)
    const tag=i===target?'正解':i===origin?'起點':step>0?'第 '+step+' 格':''
    return `<div class="${i===target?'goal':step>=0?'passed':''} ${chosen===i?'picked':''}" style="--step:${step}">
      <small>${bearings[i]}</small><strong>${gua[compassGua[i]][0]}</strong><small>${tag}${chosen===i?' × 你選':''}</small></div>`
  }).join('')
  show('replay','八方回放',`
    <p>${bearings[origin]}起，${rotationHint(rotation)}。你選了${bearingLabel(chosen)}。</p>
    <div class="routeRose">${cells}</div>
    <div class="traceLine">${path.map(i=>bearings[i]).join(' → ')}　｜　${gua[compassGua[target]][0]}卦</div>
    ${actions(['close','略過回放'],['retryPath','再走一次'],['reviewList','錯題簿'])}`,
    '第 '+battle.round+' 回合　／　練習不耗回合')
}
function sparring() {
  if (play || official) return
  show('spar','八方演武',`
    <div class="sparScene cavern">${avatar(15)}</div>
    <p>選一組搭檔挑戰星砂。點「換」發動專技，每場一次。方位選錯可以重練，日蝕時用合擊或契技。</p>
    ${pairArts.map(({pair,name,effect},i)=>btn('sparPair.'+i,
      pair.map(id=>avatar(sprites[pets.indexOf(id)])).join('')+
      '<span><b>'+name+'</b>　'+pair.map(id=>petNames[pets.indexOf(id)]).join(' × ')+'<small>'+effect+'</small></span>',
      'giftRow line')).join('')}
    <small>獨立試玩，錯題和進度只保留到離開。戰鬥中按「離開演武」可改選搭檔。</small>`,'傳承書院　／　千燈窟')
}
function partners() {
  const order=duos.map((_,i)=>i).filter(i=>s.links[i]>0)
  const current=duoIndex(s)
  const active=pairArt(s.companion,s.reserve)
  const rows=pets.map((id,i)=>{
    const other=pets.indexOf(s.companion)
    if (i===other) return ''
    const n=duoIndex({companion:s.companion,reserve:id})
    const art=pairArt(s.companion,id)
    const ready=availablePet(s,id) && s.ranks[i]>0
    return btn('pair.'+id,avatar(sprites[i])+'<span>'+petNames[i]+(art?'<small class="gift">'+art.name+'</small>':'')+'<small>'+
      (ready?(s.reserve===id?'已任後援':'設為後援'):availablePet(s,id)?'需一階':'未結契')+'</small></span><b>'+
      '◆'.repeat(s.links[n])+'◇'.repeat(3-s.links[n])+'</b>','line',ready?'':'disabled')
  }).join('')
  show('duos','靈獸同行譜',`<div class="pairScene cavern">${s.fox?avatar(petId()):''}${s.reserve?avatar(sprites[pets.indexOf(s.reserve)]):''}</div>
    <h3>${s.fox ? allyName()+(s.reserve?' × '+petNames[pets.indexOf(s.reserve)]+'　'+s.links[current]+' 星':'・選擇後援') : '尚未結契'}</h3>
    ${active ? '<div class="giftBanner">'+active.name+'　·　換獸時'+active.effect+'</div>':''}
    ${rules(['升星','卷七至十帶後援勝戰，搭檔默契升一星。交換位置也保留。'],['每星','卷七至十攻擊 ＋3，破勢時合擊再加 8。'],
      ['三星','換獸時再回復 20 氣血。'],['重玩','會重設默契。'])}
    ${s.fox?'<div class="pairRows">'+rows+'</div>':''}
    <h3>換獸專技</h3><small>每場限一次，前後援對調也能發動。後援需達一階。</small>
    ${pairArts.map(art=>'<div class="giftRow">'+art.pair.map(id=>avatar(sprites[pets.indexOf(id)])).join('')+
      '<div><b>'+art.name+'</b>　'+art.pair.map(id=>petNames[pets.indexOf(id)]).join(' × ')+'<small>'+art.effect+'</small></div></div>').join('')}
    <h3>搭檔紀錄　${order.length} / ${duos.length}</h3>
    ${order.map(i=>'<p>'+duos[i].map(id=>petNames[pets.indexOf(id)]).join(' × ')+'　'+'◆'.repeat(s.links[i])+'</p>').join('')}
    ${actions(['spirits','靈獸閣'],['directions','練習八方'],['close','收起'])}`, '天機　／　同行與後援')
}

const fieldNotes = [
  '選一棵樹，記下枝梢第一個芽的位置。','雨停之後，哪一種葉子留得住水珠？','入夜後打開窗，聽聽附近有沒有蟲聲。','找出今天日落的方向，記下附近的地標。','觀察遠山，今天看得到幾層？','看看杯裡的茶葉，葉尖和葉底有何不同？',
  '同一條街，樹蔭遮住了幾塊地磚？','摘記市場裡一樣快要成熟的果實。','找一株帶芒的草，看看芒尖朝向。','記下正午的影長，留待冬至比較。','傍晚的風，從水邊還是巷口吹來？','夜裡走近石牆，還能感到白天的熱嗎？',
  '和立夏相比，頭頂的樹冠改變了嗎？','太陽落下後，暑氣多久才散？','清晨找一片葉子，有沒有露珠？','再看一次日落的位置，和春分比較。','想一想，早晨何時開始要添外衣？','撿一片落葉，記下葉脈的顏色。',
  '晚餐時天色如何？和立夏比較。','家鄉不下雪也無妨。今天的雲有多低？','靜聽風聲，風經過什麼地方最響？','在夏至同一個位置，量一量正午的影子。','哪扇窗最容易起霧？','回到立春選的那棵樹，有新芽了嗎？',
]
let termIndex=0
function calendarPage(i) {
  termIndex=i
  const q=Math.floor(i/6)
  const done=!!(s.calendar & (1<<i))
  show('terms','二十四節氣',`
    <div class="windTabs">${seasons.map((name,j)=>btn('terms.'+j*6,name,'line','aria-pressed="'+(q===j)+'"')).join('')}</div>
    <div class="termRow">${terms.slice(q*6,q*6+6).map((name,j)=>btn('terms.'+(q*6+j),name+(s.calendar & (1<<(q*6+j))?' ✓':''),'line','aria-pressed="'+(i===q*6+j)+'"')).join('')}</div>
    <div class="termView season${q}"><div class="sunRing" style="--angle:${longitude(i)}deg"><b>${longitude(i)}°</b></div>
    <div><h3>${terms[i]}　·　太陽黃經</h3>${fieldNotes[i]}</div></div>
    ${s.kites & (1<<q) || s.flights.length ? '<p class="letter">家書・第 '+(i+1)+' 年<br>'+kiteLetters[i]+'</p>' : ''}
    ${rules(['黃經','春分為 0°，每隔 15° 一個節氣。'],['觀察','各地物候不同，試著記下自己的觀察。'],['獎勵','遊戲中修完可得一顆潮珠，卷六開戰靈力 ＋1。'])}
    <label>風物手記<input id="observation" maxlength="80" placeholder="最多 80 字，自動儲存"></label><small id="fieldState" role="status">${official?'試玩草稿，離開即清除。':'輸入時會自動儲存。'}</small>
    <div class="clockBook">${btn('saveField','儲存手記','line')}${btn('pinTerm',s.pins.includes(i)?'取消收藏':'收藏節氣','line')}${btn('notebook','風物手帳','line')}</div>
    ${actions(['testTerm',done?'再練一次':'試答節氣'],['terms.'+((i+23)%24),'上一氣'],['terms.'+((i+1)%24),'下一氣'],
      ...(play && s.map===10 ? [['to.windKnot','回風結']] : []),['academy','回書院'])}`, '傳承書院　／　歲時　'+countBits(s.calendar)+' / 24')
  $('#observation').value=s.observations[i]
  $('#observation').oninput=e=>{
    s.observations[i]=e.target.value.slice(0,80)
    if (!official) $('#fieldState').textContent=storeGame()?'已儲存到本機。':'草稿僅暫存，請複製文字或匯出後再關閉。'
  }
}
function notebook() {
  const list=terms.map((_,i)=>i).filter(i=>s.pins.includes(i)||s.observations[i])
  const next=terms.findIndex((_,i)=>!(s.calendar & (1<<i)))
  show('notebook','風物手帳',`<div class="vista valley"></div>
    <h3>節氣修習　${countBits(s.calendar)} / 24</h3>
    ${btn('terms.'+Math.max(0,next),next<0?'重溫節氣圖':'接著讀・'+terms[next],'primary wide')}
    ${s.kites || s.flights.length ? '<h3>阿衡的家書</h3><div class="windTabs">'+seasons.map((name,i)=>btn('terms.'+i*6,name+'卷','line',s.flights.length || s.kites & (1<<i) ? '' : 'disabled')).join('')+'</div>' : ''}
    <h3>收藏與手記</h3>
    ${list.map(i=>btn('terms.'+i,(s.pins.includes(i)?'★ ':'')+terms[i]+'　'+escapeText(s.observations[i]),'line wide fieldEntry')).join('') || '<small>在節氣圖收藏一氣，或寫下觀察。</small>'}
    <h3>同行足跡</h3>
    <div class="tracks">${pets.map((id,i)=>'<div>'+petNames[i]+seasons.map((name,j)=>'<span class="'+(s.trails[i] & (1<<j)?'lit':'')+'">'+(s.trails[i] & (1<<j)?'✓':'')+name+'</span>').join('')+'</div>').join('')}</div>
    ${actions(['spirits','靈獸閣'],['profile','會員中心'])}`,official?'獨立試玩　／　離開不保存':'本機會員　／　歲時')
}
function testTerm(i) {
  const previous=(i+23)%24
  const offsets=[0,2,6,23]
  const options=offsets.map((_,j)=>(i+offsets[(j+i)%4])%24)
  show('testTerm','接續一氣',`<p>${terms[previous]}時，太陽黃經是 ${longitude(previous)}°。再走 15°，來到哪個節氣？</p>
    <div class="windTabs">${options.map(j=>btn('answerTerm.'+j,terms[j],'line')).join('')}</div>
    ${actions(['terms.'+i,'看提示'])}`,'傳承書院　／　歲時')
}
function answerTerm(j) {
  const i=termIndex
  if (i!==j) return toast(terms[j]+'是 '+longitude(j)+'°，找找 '+longitude(i)+'° 的節氣。')
  const reward=s.calendar!==0xffffff
  s.calendar |= 1<<i
  storeGame()
  const next=Array.from({length:24},(_,n)=>(i+n+1)%24).find(n=>!(s.calendar & (1<<n)))
  show('termDone',terms[i]+'・'+longitude(i)+'°',`<p>${terms[(i+23)%24]} → ${terms[i]} → ${terms[(i+1)%24]}。${reward && next===undefined ? '修完二十四氣，潮珠 ＋1。' : ''}</p>
    ${actions(next===undefined?['notebook','看風物手帳']:['terms.'+next,'下一課'],['terms.'+i,'寫下觀察'])}`, '傳承書院　／　歲時　'+countBits(s.calendar)+' / 24')
}

function squareLesson() {
  show('luo','洛書九宮',`<div class="jadeSample">${luo.map(n=>'<b>'+n+'</b>').join('')}</div>
    ${rules(['成十五','最上一排四、九、二相加得十五。任何一行、一列或對角線都是十五。'],['成十','中間固定為五，隔著中心相望的兩數恰好湊成十。'],
      ['獎勵','修完三陣可得潮珠，卷五開戰靈力 ＋1。'])}
    <small>這是傳統九宮圖的一種排法。旋轉或翻面仍可成陣。</small>
    ${actions(...['辨行','觀列','合斜'].slice(0,Math.min(3,s.square+1)).map((name,i)=>['studySquare.'+i,(i<s.square?'✓ ':'')+name]),['academy','回書院'])}`,
    '傳承書院　／　數與象　' + s.square + ' / 3')
}

const tideEndings={
  燈:['長明之渡','第一盞燈亮起時，船夫在船簿最後添了一行。「阿禾，今日到岸。」此後每逢黃昏，澄瀾都會銜燈去接最後一班船。'],
  潮:['潮來有信','青禾把半封信摺成紙船。月光下，岸邊漂來一整片白帆。澄瀾認出最前頭那一艘，船頭畫著阿禾的小指印。'],
}
function epilogue() {
  const [title,body]=tideEndings[s.finale]
  talk(8,'卷二・'+title,body+
    '　澄瀾已結契，可在靈獸閣邀牠同行。', ['ascend','前往星落關'], ['spirits','邀請新夥伴'], ['journal','翻開遊記'], ['close','繼續探索'])
}

function atlas(i = s.map) {
  show('atlas', '山海誌', `
    ${btn('scrollGallery','十卷山河　·　全景導覽　›','line wide')}
    <div class="atlasTabs">${places.map((name,j) => btn('atlas.' + j, name, i === j ? 'chosen' : '')).join('')}</div>
    <div class="vista ${terrainsCSS[i]}"></div>
    <h3>${['渡鐘下的村子','林中有兩種聲音','海上來信','七雙空鞋','天上的渡口','一夜三百回','鐘腹之下','十年一座橋','水底的月亮','風裡的家書','月兔與天輪','夕陽下的第九道影子','壁畫裡的燈火','雨裡的聲音','琴上的故人','明日的郵戳','玄龜背上的城','半雙小鞋','背面也有一片天','三盞燈和一名乘客','劍上兩個姓','鑄一座橋','桃花不結果','水底的年輪','三盞熱燈','雪地的爪印','笑聲藏在哪裡','瓷龍的第四聲','一斗新米','半張船票'][i]}</h3>
    <p>${['西南的泉眼藏著鈴狐。替青禾採集三株星芒草，或沿河尋訪三代人的足跡。','從北門進林，帶小白追逐三點流螢。西邊的火光和東邊的雷聲，都是通向月門的鑰匙。','敲響渡鐘後，東南方的空船將帶你前往潮音洲。走訪映火蓮池與金鈴亭，找回守潮龍的名字。','從潮音洲的歸潮盤入山。訪客棧、探冰泉，找回兩片信羽，再闖吊橋。','對照斗口找北極星，突破雪鳳的暴雪。松樹下的最後一片信羽，藏著第三條路。','在渾儀前接下魚燈，拜訪阿織。卯時的水車、午時的織機和酉時的魚燈鋪，各記得一天的一小段。','下到鐘樓地底。開左邊的爐火強化招式，或讓右邊的水流替你抵禦重擊。','沿著百工鐘下的水道入澤。到渡口和朱亭各拓一幅圖，讓石橋重現。','渡過虎影把守的橋。西邊有兩件信物能助戰，東邊缺角的石碑裡藏著第三條路。','在茶屋前找到阿衡，再撥動谷心的風標。每個季節都有一束紙鳶，換隻靈獸重訪能留下新的足跡。','越過雲橋，月兔守在天輪前。西側的風結藏著四個節氣，試著從春分開始繫線。','從懸歲臺天輪撿起一盞燈。去紅帳、茶樓、篷車轉動銅鏡，中央八方盤可辨方位。','日輪前的燈鹿會把方位倒轉。西側壁畫藏著最後一面鏡，東側無名碑上有岑絮的舊事。','水車、琴亭、竹筧各守著一股水。依五行引水入鐘，雨裡藏著一句說了十年的話。','琴鶴守在雲海，半血後第一步要倒推。西側斷弦能讓活人的聲音也傳到山下。','從青禾手中接信，循月相點亮魚市、潮盤、帆船。分海燈下藏著一條通往海底的路。','西邊沉鐘藏著回信的辦法。先去東邊無人郵局，再找澗墨，留合擊擋黑潮。','拜訪阿織，在水輪、染缸、曬架補好三幅錦，沿朱橋上雲。村東織坊能替靈獸繫錦帶。','緋梭守著天上的織機，過半血會同時翻動多爻。西邊繡框的背面有妹妹的留言。','從碼頭重訪三地，隨夥伴尋找信物。找回兩盞燈即可挑戰渡鯨。','向陸九領取行裝。西崖、劍架和雪地裡埋著能讓靈獸進化的線索。','守爐人連問三關，依五行從結果倒推。試劍結局後可在戰錄碑挑戰逆火。','找阿苓取碗。水車、紙鳶鋪與石燈各藏一季，集兩枚即可上橋。','在桃樹下問歲鯉借春之事。帶三階小鯉到石門拾信，試著找到另一種回答。','向阿苓接過驛印，沿車轍救人。鐘門通往鏡雪湖。','踏上湖心找雪豹。全員獲救後，記得再到老松下看看。','問阿岫借泥板。荷塘、青瓷架和柿樹各有一件碎瓷。接好一件就能過窯門。','循回音找迴青，修好三件瓷器後可去西邊的試音臺合奏。','到銀杏亭問阿禾借閘匙，順水疏通三條水渠，去穀倉迎戰禾伯。','到西亭領星盤，尋歸雁、懸斗與渡鯨三圖，在中央星盤迎擊吞辰。'][i]}</p>
    <small>${['採藥　' + herbsCount(s.herbs) + ' / 3', '追螢　' + s.lights + ' / 3', '潮珠　' + herbsCount(s.shells) + ' / 3', '信羽　' + herbsCount(s.feathers) + ' / 3', '卷三結局　' + s.skies.length + ' / 3','回聲　' + herbsCount(s.gears) + ' / 3','晷明最佳　' + (s.best ? s.best + ' 回合' : '尚未挑戰'),'岸上石拓　' + herbsCount(s.tiles & 3) + ' / 2','卷五結局　' + s.marshBook.length + ' / 3','紙鳶　'+countBits(s.kites)+' / 4','卷六結局　'+s.flights.length+' / 3','驛鏡　'+countBits(s.mirrors & 7)+' / 3','卷七結局　'+s.caravans.length+' / 3','水路　'+countBits(s.drops & 7)+' / 3','卷八結局　'+s.rains.length+' / 3','月印　'+countBits(s.beacons & 7)+' / 3','卷九結局　'+s.moons.length+' / 3','織紋　'+countBits(s.patterns & 7)+' / 3','卷十結局　'+s.silks.length+' / 3','故人　'+lampCount(s.lamps)+' / 3','遺物　'+countBits(s.forge.clues)+' / 3','劍爐　'+s.forge.floor+' / 3','歲籽　'+countBits(s.forge.spring.seeds)+' / 3','借春　'+s.forge.spring.book.length+' / 3','救援　'+countBits(s.forge.frost.saved)+' / 3','雪驛　'+s.forge.frost.book.length+' / 3','補瓷　'+countBits(restored(s.forge.glaze))+' / 3','聽瓷　'+s.forge.glaze.book.length+' / 3','通水　'+countBits(s.harvest.found)+' / 3','星圖　'+countBits(s.orbit.found)+' / 3'][i]}</small>
    ${s.sandEnd && [0,11].includes(i)?btn('findBell.'+Number(i===11),'前往舊鈴　'+(s.ties & (i?2:1)?'已完成 ✓':'尋訪'),'line wide'):''}
    ${actions(i===29?['orbitGate','星渡']:i===28?['harvestGate','千穗原']:i>=26?['glazeGate','聽瓷']:i>=24?['frostGate','雪驛']:i>=22?['springGate','借春']:i>=20?['forgeGate','劍爐篇']:i===19?['lampGate','歸燈夜'] : i>=17 ? (s.moonEnd?['enterSilk','前往丹楓里']:!official?['previewSilk','試玩卷十']:['guide','追蹤主線']) : i>=15 ? (s.rainEnd?['enterMoon','前往望潮港']:!official?['previewMoon','試玩卷九']:['guide','追蹤主線']) : i>=13 ? (s.sandEnd?['enterRain','前往聽雨坪']:!official?['previewRain','試玩卷八']:['guide','追蹤主線']) : i >= 11 && !s.windEnd && !official ? ['previewSand','試玩卷七'] : i >= 9 && !s.marshEnd && !official ? ['previewWind','試玩卷六'] : i >= 7 && !s.cityEnd && !official ? ['previewMarsh','試玩卷五'] : i >= 5 && !s.skyEnding && !official ? ['previewCity','試玩卷四'] : i >= 3 && !s.finale && !official ? ['previewStars','試玩卷三'] : i === 2 && !s.ending ? ['preview','試玩卷二'] : ['guide','追蹤主線'], i===29?['starStudy','星舟定向']:i===28?['grainStudy','五行引渠']:i>=26 ? ['reflectionLesson','雙面卦影'] : i>=24 ? ['watchLesson','十二更籌'] : i>=22 ? ['springStudy','四時輪'] : i>=20 ? ['forgeStudy','五行逆推'] : i>=17 ? ['silkStudy','變爻課'] : i>=15 ? ['moonStudy','觀月圖'] : i>=13 ? ['practiceRain.0','引水練習'] : i >= 11 ? ['directions','練習八方'] : i >= 9 ? ['terms','辨認節氣'] : i >= 7 ? ['square','修習九宮'] : i >= 5 ? ['hours','認識時辰'] : i >= 3 ? ['chart','學習辨北'] : i === 2 ? ['phases','修習五行'] : ['river','渡川手札'])}`, '天機　／　行旅指南')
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
    ${btn('scrollGallery','十卷山河　·　全景導覽　›','line wide')}
    <div class="atlasTabs">${btn('phases.0','相生 · 促進', step === 1 ? 'chosen' : '')}${btn('phases.5','相剋 · 制約', step === 2 ? 'chosen' : '')}</div>
    <div class="wheel">
    <svg viewBox="0 0 300 280" aria-hidden="true"><defs><marker id="tip" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><polygon points="0 0, 6 3, 0 6" fill="currentColor"/></marker></defs><g stroke="currentColor" stroke-width="2" fill="none">${lines}</g></svg>
    ${points.map(([x,y],i) => btn('cycle.'+i, elements[i], 'el el'+i+(i === question%5?' origin':''), `style="left:${x/3}%;top:${y/2.8}%"`)).join('')}</div>
    <h3>${elements[question%5]}${kind}什麼？　<small>修習 ${ringScore()} / 10</small></h3>
    <p id="answer" role="status">從發亮的字沿箭頭走一步，點選答案。</p>
    <div id="nextStep"></div>
    ${ringGuide}
    <p><small>五行關係參考教育部《成語典》〈相生相剋〉。此圖呈現傳統文化意象，戰鬥招式為故事創作。</small></p>
    ${actions(['academy','回書院'],[play?'close':'profile', play?'繼續探索':'我的修習'])}`, '傳承書院　／　五行篇')
}
function cycle(i) {
  const source = elements[question%5]
  const result = $('#answer')
  if (i !== relation(question)) {
    s.phaseReview |= 1<<question
    storeGame()
    result.textContent = '再看一次。找從「' + source + '」出發的箭頭，注意方向。'
    return
  }
  const complete = s.studyRing === 1023
  s.phaseReview &= ~(1<<question)
  s.studyRing |= 1 << question
  storeGame()
  sound('bell')
  for (const b of modal.querySelectorAll('.wheel button')) b.disabled = true
  const hints = ['木柴燃起火光','火熄之後，灰燼歸土','土裡藏著礦石','想像金器上凝了水珠','水滋養樹木',
    '樹根穿透土層','烈火能熔金','土堤擋住洪水','金斧能伐木','水能滅火']
  result.innerHTML = source + (question < 5 ? '生' : '剋') + elements[i] + '。<br>記憶提示：' + hints[question] + '。' +
    (!complete && s.studyRing === 1023 ? '<br>十題完成！獲得潮珠一顆，五行鎖戰鬥起始靈力 ＋1。' : '')
  modal.querySelector('h3 small').textContent = '修習 ' + ringScore() + ' / 10'
  $('#nextStep').innerHTML = btn(s.studyRing === 1023 ? 'phases.' + ((question+1)%10) : 'phases',
    s.studyRing === 1023 ? '再練一題' : '繼續下一題', 'primary wide')
}

function party() {
  show(
    'party',
    '同行之人',
    `${s.forge.met?btn('armory','行裝　／　'+forgeStyles[s.forge.style][0]+'　›','forgeLink wide'):''}<div class="party">${avatar(0)}<div><h3>沈硯</h3><p>棲霞村的守鐘人弟子　·　氣血 100</p><small>${s.mirror ? '三爻鏡已裝備' : '尚未取得三爻鏡'}　／　回春散 × ${medicine(s)}</small></div></div>
    ${
      s.fox
        ? `<div class="party">${avatar(petId())}<div><h3>${allyName()}　${rankOf(s)} 階</h3><p>${growth[pets.indexOf(s.companion)](rankOf(s))}</p><small>${s.reserve ? '後援・' + petNames[pets.indexOf(s.reserve)] + '　' : ''}選一枚結繩改變戰力。追螢 ${s.lights}&nbsp;/&nbsp;3。${s.lights === 3 ? '開戰靈力 ＋1' : ''}</small></div></div>
    <div class="bonds">${['月白', '金桂', '青竹'].map((b, i) => btn('bond.' + i, b + '<small>' + ['合擊回血 25', '合擊傷害 ＋8', '受傷減少 4'][i] + '</small>', s.bond === b ? 'primary' : 'line')).join('')}</div>`
        : '<p>泉眼下似乎有什麼正等著你。</p>'
    }
    ${s.fox ? flightLink() : ''}${s.fox ? towerLink() : ''}
    ${s.fox ? bridgeLink() : ''}
    ${s.bridge.found?btn('bellGear','比較鈴飾　·　'+bellTitle()+'　›','line wide'):''}
    ${s.fox ? btn('duos','同行譜　·　搭檔默契　›','line wide') : ''}
    ${s.fox && !official ? btn('teams','隊伍簿　·　記住這組搭配　›','line wide') : ''}
    ${actions(['close', play ? '繼續探索' : '回首頁'], ['spirits', '靈獸閣 · 潮珠 × ' + pearls(s)])}`,
    '天機　／　隊伍',
  )
}
const villageEndings={
  村:['尾聲・歸渡','鐘響時，最後一班渡船正好靠岸。小白站在橋上，等了很久，山裡沒有回聲。'],
  山:['尾聲・山鳴','那一夜，渡船點了三盞燈才找到岸。山巔卻先後傳來兩聲長嚎。小白的尾巴搖個不停。'],
  鈴:['隱章・雙聲','小白躍上鐘架，放出三隻流螢。船家聽見了鐘，狼群聽見了鈴。從此，每逢歸渡，兩岸都有回音。'],
}
function ending(choice) {
  s.ending = choice
  learn(7)
  refresh()
  sound('bell')
  const [title,body]=villageEndings[choice]
  talk(choice==='村'?5:4,title,body,
    ['track','卷二・去渡口'],['journal',choice==='鈴'?'記下這一夜':'翻開遊記'],
    ['spirits','探望墨狼'],['close',choice==='鈴'?'回村探索':'留在村裡探索'])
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
const rival = b => b.orbit?9:b.harvest?10:b.flight?9:b.tower?20:b.bridge?25:b.glaze?(b.palace?24:10):b.frost?(b.lake?23:7):b.spring?(b.lotus?22:18):b.furnace?forgeActors[b.level]:b.quay?20:b.silk ? 19 : b.lunar ? 18 : b.rain ? 17 : b.sand ? 15 : b.wind ? 13 : b.marsh ? 11 : b.machine ? 10 : s.map === 4 ? 9 : b.sea ? 8 : 7
function fight(encounter) {
  clearTimeout(timer)
  $('#notice').classList.remove('visible')
  stop()
  close()
  lastMiss=null
  battle = encounter ?? duel(s)
  landscape()
  field.hidden = true
  $('#duel').hidden = false
  $('#duel').className = battle.orbit?'sandDuel towerDuel flightDuel orbitDuel':battle.harvest?'towerDuel harvestDuel':battle.flight?'sandDuel towerDuel flightDuel':battle.tower?'harborDuel towerDuel':battle.bridge?'bridgeDuel':battle.peak ? terrainsCSS[s.map] + 'Duel' : battle.sea ? 'seaDuel' : ''
  $('#duel').innerHTML =
    `<div class="combatScene">${avatar(0, 'fighter')}${avatar(petId(), 'ally form'+battle.form)}${avatar(rival(battle), 'monster')}<div id="impact"></div><b id="damage"></b><b id="gained"></b></div><div id="fightHud"></div>`
  arena.enter($('.combatScene'))
  hear([])
  fightHud()
  const next = battle.reserve && 'actor a' + sprites[pets.indexOf(battle.reserve.companion)]
  void veil([$('#duel'), ...document.querySelectorAll('.combatScene .actor')], '正在布陣', (el) => $('.combatScene').append(el))
    .then(() => next && fetchAhead(next))
}
function switchSpirit() {
  const next = relay(battle)
  if (!next) return
  const bond = pairArt(battle.companion, next.companion), gain = next.hp - battle.hp
  battle = next
  void arena.swap(() => {
    $('.combatScene .ally').className = 'actor ally a' + sprites[pets.indexOf(next.companion)]+' form'+next.form
  }, bond?.type, gain, hear)
  fightHud()
}
function battleSquare(b,weak) {
  if(b.bridge)return '<div class="sealGrid bellSeal">'+bars(weak)+'</div>'
  if(b.glaze) {
    const {source}=glazeWave(b)
    return '<div class="sealGrid silkSeal glazeSeal'+(b.exposed?' bare':'')+'">'+bars(source)+'<small>'+(b.exposed?'露胎 '+b.exposed:'釉甲 '+b.shell)+'</small></div>'
  }
  if(b.frost) {
    const {i,label,storm}=frostWind(b)
    return '<div class="sealGrid yearSeal'+(storm?' blizzard':'')+'"><b>'+hours[i]+'・'+label+'</b><small>爐火 '+b.heat+'/3</small></div>'
  }
  if(b.spring) {
    const {i,label,surge}=springWave(b)
    return '<div class="sealGrid yearSeal">'+(surge?'吞歲':'<b>'+terms[i]+'</b><small>'+label+'</small>')+'</div>'
  }
  if(b.furnace) return '<div class="sealGrid eclipse">'+(weak===8?'劍雨':elements[furnacePlan(b).final])+'</div>'
  if(b.quay) {
    const {origin,change}=whaleWave(b)
    return weak===8?'<div class="sealGrid eclipse">吞燈</div>':'<div class="sealGrid silkSeal">'+bars(compassGua[origin],change)+'</div>'
  }
  if(b.silk) {
    if(weak===8) return '<div class="sealGrid eclipse">斷錦</div>'
    const mask=b.warp^(weak-80)
    return '<div class="sealGrid silkSeal">'+bars(b.warp,mask)+'</div>'
  }
  if (b.lunar) {
    if (weak===8) return '<div class="sealGrid eclipse">黑潮</div>'
    const {start}=moonAttack(b)
    return '<div class="sealGrid moonRose">'+moonNames.map((name,i)=>'<span style="--n:'+i+'" class="'+(i===start?'lit':'')+'">'+moonDisc(i)+name+'</span>').join('')+'<strong aria-hidden="true">'+moonNames[start]+'</strong></div>'
  }
  if (b.rain) {
    if (weak===8) return '<div class="sealGrid eclipse">斷弦</div>'
    const {start,step,second}=rainAttack(b)
    return '<div class="sealGrid windRose melody"><strong>'+elements[start]+'</strong><span>'+flowLabel(step)+
      (second?' → '+flowLabel(second):'')+'</span><span>？</span></div>'
  }
  if (b.sand) return weak===8 ? '<div class="sealGrid eclipse">日蝕</div>' : bearingRose(false,false,bearingAttack(b).origin)
  if (b.wind) {
    const winds = [0,1,2].map(i=>seasons[forecast(b,i)] || '斷')
    return '<div class="sealGrid windRose"><span>風向預報</span><strong>' + winds.join(' › ') +
      '</strong><span>輪位・'+seasons[b.dial]+'</span></div>'
  }
  if (!b.marsh) return ''
  if (weak === 8) return '<div class="sealGrid eclipse" aria-hidden="true">吞月</div>'
  const {line,answer,mirror} = formation(b)
  return '<div class="sealGrid" aria-hidden="true">' + luo.map((n,i)=>
    n === answer ? '<b class="missing">?</b>' : line.includes(i) && (!mirror || n !== 5)
      ? '<b class="lit">' + n + '</b>' : '<b>·</b>').join('') + '</div>'
}
function fightHud() {
  const b = battle,
    [armor, skill, weak, power] = stance(b)
  const [art, effect] = arts[pets.indexOf(b.companion)]
  const gift=pairArt(b.companion,b.reserve?.companion)
  const burst = b.stagger === 2
  const borrow = burst && b.wind && forecast(b,1) >= 0
  const hint = b.orbit ? (meteorDue(b)?b.intercept?'已截星':'星雨將至':'一格 45°') : b.bridge ? (burst?'破勢 ×2':b.storm?'讀卦破招':'以'+gua[weak][1]+'破招') : b.glaze ? (b.exposed?'露胎 ×1.75':fireName(b.hot)+(kilnBurn(b)?'・灼 '+kilnBurn(b):'・破甲')) : b.frost ? (frostWind(b).storm?'暴雪・需兩火':'子丑寅卯辰巳午未申酉戌亥') : b.spring ? (weak===8?'合擊或契技':'春夏秋冬') : b.furnace ? (weak===8?'合擊或契技':'生退一，剋退二') : b.quay ? (weak===8?'合擊或契技':'變爻尋方') : b.silk ? (weak===8?'合擊或契技':'翻轉金線') : b.lunar ? (weak===8?'合擊或契技':'順時針進・逆時針退') : b.rain ? (weak===8?'合擊或契技':'木 火 土 金 水・生一剋二') : b.sand ? (weak===8 ? '合擊或契技' : '選方位卦') : borrow ? '借下道'+seasons[forecast(b,1)]+'風 ＋30 ×2' : burst ? '破勢！本回合傷害 ×2' : b.wind ? (weak===8 ? '合擊或契技' : '對準'+armor) : b.marsh ? (weak === 8 ? '合擊或契技' : '補上缺數') : b.machine ? (weak === 8 ? '用合擊或契技' : '依時辰破招') :
    b.sea ? '以' + elements[tideWeak(b)] + '剋' + elements[weak] : [, '以雷打斷', '以水洗去', , , '以火融化'][weak]
  const explain = (id,i) => {
    if (id === 8) return b.orbit && b.charge===3?'追星':b.frost && b.heat>=2?'燃火 ＋'+(b.charm===6?128:80):b.silk && b.spools===2?'雙梭 ＋46':b.lunar && b.swell===3?'滿潮 ＋40':b.link && burst ? '連攜 ＋'+b.link*8 : '消耗兩格'
    if (id === 9) return '＋55　×' + b.meds
    if (b.glaze) return gua[id-160][1]+'象'
    if (b.frost) return range(id-140)+' 時'
    if (b.spring) return longitude(id-110)+'°'
    if (b.furnace) return '生'+elements[relation(id-100)]+'剋'+elements[relation(id-95)]
    if (b.quay) return bearings[id-90]+'方'
    if (b.silk) return gua[id-80][1]
    if (b.lunar) return '第 '+(id-69)+' 相'
    if (b.rain) return '生'+elements[relation(id-60)]+'剋'+elements[relation(id-55)]
    if (b.sand) return bearings[id-50]+'方'
    if (b.wind) return ['不動','進一','進二','退一'][i] + (b.trail & (1<<((b.dial+i)%4)) ? ' ＋12' : '')
    if (b.marsh) return '補缺破陣'
    if (b.machine) return range(i*3) + ' 時'
    if (b.sea) return '剋' + elements[relation(i+5)]
    return ['傷害 ' + ((b.companion === 'bird' ? 24 + b.rank * 6 : 15) + b.bonus) + '・格擋','破炎甲','破霜甲','斷蓄勢'][i]
  }
  const due = omen(b)
  const warning = due ? `<small class="omen${due.ahead===1?' next':''}">${(due.half?'若已半血，':'')+(due.ahead===1?'下回合':'兩回合後')+due.name}，${b.frost?'留兩格爐火':b.rank?'備好合擊或契技':'留滿兩格靈力'}</small>` : ''
  const health = (name, n, max) =>
    `<div class="health"><b>${name}</b><small>${n} / ${max}</small><div><i style="width:${(100 * n) / max}%"></i></div></div>`
  $('#fightHud').innerHTML = `<div class="life">${health('沈硯'+(b.shield?' 盾'+b.shield:''), b.hp, 100)}
    <span>第 ${b.round + 1}${b.nightfall || b.deluge || b.gale || b.eclipse || b.storm || b.furnace || b.drought || b.whiteout || b.refire?' / '+b.limit:''} 回合</span>${health(b.enemyName, b.enemy, b.total)}</div>
    ${battleSquare(b,weak)}<div class="intent"><b>${armor}　·　${skill}</b>　傷害 ${burst ? 0 : power} <em>${hint}</em>${warning}</div>
    <div class="commands">
    ${(b.rank || b.peak || b.reserve) ? `<div class="artbar">
      ${b.peak ? '<strong>' + (burst ? '破勢 ×2' : '破勢 ' + b.stagger + '/2') + '</strong>' : ''}
      ${b.reserve ? btn('relay','換・' + petNames[pets.indexOf(b.reserve.companion)]+(gift?'・'+gift.name:''), 'relay','title="換獸並補一格靈力，每場限一次（8）'+(gift?'，'+gift.effect:'')+'"') : ''}
      ${b.rank ? btn('cast.15', '契技・' + art + (b.cooldown ? '　' + b.cooldown + ' 回合' : '<span>　' + effect + '</span>'),
        '', b.cooldown ? 'disabled' : '') : b.peak && !b.reserve ? '破招兩次，下回合攻擊加倍' : ''}
    </div>` : ''}
    ${b.koi?'<div class="koiBar">'+avatar(22)+'<span>'+(b.splash?'逐浪 ＋'+b.splash:'鯉 '+b.ripple+'/2')+'</span>'+
      ['strike','guard'].map((id,i)=>btn('koiArt.'+id,i?'潤澤':'逐浪','',b.ripple===2 && !b.splash?'':'disabled')).join('')+'</div>':''}
    <div class="feedback"><span>${b.style===1?'連'+b.combo+' ':''}${b.orbit?'星 '+b.charge+'/3　':b.harvest?'水 '+b.reservoir+'/3　':b.flight?'風 '+b.draft+'/2　':b.silk?'梭 '+b.spools+'/2　':b.lunar?'潮 '+b.swell+'/3　':''}靈力　${'◆'.repeat(b.chi) + '◇'.repeat(2 - b.chi)}</span><span role="status">${b.orbit && meteorDue(b) && !b.intercept?'星雨 −'+(b.nightfall?68:42):b.harvest && b.reservoir===3?'將溢堤！分洪或合擊':b.msg || (b.orbit?'破招集星，三星合擊':b.harvest?'兩格水可放流或分洪':b.flight?'風滿可合擊或收線':b.bridge?'對照中央卦象破招':b.glaze?'單招去甲，露胎時合擊':b.frost?'單招破招加火，合擊燃火':b.spring?(b.drought?'灼傷 6・四回吞歲':b.lotus?'半血後四回吞歲':'一季六格'):b.furnace?(b.hard?'灼傷 6・四回劍雨':'每四回合攔劍雨'):b.quay?'第五回合吞燈，半血變多爻':b.silk ? (b.highLoom?'每五回合斷錦，半血變多爻':'金線翻轉，初爻在最下方') : b.lunar ? (b.abyss?'半血倒推，每五回合黑潮':'滿三層合擊增傷 40、護盾 20') : b.rain ? (b.stage?'半血逆行・每六回合斷弦':'照五行順序，選最後落點') : b.sand ? '默契 ＋'+3*b.link+(b.cave?'・每五回合日蝕':'・選與來襲方位相符的卦') : b.wind ? (b.high ? '半血逆轉風向・每六回合斷線' : '對準來風，足跡使破招傷害 ＋12') : b.marsh ? (b.deep ? (b.crossing === '舟' ? '減傷 20' : '破招 ＋14') + '・每五回合吞月' : '落子補十五，兩次破招可破勢') : b.machine ? (b.core ? (b.valve === '火' ? '爐火 ＋12' : '引水減傷 16') + '・每四回合碎鐘' : '選擇鐘面時間所在的時辰') : b.sea ? '觀察鎖印，以相剋之術破鎖！' : '看準敵方架勢，用卦術破招！')}</span>${meteorDue(b) && b.charge>=2 && !b.intercept?btn('intercept','截星','repair','title="消耗兩星擋雨反擊"'):''}${b.harvest && b.reservoir>=2?btn('sluice','分洪','repair','title="水位歸零，盾 ＋52"'):''}${b.flight && b.draft===2?btn('reelKite','收線','repair','title="消耗兩道風勢，盾 ＋35"'):''}${b.tower && b.swell>=2 && !b.held?btn('guardPage','護卷','repair','title="消耗兩層潮力，盾 ＋32，擋本回合潮擊"'):''}${b.silk && b.spools===2?btn('mend','補衣','repair','title="回復 18 並獲 25 護盾，消耗兩梭，不耗回合"'):''}${b.light && !b.guarded?btn('guardLamp','守燈','repair','title="護盾 ＋'+12*b.light+'、靈力 ＋1，每隻一次"'):''}${b.bridge || !b.peak || b.glaze || b.frost || b.spring || b.furnace || b.quay || b.silk || b.lunar || b.rain || b.sand || b.machine ? btn('reviewList','錯題簿 '+reviewCount(),'reviewBattle'):''}${spar?btn('endSpar','離開演武'):btn('retreat', '撤離')}</div>
    <div class="spellbar">${moves(b)
      .map(([symbol, label, id], i) =>
        btn(
          'cast.' + id,
          `${b.glaze && id>=160 ? bars(id-160) : b.quay && id>=90 ? bars(compassGua[id-90]) : b.silk && id>=80 ? bars(id-80) : b.lunar && id>=70 ? moonDisc(id-70) : id >= 0 && id < 8 ? bars(id) : '<strong>' + (id === 8 ? ['狐','狼','龍','鳳','麟','虎','兔','鹿','鶴','龜','錦'][pets.indexOf(b.companion)] : symbol) + '</strong>'}<span>${label}<small>${explain(id,i)}</small></span>`,
          'spell skill' + i + (b.furnace && id>=100?' element'+(id-100):''),
          (id === 8 && b.chi < 2) || (id === 9 && (!b.meds || b.hp === 100)) ? 'disabled' : '',
        ),
      )
      .join('')}</div></div>`
}
function leaveBattle() {
  battle = null
  arena.leave()
  landscape()
  $('#duel').hidden = true
  field.hidden = false
  refresh()
  camera()
}
function cast(id) {
  if (!battle || animating) return
  const b = turn(battle, id, s.bond)
  if (!b) return
  const miss=missedLesson(battle,id)
  if (miss) {
    lastMiss=miss
    s[miss.field] |= 1<<miss.index
    storeGame()
  }
  animating = true
  battle = b
  const el = $('.combatScene')
  const shown = role => Number(el.querySelector('.' + role).className.match(/\ba(\d+)/)[1])
  const heard = voices(id, b, shown('ally'), shown('monster'))
  const staged = arena.play(id, b, part => hear(heard[part]))
  el.className = 'combatScene fx fx' + id + (b.received ? ' counter' : '') + (staged ? ' staged' : '')
  if (!staged) {
    $('#damage').textContent = b.damage ? '−' + b.damage : '＋' + b.gain
    hear(heard.hit)
    hear([...heard.back, ...heard.end], 0.35)
  }
  function settle() {
      if (b.enemy && b.hp) {
        fightHud()
        return
      }
      leaveBattle()
      if(b.orbit) {
        const won=starWin(s,b),i=pets.indexOf(b.companion)
        if(won) {
          storeGame()
          refresh()
          sound('bell')
        }
        const result=won?'第 '+b.round+' 回合，'+petNames[i]+'叼回了半張票。觀星 '+s.orbit.levels[i]+'/3。'+(s.orbit.levels[i]===2?'已能在星器與靈修選擇專長。':''):
          b.expired?'還差 '+b.enemy+' 點傷害。趁破勢合擊，星雨回合先截星。':'單招破招能集星，留兩星在第三回合擋下星雨。'
        return show('orbitResult',won?'雲海開了':b.expired?'星舟已遠':'失了航向',skyView+'<p>'+result+'</p>'+
          actions(won?['to.ferryman','交還船票']:['orbitReady.'+Number(b.nightfall),'重試'],['orbitGear','星器與靈修'],['starStudy','星舟定向'],['close','回天衡臺']),'星渡　／　'+(b.nightfall?'長夜':'巡天'))
      }
      if(b.harvest) {
        const won=harvestWin(s,b),i=pets.indexOf(b.companion)
        if(won) {
          storeGame()
          refresh()
          sound('bell')
        }
        let result
        if(won)result='第 '+b.round+' 回合，'+petNames[i]+'在穀堆裡翻出一冊借據。馭水 '+s.harvest.levels[i]+'/3。'
        else if(b.expired) {
          result='還差 '+b.enemy+' 點傷害。'+(b.tool===3?'金穗鈴已裝備。':'到水車工坊換上金穗鈴。')+'連續破招兩次，在破勢時合擊放流。'
          if(b.irrigation<3)result+='也可先用普通練習提升'+petNames[i]+'的馭水。'
        } else {
          result='水位到三格就要分洪或合擊。'
          if(!(s.harvest.found & 1))result+='先通木輪渠取得蓑衣。'
          else if(b.tool!==1)result+='換上蓑衣，開場多 48 盾。'
          else if(s.harvest.study!==31)result+='答完五行引渠五題，開場再加 24 盾。'
          else result+='分洪不耗回合，放水後還能破招。'
        }
        return show('grainResult',won?'倉門開了':b.expired?'洪水封路':'水漫稻田',
          harvestView+'<p>'+result+'</p>'+
          actions(won?['to.keeper','把借據交給阿禾']:['harvestReady.'+Number(b.deluge),'重試'],['harvestGear','水車工坊'],['reviewList','錯題簿'],['close','回田裡']),'千穗原　／　'+(b.deluge?'決堤':'守倉'))
      }
      if(b.flight) {
        const won=flightWin(s,b),i=pets.indexOf(b.companion)
        if(won)storeGame()
        return show('flightResult',won?'紅線鬆開了':b.expired?'風停了':'燕尾墜入雲中',
          galeView+'<p>'+(won?'第 '+b.round+' 回合，'+petNames[i]+'銜住斷線。馭風 '+s.flight.levels[i]+'/3。':b.expired?'還差 '+b.enemy+' 點傷害。繫上燕羽，趁破勢俯衝。':'先帶竹骨練習，順轉九十度走兩格，對向走四格。')+'</p>'+
          actions(won?['flightChoice','拉動鳶線']:['flightReady.'+Number(b.gale),'重試'],['flightMap','回峽谷'],['flightGear','換裝'],['windStudy','轉向課']),'風鳶峽　／　'+(b.gale?'逆風':'雲端'))
      }
      if(b.tower) {
        const won=towerWin(s,b),i=pets.indexOf(b.companion)
        if(won)storeGame()
        return show('towerResult',won?'無舟翻開封頁':b.expired?'月影已盡':'潮水漫過橋面',
          '<p>'+(won?'第 '+b.round+' 回合，'+petNames[i]+'把散落的書頁推到你身旁。習潮 '+s.tower.levels[i]+'/3。':b.expired?'還差 '+b.enemy+' 點傷害。換上潮聲硯，先在守卷戰提升習潮，再趁破勢合擊。':'半血後改為逆轉。看準亮起的月相，依照提示進退。')+'</p>'+
          actions(won?['towerChoice','翻到末頁']:['towerReady.'+Number(b.eclipse),'重試'],['towerMap','回書樓'],['towerGear','更換器物'],['reviewList','錯題簿']),'月汐書樓　／　'+(b.eclipse?'蝕月':'守卷'))
      }
      if(b.bridge) {
        const won=bridgeWin(s,b)
        if(won)storeGame()
        return show('bridgeResult',won?'照溪收翅':b.expired?'驟雨封橋':'退回柳岸',
          '<p>'+(won?petNames[pets.indexOf(b.companion)]+'與'+bellTitle()+'共鳴。第 '+b.round+' 回合，水中的燈終於浮上來了。':b.expired?'還差 '+b.enemy+' 點傷害。試試驚雷鈴配金桂結，或先打守橋戰學會鈴音。':'水破炎甲，火破霜甲，雷打斷蓄勢。破勢時試試合擊。')+'</p>'+
          actions(won?['bridgeChoice','查看橋下']:['bridgeReady.'+Number(b.storm),'再試一次'],['bridgeMap','回螢橋'],['bellGear','比較鈴飾'],['reviewList','錯題簿']),'螢橋溪　／　'+(b.storm?'驟雨':'守橋'))
      }
      if (spar) return show('sparResult',b.hp?'燈火重明':'再試一陣',
        '<div class="pairScene cavern">'+avatar(petId())+avatar(sprites[pets.indexOf(s.reserve)])+'</div>'+
        '<p>第 '+b.round+' 回合　·　剩餘氣血 '+b.hp+'　·　待複習 '+reviewCount()+' 題</p>'+
        '<small>再戰沿用這組搭檔。更換搭檔或回首頁會清除本次演武的錯題。</small>'+
        actions(['fight','再戰一次'],['endSpar','換搭檔'],['reviewList','錯題簿'],['home','回首頁']),'傳承書院　／　獨立演武')
      if (!b.hp) {
        const idle=idlePearls(s)
        talk(
          sprites[pets.indexOf(b.companion)],
          '先退一步',
          petNames[pets.indexOf(b.companion)] + (b.expired?(b.refire?'陪你等到封窯。':b.whiteout?'陪你等到了天明。':b.drought?'陪你等到湖水乾涸。':'陪你等到爐火熄滅。'):'替你擋下最後一擊。') + (b.glaze?'陰陽互換要換每條線，上下倒讀只換首尾。先用單招破甲，露胎再合擊。怕灼傷可換文火或雨過袍。':b.frost?'對望六格，順四往前、逆四往後。暴雪時留兩火，不足可穿雪貂裘減傷。':b.spring?'沿春夏秋冬選同一位置的節氣。破招兩次後用逐浪增傷，吞歲時留合擊或契技。':b.furnace?'換上鳴泉、選逐鋒，連續三招逆推，第四招合擊。已通過的層數會保留。':b.quay?'翻轉金爻，選同形的方位卦。先用守燈護身，每五回合保留合擊或契技。':b.silk ? '金色的實線改成斷線，斷線改成實線。兩梭可補衣或留給合擊。每五回合攔下斷錦。' : b.lunar ? '順時針進、逆時針退。潮力蓄滿時合擊可獲護盾。澗墨每五回合出黑潮。' : b.rain ? '木火土金水，生走一步，剋走兩步。逆行就往回數。琴鶴每六回合斷弦，留好合擊。' : b.sand ? '看方位盤，順轉九十度走兩格，對向走四格。每五回合用合擊或契技擋日蝕。' : b.wind ? '招式大字是落點，選擇和來風相同的季節。每六回合用合擊或契技擋下斷線。' : b.marsh ? '缺陣補十五，照鏡補十。第五回合前留好合擊或契技。' : b.machine ? '先看時間，再用對應的地支破招。晷明每四回合的碎鐘要靠合擊或契技擋下。' : b.peak ? '暴雪時架勢會變快。破招兩次，下一回合合擊就能打出雙倍傷害。' : b.sea ? '留意鎖上的五行，每回合用相剋的招式破開它。' : '看清墨狼的架勢，破招就能讓牠停手。藥和氣血都已補滿。')
            + (idle?'　還有 '+idle+' 顆潮珠，可以先培育靈獸。':''),
          ['fight', '再戰一次'],
          ...(idle?[['spirits','培育靈獸']]:[]),
          ['close', '回去整備'],
        )
        return
      }
      if (awaken(s,b)) newAwakening = petNames[pets.indexOf(b.companion)]
      if (b.glaze) return glazeWon(b)
      if (b.frost) return frostWon(b)
      if (b.spring) return springWon(b)
      if (b.furnace) return floorVictory(b)
      if (b.quay) {
        s.victories++
        const l=s.lamps
        l.won=true
        if(!l.best || b.round<l.best) l.best=b.round
        const gain=deepen(s)
        storeGame()
        refresh()
        sound('bell')
        if(!l.end) return lastCrossing()
        return talk(20,'載燈歸來',b.round+' 回合，潮珠 ＋1。'+(gain?'搭檔默契 ＋1。':''),['fight','再戰'],['lampLog','歸燈簿'],['close','收起'])
      }
      if (b.silk) {
        s.victories++
        s.silk=Math.max(s.silk,b.highLoom?3:2)
        const best=b.highLoom && (!s.silkBest || b.round<s.silkBest)
        if(best) s.silkBest=b.round
        const gain=deepen(s)?'　搭檔默契升至 '+s.links[duoIndex(s)]+' 星。':''
        storeGame()
        refresh()
        sound('bell')
        if(!b.highLoom) return talk(6,'掌心的結','線偶垂下雙手，攤開掌心。兩個結，一長一短。阿織笑著抽了一下。「小時候她睡不著，總要這樣拉我袖子。」潮珠 ＋1。'+gain,
          ['ascendLoom','循線登臺'],['ribbonsHall','繫錦帶'],['close','留下來'])
        return talk(19,'藏在經緯間','緋梭把剪刀放下。細聽，織機那邊也有人屏住呼吸。　'+b.round+' 回合，潮珠 ＋1。'+(best?'刷新紀錄！':'')+gain,
          s.silkEnd?['fight','再戰']:['track','走近織機'],['to.loom3','查看反面繡'],['close','自由探索'])
      }
      if (b.lunar) {
        s.victories++
        s.moon=Math.max(s.moon,b.abyss?3:2)
        const best=b.abyss && (!s.moonBest || b.round<s.moonBest)
        if (best) s.moonBest=b.round
        const gain=deepen(s)?'　搭檔默契升至 '+s.links[duoIndex(s)]+' 星。':''
        storeGame()
        refresh()
        sound('bell')
        if (!b.abyss) return talk(6,'潮水退後','青禾把手伸進水牆。有人從另一頭，輕輕拉了她的小指。潮珠 ＋1。'+gain,
          ['diveMoon','牽手潛入海底'],['close','留在岸上'])
        return talk(18,'背上的燈火','澗墨鬆開前爪。千家萬戶的燈，都亮在牠的甲縫裡。　'+b.round+' 回合，潮珠 ＋1。'+(best?'刷新紀錄！':'')+gain,
          s.moonEnd?['fight','再戰']:['track','去月門'],['to.dialMoon3','尋訪沉鐘'],['close','自由探索'])
      }
      if (b.rain) {
        s.victories++
        s.rain=Math.max(s.rain,b.stage?3:2)
        const best=b.stage && (!s.rainBest || b.round<s.rainBest)
        if (best) s.rainBest=b.round
        const gain=deepen(s)?'　搭檔默契升至 '+s.links[duoIndex(s)]+' 星。':''
        storeGame()
        refresh()
        sound('bell')
        if (!b.stage) return talk(16,'鐘裡的空衣裳','雨傀倒下來，地上只剩一件空蓑衣。岑絮摸著袖口的補丁：「這一針歪了。爹出門那天，我縫的。」潮珠 ＋1。'+gain,
          ['toStage','攜蓑衣登臺'],['bonds','尋訪雙鈴'],['close','留在坪上'])
        return talk(17,'空弦',(s.rainEnd?'弦歌收起長羽。':'「我替他守了十年。」白鶴把喙伸進蓑衣的破口，牽出一條琴弦。「今夜，由你們決定要不要讓雨停。」')+
          '　'+b.round+' 回合，潮珠 ＋1。'+(best?'寫下最佳紀錄！':'')+gain,
          s.rainEnd?['fight','再戰']:['track','去留聲琴'],['duos','同行譜'],['close','探索琴臺'])
      }
      if (b.sand) {
        s.victories++
        s.sand=Math.max(s.sand,b.cave?3:2)
        const best=b.cave && (!s.sandBest || b.round<s.sandBest)
        if (best) s.sandBest=b.round
        const gain=deepen(s)?'　搭檔默契升至 '+s.links[duoIndex(s)]+' 星。':''
        storeGame()
        refresh()
        sound('bell')
        if (!b.cave) return talk(16,'沙影散盡','沙塵底下露出一行小腳印。「是我的。爹帶我來這兒那年，我才七歲。」潮珠 ＋1。'+gain,
          ['toCave','沿腳印進入千燈窟'],['close','留在驛站'])
        return talk(15,'第九盞燈', (s.sandEnd?'星砂向你低下了頭。':'鹿角的燈一盞盞熄滅。最後一盞裡站著一個小女孩，手裡攥著父親的衣角。岑絮伸出手，掌心終於有了影子。')+
          '　'+b.round+' 回合，潮珠 ＋1。'+(best?'寫下最佳紀錄！':'')+gain,
          s.sandEnd?['fight','再戰星砂']:['track','去日輪'],['duos','看同行譜'],['close','探索千燈窟'])
      }
      if (b.wind) {
        s.victories++
        const best = b.high && (!s.windBest || b.round < s.windBest)
        if (best) s.windBest = b.round
        s.wind = Math.max(s.wind,b.high ? 3 : 2)
        storeGame()
        refresh()
        sound('bell')
        if (!b.high) return talk(14,'橋上的兔耳','紙鳶靈化成一截白線。你順線望去，一雙雪白的耳朵在月下抖了抖。潮珠 ＋1。',
          ['ascendWind','踏上懸歲臺'],['close','留在谷裡'])
        return talk(13,'第二十五封信', (s.windEnd ? '望舒把線交還給你。' : '「我等了二十四年，終於等到回信了。」望舒鬆開爪。阿衡在空白的紙鳶上寫了一個「娘」字，把自己的指印按在母親的指印旁。') +
          '　'+b.round+' 回合，潮珠 ＋1。'+(best ? '寫下最佳紀錄！' : ''),
          s.windEnd ? ['fight','再戰望舒'] : ['track','去天輪'],['spirits','培育靈獸'],['close','留在臺上'])
      }
      if (b.marsh) {
        s.victories++
        const best = b.deep && (!s.recordTurns || b.round < s.recordTurns)
        if (best) s.recordTurns = b.round
        s.mist = Math.max(s.mist,b.deep ? 3 : 2)
        storeGame()
        refresh()
        sound('bell')
        if (!b.deep) return talk(11,'霧開見橋','橋上的影子沉入水底。倒映在水面的，竟是一座燈火通明的庭院。　潮珠 ＋1。',
          ['dive','循光進入沉玉庭'],['close','留在岸邊'])
        return talk(11,'水中月碎','照影低下頭。門後傳來兩聲短、三聲長的敲擊。阿荇丟下槳，抬手敲回去。　' +
          b.round + ' 回合，潮珠 ＋1。' + (best ? '寫下最佳紀錄！' : ''),
          s.marshEnd ? ['fight','再戰一次'] : ['track','去月門'],['spirits','培育靈獸'],['close','再看看'])
      }
      if (b.machine) {
        s.victories++
        const record = b.core && (!s.best || b.round < s.best)
        if (record) s.best = b.round
        s.clock = Math.max(s.clock,b.core ? 3 : 2)
        storeGame()
        refresh()
        sound('bell')
        if (!b.core) return talk(10,'鐘樓下的機房','銅衛放下前足，露出一道暗門。牠體內的齒輪，全都少了一齒。　潮珠 ＋1。',
          ['descend','進入藏鐘室'],['close','暫留城裡'])
        return talk(10,'發條落地','「我把明天藏在肚子裡，藏得太久，都忘記天亮是什麼顏色了。」　' + b.round +
          ' 回合，潮珠 ＋1。' + (record ? '寫下最佳紀錄！' : ''),
          s.cityEnd ? ['fight','再戰一次'] : ['track','去敲百工鐘'],['spirits','培育靈獸'],['close','再走走'])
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
      if (!again && !official) $('.sheet .choices').insertAdjacentHTML('afterend', btn('travelDesk','替這段旅程留一份備份　›','line wide'))
  }
  const finish=()=>{
    animating=false
    el.className='combatScene'
    if (miss?.field==='review') {
      afterReplay=settle
      replay()
    } else settle()
  }
  if (staged) void staged.then(finish)
  else setTimeout(finish,reduced.matches ? 90 : 740)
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
// Where each course comes in useful, in the order of the journey.
const courseUse={trial:'點亮八印',bellLesson:'卷一',phases:'卷二',chart:'卷三',hours:'卷四',square:'卷五',terms:'卷六',directions:'卷七',moonStudy:'卷九',silkStudy:'卷十',
  lampLesson:'歸燈夜',forgeStudy:'劍爐篇',springStudy:'借春',watchLesson:'雪驛',reflectionLesson:'聽瓷',grainStudy:'千穗原',starStudy:'天衡臺'}
function academy() {
  const all=[...studyCourses(),['windStudy','風鳶轉向',countBits(s.flight.lesson),8]]
  const course=id=>{
    const [cmd,name,n,total]=all.find(([cmd])=>cmd===id)
    return [cmd,name,(courseUse[id] || '風鳶峽')+'　'+n+' / '+total,n/total]
  }
  const side=['windStudy','lampLesson','forgeStudy','springStudy','watchLesson','reflectionLesson','grainStudy','starStudy'].map(course)
  show('academy', '傳承書院', `
    <div class="studyIntro">${avatar(5)}<p>「會看山水，就會讀卦。先跟我學三課，再到村裡試試。」<small>晏師父</small></p></div>
    <h3>入門三課</h3>
    ${lessons.map(({ name, image, prompt }, i) => btn('lesson.' + i,
      bars(image) + '<span>' + name + '<small>' + prompt + '</small></span>' +
      (s.lessons.includes(i) ? '已修習' : '入課') + icon('arrow'), 'course')).join('')}
    <small>修習 ${s.lessons.length}&nbsp;/&nbsp;3　·　${s.lessons.length === 3 ? '已領悟「靜心」，開戰靈力 ＋1。' : '完成三課可領悟「靜心」，開戰靈力 ＋1。'}</small>
    <h3>正篇用得到</h3>
    ${tiles(...['trial','bellLesson','phases','chart','hours','square','terms','directions'].map(course),['practiceRain.0','引水入弦','卷八　順逆四題'],...['moonStudy','silkStudy'].map(course))}
    <details class="tactic"${books().length || side.some(([,,,share])=>share)?' open':''}><summary>別卷用得到　·　${side.length} 門</summary>${tiles(...side)}</details>
    <h3>複習與查閱</h3>
    ${tiles(['studyPlan','我的修習清單','已選 '+s.plan.length+' / 3'],['reviewList','錯題簿',reviewCount()+' 題待訂正'],['index','知識索引','卦象、五行、節氣'],
      ['timeTable','地支時盤','時辰對照'],['sourceList','出處手札','校對 '+countBits(s.tower.study)+' / 8'],!play && ['spar','八方演武','試用六組搭檔專技'])}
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
  (n) => '淬金　每次攻擊 ＋' + (3 + n*2),
  (n) => '虎嘯　單招破陣傷害 ＋' + (5 + n*3),
  (n) => '月華　契技傷害 ' + (26+n*6) + '，兼顧回復與蓄力',
  (n) => '燃犀　契技傷害 '+(37+n*6)+'，擊破架勢並補藥',
  n => '羽幕　契技傷害 '+(33+n*6)+'，護盾至少 30，回靈一格',
  n => '負城　契技傷害 '+(29+n*6)+'，破勢並使護盾至少 '+(25+n*5),
  n => '飛梭　契技傷害 '+(35+n*6)+'，回復 18 氣血並補滿靈力',
]
// All spirits at the top, the picked one in full below.
function spirits(i = Math.max(0,pets.indexOf(s.companion))) {
  const id = pets[i], rank = s.ranks[i]
  const available = availablePet(s,id)
  const current = available && s.companion === id
  const locked = ['向晏師父借鏡，在村西南的泉眼解印。','完成卷一並點亮八印。','渡海解開五行鎖，完成卷二。','登上觀星臺，完成卷三。','解開百工城的迴圈，完成卷四。','在霧隱澤決定石橋的命運。','在懸歲臺決定家書的去向。','決定千燈窟的引路人去向。','在懸琴臺決定琴聲去向。','在潮下城決定信的去向。','前往雲錦臺決定小滿的未來。'][i]
  const desc = ['追螢 ' + s.lights + ' / 3' + (s.lights === 3 ? '　雙音鈴・開戰靈力 ＋1' : '　到迴音林尋找流螢'),
    '八卦試煉 ' + s.seals + ' / 8', '潮音洲的守渡龍','信羽 ' + herbsCount(s.feathers) + ' / 3','百工城的守鐘麒麟','霧隱澤的守橋翼虎','懸歲臺的月兔信差','照亮沙海的燈鹿','替人守聲的琴鶴','背負千家燈火的玄龜','穿梭織錦兩面的錦靈'][i]
  const card = `<div class="companion${current ? ' following' : ''}">${avatar(sprites[i],'form'+s.forge.forms[i])}<div>
    <h3>${['鈴狐・小白','墨狼','潮龍・澄瀾','雪鳳・霜翎','時麟・晷明','翼虎・照影','月兔・望舒','燈鹿・星砂','琴鶴・弦歌','玄龜・澗墨','錦靈・緋梭'][i]}${current ? '<small>同行中</small>' : s.reserve === id ? '<small>後援</small>' : ''}</h3>
    ${available ? '<div class="rank">' + '◆'.repeat(rank) + '◇'.repeat(3-rank) + '　' + ['初契','相知','守望','共鳴'][rank] + '</div>' : ''}
    <p>${available ? growth[i](rank) : locked}</p>
    <small>${whole(desc)}</small></div></div>
  ${tiles(available && !current && [i === 1 ? 'swap' : 'invite.' + id,'邀' + petNames[i] + '同行',s.chase ? '暫停追螢' : '換下' + allyName()],
    available && !current && rank && ['support.' + id,s.reserve === id ? '撤下後援' : '設為後援','每場可換一次'],
    current && rank < 3 && ['train','培育','潮珠 × 1',0,pearls(s) ? '' : 'disabled'],
    rank >= 2 && ['talent.' + i + '.1','銳鋒 ＋8','增加傷害',0,'aria-pressed="' + (s.paths[i] === 1) + '"'],
    rank >= 2 && ['talent.' + i + '.2','堅守 −6','減少受傷',0,'aria-pressed="' + (s.paths[i] === 2) + '"'],
    available && s.forge.met && ['ascendPet.'+i,'進化',forms[s.forge.forms[i]]],
    available && s.silkEnd && ['lampLog','守燈',countBits(s.lamps.marks[i])+' / 3'],
    available && s.wind && ['notebook','足跡',seasons.filter((_,j)=>s.trails[i] & (1<<j)).join('')||'尚未尋訪'])}
  ${rules([rank ? '契技' : '一階解鎖',arts[i].join('　')],
    current && rank < 3 && ['下階',growth[i](rank+1)],
    rank === 3 && ['覺醒',s.awakened.includes(id) ? '契技冷卻縮短一回合。' : '用契技給敵人最後一擊，就能覺醒。'],
    s.bridge.marks[i] && ['螢橋共鳴',bells.filter((_,n)=>s.bridge.marks[i] & (1<<n)).map(row=>row[1]).join('、')],
    s.wefts[i] && ['錦帶',['','赤緯','青經'][s.wefts[i]]],
    s.forge.spring.care.includes(i) && ['共養','單招破招 ＋'+3*s.forge.spring.care.filter(n=>n===i).length+'。'],
    s.tower.levels[i] && ['習潮',s.tower.levels[i]+' / 3。破招與合擊 ＋'+(4*s.tower.levels[i])+'。'],
    s.flight.levels[i] && ['馭風',s.flight.levels[i]+' / 3。風鳶峽中破招與合擊 ＋'+(5*s.flight.levels[i])+'。'],
    s.harvest.levels[i] && ['馭水',s.harvest.levels[i]+' / 3。千穗原破招與合擊 ＋'+(6*s.harvest.levels[i])+'。'],
    s.orbit.levels[i] && ['觀星',s.orbit.levels[i]+' / 3'+['','。攬月','。逐日'][s.orbit.arts[i]]+'。'])}`
  show('spirits', '靈獸閣', `
    <div class="beasts">${pets.map((pet,n) => {
      const state = !availablePet(s,pet) ? '未結契' : s.companion === pet ? '同行' : s.reserve === pet ? '後援' : ''
      return btn('beast.'+n,avatar(sprites[n],'form'+s.forge.forms[n])+'<b>'+petNames[n]+'</b>'+(state?'<small>'+state+'</small>':''),
        availablePet(s,pet) ? '' : 'missing','aria-pressed="'+(n === i)+'"')
    }).join('')}</div>
    ${card}
    <h3>潮珠 × ${pearls(s)}</h3>
    ${rules(['潮珠','勝戰、完成修習或尋回信羽、城中回聲都能獲得。一珠升一階。'],['一階','可施展契技，也可設為後援。再升階會提高契技傷害。'],
      ['後援','戰鬥按 8 或點換獸，每場一次。補一格靈力，並立即可用新契技。'],['二階','可自由切換銳鋒增傷或堅守減傷。'])}
    <h3>器物與默契</h3>
    ${tiles(['ribbonsHall','靈獸織坊','繫上錦帶'],['bonds','雙鈴記','小白與星砂　'+countBits(s.ties)+' / 2'],['duos','靈獸同行譜','搭檔默契與後援'],
      s.fox && ['bellGear','螢橋鈴飾',bellTitle()],
      s.tower.found && ['towerGear','書樓器物',allyName()+'　習潮 '+s.tower.levels[pets.indexOf(s.companion)]+' / 3'],
      s.forge.spring.origin && ['koiHouse','育鯉池','歲鯉 '+koiRank(s.forge.spring)+' 階'],
      s.forge.frost.origin && ['snowCamp','雪地習藝',allyName()+'　足印 '+s.forge.frost.tracks[pets.indexOf(s.companion)]+' / 3'],
      s.forge.glaze.origin && ['glazeStudio','描釉',allyName()+'　'+dyes[s.forge.glaze.dyes[pets.indexOf(s.companion)]][0]])}
    ${!wolfReady(s) ? btn('trial','挑戰八卦試煉','line wide') : ''}
    ${actions(s.fox ? ['party','選擇結繩'] : ['start','尋找小白'],['phases','修習五行'])}`, '天機　／　山靈契約')
}
function medals() {
  const all=badges(s).map(([name,earned,hint,kind='正篇'],i)=>({name,earned,hint,kind,i})), won=all.filter(b=>b.earned)
  const left=['正篇','修習','靈獸','支線'].map(kind=>[kind,all.filter(b=>b.kind===kind && !b.earned)]).filter(([,list])=>list.length)
  show('medals','旅人印記',(won.length
    ? '<p>已得 '+won.length+' / '+all.length+'。點一枚印記，把稱號掛在會員檔案上。再點一次可卸下。</p>'+
      tiles(...won.map(({name,hint,i})=>['title.'+i,'<b>'+name+'</b>',s.title===name?'佩戴中':hint,0,'aria-pressed="'+(s.title===name)+'"']))
    : '<p>還沒有印記。每一枚的取得方法都寫在下面。</p>')+
    left.map(([kind,list],i)=>`<details class="tactic goals"${!won.length && !i?' open':''}><summary>${kind}<small>尚缺 ${list.length} 枚</small></summary><ul>${
      list.map(({name,hint})=>'<li><b>'+name+'</b>'+hint+'</li>').join('')}</ul></details>`).join('')+
    actions(['profile','回會員中心']),'會員中心　／　印記簿')
}
function about() {
  show('about', '關於天機', `
    <small>《天機》V1.0</small>
    <p>渡口有一口鐘。百年前，它聽三代人商量一條河的去向。百年後，山裡的狼偷走了它的聲音。</p>
    <p>《照夜行》從這個夜晚開始。你可以帶著白狐進林尋聲，或是翻開《渡川》，親自做出當年改變渡口的六次抉擇。兩篇都能獨立遊玩。</p>
    <p>白鷺銜走的燈，最後落在了哪裡？先到螢橋溪找回三聲鈴，再跟著紙船夜渡月汐書樓。</p>
    ${actions(['sourceList','查閱出處'],['credits','素材與製作'])}
    <p>卷二《潮音洲》接著那一聲鐘響。讀一封舊信，替曾經是渡船的潮龍解開五行鎖。從山海誌能查看各地圖的故事與探索進度。</p>
    <p>卷三《星落關》裡，七個人消失在雪夜。找到三片信羽，或許就能聽見他們自己的說法。</p>
    <p>卷四《百工城》在同一個黃昏醒來三百次。轉動日晷，拼出織匠父女的故事，再到藏鐘室問問守鐘麒麟。</p>
    <p>卷五《霧隱澤》循暗河尋找守橋人。拼合洛書石拓，到沉玉庭與翼虎照影對陣。</p>
    <p>卷六《棲風谷》跟著紙鳶找回家書。四季交替之間，聽月兔說完信裡沒寫的事。</p>
    <p>卷七《流沙驛》提燈走進千燈窟。轉鏡引光，尋找石壁上消失的八個名字。</p>
    <p>卷八《聽雨坪》沿五行引水，聽琴鶴弦歌保管了十年的一句話。</p>
    <p>卷九《望潮港》帶著明天的信，跟青禾潛入一座沉沒的城。</p>
    <p>卷十《丹楓里》跟著阿織追一縷紅線。三百夜過去，還有人在織錦背後等她。</p>
    <p>外傳《歸燈夜》從一張回鄉船票開始。隨靈獸夜訪三位故人，找出沈硯父親最後一次出船的緣由。</p>
    <p>《聽瓷》拆開一件來自白松驛的包裹，替陶師補好碎瓷，聽聽龍守著的那句話。</p>
    <p>《雪驛》跟阿苓踏入第一場雪。救回驛路上的旅人，追著鈴聲找到鏡雪湖。</p>
    <p>《借春》來到一座沒有秋冬的水鄉。循節氣找回歲籽，替一對母女捎信。</p>
    <p>《劍爐篇》沿船槳上一道劍痕登上寒鐵關。跟陸九學藝，在逆火劍爐裡決定這把劍的去向。</p>
    ${orbitLink()}${harvestLink()}${flightLink()}${towerLink()}
    ${bridgeLink()}
    ${btn('glazeGate','新篇　·　柿雨窯聽瓷　›','glazeLink wide')}
    ${btn('frostGate','雪驛　·　白松驛尋人　›','frostLink wide')}
    ${btn('springGate','借春　·　桃溪埠　›','springLink wide')}
    ${btn('forgeGate','劍爐篇　·　寒鐵關　›','forgeLink wide')}
    ${btn('lampGate','外傳　／　歸燈夜　›','nightLink wide')}
    <p>在傳承書院練習辨卦、五行、觀星、十二時辰、洛書九宮、二十四節氣與月相。</p>
    <p>路上見到的卦象會收進圖鑑，也可以把自己的理解寫進手記。</p>
    <small>天機是單人冒險與傳統文化學習空間。故事借用八卦意象，不預測個人命運。進度預設留在此瀏覽器，可自行備份或以信匣轉移。</small>
    ${actions(['school', '挑選篇章'], ['academy', '進入書院'])}`, '天機　／　守鐘人的故事')
}
const faces = [[0, '沈硯'], [4, '小白'], [6, '青禾'], [5, '晏師父'], [7, '墨狼'], [8, '澄瀾'], [9, '霜翎'], [10, '晷明'], [11, '照影'], [13, '望舒'], [15, '星砂'], [17, '弦歌'], [18, '澗墨'], [19, '緋梭']]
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
// The bell of 渡川 in its night, drawn after that game's own opening sheet
const ferryArt = `<svg viewBox="0 0 640 360" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false">
  <defs><linearGradient id="ferrySky" x2="0" y2="1"><stop stop-color="#0c1722"/><stop offset=".7" stop-color="#2a4d59"/></linearGradient>
  <linearGradient id="ferryBell"><stop stop-color="#9a8a55"/><stop offset=".2" stop-color="#5d6a4d"/><stop offset=".6" stop-color="#33473f"/><stop offset="1" stop-color="#1b2a2b"/></linearGradient>
  <radialGradient id="ferryLamp"><stop stop-color="#ffc877" stop-opacity=".8"/><stop offset="1" stop-color="#f0a04c" stop-opacity="0"/></radialGradient></defs>
  <path fill="url(#ferrySky)" d="M0 0H640V240H0Z"/>
  <g fill="#f4e7c6"><circle cx="588" cy="42" r="38" opacity=".08"/><circle cx="588" cy="42" r="27" opacity=".1"/><circle cx="588" cy="42" r="17"/></g>
  <path fill="#294a57" d="M0 190L50 152 84 176 140 128 196 172 252 142 306 180 368 134 428 176 490 132 560 172 640 136V240H0Z"/>
  <path fill="#1d3944" d="M0 206L80 172 150 200 232 166 320 204 410 178 500 204 590 176 640 196V240H0Z"/>
  <path fill="#12262e" d="M0 216Q180 204 340 212T640 208V232H0Z"/><path fill="#1c3b46" d="M0 226H640V330H0Z"/>
  <circle cx="352" cy="192" r="34" fill="url(#ferryLamp)"/><path fill="#ffd68e" stroke="#0e1b20" stroke-width="1.6" d="M352 213V197M346 181H358V197H346Z"/>
  <g fill="none" stroke-linecap="round" stroke-width="2.6"><path stroke="#f4e7c6" opacity=".5" d="M376 240h34M368 252h48M382 264h26M364 278h54M380 292h30"/>
  <path stroke="#f3ae5c" opacity=".8" d="M344 238h18M340 249h26M346 260h14M338 272h30"/><path stroke="#6d98a0" opacity=".4" d="M40 246h60M150 262h70M250 250h50M70 288h80M210 296h60M440 254h30"/></g>
  <path fill="#0d1a1f" d="M0 318Q140 300 320 310T640 292V360H0Z"/>
  <g fill="none" stroke="#0a1317" stroke-linecap="round"><path stroke-width="12" d="M472 322V92M618 322V92"/><path stroke-width="7" d="M462 126H628"/></g>
  <path fill="#0a1317" d="M448 92Q545 70 642 92L639 104Q545 84 451 104Z"/>
  <path fill="none" stroke="#6b6b46" stroke-width="4.5" d="M545 126V142M537 146Q535 134 545 132T553 146"/>
  <path fill="url(#ferryBell)" d="M499 280Q509 262 510 213Q511 147 545 144Q579 147 580 213Q581 262 591 280Q545 290 499 280Z"/>
  <g fill="none" stroke="#c3a75f"><path stroke-width="1.8" opacity=".8" d="M510 213Q545 221 580 213M508 242Q545 251 582 242M501 274Q545 284 589 274M514 180Q545 187 576 180"/>
  <path stroke="#d2b66b" stroke-width="5" stroke-linecap="round" d="M522 192h.1M532 194h.1M522 203h.1M532 205h.1M558 194h.1M568 192h.1M558 205h.1M568 203h.1"/><circle cx="545" cy="258" r="6.5" stroke="#e2c67b" stroke-width="2"/></g>
</svg>`
const ferryCard = () => `<div class="ferryCard">${ferryArt}<h3>渡川・前傳</h3>
  <p>鐘聲尚在的年代。化身渡口的鐘，聽三代人的心願，六次抉擇改寫兩岸風景。獨立雙卷存檔。</p>
  ${classic ? `<a href="${classic}" class="asbtn primary">進入《渡川》</a>` : '<small>單檔版僅收錄《照夜行》。完整專案保留《渡川》入口。</small>'}
  ${btn('river', '尋找三代人的手札', 'line')}</div>`
// The side stories in the order they are told.
const sideLinks=()=>bridgeLink()+towerLink()+flightLink()+
  btn('lampGate','歸燈夜　·　三地重遊　›','nightLink wide')+btn('forgeGate','劍爐篇　·　寒鐵關　›','forgeLink wide')+
  btn('springGate','借春　·　桃溪埠　›','springLink wide')+btn('frostGate','雪驛　·　白松驛尋人　›','frostLink wide')+
  btn('glazeGate','聽瓷　·　柿雨窯　›','glazeLink wide')+harvestLink()+orbitLink()
function school() {
  const done=decisions().map(([end])=>!!end), ahead=done.indexOf(false), now=ahead<0?9:ahead
  const chapters=[
    ['',4,'卷一・棲霞村','與白狐同行，習得坎、離、震三道卦術。'],
    ['isleChapter',8,'卷二・潮音洲','循信渡海，為潮龍解開五行鎖。通關卷一後從村東南搭船。','preview'],
    ['skyChapter',9,'卷三・星落關','循羽入雪，連星辨北。卷二落幕後，前往歸潮盤。','previewStars'],
    ['cityChapter',10,'卷四・百工城','燈節重演，回聲藏在三個時辰。卷三落幕後從渾儀出發。','previewCity'],
    ['mistChapter',11,'卷五・霧隱澤','跟著斷槳修補九宮，去水下找守橋人。卷四後從百工鐘進入。','previewMarsh'],
    ['windChapter',13,'卷六・棲風谷','轉動風標收回四季家書，越過雲橋。卷五後從月門出發。','previewWind'],
    ['sandChapter',15,'卷七・流沙驛','引光入鏡，找回岑絮的影子。卷六後從天輪出發。','previewSand'],
    ['rainChapter',17,'卷八・聽雨坪','循日輪裡的雨聲入山。引水入弦，尋回岑絮的舊鈴。','previewRain','enterRain'],
    ['moonChapter',18,'卷九・望潮港','從留聲琴追到海港，赴一場明天的約。','previewMoon','enterMoon'],
    ['silkChapter',19,'卷十・丹楓里','循紅線上雲錦臺，幫阿織找回妹妹。','previewSilk','enterSilk'],
  ].map(([look,face,name,text,trial,enter],i)=>[name,`<div class="chapter ${look}">${avatar(face)}<h3>${name}</h3><p>${text}</p>${
    !i ? btn('start',s.started?'繼續旅途':'啟程入谷','primary') :
    done[i-1] && enter ? btn(enter,'前往'+name.split('・')[1],'primary') :
    done[i-1] || official ? btn('guide','接續旅程','primary') : btn(trial,'獨立試玩','primary')}</div>`])
  const rest=chapters.map(([name,card],i)=>i===now?'':`<details class="tactic"><summary>${name}${done[i]?'<small>已通關</small>':''}</summary>${card}</details>`).join('')
  // Once all ten are told, the side stories are the road ahead.
  const side=`<details class="tactic"${ahead<0?' open':''}><summary>山河別卷<small>十篇支線</small></summary><div class="sideLinks">${
    play?'':btn('sideShelf','選擇封面　›','line wide')}${sideLinks()}</div></details>`
  show('school','冒險篇章',`${btn('scrollGallery','十卷山河　·　看全景地圖　›','line wide')}
    ${chapters[now][1]}
    ${ferryCard()}
    ${ahead<0?side+rest:rest+side}`,'天機　／　冒險與傳承')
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
function knowledge() {
  const kinds=[
    ['八卦與方位',[
      ...gua.map(([a,b,tip],i)=>['read.'+i,a+'為'+b+'　·　'+bearings[compassGua.indexOf(i)],'八卦 後天方位 '+tip]),
      ['square','洛書九宮','縱橫十五'],['chart','北斗辨北','觀星 北極星']]],
    ['變爻',gua.map(([name],i)=>['silkStudy.'+i,name+'卦・變爻','織錦 陰陽 初爻 中爻 上爻 變爻'])],
    ['五行生剋',elements.map((n,i)=>['phases',n+'生'+elements[relation(i)]+'　·　'+n+'剋'+elements[relation(i+5)],'五行 相生 相剋'])],
    ['十二時辰',hours.map((n,i)=>['timeTable',n+'時　·　'+range(i),'十二時辰 地支'])],
    ['二十四節氣',terms.map((n,i)=>['terms.'+i,n+'　·　'+longitude(i)+'°','二十四節氣 '+fieldNotes[i]])],
    ['月相',moonNames.map((name,i)=>['moonStudy.'+i,name+'　·　'+moonNames[(i+1)%8]+'之前','月相 觀月 月亮 '+(i===4?'滿月':i===0?'新月':'')])],
    ['推演課',[
      ['bellLesson','水火雷','螢橋溪 聽水鈴 白鷺 炎甲 霜甲 蓄勢 震雷 坎水 離火 破招'],
      ['reflectionLesson','雙面卦影','陰陽 互換 倒讀 聽瓷 回音殿 柿雨窯 迴青'],
      ['watchLesson','十二更籌','地支 時辰 雪驛 白松驛 鏡雪湖 銜鈴'],
      ['springStudy','四時輪','二十四節氣 借春 歲鯉 桃溪埠'],
      ['forgeStudy','五行逆推','寒鐵關 劍爐 相生 相剋'],
      ['lampLesson','八方引燈','歸燈夜 渡鯨 變爻 方位']]],
    ['典籍出處',sources.map(({title,cite,plain},i)=>['sourceCard.'+i,'出處・'+title,cite+' '+plain])],
  ]
  const entries=kinds.flatMap(([,list])=>list)
  show('index','知識索引',`<label for="query">查找條目</label><input id="query" type="search" maxlength="32" placeholder="例如　坤、西南、雨水">
    <small id="hits" role="status"></small><div id="results"></div>`,'傳承書院　／　藏經閣')
  const input=$('#query')
  input.oninput=()=>{
    const words=input.value.trim().split(/\s+/).filter(Boolean)
    const list=entries.filter(([,name,desc])=>words.every(w=>(name+' '+desc).includes(w)))
    $('#hits').textContent=list.length?'共 '+list.length+' 條'+(words.length?'':'。選一類，或直接輸入字詞。'):'沒有符合的條目，試試卦名或方位。'
    $('#results').innerHTML=words.length ? list.map(([id,name])=>btn(id,name+'　›','line wide')).join('') :
      kinds.map(([kind,rows])=>`<details class="tactic"><summary>${kind}<small>${rows.length} 條</small></summary>${
        tiles(...rows.map(([id,name])=>[id,...name.replace('出處・','').split('　·　')]))}</details>`).join('')
  }
  input.oninput()
}
function book(i = detail) {
  detail = i
  const [a, b, tip, fiction] = gua[i]
  show(
    'library',
    '八卦圖鑑',
    `<div class="catalog">${gua.map(([name, attribute], n) => btn('read.' + n, bars(n) + '<span>' + name + '・' + attribute + (s.marks.includes(n) ? ' ★' : '') + '</span>', (n === i ? 'chosen ' : '') + (s.learned.includes(n) ? 'learned' : ''))).join('')}</div>
  <div class="entry"><h3>${a}為${b}</h3>${btn('mark', icon('star') + (s.marks.includes(i) ? '已收藏' : '收藏'), 'favorite')}<p>後天方位　${bearings[compassGua.indexOf(i)]}</p><small>白話辨識</small><p>${tip}</p><small>${s.learned.includes(i) ? '已拓印' : '未拓印'}　／　遊戲故事</small><p>${fiction}</p></div>
  ${btn('card.' + i, s.cards[i] ? '編輯這一卦的傳承箋' : '製作傳承箋','primary wide')}
  ${btn('phases','五行相生相剋圖　›','line wide')}
  ${btn('bearingDrill.'+compassGua.indexOf(i),'練習這個方位','line wide')}
  ${btn('index','回知識索引','line wide')}
  <small>取象參考《周易・說卦傳》末段。記憶提示為改寫，卦術與戰鬥效果為遊戲創作。</small>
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
  const f=s.forge, tell=ending=>ending && '<b>'+ending[0]+'</b>'+ending[1], kept=(mask,lines)=>lines.filter((_,i)=>mask & (1<<i))
  // In the order the story is told. A volume shows once it has something to say.
  const volumes=[
    ['卷一・棲霞村',
      s.mirror && '在茶樓前，晏師父把三爻鏡交給了我。',
      s.fox && '我用坎水破了泉封。小白說牠來帶路。',
      s.garden === 2 && '青禾替我包了兩份回春散。',
      s.fire && '長明燈裡，火心留了一道缺口。',
      s.thunder && '雷從下方升起，我聽見石門在顫。',
      s.wolf && '墨狼交出了殘音。原來牠也在尋人。',
      s.lights === 3 && '三點螢光回到小白的鈴裡。',
      s.ending && {鈴:'雙聲　／　鐘鈴相和，兩岸都有回音。',山:'山鳴　／　我把鐘聲還給山林。',村:'歸渡　／　我留下了報時的鐘聲。'}[s.ending]],
    // Three roads open once the fox is free, beside the first volume.
    ['螢橋溪',...kept(s.bridge.found,bells.map(([place,,,story])=>place+'　／　'+story)),tell(bellEnds[s.bridge.end])],
    ['月汐書樓',...kept(s.tower.found,towerSites.map(([place,,,,,story])=>place+'　／　'+story)),tell(towerEnds[s.tower.end])],
    ['風鳶峽',...kept(s.flight.found,tails.map(([,place,,,story])=>place+'　／　'+story)),tell(kiteEnds[s.flight.end])],
    ['卷二・潮音洲',
      s.tide && '阿禾留了一封給下一個敲鐘人的信。',
      s.tide >= 3 && '映火蓮池與金鈴亭的鎖都開了。阿禾沒有在船簿上簽名。',
      s.tide === 4 && '我替澄瀾解開了五行鎖。',
      s.finale && (s.finale === '燈' ? '長明之渡　／　阿禾，今日到岸。' : '潮來有信　／　白帆把信送到了遠方。')],
    ['卷三・星落關',
      s.peak && '七雙鞋旁，落著一片帶字的羽毛。',
      s.peak >= 4 && '吊橋上，七個人都害怕自己走不到家。',
      s.peak >= 5 && '天璇到天樞，沿線再走約五個星距。我在雲上看見了他們。',
      ...kept(s.feathers,letters.map(line=>'信羽　／　'+line)),
      s.skyEnding && starTitles[s.skyEnding]+'　／　霜翎把最後一點星火交給了我。'],
    ['卷四・百工城',
      s.clock && '阿織的燈節，已經過了三百次。',
      ...kept(s.gears,echoes.map((line,i)=>shifts[i][1]+'　／　'+line)),
      s.blueprint && '子時的木匣裡，留著一百張鐘譜。',
      tell(cityEndings[s.cityEnd])],
    ['卷五・霧隱澤',
      s.mist && '石拓 '+herbsCount(s.tiles)+' / 3。橋上刻著我的名字。',
      s.crossing && (s.crossing === '舟' ? '帶上斷槳。' : '帶上橋釘。'),
      tell(marshEndings[s.marshEnd])],
    ['卷六・棲風谷',
      s.wind && countBits(s.kites)+' 束紙鳶。阿衡離家的時候，桃樹只有半人高。',
      tell(windEndings[s.windEnd])],
    ['卷七・流沙驛',
      s.sand && '已點亮 '+countBits(s.mirrors)+' 面鏡。',
      ...kept(s.mirrors,reflections.map((line,i)=>mirrorNames[i]+'　／　'+line)),
      tell(sandEndings[s.sandEnd])],
    ['卷八・聽雨坪',
      s.rain && '循著人聲來到聽雨坪。引水 '+countBits(s.drops & 7)+' / 3，舊鈴 '+countBits(s.ties)+' / 2。',
      tell(rainEndings[s.rainEnd])],
    ['卷九・望潮港',
      s.moon && '收到明天的信。港口月印 '+countBits(s.beacons & 7)+' / 3。'+(s.beacons===15?'沉鐘已響。':''),
      tell(moonEndings[s.moonEnd])],
    ['卷十・丹楓里',
      s.silk && '和阿織一起追尋妹妹。修補 '+countBits(s.patterns & 7)+' / 3。'+(s.patterns===15?'讀到小滿的話。':''),
      tell(silkEndings[s.silkEnd])],
    ['歸燈夜',
      lampCount(s.lamps) && lampSites.map((site,i)=>s.lamps.choices[i]?site.give[s.lamps.choices[i]-1]:'').filter(Boolean).join('、'),
      tell(lampEnds[s.lamps.end])],
    ['劍爐篇・寒鐵關',
      f.met && '遺物 '+countBits(f.clues)+' / 3，劍爐已過 '+f.floor+' 層。',
      tell(forgeEnds[f.end])],
    ['借春・桃溪埠',
      f.spring.origin && '歲鯉 '+koiRank(f.spring)+' 階，尋回 '+countBits(f.spring.seeds)+' 季。',
      tell(springEnds[f.spring.end])],
    ['雪驛・白松驛',
      f.frost.origin && '救回 '+countBits(f.frost.saved)+' 位旅人。',
      tell(frostEnds[f.frost.end])],
    ['聽瓷・柿雨窯',
      f.glaze.origin && '修好 '+countBits(restored(f.glaze))+' 件瓷器。',
      tell(glazeEnds[f.glaze.end])],
    ['穗燈・千穗原',tell(grainEnds[s.harvest.end])],
    ['星渡・天衡臺',tell(starEnds[s.orbit.end])],
  ].map(([title,...lines])=>[title,lines.filter(Boolean)]).filter(([,lines])=>lines.length)
  show(
    'journal',
    '我的遊記',
    `<label for="memo">手記　·　記下你在旅途中發現的事</label>
  <textarea id="memo" maxlength="1200" placeholder="若只有一次敲鐘的機會，我會留給誰？">${escapeText(s.note)}</textarea>
  <small id="saved">僅保存在此瀏覽器，可隨行囊匯出。</small>
  <h3>經歷</h3>
  ${volumes.map(([title,lines],i)=>`<details class="tactic"${i===volumes.length-1?' open':''}><summary>${title}</summary><ul>${
    lines.map(line=>'<li>'+whole(line)+'</li>').join('')}</ul></details>`).join('') || '<p>開始旅途後，經歷會記在這裡。</p>'}
  ${btn('river', '渡川手札　' + riverMarks.filter(([id]) => s.learned.includes(id)).length + ' / 3　›', 'line wide')}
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
function teams() {
  if (!s.fox || official) return
  const label = ([lead,second,bond]) => petNames[pets.indexOf(lead)] + '　／　' +
    (second ? petNames[pets.indexOf(second)] : '無後援') + '　／　' + bond
  show('teams','隊伍簿',`<div class="party">${avatar(petId())}<div><h3>目前隊伍</h3><p>${label([s.companion,s.reserve,s.bond])}</p></div></div>
    <small>保存同行、後援與結繩。切換時沿用最新階級和天賦，追螢會暫停。</small>
    ${s.teams.map((t,i)=>`<div class="slot"><div><h3>第 ${i+1} 隊</h3><small>${t ? label(t) : '尚未記錄'}</small></div>
      ${t ? btn('applyTeam.'+i,'出戰','line') : ''}${btn('saveTeam.'+i,t?'覆寫':'記住','line')}</div>`).join('')}
    ${actions(['party','調整隊伍'],['profile','回會員中心'])}`,'會員中心　／　靈契')
}
// Read-only choices share the original endings. No temporary save or party is created.
function decisions() {
  return [
    [s.ending,0,villageEndings,'渡船就要靠岸，林子裡也傳來了狼嚎。最後一聲鐘，要為誰敲？',s.lights===3,'收齊流螢'],
    [s.finale,2,tideEndings,'澄瀾把珠子交給你。往後，想把船帶到哪裡？'],
    [s.skyEnding,4,starEndings,'旅人們在雪地裡睜開眼。星火還剩一捧，要留在哪裡？',s.feathers===7,'收齊信羽'],
    [s.cityEnd,6,cityEndings,'阿織把鐘槌放下。若明天到了，今夜就再也回不來。',s.blueprint,'打開子時木匣'],
    [s.marshEnd,8,marshEndings,'阿荇和哥哥隔著橋看著彼此。誰該守這最後一程？',s.tiles===7,'合齊石拓'],
    [s.windEnd,10,windEndings,'阿衡把線軸放在你掌心。你會讓家書飄去哪裡？',s.loop,'繫成環結'],
    [s.sandEnd,12,sandEndings,'「十年前我只記得，爹鬆開我的手，要我朝著光走。現在，輪到我替他決定了嗎？」',s.mirrors===15,'照亮壁畫'],
    [s.rainEnd,14,rainEndings,'「小絮，往後不用等我了。」岑絮攥著琴弦，掌心被勒出一道紅痕。',s.drops===15,'接好殘弦'],
    [s.moonEnd,16,moonEndings,'青禾把皺巴巴的信放到你手裡。今晚，兩座城只能共用一輪月亮。',s.beacons===15,'敲響沉鐘'],
    [s.silkEnd,18,silkEndings,'剪刀的兩面各映著一張臉，阿織問你，這一刀該不該剪？',s.patterns===15,'解開反面繡'],
  ]
}
function branch(volume,id) {
  const [done,map,stories,prompt,thirdUnlocked,task]=decisions()[volume-1]
  if (!done || official) return
  const scene=terrainsCSS[map]
  const options=Object.entries(stories).slice(0,thirdUnlocked?3:2)
  if (!id) {
    show('branch','分支重玩・'+places[map],
      '<div class="vista '+scene+'"></div><p>'+prompt+'</p><small>分支不存檔，不解鎖正篇印記。'+
      (task && !thirdUnlocked?'第三條路需先在正篇'+task+'。':'')+'</small>'+
      actions(...options.map(([key,[name]])=>['alternate.'+volume+'.'+key,key+'・'+name]),['record','回正篇']),'紀行簿　／　分支')
  } else if (options.some(([key])=>key===id)) {
    const [title,body]=stories[id]
    show('alternate','分支・'+title,'<div class="pairScene '+scene+'">'+avatar(sprites[volume===1?0:volume])+
      '</div><p>'+body+'</p>'+actions(['branch.'+volume,'重選'],['record','回正篇']),'分支重玩　／　不存檔')
  }
}
function studyCourses() {
  return [['academy','入門三課',s.lessons.length,3],['trial','八卦試煉',s.seals,8],
    ['phases','五行生剋',ringScore(),10],['chart','北斗辨北',Number(s.starlit),1],['hours','十二時辰',hoursScore(s),12],['square','洛書九宮',s.square,3],['terms','二十四節氣',countBits(s.calendar),24],['directions','後天八方',countBits(s.compass),8],['moonStudy','觀月圖',countBits(s.moonStudy),8],['silkStudy','變爻織錦',countBits(s.silkStudy),8],['lampLesson','八方引燈',countBits(s.lamps.course),8],['forgeStudy','五行逆推',countBits(s.forge.study),10],['springStudy','四時輪',countBits(s.termStudy),24],['watchLesson','十二更籌',countBits(s.watchStudy),12],['reflectionLesson','雙面卦影',countBits(s.reflectionStudy),16],['bellLesson','水火雷',countBits(s.bellStudy),3],['grainStudy','五行引渠',countBits(s.harvest.study),5],['starStudy','星舟定向',countBits(s.orbit.study),8]]
}
function scrollGallery() {
  const done=decisions().map(([end])=>!!end)
  // In the order of the pictures in regions.webp.
  const region=[0,2,3,5,7,9,11,13,15,17]
  const current=region.findLastIndex(map=>map<=s.map)
  show('scrollGallery','十卷山河',`<small>本輪通關 ${done.filter(Boolean).length} ／ 10　·　選一幅風景看導覽、修習或前往冒險。</small>
    <div class="silkGallery">${region.map((map,i)=>btn('atlas.'+map,
      '<small>卷'+[...'一二三四五六七八九十'][i]+'　'+(done[i]?'已通關':i===current && s.started?'在此':'')+'</small><b>'+places[map]+'</b>'+avatar(sprites[i===0?0:i+1]),'','style="--n:'+i+'"')).join('')}</div>
    ${sideLinks()}
    ${actions(['guide','接續冒險'],['studyPlan','修習清單'],['close','收起'])}`,'天機　／　行旅畫卷')
}
function studyPlan() {
  const all=studyCourses()
  const queue=s.plan.map(id=>all.find(([cmd])=>cmd===id))
  const next=queue.find(([, ,n,total])=>n<total)
  const rows=all.map(([cmd,title,n,total])=>{
    const selected=s.plan.includes(cmd)
    return '<div>'+btn(cmd,title+'　'+n+' / '+total+'　›','line')+
      btn('pinStudy.'+cmd,selected?'移除':'加入','line','aria-label="'+title+(selected?'移除':'加入')+'"'+(!selected && queue.length>=3?' disabled':''))+'</div>'
  }).join('')
  show('studyPlan','我的修習清單',`<div class="planLead">
    <small>依加入順序修習，最多三門。${official?'本次試玩結束即清除。':'隨會員進度保存。'}</small>
    <h3>${queue.map(([,title,n,total])=>title+(n===total?' ✓':'')).join(' → ') || '先選一門感興趣的課'}</h3>
    ${next?btn(next[0],'繼續修習・'+next[1],'primary'):queue.length?'清單上的課都完成了。':''}
    </div>${reviewLink()}<div class="courseQueue">${rows}</div>
    ${actions(['academy','傳承書院'],['close','收起'])}`,'會員中心　／　修習')
}
// The books of the side stories, each once its story has begun.
const books=()=>{
  const f=s.forge, row=(cmd,name,p,begun)=>(begun || p.book.length) && [cmd,name,'結局 '+p.book.length+' / 3']
  return [row('lampLog','我的歸燈簿',s.lamps,lampCount(s.lamps)),row('forgeRecord','劍爐戰錄',f,f.met),row('springBook','借春手卷',f.spring,f.spring.origin),
    row('frostBook','雪驛名冊',f.frost,f.frost.origin),row('glazeBook','瓷聲譜',f.glaze,f.glaze.origin),row('bridgeBook','螢橋錄',s.bridge,s.bridge.found),
    row('towerBook','書樓紀行',s.tower,s.tower.found),row('flightBook','放鳶記',s.flight,s.flight.found),row('harvestBook','穗燈簿',s.harvest,s.harvest.origin),
    row('orbitBook','星渡錄',s.orbit,s.orbit.origin)].filter(Boolean)
}
function record(choosing = false) {
  if (official) return
  // Volume, whether the traveller has come this far, best fight, command, endings, those seen and a hint for each of the rest.
  const volumes=[
    ['卷四・百工城',s.clock,['晷明',s.best],'recap',cityEndings,s.clocks,'晨・未解鎖','夜・未解鎖','傳・尋木匣'],
    ['卷五・霧隱澤',s.mist,['照影',s.recordTurns],'readMist',marshEndings,s.marshBook,'橋・未解鎖','舟・未解鎖','圖・合石拓'],
    ['卷六・棲風谷',s.wind,['望舒',s.windBest],'readWind',windEndings,s.flights,'返・未解鎖','遠・未解鎖','環・繫風結'],
    ['卷七・流沙驛',s.sand,['星砂',s.sandBest],'readSand',sandEndings,s.caravans,'名・未解鎖','燈・未解鎖','路・照壁畫'],
    ['卷八・聽雨坪',s.rain,['弦歌',s.rainBest],'readRain',rainEndings,s.rains,'還・未解鎖','藏・未解鎖','續・接殘弦'],
    ['卷九・望潮港',s.moon,['澗墨',s.moonBest],'readMoon',moonEndings,s.moons,...Object.keys(moonEndings).map(id=>id+(id==='渡'?'・敲沉鐘':'・未解鎖'))],
    ['卷十・丹楓里',s.silk,['緋梭',s.silkBest],'readSilk',silkEndings,s.silks,...Object.keys(silkEndings).map(id=>id+(id==='織'?'・反面繡':'・未解鎖'))],
  ].filter(([,begun,,,,seen])=>begun || seen.length)
  const side=books()
  show('record','旅人紀行簿',`<div class="vista ${s.forge.met || s.forge.book.length ? 'kiln' : s.moonEnd || s.silks.length ? 'loom' : s.rainEnd || s.moons.length ? 'deep' : s.sandEnd || s.rains.length ? 'rain' : s.windEnd || s.caravans.length ? 'cavern' : s.marshEnd || s.flights.length ? 'terrace' : s.cityEnd || s.marshBook.length ? 'court' : 'city'}"></div>
    <p>${escapeText(s.name) || '無名旅人'}　·　${s.title || '天機旅人'}<br>已結契 ${pets.filter(id => availablePet(s,id)).length} / ${pets.length}　·　覺醒 ${s.awakened.length} / ${pets.length}</p>
    <h3>正篇結局</h3>
    ${s.peak || s.skies.length?`<div class="volume"><b>卷三・星落關</b><small>信羽　${herbsCount(s.feathers)} / 3</small><div class="clockBook">${btn('atlas.4','結局 '+s.skies.length+' / 3　·　到山海誌回看','line')}</div></div>`:''}
    ${volumes.map(([name,,[rival,best],cmd,endings,seen,...hints])=>`<div class="volume"><b>${name}</b><small>${rival}最佳　${best?best+' 回合':'尚未挑戰'}</small><div class="clockBook">${
      Object.entries(endings).map(([id,[title]],i)=>btn(cmd+'.'+id,seen.includes(id)?title:hints[i],'line',seen.includes(id)?'':'disabled')).join('')}</div></div>`).join('')}
    ${volumes.length<7?'<small>走進新的篇章後，結局會收在這裡。</small>':''}
    ${side.length?'<h3>別卷紀行</h3>'+tiles(...side):''}
    ${s.ending?'<h3>分支重玩</h3><small>從本輪已通關的抉擇重新選擇。正篇旅程、隊伍和印記維持原狀。</small><div class="coverPrefs">'+
      decisions().map(([done,map],i)=>done?btn('branch.'+(i+1),places[map],'line'):'').join('')+'</div>':''}
    <details class="tactic"${choosing?' open':''}><summary>首頁封面</summary><small>一般入口採用此設定，篇章連結會優先開啟指定封面。</small>
    <div class="coverPrefs">${['隨進度','卷一','卷二','卷三','卷四','卷五','卷六','卷七','卷八','卷九','卷十'].map((label,i) =>
      btn('prefer.' + i,label,'line','aria-pressed="' + (s.coverIndex === i) + '"')).join('')}</div></details>
    ${actions(['profile','回會員中心'],['academy','傳承書院'])}`, '會員中心　／　行旅收藏')
}
// The first random half authorizes local requests. Only the browser sees the AES key.
let vaultSession=null
const hasMailbox=()=>classic && location.hostname==='127.0.0.1' && location.protocol==='http:'
const binary64=buffer=>btoa(String.fromCharCode(...new Uint8Array(buffer)))
const decode64=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0))
async function openVault(code) {
  if(!/^[a-f0-9]{64}$/.test(code)) throw Error()
  const rawKey=Uint8Array.from(code.slice(32).match(/../g),hex=>parseInt(hex,16))
  const cipher=await crypto.subtle.importKey('raw',rawKey,'AES-GCM',false,['encrypt','decrypt'])
  return {token:code.slice(0,32),cipher,revision:0}
}
// What the player wrote stays on this device, whichever way the journey travels.
const leaving=data=>{ const {observations,cards}=fresh(); return {...data,name:'',note:'',observations,cards} }
const arriving=data=>({...data,name:s.name,note:s.note,cards:s.cards,observations:s.observations})
async function sealJourney(session) {
  const data=leaving(s)
  if(!loadJourney(data)) throw Error()
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const plain=new TextEncoder().encode(JSON.stringify(data))
  const box=await crypto.subtle.encrypt({name:'AES-GCM',iv},session.cipher,plain)
  return {iv:binary64(iv),box:binary64(box)}
}
async function unsealJourney(session,packet) {
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode64(packet.iv)},session.cipher,decode64(packet.box))
  const data=loadJourney(JSON.parse(new TextDecoder().decode(bytes)))
  if (!data) throw Error()
  return arriving(data)
}
async function mailboxRequest(session,path='',packet=null) {
  if (!hasMailbox()) throw Error()
  const response=await fetch('/api/vault'+path,{
    method:packet?'POST':'GET',cache:'no-store',redirect:'error',credentials:'omit',
    headers:{Authorization:'Bearer '+session.token,'Content-Type':'application/json'},
    body:packet?JSON.stringify({...packet,revision:session.revision}):undefined,
  })
  if (response.status===409) return {conflict:true}
  if (!response.ok) throw Error()
  return response.json()
}
function vault(message='',code='') {
  if (official) return
  if (!globalThis.crypto?.subtle) return toast('此環境無法加密，請改用本機預覽。')
  const session=vaultSession
  const count=session?.revision
  show('vault','旅途信匣',`
    <small>只轉移當前冒險與修習進度。保留接收端的暱稱、手記、節氣觀察和傳承箋。手動欄位不變。</small>
    ${message?'<p role="status">'+message+'</p>':''}
    ${code?'<label>請另存通行碼，遺失無法找回，持有者即可讀寫。<textarea id="issued" readonly rows="3">'+code+'</textarea></label>'+actions(['vault','已另外保管通行碼']):session?`
      ${hasMailbox()?`<h3>本機預覽　／　${count} 個版本</h3>
      <small>本機預覽服務只在這台電腦保留加密副本，最多 50 份。離開前請登出。</small>
      ${actions(...(count<50?[['vaultSave','另存新版本']]:[]),['vaultSync','重新整理'])}
      <div class="vaultList">${Array.from({length:count},(_,i)=>btn('vaultRead.'+(count-i),'檢視第 '+(count-i)+' 版','line')).join('')}</div>`:''}
      ${actions(['vaultExport','下載加密檔'],['vaultExit','登出信匣'])}`:`
      <h3>跨裝置攜帶</h3><p>建立通行碼後下載加密檔，在另一台裝置輸入同一組碼並選檔。請分開保管兩者。</p>
      ${btn('vaultCreate','產生新通行碼','primary wide')}
      <label>已有通行碼<input id="accessCode" autocomplete="off" autocapitalize="off" maxlength="64" spellcheck="false" placeholder="貼上 64 碼"></label>
      ${actions(['vaultFile','開啟加密檔'],...(hasMailbox()?[['vaultLogin','登入本機信匣']]:[]))}
      <input id="packet" type="file" accept=".json,application/json" hidden>`}
    <small>通行碼不寫入瀏覽器儲存空間。登出或重新整理網頁後需重新輸入。</small>`,'會員中心　／　手動同步')
  const file=$('#packet')
  if(file) file.onchange=()=>{ if(file.files[0]) vaultCommand('vaultImport','',file.files[0]) }
}
async function vaultCommand(act,arg,file) {
  if (official || panel!=='vault') return
  if(act==='vaultExit') {
    vaultSession=null
    return vault('已登出，旅程仍保留在此瀏覽器。')
  }
  if(act==='vaultFile') return $('#packet').click()
  const sheet=modal.firstElementChild
  const active=()=>sheet===modal.firstElementChild && panel==='vault' && !official
  const creating=act==='vaultCreate'
  const code=creating?Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join(''):$('#accessCode')?.value.trim()
  if (!vaultSession && !/^[a-f0-9]{64}$/.test(code)) return toast('請先填入完整通行碼。')
  sheet.querySelectorAll('button:not(.close)').forEach(b=>b.disabled=true)
  try {
    const session=vaultSession || await openVault(code)
    if (!active()) return
    if (creating) {
      vaultSession=session
      return vault('',code)
    }
    if (act==='vaultExport') {
      const packet=await sealJourney(session)
      if(active()) backup(packet,'TianJi-Encrypted-')
      return
    }
    if (file || act==='vaultRead') {
      if (file && file.size>120000) throw Error()
      const packet=file?JSON.parse(await file.text()):await mailboxRequest(session,'/'+arg)
      const data=await unsealJourney(session,packet)
      if (!active()) return
      previousBackup=localStorage.getItem(recoveryKey)
      imported=data
      show('confirm','同步這段旅途？','<p>'+places[data.map]+'　·　勝利 '+data.victories+' 次。你的暱稱和私人文字都會保留。</p>'+
        changes(data)+actions(['apply','先備份再套用'],['vault','取消']),'旅途信匣　／　'+(file?'加密檔':'第 '+arg+' 版'))
      return
    }
    const saving=act==='vaultSave'
    if(saving && blocked) return toast(blocked+'，請先匯出目前進度。')
    const packet=saving?await sealJourney(session):null
    if (!active()) return
    const result=await mailboxRequest(session,'',packet)
    if (!active()) return
    if (result.conflict) return vault('另一處已存入新版本。請重新整理、檢視差異，再另存即可保留兩份。')
    if (!Number.isInteger(result.revision) || result.revision<1 || result.revision>50) throw Error()
    if (!saving) await unsealJourney(session,await mailboxRequest(session,'/'+result.revision))
    if (!active()) return
    session.revision=result.revision
    vaultSession=session
    vault(saving?'已加密另存，舊版本仍保留。':'已開啟信匣，尚未變更旅途。')
  } catch {
    if (active()) toast('無法開啟信匣。請核對通行碼、檔案與預覽服務。尚未另存的通行碼沒有本機版本。')
  } finally {
    if(active()) sheet.querySelectorAll('button').forEach(b=>b.disabled=false)
  }
}
// The cloud save keeps a copy of the journey of somebody who signed in. The one on this device stays the real one,
// and nothing here may stop a game. Rules and reasons: docs/cloud-save.md.
const cloudKey=key+'.cloud', reachable=!!classic && location.protocol!=='file:'
// `cloud` is the last answer, `waiting` means that nothing is sent until the player has chosen a journey.
let cloud=null, trying=false, waiting=false, sending=null, sendTimer=0, lastSent=Date.now()
const ticket=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
const exchange=()=>{ try { return JSON.parse(localStorage.getItem(cloudKey)) } catch { return null } }
function remember(state) {
  try {
    if (state) localStorage.setItem(cloudKey,JSON.stringify(state))
    else localStorage.removeItem(cloudKey)
  } catch { /* Then the next visit asks again. */ }
}
const stored=()=>raw===null?null:loadJourney(JSON.parse(raw))
// A journey nobody has begun may be replaced without asking.
const begun=data=>{
  const plain=x=>JSON.stringify({...fresh(),...leaving(x),revision:0,sound:true,face:0,coverIndex:0})
  return !!data && plain(data)!==plain(fresh())
}
async function cloudRequest(method='GET',packet=null) {
  const body=packet && JSON.stringify(packet)
  const response=await fetch(method==='POST'?'./api/logout':'./api/save',{
    method,body,cache:'no-store',redirect:'error',headers:body?{'Content-Type':'application/json'}:{},
    // Lets a save arrive although its page is being closed. Browsers allow this up to 64 KB.
    keepalive:!!body && body.length<20000, signal:AbortSignal.timeout?.(15000),
  })
  if (response.status>=500) throw Error()
  return {...await response.json(),status:response.status}
}
function cloudSend() {
  return sending ??= sendJourney().catch(()=>{ cloud={...cloud,down:true}; return false }).finally(()=>{ sending=null; lastSent=Date.now(); cloudCard() })
}
async function sendJourney() {
  const state=exchange(), data=state && cloud?.who!==null && !waiting && !blocked && stored()
  if (!data || data.revision===state.revision) return !!data
  const version=ticket()
  // Written down first: a page that is being closed never hears the answer.
  remember({...state,sent:[...state.sent.slice(-4),{version,revision:data.revision,...(state.keep?{keep:false}:{})}]})
  const {status}=await cloudRequest('PUT',{base:state.version,next:version,data:JSON.stringify(leaving(data)),keep:!!state.keep})
  if (cloud) cloud.down=false
  if (status===200) {
    remember({...state,version,revision:data.revision,sent:[],keep:!state.keep && !!exchange()?.keep,at:Date.now()})
    return true
  }
  // Another device was here, the copy was deleted, or the sign-in has ended.
  if ([401,409,410].includes(status)) setTimeout(cloudMeet)
  return false
}
// Called after every save. Three minutes lie between two copies, and leaving the page sends the rest.
function cloudSoon() {
  if (sendTimer || !reachable || !exchange()) return
  sendTimer=setTimeout(()=>{ sendTimer=0; void cloudSend() },Math.max(0,lastSent+180000-Date.now()))
}
for (const [el,type] of [[document,'visibilitychange'],[window,'pagehide']])
  el.addEventListener(type,()=>{
    if (!reachable || !exchange()) return
    if (type==='pagehide' || document.hidden) void cloudSend()
    else void cloudMeet(true) // A tab on a phone may have been asleep for days.
  })
// `early` means that the player has only just come, so that a newer journey may still replace the one on the screen.
async function cloudMeet(early=false,entering=false) {
  await sending
  const before=exchange(), data=stored(), ended=cloud?.who===null
  try { cloud=await cloudRequest() } catch { cloud={down:true} }
  if (!cloud.ready || (before && !exchange())) return cloudCard()
  const {step,state}=cloudStep(exchange(),cloud,data?.revision,!begun(data))
  if (step==='out') {
    if (before && !ended) toast('雲端存檔的登入已到期，請到會員中心重新登入。',6000)
    return cloudCard()
  }
  remember(state && {...state,at:cloud.updated})
  waiting=step==='take' || step==='ask'
  if (step==='send') await cloudSend()
  else if (step==='gone') toast('雲端存檔已在另一台裝置刪除，這裡的進度還在。',6000)
  else if (step==='new' && entering) cloudNew()
  // Nobody loses the ground under their feet: a game that is running goes on, and the home page asks.
  else if (waiting && early && modal.open && !battle && !official) modal.onclose=()=>{ modal.onclose=null; void cloudMeet(true) }
  else if (waiting && !(battle || official || blocked || (modal.open && (step==='ask' || panel!=='profile')) || (play && !early))) {
    if (step==='ask') cloudAsk()
    else return cloudTake(cloud.data,'已接上雲端進度')
  }
  cloudCard()
}
function cloudRead(text) {
  const data=loadJourney(JSON.parse(text))
  if (!data) toast('雲端的進度來自較新的版本。請重新整理頁面。',6000)
  return data
}
function cloudTake(text,words) {
  const data=cloudRead(text)
  previousBackup=localStorage.getItem(recoveryKey)
  if (!data || !protectedLoad(arriving(data))) return
  waiting=false
  home()
  remember({who:cloud.who,version:cloud.version,revision:s.revision,sent:[],at:Date.now()})
  toast(words+'　·　'+places[s.map],6000)
  return true
}
const since=time=>{
  const minutes=Math.floor((Date.now()-time)/60000)
  return minutes<1?'剛剛':minutes<60?minutes+' 分鐘前':minutes<1440?Math.floor(minutes/60)+' 小時前':Math.floor(minutes/1440)+' 天前'
}
const sides=(...rows)=>'<div class="sides">'+rows.map(([name,data,note])=>`<div><small>${name}</small><b>${places[data.map]}</b>
  <span>${quest(data)[1]}</span><span>勝利 ${data.victories} 次</span><small>${note}</small></div>`).join('')+'</div>'
function cloudNew() {
  show('cloudNew','還沒有存檔',`<p>這個 Google 帳號裡沒有存檔。以前存過的話，可能是用了別的帳號。</p>
    <div class="choices"><a class="line" href="./api/login">換一個帳號</a>${btn('cloudStart','開始存到這個帳號','primary')}</div>`,'會員中心　／　雲端存檔')
}
function cloudAsk() {
  const theirs=cloudRead(cloud.data)
  if (theirs) show('cloudAsk','要用哪一份？',
    '<p>這台裝置和雲端的進度不一樣。</p>'+sides(['這台裝置',stored(),'目前的進度'],['雲端',theirs,since(cloud.updated)])+
    `<div class="choices">${btn('cloudKeep.here','用這台的','line')}${btn('cloudKeep.cloud','用雲端的','line')}</div>
    <small>沒選的那份會留在雲端，可以從會員中心的「還原上一份」找回來。</small>`,'會員中心　／　雲端存檔')
}
async function cloudCommand(act,arg) {
  if (!reachable || official || battle) return
  if (blocked) return toast(blocked+'，請先匯出目前進度。')
  const sheet=modal.firstElementChild, here=()=>modal.open && sheet===modal.firstElementChild
  const fail=()=>{ if (here()) toast('雲端暫時連不上，進度都還在，請稍後再試。') }
  // Another device was faster than the click. The question comes again with its journey.
  const again=()=>{ close(); return cloudMeet(true,true) }
  sheet?.querySelectorAll('.choices button').forEach(b=>b.disabled=true)
  try {
    if (act==='cloudStart' && cloud?.who) {
      if (!storeGame()) return
      remember({who:cloud.who,version:'',revision:-1,sent:[]})
      waiting=false
      if (!await cloudSend()) return cloud.down?fail():again()
      profile()
      return toast('已存到雲端。換手機時登入同一個帳號就好。')
    }
    if (act==='cloudChoose' && cloud?.data) return cloudAsk()
    if (act==='cloudKeep' && cloud?.data && panel==='cloudAsk') {
      if (arg==='here') {
        remember({who:cloud.who,version:cloud.version,revision:-1,sent:[],keep:true})
        waiting=false
        if (!await cloudSend()) return cloud.down?fail():again()
        profile()
        return toast('已改用這台裝置的進度。雲端原本那份留著。')
      }
      const next=ticket()
      const {status}=await cloudRequest('PUT',{base:cloud.version,next,previous:JSON.stringify(leaving(stored()))})
      if (status===409 || status===410) return again()
      if (status!==200) return fail()
      cloud.version=next
      return cloudTake(cloud.data,'已改用雲端進度')
    }
    if (act==='cloudPrevious') {
      await cloudSend()
      cloud=await cloudRequest()
      if (!here()) return
      if (!cloud.who) return profile()
      if (!cloud.previous) return toast('目前沒有上一份。從頭啟程、匯入備份或二選一時，才會留下一份。')
      const data=cloudRead(cloud.previous)
      return data && show('cloudPrevious','還原上一份？',sides(['現在',stored(),'會變成上一份'],['上一份',data,'會變成目前進度'])+
        actions(['cloudRestore','還原這一份'],['profile','取消']),'會員中心　／　雲端存檔')
    }
    if (act==='cloudRestore' && cloud?.previous && panel==='cloudPrevious') {
      previousBackup=localStorage.getItem(recoveryKey)
      if (!protectedLoad(arriving(loadJourney(JSON.parse(cloud.previous))))) return
      await cloudSend()
      home()
      return toast('已還原　·　'+places[s.map],6000)
    }
    if (act==='cloudDelete') return show('cloudDelete','刪除雲端存檔？','<p>雲端的目前進度和上一份都會刪掉，無法復原。這台裝置的進度還在，其他裝置也會停止同步。</p>'+
      actions(['profile','先不要'],['cloudErase','確認刪除']),'會員中心　／　雲端存檔')
    if (act==='cloudOut' || (act==='cloudErase' && panel==='cloudDelete')) {
      if (act==='cloudOut') await cloudSend()
      const {status}=await cloudRequest(act==='cloudOut'?'POST':'DELETE')
      if (status===401) {
        cloud={...cloud,ready:true,who:null}
        return profile()
      }
      if (status!==200) return fail()
      remember(null)
      cloud=null
      waiting=false
      profile()
      return toast(act==='cloudOut'?'已登出。這台裝置的進度還在。':'雲端存檔已刪除。這台裝置的進度還在。')
    }
  } catch { fail() } finally {
    if (here()) sheet.querySelectorAll('.choices button').forEach(b=>b.disabled=false)
  }
}
const googleLogin=()=>{
  const agent=navigator.userAgent
  // Google refuses to let anybody sign in inside the browser of another app.
  if (/\bLine\//.test(agent)) return `<a class="line" href="./?openExternalBrowser=1#cloud">改用手機的瀏覽器開啟</a>
    <small>LINE 裡不能登入 Google。在這裡玩的進度不會跟過去，要帶走請先匯出備份。</small>`
  if (/FBAN|FBAV|Instagram|; wv\)/.test(agent)) return '<small>這個 App 裡不能登入 Google。請用 Safari 或 Chrome 開啟 '+location.host+'。</small>'
  return `<a class="google" href="./api/login"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>使用 Google 帳戶登入</a>`
}
// The part of the member centre about the cloud. It is filled in later, so that the page never waits for the net.
function cloudCard() {
  const box=$('#cloud'), state=exchange()
  if (!box) return
  const more='<small><a href="./privacy/" target="_blank" rel="noopener">會上傳哪些資料　›</a></small>'
  const card=(line,rest='')=>{ box.innerHTML=`<h3>雲端存檔</h3><p role="status">${line}</p>${rest}${more}` }
  const ended=cloud?.ready && !cloud.who
  if (waiting && cloud?.who) return card('兩邊的進度不一樣，選好之前不會上傳。',actions(['cloudChoose','選擇要用哪一份']))
  if (state && !ended) return card(
    cloud?.down?'雲端暫時連不上，進度仍存在這台裝置。':sending?'正在上傳新的進度。':
    stored()?.revision===state.revision?'已同步，'+since(state.at)+'。':'有新的進度，還沒上傳。',
    tiles(['cloudPrevious','還原上一份','換回被取代的進度'],['cloudOut','登出','進度留在這台裝置'],['cloudDelete','刪除雲端存檔','進度留在這台裝置']))
  if (!cloud?.ready || !(cloud.open || trying || state)) return void (box.innerHTML='')
  if (cloud.who) return card('這個 Google 帳號還沒有存檔。',actions(['cloudStart','開始存到這個帳號']))
  card(state?'登入已到期。重新登入後會繼續同步。':'換手機時登入同一個帳號，進度就會回來。不登入也能照常玩。',googleLogin())
}
// Asks the cloud only if somebody opens the member centre, or if this device is signed in.
function cloudOpen() {
  if (!reachable || official) return
  if (!cloud || cloud.down) void cloudMeet()
  else if (exchange()) void cloudSend()
  cloudCard()
}
// No telemetry. Only this guest run can be exported, by explicit request.
const buildTag=$('meta[name="trial-build"]').content
const gripKey=key+'.grip'
let rightPad=false
try {rightPad=localStorage.getItem(gripKey)==='right'} catch { /* session only */ }
field.classList.toggle('rightPad',rightPad)
const gripButton=()=>['grip',rightPad?'搖桿換到左側':'搖桿換到右側']
let deviceCheck=null
function mobile() {
  if(play || official)return
  show('mobile','手機試走',`<div class="galeView">${avatar(9)}</div>
    <p>先選慣用手。遊戲中也能從「選單」換邊。點任務可帶路，搖桿可隨時接手。</p>
    ${actions(gripButton(),['pilot','新手試走'],['firstRoad','初行路書'])}
    <h3>觀察員工具</h3><small>檢查表只在本頁暫存，從會員中心回來填寫。匿名試走檔只在這台裝置彙整。</small>
    ${actions(['device','裝置檢查'],['tally','彙整五人試走'],['close','收起'])}`,'體驗室　／　建置 '+buildTag)
}
function devicePanel() {
  if(!deviceCheck)deviceCheck={device:0,checks:deviceTests.map(()=>0)}
  const d=deviceCheck
  show('device','裝置檢查',`<small>限隔離測試檔。自行核對實機，點各列切換未測、通過、失敗。返回遊戲再從會員中心繼續。重整前先下載。</small>
    ${btn('deviceType','裝置　·　'+deviceTypes[d.device]+'　⇄','line wide')}
    ${deviceTests.map((t,i)=>btn('deviceCheck.'+i,['□ 未測','✓ 通過','× 失敗'][d.checks[i]]+'　'+t,d.checks[i]===1?'primary wide':'line wide')).join('')}
    ${actions(['close','回首頁'],['deviceExport','下載檢查表'],['deviceClear','清空本表'])}`,'手動檢查')
}
function tally(summary) {
  const result=summary?`<h3>${summary.complete?(summary.passed>=4?'符合門檻':'未達門檻'):'待補 '+summary.missing.join('、')}　·　${summary.passed} / 5</h3>
    <div class="pilotTimes">${summary.stages.map(({n,median},i)=>'<p>'+checkpoints[i]+'<b>'+n+' 位　'+(n?'中位 '+median+' 秒':'—')+'</b></p>').join('')}</div>`:''
  show('tally','五人試走',`<p>一次選取同一版本的 A 至 E 匿名檔。中途停止仍計入。至少四人須在 15 分鐘內無旁人提示勝狼，且首次選對接續入口。</p>
    ${result}<small>僅依觀察員紀錄統計，無法確認真人身分。舊版檔、重複代號、跨版或多餘欄位不採用。</small>
    ${actions(['pickTrials','選取試走檔'],['mobile','回體驗室'])}`,'體驗室')
}
$('#trials').onchange=async e=>{
  const files=Array.from(e.target.files)
  e.target.value=''
  if(!files.length)return
  try {
    if(files.length>5 || files.some(f=>f.size>2048))throw Error()
    const rows=await Promise.all(files.map(async f=>JSON.parse(await f.text())))
    const summary=pilotSummary(rows)
    if(!summary || rows[0].build!==buildTag)throw Error()
    if(panel==='tally')tally(summary)
  } catch {
    if(panel==='tally') {
      tally()
      toast('無法彙整。請核對本版匿名檔與代號，最多五份。')
    }
  }
}
function resumeProbe() {
  show('resumeProbe','下次回來時','<p>接下來會看到首頁。想接著上次的進度玩，你會點哪裡？只記第一次點選是否正確，不會讀取正篇。</p>'+
    actions(['probeHome','看首頁'],['skipProbe','略過這題']),'新手試走　／　最後一題')
}
function finishProbe(resume) {
  trialProgress()
  pilot.probing=false
  pilot.elapsed=Math.ceil((performance.now()-pilot.start)/1000)
  pilot.resume=resume
  observer()
}
function observer() {
  show('observer','觀察員紀錄',`<p>已走 ${pilot.elapsed} 秒。${pilot.elapsed>900?'超過 15 分鐘。':''}確認參與者同意下載，選擇本輪代號。開啟遊戲內說明不算旁人提示。</p>
    <div class="gridmenu">${[...'ABCDE'].map(k=>btn('seat.'+k,k,pilot.seat===k?'primary':'line')).join('')}</div>
    <small>只有真人觀察才使用下方兩個下載按鈕。停止或未作答也要記入。合成測試請另行隔離。</small>
    ${actions(['observed.0','無提示下載'],['observed.1','有提示下載'],['pilotReport','返回紀錄'])}`,'體驗室　／　不含姓名與存檔')
}
let pilot=null
const checkpoints=['借到三爻鏡','解印結契','進入迴音林','戰勝墨狼']
function trialIntro() {
  if(official || play) return
  show('pilot','新手試走',`<div class="vista village"></div>
    <p>第一次來棲霞村？試著找回被偷走的鐘聲。想停時點首頁或選單裡的「試走紀錄」。</p>
    ${rules(['旅程','從頭開始，不會動到正篇。'],['暫記','只在本頁記秒數、觸控、方向、說明次數與所選難處。'],['觀察模式','可另選，15 分鐘，加記代號、提示及接續題。'],
      ['紀錄','可自行下載。離開即清除，不會上傳。'])}
    ${actions(['pilotStart','同意並出發'],['pilotStudy','同意觀察試走'],['close','先不試走'])}`,'天機　／　體驗室')
}
function trialProgress() {
  if(!pilot || pilot.elapsed!==undefined) return
  if (innerWidth>innerHeight) pilot.landscape=true
  else pilot.portrait=true
  for (const [i,done] of [s.mirror,s.fox,s.map===1,s.wolf].entries())
    if(done && pilot.times[i]===null) pilot.times[i]=Math.ceil((performance.now()-pilot.start)/1000)
}
function trialReport() {
  if (!pilot) return
  trialProgress()
  show('trialReport','試走紀錄',`<div class="pilotTimes">${checkpoints.map((label,i)=>
    '<p>'+label+'<b>'+(pilot.times[i]===null?'尚未完成':pilot.times[i]+' 秒')+'</b></p>').join('')}</div>
    <small>自出發起計，包含閱讀和停留。開啟說明 ${pilot.help} 次。${pilot.touch?'已觸控':'尚未觸控'}　${pilot.portrait?'已直向':'未直向'}　${pilot.landscape?'已橫向':'未橫向'}</small>
    <h3>這趟最難的是什麼？</h3>
    <div class="gridmenu">${['略過','找路','讀字','操作','戰鬥','很順利'].map((n,i)=>btn('pilotRate.'+i,n,pilot.rating===i?'primary':'line')).join('')}</div>
    <p>畫面方向與觸控紀錄也能來自模擬器，不能單獨證明實機或真人測試。</p>
    ${pilot.study?'<p>觀察試走　'+(pilot.elapsed ?? Math.ceil((performance.now()-pilot.start)/1000))+' 秒 / 900 秒</p>'+actions(...(pilot.elapsed===undefined?[['close','繼續走'],['finishProbe','完成試走']]:[['observer','觀察員紀錄']]),['pilotEnd','結束並清除']):actions(['close','繼續走'],['pilotExport','下載匿名紀錄'],['pilotEnd','結束並清除'])}`,'體驗室　／　只在本頁')
}
window.addEventListener('pointerdown',e=>{ if(pilot && e.pointerType==='touch') pilot.touch=true })
window.addEventListener('resize',trialProgress)
function profile() {
  if (official) return show('profile', '獨立試玩中', '<p>這段旅途只供體驗，無法儲存或匯入。離開試玩後即可回到你的正篇進度。</p>' +
    actions(['close','繼續試玩'],['home','結束試玩']), '天機　／　臨時行囊')
  show(
    'profile',
    '會員中心',
    `<div class="identity">${avatar(s.face)}<div><small>${s.title || "天機旅人"}</small><h3>${escapeText(s.name) || '無名旅人'}</h3><small>書院修習 ${s.lessons.length} / 3　${s.lessons.length === 3 ? '靜心' : ''}</small></div>${btn('edit','編輯','line')}</div>
  <div class="stats"><div><b>${s.learned.length} / 8</b>卦象拓印</div><div><b>${s.victories}</b>戰鬥勝利</div><div><b>${herbsCount(s.herbs)} / 3</b>星芒草</div></div>
  <small class="saveState" role="status">${blocked?'暫存中 · '+blocked:raw?'已存於本機 · '+places[s.map]:'進度保存在此瀏覽器'}${exchange()?'':'　·　不會自動同步'}</small>
  ${btn('guide', s.started ? places[s.map] + '　／　' + quest(s)[1] + '　›' : '啟程入谷', 'primary wide')}
  <h3>旅程與夥伴</h3>
  ${tiles(['record','旅人紀行簿','結局與首頁封面'],['journal','我的遊記','經歷與手記'],
    ['academy','傳承書院','修習 '+s.lessons.length+' / 3'+(reviewCount()?'　錯題 '+reviewCount():'')],
    ['medals','旅人印記','已得 '+badges(s).filter((b) => b[1]).length+' / '+badges(s).length],
    ['notebook','風物手帳','收藏 '+s.pins.length+'　手記 '+s.observations.filter(Boolean).length],
    ['duos','同行譜','已配對 '+s.links.filter(Boolean).length+' / '+duos.length],s.fox && ['teams','隊伍簿','記住兩組搭配'],
    s.forge.met && ['buildBook','我的配裝簿',s.forge.sets.filter(Boolean).length+' / 3'])}
  <h3>收藏</h3>
  <p class="marks">卦象　${s.marks.map((i) => btn('read.' + i, gua[i][0] + gua[i][1], 'line')).join('') || '在藏經閣可收藏卦象'}</p>
  <p class="marks">傳承箋　${s.cards.map((v,i) => v.trim() ? btn('card.'+i,gua[i][0]+gua[i][1],'line') : '').join('') || btn('library','到圖鑑選一卦製作','line')}</p>
  <div id="cloud"></div>
  <h3>存檔與備份</h3>
  ${rules(['存放','會員檔案存在此瀏覽器。信匣僅在你操作時轉移。'],['備份','含稱號、傳承箋、手記、收藏、修習、靈獸與《照夜行》進度。'],
    !exchange() && ['換裝置','請先匯出。'],['戰鬥中斷','會回到開戰前。'])}
  ${blocked ? '<p class="warning">' + blocked + '。目前只暫存於記憶體。</p>' : ''}
  ${tiles(['travelDesk','存檔與換機','該用哪一種'],['slots','三格存檔','寫入與讀取'],['vault','旅途信匣','加密帶到別台'],['exportAll','匯出完整備份','含三格手動存檔'])}
  ${actions(['export', '匯出目前旅途'], ['import', '匯入'])}
  ${!play?'<h3>試走工具</h3>'+tiles(['mobile','手機試走','操作與測試工具'],['pilot','新手試走','不影響正篇']):''}
  ${btn('reset', '重新開始故事', 'reset')}`,
    '天機　／　本機旅人',
  )
  cloudOpen()
}
// The next copy pushes another journey out of the cloud, so the cloud holds on to that one.
const keepCloud=()=>{ const state=exchange(); if (state) remember({...state,keep:true}) }
const slotKey = (i) => key + '.slot.' + i
const recoveryKey = key + '.before'
let previousBackup
function readSnapshot(value) {
  try { return loadJourney(JSON.parse(value)) } catch { return null }
}
function changes(data,full=false) {
  const {notes,cards,collections,endings}=rollbackCounts(s,data)
  return `<div class="rollback"><b>目前會被替換或移除的內容</b>
    <div>手記 ${notes} 則　傳承箋 ${cards} 張<br>卦象、節氣與出處收藏 ${collections} 項　結局 ${endings} 個</div>
    <small>星圖 ${countBits(s.orbit.found)} → ${countBits(data.orbit.found)}　／　觀星總級 ${s.orbit.levels.reduce((a,b)=>a+b)} → ${data.orbit.levels.reduce((a,b)=>a+b)}</small>
    <small>通水 ${countBits(s.harvest.found)} → ${countBits(data.harvest.found)}　／　馭水總級 ${s.harvest.levels.reduce((a,b)=>a+b)} → ${data.harvest.levels.reduce((a,b)=>a+b)}</small>
    <small>燕尾 ${countBits(s.flight.found)} → ${countBits(data.flight.found)}　／　轉向課 ${countBits(s.flight.lesson)} → ${countBits(data.flight.lesson)}</small>
    <small>書樓殘頁 ${countBits(s.tower.found)} → ${countBits(data.tower.found)}　／　手札校對 ${countBits(s.tower.study)} → ${countBits(data.tower.study)}</small>
    <small>螢橋尋鈴 ${countBits(s.bridge.found)} → ${countBits(data.bridge.found)}　／　共鳴 ${s.bridge.marks.reduce((sum,n)=>sum+countBits(n),0)} → ${data.bridge.marks.reduce((sum,n)=>sum+countBits(n),0)}</small>
    <small>會先把現況存到「讀檔前備份」，再替換整份旅程與會員資料。此備份只保留最近一次，${full?'手動欄位依上方說明處理':'三個手動欄位不變'}。</small></div>`
}
function protectedLoad(data) {
  if (!data || official || blocked || !loadJourney(s)) {
    toast(blocked || '目前無法安全備份，請先匯出。')
    return false
  }
  try {
    if (localStorage.getItem(key)!==raw || localStorage.getItem(recoveryKey)!==previousBackup) {
      toast('存檔已變更，請先匯出再重整。')
      return false
    }
    if (previousBackup!==null && !readSnapshot(previousBackup)) {
      toast('讀檔前備份異常，已停止覆寫。請先匯出目前進度。')
      return false
    }
    const copy=JSON.stringify(s)
    localStorage.setItem(recoveryKey,copy)
    if (localStorage.getItem(recoveryKey)!==copy) throw new Error()
    if (storeGame({ ...data, revision:s.revision })) {
      keepCloud()
      return true
    }
    // A larger incoming journey may exceed quota after the safety copy succeeded.
    if (localStorage.getItem(recoveryKey)===copy) {
      if (previousBackup===null) localStorage.removeItem(recoveryKey)
      else localStorage.setItem(recoveryKey,previousBackup)
    }
  } catch {
    toast('無法完成本機備份，未取代旅途。請先匯出，確認儲存空間。')
  }
  return false
}
let snapshots = []
function previousVersions() {
  const copies=[]
  for(let version=23;version>=11;version--) {
    const rawCopy=key+'.pre'+version===legacyKey && legacy!==null?legacy:localStorage.getItem(key+'.pre'+version)
    if(rawCopy!==null)copies.push({version,rawCopy})
  }
  return copies
}
function slots() {
  if (official) return
  let original
  try {
    original=previousVersions()
    previousBackup=localStorage.getItem(recoveryKey)
    snapshots = [1,2,3].map((i) => localStorage.getItem(slotKey(i))).concat(previousBackup)
  } catch {
    return toast('無法讀取本機欄位。請先匯出目前進度。')
  }
  show('slots','旅途存檔',`<p>在抉擇前留下一份旅途。每格獨立保存當時的會員、修習、手記與進度。自動存檔只更新目前旅途。</p>
    ${snapshots.map((value,n) => {
      const data = readSnapshot(value)
      const summary = data ? places[data.map] + '　·　' + quest(data)[1] : value === null ? '尚未使用' : '存檔異常，已保留'
      return `<div class="slot"><div><h3>${n===3?'讀檔前備份':n+1}　${summary}</h3>
        ${data ? '<small>' + escapeText(data.name || '無名旅人') + '　勝利 ' + data.victories + ' 次</small>' : ''}</div>
        ${data ? btn('restoreSlot.' + n,n===3?'還原':'讀取','line') : ''}
        ${n!==3 && (data || value === null) ? btn('writeSlot.' + n,data ? '覆寫' : '存入','line') : ''}</div>`
    }).join('')}
    <h3>存檔與版本</h3>${rules(['格式','目前是 v23。舊版無法讀取新進度。'],['回退前','請先另存本版完整備份，再把升級前原檔匯入另一份舊版離線檔。'])}
    ${original.map(({version,rawCopy},i)=>{
      const data=readSnapshot(rawCopy)
      return btn('exportLegacy'+(i?'.'+version:''),data?'另存升級前原檔　·　v'+JSON.parse(rawCopy).schema+'　'+places[data.map]:'升級前原檔異常，已保留','line wide',data?'':'disabled')
    }).join('')}
    <small>完整備份包含目前旅途與三格手動存檔，不含讀檔前備份與《渡川》。請妥善保存私人手記。</small>
    ${actions(['exportAll','匯出完整備份'],['import','匯入備份'])}
    ${actions(['profile','回會員中心'])}`, '會員中心　／　本機行囊')
}
function confirmSlot(n, read) {
  if (panel !== 'slots' || official) return
  const data=readSnapshot(snapshots[n])
  if (read && !data) return toast('無法讀取此備份。')
  show('confirmSlot',n===3 ? '還原讀檔前的旅途？' : (read ? '讀取' : snapshots[n] === null ? '存入' : '覆寫') + '第 ' + (n+1) + ' 格？',
    (read ? changes(data) : '<p>記錄目前的旅途「' + quest(s)[1] + '」。' +
      (snapshots[n] === null ? '' : '原本這一格的內容會被取代。')+'</p>') +
    actions(['slots','取消'],[(read ? 'loadSlot.' : 'saveSlot.') + n,read ? '備份並讀取' : '確認存入'],['export','先匯出目前旅途']))
}
function applySlot(n, read) {
  if (panel !== 'confirmSlot' || official || (!read && n===3)) return
  try {
    const id = n===3 ? recoveryKey : slotKey(n+1)
    if (localStorage.getItem(id) !== snapshots[n]) return toast('欄位已變更，請取消並重新選擇。')
    if (read) {
      if (!protectedLoad(readSnapshot(snapshots[n]))) return
      home()
      toast(n===3 ? '已還原讀檔前的旅途' : '已讀取第 ' + (n+1) + ' 格，原旅途已備份')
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
const packFormat='TianJi-Zhaoye/1'
const manualKeys=[1,2,3].map(slotKey)
let pendingPack
function exportAll() {
  if (official) return
  try {
    const slots=manualKeys.map(id=>{
      const value=localStorage.getItem(id)
      if (value===null) return null
      const data=readSnapshot(value)
      if (!data) throw new Error()
      return data
    })
    backup({format:packFormat,current:s,slots})
  } catch {
    toast('無法完整讀取三格，請先單獨匯出目前旅途。')
  }
}
function parsePack(file) {
  const current=loadJourney(file.current)
  if (!current || !Array.isArray(file.slots) || file.slots.length!==3) throw new Error()
  const slots=file.slots.map(value=>{
    if (value===null) return null
    const data=loadJourney(value)
    if (!data) throw new Error()
    return data
  })
  return {current,slots}
}
function previewPack(file) {
  const {current,slots}=parsePack(file)
  const original=manualKeys.map(id=>localStorage.getItem(id))
  if (original.some(v=>v!==null && !readSnapshot(v))) return toast('本機欄位異常，已停止覆寫。')
  pendingPack={current,slots,original}
  show('pack','匯入完整備份？','<p>目前旅途會先備份。下列有內容的欄位會取代本機同一格，空格保留原狀。請先匯出本機完整備份。</p>'+
    changes(current,true)+
    [current,...slots].map((data,i)=>'<p>'+(i?'第 '+i+' 格':'目前')+'　'+(data?
      places[data.map]+' · '+quest(data)[1]+'　手記 '+(Number(!!data.note)+data.observations.filter(Boolean).length)+' 則':'空格，略過')+'</p>').join('')+
    actions(['profile','取消'],['exportAll','先匯出本機完整備份'],['applyPack','確認取代並匯入']),'會員中心　／　僅《照夜行》')
}
function applyPack() {
  if (panel!=='pack' || !pendingPack || official || blocked) return toast(blocked || '無法匯入。')
  const {current,slots,original}=pendingPack
  const written=[]
  try {
    if (manualKeys.some((id,i)=>localStorage.getItem(id)!==original[i])) return toast('欄位已變更，請重新選擇檔案。')
    for (const [i,data] of slots.entries()) {
      if (!data) continue
      const next=JSON.stringify(data)
      localStorage.setItem(manualKeys[i],next)
      written.push([i,next])
    }
    if (!protectedLoad(current)) throw new Error()
  } catch {
    let conflict=false
    for (const [i,next] of written.reverse()) {
      try {
        const id=manualKeys[i]
        if (localStorage.getItem(id)!==next) conflict=true
        else if (original[i]===null) localStorage.removeItem(id)
        else localStorage.setItem(id,original[i])
      } catch { conflict=true }
    }
    return toast(conflict?'欄位無法完全復原，請核對本機備份。':'匯入失敗，未變更旅途。請先匯出並檢查儲存空間。')
  }
  pendingPack=null
  home()
  toast('已載入完整備份')
}
function backup(data=s,prefix=data===s?'TianJi-Zhaoye-':'TianJi-Zhaoye-All-') {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = prefix + Date.now() + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
async function readBackupFile(f) {
  if (f.size > 180000) throw new Error()
  return JSON.parse(await f.text())
}
$('#inspectBackup').onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if (!file || official || panel!=='travelDesk') return
  const sheet=modal.firstChild
  try {
    const data=await readBackupFile(file)
    if (panel!=='travelDesk' || modal.firstChild!==sheet) return
    const {current,slots}=data?.format===packFormat ? parsePack(data) : {current:loadJourney(data),slots:[]}
    if (!current) throw Error()
    show('inspection','備份可讀取',`<p>${slots.length?'完整備份 · 含 '+slots.filter(Boolean).length+' 格手動存檔':'單一旅途'}。各項進度格式已通過檢查，未匯入或改寫本機存檔。</p>
      ${[current,...slots].map((row,i)=>'<p>'+(i?'第 '+i+' 格':'目前旅途')+'　'+(row?places[row.map]+' · '+quest(row)[1]:'空格')+'</p>').join('')}
      ${actions(['travelDesk','回存檔與換機'],['close','收起'])}`,'本機會員　／　唯讀檢查')
  } catch {
    if (panel==='travelDesk' && modal.firstChild===sheet)
      toast('無法讀取，請選擇完整的明文備份。加密檔請從加密轉移開啟。未變更本機進度。')
  }
}
$('#restore').onchange = async (e) => {
  const f = e.target.files[0]
  e.target.value = ''
  if (!f) return
  try {
    const file=await readBackupFile(f)
    if (official || !['profile','slots'].includes(panel)) return
    try { previousBackup=localStorage.getItem(recoveryKey) }
    catch { return toast('無法讀取本機備份，請先匯出。') }
    if (file?.format===packFormat) return previewPack(file)
    const data=loadJourney(file)
    if (!data) throw new Error()
    imported = data
    show(
      'confirm',
      '載入此旅途？',
      '<p>卦象拓印 ' +
        data.learned.length +
        ' / 8，勝利 ' +
        data.victories +
        ' 次。</p>' + changes(data) +
        actions(['profile', '取消'], ['apply', '備份並匯入'], ['export', '先備份目前進度']),
    )
  } catch {
    toast('存檔不完整或版本不符，未變更目前的旅途。')
  }
}
function command(cmd) {
  // Intercept the first home action before navigation, settings or save access.
  if(pilot?.probing)return finishProbe(cmd==='start')
  const [act, arg, detailArg] = cmd.split('.')
  if (act==='rescue' && blocked && !official && !battle) {
    return show('rescue','先保留這趟旅程',`<p>${blocked}。離開頁面後，尚未寫入的進度會遺失。</p>
      <p>下載目前旅途，確認檔案已保存。回到原分頁或清出空間後，在會員中心匯入，先核對進度再決定是否替換。</p>
      <small>這份明文檔含手記，不含三格手動存檔。請自行妥善保管。</small>
      ${actions(['export','匯出目前旅途'],['close','繼續暫存遊玩'])}`,'本機會員　／　自動存檔已暫停')
  }
  if ((act==='endSpar' || (act==='close' && !battle)) && spar && !animating && !afterReplay) {
    if (battle) leaveBattle()
    home()
    return sparring()
  }
  if (act==='reviewList' && !animating) return reviewList()
  if (act==='revise' && panel==='reviewList') {
    const i=Number(detailArg)
    if (s[arg] & (1<<i)) revise(arg,i)
    return
  }
  if (act==='correct') return correct(Number(arg))
  if (battle) {
    if (animating) return
    if (act==='close') return close()
    if (act==='replay' && lastMiss?.field==='review') return replay()
    if (act==='retryPath' && panel==='replay') return revise('review',lastMiss.target,lastMiss)
    if (act==='backToField' && !afterReplay) {
      const {bridge,tower,flight}=battle
      close()
      leaveBattle()
      if(flight)return flightMap()
      if(tower)return towerMap()
      if(bridge)bridgeMap()
      return
    }
    if (modal.open) return
    if (act==='koiArt') {
      battle=koiArt(battle,arg) ?? battle
      fightHud()
    }
    if(act==='intercept') {
      battle=intercept(battle) ?? battle
      fightHud()
      return
    }
    if(act==='sluice') {
      battle=openSluice(battle) ?? battle
      fightHud()
    }
    if(act==='reelKite') {
      battle=reel(battle) ?? battle
      fightHud()
    }
    if (act==='guardPage') {
      battle=guardPage(battle) ?? battle
      fightHud()
    }
    if (act==='guardLamp') {
      battle=guardLamp(battle) ?? battle
      fightHud()
    }
    if (act==='mend' && battle.silk) {
      battle=mend(battle) ?? battle
      fightHud()
    }
    if (act === 'relay') switchSpirit()
    if (act === 'cast') cast(Number(arg))
    if (act === 'retreat') {
      const {bridge,tower,flight}=battle
      leaveBattle()
      if(flight)return flightMap()
      if(tower)return towerMap()
      if(bridge)return bridgeMap()
      toast('已撤離，隨時可以重新挑戰。')
    }
    return
  }
  if (act !== 'sound') sound()
  if (act==='vault') return vault()
  if (act.startsWith('vault')) return vaultCommand(act,arg)
  if (act==='pilot') return trialIntro()
  if(act==='grip') {
    rightPad=!rightPad
    field.classList.toggle('rightPad',rightPad)
    try {localStorage.setItem(gripKey,rightPad?'right':'left')} catch {
      if(play)menu()
      else mobile()
      return toast('無法記住設定，僅本頁生效。')
    }
    return play?menu():mobile()
  }
  if(!play && !official) {
    if(act==='mobile')return mobile()
    if(act==='device')return devicePanel()
    if(panel==='device') {
      if(act==='deviceType')deviceCheck.device=(deviceCheck.device+1)%deviceTypes.length
      if(act==='deviceCheck')deviceCheck.checks[arg]=(deviceCheck.checks[arg]+1)%3
      if(act==='deviceClear')deviceCheck=null
      if(act==='deviceExport')return backup({format:'tianji-device-1',build:buildTag,device:deviceTypes[deviceCheck.device],
        checks:deviceTests.map((t,i)=>[t,['未測','通過','失敗'][deviceCheck.checks[i]]])},'TianJi-Device-')
      if(act.startsWith('device'))return devicePanel()
    }
    if(act==='tally')return tally()
    if(act==='pickTrials' && panel==='tally')return $('#trials').click()
  }
  if ((act==='pilotStart' || act==='pilotStudy') && panel==='pilot' && !official && !play) {
    official=s
    s={...fresh(),sound:s.sound}
    pilot={study:act==='pilotStudy',start:performance.now(),times:checkpoints.map(()=>null),touch:false,portrait:false,landscape:false,help:0,rating:0}
    $('#guest').hidden=false
    return start()
  }
  if (pilot) {
    if (act==='help') pilot.help++
    if (act==='home' || act==='pilotReport') return trialReport()
    if(pilot.study) {
      if(panel==='trialReport' && act==='finishProbe' && pilot.elapsed===undefined)return resumeProbe()
      if(panel==='resumeProbe' && act==='skipProbe')return finishProbe(null)
      if(panel==='resumeProbe' && act==='probeHome') {
        close()
        play=false
        field.hidden=true
        cover(0)
        $('.account').lastChild.textContent='會員中心'
        $('#home').hidden=false
        pilot.probing=true
        return
      }
      if(pilot.elapsed!==undefined) {
        if(act==='close')return trialReport()
        if(act==='observer')return observer()
        if(panel==='observer' && act==='seat') {
          pilot.seat=arg
          return observer()
        }
        if(panel==='observer' && act==='observed') {
          const {times,touch,portrait,landscape,help,rating,resume,seat,elapsed}=pilot
          if(!seat)return toast('請先選 A 至 E 其中一個代號。')
          return backup({format:'tianji-pilot-2',build:buildTag,seat,times,touch,portrait,landscape,help,rating,resume,elapsed,prompted:arg==='1'},'TianJi-Trial-'+seat+'-')
        }
      }
    }
    if (panel==='trialReport') {
      if (act==='pilotRate') {
        pilot.rating=Number(arg)
        return trialReport()
      }
      if (act==='pilotExport') {
        const {times,touch,portrait,landscape,help,rating}=pilot
        return backup({format:'tianji-pilot-1',times,touch,portrait,landscape,help,rating},'TianJi-Trial-')
      }
      if (act==='pilotEnd') return home()
    }
  }
  switch (act) {
    case 'scrollGallery':
      scrollGallery()
      break
    case 'studyPlan':
      studyPlan()
      break
    case 'pinStudy':
      if(panel!=='studyPlan' || !courseIds.includes(arg)) break
      if(s.plan.includes(arg)) s.plan=s.plan.filter(id=>id!==arg)
      else if(s.plan.length<3) s.plan.push(arg)
      else break
      storeGame()
      studyPlan()
      break
    case 'index':
      knowledge()
      break
    case 'bearingDrill':
      quizBearing(Number(arg))
      break
    case 'silkStudy':
      silkStudy(Number(arg || 0))
      break
    case 'silkQuiz':
      revise('silkReview',Number(arg))
      break
    case 'practiceSilk':
      loomBoard(Number(arg),false)
      break
    case 'thread':
      if(panel==='loomBoard') {
        shuttle.mask^=1<<Number(arg)
        drawCloth()
      }
      break
    case 'clothHint':
      if(panel==='loomBoard') {
        const {goal}=patterns[shuttle.i]
        const diff=drawCloth()^goal
        if(diff) $('#loomState').textContent='還須翻轉'+lineName(diff)+'。同一爻翻兩次就會抵消。'
      }
      break
    case 'finishCloth':
      finishCloth()
      break
    case 'ribbonsHall':
      ribbonsHall()
      break
    case 'tieWeft':
      if(panel==='ribbonsHall' && tieWeft(s,Number(arg),Number(detailArg))) {
        storeGame()
        ribbonsHall()
      }
      break
    case 'nightCover':
      cover(9,true)
      if(location.protocol!=='file:') history.replaceState(null,'','#lantern')
      break
    case 'sourceList': return sourceList(arg)
    case 'sourceCard': return sourceCard(Number(arg))
    case 'sourcePin':
      if(panel==='sourceCard' && sources[arg]) {
        s.tower.pins^=1<<Number(arg)
        storeGame()
        sourceCard(Number(arg))
      }
      break
    case 'judge':
      if(panel==='sourceCard') {
        const hit=sourceAnswer(s.tower,Number(arg),detailArg==='1')
        storeGame()
        sourceCard(Number(arg),hit?'✓ 校對完成。':'已記入手札，請對照上方解讀再答。')
      }
      break
    case 'flightCover':
      cover(9,'flight')
      if(location.protocol!=='file:')history.replaceState(null,'','#flight')
      break
    case 'flightGate': return flightGate()
    case 'flightDemo':
      if(official || play || panel!=='flightGate')break
      official=s
      s={...fresh(),fox:true,mirror:true,sound:s.sound,started:true,fire:true,thunder:true,wolf:true,
        ending:'村',victories:5,seals:8,reserve:'wolf'}
      s.ranks[1]=1
      $('#guest').hidden=false
      return flightMap()
    case 'flightMap': return flightMap()
    case 'flightBook': return flightBook()
    case 'fly':
      if(panel==='flightMap')flyStep(Number(arg))
      break
    case 'flightReset':
      if(panel==='flightMap') {
        s.flight.pos=15
        storeGame()
        flightMap('回到竹棚。已找到的燕尾都還在。')
      }
      break
    case 'flightGear': return flightGear()
    case 'kiteWear':
      if(panel==='flightGear' && s.flight.found & (1<<Number(arg))) {
        s.flight.gear=Number(arg)+1
        storeGame()
        flightGear()
      }
      break
    case 'windStudy': return windStudy(Number(arg || 0))
    case 'windPick':
      if(panel==='windStudy')windStudy(Number(arg),Number(detailArg))
      break
    case 'flightReady': return flightReady(arg==='1')
    case 'flightFight': {
      const b=flightDuel(s,arg==='1')
      if(b && play && panel==='flightReady')fight(b)
      break
    }
    case 'flightChoice':
      if(s.flight.wins)show('flightChoice','線的另一頭','<p>風翎鬆開爪子。小滿在對岸拼命搖頭。「爹，先別拉！還有一船人過不去！」老人的手停在半空。</p>'+
        actions(['flightEnd.家','先接小滿'],['flightEnd.舟','剪線做帆'],...(s.flight.found===7?[['flightEnd.橋','合三尾架橋']]:[]),['flightMap','再探峽谷']),'風鳶峽　／　牽掛')
      break
    case 'flightRead':
    case 'flightEnd': {
      const p=s.flight
      if(!Object.hasOwn(kiteEnds,arg))break
      if(act==='flightEnd') {
        if(panel!=='flightChoice' || !p.wins || (arg==='橋' && p.found!==7))break
        p.end=arg
        p.book=unique(p.book,arg)
        storeGame()
      }
      if(p.book.includes(arg))show('flightEnding',kiteEnds[arg][0],galeView+'<p>'+kiteEnds[arg][1]+'</p>'+
        actions(act==='flightRead'?['flightBook','回放鳶記']:['flightMap','回峽谷'],['close','收起']),'風鳶峽　／　尾聲')
      break
    }
    case 'towerCover':
      cover(9,'tower')
      if(location.protocol!=='file:')history.replaceState(null,'','#tower')
      break
    case 'towerGate': return towerGate()
    case 'towerDemo':
      if(official || play || panel!=='towerGate')break
      official=s
      s={...fresh(),fox:true,mirror:true,sound:s.sound,started:true}
      $('#guest').hidden=false
      return towerMap()
    case 'towerMap': return towerMap()
    case 'towerBook': return towerBook()
    case 'pageSite':
      if(panel==='towerMap')pageSite(Number(arg))
      break
    case 'pageSet':
    case 'pageCheck':
      if(panel==='pagePuzzle') {
        const i=Number(arg),n=Number(detailArg)
        if(act==='pageSet')return pageSite(i,n)
        const hit=bindPage(s,i,n)
        storeGame()
        if(hit)sound('bell')
        pageSite(i,n,!hit)
      }
      break
    case 'towerGear': return towerGear()
    case 'towerWear':
      if(panel==='towerGear' && s.tower.found & (1<<Number(arg))) {
        s.tower.gear=Number(arg)+1
        storeGame()
        towerGear()
      }
      break
    case 'towerReady': return towerReady(arg==='1')
    case 'towerFight': {
      const b=towerDuel(s,arg==='1')
      if(b && play && panel==='towerReady')fight(b)
      break
    }
    case 'towerChoice':
      if(s.tower.wins)show('towerChoice','末頁留白','<p>「每還一本，海上就少一盞燈。」無舟把書攤開。你看見柳岸那孩子夜夜寫在紙船上的一句話，爹，今晚看得見嗎？</p>'+
        actions(['towerEnd.舟','放船引路'],['towerEnd.書','替孩子續借'],...(s.tower.found===7?[['towerEnd.名','疊起三頁']]:[]),['towerMap','再找找看']),'月汐書樓　／　借與還')
      break
    case 'towerRead':
    case 'towerEnd': {
      const p=s.tower
      if(!Object.hasOwn(towerEnds,arg))break
      if(act==='towerEnd') {
        if(panel!=='towerChoice' || !p.wins || (arg==='名' && p.found!==7))break
        p.end=arg
        p.book=unique(p.book,arg)
        storeGame()
      }
      if(p.book.includes(arg))show('towerEnding',towerEnds[arg][0],'<div class="towerView">'+avatar(20)+'</div><p>'+towerEnds[arg][1]+'</p>'+
        actions(act==='towerRead'?['towerBook','回紀行']:['towerMap','回書樓'],['close','收起']),'月汐書樓　／　尾聲')
      break
    }
    case 'bridgeCover':
      cover(9,'bridge')
      if(location.protocol!=='file:') history.replaceState(null,'','#bridge')
      break
    case 'sideShelf': return sideShelf()
    case 'firstRoad': return firstRoad()
    case 'travelDesk': return travelDesk()
    case 'bridgeGate': return bridgeGate()
    case 'bridgeDemo':
      if(official || play || panel!=='bridgeGate')break
      official=s
      s={...fresh(),fox:true,mirror:true,sound:s.sound,started:true}
      $('#guest').hidden=false
      return bridgeMap()
    case 'bridgeMap': return bridgeMap()
    case 'bellLesson': return bellLesson(Number(arg||0))
    case 'bellQuiz': return revise('bellReview',Number(arg))
    case 'bellSite':
      if(panel==='bridgeMap' && s.fox)bellSite(Number(arg))
      break
    case 'bellFlip':
      if(panel==='bellPuzzle')bellSite(bellPuzzle.i,bellPuzzle.pattern^(1<<Number(arg)))
      break
    case 'bellCheck':
      if(panel==='bellPuzzle') {
        const {i,pattern}=bellPuzzle
        const solved=ringBell(s,i,pattern)
        storeGame()
        if(solved)sound('bell')
        bellSite(i,pattern,!solved)
      }
      break
    case 'bellGear': return bellGear()
    case 'wearBell':
      if(panel==='bellGear' && (s.bridge.found & (1<<Number(arg)))) {
        s.bridge.gear=Number(arg)+1
        storeGame()
        bellGear()
      }
      break
    case 'bridgeReady': return bridgeReady(arg==='1')
    case 'bridgeFight': {
      const b=bridgeDuel(s,arg==='1')
      if(b && play && panel==='bridgeReady')fight(b)
      break
    }
    case 'bridgeChoice':
      if(s.bridge.wins)bridgeChoice()
      break
    case 'bridgeBook': return bridgeBook()
    case 'bridgeEnd':
    case 'bellRead': {
      const p=s.bridge
      if(!Object.hasOwn(bellEnds,arg))break
      if(act==='bridgeEnd') {
        if(panel!=='bridgeChoice' || !p.wins || (arg==='橋' && p.found!==7))break
        p.end=arg
        p.book=unique(p.book,arg)
        storeGame()
      }
      if(p.book.includes(arg)) show('bridgeEnding',bellEnds[arg][0],
        '<div class="bridgeVista">'+avatar(25)+'</div><p>'+bellEnds[arg][1]+'</p>'+
        actions([act==='bellRead'?'bridgeBook':'bridgeMap',act==='bellRead'?'螢橋錄':'回螢橋'],['close','收起']),'螢橋溪　／　尾聲')
      break
    }
    case 'glazeCover':
      cover(9,'glaze')
      if(location.protocol!=='file:') history.replaceState(null,'','#glaze')
      break
    case 'orbitCover':
      cover(9,'starwatch')
      if(location.protocol!=='file:')history.replaceState(null,'','#starwatch')
      break
    case 'orbitGate': return orbitGate()
    case 'orbitBook': return orbitBook()
    case 'orbitGear': return orbitGear()
    case 'goOrbit':
      if(!s.harvest.end)break
      if(!play)start()
      if(s.map!==29)switchMap(29)
      else command('track')
      break
    case 'starTicket':
      if(s.map!==29 || s.orbit.origin)break
      s.orbit.origin=s.harvest.end
      storeGame()
      close()
      toast('點左上任務，或直接走向三座星圖。')
      break
    case 'traceStar':
    case 'starUndo':
    case 'starHint': {
      const i=Number(arg)
      if(panel!=='plotStars' || s.map!==29 || !constellations[i] || s.orbit.found & (1<<i))break
      if(act==='starHint')return plotStars(i,'hint')
      if(act==='starUndo') {
        if(!s.orbit.steps[i])return plotStars(i)
        s.orbit.steps[i]--
      } else if(!traceStar(s,i,Number(detailArg)))return plotStars(i,'miss')
      storeGame()
      sound(s.orbit.found & (1<<i)?'bell':'wind')
      return plotStars(i)
    }
    case 'lens':
    case 'orbitArt': {
      const i=pets.indexOf(s.companion),n=Number(arg)
      if(panel!=='orbitGear' || ![0,1,2].includes(n))break
      if(act==='lens' && (s.orbit.found & (1<<n)))s.orbit.gear=n+1
      else if(act==='orbitArt' && n && s.orbit.levels[i]>=2)s.orbit.arts[i]=n
      else break
      storeGame()
      return orbitGear()
    }
    case 'orbitReady': return orbitReady(arg==='1')
    case 'orbitFight': {
      const b=starDuel(s,arg==='1')
      if(b && play && panel==='orbitReady')fight(b)
      break
    }
    case 'starStudy': return starStudy(arg===undefined?undefined:Number(arg))
    case 'starPick':
      if(panel==='starStudy')starStudy(Number(arg),Number(detailArg))
      break
    case 'orbitChoice': return orbitChoice()
    case 'starRead':
    case 'orbitEnd': {
      const p=s.orbit
      if(!Object.hasOwn(starEnds,arg))break
      if(act==='orbitEnd') {
        if(panel!=='orbitChoice' || s.map!==29 || !p.wins || (arg==='橋' && p.found!==7))break
        p.end=arg
        p.book=unique(p.book,arg)
        storeGame()
      }
      if(p.book.includes(arg))show('orbitEnding',starEnds[arg][0],skyView+'<p>'+starEnds[arg][1]+'</p>'+
        actions(...(act==='starRead'?[['orbitBook','回星渡錄']]:[['orbitChoice','重選結局'],['track','繼續任務']]),['close','收起']),'星渡　／　尾聲')
      break
    }
    case 'harvestCover':
      cover(9,'harvest')
      if(location.protocol!=='file:')history.replaceState(null,'','#harvest')
      break
    case 'harvestGate': return harvestGate()
    case 'harvestBook': return harvestBook()
    case 'harvestGear': return harvestGear()
    case 'goHarvest':
      if(!s.forge.glaze.end)break
      if(!play)start()
      if(s.map!==28)switchMap(28)
      else command('track')
      break
    case 'takeKey':
      if(s.map!==28 || s.harvest.origin)break
      s.harvest.origin=s.forge.glaze.end
      storeGame()
      close()
      toast('接過閘匙。點左上任務去木輪渠。')
      break
    case 'pipe':
      if(panel==='canal' && turnCanal(s,Number(arg),Number(detailArg))) {
        storeGame()
        sound(s.harvest.found & (1<<Number(arg))?'bell':'wind')
        canal(Number(arg))
      }
      break
    case 'pipeHint':
    case 'pipeReset':
      if(panel!=='canal' || !canals[arg] || s.harvest.found & (1<<Number(arg)))break
      if(act==='pipeReset') {
        s.harvest.tiles[arg]=[...canals[arg].turns]
        storeGame()
      }
      canal(Number(arg),act==='pipeHint')
      break
    case 'grainWear':
      if(panel==='harvestGear' && s.harvest.found & (1<<Number(arg))) {
        s.harvest.gear=Number(arg)+1
        storeGame()
        harvestGear()
      }
      break
    case 'harvestReady': return harvestReady(arg==='1')
    case 'grainFight': {
      const b=harvestDuel(s,arg==='1')
      if(b && play && panel==='harvestReady')fight(b)
      break
    }
    case 'grainStudy': return grainStudy(Number(arg || 0))
    case 'grainPick':
      if(panel==='grainStudy')grainStudy(Number(arg),Number(detailArg))
      break
    case 'grainChoice':return grainChoice()
    case 'grainRead':
    case 'grainEnd': {
      const p=s.harvest
      if(!Object.hasOwn(grainEnds,arg))break
      if(act==='grainEnd') {
        if(panel!=='grainChoice' || s.map!==28 || !p.wins || (arg==='共' && p.found!==7))break
        p.end=arg
        p.book=unique(p.book,arg)
        storeGame()
      }
      if(p.book.includes(arg))show('grainEnding',grainEnds[arg][0],harvestView+'<p>'+grainEnds[arg][1]+'</p>'+
        actions(...(act==='grainRead'?[['harvestBook','回穗燈簿']]:[['grainChoice','重選結局'],['orbitGate','前往星渡'],['track','繼續任務']]),['close','收起']),'千穗原　／　尾聲')
      break
    }
    case 'glazeGate': return glazeGate()
    case 'glazeBook': return glazeBook()
    case 'reflectionLesson': return reflectionLesson(Number(arg||0))
    case 'reflectionQuiz': return revise('reflectionReview',Number(arg))
    case 'glazeStudio': return glazeStudio()
    case 'fireMode':
      if(!s.forge.glaze.origin || !['glazeStudio','glazeFight'].includes(panel)) break
      s.forge.glaze.hot=arg==='1'
      storeGame()
      refresh()
      if(panel==='glazeFight') return glazeInteraction(s.map===26?'firedoor':'loong')
      return glazeStudio()
    case 'rotateShard':
      if(panel==='mendVessel' && rotateShard(s,Number(arg),Number(detailArg))) {
        storeGame()
        refresh()
        if(restored(s.forge.glaze) & (1<<Number(arg))) sound(chimes[arg])
        mendVessel(Number(arg),Number(detailArg))
      }
      break
    case 'paintSpirit':
      if(panel==='glazeStudio' && paintSpirit(s,Number(arg))) {
        storeGame()
        glazeStudio()
      }
      break
    case 'echoNote':
      if(panel==='playEcho' && s.map===27) {
        sound(chimes[arg])
        playEcho([...played,Number(arg)])
      }
      break
    case 'goPottery':
    case 'goPalace':
      if(!s.forge.frost.end || (act==='goPalace' && !s.forge.glaze.stage)) break
      if(!play) start()
      switchMap(act==='goPottery'?26:27)
      break
    case 'takeClay':
      if(s.map!==26 || s.forge.glaze.origin) break
      s.forge.glaze.origin=s.forge.frost.end
      storeGame()
      refresh()
      talk(5,'泥板上的字','阿岫畫下三樣東西，一朵荷花、一排瓷架和一顆柿子。「轉動瓷片，讓金線接成一圈。修好一件，窯門就會開。」',['track','去荷塘'],['close','自己走走'])
      break
    case 'glazeEnd':
    case 'glazeRead': {
      const p=s.forge.glaze
      if(!Object.hasOwn(glazeEnds,arg)) break
      if(act==='glazeEnd') {
        if(s.map!==27 || p.stage!==2 || (arg==='和' && !p.song)) break
        p.end=arg
        if(!p.book.includes(arg)) p.book.push(arg)
        storeGame()
        refresh()
      }
      if(p.book.includes(arg)) talk(5,...glazeEnds[arg],...(p.end?[['harvestGate','沿水入千穗原']]:[]),['glazeBook','瓷聲譜'],['close','收起'])
      break
    }
    case 'frostCover':
      cover(9,'frost')
      if(location.protocol!=='file:') history.replaceState(null,'','#frost')
      break
    case 'frostGate': return frostGate()
    case 'frostBook': return frostBook()
    case 'watchLesson': return watchLesson(Number(arg||0),Number(detailArg??-1))
    case 'resumeRescue':
      if(panel==='watchLesson' && s.map===24 && s.forge.frost.origin && rescueSites[Number(arg)]) return frostInteraction('rescue'+arg)
      break
    case 'watchQuiz': return watchQuiz(Number(arg))
    case 'watchPick': return watchPick(Number(arg))
    case 'snowCamp': return snowCamp()
    case 'trainSnow':
      if(panel==='snowCamp' && trainSnow(s,Number(arg))) {
        storeGame()
        snowCamp()
      }
      break
    case 'goPost':
    case 'goLake':
      if(!s.forge.spring.end || (act==='goLake' && !s.forge.frost.stage)) break
      if(!play) start()
      switchMap(act==='goPost'?24:25)
      break
    case 'takeStamp':
      if(s.map!==24 || s.forge.frost.origin) break
      s.forge.frost.origin=s.forge.spring.end
      storeGame()
      refresh()
      talk(6,'三盞手燈','車伕、繡娘和小驛卒，各有一句暗號。到覆雪車、馬棚與石橋回應他們。救回一人就能敲鐘。',['track','追隨車轍'],['watchLesson','看更籌盤'],['close','自己走走'])
      break
    case 'frostEnd':
    case 'frostRead': {
      const p=s.forge.frost
      if(!Object.hasOwn(frostEnds,arg)) break
      if(act==='frostEnd') {
        if(s.map!==25 || p.stage!==2 || (arg==='家' && !p.clue)) break
        p.end=arg
        if(!p.book.includes(arg)) p.book.push(arg)
        storeGame()
        refresh()
      }
      if(p.book.includes(arg)) talk(6,...frostEnds[arg],...(p.end?[['glazeGate','赴柿雨窯']]:[]),['frostBook','雪驛名冊'],['close','收起'])
      break
    }
    case 'springCover':
      cover(9,'spring')
      if(location.protocol!=='file:') history.replaceState(null,'','#spring')
      break
    case 'springGate':
      springGate()
      break
    case 'springBook':
      springBook()
      break
    case 'goBrook':
    case 'goLotus':
      if(!s.forge.end || (act==='goLotus' && !s.forge.spring.stage)) break
      if(!play) start()
      switchMap(act==='goBrook'?22:23)
      break
    case 'takeBowl':
      if(s.map!==22 || s.forge.spring.origin) break
      s.forge.spring.origin=s.forge.end
      storeGame()
      refresh()
      talk(22,'碗裡的春天','一尾小魚從碗裡探出頭。「娘在沉月臺。夏、秋、冬讓她藏在水車、紙鳶鋪和石燈裡了。」先找回兩枚歲籽就能上橋。',
        ['track','尋歲籽'],['koiHouse','看看小魚'],['close','自己走走'])
      break
    case 'koiHouse':
      koiHouse()
      break
    case 'feedKoi':
      if(panel==='koiHouse') show('feedConfirm','交給'+allyName()+'餵養？',
        '<p>'+springScales[arg]+'季歲籽只可使用一次。餵養後，小鯉升一階，'+allyName()+'本輪單招破招 ＋3。之後無法改派。</p>'+
        actions(['giveSeed.'+arg,'確認餵養'],['koiHouse','取消']))
      break
    case 'giveSeed':
      if(panel==='feedConfirm' && feedKoi(s,Number(arg))) {
        storeGame()
        sound('bell')
        koiHouse()
      }
      break
    case 'springStudy':
      springStudy(Number(arg||0))
      break
    case 'termPuzzle':
      termPuzzle(Number(arg))
      break
    case 'termPick':
      termPick(Number(arg))
      break
    case 'springEnd': {
      const p=s.forge.spring
      if(s.map===23 && p.stage===2 && Object.hasOwn(springEnds,arg) && (arg!=='信' || p.letter)) {
        p.end=arg
        p.book=unique(p.book,arg)
        storeGame()
        refresh()
        springFinale(arg)
      }
      break
    }
    case 'springRead':
      if(s.forge.spring.book.includes(arg)) springFinale(arg)
      break
    case 'forgeCover':
      cover(9,'forge')
      if(location.protocol!=='file:') history.replaceState(null,'','#forge')
      break
    case 'forgeGate':
      forgeGate()
      break
    case 'enterPass':
    case 'enterKiln':
      if(!s.lamps.end || (act==='enterKiln' && !s.forge.met)) break
      if(!play) start()
      switchMap(act==='enterPass'?20:21)
      break
    case 'takeSteel':
      if(s.map!==20 || s.forge.met) break
      Object.assign(s.forge,{met:true,gear:[1,1,1],style:1})
      storeGame()
      refresh()
      armory()
      break
    case 'compareGear': return compareGear(Number(arg))
    case 'armory':
      armory(Number(arg||0))
      break
    case 'equip':
    case 'style': {
      const slot=act==='style'?3:Number(arg), n=Number(detailArg??arg)
      if(!['armory','compareGear'].includes(panel) || !s.forge.met) break
      if(act==='style' && forgeStyles[n]) s.forge.style=n
      else if(gearOpen(s.forge,slot,n)) s.forge.gear[slot]=n
      else break
      storeGame()
      armory(slot)
      break
    }
    case 'ascendPet':
      ascendPet(Number(arg))
      break
    case 'shape':
      if(panel==='ascendPet' && evolve(s,Number(arg),Number(detailArg))) {
        storeGame()
        if(play) refresh()
        ascendPet(Number(arg))
      }
      break
    case 'forgeStudy':
      forgeStudy()
      break
    case 'forgeTest':
      forgeTest(Number(arg))
      break
    case 'steelAnswer':
      steelAnswer(Number(arg))
      break
    case 'buildBook':
      buildBook()
      break
    case 'saveBuild':
    case 'overwriteBuild': {
      const f=s.forge, i=Number(arg)
      if(!f.met || ![0,1,2].includes(i) || panel!==(act==='saveBuild'?'buildBook':'replaceBuild')) break
      if(f.sets[i] && act==='saveBuild') return show('replaceBuild','覆寫第 '+(i+1)+' 組配裝？',
        actions(['overwriteBuild.'+i,'確認覆寫'],['buildBook','取消']))
      f.sets[i]=[f.style,...f.gear]
      storeGame()
      buildBook()
      break
    }
    case 'loadBuild': {
      const set=s.forge.sets[Number(arg)]
      if(panel!=='buildBook' || !validBuild(s.forge,set)) break
      s.forge.style=set[0]
      s.forge.gear=set.slice(1)
      storeGame()
      armory()
      break
    }
    case 'forgeRecord':
      forgeRecord()
      break
    case 'runKiln':
      if(s.forge.end) show('restartKiln',arg==='1'?'挑戰逆火？':'重返試劍？',
        '<p>本次層數和回合將歸零。保留結局、裝備和最佳戰績。</p>'+actions(['beginRun.'+arg,'從第一層開始'],['forgeRecord','取消']))
      break
    case 'beginRun':
      if(panel!=='restartKiln' || !s.forge.end) break
      Object.assign(s.forge,{hard:arg==='1',floor:0,turns:0})
      if(!play) start()
      switchMap(21)
      break
    case 'recast':
      if(s.forge.end && s.forge.floor===3 && !s.forge.hard) {
        if(!play) start()
        if(s.map!==21) switchMap(21)
        forgeChoice()
      }
      break
    case 'forgeEnd':
      if(s.map===21 && s.forge.floor===3 && !s.forge.hard && Object.hasOwn(forgeEnds,arg) && (arg!=='渡' || s.forge.clues===7)) {
        s.forge.end=arg
        s.forge.book=unique(s.forge.book,arg)
        storeGame()
        refresh()
        forgeFinale(arg)
      }
      break
    case 'readForge':
      if(s.forge.book.includes(arg)) forgeFinale(arg)
      break
    case 'lampGate':
      lampGate()
      break
    case 'lampLog':
      lampLog()
      break
    case 'quay':
      if(!s.silkEnd) break
      if(!play) start()
      switchMap(19)
      break
    case 'visitLamp': {
      if(!s.silkEnd) return lampGate()
      const i=Number(arg)
      if(!Number.isInteger(i) || i<0 || i>=lampMaps.length) break
      if(!play) start()
      switchMap(lampMaps[i],i+1)
      break
    }
    case 'lampLesson':
      show('lampLesson','八方引燈',`<div class="vista quay"></div>
        ${rules(['先認方位','沿用八方圖的後天八卦，上北下南。'],['再變爻','每翻一條爻，實線變斷線、斷線變實線。'],
          ['例','北方坎卦的中爻由陽轉陰，變為坤卦，燈就落在西南。'],['獎勵','引燈是遊戲練習。答對八題得一枚潮珠，迎戰渡鯨時多一格靈力。'])}
        <div class="silkQuiz">${[6,1,4,3,7,0,5,2].map((n,i)=>btn('lampTest.'+n,'第'+(i+1)+'題'+(s.lamps.course & (1<<n)?' ✓':''),'line')).join('')}</div>
        ${actions(['directions','八方圖'],['silkStudy','變爻課'],['studyPlan','修習清單'])}`,'傳承書院　／　引燈 '+countBits(s.lamps.course)+' / 8')
      break
    case 'lampTest':
      lightWheel(Number(arg),false)
      break
    case 'lightPath':
      if(s.lamps.trip) lightWheel(([0,3,5][s.lamps.trip-1]+({剪:0,留:1,織:2}[s.silkEnd]))%8,true)
      break
    case 'pointLamp':
      lightAnswer(Number(arg))
      break
    case 'lightHint':
      if(panel==='lightWheel') $('#lightTip').innerHTML='變爻後得到'+gua[compassGua[activeLamp.target]].join('為')+'。在外圈找相同的卦。'
      break
    case 'tend':
      if(panel==='chooseLamp') saveLamp(Number(arg))
      break
    case 'sealLamp':
      if(s.map===19 && s.lamps.won && !s.lamps.end && Object.hasOwn(lampEnds,arg) && (arg!=='同' || lampCount(s.lamps)===3)) {
        s.lamps.end=arg
        s.lamps.book=unique(s.lamps.book,arg)
        storeGame()
        refresh()
        lampEpilogue(arg)
      }
      break
    case 'readLamp':
      if(s.lamps.book.includes(arg)) lampEpilogue(arg)
      break
    case 'previewSilk':
      if(!official) show('previewSilk','丹楓里・一縷紅線',`<div class="vista brocade"></div>
        <p>潮下城寄來一隻繡著楓葉的小鞋。選擇卷九結局，決定追線的起點和戰鬥的第一道織紋。這段旅程不寫入正篇。</p>
        ${actions(['borrowSilk.浮','托城出海'],['borrowSilk.沉','點亮窗燈'],['borrowSilk.渡','重開郵路'])}`,'照夜行　／　卷十試玩')
      break
    case 'enterSilk':
      if (!s.moonEnd) break
      if (!play) start()
      switchMap(17)
      break
    case 'takeShuttle':
      if (s.map===17 && !s.silk) {
        s.silk=1
        storeGame()
        command('track')
      }
      break
    case 'ascendLoom':
      if (s.map===17 && s.silk>=2) switchMap(18)
      break
    case 'silkEnd':
      if(s.map!==18 || s.silk!==3 || s.silkEnd || !Object.hasOwn(silkEndings,arg) || (arg==='織' && s.patterns!==15)) break
      s.silkEnd=arg
      s.silks=unique(s.silks,arg)
      storeGame()
      refresh()
      silkFinale(arg)
      break
    case 'readSilk':
      if(s.silks.includes(arg)) silkFinale(arg,true)
      break
    case 'moonStudy':
      moonStudy(Number(arg || 0))
      break
    case 'moonQuiz':
      revise('moonReview',Number(arg))
      break
    case 'previewMoon':
      if (!official) show('previewMoon','望潮港・來路',`<div class="vista harbor"></div>
        <p>選擇留聲琴的結局，會改變信的來處、尋路順序與戰鬥起手。這段試玩不會寫入正篇。</p>
        ${actions(['borrowMoon.還','還雨竹林'],['borrowMoon.藏','藏聲於琴'],['borrowMoon.續','續上新弦'])}`,'照夜行　／　卷九試玩')
      break
    case 'enterMoon':
      if (!s.rainEnd) break
      if (!play) start()
      switchMap(15)
      break
    case 'openLetter':
      if (s.map===15 && !s.moon) {
        s.moon=1
        storeGame()
        close()
        command('track')
      }
      break
    case 'lightMoon':
      lightMoon(Number(arg),Number(detailArg))
      break
    case 'diveMoon':
      if (s.map===15 && s.moon>=2) switchMap(16)
      break
    case 'moonEnd':
      if (s.map!==16 || s.moon!==3 || s.moonEnd || !Object.hasOwn(moonEndings,arg) || (arg==='渡' && s.beacons!==15)) break
      s.moonEnd=arg
      s.moons=unique(s.moons,arg)
      storeGame()
      refresh()
      moonFinale(arg)
      break
    case 'readMoon':
      if (s.moons.includes(arg)) moonFinale(arg,true)
      break
    case 'previewRain':
      if (!official) show('previewRain','聽雨坪・來路',`<div class="vista rain"></div>
        <p>千燈窟裡的日輪下起雨來。岑絮忽然捉住你的手。「等等，那是我爹的聲音。」</p>
        <small>選卷七結局，帶星砂和小白上山。水路順序與敵方起手式會改變。獨立試玩不存檔。</small>
        ${actions(['borrowRain.名','刻下名字'],['borrowRain.燈','留下長明燈'],['borrowRain.路','畫第九條路'])}`,'照夜行　／　卷八試玩')
      break
    case 'branch':
      if (panel==='record' || panel==='alternate') branch(Number(arg))
      break
    case 'alternate':
      if (panel==='branch') branch(Number(arg),detailArg)
      break
    case 'enterRain':
      if (!s.sandEnd) break
      if (!play) start()
      switchMap(13)
      break
    case 'listen':
      if (s.map!==13 || s.rain) break
      s.rain=1
      storeGame()
      goto(quest(s)[0])
      break
    case 'practiceRain':
      waterBoard(Number(arg),false)
      break
    case 'water':
      if (panel==='water') waterStep(Number(arg))
      break
    case 'hintWater':
      if (panel==='water') $('#ripple').textContent=waterHint()
      break
    case 'resetWater':
      if (panel==='water') waterBoard(water.i,water.story)
      break
    case 'toStage':
      if (s.map===13 && s.rain>=2) switchMap(14)
      break
    case 'rainEnd':
      if (s.map!==14 || s.rain!==3 || s.rainEnd || !Object.hasOwn(rainEndings,arg) || (arg==='續' && s.drops!==15)) break
      s.rainEnd=arg
      s.rains=unique(s.rains,arg)
      storeGame()
      refresh()
      rainFinale(arg)
      break
    case 'readRain':
      if (s.rains.includes(arg)) rainFinale(arg,true)
      break
    case 'bonds':
      bonds()
      break
    case 'findBell':
      if (!s.sandEnd) break
      if (!play) start()
      switchMap(arg==='1'?11:0)
      goto('bond'+arg)
      break
    case 'listenAgain':
      toast(arg==='1'?'想想日輪前的「'+s.sandEnd+'」。':'試試看泉水裡的倒影。')
      break
    case 'tieBell':
      if (!s.sandEnd || panel!=='talk' || s.map!==[0,11][arg] || s.ties & (1<<arg)) break
      s.ties |= 1<<arg
      storeGame()
      refresh()
      sound('bell')
      oldBell(Number(arg))
      toast('舊鈴已尋回，潮珠 ＋1')
      break
    case 'memory':
      if (s.ties & (1<<arg)) oldBell(Number(arg))
      break
    case 'cover':
      cover(Number(arg))
      if (arg<9) leaf(coverLooks[arg],coverLooks[Number(arg)+9])
      if (location.protocol !== 'file:') history.replaceState(null, '', covers[Number(arg)])
      break
    case 'previewSand':
      show('previewSand','流沙驛・來路',`<div class="vista oasis"></div><p>懸歲臺上落下一盞燈。燈心是一小撮黃沙，裡頭有人在喊你的名字。</p>
        <small>選擇卷六結局，帶望舒和照影入驛。前情會改變敵人的來襲方位。試玩不存檔，回首頁即結束。</small>
        ${actions(['borrowSand.返','收線回家'],['borrowSand.遠','放飛紙鳶'],['borrowSand.環','繫成環結'])}`,'照夜行　／　卷七試玩')
      break
    case 'spar':
      sparring()
      break
    case 'sparPair':
    case 'orbitDemo':
    case 'harvestDemo':
    case 'glazeDemo':
    case 'frostDemo':
    case 'springDemo':
    case 'forgeDemo':
    case 'lampDemo':
    case 'borrowSilk':
    case 'borrowMoon':
    case 'borrowRain':
    case 'borrowSand': {
      const orbitDemo=act==='orbitDemo'
      const fieldDemo=orbitDemo || act==='harvestDemo'
      const potteryDemo=fieldDemo || act==='glazeDemo'
      const lateDemo=potteryDemo || act==='springDemo' || act==='frostDemo'
      if (official || (act==='sparPair'?panel!=='spar':panel!==(orbitDemo?'orbitGate':fieldDemo?'harvestGate':act==='glazeDemo'?'glazeGate':act==='frostDemo'?'frostGate':act==='springDemo'?'springGate':act==='forgeDemo'?'forgeGate':act==='lampDemo'?'lampGate':act==='borrowSilk'?'previewSilk':act==='borrowMoon'?'previewMoon':act==='borrowRain'?'previewRain':'previewSand'))) break
      spar=act==='sparPair'
      const prior=act==='borrowSand'?arg:'返'
      official=s
      s={...fresh(),started:true,fox:true,mirror:true,fire:true,thunder:true,wolf:true,ending:'鈴',
        lights:3,seals:8,victories:12,tide:4,finale:'燈',honours:['燈'],peak:6,starlit:true,feathers:7,
        skyEnding:'路',skies:['路'],clock:3,gears:7,valve:'火',best:10,cityEnd:'晨',clocks:['晨'],
        mist:3,tiles:7,crossing:'舟',marshEnd:'圖',marshBook:['圖'],recordTurns:12,
        wind:3,kites:15,trails:[0,0,0,0,0,15,0,0,0,0,0],loop:prior==='環',windBest:11,windEnd:prior,flights:[prior],
        ranks:[1,1,2,2,2,3,3,0,0,0,0],companion:'hare',reserve:'tiger',sound:s.sound,map:11,x:835,y:769}
      if (act==='borrowSilk' || act==='lampDemo' || act==='forgeDemo' || lateDemo) {
        const moonEnd=act==='borrowSilk'?arg:'渡'
        Object.assign(s,{map:17,sand:3,mirrors:15,sandEnd:'名',caravans:['名'],sandBest:12,companion:'turtle',reserve:'crane',
          rain:3,drops:15,rainEnd:'還',rains:['還'],rainBest:13,moon:3,beacons:15,moonEnd,moons:[moonEnd],moonBest:14,victories:20})
        s.ranks[8]=s.ranks[9]=2
        if(act==='lampDemo' || act==='forgeDemo' || lateDemo) {
          const silkEnd=act==='lampDemo'?arg:'織'
          Object.assign(s,{map:19,silk:3,patterns:15,silkEnd,silks:[silkEnd],silkBest:14,companion:'panda',reserve:'turtle'})
          s.ranks[10]=2
          if(act==='forgeDemo' || lateDemo) {
            Object.assign(s,{map:20,victories:25})
            s.ranks[9]=s.ranks[10]=3
            const lampEnd=lateDemo?'同':arg
            Object.assign(s.lamps,{won:true,found:7,choices:[1,2,1],end:lampEnd,book:[lampEnd],best:13})
            if(lateDemo) {
              const forgeEnd=act==='springDemo'?arg:'渡'
              Object.assign(s,{map:22,bond:'金桂'})
              Object.assign(s.forge,{met:true,gear:[2,2,3],style:1,clues:7,end:forgeEnd,book:[forgeEnd],floor:3,turns:27,best:[27,0]})
              s.forge.forms[10]=1
              s.forge.forms[9]=2
              if(act==='frostDemo' || potteryDemo) {
                const springEnd=potteryDemo?'信':arg
                Object.assign(s,{map:24,x:704,y:606})
                s.forge.gear=[...springSet]
                Object.assign(s.forge.spring,{origin:forgeEnd,seeds:7,care:[10,9,10],stage:2,letter:springEnd==='信',end:springEnd,book:[springEnd],best:[13,0]})
                if(potteryDemo) {
                  if(fieldDemo) {
                    Object.assign(s.forge.glaze,{origin:'家',tiles:s.forge.glaze.tiles.map(row=>row.map(()=>0)),stage:2,song:true,end:'和',book:['和'],best:[13,0,0,0]})
                  }
                  Object.assign(s,{map:26,x:790,y:655,victories:26})
                  const frostEnd=fieldDemo?'家':arg
                  Object.assign(s.forge.frost,{origin:springEnd,saved:7,stage:2,clue:frostEnd==='家',end:frostEnd,book:[frostEnd],best:[12,0]})
                  if(fieldDemo)Object.assign(s,{map:28,x:835,y:753,victories:28})
                  if(orbitDemo) {
                    s.harvest.origin='和'
                    for(const j of [3,2,5,5])turnCanal(s,0,j)
                    Object.assign(s.harvest,{end:'留',book:['留'],wins:1,best:[7,0]})
                    s.harvest.levels[10]=1
                    Object.assign(s,{map:29,x:835,y:768})
                  }
                }
              }
            }
            s.lamps.marks[10]=7
          }
        }
      }
      if (act==='borrowMoon') {
        Object.assign(s,{map:15,sand:3,mirrors:15,sandEnd:'名',caravans:['名'],sandBest:12,companion:'crane',reserve:'dragon',
          rain:3,drops:15,rainEnd:arg,rains:[arg],rainBest:13,victories:18})
        s.ranks[8]=2
      }
      if (act==='borrowRain') {
        Object.assign(s,{map:13,sand:3,mirrors:15,sandEnd:arg,caravans:[arg],sandBest:12,companion:'stag',reserve:'fox',victories:16})
        s.ranks[7]=2
      }
      if (spar) {
        const [companion,reserve]=pairArts[Number(arg)].pair
        Object.assign(s,{companion,reserve,map:12,sand:2,mirrors:7})
        if (['crane','turtle','panda'].includes(reserve)) {
          Object.assign(s,{sand:3,sandEnd:'名',caravans:['名'],sandBest:12,rain:3,drops:7,rainEnd:'還',rains:['還'],rainBest:14,victories:16})
          s.ranks[7]=s.ranks[8]=1
          if (reserve==='turtle' || reserve==='panda') {
            Object.assign(s,{moon:3,beacons:7,moonEnd:'浮',moons:['浮'],moonBest:13})
            s.ranks[9]=1
            if(reserve==='panda') {
              Object.assign(s,{silk:3,patterns:7,silkEnd:'留',silks:['留'],silkBest:12,victories:18})
              s.ranks[10]=1
            }
          }
        }
      }
      $('#guest').hidden=false
      start()
      if (spar) fight()
      break
    }
    case 'enterSand':
      if (s.windEnd && s.map===10) switchMap(11)
      break
    case 'seekGlass':
      if (s.map!==11 || s.sand) break
      s.sand=1
      storeGame()
      close()
      toast('驛站裡藏著三面鏡。先去西邊的紅帳。')
      break
    case 'practiceGlass':
      if (s.mirrors & (1<<Number(arg))) startGlass(Number(arg))
      break
    case 'retryGlass':
      if (panel==='glass') startGlass(glassIndex)
      break
    case 'rotateGlass':
      if (panel!=='glass') break
      glassMask^=1<<Number(arg)
      glassTurns++
      drawGlass(false,Number(arg))
      break
    case 'hintGlass':
      if (panel==='glass') drawGlass(true)
      break
    case 'lightGlass':
      finishGlass()
      break
    case 'toCave':
      if (s.sand>=2 && s.map===11) switchMap(12)
      break
    case 'sandEnd':
      if (s.sand!==3 || s.sandEnd || (arg==='路' && s.mirrors!==15)) break
      s.sandEnd=arg
      s.caravans=unique(s.caravans,arg)
      storeGame()
      refresh()
      sound('bell')
      sandFinale(arg)
      break
    case 'readSand':
      if (panel==='record' && s.caravans.includes(arg)) sandFinale(arg,true)
      break
    case 'duos':
      partners()
      break
    case 'pair':
      if (panel!=='duos' || !s.fox || !availablePet(s,arg) || !s.ranks[pets.indexOf(arg)] || arg===s.companion) break
      s.reserve=arg
      storeGame()
      partners()
      break
    case 'directions':
      directions()
      break
    case 'quizBearing': {
      const pending=s.review || (~s.compass & 255)
      const i=bearings.findIndex((_,j)=>pending & (1<<j))
      quizBearing(i<0?(bearingQuestion+1)%8:i)
      break
    }
    case 'pickBearing':
      checkBearing(Number(arg))
      break
    case 'previewWind':
      show('previewWind','風把信吹向哪裡？',`<div class="vista valley"></div>
        <p>離家二十四年的鳶匠回到茶屋。母親看著他，問他要不要等兒子回來。</p>
        <small>選擇卷五結局，帶照影與晷明入谷。不同結局會改變開場和風向。試玩不存檔，回首頁即結束。</small>
        ${actions(['borrowWind.橋','接起石橋'],['borrowWind.舟','拆橋行舟'],['borrowWind.圖','傳圖共守'])}`, '照夜行　／　卷六試玩')
      break
    case 'borrowWind':
      if (panel !== 'previewWind' || official) break
      official = s
      s = {...fresh(),started:true,fox:true,mirror:true,fire:true,thunder:true,wolf:true,ending:'鈴',
        lights:3,seals:8,victories:10,tide:4,finale:'燈',honours:['燈'],peak:6,starlit:true,feathers:7,
        skyEnding:'路',skies:['路'],clock:3,gears:7,valve:'火',best:10,cityEnd:'晨',clocks:['晨'],
        mist:3,tiles:7,crossing:'舟',marshEnd:arg,marshBook:[arg],recordTurns:12,
        ranks:[1,1,2,2,2,3,0,0,0,0,0],companion:'tiger',reserve:'qilin',sound:s.sound,map:9,x:823,y:740}
      $('#guest').hidden=false
      start()
      break
    case 'enterWind':
      if (s.marshEnd) switchMap(9)
      break
    case 'seekKites':
      if (s.map!==9 || s.wind) break
      s.wind=1
      storeGame()
      close()
      toast('春風起，去西邊的桃枝下尋找家書。')
      break
    case 'season':
      if (panel!=='vane') break
      s.season=Number(arg)
      storeGame()
      close()
      sound('wind')
      toast(seasons[s.season]+'風起，前往'+ribbons[s.season]+'。')
      break
    case 'ascendWind':
      if (s.wind>=2 && s.map===9) switchMap(10)
      break
    case 'tie':
      if (panel==='knot') {
        if (longitude(Number(arg))===90*knots) knot(knots+1)
        else toast('線鬆了。'+terms[arg]+'是 '+longitude(Number(arg))+'°，再試一次。')
      }
      break
    case 'windEnd':
      if (s.wind!==3 || s.windEnd || (arg==='環' && !s.loop)) break
      s.windEnd=arg
      s.flights=unique(s.flights,arg)
      storeGame()
      refresh()
      sound('bell')
      windFinale(arg)
      break
    case 'readWind':
      if (panel==='record' && s.flights.includes(arg)) windFinale(arg,true)
      break
    case 'terms':
      calendarPage(Number(arg || 0))
      break
    case 'pinTerm':
      if (panel!=='terms') break
      if (s.pins.includes(termIndex)) s.pins=s.pins.filter(n=>n!==termIndex)
      else s.pins.push(termIndex)
      storeGame()
      $('[data-do="pinTerm"]').textContent=s.pins.includes(termIndex)?'取消收藏':'收藏節氣'
      break
    case 'saveField':
      if (panel!=='terms') break
      s.observations[termIndex]=$('#observation').value.trim()
      if (storeGame()) toast('手記已儲存在本機。')
      else if (official) toast('試玩手記只保留到離開前。')
      break
    case 'testTerm':
      testTerm(termIndex)
      break
    case 'answerTerm':
      if (panel==='testTerm') answerTerm(Number(arg))
      break
    case 'notebook':
      notebook()
      break
    case 'previewMarsh':
      show('previewMarsh','消失在橋上的人',`<div class="vista marsh"></div>
        <p>百工鐘一響，水道裡漂出半支船槳。上面一筆一畫刻著「救救我哥哥」。</p>
        <small>選擇卷四結局，帶晷明和霜翎入澤。它會改變線索和敵方陣序。試玩不存檔，回首頁即結束。</small>
        ${actions(['mist.晨','敲響晨鐘'],['mist.夜','留下魚燈'],['mist.傳','傳下鐘譜'])}`, '照夜行　／　卷五試玩')
      break
    case 'mist':
      if (panel !== 'previewMarsh' || official) break
      official = s
      s = {...fresh(), started:true, fox:true, mirror:true, fire:true, thunder:true, wolf:true, ending:'鈴',
        lights:3, seals:8, victories:9, tide:4, finale:'燈', honours:['燈'], peak:6, starlit:true, feathers:7,
        skyEnding:'路', skies:['路'], clock:3, gears:7, blueprint:arg==='傳', valve:'火', best:10,
        cityEnd:arg, clocks:[arg], ranks:[1,1,2,2,3,0,0,0,0,0,0], companion:'qilin', reserve:'bird',
        sound:s.sound, map:7, x:782, y:720}
      $('#guest').hidden = false
      start()
      break
    case 'enterMarsh':
      if (s.cityEnd) switchMap(7)
      break
    case 'seek':
      if (s.map !== 7 || s.mist) break
      s.mist = 1
      storeGame()
      close()
      toast(quest(s)[2])
      break
    case 'dive':
      if (s.mist >= 2 && s.map === 7) switchMap(8)
      break
    case 'ford':
      if (s.map !== 8) break
      s.crossing = arg
      storeGame()
      close()
      toast(arg === '舟' ? '斷槳護身・減傷 20' : '橋釘破陣・破招 ＋14')
      break
    case 'marshEnd':
      if (s.mist !== 3 || s.marshEnd || (arg === '圖' && s.tiles !== 7)) break
      s.marshEnd = arg
      s.marshBook = unique(s.marshBook,arg)
      storeGame()
      refresh()
      sound('bell')
      marshFinale(arg)
      break
    case 'readMist':
      if (panel === 'record' && s.marshBook.includes(arg)) marshFinale(arg,true)
      break
    case 'square':
      squareLesson()
      break
    case 'studySquare':
      if (Number(arg) <= s.square) beginSquare(Number(arg))
      break
    case 'stone':
      swapStone(Number(arg))
      break
    case 'hintSquare': {
      const i = luo.findIndex((n,j)=>board[j] !== n)
      selected = -1
      paintSquare()
      const other = board.indexOf(luo[i])
      for (const j of [i,other]) $('.jadeBoard').children[j].classList.add('suggest')
      $('.jadeSum').prepend('試著交換 ' + board[i] + ' 和 ' + board[other] + '。')
      break
    }
    case 'restartSquare':
      beginSquare(level,inMarsh)
      break
    case 'previewCity':
      previewCity()
      break
    case 'visit':
      if (panel !== 'previewCity' || official) break
      official = s
      s = { ...fresh(), started:true, fox:true, mirror:true, fire:true, thunder:true, wolf:true, ending:'鈴',
        lights:3, seals:8, victories:7, tide:4, finale:'燈', honours:['燈'], peak:6, starlit:true, feathers:7,
        skyEnding:arg, skies:[arg], ranks:[1,1,2,2,0,0,0,0,0,0,0], companion:'bird', reserve:'dragon',
        sound:s.sound, map:5, x:830, y:740 }
      $('#guest').hidden = false
      start()
      break
    case 'previewStars':
      previewStars()
      break
    case 'borrow':
      if (panel !== 'previewStars' || official) break
      official = s
      s = { ...fresh(), started:true, fox:true, mirror:true, fire:true, thunder:true, wolf:true, ending:'鈴',
        lights:3, seals:8, victories:5, tide:4, finale:arg, honours:[arg], ranks:[1,1,1,0,0,0,0,0,0,0,0], companion:'dragon',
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
      if (arg) leaf(terrainsCSS[Number(arg)+1])
      break
    case 'startClock':
      if (s.map !== 5 || s.clock) break
      s.clock = 1
      storeGame()
      close()
      toast('酉時・西邊的魚燈亮了')
      break
    case 'sundial':
      if (s.map === 5 && s.clock) timeWheel(true)
      break
    case 'wind': {
      if (panel !== 'sundial') break
      s.hour = Number(arg)
      storeGame()
      close()
      const active = shiftHours.indexOf(s.hour)
      const spot = active >= 0 ? shifts[active] : !s.hour && s.gears === 7 ? ['chest','木匣'] : null
      if (spot) goto(spot[0])
      else toast(hours[s.hour] + '時・此刻街上安靜，試試清晨、正午或黃昏。')
      break
    }
    case 'hours':
      timeWheel()
      break
    case 'timeTable':
      timeWheel(false,true)
      break
    case 'studyTime': {
      const i = Number(arg)
      $('.hourWheel strong').textContent = hours[i] + '時'
      $('#clockHint').textContent = hours[i] + '時　' + range(i) + ' 時。下一個是' + hours[(i+1)%12] + '時。'
      break
    }
    case 'guessTime':
      guessTime(Number(arg))
      break
    case 'descend':
      if (s.clock >= 2 && s.map === 5) switchMap(6)
      break
    case 'valve':
      if (s.map !== 6) break
      s.valve = arg
      storeGame()
      close()
      toast(arg === '火' ? '爐火・攻擊 ＋12' : '引水・受傷 −16')
      break
    case 'cityEnd':
      if (s.clock !== 3 || s.cityEnd || (arg === '傳' && !s.blueprint)) break
      s.cityEnd = arg
      s.clocks = unique(s.clocks,arg)
      storeGame()
      refresh()
      sound('bell')
      cityFinale(arg)
      break
    case 'enterCity':
      if (s.skyEnding) switchMap(5)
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
      if (s.reserve === 'fox') s.reserve = ''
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
    case 'ambience':
      setMusic(!ambience)
      menu()
      landscape()
      break
    case 'sound':
      // Before the first tap nothing was heard, so that tap never means off.
      if (!touched && (s.sound || ambience)) awake()
      else {
        // The home page has one speaker button for effects and music. The menu keeps them apart.
        setMusic(play ? ambience : !(s.sound || ambience))
        s.sound = play ? !s.sound : ambience
        storeGame()
        if (play) menu()
        else home()
      }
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
    case 'credits': {
      const year = Math.max(2027, new Date().getFullYear())
      show('credits','素材與製作',`<div class="towerView">${avatar(20)}</div>
        <h3>《天機》企劃與創作　Old Siao</h3>
        <p>Old Siao 構思了《天機》的世界與玩法方向，將東方玄學、靈獸養成與知識傳承融入單機冒險。</p>
        <h3>AI 輔助製作</h3>
        ${rules(['照夜行','Codex 協助程式、劇情與介面製作。'],['渡川','Claude Code 協助前傳的開發。'],['圖像','角色圖集、場景與靈獸共 51 張圖由 OpenAI 圖像工具生成。懸琴臺、月汐書樓與《渡川》的卡片以 SVG 繪製。'],
          ['錄音','流沙驛與千燈窟的配樂由 Sound 生成後剪輯。'],['合成音','首頁、戰鬥與其他地點的六首配樂和戰鬥音效由 Claude Code 協助製作，遊玩時以程式即時合成，未使用取樣。'])}
        <h3 lang="en">Copyright © ${year} Old Siao. All rights reserved.</h3>
        <p>《天機》保留依法享有的著作權。免費遊玩僅供個人體驗。</p>
        <p>除法律允許的使用外，轉載、改作或散布受保護內容前，請先取得權利人同意。引用時請標明《天機》與創作署名。</p>
        <small>第三方套件依各自授權條款使用。現為公開試玩版。</small>
        <h3>讀圖與讀書</h3><p>書院分開標示典籍取象、現代觀測和遊戲規則。可從出處手札查看篇名、圖表及白話說明。</p>
        ${actions(['sourceList','出處手札'],['about','回關於天機'])}`,'天機　／　版本說明')
      break
    }
    case 'about':
      about()
      break
    case 'spirits':
      spirits()
      break
    case 'beast':
      spirits(Number(arg))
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
    case 'teams':
      teams()
      break
    case 'saveTeam': {
      if (panel !== 'teams' || official || !s.fox) break
      const teamsNext = [...s.teams]
      teamsNext[Number(arg)] = [s.companion,s.reserve,s.bond]
      if (storeGame({...s,teams:teamsNext})) teams()
      break
    }
    case 'applyTeam': {
      if (panel !== 'teams' || official || !s.teams[Number(arg)]) break
      const [companion,reserve,bond] = s.teams[Number(arg)]
      if (storeGame({...s,companion,reserve,bond,chase:false})) party()
      break
    }
    case 'talent': {
      const i = Number(arg)
      const choice = Number(cmd.split('.')[2])
      if (s.ranks[i] < 2 || ![1,2].includes(choice)) break
      s.paths[i] = choice
      storeGame()
      spirits(i)
      toast(petNames[i] + (choice === 1 ? '・銳鋒，攻擊 ＋8' : '・堅守，受傷 −6'))
      break
    }
    case 'support':
      if (s.companion === arg || !availablePet(s,arg) || !s.ranks[pets.indexOf(arg)]) break
      s.reserve = s.reserve === arg ? '' : arg
      storeGame()
      spirits(pets.indexOf(arg))
      toast(s.reserve ? petNames[pets.indexOf(arg)] + '會在戰鬥中支援你。' : '後援已撤下。')
      break
    case 'swap':
    case 'invite':
      if (!availablePet(s,act === 'swap' ? 'wolf' : arg)) break
      s.chase = false
      s.companion = act === 'swap' ? 'wolf' : arg
      if (s.reserve === s.companion) s.reserve = ''
      storeGame()
      party()
      break
    case 'learn':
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
    case 'journey':
    case 'profile':
      profile()
      break
    case 'cloudStart':
    case 'cloudChoose':
    case 'cloudKeep':
    case 'cloudPrevious':
    case 'cloudRestore':
    case 'cloudDelete':
    case 'cloudErase':
    case 'cloudOut':
      void cloudCommand(act,arg)
      break
    case 'record':
      record()
      break
    case 'recap':
      if (panel === 'record' && s.clocks.includes(arg)) cityFinale(arg,true)
      break
    case 'prefer':
      if (panel !== 'record') break
      s.coverIndex = Number(arg)
      storeGame()
      if (!play) {
        if (location.protocol !== 'file:') history.replaceState(null,'',location.pathname + location.search)
        cover(s.coverIndex ? s.coverIndex-1 : s.moonEnd ? 9 : s.rainEnd ? 8 : s.sandEnd ? 7 : s.windEnd ? 6 : s.marshEnd ? 5 : s.cityEnd ? 4 : s.skyEnding ? 3 : s.finale ? 2 : Number(!!s.ending))
      }
      record(true)
      toast(blocked || '首頁封面已設定。')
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
    case 'exportLegacy':
      if (!official && panel==='slots') {
        try {
          const copies=previousVersions()
          const data=JSON.parse((arg?copies.find(c=>c.version===Number(arg)):copies[0]).rawCopy)
          if (!loadJourney(data) || data.schema>=23) throw new Error()
          backup(data,'TianJi-Zhaoye-Pre'+(data.schema<=10?11:data.schema+1)+'-')
        } catch { toast('找不到可讀的升級前原檔。') }
      }
      break
    case 'exportAll':
      exportAll()
      break
    case 'applyPack':
      applyPack()
      break
    case 'export':
      backup()
      break
    case 'checkBackup':
      if (!official && panel==='travelDesk') $('#inspectBackup').click()
      break
    case 'import':
      $('#restore').click()
      break
    case 'apply':
      if (panel === 'confirm' && imported) {
        if (!protectedLoad(imported)) break
        imported = null
        home()
        toast(blocked || '旅途已匯入')
      }
      break
    case 'reset':
      show(
        'confirm',
        '從頭啟程？',
        '<h3>將重設</h3>' + rules(['故事','十卷故事、外傳、借春。'],['靈獸','靈獸、升階、進化、覺醒、搭檔默契與歲鯉養成。'],['隨身','裝備與配裝簿、隊伍簿、拓印、當前稱號。']) +
        '<h3>會保留</h3>' + rules(['結局','卷二至十及外傳、劍爐篇、借春的結局印記。'],['紀錄','最佳紀錄、封面設定和三個存檔欄位。'],['會員','會員檔案、修習、傳承箋、手記、收藏。'],['渡川','《渡川》存檔。']) +
          actions(['profile', '先不要'], ['export', '先匯出'], ['erase', '確認重玩']),
      )
      break
    case 'erase':
      if (panel === 'confirm') {
        const { revision, name, face, lessons, seals, marks, note, sound, studyRing, honours, cards, starlit, skies, studies, best, clocks, coverIndex, marshBook, recordTurns, square, flights, windBest, calendar, observations, pins, compass, review, phaseReview, hourReview, caravans, sandBest, rains, rainBest, moons, moonBest, moonStudy, moonReview, silks, silkBest, silkStudy, silkReview, plan } = s
        const spring={...springDefaults(),best:s.forge.spring.best,book:s.forge.spring.book}
        const frost={...frostDefaults(),best:s.forge.frost.best,book:s.forge.frost.book}
        const glaze={...glazeDefaults(),best:s.forge.glaze.best,book:s.forge.glaze.book}
        const forge={...forgeDefaults(),spring,frost,glaze,best:s.forge.best,study:s.forge.study,book:s.forge.book}
        const lamps={...fresh().lamps,book:s.lamps.book,best:s.lamps.best,course:s.lamps.course}
        if (!storeGame({ ...fresh(), orbit:{...orbitDefaults(),best:s.orbit.book.length?s.orbit.best:[0,0],book:s.orbit.book,study:s.orbit.study,review:s.orbit.review},harvest:{...harvestDefaults(),best:s.harvest.book.length?s.harvest.best:[0,0],book:s.harvest.book,study:s.harvest.study},flight:{...flightDefaults(),best:s.flight.best,book:s.flight.book,lesson:s.flight.lesson},tower:{...towerDefaults(),best:s.tower.best,book:s.tower.book,pins:s.tower.pins,study:s.tower.study,review:s.tower.review},bridge:{...bridgeDefaults(),book:s.bridge.book,best:s.bridge.best},bellStudy:s.bellStudy,bellReview:s.bellReview, reflectionStudy:s.reflectionStudy, reflectionReview:s.reflectionReview, watchStudy:s.watchStudy, watchReview:s.watchReview, termStudy:s.termStudy, termReview:s.termReview, forge, lamps, revision, name, face, lessons, seals, marks, note, sound, studyRing, honours, cards, starlit, skies, studies, best, clocks, coverIndex, marshBook, recordTurns, square, flights, windBest, calendar, observations, pins, compass, review, phaseReview, hourReview, caravans, sandBest, rains, rainBest, moons, moonBest, moonStudy, moonReview, silks, silkBest, silkStudy, silkReview, plan })) break
        keepCloud()
        home()
      }
      break
  }
}
document.addEventListener('click', (e) => {
  if (animating) return arena.skip()
  const button = e.target.closest('[data-do]')
  if (button && !button.disabled) {
    button.focus({ preventScroll: true })
    command(button.dataset.do)
  }
})
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  command('close')
})
modal.addEventListener('click', (e) => {
  if (e.target === modal) command('close')
})
window.addEventListener('keydown', (e) => {
  if(e.altKey || e.metaKey || e.ctrlKey || !play)return
  if(modal.open) {
    const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.key]
    if(panel==='flightMap' && delta) {
      e.preventDefault()
      if(!e.repeat)flyStep(s.flight.pos+delta)
    }
    return
  }
  const k = e.key.toLowerCase()
  if (battle) {
    if (animating) {
      if (!e.repeat && /^[1-8]$/.test(k)) arena.skip()
      return
    }
    if (!e.repeat && k === '8') switchSpirit()
    if (!e.repeat && k === '7') cast(15)
    if (!e.repeat && /^[1-6]$/.test(k)) cast(moves(battle)[Number(k) - 1][2])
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
// An iPhone reports a tap beside all buttons only where something listens for it. Any tap may start the music.
$('#home').addEventListener('click',() => {})
// Some browsers trust a page they know well and let it sound at once. Then nobody has to tap.
if (ambience && window.AudioContext) try {
  ctx=new AudioContext()
  ctx.onstatechange=() => { if (ctx.state==='running' && !touched) awake() }
  for (const type of ['pointerdown','keydown']) window.addEventListener(type,() => { ctx.onstatechange=null },{once:true,capture:true})
} catch { /* The first tap tries again. */ }
// Until here only the picture of the page is shown, because its buttons would not answer.
$('#home').classList.add('ready')
if (location.hash==='#spar') sparring()
if (location.hash==='#scroll') scrollGallery()
if (location.hash==='#mobile')mobile()
if (location.hash==='#pilot') trialIntro()
// Google sends people back to one of these. They also open the sign-in while its button is still hidden.
if (reachable && ['#cloud','#cloud-no'].includes(location.hash)) {
  const entered=location.hash==='#cloud'
  trying=true
  history.replaceState(null,'',location.pathname)
  if (!entered) toast('登入沒有完成，可以從會員中心再試一次。',6000)
  void cloudMeet(true,entered).then(taken=>{
    if (taken || !entered || modal.open || play) return
    profile()
    // Safari forgets where a dialog was scrolled to until it has been drawn once.
    requestAnimationFrame(()=>$('#cloud')?.scrollIntoView({block:'center'}))
  })
} else if (reachable && (exchange() || raw===null)) void cloudMeet(true)
// Safari throws away what a page has stored after seven days without a visit. The sign-in stays, so even an empty browser asks.
// On an iPhone the icon on the home screen may keep a journey of its own, so an empty one is no reason for alarm.
if (navigator.standalone && raw===null) toast('這裡還沒有旅程。在 Safari 玩過的話，先到那邊匯出備份，再從這裡的會員中心匯入。',12000)
// The place where the journey goes on is fetched while a visitor reads the cover.
// The small pictures follow, then everything else.
if (classic && !navigator.connection?.saveData) addEventListener('load', async () => {
  // An address that leads straight into a panel or a trial asks for other pictures.
  if (!location.hash || covers.includes(location.hash)) await fetchAhead('actor a0', 'actor a' + petId(), terrainsCSS[s.map])
  await fetchSmall()
  await fetchAll()
})
requestAnimationFrame(tick)
