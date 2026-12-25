import type { Axis, Choice, Ending, View } from '../domain/chronicle.ts'
import type { Evidence, Theory } from '../domain/inquiry.ts'

export type Option = {
  name: string
  cost: string
  /** What the person did, in words that fit after their name. */
  deed: string
  /** Trace drawn on the river map as soon as the choice is confirmed. */
  mark: string
  /** Shown instead of `mark` until the chapter closes, for work that needs years to show. */
  start?: string
  /** Invitation to look at the trace, right after the first decision. */
  look?: string
  /** Echo two decisions later for 01 to 04, closing review for 05 and 06. */
  later: string
  /** What the next generation says in front of the trace, once the echo is due. */
  witness?: string
}
export type Case = {
  turn: number
  era: string
  person: string
  role: string
  title: string
  /** What the person waits to hear about, in words that fit after 等你看. */
  awaits: string
  speech: string
  note: string
  /** Extra notice where a note borrows a traditional image. */
  caution?: string
  A: Option
  B: Option
}

export const CHAPTER = 'duchuan-v1'
export const TITLE = '天機・渡川'
export const INVITATION = ['一捆木頭，兩條路。', '一條在水裡，一條在岸上。']
export const PREMISE = '你是渡口的一口鐘。三代人會來問你六次。每次落筆，河圖就會留下一道痕跡。'
export const FIRST_HINT = '先挑一邊看看。按下確認，才會改變河岸。'
export const NOTE_NOTICE = '手札為虛構設定，只寫水與土的關係，不預示任何人的際遇。'

export const CHOICE_NAMES: Record<Choice, string> = { A: '甲', B: '乙' }
export const AXIS_NAMES: Record<Axis, string> = { W: '水脈', R: '通路', M: '記憶' }

export const CASES: readonly Case[] = [
  {
    turn: 1,
    era: '初渡元年',
    person: '阿沅',
    role: '船匠',
    title: '餘木',
    awaits: '餘木',
    speech:
      '大水退了，我娘還在刮灶上的泥。餘木只能選一處。撐開舊汊，下回水來有地方走。可你瞧，對岸藥車的燈，從傍晚亮到現在。渡鐘，你說這木頭往哪兒送？',
    note: '石上有兩條水線。低的是人天天見的河，高的是人偶爾才想起的河。',
    A: {
      name: '疏通舊汊',
      cost: '給洪水留條路，橋要再等一年',
      deed: '把木頭運到舊汊',
      look: '看水流去了哪裡',
      mark: '蘆根浸水，舊橋基仍空著',
      later: '末青在舊汊測到白鷺巢位',
      witness: '我想在這裡立一根測樁。走近才知道，有一窩白鷺比我早到。',
    },
    B: {
      name: '架設木橋',
      cost: '藥車今夜能過，舊汊會漸漸淤住',
      deed: '架起了橋',
      look: '看看過橋的燈火',
      mark: '藥車過橋，舊汊長出雜草',
      later: '末青量到橋板上的車轍',
      witness: '尺放進車轍，剛好卡住。這座橋上，最深的兩道線，沒人畫過。',
    },
  },
  {
    turn: 2,
    era: '初渡元年',
    person: '阿沅',
    role: '船匠',
    title: '留名',
    awaits: '名簿',
    speech:
      '這本名簿泡過水，昨兒還認得三行，今早只剩兩行了。明早我得跟船走。趁手還穩，我能刻幾個名字。可河口那群魚，已經撞了一夜的木柵。',
    note: '水把紙上的墨帶走，也把魚送回來。留在石上的字，得有人肯蹲下來讀。',
    A: {
      name: '刻下渡名',
      cost: '名字留在鐘座，洄游的魚仍過不了柵',
      deed: '把渡工的名字刻上鐘座',
      mark: '渡工姓名刻在鐘座',
      later: '末青在刻痕中認出祖名',
      witness: '我在最後一行認出祖父的名字。家裡只說他手厚，沒說是撐篙磨的。',
    },
    B: {
      name: '修築魚道',
      cost: '魚群得以上溯，名簿來不及謄寫',
      deed: '修了魚道',
      mark: '小魚穿過木柵，名簿散佚',
      later: '末青記下洄游魚群',
      witness: '我拿紙去拓字，鐘座上空空的。倒是那道柵口，一尾接一尾。',
    },
  },
  {
    turn: 3,
    era: '興埠四十年',
    person: '末青',
    role: '測繪師',
    title: '堤頂',
    awaits: '堤頂',
    speech:
      '我把墨線往左挪了三回，還是擦過渡亭的柱腳。兩輛馬車要並著過，亭子就得拆。可一到雨天，等船的人往哪兒站？',
    note: '亭子在圖上只佔一個墨點。雨一落，這一個點底下，能站十幾個人。',
    A: {
      name: '拓寬驛道',
      cost: '兩車可交會，渡亭得拆',
      deed: '拓寬了驛道',
      mark: '堤頂能讓兩輛馬車交會',
      later: '阿禾找到藥商的車印',
      witness: '那個藥鋪早搬走了。車印旁邊，還留著他們家的小葫蘆記號。',
    },
    B: {
      name: '保留渡亭',
      cost: '候船有屋簷，車隊只能單行',
      deed: '留下了渡亭',
      mark: '家書留在渡亭屋簷下',
      later: '阿禾讀到一封未寄的信',
      witness: '信封沒有地址，只寫著『交給末班船上，那個會唱歌的人』。',
    },
  },
  {
    turn: 4,
    era: '興埠四十年',
    person: '末青',
    role: '測繪師',
    title: '低地',
    awaits: '低地',
    speech:
      '今年水又高了半尺。我把堤往後畫，賣粥的婆婆得搬兩口灶。要是往外多畫一座貨埠，夜船便能靠岸。圖上少掉的那截灘，正好夠三戶人家攤開漁網。',
    note: '古人以「土克水」比喻堤岸約束水勢。換一張圖，退開的堤也能替水留位置。',
    caution: '此處借用傳統文化意象，不作工程建議。',
    A: {
      name: '退堤還灘',
      cost: '低地能蓄水，沿岸攤戶得另找地方',
      deed: '把堤退了回去',
      mark: '低地重新蓄水，攤位遷走',
      later: '阿禾沿退堤處追查洪痕',
      witness: '我沿著洪痕走，老人指著水中央，說他小時候坐在那裡喝粥。',
    },
    B: {
      name: '增建貨埠',
      cost: '夜裡也能卸貨，漁人曬網的地方年年縮小',
      deed: '蓋起了貨埠',
      mark: '夜船卸貨，沙灘變窄',
      later: '阿禾翻開貨船帳本',
      witness: '帳上第一艘夜船運來兩百斤米。夾頁裡，還壓著一張租地曬網的收條。',
    },
  },
  {
    turn: 5,
    era: '回水百年',
    person: '阿禾',
    role: '即將離鄉的記錄者',
    title: '離鄉之前',
    awaits: '蘆洲',
    speech:
      '船票就在我口袋裡。再過一個月，我就得走了。老人家說，那片蘆洲原有七個名字。我能挨戶問完，或趁水淺，跟人把引水溝先挖通。兩件事，怕是趕不及。',
    note: '紙怕潮，蘆愛潮。同一片濕氣，一邊要防，一邊要養。',
    A: {
      name: '編修河誌',
      cost: '把地名寫進河誌，蘆洲的溝留待後人疏通',
      deed: '編好了河誌',
      mark: '舊地名寫進河誌',
      later: '河誌留下失落的地名',
    },
    B: {
      name: '復育蘆洲',
      cost: '先替水鳥整好棲地，老地名來不及記下',
      deed: '挖通了蘆洲的引水溝',
      start: '引水溝挖通，蘆洲上還沒有鳥',
      mark: '水鳥停棲在新生的蘆洲',
      later: '鳥影映在蘆葦間',
    },
  },
  {
    turn: 6,
    era: '回水百年',
    person: '阿禾',
    role: '即將離鄉的記錄者',
    title: '最後一筆經費',
    awaits: '最後一筆經費',
    speech:
      '山那頭的人來一趟，得繞三天路。開山路、修鐘館，公所的錢只夠辦一件。地名可以寫在紙上，可我阿公怎麼喊那一聲，得有人親耳聽過。渡鐘，這回也得問你。',
    note: '同一個「渡」字，山那頭的人唸得短，河這頭的人拖著長音。紙上看不出來。',
    A: {
      name: '開通山路',
      cost: '山路通了，口述的故事少一個安放的地方',
      deed: '開通了山路',
      mark: '山口與河岸連通',
      later: '遠客循山路來到渡口',
    },
    B: {
      name: '設立鐘館',
      cost: '舊鐘和鄉音留在渡口，山那頭仍得繞三天路',
      deed: '設立了鐘館',
      mark: '舊鐘留在原址，收錄口述史',
      later: '館裡有人說起那年渡河',
    },
  },
]

export const ENDINGS: Record<Ending, { title: string; text: string; bell: string }> = {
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

export const OLD_CASE = {
  charge: ['鎮志說阿沅領了十二根木頭，只交回八根。', '可是，倉門那張紙上有兩個月牙。'],
  freedom: '可以改判。你寫下的看法，只留在年表裡。',
  traced: '木料去向可考，調令者未詳',
  open: '尚待查證',
}

export type Exhibit = {
  name: string
  glyph: string
  /** A reason to look, shown while the item is unread. */
  hint: string
  look: string
  text: string
  /** The same item laid out beside the others: its time, its key line and what it cannot prove. */
  when: string
  key: string
  limit: string
}
export const EVIDENCE: Record<Evidence, Exhibit> = {
  ledger: {
    name: '渡口倉門',
    glyph: '倉',
    hint: '倉門的紙角壓在門縫裡。',
    look: '翻開領料單',
    text: '初渡元年。編號一至十二，阿沅領訖。末四根各烙雙月。',
    when: '初渡元年',
    key: '領訖十二根，末四根有雙月烙印。',
    limit: '數目不能證明動機。',
  },
  log: {
    name: '水位石背',
    glyph: '石',
    hint: '水退了，石頭背面還有一行。',
    look: '看巡河簿',
    text: '大水前夜，急拆木四，橫護北岸渡棚。雙月印朝外，事急未補單。',
    when: '大水前夜',
    key: '調四根木頭護棚，急用未補單。',
    limit: '仍不確定是哪四根。',
  },
  rubbing: {
    name: '北岸舊棚',
    glyph: '棚',
    hint: '舊棚底下那道刻痕，像是數字。',
    look: '比對拓片',
    text: '舊棚底橫木四根。雙月印下，仍辨得九、十、十一、十二。',
    when: '回水百年拓得',
    key: '雙月印與九至十二號都吻合。',
    limit: '只能確認木料去向。',
  },
}

export const THEORY_NAMES: Record<Theory, string> = { sale: '私售', shelter: '護棚', unsure: '暫不定論' }

/** The two things a player can look at before the first decision. Looking is never recorded. */
export const SIGHTS = {
  stone: { name: '水位石', look: '看水位石正面', text: '石面刻著兩條線。', words: '下頭那條是平水。上頭那條，跟阿沅家的灶口一樣高。' },
  post: { name: '木樁', look: '摸摸木樁上的舊繩', text: '木樁上繫著一截舊繩。', words: '舊汊的樁孔還在，橋基也還在。這捆木料只能送去一邊。' },
}
export type Sight = keyof typeof SIGHTS

/** Asked at the end, about the road not taken in 01. It gives away nothing that waits there. */
export const QUESTIONS: Record<Choice, string> = {
  A: '要是那晚搭了橋，四十年後，末青的尺會量到什麼？',
  B: '要是把木頭留給舊汊，末青還能在原地立一根測樁嗎？',
}

export const RULE = [
  '每案替一個方向添一筆。三方各兩筆時，由三家輪流保管鐘槌。',
  '只有一方最高，便以它收尾。若兩方並列最高，就從最後一案往前翻，先翻到哪一方，便由它定案。',
]

/** Resolves a landmark ID such as "01A" to its source case and chosen option. */
export function landmark(id: string) {
  const source = CASES[Number(id.slice(0, 2)) - 1]
  const choice = id.slice(2)
  if (!source || (choice !== 'A' && choice !== 'B')) throw new Error(`Unknown landmark: ${id}`)
  return { id, source, choice: choice as Choice, option: source[choice] }
}

/** Everything a chronicle may already tell about one of its decisions. Later generations stay silent until due. */
export function disclose(id: string, view: Pick<View, 'echoes' | 'ending'>) {
  const item = landmark(id)
  const { source, choice, option } = item
  const reader = view.echoes.includes(id) ? CASES[source.turn + 1] : undefined
  return {
    ...item,
    other: { choice: choice === 'A' ? 'B' : 'A', option: choice === 'A' ? source.B : source.A } as const,
    trace: option.start ?? option.mark,
    /** The full trace of slow work, once the chapter has closed. */
    grown: option.start && view.ending ? option.mark : null,
    witness: reader ? { era: reader.era, person: reader.person, later: option.later, words: option.witness ?? '' } : null,
  }
}
