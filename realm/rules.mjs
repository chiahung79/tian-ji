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
export const pets = ['fox', 'wolf', 'dragon', 'bird', 'qilin', 'tiger', 'hare', 'stag', 'crane', 'turtle', 'panda']
export const petNames = ['小白', '墨狼', '澄瀾', '霜翎', '晷明', '照影', '望舒', '星砂', '弦歌', '澗墨', '緋梭']
export const arts = [
  ['春歸', '療傷 35，擋下本回合攻擊'],
  ['裂月', '突襲，造成高額傷害'],
  ['回瀾', '補滿靈力，準備合擊'],
  ['星火', '立即破勢，下一擊加倍'],
  ['回晝', '回復 20 氣血與一格靈力'],
  ['裂空', '突襲，冷卻僅兩回合'],
  ['月華', '回復 25 氣血並補滿靈力'],
  ['燃犀', '補一包回春散，立即破勢'],
  ['羽幕', '織起 30 點護盾並回一格靈力'],
  ['負城', '護盾 25，每階再加 5，立即破勢'],
  ['飛梭', '回復 18 氣血，補滿靈力'],
]
export const hours = [...'子丑寅卯辰巳午未申酉戌亥']
export const hourAt = (h) => Math.floor(((h + 1) % 24) / 2)
export const hoursScore = (s) => s.studies.toString(2).replaceAll('0','').length
export const starTitles = { 路:'人間燈火', 天:'星河入海', 信:'眾人之圖' }
export const cityEndings = {
  晨:['第一聲早市','晷明咬斷了那根卡住的木楔。鐘過了子時，阿織終於闔上父親的工坊。天亮她重新開門，門楣上多了自己的名字。'],
  夜:['今夜留燈','你把最後一個時辰藏進魚燈。每逢燈節，阿織點燈，便能和父親再走一次長街。只有一個時辰，她從來都準時回家。'],
  傳:['百家百鐘','匠人們照著夾頁裡的圖紙，各自造了一口小鐘。從此一家報錯，百家應聲。晷明頭一回卸下銅甲，睡過了清晨。'],
}
export const marshEndings = {
  橋:['石橋上的名字','你把最後一塊石板鋪回橋心。水慢慢退去，兩岸的人終於能走到彼此身邊。阿荇伸手摸到橋上新刻的兩個字。是她的名字，筆跡和哥哥的一樣。'],
  舟:['兩個船夫','你把石板推入深水，橋斷了。霧散時，阿荇的哥哥站在船頭，撐篙的手還在發抖。兄妹輪流擺渡，再沒有人為了守橋留在水底。'],
  圖:['第九個人','你把兩張石拓疊上水面。原來中宮空著，是要留給過橋的人。每個人只守一程。哥哥走出石庭，阿荇一把抱住他。輪到你了。你在圖上寫下沈硯。'],
}
export const seasons = [...'春夏秋冬']
export const terms = '立春 雨水 驚蟄 春分 清明 穀雨 立夏 小滿 芒種 夏至 小暑 大暑 立秋 處暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒'.split(' ')
export const longitude = i => (315 + 15*i) % 360
export const windEndings = {
  返:['返鄉的紙鳶','你收緊線。谷中所有紙鳶都落下來，變回一封封沾著露水的家書。阿衡在茶屋門口坐了一晚，把母親二十四年的信，一封一封念給她聽。'],
  遠:['天外有風','線在掌心鬆開。紙鳶飛向更遠的山，替遠行的人送去家信。阿衡第一次踏出山谷。他在第一間驛館停下，提筆寫信給自己。'],
  環:['來去有期','你把斷線結成一個環。每一隻紙鳶都能離谷，也認得回家的路。來年穀雨，阿衡在異鄉收到第一封回信。拆開來，裡頭只有一撮新茶。'],
}
export const countBits = n => n.toString(2).replaceAll('0','').length
export const ribbons = ['桃枝','水車','稻穗','茶爐']
export const luo = [4,9,2,3,5,7,8,1,6]
export const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
export const lineSum = (board,line) => line.reduce((sum,i) => sum + board[i],0)
export const aligned = board => lines.filter(line => lineSum(board,line) === 15).length
export const availablePet = (s,id) => !![s.fox, wolfReady(s), s.finale, s.skyEnding, s.cityEnd, s.marshEnd, s.windEnd, s.sandEnd, s.rainEnd, s.moonEnd, s.silkEnd][pets.indexOf(id)]
export const rankOf = (s) => s.ranks?.[pets.indexOf(s.companion)] ?? 0
export const pearls = (s) => s.victories + Number(s.reflectionStudy===65535) + Number(s.watchStudy===4095) + Number(s.termStudy===0xffffff) + Number(s.forge.study===1023) + lampCount(s.lamps) + Number(s.lamps.course===255) + countBits(s.patterns) + Number(s.silkStudy===255) + countBits(s.beacons) + Number(s.moonStudy===255) + countBits(s.drops) + countBits(s.ties) + countBits(s.mirrors) + Number(s.compass===255) + countBits(s.kites) + Number(s.calendar === 0xffffff) + herbsCount(s.tiles) + Number(s.square === 3) + herbsCount(s.gears) + Number(s.blueprint) + Number(s.studies === 4095) + herbsCount(s.shells) + herbsCount(s.feathers) + Number(s.starlit) + Number(s.studyRing === 1023)
  + Number(s.garden === 2) + Number(s.lights === 3) - s.ranks.reduce((a, b) => a + b, 0)
// After a defeat: the pearls that could still make the travelling pair, or a first reserve, stronger.
export const idlePearls = (s) => (s.reserve ? [s.companion,s.reserve] : pets.filter(id => availablePet(s,id)))
  .some(id => s.ranks[pets.indexOf(id)] < 3) ? pearls(s) : 0
export function train(s) {
  if (!s.fox || rankOf(s) >= 3 || pearls(s) < 1) return false
  s.ranks[pets.indexOf(s.companion)]++
  return true
}
// Name, earned or not, how to earn it and its kind. Without a kind it belongs to the ten volumes.
export const badges = (s) => [
  ['守鐘人', !!s.ending, '完成卷一'],
  ['三代拾遺', hasAlbum(s), '集齊渡川手札'],
  ['八印行者', s.seals === 8, '點亮書院八印','修習'],
  ['五行通明', s.studyRing === 1023, '完成五行十題','修習'],
  ['掌燈使', s.honours.includes('燈'), '在潮音洲點燈'],
  ['聽潮客', s.honours.includes('潮'), '讓潮水帶信'],
  ['靈契師', s.ranks.includes(3), '任一靈獸達到三階','靈獸'],
  ['辨北人', s.starlit, '在星圖上找到北極星','修習'],
  ['披星客', s.feathers === 7, '拾回三根信羽'],
  ['引路人', s.skies.includes('路'), '點亮山路'],
  ['放星人', s.skies.includes('天'), '把星還給夜空'],
  ['共書者', s.skies.includes('信'), '集齊信羽，和旅人共寫星圖'],
  ['知時客', s.studies === 4095, '完成十二時辰課','修習'],
  ['雙契行者', s.ranks.filter(n => n > 0).length >= 2, '培育兩隻一階夥伴','靈獸'],
  ['開市人', s.clocks.includes('晨'), '讓明天到來'],
  ['守燈人', s.clocks.includes('夜'), '留下一盞魚燈'],
  ['百工師', s.clocks.includes('傳'), '找到子時的圖紙並傳藝'],
  ['九宮客', s.square === 3, '修復書院三座九宮陣','修習'],
  ['破繭', !!s.awakened.length, '讓一隻三階靈獸覺醒','靈獸'],
  ['架橋人', s.marshBook.includes('橋'), '接起石橋'],
  ['同舟客', s.marshBook.includes('舟'), '讓兄妹團聚'],
  ['執圖者', s.marshBook.includes('圖'), '找到守橋的第三條路'],
  ['識候人', s.calendar === 0xffffff, '完成二十四節氣修習','修習'],
  ['四季同行', s.trails.includes(15), '和同一隻靈獸走過四季','靈獸'],
  ['收線人', s.flights.includes('返'), '讓紙鳶落地'],
  ['放鳶客', s.flights.includes('遠'), '讓家信遠行'],
  ['識途者',s.compass===255,'辨清後天八卦八方','修習'],
  ['並肩',s.links.includes(3),'讓一對靈獸達成三星默契','靈獸'],
  ['留名人',s.caravans.includes('名'),'為旅人刻名'],
  ['守夜人',s.caravans.includes('燈'),'留下照路的燈'],
  ['開路人',s.caravans.includes('路'),'點亮第九條路'],
  ['繫風人', s.flights.includes('環'), '讓紙鳶自由往返'],
  ['雙鈴客',s.ties===3,'收回泉眼與流沙驛的兩枚舊鈴'],
  ['聽雨人',s.rains.includes('還'),'把雨還給竹林'],
  ['留聲人',s.rains.includes('藏'),'讓舊聲音留在琴上'],
  ['接弦人',s.rains.includes('續'),'與弦歌接好第五根弦'],
  ['識三響',s.bellStudy===7,'修完水火雷三課','修習'],
  ['三鈴共鳴',s.bridge.marks.includes(7),'同一隻靈獸學會三種鈴音','靈獸'],
  ['雨中飛渡',!!s.bridge.best[1],'十回合內通過驟雨試煉','支線'],
  ...Object.entries(bellEnds).map(([id,[name]])=>[name,s.bridge.book.includes(id),'螢橋溪・'+id,'支線']),
  ['補瓷人',restored(s.forge.glaze)===7,'接合三件器物','支線'],
  ['照影成雙',s.reflectionStudy===65535,'修完十六道卦影題','修習'],
  ['三釉同心',s.forge.glaze.mastery.includes(7),'一隻靈獸精通三種釉紋','靈獸'],
  ['雙火窯主',!!(s.forge.glaze.best[2] && s.forge.glaze.best[3]),'文武兩火通過復燒','支線'],
  ...Object.entries(glazeEnds).map(([id,[name]])=>[name,s.forge.glaze.book.includes(id),'聽瓷・'+id,'支線']),
  ['雪道全員',s.forge.frost.saved===7,'救回三位旅人','支線'],
  ['更漏不息',s.watchStudy===4095,'完成十二更籌','修習'],
  ['踏雪無痕',s.forge.frost.tracks.includes(3),'讓一位夥伴留下三道足印','靈獸'],
  ['白夜領路人',!!s.forge.frost.best[1],'完成白夜試煉','支線'],
  ...Object.entries(frostEnds).map(([id,[name]])=>[name,s.forge.frost.book.includes(id),'雪驛・'+id,'支線']),
  ['歲鯉知音',koiRank(s.forge.spring)===3,'養成三階歲鯉','靈獸'],
  ['一歲周流',s.termStudy===0xffffff,'完成四時輪二十四題','修習'],
  ['枯水行舟',!!s.forge.spring.best[1],'完成枯水試煉','支線'],
  ...Object.entries(springEnds).map(([id,[name]])=>[name,s.forge.spring.book.includes(id),'桃溪埠・'+id,'支線']),
  ['爐心不滅',s.forge.master,'攻克逆火試煉','支線'],
  ['雙相同行',s.forge.forms.filter(Boolean).length>=2,'進化兩隻靈獸','靈獸'],
  ['溯源人',s.forge.study===1023,'完成五行逆推十題','修習'],
  ...Object.entries(forgeEnds).map(([key,[title]])=>[title,s.forge.book.includes(key),'寒鐵關・'+key,'支線']),
  ['照夜人',s.lamps.course===255,'答完八道引燈題','修習'],
  ['三渡同行',s.lamps.marks.includes(7),'帶同一隻靈獸點亮三地','靈獸'],
  ...Object.entries(lampEnds).map(([key,[name]])=>[name,s.lamps.book.includes(key),'歸燈夜・'+key,'支線']),
  ['解織人',s.silkStudy===255,'完成八道變爻題','修習'],
  ['百衲衣',s.wefts.filter(Boolean).length>=3,'為三隻靈獸繫上錦帶','靈獸'],
  ...['剪','留','織'].map(id=>[silkEndings[id][0],s.silks.includes(id),'丹楓里・'+id]),
  ['觀月人',s.moonStudy===255,'認全八種月相','修習'],
  ...['浮','沉','渡'].map(id=>[moonEndings[id][0],s.moons.includes(id),'望潮港・'+id]),
]
export const silkEndings={
  剪:['小滿的第一步','阿織剪斷紅線，整匹錦散了一地。街上一個光腳的孩子哇地哭出來。阿織蹲下身，把小鞋套上去。已經小了兩號。她哭著笑了，抱起妹妹往家走。'],
  留:['年年有楓','阿織把最後一寸留白，將錦交還給緋梭。每逢霜降，村人便在布上擺一桌飯。小滿從織錦那頭偷走一顆栗子，年年都把殼丟在姊姊的碗裡。'],
  織:['兩面人家','姊妹倆一人握住梭子一頭。小滿從背面織出一條路，阿織從正面織了一扇門。第一個穿門的是緋梭，嘴裡叼著兩隻新鞋，一隻繡著雲，一隻繡著楓。'],
}
// A shuttle flips the marked lines together. Bit zero is the lower line.
export const patterns=[
  {name:'水輪',start:0,goal:3,tools:[1,2,4]},
  {name:'染缸',start:2,goal:7,tools:[3,6,1]},
  {name:'曬架',start:7,goal:1,tools:[5,2,1]},
  {name:'反面繡',start:4,goal:3,tools:[3,5,1]},
]
export const silkOrder=id=>({浮:[0,1,2],沉:[1,2,0],渡:[2,0,1]})[id]
export const lineName=n=>['初','中','上'].filter((_,i)=>n & (1<<i)).join('、')+'爻'
export function tieWeft(s,i,n) {
  if (!s.ranks[i] || ![0,1,2].includes(n) || n>countBits(s.patterns)) return false
  s.wefts[i]=n
  if (s.title==='百衲衣' && s.wefts.filter(Boolean).length<3) s.title=''
  return true
}
export const courseIds=['academy','trial','phases','chart','hours','square','terms','directions','moonStudy','silkStudy','lampLesson','forgeStudy','springStudy','watchLesson','reflectionLesson','bellLesson','grainStudy','starStudy']
export const moonNames=['朔','眉月','上弦','盈凸月','望','虧凸月','下弦','殘月']
export const moonEndings={
  浮:['曬信日','澗墨第一次卸下背上的城。屋瓦露出水面，青禾把信鋪滿長街。阿禾的字跡一見陽光便消散，只留下紙上凹凸的筆畫。孩子們用炭筆拓下了整條街。'],
  沉:['一盞窗燈','青禾只帶走一張空白信紙。岸上的人輪流在紙上寫家常，讓潮水洗去墨跡。每洗去一行，海底便亮起一扇窗。澗墨終於敢閉上眼睛睡了。'],
  渡:['雙城郵路','沉鐘在水下敲了兩聲，岸上回了一聲。從此逢望送信，逢朔取信。青禾在第一封回信裡只寫了六個字。阿嬤，魚湯太鹹。第三天，門口多了一瓢清水。'],
}
export const bearings = ['北','東北','東','東南','南','西南','西','西北']
export const compassGua = [2,4,1,6,5,0,3,7]
export const sandEndings = {
  名:['還我姓名','岑絮刮去碑上的「無名」。八位引路人的姓名終於刻進了驛簿。第一個走出石壁的老人摘下帽子，輕聲問她，爹的字，妳怎麼還記得？'],
  燈:['無盡長明','岑絮把燈交給下一隊商旅。從此每當沙暴吞沒道路，八點燈火便會在前方出現。有一盞總是落在最後，送她走到家門。'],
  路:['第九條路','你把鏡光投在空白的石壁。九條路在驛簿上交會，活人也可以領路。岑絮站到隊首，父親牽起最後一匹駱駝。這一次，他們一起回家。'],
}
export const rainEndings = {
  還:['第一場真雨','沈硯鬆開琴軸。竹林落下第一場不帶人聲的雨。岑絮伸手接了一捧，嫌它太冷，笑著把水灑在你臉上。'],
  藏:['晴日聽雨','岑絮把那聲「我到家了」封進斷弦。從此驛站多了一張琴。有人想家的時候，就撥一下最短的那根弦。'],
  續:['下一個人的聲音','弦歌把自己的長羽穿過琴孔，岑絮對著琴說：「爹，今夜我來接班。」山腳下，迷路的小孩聽見她，循著聲音跑回了燈下。'],
}
export const rainBoards = [
  [0,1,1,2], [4,2,1,2,1], [3,1,2,-1,2], [2,-2,1,-1,2,-2],
]
export const flowLabel = n => ({1:'生',2:'剋','-1':'逆生','-2':'逆剋'})[n]
export const flowStep = (i,n)=>(i+n+5)%5
export function rainPath(index) {
  const [start,...steps]=rainBoards[index]
  const path=[start]
  for(const step of steps) path.push(flowStep(path.at(-1),step))
  return path
}
// Keep the original 28 pair indexes stable, then append new partners.
const firstEight=pets.slice(0,8)
export const duos = [...firstEight.flatMap((a,i)=>firstEight.slice(i+1).map(b=>[a,b])),
  ...firstEight.map(id=>[id,'crane']), ...pets.slice(0,9).map(id=>[id,'turtle']),
  ...pets.slice(0,10).map(id=>[id,'panda'])]
export const duoIndex = s => duos.findIndex(pair=>pair.includes(s.companion) && pair.includes(s.reserve))
export const pairArts = [
  { type:'guard', pair:['fox','hare'], name:'月下守心', effect:'抵消接下來的 40 點傷害' },
  { type:'break', pair:['wolf','tiger'], name:'雙牙裂陣', effect:'立即破勢，本回合傷害加倍' },
  { type:'charge', pair:['dragon','qilin'], name:'潮回星轉', effect:'補滿靈力，可立即合擊' },
  { type:'mist', pair:['stag','crane'], name:'燈照飛羽', effect:'護盾 ＋20，立即破勢' },
  { type:'tide', pair:['dragon','turtle'], name:'玄潮共守', effect:'護盾 30，補滿靈力' },
  { type:'stitch', pair:['turtle','panda'], name:'錦上潮生', effect:'立即破勢，回復 25 氣血' },
]
export const pairArt = (a,b) => pairArts.find(({pair})=>a!==b && pair.includes(a) && pair.includes(b))

export function rollbackCounts(current, next) {
  const changed = (a,b) => a.filter((v,i)=>v && v!==b[i]).length
  const lost = (a,b) => a.filter(v=>!b.includes(v)).length
  return {
    notes:changed([current.note,...current.observations],[next.note,...next.observations]),
    cards:changed(current.cards,next.cards),
    collections:countBits(current.tower.pins & ~next.tower.pins)+lost(current.marks,next.marks)+lost(current.pins,next.pins),
    endings:lost(current.orbit.book,next.orbit.book)+lost(current.harvest.book,next.harvest.book)+lost(current.flight.book,next.flight.book)+lost(current.tower.book,next.tower.book)+lost(current.bridge.book,next.bridge.book)+lost(current.forge.glaze.book,next.forge.glaze.book)+lost(current.forge.frost.book,next.forge.frost.book)+lost(current.forge.spring.book,next.forge.spring.book)+lost(current.forge.book,next.forge.book)+lost(current.lamps.book,next.lamps.book)+['honours','skies','clocks','marshBook','flights','caravans','rains','moons','silks']
      .reduce((n,k)=>n+lost(current[k],next[k]),0),
  }
}
// What a device does after hearing from the cloud. `state` is what it remembers of their last exchange: the version
// it holds, the revision of the journey at that time, and the saves it sent without hearing the answer.
export function cloudStep(state, cloud, revision, untouched) {
  if (!cloud.who) return { step: 'out', state }
  if (state?.who !== cloud.who) state = null
  // A save that is not in the cloud yet was either lost on the way or deleted somewhere else.
  if (!cloud.version) return state?.version === '' ? { step: 'send', state: { ...state, sent: [] } } : { step: state ? 'gone' : 'new', state: null }
  if (state) state = { ...state, ...state.sent.find(v => v.version === cloud.mine), sent: [] }
  if (state && cloud.version === state.version) return { step: state.revision === revision ? 'same' : 'send', state }
  return { step: untouched || state?.revision === revision ? 'take' : 'ask', state }
}
export function deepen(s) {
  const i=duoIndex(s)
  if (i<0 || s.links[i]>=3) return false
  s.links[i]++
  return true
}
const sandDefaults = () => ({
  sand:0, mirrors:0, sandEnd:'', caravans:[], sandBest:0, compass:0, review:0,
  links:Array(28).fill(0),
})
const windDefaults = () => ({
  wind:0, season:0, kites:0, loop:false, windEnd:'', flights:[], windBest:0,
  trails:Array(7).fill(0), calendar:0, observations:Array(24).fill(''), pins:[],
})
const marshDefaults = () => ({
  mist:0, tiles:0, crossing:'', marshEnd:'', marshBook:[], recordTurns:0, square:0,
  awakened:[], teams:[null,null],
})
const cityDefaults = () => ({
  clock:0, gears:0, hour:9, blueprint:false, valve:'', studies:0, cityEnd:'', clocks:[], best:0,
  reserve:'', paths:[0,0,0,0,0], coverIndex:0,
})
const starDefaults = () => ({ peak: 0, feathers: 0, starlit: false, skyEnding: '', skies: [] })
const tideDefaults = () => ({
  cards: Array(8).fill(''),
  tide: 0, finale: '', shells: 0, ranks: [0,0,0], studyRing: 0, honours: [], title: '',
})
const rainDefaults = () => ({rain:0,drops:0,ties:0,rainBest:0,rainEnd:'',rains:[]})
const moonDefaults=()=>({moon:0,beacons:0,moonEnd:'',moons:[],moonBest:0,moonStudy:0,moonReview:0})
export const glazeDefaults=()=>({
  origin:'',tiles:[[1,3,2,1],[2,1,3,2],[3,2,1,3]],hot:false,stage:0,song:false,
  dyes:pets.map(()=>0),mastery:pets.map(()=>0),end:'',book:[],best:[0,0,0,0],
})
export const glazeEnds={
  鳴:['百家開口','碗沿裂開，滿窯話音跑進了巷子。有人聽見出生那天的第一聲啼哭。阿岫在喧鬧裡喊了聲師父，這回他聽見了自己的聲音。'],
  默:['一隻空碗','阿岫將碗扣在老窯口。從此人們想念誰，就往碗底輕敲一下。不久，總有另一個人坐下來聽。'],
  和:['合一窯雨','迴青伏下身子。阿岫敲出三個音，龍用尾尖添了第四聲。那是師父留在泥裡的最後一課。次年春雨來時，整條巷子的孩子都學會了。'],
}
export const vesselSites=['荷塘','青瓷架','柿樹']
export const vessels=['雨荷盞','雲紋盤','柿花碗']
export const glazeGear=[6,6,7]
export const dyes=[['素胎','尚未描釉'],['荷青','破甲補盾 24，精通 42'],['雲白','露胎時合擊增傷 40，精通 72'],['柿紅','破甲增傷 36，精通 64']]
export const restored=p=>p.tiles.reduce((mask,row,i)=>row.every(n=>n===0)?mask | (1<<i):mask,0)
export function rotateShard(s,i,j) {
  const p=s.forge.glaze
  if(s.map!==26 || !p.origin || !Number.isInteger(i) || !Number.isInteger(j) ||
    i<0 || i>2 || j<0 || j>3 || (restored(p) & (1<<i))) return false
  p.tiles[i][j]=(p.tiles[i][j]+1)%4
  return true
}
export function paintSpirit(s,n) {
  const p=s.forge.glaze, i=pets.indexOf(s.companion)
  if(!Number.isInteger(n) || n<1 || n>3 || !(restored(p) & (1<<(n-1))) || !availablePet(s,s.companion)) return false
  p.dyes[i]=n
  return true
}
function validGlaze(s) {
  const p=s.forge.glaze
  if(!p || Array.isArray(p) || Object.keys(p).length!==Object.keys(glazeDefaults()).length ||
    ![s.reflectionStudy,s.reflectionReview,p.stage].every(n=>Number.isInteger(n) && n>=0) ||
    s.reflectionStudy>65535 || s.reflectionReview>65535 || p.stage>2 ||
    typeof p.origin!=='string' || (p.origin && (!s.forge.frost.end || !s.forge.frost.book.includes(p.origin))) ||
    (s.map>=26 && !s.forge.frost.end) || (s.map===27 && !p.stage) ||
    typeof p.hot!=='boolean' || typeof p.song!=='boolean' ||
    !Array.isArray(p.tiles) || p.tiles.length!==3 || !p.tiles.every(row=>Array.isArray(row) && row.length===4 &&
      row.every(n=>Number.isInteger(n) && n>=0 && n<4))) return false
  const fixed=restored(p)
  return !(
    (!p.origin && (p.hot || JSON.stringify(p.tiles)!==JSON.stringify(glazeDefaults().tiles))) ||
    (p.stage && (!fixed || s.victories<26+p.stage)) || (p.song && (fixed!==7 || !p.stage)) ||
    !Array.isArray(p.dyes) || p.dyes.length!==pets.length || !p.dyes.every((n,i)=>n===0 ||
      (Number.isInteger(n) && n>=1 && n<=3 && (fixed & (1<<(n-1))) && availablePet(s,pets[i]))) ||
    !Array.isArray(p.mastery) || p.mastery.length!==pets.length || !p.mastery.every((n,i)=>n===0 ||
      (p.stage && p.dyes[i] && Number.isInteger(n) && n>=1 && n<=7 && (n & fixed)===n)) ||
    p.mastery.reduce((sum,n)=>sum+countBits(n),0)>Math.max(0,s.victories-26) ||
    !Array.isArray(p.best) || p.best.length!==4 || !p.best.every(n=>Number.isSafeInteger(n) && n>=0) ||
    (p.stage===2 && !p.best[0] && !p.best[1]) || p.best[2]>18 || p.best[3]>18 ||
    !Array.isArray(p.book) || new Set(p.book).size!==p.book.length ||
    (p.book.length && !p.best[0] && !p.best[1]) || (!p.book.length && (p.best[2] || p.best[3])) ||
    !p.book.every(k=>typeof k==='string' && Object.hasOwn(glazeEnds,k)) ||
    typeof p.end!=='string' || (p.end && (p.stage!==2 || !p.book.includes(p.end) || (p.end==='和' && !p.song)))
  )
}
export function reflection(i) {
  const source=i%8
  const answer=i<8?source^7:((source&1)<<2)|(source&2)|(source>>2)
  const flips=[0,1,2,4]
  const options=flips.map((_,j)=>answer^flips[(j+source+Math.floor(i/8))%4])
  return {source,answer,options,label:i<8?'陰陽互換':'上下倒讀'}
}
export const kilnBurn=b=>Math.max(0,(b.hot?9:0)+(b.refire?3:0)-(b.coat===6?5:0))
export function glazeWave(b) {
  const i=(b.offset+3*b.round+(b.enemy*2<=b.total?1:0))%8+8*((b.round+Number(b.hot))%2)
  return {i,...reflection(i)}
}
function glazeMoves(b) {
  return [...glazeWave(b).options.map(i=>[gua[i][0],gua[i][0]+'卦',160+i]),spells[4],spells[5]]
}
export function finishGlaze(s,b) {
  const p=s.forge.glaze, i=pets.indexOf(b.companion)
  if(!b.glaze || i<0 || b.entryWins!==s.victories || b.hp<=0 || b.enemy!==0 || !restored(p) ||
    b.hot!==p.hot || (b.palace?27:26)!==s.map ||
    (b.palace?(!p.stage || (p.stage===2 && !p.end) || b.refire!==!!p.end):p.stage)) return false
  s.victories++
  p.stage=b.palace?2:1
  if(b.dye) p.mastery[i]|=1<<(b.dye-1)
  if(b.palace) {
    const slot=Number(b.hot)+2*Number(b.refire)
    p.best[slot]=Math.min(p.best[slot]||b.round,b.round)
  }
  return true
}

export const frostDefaults=()=>({
  origin:'',saved:0,stage:0,clue:false,mentors:[-1,-1,-1],tracks:pets.map(()=>0),end:'',book:[],best:[0,0],
})
export const frostEnds={
  驛:['等一盞燈','阿苓把自己的名字填上空白的值夜簿。每逢大雪，她就在門口多掛一盞燈。最矮的那盞專為迷路的小獸留著。'],
  途:['雪線以南','銜鈴第一次走出山口。牠領著最後一班車下山，從此每一封逾期的信，角上都多了一枚梅花腳印。'],
  家:['兩副手套','阿苓用母親的舊手套裹住冰涼的銅鈴，又把新的一副套在銜鈴的前爪上。「娘救了你。這次換我帶你回家。」雪地上，一串腳印深，一串淺。'],
}
export const rescueSites=['覆雪車','馬棚','石橋']
export const frostGear=[5,5,6]
export const snowSkills=[['尋跡','單招破招 ＋10'],['守夜','單招破招補盾 8'],['傳鈴','合擊與契技 ＋24']]
export function trainSnow(s,i) {
  const p=s.forge.frost, pet=pets.indexOf(s.companion)
  if(!Number.isInteger(i) || i<0 || i>2 || !(p.saved & (1<<i)) || !availablePet(s,s.companion)) return false
  p.mentors[i]=pet
  return true
}
function validFrost(s) {
  const p=s.forge.frost
  if(!p || Array.isArray(p) || Object.keys(p).length!==Object.keys(frostDefaults()).length ||
    ![s.watchStudy,s.watchReview,p.saved,p.stage].every(n=>Number.isInteger(n) && n>=0) ||
    s.watchStudy>4095 || s.watchReview>4095 || p.saved>7 || p.stage>2 ||
    typeof p.origin!=='string' || (p.origin && (!s.forge.spring.end || !s.forge.spring.book.includes(p.origin))) ||
    (s.map>=24 && !s.forge.spring.end) || (s.map===25 && !p.stage) ||
    (p.saved && !p.origin) || (p.stage && (!p.saved || s.victories<24+p.stage)) ||
    typeof p.clue!=='boolean' || (p.clue && (!p.stage || p.saved!==7)) ||
    !Array.isArray(p.mentors) || p.mentors.length!==3 || !p.mentors.every((v,i)=>v===-1 ||
      (Number.isInteger(v) && v>=0 && v<pets.length && (p.saved & (1<<i)) && availablePet(s,pets[v]))) ||
    !Array.isArray(p.tracks) || p.tracks.length!==pets.length ||
    !p.tracks.every((v,i)=>Number.isInteger(v) && v>=0 && v<=3 && (!v || (p.stage && availablePet(s,pets[i])))) ||
    p.tracks.reduce((a,b)=>a+b,0)>Math.max(0,s.victories-24) ||
    !Array.isArray(p.best) || p.best.length!==2 || !p.best.every(n=>Number.isSafeInteger(n) && n>=0) ||
    (p.stage===2 && !p.best[0]) || (p.best[1] && (!p.best[0] || p.best[1]>16 || !p.book?.length)) ||
    !Array.isArray(p.book) || new Set(p.book).size!==p.book.length || (p.book.length && !p.best[0]) ||
    !p.book.every(n=>typeof n==='string' && Object.hasOwn(frostEnds,n)) ||
    typeof p.end!=='string' || (p.end && (p.stage!==2 || !p.book.includes(p.end) || (p.end==='家' && !p.clue)))) return false
  return true
}
export function watchRiddle(i) {
  const step=[6,4,-4][i%3], offsets=[0,4,6,8]
  return {label:['對望','順四','逆四'][i%3],answer:(i+12+step)%12,
    options:offsets.map((_,j)=>(i+offsets[(j+i)%4])%12)}
}
export function frostWind(b) {
  const i=(b.offset+b.round*5+(b.enemy*2<=b.total?1:0))%12
  return {i,...watchRiddle(i),storm:(b.round+1)%(b.whiteout?3:4)===0}
}
function frostMoves(b) {
  return [...frostWind(b).options.map(i=>[hours[i],hours[i]+'時',140+i]),spells[4],spells[5]]
}
export function finishFrost(s,b) {
  const p=s.forge.frost
  if(!b.frost || b.entryWins!==s.victories || b.hp<=0 || b.enemy!==0 || !p.saved ||
    (b.lake?25:24)!==s.map || (b.lake?(!p.stage || (p.stage===2 && !p.end) || b.whiteout!==!!p.end):p.stage)) return false
  s.victories++
  p.stage=b.lake?2:1
  const pet=pets.indexOf(b.companion)
  p.tracks[pet]=Math.min(3,p.tracks[pet]+1)
  if(b.lake) {
    const i=Number(b.whiteout)
    p.best[i]=Math.min(p.best[i]||b.round,b.round)
  }
  return true
}

export const springDefaults=()=>({
  origin:'',seeds:0,care:[-1,-1,-1],stage:0,letter:false,end:'',book:[],best:[0,0],
})
export const springEnds={
  歸:['河水又向東','阿苓把最後一朵桃花放回水面。桃樹一夜結了果。入秋她拆下磨坊上的舊牌，第一次刻上自己的名字。'],
  留:['留一日給妳','每年春分，磨坊都會停上一日。阿苓把兩碗麵端到門檻，一碗吃完，另一碗留給風。'],
  信:['明年見','阿苓拆開水下撈起的信。「那年妳說想看雪。娘聽見了。」她把信折成船，托歲鯉順流送回去。第一片雪落在手心時，她衝回家又多拿了一副手套。'],
}
export const seedNames=['水車','紙鳶鋪','石燈']
export const springSet=[4,4,5]
export const setPieces=gear=>gear.filter((n,i)=>n===springSet[i]).length
export const koiRank=p=>p.care.filter(n=>n!==-1).length
export function feedKoi(s,i) {
  const p=s.forge.spring, pet=pets.indexOf(s.companion)
  if(!Number.isInteger(i) || !(p.seeds & (1<<i)) || p.care[i]!==-1 || !availablePet(s,s.companion)) return false
  p.care[i]=pet
  return true
}
function validSpring(s) {
  const p=s.forge.spring
  if(!p || Array.isArray(p) || Object.keys(p).length!==Object.keys(springDefaults()).length ||
    ![s.termStudy,s.termReview,p.stage,p.seeds].every(n=>Number.isInteger(n) && n>=0) ||
    s.termStudy>0xffffff || s.termReview>0xffffff || p.stage>2 || p.seeds>7 ||
    !Array.isArray(p.care) || p.care.length!==3 || !p.care.every((n,i)=>n===-1 ||
      (Number.isInteger(n) && n>=0 && n<pets.length && (p.seeds & (1<<i)) && availablePet(s,pets[n]))) ||
    !Array.isArray(p.best) || p.best.length!==2 || !p.best.every(n=>Number.isSafeInteger(n) && n>=0) ||
    (p.best[1] && (!p.best[0] || p.best[1]>18)) ||
    typeof p.letter!=='boolean' || (p.letter && (!p.stage || koiRank(p)!==3)) ||
    typeof p.origin!=='string' || (p.origin && (!s.forge.book.includes(p.origin) || !s.forge.end)) ||
    ((p.seeds || p.stage) && !p.origin) || (s.map>=22 && !s.forge.end) || (s.map===23 && !p.stage) ||
    (p.stage && (countBits(p.seeds)<2 || s.victories<22+p.stage)) || (p.stage===2 && !p.best[0]) ||
    !Array.isArray(p.book) || new Set(p.book).size!==p.book.length || (p.book.length && !p.best[0]) ||
    !p.book.every(n=>typeof n==='string' && Object.hasOwn(springEnds,n)) ||
    typeof p.end!=='string' || (p.end && (p.stage!==2 || !p.book.includes(p.end) || (p.end==='信' && !p.letter)))) return false
  return true
}
export function seasonRiddle(i) {
  const step=[1,-1,2][i%3]
  return {label:['進一季','退一季','隔兩季'][i%3],answer:(i+step*6+24)%24,
    options:seasons.map((_,j)=>i%6+j*6)}
}
export function springWave(b) {
  const deep=b.enemy*2<=b.total
  const i=(b.round*5+b.offset+(deep?7:0))%24
  return {i,...seasonRiddle(i),surge:b.lotus && (b.drought || deep) && b.round%4===3}
}
function springMoves(b) {
  const {options}=springWave(b)
  return [...options.map(i=>[seasons[Math.floor(i/6)],terms[i],110+i]),spells[4],spells[5]]
}
export function koiArt(b,mode) {
  if(!b.koi || !b.hp || !b.enemy || b.ripple!==2 || b.splash) return null
  if(mode==='strike') {
    const splash=20+b.koi*12
    return {...b,ripple:0,splash,msg:'逐浪・下次出招 ＋'+splash}
  }
  if(mode!=='guard') return null
  const heal=b.koi*6, shield=10+b.koi*7
  return {...b,ripple:0,hp:Math.min(100,b.hp+heal),shield:b.shield+shield,msg:'潤澤・回血 '+heal+'、盾 ＋'+shield}
}
export function finishSpring(s,b) {
  const p=s.forge.spring
  if(!b.spring || b.entryWins!==s.victories || b.hp<=0 || b.enemy!==0 || (b.lotus?23:22)!==s.map || !p.origin ||
    (b.lotus?(!p.stage || (p.stage===2 && !p.end) || b.drought!==!!p.end):(p.stage || countBits(p.seeds)<2))) return false
  s.victories++
  p.stage=b.lotus?2:1
  if(b.lotus) {
    const i=Number(b.drought)
    p.best[i]=Math.min(p.best[i]||b.round,b.round)
  }
  return true
}

const forgeV15=()=>({
  met:false,clues:0,style:0,gear:[0,0,0],forms:pets.map(()=>0),sets:[null,null,null],
  hard:false,floor:0,turns:0,best:[0,0],master:false,end:'',book:[],study:0,
})
export const forgeDefaults=()=>({...forgeV15(),spring:springDefaults(),frost:frostDefaults(),glaze:glazeDefaults()})
export const forgeEnds={
  斷:['碎刃為犁','你把劍尖砸平，鑄成第一把犁。開春時，老匠將它交給山下的孩子。多年後，他們還會爭辯，田裡那聲低鳴到底是春雷，還是吞鋒打呼。'],
  守:['不出鞘的劍','你替長劍打了一副沒有開口的鞘。老匠將它橫在山口，來往的刀客走到這裡，都會自覺卸下兵器，蹲在爐邊喝一碗熱茶。'],
  渡:['風雪裡的橋','你按三件遺物上的刻痕，把長劍拆成了橋樑。橋的另一頭，渡船人提燈候著。老匠走到一半停住了。「師兄，你欠我的那頓酒，還算數嗎？」'],
}
export const forgeStyles=[
  ['無門','未選流派'],['逐鋒','連續三次單招破招，第三擊加 48 傷害，重新累計。'],
  ['鎮岳','受擊減傷 8，單招破招補盾 9，最多補至 60。'],
  ['御靈','契技與合擊加 18 傷害，契技冷卻縮短一回合。'],
]
export const forgeGear=[
  [['空手',''],['雪鋒','出招傷害 ＋6'],['鳴泉','單招破招 ＋18'],['百煉','契技傷害 ＋32'],['落英刀','春水・單招破招 ＋14'],['踏霜刃','單招破招 ＋12，有爐火時再加 16'],['鳴瓷劍','單招破招 ＋16，破甲再加 36']],
  [['布衣',''],['鎖子甲','受擊減傷 4'],['寒玉衣','開場護盾 ＋24'],['返照甲','合擊補盾 20，最多補至 60'],['碧波衫','春水・開場盾 ＋18，減傷 4'],['雪貂裘','開場盾 ＋30，失溫減傷 24'],['雨過袍','開場盾 ＋32，窯火灼傷減 5']],
  [['無佩',''],['青銅環','開場靈力 ＋1'],['同心結','合擊傷害 ＋24'],['燎原印','破勢時增傷 20，再加倍'],['逆火珠','出招傷害 ＋15，開場護盾 ＋20'],['雙魚佩','春水・合擊與契技 ＋16'],['燎雪鈴','開場爐火 ＋1，燃火合擊再加 48'],['回聲環','合擊 ＋18，露胎時合擊再加 42']],
]
export const floorNames=['銅傀・鳴鐵','炎麟・淬心','赤獬・吞鋒']
export const forgeClues=['折劍','舊甲','渡錢']
export const forgeSlotNames=['兵器','護甲','佩飾']
export const forms=['初形','焰相','霜相']
export function gearOpen(f,slot,n) {
  return Number.isInteger(n) && !!forgeGear[slot]?.[n] && (n===0 || (f.met &&
    (n===1 || (n===2 && !!(f.clues & (1<<slot))) || (n===3 && (f.end!=='' || f.floor>slot)) || (n===4 && slot===2 && f.master) || (n===glazeGear[slot] && Array.isArray(f.glaze?.tiles?.[slot]) && f.glaze.tiles[slot].every(v=>v===0)) || (n===frostGear[slot] && !!(f.frost?.saved & (1<<slot))) || (n===springSet[slot] && !!(f.spring?.seeds & (1<<slot))))))
}
export function validBuild(f,set) {
  return Array.isArray(set) && set.length===4 && Number.isInteger(set[0]) &&
    set[0]>=0 && set[0]<forgeStyles.length && (!set[0] || f.met) &&
    set.slice(1).every((n,i)=>gearOpen(f,i,n))
}
export function evolve(s,i,n) {
  if(!s.forge.met || !s.forge.clues || !Number.isInteger(i) || s.ranks[i]!==3 || ![0,1,2].includes(n)) return false
  s.forge.forms[i]=n
  if(s.title==='雙相同行' && s.forge.forms.filter(Boolean).length<2) s.title=''
  return true
}
function validForge(s) {
  const f=s.forge
  if(!f || Array.isArray(f) || Object.keys(f).length!==Object.keys(forgeDefaults()).length ||
    ![f.met,f.master,f.hard].every(v=>typeof v==='boolean') ||
    !Array.isArray(f.best) || f.best.length!==2 ||
    ![...f.best,f.clues,f.floor,f.turns,f.study].every(v=>Number.isSafeInteger(v) && v>=0) ||
    f.clues>7 || f.floor>3 || f.study>1023 ||
    !Array.isArray(f.book) || new Set(f.book).size!==f.book.length ||
    !f.book.every(id=>typeof id==='string' && Object.hasOwn(forgeEnds,id)) ||
    typeof f.end!=='string' || (f.end && (!f.book.includes(f.end) || !f.best[0] || (f.end==='渡' && f.clues!==7))) ||
    ((s.map>=20 || f.met) && !s.lamps.end) || ((s.map===21 || f.floor || f.clues || f.end) && !f.met) ||
    ((f.hard || f.master) && !f.end) || (f.master && !f.best[1]) ||
    (f.floor===3 && !f.best[Number(f.hard)]) || (f.floor===0 && f.turns) ||
    f.turns<f.floor || f.turns>(f.hard?[0,12,26,42]:[0,16,34,54])[f.floor] ||
    f.best[0]>54 || f.best[1]>42 || (f.hard && f.floor===3 && !f.master) ||
    (f.best[1] && !f.best[0]) || (f.book.length && !f.best[0]) ||
    s.victories < (f.met?19+(f.end?3:0)+(f.hard || !f.end?f.floor:0):0) ||
    !Array.isArray(f.gear) || !validBuild(f,[f.style,...f.gear]) ||
    !Array.isArray(f.sets) || f.sets.length!==3 || !f.sets.every(set=>set===null || (f.met && validBuild(f,set))) ||
    !Array.isArray(f.forms) || f.forms.length!==pets.length ||
    !f.forms.every((n,i)=>n===0 || ((n===1 || n===2) && f.clues && s.ranks?.[i]===3))) return false
  return true
}
export function forgeQuestion(i) {
  return [elements[relation(i)],i<5?'生':'剋',i%5]
}
export function furnacePlan(b) {
  const deep=b.enemy*2<=b.total
  const step=(b.round+b.level+Number(b.hard))%2
  const answer=(b.round*3+b.level+(deep?2:0))%5
  const middle=relation(answer+5*step)
  const double=b.level===2 || (b.level===1 && deep) || b.hard
  const second=(Math.floor(b.round/2)+b.level+Number(deep))%2
  const final=double?relation(middle+5*second):middle
  return {answer,question:answer+5*step,final,chain:['生','剋'][step]+(double?['生','剋'][second]:'')}
}
function furnaceMoves(b) {
  const {answer}=furnacePlan(b)
  const omit=(answer+1+b.round%4)%5
  return [...elements.flatMap((n,i)=>i===omit?[]:[[n,n+'訣',100+i]]),spells[4],spells[5]]
}
export function finishFloor(s,b) {
  const f=s.forge
  if(s.map!==21 || !b.furnace || !b.hp || b.enemy!==0 || b.level!==f.floor || f.floor>=3 || b.hard!==f.hard) return false
  s.victories++
  f.floor++
  f.turns+=b.round
  if(f.floor===3) {
    const mode=Number(f.hard)
    f.best[mode]=Math.min(f.best[mode] || f.turns,f.turns)
    if(f.hard) f.master=true
  }
  return true
}

export const lampMaps=[0,5,15]
export const lampNames=['渡鐘','魚燈','郵船']
export const lampEnds={
  岸:['今夜有人等','沈硯把鈴掛在亭角。往後每艘夜船靠岸，岸上都會先響一聲。有人說，那是晏師父替沒人來接的孩子應門。'],
  海:['最後一班船','你解下鯨尾的紅繩。牠向海上游去，滿城的人第一次看清，天上那些星點，原來是許多年以前出門的船。'],
  同:['渡川有名','三盞燈同時照亮船底。沈硯念出第一位船夫的名字，青禾接著念第二個。小滿在燈上畫了一張長凳。「換你坐船了。」靈鯨縮成一條小魚，跳進她捧著的茶盞。'],
}
const lampDefaults=()=>({trip:0,won:false,found:0,choices:[0,0,0],marks:pets.map(()=>0),course:0,best:0,end:'',book:[]})
export const lampCount=l=>l.choices.filter(Boolean).length
function validLamps(s) {
  const l=s.lamps
  if(!l || Array.isArray(l) || Object.keys(l).length!==Object.keys(lampDefaults()).length ||
    ![l.trip,l.found,l.best,l.course].every(n=>Number.isSafeInteger(n) && n>=0) ||
    l.trip>3 || l.found>7 || l.course>255 || (l.trip && s.map!==lampMaps[l.trip-1]) ||
    !Array.isArray(l.choices) || l.choices.length!==3 ||
    !l.choices.every((v,i)=>v===0 || ((v===1 || v===2) && (l.found & (1<<i)))) ||
    !Array.isArray(l.marks) || l.marks.length!==pets.length ||
    !l.marks.every((v,i)=>Number.isInteger(v) && v>=0 && v<=7 && (!v || availablePet(s,pets[i]))) ||
    !Array.isArray(l.book) || new Set(l.book).size!==l.book.length ||
    !l.book.every(e=>typeof e==='string' && Object.hasOwn(lampEnds,e)) || typeof l.end!=='string') return false
  const lit=l.choices.reduce((mask,v,i)=>v?mask | (1<<i):mask,0)
  return l.marks.reduce((mask,n)=>mask|n,0)===lit &&
    (!(s.map===19 || l.trip || l.found) || !!s.silkEnd) &&
    typeof l.won==='boolean' && (!l.won || (l.best>0 && s.victories>=19 && lampCount(l)>=2)) &&
    (!l.end || (l.won && l.book.includes(l.end) && (l.end!=='同' || lit===7)))
}
export function tendLamp(s,choice) {
  const l=s.lamps, i=l.trip-1, j=pets.indexOf(s.companion)
  if(!l.trip || s.map!==lampMaps[i] || !s.silkEnd || !(l.found & (1<<i)) ||
    ![1,2].includes(choice) || (l.choices[i] && l.choices[i]!==choice) || l.marks[j] & (1<<i)) return false
  l.choices[i]=choice
  l.marks[j]|=1<<i
  return true
}
export function lampPuzzle(target,deep=false) {
  const change=(deep?[3,6,5,7]:[1,2,4,1])[target%4]
  const origin=compassGua.indexOf(compassGua[target]^change)
  return {origin,change,target}
}
export function whaleWave(b) {
  const deep=b.enemy*2<=b.total
  const target=(b.offset+b.round*3+(deep?1:0))%8
  return lampPuzzle(target,deep)
}
function whaleMoves(b) {
  const {target}=whaleWave(b)
  return [...[0,2,4,6].map(n=>{
    const i=(target%2+n)%8
    return [bearings[i],gua[compassGua[i]][0]+'燈',90+i]
  }),spells[4],spells[5]]
}
export function guardLamp(b) {
  if(!b.light || b.guarded || !b.hp || !b.enemy) return null
  const ward=12*b.light
  return {...b,guarded:true,shield:b.shield+ward,chi:Math.min(2,b.chi+1),msg:'守燈・盾 ＋'+ward+'，靈力 ＋1'}
}

const silkDefaults=()=>({silk:0,patterns:0,silkBest:0,silkEnd:'',silks:[],silkStudy:0,silkReview:0,wefts:pets.map(()=>0),plan:[]})
// Short offline citations. Full locators and editorial scope are in docs/sources.md.
export const sources=[
  {title:'八卦取象',courses:['academy','trial','silkStudy','reflectionLesson','bellLesson'],cite:'《周易・說卦》末段，乾為天至兌為澤',
    plain:'一卦可以有多種取象。書院先取天、地、雷、風、水、火、山、澤，依最下方的初爻往上讀。',
    fiction:'爻線像田壟只是記法。翻線補瓷、雷斷蓄勢都是故事中的玩法。',question:'震可以取象為雷。',answer:true},
  {title:'八方定位',courses:['directions','lampLesson','starStudy'],cite:'《周易・說卦》帝出乎震段、國家文化記憶庫〈前殿繪「後天八卦」〉',
    plain:'書院採後天方位，北坎、東震、南離、西兌。畫面以北在上，從北順時針兩格是東。',
    fiction:'八盞燈隨爻線移位，星舟依卦位轉向。星圖和轉向是虛構謎題。',question:'翻一爻能讓渡口的燈移位，是典籍原文。',answer:false},
  {title:'五行生剋',courses:['phases','forgeStudy','grainStudy'],cite:'教育部《成語典》修訂本參考資料〈相生相剋〉',
    plain:'沿木、火、土、金、水循環，往前一格看相生，往前兩格看相剋。這是整理傳統關係的記憶法。',
    fiction:'逆火劍爐倒推來處，千穗原連推兩步疏水。兩種戰法都是遊戲設定。',question:'在這組關係中，火生金。',answer:false},
  {title:'地支紀時',courses:['hours','watchLesson'],cite:'香港天文台〈天干和地支〉表三',
    plain:'十二辰依次配十二地支。按現代時鐘對照，子時從 23 時到次日 1 時前，午時從 11 時到 13 時前。',
    fiction:'雪驛的更籌每次跳四格或六格。這些步數用來訓練環形推算。',question:'凌晨零時三十分屬於子時。',answer:true},
  {title:'節氣與黃經',courses:['terms','springStudy'],cite:'香港天文台〈二十四節氣〉表一',
    plain:'沿黃道每隔 15 度定一氣。春分為 0 度，清明為 15 度。相隔的角度固定，日數不必相同。',
    fiction:'書院按立春起排，四時輪每轉一季跳六格。各地天候和花期可能不同。',question:'每兩個相鄰節氣必定相隔十五天。',answer:false},
  {title:'月相盈虧',courses:['moonStudy'],cite:'NASA Science《Moon Phases》月相次序圖',
    plain:'月球反射日光。從地球看，受光部分的可見比例會變化。從朔到望漸盈，望後漸虧。圖採北半球常見朝向。',
    fiction:'月盤把一個朔望週期分成八個代表形狀。一格不等於一天，逆轉月盤是無舟的招式。',question:'上弦之後，月面看來會逐漸變圓直到望。',answer:true},
  {title:'北斗辨北',courses:['chart'],cite:'南瀛天文館・北斗七星與北極星',
    plain:'在北半球能看見北斗時，從天璇朝天樞延長約五倍兩星間距，便可在附近尋找北極星。',
    fiction:'星落關的星位與候選點是示意圖，周遭山勢和觀測時刻會影響實景。',question:'找北極星要從天樞朝天璇延長。',answer:false},
  {title:'洛書九宮',courses:['square'],cite:'Wolfram MathWorld《Lo Shu》三階幻方',
    plain:'一到九各用一次，總和四十五。三行等和時，每行就是十五。這個方陣的列與兩條對角線也都合十五。',
    fiction:'石拓殘缺、補陣得潮珠是霧隱澤的故事。旋轉整張九宮圖，等和性質仍在。',question:'沿九宮圖的兩條對角線分別加總，都得十五。',answer:true},
]
export function sourceAnswer(p,i,answer) {
  if(!Number.isInteger(i) || !sources[i] || typeof answer!=='boolean')return false
  const hit=sources[i].answer===answer
  p.review=hit?p.review & ~(1<<i):p.review | (1<<i)
  p.study=hit?p.study | (1<<i):p.study & ~(1<<i)
  return hit
}

export const towerSites=[
  ['紙船埠','望的前一相',3,'燈紗衣','開場護盾 ＋36','船底壓著半張借書單。借閱人是柳岸那孩子，歸還日期寫著「爹回來那天」。'],
  ['照影橋','從上弦再進兩相',4,'照影筆','單招破招 ＋16','橋頭刻著整排日期。每一筆「已還」底下，都能摸到另一個字。是「尋」。'],
  ['藏月閣','從朔倒數兩相',6,'潮聲硯','合擊 ＋34','最末頁黏著一根白羽。你揭開它，看見孩子的爹在紙背畫了一條回家的航線。'],
]
export const towerEnds={
  舟:['一船星火','你沿著航線放出紙船。天快亮時，最後一點火光停在岸邊。一雙長滿繭的手，捧著船走向柳樹。'],
  書:['借期未滿','你在歸還日期上添了「再借一年」。孩子抬頭笑了。這一年，他每天來替渡口的人念一頁書。'],
  名:['最後一個字','你把三頁疊在月下。「尋」字旁浮出一個「家」。無舟翻身托起書樓，整座樓沿著那條航線，去接所有還在等船的人。'],
}
export const towerDefaults=()=>({found:0,gear:0,levels:pets.map(()=>0),wins:0,best:[0,0],end:'',book:[],pins:0,study:0,review:0})
// Cardinal ports clockwise from north. A channel only carries water across matching ports.
export const canals=[
  {name:'木輪渠',start:3,exit:5,plan:[5,6,12,10,9,3,10,6,9],path:[3,4,1,2,5],turns:[1,0,3,1,0,2,0,3,1],
    clue:'木輪轉了。水裡漂來一塊名牌，背面刻著阿禾兩字。',gear:'蓑衣',effect:'開場盾 ＋48'},
  {name:'銀杏渠',start:0,exit:8,plan:[12,6,12,3,9,5,6,10,3],path:[0,3,4,1,2,5,8],turns:[0,1,3,3,0,1,0,0,2],
    clue:'水從亭下漫出。舊帳寫著，去年借走的種穀，整整一倉。',gear:'分水尺',effect:'單招破招 ＋18'},
  {name:'雙橋渠',start:6,exit:2,plan:[6,10,10,3,10,12,10,10,9],path:[6,7,8,5,4,3,0,1,2],turns:[2,1,0,3,1,3,1,0,1],
    clue:'水底石刻露出最後一行。借穀的是全村，還穀的卻只有阿禾一家。',gear:'金穗鈴',effect:'合擊 ＋46'},
]
export const grainEnds={
  留:['留一倉春','你把穀留在村裡。阿禾將借據撕成小片，埋在田埂。來年第一株稻苗長出來時，她才肯吃一口新米。'],
  渡:['一船新米','第一船米順流而下。上游的人在燈下等了一夜，天亮時，下游的船回來了，滿載幫忙收割的人。'],
  共:['兩岸一席','三道水在橋下合流。你拓下石刻，把欠帳平分給兩岸。新米煮成一鍋粥，阿禾的碗裡，頭一回盛的是最稠的那一勺。'],
}
export const constellations=[
  {name:'歸雁',path:[20,16,12,7,3,9],gear:'引星簪',effect:'開場兩星與 30 盾，截星 ＋52',
    clue:'星光在亭柱上刻出一排身高，最上頭那道寫著「阿禾，十二歲」。'},
  {name:'懸斗',path:[22,17,11,5,1,7,8,14],gear:'量天尺',effect:'單招破招 ＋28',
    clue:'每當渾儀轉過一圈，下面的村子就過一年。老人守著一碗熱粥，已經轉了一百圈。'},
  {name:'渡鯨',path:[10,6,2,8,14,18,22,16,12,13],gear:'星帆墜',effect:'合擊 ＋42，追星再加 26',
    clue:'船票只有半張。你將它對上阿禾的借據，背面拼出一句話。爹，我已經長得比你高了。'},
]
export const starEnds={
  守:['燈下還熱','老人把粥盛給你，在空碗底下又壓了一張船票。每年秋收，村頭都會多一盞認路的星燈。'],
  歸:['差一個冬天','你替老人解了纜。阿禾在田埂上喊「爹」，他回頭望了好久，才從那雙眼裡認出十二歲的小姑娘。'],
  橋:['每晚一班船','你拆了渾儀，把銅環鉚成渡口。晨光裡，老人和阿禾一人捏著半張船票，爭著要先帶對方回家。'],
}
export const orbitDefaults=()=>({origin:'',steps:[0,0,0],found:0,gear:0,levels:pets.map(()=>0),arts:pets.map(()=>0),wins:0,best:[0,0],end:'',book:[],study:0,review:0})
function validOrbit(s) {
  const p=s.orbit
  return validQuest(s,p,orbitDefaults(),starEnds,'橋') && typeof p.origin==='string' &&
    (!p.origin || (s.harvest.end && s.harvest.book.includes(p.origin))) && (s.map!==29 || !!s.harvest.end) &&
    [p.study,p.review].every(n=>Number.isInteger(n) && n>=0 && n<=255) && !(p.study & p.review) &&
    Array.isArray(p.arts) && p.arts.length===pets.length && p.arts.every((n,i)=>n===0 || (p.levels[i]>=2 && (n===1 || n===2))) &&
    Array.isArray(p.steps) && p.steps.length===3 && p.steps.every((n,i)=>Number.isInteger(n) && n>=0 &&
      n<constellations[i].path.length && (!n || p.origin) && (n===constellations[i].path.length-1)===!!(p.found & (1<<i)))
}
export function nextStar(p,i) {
  const {path}=constellations[i],at=p.steps[i],from=path[at],to=path[at+1]
  return {from,to,dir:[-5,-4,1,6,5,4,-1,-6].indexOf(to-from)}
}
export function traceStar(s,i,cell) {
  const p=s.orbit
  if(s.map!==29 || !p.origin || !Number.isInteger(i) || !constellations[i] || p.found & (1<<i) ||
    !Number.isInteger(cell) || cell!==nextStar(p,i).to)return false
  if(++p.steps[i]===constellations[i].path.length-1) {
    p.found|=1<<i
    if(!p.gear)p.gear=i+1
  }
  return true
}
export function chartTurn(i) {
  const shift=[1,3,5,7,3,1,7,5][i]
  return {origin:i,rotation:shift,target:(i+shift)%8}
}
export function studyStar(p,i,answer) {
  if(![i,answer].every(n=>Number.isInteger(n) && n>=0 && n<8))return null
  const ok=chartTurn(i).target===answer,bit=1<<i
  p.study=ok?p.study|bit:p.study & ~bit
  p.review=ok?p.review & ~bit:p.review|bit
  return ok
}
export function starDuel(s,nightfall=false) {
  const p=s.orbit
  if(s.map!==29 || !p.gear || (nightfall && (!p.end || p.found!==7)))return null
  const b=duel(s),total=nightfall?1650:870
  return {...b,orbit:true,sand:true,nightfall,total,enemy:total,enemyName:nightfall?'長夜・吞辰':'巡天・吞辰',
    before:p.wins,lens:p.gear,offset:p.gear-1,charge:p.gear===1?2:0,intercept:false,limit:10,
    shield:b.shield+(p.gear===1?30:0)+(p.study===255?24:0)}
}
export const meteorDue=b=>b.orbit && b.round%3===2
export function intercept(b) {
  if(!meteorDue(b) || b.intercept || b.charge<2 || !b.hp || !b.enemy)return null
  return {...b,charge:b.charge-2,intercept:true,msg:'截星已備，擋下星雨並反擊。'}
}
export function starWin(s,b) {
  const p=s.orbit,i=pets.indexOf(b.companion)
  if(!b.orbit || s.map!==29 || b.hp<=0 || b.enemy!==0 || !p.gear || p.gear!==b.lens || b.before!==p.wins ||
    !availablePet(s,b.companion) || (b.nightfall && (b.round>10 || !p.end || p.found!==7)))return false
  const j=Number(b.nightfall)
  p.best[j]=Math.min(p.best[j] || b.round,b.round)
  p.levels[i]=Math.min(3,p.levels[i]+1)
  p.wins++
  return true
}
export const harvestDefaults=()=>({origin:'',tiles:canals.map(c=>[...c.turns]),found:0,gear:0,levels:pets.map(()=>0),wins:0,best:[0,0],end:'',book:[],study:0})
export function waterway(p,index) {
  const {start,exit,plan,path}=canals[index]
  const ports=plan.map((shape,i)=>{
    const n=p.tiles[index][i]
    return ((shape<<n)|(shape>>(4-n))) & 15
  })
  const wet=new Set()
  if(ports[start]&8)wet.add(start)
  for(const i of wet) {
    for(const [d,delta] of [-3,1,3,-1].entries()){
      if(d===1 && i%3===2 || d===3 && i%3===0)continue
      if((ports[i] & (1<<d)) && (ports[i+delta] & (1<<((d+2)%4))))wet.add(i+delta)
    }
  }
  return {ports,wet,open:wet.has(exit) && !!(ports[exit]&2),hint:path.find(i=>ports[i]!==plan[i])}
}
export function turnCanal(s,i,j) {
  const p=s.harvest
  if(s.map!==28 || !p.origin || !Number.isInteger(i) || !canals[i] || !Number.isInteger(j) || j<0 || j>8 || p.found & (1<<i))return false
  p.tiles[i][j]=(p.tiles[i][j]+1)%4
  if(waterway(p,i).open) {
    p.found|=1<<i
    if(!p.gear)p.gear=i+1
  }
  return true
}
function validHarvest(s) {
  const p=s.harvest
  return validQuest(s,p,harvestDefaults(),grainEnds,'共') && typeof p.origin==='string' &&
    (!p.origin || (s.forge.glaze.end && s.forge.glaze.book.includes(p.origin))) &&
    (s.map!==28 || !!s.forge.glaze.end) && Number.isInteger(p.study) && p.study>=0 && p.study<=31 &&
    Array.isArray(p.tiles) && p.tiles.length===3 && p.tiles.every((row,i)=>Array.isArray(row) && row.length===9 &&
      row.every((n,j)=>Number.isInteger(n) && n>=0 && n<=3 && (p.origin || n===canals[i].turns[j])) &&
      waterway(p,i).open===!!(p.found & (1<<i)))
}
export function grainFlow(i) {
  const step=i%2?2:1,second=[2,2,2,2,1][i],middle=flowStep(i,step)
  return {start:i,step,second,middle,target:flowStep(middle,second)}
}
export function harvestDuel(s,deluge=false) {
  const p=s.harvest
  if(s.map!==28 || !p.gear || (deluge && (!p.end || p.found!==7)))return null
  const b=duel(s),total=deluge?1600:800
  return {...b,harvest:true,rain:true,deluge,total,enemy:total,enemyName:deluge?'決堤・禾伯':'守倉・禾伯',
    before:p.wins,tool:p.gear,offset:p.gear-1,reservoir:0,limit:10,
    shield:b.shield+(p.gear===1?48:0)+(p.study===31?24:0)}
}
export function openSluice(b) {
  if(!b?.harvest || b.reservoir<2 || !b.hp || !b.enemy)return null
  return {...b,reservoir:0,shield:b.shield+52,msg:'分洪・水位歸零，盾 ＋52。'}
}
export function harvestWin(s,b) {
  const p=s.harvest,i=pets.indexOf(b.companion)
  if(!b.harvest || s.map!==28 || b.hp<=0 || b.enemy!==0 || !p.gear || p.gear!==b.tool || b.before!==p.wins ||
    !availablePet(s,b.companion) || (b.deluge && (b.round>10 || !p.end || p.found!==7)))return false
  const j=Number(b.deluge)
  p.best[j]=Math.min(p.best[j] || b.round,b.round)
  p.levels[i]=Math.min(3,p.levels[i]+1)
  p.wins++
  return true
}
export const tails=[
  [0,'柳梢','竹骨','開場護盾 ＋42','老篾匠在竹節刻下女兒的身高。最後一道，竟比她離家那年高了一寸。'],
  [4,'雲哨','絲弦','單招破招 ＋14','風裡有人吹了兩短一長。那是小滿喊爹收線的暗號。她還活著！'],
  [19,'渡口','燕羽','合擊 ＋36','一船人被困在對岸。纏住紙鳶的紅線，遠看像一座細得不能再細的橋。'],
]
export const kiteEnds={
  家:['逆風歸人','你猛一收線，風翎馱著小滿落在竹棚前。老人用指頭量了量她的個子。「沒長高嘛。」「爹，你該把腰挺直些了。」'],
  舟:['十里風帆','你剪斷鳶線，把燕尾縫成船帆。最後一趟渡船攏岸，小滿送爹一枚銅哨。從此每晚隔水一聲，各報平安。'],
  橋:['天上人間','你以竹為梁、以絲為索，讓風翎銜羽穿過雲霧。橋合攏時，父女各走了一半。後來每年春分，橋上總有人替遠行人放鳶。'],
}
export const gusts={3:8,11:12,17:12}
export const cliffs=[6,13]
export const flightDefaults=()=>({pos:15,found:0,gear:0,levels:pets.map(()=>0),wins:0,best:[0,0],end:'',book:[],lesson:0})
function validQuest(s,p,defaults,ends,rareEnd) {
  return !!p && !Array.isArray(p) && Object.keys(p).length===Object.keys(defaults).length &&
    Number.isInteger(p.found) && p.found>=0 && p.found<=7 && (!p.found || s.fox) &&
    Number.isInteger(p.gear) && p.gear>=0 && p.gear<=3 && (p.gear?p.found & (1<<(p.gear-1)):!p.found) &&
    Array.isArray(p.levels) && p.levels.length===pets.length && p.levels.every((n,i)=>Number.isInteger(n) && n>=0 && n<=3 && (!n || availablePet(s,pets[i]))) &&
    Number.isSafeInteger(p.wins) && p.wins>=p.levels.reduce((a,b)=>a+b,0) && (!p.wins || (p.gear && p.levels.some(Boolean))) &&
    Array.isArray(p.best) && p.best.length===2 && p.best.every(n=>Number.isSafeInteger(n) && n>=0) && p.best[1]<=10 &&
    Array.isArray(p.book) && new Set(p.book).size===p.book.length && p.book.every(k=>typeof k==='string' && Object.hasOwn(ends,k)) &&
    (!p.best[1] || p.book.length>0) && (!p.best[0] ? !p.wins && !p.book.length : p.wins>0 || p.book.length>0) &&
    typeof p.end==='string' && (!p.end || (p.wins>0 && p.book.includes(p.end) && (p.end!==rareEnd || p.found===7)))
}
function validTower(s) {
  const p=s.tower
  return validQuest(s,p,towerDefaults(),towerEnds,'名') &&
    [p.pins,p.study,p.review].every(n=>Number.isInteger(n) && n>=0 && n<=255) && !(p.study & p.review)
}
function validFlight(s) {
  const p=s.flight
  return validQuest(s,p,flightDefaults(),kiteEnds,'橋') &&
    Number.isInteger(p.lesson) && p.lesson>=0 && p.lesson<=255 &&
    Number.isInteger(p.pos) && p.pos>=0 && p.pos<20 && (s.fox || p.pos===15) &&
    !cliffs.includes(p.pos) && !Object.hasOwn(gusts,p.pos) &&
    tails.every(([at],i)=>at!==p.pos || (p.found & (1<<i)))
}
export function canFly(pos,to) {
  return Number.isInteger(to) && to>=0 && to<20 && !cliffs.includes(to) &&
    Math.abs(to%5-pos%5)+Math.abs(Math.floor(to/5)-Math.floor(pos/5))===1
}
export function flyKite(s,to) {
  const p=s.flight
  if(!s.fox || !canFly(p.pos,to))return null
  p.pos=gusts[to] ?? to
  const i=tails.findIndex(([at])=>at===p.pos)
  if(i<0 || (p.found & (1<<i)))return i<0?'':tails[i][4]
  p.found|=1<<i
  if(!p.gear)p.gear=i+1
  return '拾得'+tails[i][2]+'。'+tails[i][4]
}
export function windLesson(i) {
  const rotation=i%2?4:2
  return {origin:i,rotation,target:(i+rotation)%8}
}
export function flightDuel(s,gale=false) {
  const p=s.flight
  if(!s.fox || !p.gear || (gale && (!p.end || p.found!==7)))return null
  const b=duel({...s,map:0}),total=gale?810:300
  return {...b,flight:true,peak:true,sand:true,gale,before:p.wins,kite:p.gear,offset:p.gear-1,limit:10,
    draft:0,enemy:total,total,enemyName:gale?'逆風・風翎':'斷線・風翎',shield:b.shield+(p.gear===1?42:0)+(p.lesson===255?16:0)}
}
export function reel(b) {
  if(!b?.flight || b.draft!==2 || !b.hp || !b.enemy)return null
  return {...b,draft:0,shield:b.shield+35,msg:'收線・將兩道風勢化為 35 護盾。'}
}
export function flightWin(s,b) {
  const p=s.flight,i=pets.indexOf(b.companion)
  if(!b.flight || b.hp<=0 || b.enemy!==0 || !p.gear || p.gear!==b.kite || b.before!==p.wins ||
    !availablePet(s,b.companion) || (b.gale && (b.round>10 || !p.end || p.found!==7)))return false
  const j=Number(b.gale)
  p.best[j]=Math.min(p.best[j] || b.round,b.round)
  p.levels[i]=Math.min(3,p.levels[i]+1)
  p.wins++
  return true
}
export function bindPage(s,i,phase) {
  if(!s.fox || !Number.isInteger(i) || !towerSites[i] || s.tower.found & (1<<i) || !Number.isInteger(phase) || phase<0 || phase>7)return false
  const answer=towerSites[i][2]
  if(phase!==answer) {
    s.moonReview|=1<<answer
    return false
  }
  s.moonReview&=~(1<<answer)
  s.tower.found|=1<<i
  if(!s.tower.gear)s.tower.gear=i+1
  return true
}
export function towerDuel(s,eclipse=false) {
  const p=s.tower
  if(!s.fox || !p.gear || (eclipse && (!p.end || p.found!==7)))return null
  const b=duel({...s,map:0})
  const total=eclipse?760:315
  return {...b,tower:true,lunar:true,peak:true,eclipse,before:p.wins,ink:p.gear,offset:p.gear+2,limit:10,
    enemy:total,total,enemyName:eclipse?'蝕月・無舟':'守卷・無舟',shield:b.shield+(p.gear===1?36:0)+(p.study===255?20:0)}
}
export function guardPage(b) {
  if(!b?.tower || b.swell<2 || !b.hp || !b.enemy || b.held)return null
  return {...b,swell:b.swell-2,held:true,shield:b.shield+32,msg:'護卷・盾 ＋32，本回合月相選錯也能擋住潮擊。'}
}
export function towerWin(s,b) {
  const p=s.tower,i=pets.indexOf(b.companion)
  if(!b.tower || b.hp<=0 || b.enemy!==0 || !p.gear || p.gear!==b.ink || b.before!==p.wins ||
    !availablePet(s,b.companion) || (b.eclipse && (b.round>10 || !p.end || p.found!==7)))return false
  const j=Number(b.eclipse)
  p.best[j]=Math.min(p.best[j] || b.round,b.round)
  p.levels[i]=Math.min(3,p.levels[i]+1)
  p.wins++
  return true
}

export const bells=[
  ['溪瀑','聽水鈴','開場護盾 ＋30','石縫裡有一隻濕透的紙船。船底寫著「水漲了，別過橋」。'],
  ['柳岸','流火鈴','單招破招 ＋9','竹簍裡躺著半截燈芯。小白低下頭，燈芯碰到牠的鼻尖，又亮了。'],
  ['鐘亭','驚雷鈴','靈獸合擊 ＋32','亭柱上刻了一排小腳印。最末兩枚，一枚是狐掌，一枚是鳥爪。'],
]
export const bellEnds={
  岸:['岸邊的燈','你將燈掛回柳梢。白鷺收起翅膀，原來牠每一夜都在替小白照亮回村的路。'],
  渡:['一封水信','小白將紙船推入水。白鷺追了兩步，終於張開雙翼。下游有人接住了那封等了好多年的信。'],
  橋:['兩行腳印','你讓三鈴一齊響起。橋底傳出第四聲，是墨狼！小白把爪印按在兩行腳印中間，今晚牠們終於又聚在一起。'],
}
export const bridgeDefaults=()=>({found:0,gear:0,marks:pets.map(()=>0),wins:0,best:[0,0],end:'',book:[]})
function validBridge(s) {
  const p=s.bridge, mask=n=>Number.isInteger(n) && n>=0 && n<=7
  return p && !Array.isArray(p) && Object.keys(p).length===Object.keys(bridgeDefaults()).length &&
    [p.found,s.bellStudy,s.bellReview].every(mask) && (p.found & s.bellStudy)===p.found &&
    (!p.found || s.fox) && Number.isInteger(p.gear) && p.gear>=0 && p.gear<=3 &&
    (p.gear ? (p.found & (1<<(p.gear-1))) : !p.found) &&
    Array.isArray(p.marks) && p.marks.length===pets.length &&
    p.marks.every((m,i)=>mask(m) && (!m || (availablePet(s,pets[i]) && (m & p.found)===m))) &&
    Number.isSafeInteger(p.wins) && p.wins>=p.marks.reduce((n,m)=>n+countBits(m),0) &&
    Array.isArray(p.best) && p.best.length===2 && p.best.every(n=>Number.isSafeInteger(n) && n>=0) &&
    p.best[1]<=10 && (!p.best[1] || p.book?.length) && (!p.wins || (p.best[0] && p.gear && p.marks.some(Boolean))) &&
    Array.isArray(p.book) && new Set(p.book).size===p.book.length && (!p.book.length || p.best[0]) &&
    p.book.every(k=>typeof k==='string' && Object.hasOwn(bellEnds,k)) &&
    typeof p.end==='string' && (!p.end || (p.wins && p.book.includes(p.end) && (p.end!=='橋' || p.found===7)))
}
export function ringBell(s,i,pattern) {
  if(!s.fox || !Number.isInteger(i) || !foe[i] || !Number.isInteger(pattern) || pattern<0 || pattern>7 ||
    (s.bridge.found & (1<<i))) return false
  if(pattern!==foe[i][2]) {
    s.bellReview|=1<<i
    return false
  }
  s.bellReview&=~(1<<i)
  s.bellStudy|=1<<i
  s.bridge.found|=1<<i
  if(!s.bridge.gear)s.bridge.gear=i+1
  return true
}
export function bridgeDuel(s,storm=false) {
  const p=s.bridge
  if(!s.fox || !p.gear || (storm && (!p.end || p.found!==7))) return null
  const b=duel({...s,map:1})
  const total=storm?680:236
  return {...b,bridge:true,peak:true,storm,before:p.wins,offset:p.gear-1,enemy:total,total,limit:10,
    enemyName:storm?'驟雨・照溪':'白鷺・照溪'}
}
// A deterministic sparring preview, without changing equipment or settling a result.
export function bridgePreview(s,gear,storm=false) {
  if(!Number.isInteger(gear) || gear<1 || gear>3 || !(s.bridge.found & (1<<(gear-1))))return null
  let b=bridgeDuel({...s,bridge:{...s.bridge,gear}},storm)
  if(!b)return null
  const shield=b.shield
  while(b.hp && b.enemy) {
    const action=b.stagger===2 && b.chi===2 ? 8 : stance(b)[2]
    b=turn(b,action,s.bond)
  }
  return {shield,turns:b.round,remaining:b.enemy}
}
export function bridgeWin(s,b) {
  const p=s.bridge,i=pets.indexOf(b.companion)
  if(!b.bridge || b.hp<=0 || b.enemy!==0 || b.before!==p.wins || b.bell!==p.gear ||
    !p.gear || !availablePet(s,b.companion) || (b.storm && (b.round>10 || !p.end || p.found!==7))) return false
  const j=Number(b.storm)
  p.best[j]=Math.min(b.round,p.best[j] || b.round)
  p.wins++
  p.marks[i]|=1<<(p.gear-1)
  return true
}

export const fresh = () => ({
  schema: 23, orbit:orbitDefaults(), harvest:harvestDefaults(), flight:flightDefaults(), tower:towerDefaults(), bridge:bridgeDefaults(), bellStudy:0, bellReview:0, reflectionStudy:0, reflectionReview:0, watchStudy:0, watchReview:0,
  termStudy:0, termReview:0,
  forge:forgeDefaults(),
  lamps:lampDefaults(),
  ...silkDefaults(),
  ...moonDefaults(),
  ...rainDefaults(),
  phaseReview: 0, hourReview: 0,
  ...sandDefaults(),
  links:duos.map(()=>0),
  ...windDefaults(),
  ...marshDefaults(),
  ...cityDefaults(),
  ...tideDefaults(),
  ...starDefaults(),
  ranks:pets.map(()=>0), paths:pets.map(()=>0), trails:pets.map(()=>0),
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
  if (value?.schema === 5) {
    const extras = cityDefaults()
    if (value.map > 4 || value.face === 10 || value.companion === 'qilin' ||
      !Array.isArray(value.ranks) || value.ranks.length !== 4 ||
      Object.keys(extras).some(k => Object.hasOwn(value,k))) return null
    value = { ...value, ...extras, schema:6, ranks:[...value.ranks,0] }
  }
  if (value?.schema === 6) {
    const extras = marshDefaults()
    if (value.map > 6 || value.face === 11 || value.coverIndex > 4 || value.companion === 'tiger' ||
      ![value.ranks,value.paths].every(a => Array.isArray(a) && a.length === 5) ||
      Object.keys(extras).some(k => Object.hasOwn(value,k))) return null
    value = { ...value, ...extras, schema:7, ranks:[...value.ranks,0], paths:[...value.paths,0] }
  }
  if (value?.schema === 7) {
    const extras = windDefaults()
    if (value.map > 8 || value.face === 13 || value.coverIndex > 5 || value.companion === 'hare' ||
      ![value.ranks,value.paths].every(a => Array.isArray(a) && a.length === 6) ||
      Object.keys(extras).some(k => Object.hasOwn(value,k))) return null
    value = { ...value, ...extras, schema:8, ranks:[...value.ranks,0], paths:[...value.paths,0] }
  }
  if (value?.schema === 8) {
    const extras = sandDefaults()
    if (value.map > 10 || value.face === 15 || value.coverIndex > 6 || value.companion === 'stag' ||
      ![value.ranks,value.paths,value.trails].every(a=>Array.isArray(a) && a.length===7) ||
      Object.keys(extras).some(k=>Object.hasOwn(value,k))) return null
    value={...value,...extras,schema:9,ranks:[...value.ranks,0],paths:[...value.paths,0],trails:[...value.trails,0]}
  }
  if (value?.schema === 9) {
    if (Object.hasOwn(value,'phaseReview') || Object.hasOwn(value,'hourReview')) return null
    value = { ...value, schema:10, phaseReview:0, hourReview:0 }
  }
  if (value?.schema===10) {
    const extras=rainDefaults()
    if (value.map>12 || value.face===17 || value.coverIndex>7 || value.companion==='crane' ||
      ![value.ranks,value.paths,value.trails].every(a=>Array.isArray(a) && a.length===8) ||
      !Array.isArray(value.links) || value.links.length!==28 ||
      Object.keys(extras).some(k=>Object.hasOwn(value,k))) return null
    value={...value,...extras,schema:11,ranks:[...value.ranks,0],paths:[...value.paths,0],
      trails:[...value.trails,0],links:[...value.links,...Array(8).fill(0)]}
  }
  if (value?.schema===11) {
    const extras=moonDefaults()
    if (value.map>14 || value.face===18 || value.coverIndex>8 || value.companion==='turtle' ||
      ![value.ranks,value.paths,value.trails].every(a=>Array.isArray(a) && a.length===9) ||
      !Array.isArray(value.links) || value.links.length!==36 ||
      Object.keys(extras).some(k=>Object.hasOwn(value,k))) return null
    value={...value,...extras,schema:12,ranks:[...value.ranks,0],paths:[...value.paths,0],
      trails:[...value.trails,0],links:[...value.links,...Array(9).fill(0)]}
  }
  if (value?.schema===12) {
    const extras=silkDefaults()
    if (value.map>16 || value.face===19 || value.coverIndex>9 || value.companion==='panda' ||
      ![value.ranks,value.paths,value.trails].every(a=>Array.isArray(a) && a.length===10) ||
      !Array.isArray(value.links) || value.links.length!==45 ||
      Object.keys(extras).some(k=>Object.hasOwn(value,k))) return null
    value={...value,...extras,schema:13,ranks:[...value.ranks,0],paths:[...value.paths,0],
      trails:[...value.trails,0],links:[...value.links,...Array(10).fill(0)]}
  }
  if(value?.schema===13) {
    if(value.map>18 || Object.hasOwn(value,'lamps') || (Array.isArray(value.plan) && value.plan.includes('lampLesson'))) return null
    value={...value,schema:14,lamps:lampDefaults()}
  }
  if(value?.schema===14) {
    if(value.map>19 || Object.hasOwn(value,'forge') || (Array.isArray(value.plan) && value.plan.includes('forgeStudy'))) return null
    value={...value,schema:15,forge:forgeV15()}
  }
  if(value?.schema===15) {
    if(value.map>21 || !value.forge || Object.hasOwn(value.forge,'spring') ||
       Object.hasOwn(value,'termStudy') || Object.hasOwn(value,'termReview') ||
       (Array.isArray(value.plan) && value.plan.includes('springStudy'))) return null
    value={...value,schema:16,termStudy:0,termReview:0,forge:{...value.forge,spring:springDefaults()}}
  }
  if(value?.schema===16) {
    if(value.map>23 || !value.forge || Object.hasOwn(value.forge,'frost') ||
       Object.hasOwn(value,'watchStudy') || Object.hasOwn(value,'watchReview') ||
       (Array.isArray(value.plan) && value.plan.includes('watchLesson'))) return null
    value={...value,schema:17,watchStudy:0,watchReview:0,forge:{...value.forge,frost:frostDefaults()}}
  }
  if(value?.schema===17) {
    if(value.map>25 || !value.forge || Object.hasOwn(value.forge,'glaze') ||
       Object.hasOwn(value,'reflectionStudy') || Object.hasOwn(value,'reflectionReview') ||
       (Array.isArray(value.plan) && value.plan.includes('reflectionLesson'))) return null
    value={...value,schema:18,reflectionStudy:0,reflectionReview:0,forge:{...value.forge,glaze:glazeDefaults()}}
  }
  if(value?.schema===18) {
    if(['bridge','bellStudy','bellReview'].some(k=>Object.hasOwn(value,k)) ||
       (Array.isArray(value.plan) && value.plan.includes('bellLesson'))) return null
    value={...value,schema:19,bridge:bridgeDefaults(),bellStudy:0,bellReview:0}
  }
  if(value?.schema===19) {
    if(Object.hasOwn(value,'tower'))return null
    value={...value,schema:20,tower:towerDefaults()}
  }
  if(value?.schema===20) {
    if(Object.hasOwn(value,'flight'))return null
    value={...value,schema:21,flight:flightDefaults()}
  }
  if(value?.schema===21) {
    if(value.map>27 || Object.hasOwn(value,'harvest') || (Array.isArray(value.plan) && value.plan.includes('grainStudy')))return null
    value={...value,schema:22,harvest:harvestDefaults()}
  }
  if(value?.schema===22) {
    if(value.map>28 || Object.hasOwn(value,'orbit') || (Array.isArray(value.plan) && value.plan.includes('starStudy')))return null
    value={...value,schema:23,orbit:orbitDefaults()}
  }
  return usable(value) ? value : null
}
export function usable(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s) || s.schema !== 23) return false
  const blank = fresh()
  if (
    Object.keys(s).length !== Object.keys(blank).length ||
    !Object.keys(blank).every((k) => Object.hasOwn(s, k) && typeof s[k] === typeof blank[k])
  )
    return false
  if (s.name.length > 12 || ![0, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 18, 19].includes(s.face) || s.revision >= Number.MAX_SAFE_INTEGER)
    return false
  if (!Array.isArray(s.cards) || s.cards.length !== 8 ||
    !s.cards.every((v) => typeof v === 'string' && v.length <= 42 && !/[\r\n]/.test(v))) return false
  if (!Array.isArray(s.lessons) || !s.lessons.every((n) => [0, 1, 2].includes(n)) ||
      new Set(s.lessons).size !== s.lessons.length) return false
  if (s.seals > trials.length || !pets.includes(s.companion) ||
    (s.companion === 'wolf' && !wolfReady(s)) || (s.companion === 'dragon' && !s.finale))
    return false
  if (!Array.isArray(s.observations) || s.observations.length !== 24 ||
    !s.observations.every(v => typeof v === 'string' && v.length <= 80 && !/[\r\n]/.test(v)) ||
    !Array.isArray(s.pins) || !s.pins.every(n => Number.isInteger(n) && n >= 0 && n < 24) ||
    new Set(s.pins).size !== s.pins.length) return false
  const ints = [s.silk,s.patterns,s.silkBest,s.silkStudy,s.silkReview,s.moon,s.beacons,s.moonBest,s.moonStudy,s.moonReview,s.rain,s.drops,s.ties,s.rainBest,s.phaseReview,s.hourReview,s.sand,s.mirrors,s.compass,s.review,s.sandBest,s.wind,s.kites,s.season,s.calendar,s.windBest,s.mist, s.tiles, s.recordTurns, s.square, s.clock, s.gears, s.hour, s.studies, s.best, s.coverIndex, s.peak, s.feathers, s.tide, s.shells, s.studyRing, s.seals, s.revision, s.herbs, s.garden, s.victories, s.map, s.lights]
  if (
    !ints.every((n) => Number.isSafeInteger(n) && n >= 0) ||
    s.herbs > 7 || s.phaseReview > 1023 || s.hourReview > 4095 ||
    s.map>29 || !validHarvest(s) || !validOrbit(s) || !validFlight(s) || !validTower(s) || !validBridge(s) || !validLamps(s) || !validForge(s) || !validSpring(s) || !validFrost(s) || !validGlaze(s) || s.silk>3 || s.patterns>15 || s.silkStudy>255 || s.silkReview>255 ||
    ((s.silk || s.map>=17) && !s.moonEnd) || (s.patterns && !s.silk) ||
    ((s.map===18 || (s.patterns & 8)) && s.silk<2) ||
    (s.silk>=2 && ((s.patterns & 7)!==7 || s.victories<17)) ||
    (s.silk===3 && (!s.silkBest || s.victories<18)) ||
    !Array.isArray(s.silks) || new Set(s.silks).size!==s.silks.length ||
    !s.silks.every(id=>typeof id==='string' && Object.hasOwn(silkEndings,id)) ||
    (s.silkEnd && (s.silk!==3 || !s.silks.includes(s.silkEnd))) || (s.silkEnd==='織' && s.patterns!==15) ||
    ((s.ranks?.[10] || s.companion==='panda') && !s.silkEnd) ||
    !Array.isArray(s.wefts) || s.wefts.length!==pets.length ||
    !s.wefts.every((n,i)=>n===0 || ([1,2].includes(n) && n<=countBits(s.patterns) && s.ranks?.[i])) ||
    !Array.isArray(s.plan) || new Set(s.plan).size!==s.plan.length || s.plan.length>3 ||
    !s.plan.every(id=>courseIds.includes(id)) ||
    s.moon>3 || s.beacons>15 || s.moonStudy>255 || s.moonReview>255 ||
    ((s.moon || s.map>=15) && !s.rainEnd) || (s.beacons && !s.moon) ||
    ((s.map===16 || (s.beacons & 8)) && s.moon<2) ||
    (s.moon>=2 && ((s.beacons & 7)!==7 || s.victories<15)) ||
    (s.moon===3 && (!s.moonBest || s.victories<16)) ||
    !Array.isArray(s.moons) || new Set(s.moons).size!==s.moons.length ||
    !s.moons.every(id=>typeof id==='string' && Object.hasOwn(moonEndings,id)) ||
    (s.moonEnd && (s.moon!==3 || !s.moons.includes(s.moonEnd))) || (s.moonEnd==='渡' && s.beacons!==15) ||
    ((s.ranks?.[9] || s.companion==='turtle') && !s.moonEnd) ||
    s.rain>3 || s.drops>15 || s.ties>3 ||
    ((s.rain || s.ties || s.map>=13) && !s.sandEnd) || (s.drops && !s.rain) ||
    ((s.map===14 || (s.drops & 8)) && s.rain<2) ||
    (s.rain>=2 && ((s.drops & 7)!==7 || s.victories<13)) ||
    (s.rain===3 && (!s.rainBest || s.victories<14)) ||
    !Array.isArray(s.rains) || new Set(s.rains).size!==s.rains.length ||
    !s.rains.every(id=>typeof id==='string' && Object.hasOwn(rainEndings,id)) ||
    (s.rainEnd && (s.rain!==3 || !s.rains.includes(s.rainEnd))) || (s.rainEnd==='續' && s.drops!==15) ||
    ((s.ranks?.[8] || s.companion==='crane') && !s.rainEnd) ||
    s.sand>3 || s.mirrors>15 || s.compass>255 || s.review>255 ||
    ((s.sand || s.map>=11) && !s.windEnd) || (s.mirrors && !s.sand) ||
    ((s.map===12 || (s.mirrors & 8)) && s.sand<2) ||
    (s.sand>=2 && ((s.mirrors & 7)!==7 || s.victories<11)) ||
    (s.sand===3 && (!s.sandBest || s.victories<12)) ||
    !Array.isArray(s.caravans) || new Set(s.caravans).size!==s.caravans.length ||
    !s.caravans.every(k=>typeof k==='string' && Object.hasOwn(sandEndings,k)) ||
    (s.sandEnd && (s.sand!==3 || !s.caravans.includes(s.sandEnd))) || (s.sandEnd==='路' && s.mirrors!==15) ||
    s.wind > 3 || s.kites > 15 || s.season > 3 || s.calendar > 0xffffff ||
    ((s.wind || s.map >= 9) && !s.marshEnd) || (s.kites && !s.wind) ||
    ((s.map === 10 || s.loop) && s.wind < 2) || (s.wind >= 2 && (s.kites !== 15 || s.victories < 9)) ||
    (s.wind === 3 && (!s.windBest || s.victories < 10)) ||
    !Array.isArray(s.flights) || new Set(s.flights).size !== s.flights.length ||
    !s.flights.every(k => typeof k === 'string' && Object.hasOwn(windEndings,k)) ||
    (s.windEnd && (s.wind !== 3 || !s.flights.includes(s.windEnd))) || (s.windEnd === '環' && !s.loop) ||
    s.mist > 3 || s.tiles > 7 || s.square > 3 ||
    ((s.map >= 7 || s.mist) && !s.cityEnd) || (s.tiles && !s.mist) ||
    (s.map === 8 && s.mist < 2) || (s.mist >= 2 && ((s.tiles & 3) !== 3 || s.victories < 7)) ||
    ((s.crossing || (s.tiles & 4)) && s.mist < 2) || !['','舟','橋'].includes(s.crossing) ||
    (s.mist === 3 && (!s.crossing || !s.recordTurns || s.victories < 8)) ||
    !Array.isArray(s.marshBook) || !s.marshBook.every(k => typeof k === 'string' && Object.hasOwn(marshEndings,k)) ||
    new Set(s.marshBook).size !== s.marshBook.length ||
    (s.marshEnd && (s.mist !== 3 || !s.marshBook.includes(s.marshEnd))) ||
    (s.marshEnd === '圖' && s.tiles !== 7) ||
    s.clock > 3 || s.gears > 7 || s.hour > 11 || s.studies > 4095 || s.coverIndex > 10 ||
    ((s.map >= 5 || s.clock) && !s.skyEnding) || (s.gears && !s.clock) ||
    (s.blueprint && s.gears !== 7) || (s.map === 6 && s.clock < 2) ||
    (s.clock >= 2 && (s.gears !== 7 || s.victories < 5)) ||
    !['','火','水'].includes(s.valve) || (s.valve && s.clock < 2) ||
    (s.clock === 3 && (!s.valve || s.victories < 6 || !s.best)) ||
    !Array.isArray(s.clocks) || !s.clocks.every(k => typeof k === 'string' && Object.hasOwn(cityEndings,k)) ||
    new Set(s.clocks).size !== s.clocks.length ||
    (s.cityEnd && (s.clock !== 3 || !s.clocks.includes(s.cityEnd))) ||
    (s.cityEnd === '傳' && !s.blueprint) ||
    s.peak > 6 || s.feathers > 7 ||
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
    !Array.isArray(s.ranks) || s.ranks.length !== pets.length ||
    !s.ranks.every((n) => Number.isInteger(n) && n >= 0 && n <= 3) ||
    (s.ranks[0] && !s.fox) || (s.ranks[1] && !wolfReady(s)) || (s.ranks[2] && !s.finale) ||
    ((s.ranks[3] || s.companion === 'bird') && !s.skyEnding) ||
    ((s.ranks[4] || s.companion === 'qilin') && !s.cityEnd) ||
    ((s.ranks[5] || s.companion === 'tiger') && !s.marshEnd) ||
    ((s.ranks[6] || s.companion === 'hare') && !s.windEnd) ||
    ((s.ranks[7] || s.companion==='stag') && !s.sandEnd) ||
    !Array.isArray(s.links) || s.links.length!==duos.length ||
    !s.links.every((n,i)=>Number.isInteger(n) && n>=0 && n<=3 &&
      (!n || (s.sand>=2 && duos[i].every(id=>availablePet(s,id)) && duos[i].some(id=>s.ranks[pets.indexOf(id)])))) ||
    s.links.reduce((a,b)=>a+b,0)>s.victories ||
    !Array.isArray(s.trails) || s.trails.length !== pets.length ||
    !s.trails.every((n,i) => Number.isInteger(n) && n >= 0 && n <= 15 && (!n || (availablePet(s,pets[i]) && (n & s.kites) === n))) ||
    s.trails.reduce((mask,n) => mask | n,0) !== s.kites ||
    !Array.isArray(s.awakened) || new Set(s.awakened).size !== s.awakened.length ||
    !s.awakened.every(id => pets.includes(id) && s.ranks[pets.indexOf(id)] === 3) ||
    !Array.isArray(s.teams) || s.teams.length !== 2 || !s.teams.every(t => t === null ||
      (Array.isArray(t) && t.length === 3 && t.every(v => typeof v === 'string') && availablePet(s,t[0]) &&
      (!t[1] || (t[1] !== t[0] && availablePet(s,t[1]) && s.ranks[pets.indexOf(t[1])])) &&
      ['月白','金桂','青竹'].includes(t[2]))) ||
    !Array.isArray(s.paths) || s.paths.length !== pets.length ||
    !s.paths.every((n,i) => n === 0 || ((n === 1 || n === 2) && s.ranks[i] >= 2)) ||
    (s.reserve && (s.companion === s.reserve || !availablePet(s,s.reserve) || !s.ranks[pets.indexOf(s.reserve)])) ||
    pearls(s) < 0 ||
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
  [
    [158,628],[455,461],[587,393],[793,385],[808,349],[894,349],[909,385],
    [1080,390],[1325,530],[1310,586],[1480,706],[1370,767],[1420,910],[279,910],[293,757],
  ],
  [
    [80,493],[312,416],[610,372],[1080,372],[1420,433],[1590,516],[1480,635],
    [1170,736],[1010,754],[1090,910],[607,910],[667,754],[390,704],[175,615],
  ],
  [
    [165,584],[374,468],[732,386],[778,310],[899,310],[949,383],[1280,423],[1490,565],
    [1320,784],[1055,833],[969,918],[681,918],[552,838],[310,764],
  ],
  [
    [190,532],[440,407],[727,380],[774,321],[905,321],[950,380],[1224,407],[1474,530],
    [1420,685],[1140,814],[951,913],[713,913],[519,810],[258,694],
  ],
  [
    [230,428],[535,343],[765,280],[786,212],[866,212],[894,285],[1170,348],[1455,464],
    [1260,650],[961,772],[910,926],[752,926],[664,771],[342,629],
  ],
  [
    [105,570],[405,413],[716,370],[953,370],[1275,416],[1564,570],[1455,810],[1280,916],[361,916],[148,778],
  ],
  [
    [126,562],[483,365],[756,314],[795,261],[873,261],[921,314],[1141,365],[1546,532],
    [1371,781],[1226,880],[1004,915],[525,907],[402,765],[207,687],
  ],
  [
    [89,536],[384,385],[800,332],[918,332],[1345,397],[1572,528],[1448,769],[1204,849],
    [893,895],[622,874],[302,798],[134,720],
  ],
  [
    [120,565],[417,449],[701,434],[776,350],[914,350],[985,432],[1228,428],[1530,548],
    [1472,795],[1220,909],[350,915],[150,748],
  ],
  [
    [115,583],[300,448],[617,385],[797,332],[917,335],[1134,397],[1422,463],[1560,601],
    [1402,790],[1100,891],[585,904],[252,819],
  ],
  [[140,540],[370,430],[718,424],[777,325],[896,325],[980,422],[1300,430],[1520,550],[1450,784],[1190,897],[385,897],[176,769]],
  [[112,551],[414,464],[727,450],[790,377],[889,377],[962,450],[1327,468],[1560,547],[1482,825],[1121,900],[440,900],[173,778]],
  [[132,539],[333,470],[710,462],[786,368],[897,368],[975,460],[1368,470],[1550,550],[1490,806],[1220,896],[375,896],[150,777]],
  [[100,496],[326,416],[720,390],[792,332],[890,332],[952,390],[1370,419],[1559,518],[1498,775],[1211,895],[401,895],[135,754]],
  [[132,530],[420,454],[1230,454],[1514,537],[1490,804],[1180,899],[360,899],[140,760]],
  [[100,541],[342,475],[721,470],[803,391],[901,391],[998,465],[1361,480],[1581,564],[1482,801],[1181,902],[390,902],[148,757]],
  [[145,557],[480,475],[738,463],[785,407],[907,407],[992,463],[1254,480],[1525,545],[1480,775],[1191,900],[385,900],[140,760]],
  [[91,537],[364,450],[674,374],[825,373],[1170,396],[1460,486],[1576,622],[1479,846],[1160,916],[438,916],[136,814]],
  [[90,560],[346,439],[752,384],[970,384],[1335,445],[1583,578],[1520,819],[1217,914],[401,914],[120,810]],
  [[190,502],[488,360],[880,268],[1030,268],[1140,380],[1490,474],[1310,600],[1000,678],[650,876],[410,852],[391,696]],
  [[97,524],[350,394],[1280,386],[1580,484],[1450,815],[1200,901],[425,901],[150,782]],
  [[130,465],[501,326],[813,250],[975,280],[1480,413],[1320,550],[1120,683],[958,885],[762,885],[590,701],[362,600]],
  [[100,539],[335,440],[730,370],[990,370],[1410,425],[1582,556],[1450,790],[1160,895],[477,895],[152,792]],
  [[267,490],[335,477],[452,505],[643,464],[539,364],[682,390],[790,345],[927,349],
   [1018,409],[1211,363],[1028,483],[1212,532],[1385,507],[1309,576],[991,594],
   [918,682],[962,842],[1021,930],[655,930],[748,775],[780,650],[682,585],[374,573],[222,650],[149,653],[298,551],[408,539]],
  [[104,490],[299,398],[555,428],[824,412],[1090,421],[1300,384],[1510,480],[1552,624],
   [1370,751],[1190,795],[1104,923],[601,923],[516,795],[247,740],[99,633]],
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
export const shifts = [['wheel','水車'],['loom','織機'],['fish','魚燈鋪']]
export const shiftHours = [3,6,9]
export function quest(s) {
  if(s.map===29) {
    const p=s.orbit
    if(!p.origin)return ['ferryman','半張船票','去西亭找守渡人']
    if(!p.wins && p.found)return ['devour','星雨將至','到中央星盤迎戰吞辰']
    if(p.wins && !p.end)return ['ferryman','遲到一百年的粥','回西亭交還船票']
    const i=constellations.findIndex((_,i)=>!(p.found & (1<<i)))
    return i<0?['devour','長夜試煉','十回合內擊敗吞辰']:['chart'+i,'點亮'+constellations[i].name,'依卦位連起星圖']
  }
  if(s.map===28) {
    const p=s.harvest
    if(!p.origin)return ['keeper','一斗新米','去東邊銀杏亭找阿禾']
    if(!p.found)return ['ditch0','田裡沒有水','轉動木輪渠，引水入田']
    if(!p.wins)return ['granary','誰守著穀倉？','迎戰禾伯，或先疏通其餘水渠']
    if(!p.end)return ['keeper','借據上的名字','回銀杏亭決定新米去處']
    const next=canals.findIndex((_,i)=>!(p.found & (1<<i)))
    return next<0?['granary','決堤試煉','十回合內擊敗禾伯']:['ditch'+next,'兩岸的約定','疏通'+canals[next].name+'，尋找石刻']
  }
  if(s.map>=26) {
    const p=s.forge.glaze
    if(s.map===26) {
      if(!p.origin) return ['potter','失聲的陶師','在拉坯臺找阿岫']
      if(!restored(p)) return ['vessel0','聽瓷尋聲','轉動四片瓷，接合荷塘裡的雨荷盞']
      return ['firedoor',p.stage?'回音殿':'窯門開火','已修 '+countBits(restored(p))+' / 3　挑選窯火或再補瓷']
    }
    return p.stage===1?['loong','誰借走了聲音','迎戰迴青，或先去試音臺']:
      ['arch',p.end?glazeEnds[p.end][0]:'月洞門',p.end?'重選結局或再戰復燒':'到月洞門交還聲音']
  }
  if(s.map>=24) {
    const p=s.forge.frost
    if(s.map===24) {
      if(!p.origin) return ['keeper','無人值夜','到驛舍見阿苓']
      if(!p.saved) return ['rescue0','車轍盡頭','尋回至少一位旅人，可救三人']
      return ['chime',p.stage?'通往鏡雪湖':'風裡的鈴聲','已救 '+countBits(p.saved)+' / 3　可再尋人或前往鐘門']
    }
    return p.stage===1?['leopard','最後一班車','找銜鈴，或到老松尋線索']:
      ['tower',p.end?frostEnds[p.end][0]:'交還驛印',p.end?'改選結局或找銜鈴再戰':'在湖畔決定雪驛的去留']
  }
  if(s.map===22) {
    const p=s.forge.spring
    if(!p.origin) return ['miller','無秋之地','和水車旁的阿苓說話']
    const n=countBits(p.seeds)
    if(n<2) {
      const i=seedNames.findIndex((_,j)=>!(p.seeds & (1<<j)))
      return ['seed'+i,'尋回三季','到'+seedNames[i]+'找歲籽　'+n+' / 3']
    }
    return ['redBridge',p.stage?'過橋尋鯉':'水中倒影',p.stage?'前往沉月臺':'擊退橋上的守歲影，或再找一枚歲籽']
  }
  if(s.map===23) {
    const p=s.forge.spring
    return p.stage===1?['koi','借來的春天','迎戰歲鯉，或到月下讀信']:
      ['tree',p.end?springEnds[p.end][0]:'百年桃樹',p.end?'回看結局或挑戰枯水':'決定桃溪埠的明天']
  }
  if(s.map===20) return !s.forge.met?['smith','不肯出鞘的劍','問山門前的鑄劍師'] :
    ['kilnGate','火裡的橋','進劍爐，或先找三件遺物 '+countBits(s.forge.clues)+' / 3']
  if(s.map===21) {
    const f=s.forge
    if(f.floor===3) return ['anvil',f.end?'重燃爐火':'一劍何用',f.end?'再戰或查看戰績':'到爐心決定長劍的去向']
    return ['keeper',floorNames[f.floor],(f.hard?'逆火':'試劍')+'・第 '+(f.floor+1)+' 層，向守爐者挑戰']
  }
  const l=s.lamps
  if(l?.trip) {
    const i=l.trip-1
    if(!(l.found & (1<<i))) return ['lampClue',lampNames[i]+'的記憶',['去泉邊聽一聽','查看舊日晷','翻看帆船底下'][i]]
    if(!(l.marks[pets.indexOf(s.companion)] & (1<<i))) return ['lampKeeper','燈下故人','和'+['晏師父','阿織','青禾'][i]+'說話']
    return ['exit','捎燈回渡','回歸燈渡，或換夥伴重訪']
  }
  if(s.map===19) {
    if(l.end) return ['keepsake',lampEnds[l.end][0],'查看船槳，沿劍尖前往寒鐵關']
    if(lampCount(l)>=2) return ['whale','鯨背上的鈴','挑戰靈鯨，集齊三燈可另選結局']
    return ['boat','不載客的船','乘船尋訪故人　'+lampCount(l)+' / 2']
  }
  if (s.map===18) return s.silkEnd ? ['skyLoom','織錦上的船','從織機啟程去歸燈渡'] :
    s.silk===3 ? ['skyLoom','一匹兩面','向織機交出剪刀，或先找西邊的反面繡'] : ['shuttle','織夢客','與緋梭過招，探查雲上織機']
  if (s.map===17) {
    if (!s.silk) return ['weaver','鞋上的紅線','找阿織問問這隻小鞋']
    const i=silkOrder(s.moonEnd).find(j=>!(s.patterns & (1<<j)))
    return i===undefined ? ['redBridge','踏錦上雲',s.silk===1?'挑戰斷線偶':'前往雲錦臺'] :
      ['loom'+i,'三色經緯','去'+patterns[i].name+'修補織紋']
  }
  if (s.map===16) return s.moonEnd ? ['gateMoon','鞋上的紅線','返回月門，沿紅線前往丹楓里'] :
    s.moon===3 ? ['gateMoon','明日的信','穿過月門寄信，或先敲響西邊的沉鐘'] : ['tortoise','守城人','與澗墨交手，探查海底郵局']
  if (s.map===15) {
    if (!s.moon) return ['post','明日郵戳','找青禾拆信']
    const i=({還:[0,1,2],藏:[1,2,0],續:[2,0,1]})[s.rainEnd].find(j=>!(s.beacons & (1<<j)))
    return i===undefined ? ['beacon','分海燈',s.moon===1?'擊退潮影':'潛入潮下城'] :
      ['dialMoon'+i,'拾回月光','點亮'+['魚市','潮盤','帆船'][i]+'的月印']
  }
  if (s.map===14) return s.rainEnd ? ['harp','琴上的信','循著琴聲下山，前往望潮港'] :
    s.rain===3 ? ['harp','第五根弦','到月琴前決定聲音的去向'] : ['rainBird','雲上歸人','挑戰弦歌，或調好西側的殘弦']
  if (s.map===13) {
    if (!s.rain) return ['rainGuide','誰在說話','去找聽見父親聲音的岑絮']
    const i=({名:[0,1,2],燈:[1,2,0],路:[2,0,1]})[s.sandEnd].find(j=>!(s.drops & (1<<j)))
    return i===undefined ? ['rainBell','扣響雨鐘',s.rain===1?'擊退雨傀':'前往懸琴臺'] :
      ['channel'+i,'引水入弦','沿五行水路接通'+['水車','琴亭','竹筧'][i]]
  }
  if (s.sandEnd && s.map===0) return ['bond0','鈴狐的記憶','找小白聽泉，再回聽雨坪']
  if (s.sandEnd && s.map===11) return ['bond1','提燈人的記憶','找星砂辨聲，再回聽雨坪']
  if (s.map===12 && s.sandEnd) return ['sunDisk','卷八・聽雨坪','日輪深處傳來一陣雨聲']
  if (s.map===12) return s.sand===3 ? ['sunDisk','燈火的價錢','在日輪前決定引路人的歸宿'] :
    ['lampDeer','提燈的鹿','挑戰星砂，或先看西側壁畫']
  if (s.map===11) {
    if (!s.sand) return ['keeper','沒有影子的人','去驛站東邊找岑絮']
    const i=[0,1,2].find(j=>!(s.mirrors & (1<<j)))
    if (i!==undefined) return ['glass'+i,'引光入鏡','調整'+['紅帳','茶樓','篷車'][i]+'的銅鏡']
    return ['sandGate','沙海之門',s.sand===1?'挑戰沙影，奪回燈火':'深入千燈窟']
  }
  if (s.windEnd && s.map===10) return ['reel','卷七・流沙驛','天輪下有盞來自沙海的燈']
  if (s.map === 10) return s.wind === 3 ? ['reel','最後一根線','走近天輪，決定紙鳶的歸宿'] :
    ['moonHare','不肯落地的信','挑戰望舒，或先解開左邊的風結']
  if (s.map === 9) {
    if (!s.wind) return ['artisan','被風吹走的年歲','找茶屋前的鳶匠阿衡']
    if (s.kites === 15) return ['cloudBridge','越過雲海',s.wind === 1 ? '擊退守橋的風靈' : '前往懸歲臺']
    if (s.kites & (1 << s.season)) return ['vane','尋找下一道風','轉動風標，換一個季節']
    return ['kite'+s.season,seasons[s.season]+'之紙鳶','和靈獸一起走向' + ribbons[s.season]]
  }
  if (s.marshEnd && s.map === 8) return ['moonGate','卷六・棲風谷','在月門接住一隻紙鳶']
  if (s.map === 8) {
    if (!s.crossing) return ['oar','最後一塊石板','選擇船槳護身或橋釘破陣']
    if (s.mist < 3) return ['guardian','背負九宮的白虎','挑戰照影，或先拼合石拓']
    return ['moonGate','第九個人','在月門前決定石橋的去留']
  }
  if (s.map === 7) {
    if (!s.mist) return ['sister','失蹤的守橋人','問問東邊的阿荇']
    if ((s.tiles & 3) !== 3) return (s.cityEnd === '夜' ? !(s.tiles & 2) : !!(s.tiles & 1))
      ? ['eastSeal','亭中的石拓','在朱亭重排九宮圖']
      : ['westSeal','船底的石拓','去西邊渡船修復九宮圖']
    return ['causeway','水下的路',s.mist === 1 ? '擊退橋上的虎影' : '穿過石橋，進入沉玉庭']
  }
  if (s.cityEnd && s.map === 6) return ['greatBell','卷五・霧隱澤','沿百工鐘旁的水道入澤']
  if (s.skyEnding) {
    if (s.map < 5) return [
      ['ferry','重返渡口','乘船回潮音洲'],['exit','重返渡口','返回棲霞村搭船'],
      ['compass','雪山的另一邊','從歸潮盤入山'],['cross','雲上之約','過橋登臺'],
      ['dial','卷四・百工城','在渾儀前接過一盞魚燈'],
    ][s.map]
    if (s.map === 5) {
      if (!s.clock) return ['weaver','過不完的燈節','找東邊的織匠阿織']
      if (s.gears !== 7) {
        const active = shiftHours.indexOf(s.hour)
        if (active >= 0 && !(s.gears & (1 << active))) return [shifts[active][0],hours[s.hour]+'時的回聲','調查' + shifts[active][1]]
        return ['sundial','被拆開的一天','轉動日晷，尋找三段回聲']
      }
      return ['tower','鐘樓下的暗門', s.clock === 1 ? '迎戰銅獸，或先在子時找圖紙' : '下到地底的藏鐘室']
    }
    if (!s.valve) return ['kiln','水火之間','選擇左側爐火增傷或右側引水減傷']
    if (s.clock === 2) return ['keeperTime','被偷走的明天','挑戰守鐘麒麟晷明']
    return ['greatBell','最後一個時辰','在古鐘下決定百工城的明天']
  }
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
export const clockSpells = [
  ...[0,3,6,9].map((h,i) => [hours[h], ['夜半','清晨','日中','黃昏'][i],20+i]),
  spells[4],spells[5],
]
// A line through the centre also gives a pair of opposite numbers summing to ten.
export function formation(b) {
  const step = b.round + b.offset
  const mirror = b.deep && b.enemy * 2 <= b.total && b.round % 2 === 0
  const line = lines[mirror ? [1,4,6,7][step % 4] : step % 8]
  const nums = line.map(i => luo[i])
  const hole = mirror ? (step % 3 ? 2 : 0) : (step + 1) % 3
  const answer = nums[hole]
  nums[hole] = '？'
  const clue = mirror ? nums[0] + ' ＋ ' + nums[2] + ' ＝ 10' : nums.join('＋') + '＝15'
  return { clue, answer, mirror, line }
}
function formationMoves(b) {
  const {answer} = formation(b)
  const slot = (b.round * 3 + answer + b.offset) % 4
  const numbers = Array.from({length:4},(_,i) => 1 + (answer + 8 + (i-slot)*2) % 9)
  return [...numbers.map(n => [n, '落子',30+n]),spells[4],spells[5]]
}
export function collectKite(s,i) {
  const pet = pets.indexOf(s.companion)
  if (s.map !== 9 || !s.wind || s.season !== i || (s.trails[pet] & (1<<i))) return false
  s.trails[pet] |= 1<<i
  s.kites |= 1<<i
  return true
}
// A forecast assumes the current phase until the guardian drops below half health.
export function forecast(b,ahead=0) {
  const round = b.round + ahead
  if (b.high && round % 6 === 5) return -1
  const direction = b.high && b.enemy * 2 <= b.total ? -1 : 1
  return (4 + b.offset + direction * [0,1,3,2,1,2,0,3][round%8]) % 4
}
function windMoves(b) {
  return [...['駐風','順行','越季','逆行'].map((name,i) =>
    [seasons[(b.dial+i)%4],name,40+i]),spells[4],spells[5]]
}
// Coordinates are cell centres. The lamp starts just west of the board.
export const mirrorBoards = [
  {row:3,tiles:[[1,3],[1,1]],goal:[5,1],start:3},
  {row:1,tiles:[[1,1],[1,3],[3,3]],goal:[3,-1],start:4},
  {row:2,tiles:[[3,2],[3,0],[1,0],[1,4]],goal:[5,4],start:1},
  {row:4,tiles:[[0,4],[0,1],[2,1],[2,3],[4,3]],goal:[4,-1],start:22},
]
export function lightPath(index,mask) {
  const {row,tiles,goal}=mirrorBoards[index]
  let x=-1,y=row,dx=1,dy=0
  const points=[[x,y]]
  // Reversible reflections: a ray entering from outside cannot enter a closed loop.
  do {
    x+=dx
    y+=dy
    points.push([x,y])
    const i=tiles.findIndex(([a,b])=>a===x && b===y)
    if (i>=0) [dx,dy]=mask & (1<<i) ? [dy,dx] : [-dy,-dx]
  } while (x>=0 && x<5 && y>=0 && y<5)
  return {points,solved:x===goal[0] && y===goal[1]}
}
export function mirrorHint(index,mask) {
  const board=mirrorBoards[index]
  const valid=Array.from({length:1<<board.tiles.length},(_,i)=>i).filter(m=>lightPath(index,m).solved)
  const target=valid.sort((a,b)=>countBits(a^mask)-countBits(b^mask))[0]
  return board.tiles.findIndex((_,i)=>(mask^target) & (1<<i))
}
export function bearingAttack(b) {
  const origin=(b.offset + [0,3,6,1,5,7,2,4][b.round%8])%8
  if(b.orbit)return b.nightfall || b.enemy*2<=b.total ? chartTurn(origin) : {origin,rotation:1,target:(origin+1)%8}
  const rotation=b.flight ? (b.enemy*2<=b.total ? [4,2,4][b.round%3] : b.gale || b.round%2 ? 2 : 0) : !b.cave ? 0 : b.round%4===3 ? 2 : b.enemy*2<=b.total ? 4 : 0
  return {origin,rotation,target:(origin+rotation)%8}
}
function sandMoves(b) {
  const {target}=bearingAttack(b)
  return [...Array.from({length:4},(_,i)=>{
    const j=((target%2)+2*((i+b.round+b.offset)%4))
    const [name,image]=gua[compassGua[j]]
    return [name,image+'印',50+j]
  }),spells[4],spells[5]]
}
export function rainAttack(b) {
  const start=(b.offset+b.round*3)%5
  if(b.harvest) {
    if(!b.deluge && b.enemy*2>b.total) {
      const step=b.round%2+1,middle=flowStep(start,step)
      return {start,step,second:0,middle,target:middle}
    }
    return grainFlow(start)
  }
  const reverse=b.stage && b.enemy*2<=b.total
  const step=(b.round%2+1)*(reverse?-1:1)
  const second=b.stage ? (b.round%3===2?2:1) : 0
  const middle=flowStep(start,step)
  return {start,step,second,middle,target:flowStep(middle,second)}
}
function rainMoves(b) {
  const {target}=rainAttack(b)
  return [...Array.from({length:4},(_,i)=>{
    const n=(target+5+i-(b.round+b.offset)%4)%5
    return [elements[n],['青枝','燈火','山石','銅鈴','清泉'][n],60+n]
  }),spells[4],spells[5]]
}
export function moonAttack(b) {
  const start=(b.offset+b.round*3)%8
  const step=b.tower ? (1+b.round%3)*(b.enemy*2<=b.total?-1:1) :
    (1+b.round%2)*(b.abyss && b.enemy*2<=b.total?-1:1)
  return {start,step,target:(start+step+8)%8}
}
function moonMoves(b) {
  const {target}=moonAttack(b)
  return [...Array.from({length:4},(_,i)=>{
    const n=(target+8+i-(b.round+b.offset)%4)%8
    return [moonNames[n][0],moonNames[n],70+n]
  }),spells[4],spells[5]]
}
export function silkAttack(b) {
  const reverse=b.highLoom && b.enemy*2<=b.total
  const masks=reverse?[3,5,6,7]:[1,2,4,7]
  const change=masks[(b.offset+b.round*3+Math.floor(b.round/4))%4]
  return {masks,change,target:b.warp^change}
}
function silkMoves(b) {
  const {masks}=silkAttack(b)
  return [...masks.map(mask=>{
    const n=b.warp^mask
    return [gua[n][0],gua[n][0]+'紋',80+n]
  }),spells[4],spells[5]]
}
// Two successful stitches can either repair the party now or empower the next joint strike.
export function mend(b) {
  if (!b.silk || b.spools!==2 || !b.hp || !b.enemy) return null
  return {...b,spools:0,hp:Math.min(100,b.hp+18),shield:Math.max(b.shield,25),msg:'補衣・氣血最多 ＋18，護盾至少 25'}
}
export const moves = (b) => b.glaze ? glazeMoves(b) : b.frost ? frostMoves(b) : b.spring ? springMoves(b) : b.furnace ? furnaceMoves(b) : b.quay ? whaleMoves(b) : b.silk ? silkMoves(b) : b.lunar ? moonMoves(b) : b.rain ? rainMoves(b) : b.sand ? sandMoves(b) : b.wind ? windMoves(b) : b.marsh ? formationMoves(b) : b.machine ? clockSpells : b.sea ? tideSpells : spells
const petStats = (s,id) => {
  const index = pets.indexOf(id)
  const rank = s.ranks?.[index] ?? 0
  const path = s.paths?.[index]
  return {
    stargaze:s.orbit?.levels[index] ?? 0,starArt:s.orbit?.arts[index] ?? 0,
    irrigation:s.harvest?.levels[index] ?? 0,
    windcraft:s.flight?.levels[index] ?? 0,
    tideRank:s.tower?.levels[index] ?? 0,
    chimes:s.bridge?.marks[index] ?? 0,
    dye:s.forge?.glaze?.dyes[index] ?? 0,
    mastery:s.forge?.glaze?.mastery[index] ?? 0,
    training:s.forge?.frost?.mentors.map(v=>v===index) ?? [false,false,false],
    tracks:s.forge?.frost?.tracks[index] ?? 0,
    affinity:s.forge?.spring?.care.filter(i=>i===index).length ?? 0,
    form:s.forge?.forms[index] ?? 0,
    light:countBits(s.lamps?.marks[index] ?? 0), guarded:false,
    weft:s.wefts?.[index] ?? 0, trail:s.trails?.[index] ?? 0, companion:id, rank, awake:!!s.awakened?.includes(id),
    guard:(s.bond === '青竹' ? 4 : 0) + (id === 'fox' ? rank * 3 : 0) + (path === 2 ? 6 : 0),
    bonus:((s.map===13 || s.map===14) && (s.ties & 2)?6:0) + (path === 1 ? 8 : 0) + (id === 'qilin' ? 3 + rank * 2 : 0),
  }
}
export function relay(b) {
  if (!b.reserve || !b.enemy || !b.hp) return null
  const art = pairArt(b.companion,b.reserve.companion)
  const recovery=Math.min(100-b.hp,(b.link===3?20:0)+(art?.type==='stitch'?25:0))
  return { ...b, ...b.reserve, hp:b.hp+recovery, reserve:null, cooldown:0,
    shield:Math.max(b.shield,b.reserve.form===2?25:0,b.reserve.weft===2?18:0,art?.type==='guard'?40:art?.type==='tide'?30:art?.type==='mist'?20:0),
    stagger:['break','mist','stitch'].includes(art?.type) ? 2 : b.stagger,
    chi:['tide','charge'].includes(art?.type) ? 2 : Math.min(2,b.chi+1),
    msg:petNames[pets.indexOf(b.reserve.companion)] + (art ? '・'+art.name+'，'+art.effect : ' 接戰，靈力 ＋1') + (recovery?'，氣血 ＋'+recovery:'') }
}
export function duel(s) {
  const furnace=s.map===21, f=s.forge ?? forgeDefaults()
  const glaze=s.map===26 || s.map===27, palace=s.map===27, refire=palace && !!f.glaze.end
  const hot=glaze && f.glaze.hot, layers=glaze?(hot?2:3):0
  const frost=s.map===24 || s.map===25, lake=s.map===25, whiteout=lake && !!f.frost.end
  const spring=s.map===22 || s.map===23, lotus=s.map===23
  const drought=lotus && !!f.spring.end, pieces=setPieces(f.gear)
  const koi=(glaze || frost || spring || furnace)?koiRank(f.spring):0
  const level=Math.min(2,f.floor), hard=furnace && f.hard
  const [blade,coat,charm]=f.gear
  const bell=s.map===1 ? s.bridge?.gear || 0 : 0
  const sea = s.map === 2
  const peak = s.map >= 3
  const quay=s.map===19, silk=s.map===17 || s.map===18, highLoom=s.map===18
  const lunar=s.map===15 || s.map===16, abyss=s.map===16
  const rain=s.map===13 || s.map===14, stage=s.map===14
  const sand = s.map===11 || s.map===12, cave = s.map === 12
  const link = glaze || frost || spring || furnace || quay || silk || lunar || sand || rain ? s.links[duoIndex(s)] ?? 0 : 0
  const wind = s.map === 9 || s.map === 10, high = s.map === 10
  const marsh = s.map === 7 || s.map === 8, deep = s.map === 8
  const machine = s.map === 5 || s.map === 6
  const core = s.map === 6
  const total = glaze ? (refire?2340:palace?1500:750) : frost ? (whiteout?2100:lake?1200:760) : spring ? (drought?1650:lotus?1180:640) : furnace ? (hard?[900,1150,1400]:[520,730,940])[level] : quay ? (s.lamps.end?1440:1100) : silk ? (highLoom?(s.silkEnd?1320:1050):496) : lunar ? (abyss?(s.moonEnd?1190:945):448) : rain ? (stage ? (s.rainEnd?1120:900) : 402) : sand ? (cave ? (s.sandEnd ? 1040 : 810) : 372) : wind ? (high ? (s.windEnd ? 920 : 746) : 340) : marsh ? (deep ? (s.marshEnd ? 810 : 636) : 330) : machine ? (core ? (s.cityEnd ? 640 : 492) : 246) : peak ? (s.map === 4 ? 420 : 245) + (s.skyEnding ? 80 : 0) : sea ? (s.finale ? 268 : 210) : s.wolf ? 180 : 138
  return {
    ...petStats(s,s.companion),
    reserve:s.reserve ? petStats(s,s.reserve) : null,
    glaze,palace,refire,hot,layers,shell:layers,exposed:0,
    frost,lake,whiteout,heat:frost?Number(charm===6)+Number(s.watchStudy===4095):0,
    spring,lotus,drought,entryWins:s.victories,pieces,koi,ripple:0,splash:0,
    furnace,level,hard,blade,coat,charm,style:f.style,combo:0,limit:refire?18:whiteout?16:drought?18:(hard?12:16)+level*2,
    quay, glow:quay?4*s.lamps.choices.filter(v=>v===1).length:0,
    silk,highLoom,warp:silk?({浮:1,沉:2,渡:4}[s.moonEnd]):0,spools:0,
    lunar,abyss,swell:0,rain,stage,sand, cave, link, wind, high, dial:s.season, marsh, deep, crossing:deep ? s.crossing : '', machine, core, valve:core ? s.valve : '', sea, peak, cooldown: 0, stagger: 0,
    enemyName: glaze?(palace?'瓷龍・迴青':'窯中麟'):frost?(lake?'雪豹・銜鈴':'風雪狼'):spring?(lotus?'歲鯉・流年':'守歲影'):furnace?floorNames[level]:quay?'渡鯨・無舟':silk ? (highLoom?'緋梭':'斷線偶') : lunar ? (abyss?'澗墨':'潮影') : rain ? (stage?'弦歌':'雨傀') : sand ? (cave?'星砂':'沙影') : wind ? (high ? '望舒' : '紙鳶靈') : marsh ? (deep ? '照影' : '橋上虎影') : machine ? (core ? '晷明' : '銅衛') : peak ? (s.map === 4 ? '霜翎' : '霜狼') : sea ? '五行鎖' : s.wolf ? '墨狼殘影' : '墨狼',
    hp: 100, bell, shield:(bell===1?30:0)+(glaze && s.reflectionStudy===65535?18:0)+(coat===6?32:coat===5?30:coat===2?24:coat===4?18:0)+(pieces>=2?15:0)+(charm===4?20:0)+(f.forms[pets.indexOf(s.companion)]===2?25:0)+(quay?10*s.lamps.choices.filter(v=>v===2).length:0)+(rain && (s.ties & 1)?20:s.wefts?.[pets.indexOf(s.companion)]===2?18:0),
    enemy: total,
    total,
    round: 0,
    chi: Math.min(2, Number(charm===1)+Number(spring && s.termStudy===0xffffff)+Number(furnace && f.study===1023)+Number(s.lights === 3) + Number(s.lessons?.length === 3) +
      Number(quay && s.lamps.course===255) + Number(silk && s.silkStudy===255) + Number(lunar && s.moonStudy===255) + Number(rain && s.studyRing===1023) + Number(sand && s.compass===255) + Number(wind && s.calendar === 0xffffff) + Number(marsh && s.square === 3) + Number(sea && s.studyRing === 1023) + Number(s.companion === 'dragon')),
    meds: medicine(s),
    offset: glaze?({驛:0,途:3,家:6}[f.glaze.origin]??0):frost?({歸:0,留:4,信:8}[f.frost.origin]??0):spring?({斷:0,守:4,渡:8}[f.spring.origin]??0):quay ? ({剪:0,留:3,織:6}[s.silkEnd]) : silk ? silkOrder(s.moonEnd)[0] : lunar ? ({還:0,藏:3,續:6}[s.rainEnd]) : rain ? ({名:0,燈:2,路:4}[s.sandEnd]) : sand ? ({返:0,遠:3,環:5}[s.windEnd]) : wind ? ({橋:0,舟:1,圖:2}[s.marshEnd]) : marsh ? ({晨:0,夜:3,傳:6}[s.cityEnd]) : machine ? ({ 路:1,天:0,信:3 }[s.skyEnding]) : peak ? Number(s.finale === '燈') : sea ? ({ 村: 4, 山: 1, 鈴: 3 }[s.ending] ?? 0) : s.wolf ? 1 : 0,
  }
}
export function stance(b) {
  if(b.bridge) {
    const [armor,,weak]=foe[(b.offset+b.round*(b.enemy*2<=b.total?2:1))%3]
    return [armor,b.storm?'驟雨':'掠水',weak,b.storm?54:25]
  }
  if(b.glaze) {
    const {source,answer,label}=glazeWave(b)
    return [gua[source][0]+'卦',label,160+answer,b.refire?94:b.palace?72:50]
  }
  if(b.frost) {
    const {i,label,answer}=frostWind(b)
    return [hours[i]+'時',label,140+answer,b.whiteout?96:b.lake?76:54]
  }
  if(b.spring) {
    const {i,label,answer,surge}=springWave(b)
    return surge?['枯潮','吞歲',8,100]:[terms[i],label,110+answer,b.drought?88:b.lotus?66:45]
  }
  if(b.furnace) {
    if(b.round%4===3) return ['熔斷','劍雨',8,104]
    const {chain,answer,final}=furnacePlan(b)
    return ['逆推',chain+' → '+elements[final],100+answer,b.hard?84:45+b.level*7]
  }
  if(b.quay) {
    if(b.round%5===4) return ['潮落','吞燈',8,102]
    const {origin,change,target}=whaleWave(b)
    return [bearings[origin]+'・'+gua[compassGua[origin]][0],'變'+lineName(change),90+target,55]
  }
  if (b.silk) {
    if (b.highLoom && b.round%5===4) return ['斷錦','千絲斬',8,96]
    const {target,change}=silkAttack(b)
    return [gua[b.warp][0]+'紋','變'+lineName(change),80+target,b.highLoom?56:38]
  }
  if (b.lunar) {
    if (b.abyss && b.round%5===4) return ['黑潮','覆城',8,92]
    const {start,step,target}=moonAttack(b)
    return [moonNames[start],(step>0?'進':'退')+Math.abs(step)+'格',70+target,b.eclipse?58:b.abyss?54:36]
  }
  if (b.rain) {
    if (b.stage && b.round%6===5) return ['斷弦','驟雨',8,88]
    const {start,step,second,target}=rainAttack(b)
    return [elements[start],flowLabel(step)+(second?'再'+flowLabel(second):''),60+target,b.deluge?67:b.harvest?43:b.stage?52:34]
  }
  if (b.sand) {
    const {origin,rotation,target}=bearingAttack(b)
    if(b.orbit)return [bearings[origin],'順走'+rotation+'格',50+target,b.nightfall?62:42]
    if (b.cave && b.round%5===4) return ['日蝕','滅燈',8,80]
    return [bearings[origin],rotation===2?'順轉九十度':rotation===4?'對向':'原位',50+target,b.gale?62:b.cave?48:34]
  }
  if (b.wind) {
    const target = forecast(b)
    if (target < 0) return ['斷線','蝕月',8,84]
    return [seasons[target]+'風',b.high && b.enemy*2 <= b.total ? '逆流' : '風刃',
      40 + (target-b.dial+4)%4,b.high ? 51 : 33]
  }
  if (b.marsh) {
    const {clue,answer,mirror} = formation(b)
    if (b.deep && b.round % 5 === 4) return ['九宮盡暗','吞月',8,78]
    return [clue,mirror ? '照鏡' : '缺陣',30+answer,mirror ? 55 : b.deep ? 44 : 32]
  }
  if (b.machine) {
    const reverse = b.core && b.enemy * 2 <= b.total
    const i = (b.offset + b.round * (reverse ? 3 : 1)) % 4
    const overload = b.core && b.round % 4 === 3
    return [['00:30','06:30','12:30','18:30'][i], overload ? '碎鐘' : reverse ? '逆轉' : '輪斬',
      overload ? 8 : i+20, overload ? 62 : reverse ? 45 : 31]
  }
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
// Blows that need strength saved up, seen two rounds ahead as long as the foe keeps its present phase.
// The carp only starts at half health, so once that is in reach the word says so.
export function omen(b) {
  for (const ahead of [1,2]) {
    const next={...b,round:b.round+ahead}
    if ((b.furnace || b.drought || b.whiteout) && next.round>=b.limit) return null
    if (b.frost) {
      if (frostWind(next).storm) return {ahead,name:'暴雪',half:false}
      continue
    }
    const half=!!b.lotus && !b.drought && b.enemy*2>b.total && b.enemy*4<=b.total*3
    const [first,second,weak]=stance(half?{...next,enemy:b.total/2}:next)
    if (weak===8) return {ahead,name:b.wind || b.sand || b.rain || b.lunar || b.silk ? first : second,half}
  }
  return null
}
// Map only a wrong knowledge move to a lesson. Healing, special turns and arts are not guesses.
export function missedLesson(b, move) {
  const weak = stance(b)[2]
  if (weak===8) return null
  if((b.bridge || (!b.peak && !b.sea)) && [1,2,5].includes(move) && move!==weak)
    return {field:'bellReview',index:foe.findIndex(row=>row[2]===weak)}
  if (b.glaze && move>=160 && move<168 && move!==weak) return {field:'reflectionReview',index:glazeWave(b).i}
  if (b.frost && move>=140 && move<152 && move!==weak) return {field:'watchReview',index:frostWind(b).i}
  if (b.spring && move>=110 && move<134 && move!==weak) return {field:'termReview',index:springWave(b).i}
  if (b.furnace && move>=100 && move<105 && move!==weak) return {field:'phaseReview',index:furnacePlan(b).question}
  if (b.quay && move>=90 && move<98 && move!==weak) return {field:'silkReview',index:compassGua[weak-90]}
  if (b.silk && move>=80 && move<88 && move!==weak) return {field:'silkReview',index:weak-80}
  if (b.lunar && move>=70 && move<78 && move!==weak) return {field:'moonReview',index:weak-70}
  if (b.rain && move>=60 && move<65 && move!==weak) {
    const {start,step,second,middle}=rainAttack(b)
    return {field:'phaseReview',index:(second?middle:start)+(Math.abs(second||step)===2?5:0)}
  }
  if (b.sea && move>=10 && move<15 && move!==10+tideWeak(b))
    return { field:'phaseReview', index:5+tideWeak(b) }
  if (b.machine && move>=20 && move<24 && move!==weak)
    return { field:'hourReview', index:(weak-20)*3 }
  if (b.sand && move>=50 && move<58 && move!==weak)
    return { field:'review', index:weak-50, ...bearingAttack(b), chosen:move-50 }
  return null
}
export function awaken(s,b) {
  if (b.enemy || !b.hp || b.rank !== 3 || !b.finishedWithArt || s.awakened.includes(b.companion)) return false
  s.awakened.push(b.companion)
  return true
}
export function turn(b, move, bond) {
  const art = move === 15
  if (
    (art ? !b.rank || b.cooldown : !moves(b).some((a) => a[2] === move)) ||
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
  const power = { fox: 12, wolf: 52, dragon: 24, bird: 24, qilin: 34, tiger: 45, hare: 26, stag: 37, crane: 33, turtle: 29, panda: 35 }[b.companion] + b.rank * 6
  const strike = b.companion === 'bird' ? 24 + b.rank * 6 : 15
  const dial = b.wind && move >= 40 ? (b.dial+move-40)%4 : b.dial
  const borrow = b.wind && open && move >= 40 && dial === forecast(b,1)
  const base = borrow ? counter+30 : art ? power : joint ? (bond === '金桂' ? 52 : 44) + surge : matched ? counter : normal ? strike : heal ? 0 : 7
  const fang = b.companion === 'tiger' && matched && !joint ? 5 + b.rank * 3 : 0
  const echo = b.wind && (matched || borrow) && !joint && (b.trail & (1<<dial)) ? 12 : 0
  const assist=joint && open ? b.link*8 : 0
  const tideStrike=b.lunar && joint && b.swell===3
  const cut=b.silk && joint && b.spools===2
  const single=matched && !joint
  const combo=b.style===1 && single?b.combo+1:0
  const flare=b.frost && joint && b.heat>=2
  const snowBoost=b.frost?b.tracks*4+(single && b.training[0]?10:0)+((joint || art) && b.training[2]?24:0)+
    (flare?b.charm===6?128:80:0):0
  const crack=b.glaze && single && b.shell===1
  const skilled=b.dye && (b.mastery & (1<<(b.dye-1)))
  const porcelain=(b.blade===6 && single?(crack?52:16):0)+(b.charm===7 && joint?(b.exposed?60:18):0)+
    (crack && b.dye===3?(skilled?64:36):0)+(b.exposed && joint && b.dye===2?(skilled?72:40):0)
  const resonance=b.bell && (b.chimes & (1<<(b.bell-1)))
  const chime=(b.bell===2 && single?9:b.bell===3 && joint?32:0)+(resonance && (single || joint)?8:0)
  const ink=b.tower ? (b.ink===2 && single?16:b.ink===3 && joint?34:0)+((single || joint)?4*b.tideRank:0) : 0
  const dive=b.flight && joint && b.draft===2
  const windPower=b.flight?(b.kite===2 && single?14:b.kite===3 && joint?36:0)+((single || joint)?5*b.windcraft:0)+(dive?54:0):0
  const pour=b.harvest && joint && b.reservoir>=2
  const crop=b.harvest?((single || joint)?6*b.irrigation:0)+(b.tool===2 && single?18:b.tool===3 && joint?46:0)+(pour?66:0):0
  const chase=b.orbit && !b.intercept && joint && b.charge===3
  const starlight=b.orbit?((single || joint)?b.stargaze*6:0)+(single && b.lens===2?28:joint && b.lens===3?42:0)+
    (chase?106+(b.lens===3?26:0)+(b.starArt===2?42:0):0):0
  const boost=starlight+crop+windPower+ink+chime+porcelain+snowBoost+(b.blade===5 && single?(b.heat?28:12):0)+b.splash+(b.blade===4 && single?14:0)+(b.charm===5 && (joint || art)?16:0) +
    (b.pieces>=2?7:0)+(b.pieces===3 && open?16:0)+(single?3*b.affinity:0) +
    (b.blade===1?6:b.blade===2 && single?18:b.blade===3 && art?32:0) +
    (b.charm===4?15:b.charm===2 && joint?24:b.charm===3 && open?20:0) +
    (combo===3?48:b.style===3 && (joint || art)?18:0) + (b.form===1?(art?22:single?6:0):0)
  const rawDamage = (base + (heal?0:boost) + (matched && !joint && b.quay?b.glow:0) + (cut?46:0) + (matched && !joint && b.weft===1?8:0) + (tideStrike?40:0) + (heal ? 0 : b.bonus + assist + 3*b.link + echo + fang + (b.valve === '火' ? 12 : 0) +
    (b.crossing === '橋' && matched ? 14 : 0))) * (open ? 2 : 1)
  const reflect=b.orbit && b.intercept?68+(b.starArt===1?48:0)+(b.lens===1?52:0):0
  const damage=b.glaze?Math.floor(rawDamage*(b.exposed?1.75:crack?1:.8)):rawDamage+reflect
  const exposed=crack?2:Math.max(0,b.exposed-1)
  const shell=b.exposed===1?b.layers:Math.max(0,b.shell-Number(single))
  const stagger = art && ['bird','stag','turtle'].includes(b.companion) ? 2 : open ? 0 : b.stagger + Number(b.peak && matched)
  const enemy = Math.max(0, b.enemy - damage)
  const incoming = b.held || !enemy || matched || joint || art || open ? 0 : Math.max(0, force - b.guard - (b.style===2?8:0) - (b.coat===1 || b.coat===4?4:0) - (b.form===2?8:0) - (b.crossing === '舟' ? 20 : 0) - (b.valve === '水' ? 16 : 0) - (normal ? 9 : 0))
  const highWater=b.harvest && b.reservoir===3 && !pour && enemy>0
  const meteor=meteorDue(b) && !b.intercept && enemy>0
  const burn=meteor?(b.nightfall?68:42):highWater?(b.deluge?72:40):enemy && b.glaze?kilnBurn(b):
    (b.hard || b.drought) && enemy?6:0
  const storm=b.frost && frostWind(b).storm && enemy>0
  const warmth=flare?0:Math.min(3,b.heat+Number(b.frost && single))
  // Only the worse of the claws and the cold counts. Together they would end a fight from full health.
  const frostbite=storm && warmth<2?Math.max(0,(b.coat===5?21:45)-incoming):0
  const heat=storm?Math.max(0,warmth-2):warmth
  const absorbed = Math.min(incoming+burn+frostbite,b.shield)
  const received = incoming+burn+frostbite-absorbed
  const gain = art && b.companion==='panda' ? Math.min(100-b.hp,18) : art && b.companion === 'hare' ? Math.min(100-b.hp,25) : art && b.companion === 'qilin' ? Math.min(100 - b.hp, 20) : art && b.companion === 'fox' ? Math.min(100 - b.hp, 35) : heal ? Math.min(100 - b.hp, 55) : joint && bond === '月白' ? Math.min(100 - b.hp, 25) : 0
  const expired=(b.nightfall || b.deluge || b.gale || b.eclipse || b.storm || b.furnace || b.drought || b.whiteout || b.refire) && enemy>0 && b.round+1>=b.limit
  const hp = expired?0:Math.max(0, b.hp + gain - received)
  const ward=crack && b.dye===1?b.shield+(skilled?42:24):tideStrike?Math.max(20,b.shield):art && b.companion==='turtle'?Math.max(25+b.rank*5,b.shield):art && b.companion==='crane'?Math.max(30,b.shield):b.shield
  const shield=Math.max(0,ward-absorbed)
  const refill=(b.style===2 && single?9:b.coat===3 && joint?20:0)+(b.frost && single && b.training[1]?8:0)
  const msg =
    (crack?'破甲！':b.exposed?'露胎 ×1.75 ':'')+(flare?'燃火 ':'')+(storm?(frostbite?'失溫 '+frostbite+' ':warmth<2?'':'避雪 '):'')+
    (reflect?'截星 ＋'+reflect+' ':meteor?'星雨！':'')+(chase?'追星！':'')+(pour?'放流 ＋66 ':highWater?'溢堤！':'')+(dive?'俯衝 ＋54 ':'')+(expired?(b.nightfall?'星舟已遠。':b.deluge?'洪水封路。':b.gale?'風停了。':b.eclipse?'月影已盡。':b.storm?'驟雨封橋。':b.refire?'窯門已封。':b.whiteout?'天色已白。':b.drought?'水已乾涸。':'爐火已熄。'):combo===3?'逐鋒 ＋48 ':burn && !meteor && !highWater?'灼傷 6・':'') + (cut?'雙梭 ＋46 ':'') + (tideStrike?'滿潮 ＋40・盾20 ':'') + (borrow ? '借風 ＋30 ×2 ' : open ? '破勢 ×2 ' : '') + (art ? arts[pets.indexOf(b.companion)][0] : matched && !joint ? armor + (b.wind ? (echo ? ' 同行 ＋12' : ' 截風') : b.machine ? ' 對時！' : '破碎！') : joint ? petNames[pets.indexOf(b.companion)] + (assist?'，連攜合擊！':'，合擊！') : heal ? '回春散' : '') +
    (damage ? ' ' + b.enemyName + ' −' + damage : '') +
    (gain ? ' 你 ＋' + gain : '') +
    (absorbed ? ' 護盾 −'+absorbed : '') +
    (received ? ' ・ ' + skill + ' −' + received : enemy ? ' ・ 已截斷攻勢' : ' ・ 勝！')
  return {
    ...b,
    ...(b.orbit?{charge:chase?(b.starArt===2?1:0):Math.min(3,b.charge+Number(single)),intercept:false}:{}),
    ...(b.harvest?{reservoir:pour || highWater?0:Math.min(3,b.reservoir+1)}:{}),
    ...(b.flight?{draft:dive?0:Math.min(2,b.draft+Number(single))}:{}),
    held:false, heat, frostbite, shell, exposed,
    warp:b.silk && move>=80 ? move-80 : b.warp,
    spools:cut?0:Math.min(2,b.spools+Number(b.silk && matched && !joint)),
    swell:tideStrike?0:Math.min(3,b.swell+Number(b.lunar && matched && !joint)),
    ripple:Math.min(2,b.ripple+Number(single && !!b.koi)),splash:heal?b.splash:0,
    hp, dial, expired, combo:combo%3, shield:Math.max(shield,Math.min(60,shield+refill)),
    enemy,
    round: b.round + 1, finishedWithArt:art && !enemy,
    stagger,
    cooldown: art ? Math.max(1,3 - Number(b.companion === 'tiger') - Number(b.awake) - Number(b.style===3)) : Math.max(0,b.cooldown - 1),
    chi: art && ['dragon','hare','panda'].includes(b.companion) ? 2 : joint ? 0 : Math.min(2, b.chi + Number(normal || matched || (art && ['qilin','crane'].includes(b.companion)))),
    meds: b.meds - Number(heal) + Number(art && b.companion==='stag'),
    msg,
    damage,
    gain,
    received,
  }
}

// Never merge different builds or quietly discard a stopped session.
export const deviceTests=['橫直轉向後按鍵不重疊','搖桿移動、鬆手即停','轉動碎片完成補瓷','戰鬥中換獸與合擊','另存、重開與讀取']
export const deviceTypes=['模擬或未確認','iPhone Safari','Android Chrome']
export function pilotSummary(rows) {
  if(!Array.isArray(rows) || !rows.length || rows.length>5)return null
  const seats=new Set()
  const seconds=n=>Number.isInteger(n) && n>=0 && n<=86400
  for(const r of rows) {
    if(!r || Object.keys(r).length!==12 || r.format!=='tianji-pilot-2' ||
      typeof r.build!=='string' || !/^[a-f0-9]{16}$/.test(r.build) || r.build!==rows[0].build ||
      typeof r.seat!=='string' || !/^[A-E]$/.test(r.seat) || seats.has(r.seat) ||
      ![r.touch,r.portrait,r.landscape,r.prompted].every(v=>typeof v==='boolean') ||
      !(r.portrait || r.landscape) || !seconds(r.help) || !Number.isInteger(r.rating) || r.rating<0 || r.rating>5 ||
      ![true,false,null].includes(r.resume) || !seconds(r.elapsed) ||
      !Array.isArray(r.times) || r.times.length!==4 ||
      !r.times.every((n,i)=>n===null || (seconds(n) && n<=r.elapsed && (!i || (r.times[i-1]!==null && r.times[i-1]<=n)))))return null
    seats.add(r.seat)
  }
  const stages=rows[0].times.map((_,i)=>{
    const list=rows.map(r=>r.times[i]).filter(n=>n!==null).sort((a,b)=>a-b)
    const n=list.length
    return {n,median:n?(list[Math.floor((n-1)/2)]+list[Math.floor(n/2)])/2:null}
  })
  const passed=rows.filter(r=>!r.prompted && r.resume && r.elapsed<=900 && r.times[3]!==null).length
  return {stages,passed,complete:rows.length===5,missing:[...'ABCDE'].filter(k=>!seats.has(k))}
}
