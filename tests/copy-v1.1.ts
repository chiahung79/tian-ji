/** Transcribed from pages 7 to 13 of the v1.1 guide. Never regenerate it from src/. */

/** speech | cost of A | cost of B | reading note */
export const CASE_COPY = `
大水退了，我娘還在刮灶上的泥。餘木只能選一處。撐開舊汊，下回水來有地方走。可你瞧，對岸藥車的燈，從傍晚亮到現在。渡鐘，你說這木頭往哪兒送？|給洪水留條路，橋要再等一年。|藥車今夜能過，舊汊會漸漸淤住。|石上有兩條水線。低的是人天天見的河，高的是人偶爾才想起的河。
這本名簿泡過水，昨兒還認得三行，今早只剩兩行了。明早我得跟船走。趁手還穩，我能刻幾個名字。可河口那群魚，已經撞了一夜的木柵。|名字留在鐘座，洄游的魚仍過不了柵。|魚群得以上溯，名簿來不及謄寫。|水把紙上的墨帶走，也把魚送回來。留在石上的字，得有人肯蹲下來讀。
我把墨線往左挪了三回，還是擦過渡亭的柱腳。兩輛馬車要並著過，亭子就得拆。可一到雨天，等船的人往哪兒站？|兩車可交會，渡亭得拆。|候船有屋簷，車隊只能單行。|亭子在圖上只佔一個墨點。雨一落，這一個點底下，能站十幾個人。
今年水又高了半尺。我把堤往後畫，賣粥的婆婆得搬兩口灶。要是往外多畫一座貨埠，夜船便能靠岸。圖上少掉的那截灘，正好夠三戶人家攤開漁網。|低地能蓄水，沿岸攤戶得另找地方。|夜裡也能卸貨，漁人曬網的地方年年縮小。|古人以「土克水」比喻堤岸約束水勢。換一張圖，退開的堤也能替水留位置。
船票就在我口袋裡。再過一個月，我就得走了。老人家說，那片蘆洲原有七個名字。我能挨戶問完，或趁水淺，跟人把引水溝先挖通。兩件事，怕是趕不及。|把地名寫進河誌，蘆洲的溝留待後人疏通。|先替水鳥整好棲地，老地名來不及記下。|紙怕潮，蘆愛潮。同一片濕氣，一邊要防，一邊要養。
山那頭的人來一趟，得繞三天路。開山路、修鐘館，公所的錢只夠辦一件。地名可以寫在紙上，可我阿公怎麼喊那一聲，得有人親耳聽過。渡鐘，這回也得問你。|山路通了，口述的故事少一個安放的地方。|舊鐘和鄉音留在渡口，山那頭仍得繞三天路。|同一個「渡」字，山那頭的人唸得短，河這頭的人拖著長音。紙上看不出來。
`.trim().split('\n').map((line) => line.split('|') as [string, string, string, string])

/** Shown only after a landmark whose echo is already due is opened. */
export const WITNESSES: Record<string, string> = {
  '01A': '末青「我想在這裡立一根測樁。走近才知道，有一窩白鷺比我早到。」',
  '01B': '末青「尺放進車轍，剛好卡住。這座橋上，最深的兩道線，沒人畫過。」',
  '02A': '末青「我在最後一行認出祖父的名字。家裡只說他手厚，沒說是撐篙磨的。」',
  '02B': '末青「我拿紙去拓字，鐘座上空空的。倒是那道柵口，一尾接一尾。」',
  '03A': '阿禾「那個藥鋪早搬走了。車印旁邊，還留著他們家的小葫蘆記號。」',
  '03B': '阿禾「信封沒有地址，只寫著『交給末班船上，那個會唱歌的人』。」',
  '04A': '阿禾「我沿著洪痕走，老人指著水中央，說他小時候坐在那裡喝粥。」',
  '04B': '阿禾「帳上第一艘夜船運來兩百斤米。夾頁裡，還壓著一張租地曬網的收條。」',
}

export const ENDING_COPY: Record<string, { title: string; text: string; bell: string }> = {
  W: {
    title: '水歸故道',
    text: '孩子認得每片蘆洲。商旅仍要打聽哪一段河岸能過車。',
    bell: '漲水的夜裡，鐘聲貼著水面走，比任何一條路都遠。',
  },
  R: {
    title: '萬舟成街',
    text: '新街沿著貨運路線亮起，阿禾花了半天才找到登船的石階。',
    bell: '卸貨的吆喝蓋過鐘聲。有人經過時，還是會伸手碰一下鐘緣。',
  },
  M: {
    title: '渡名長存',
    text: '孩子背得出渡工的名字。河岸邊，仍有人忙著為漲水搬家。',
    bell: '敲鐘的人會先唸一個名字，再敲一下。',
  },
  T: {
    title: '三聲同渡',
    text: '擺渡、行商與記史的人輪流保管鐘槌，年年協商河岸用途。',
    bell: '每年換一雙手敲鐘，聲音都不一樣，聽得出是誰在當值。',
  },
}
export const ROAD = '山路通到渡口。車夫下了車，先拿腳跟試了試岸邊的泥。'
export const CARVED = '鐘座上那一行字，年年有人拿細刷子清一遍。'
export const LOST = '鐘座那一面，至今還是空的。阿禾拿著渡亭裡那封信，一家一家問回了渡工的名字。'
export const RAIN = '等三家議定修岸的日子，第一場雨已經過了。'
/** The lost-register line needs all of these: the letter, the names on paper, a house for the stories. */
export const LOST_NEEDS = ['03B', '05A', '06B']

export const REVIEWS: Record<string, string> = {
  '05A': '河誌留下失落的地名',
  '05B': '鳥影映在蘆葦間',
  '06A': '遠客循山路來到渡口',
  '06B': '館裡有人說起那年渡河',
}

/** The paragraphs a finished path must show, worked out from the page 12 table and the fixed answer. */
export function closing(path: string, ending: string): string[] {
  const copy = ENDING_COPY[ending]
  if (!copy) throw new Error(`no copy for ${ending}`)
  if (ending === 'W') return path[5] === 'A' ? [ROAD, copy.text] : [copy.text]
  if (ending === 'M') return [path[1] === 'A' ? CARVED : LOST, copy.text]
  if (ending === 'T') return [copy.text, RAIN]
  return [copy.text]
}

const AXIS = ['WR', 'MW', 'RM', 'WR', 'MW', 'RM']
/** Tally by the page 14 table, kept apart from the product's own rules. */
export function tally(path: string) {
  const score = { W: 0, R: 0, M: 0 }
  for (const [i, choice] of [...path].entries()) score[AXIS[i]?.[choice === 'A' ? 0 : 1] as 'W' | 'R' | 'M'] += 1
  return score
}
