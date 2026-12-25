import type { Axis, Choice, Ending } from '../domain/chronicle.ts'
import type { Evidence, Theory } from '../domain/inquiry.ts'

export type Option = {
  name: string
  cost: string
  /** Trace drawn on the river map as soon as the choice is confirmed. */
  mark: string
  /** Echo two decisions later for 01 to 04, closing review for 05 and 06. */
  later: string
}
export type Case = {
  turn: number
  era: string
  person: string
  role: string
  title: string
  speech: string
  note: string
  A: Option
  B: Option
}

export const CHAPTER = 'duchuan-v1'
export const TITLE = '天機・渡川'
export const PREMISE = '你寄宿在渡口的鐘裡。三代人會來問你同一條河的事，每次只能選一邊。'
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
    speech:
      '大水剛退，餘木只能選一處。疏通舊汊，水有去路，橋就得再等；架起木橋，藥車今晚能過，舊汊只好任它淤著。渡鐘，你聽這條河比我久，你說呢？',
    note: '水走舊路，岸土便鬆；木橫其上，行路便定。鬆與定，河都收下，只是各收在不同的地方。',
    A: {
      name: '疏通舊汊',
      cost: '餘木拿去撐開汊口，橋得再等一年',
      mark: '蘆根浸水，舊橋基仍空著',
      later: '末青在舊汊測到白鷺巢位',
    },
    B: {
      name: '架設木橋',
      cost: '藥車今晚能過，舊汊任它淤塞',
      mark: '藥車過橋，舊汊長出雜草',
      later: '末青量到橋板上的車轍',
    },
  },
  {
    turn: 2,
    era: '初渡元年',
    person: '阿沅',
    role: '船匠',
    title: '留名',
    speech:
      '鐘座還空著一面。刻上渡工的名字，往後有人記得是誰把人送過河，木柵就沒工夫改了；修一條魚道，魚群回得來，這本名簿我怕是顧不上。',
    note: '石上刻字，水磨得慢；柵間留縫，魚過得快。河底的沙記得慢的，也放走快的。',
    A: {
      name: '刻下渡名',
      cost: '名字留得住，魚群仍被木柵擋在下游',
      mark: '渡工姓名刻在鐘座',
      later: '末青在刻痕中認出祖名',
    },
    B: {
      name: '修築魚道',
      cost: '魚群回得來，名簿無人謄寫',
      mark: '小魚穿過木柵，名簿散佚',
      later: '末青記下洄游魚群',
    },
  },
  {
    turn: 3,
    era: '興埠四十年',
    person: '末青',
    role: '測繪師',
    title: '堤頂',
    speech:
      '驛站催我畫線。堤頂拓寬，兩輛馬車能交會，渡亭就得拆；留下渡亭，等船的人有屋簷避雨，商隊只好一輛一輛排著過。我的墨線該往哪邊偏？',
    note: '堤高則風直，亭低則雨斜。土堆得愈平，車走得愈快；簷伸得愈長，人留得愈久。',
    A: {
      name: '拓寬驛道',
      cost: '馬車能交會，渡亭得拆',
      mark: '堤頂能讓兩輛馬車交會',
      later: '阿禾找到藥商的車印',
    },
    B: {
      name: '保留渡亭',
      cost: '等船的人有屋簷，商隊只能單行',
      mark: '家書留在渡亭屋簷下',
      later: '阿禾讀到一封未寄的信',
    },
  },
  {
    turn: 4,
    era: '興埠四十年',
    person: '末青',
    role: '測繪師',
    title: '低地',
    speech:
      '今年水位又高了半尺。把堤退後，低地還給河，擺攤的人家要搬；增建貨埠，夜裡也能卸船，沙灘會一年比一年窄。兩張圖我都畫好了，只能送出一張。',
    note: '退一尺土，水便坐下來；進一尺木，水便繞過去。水不爭地，只換個地方停。',
    A: {
      name: '退堤還灘',
      cost: '低地還給河水，擺攤的人家要搬',
      mark: '低地重新蓄水，攤位遷走',
      later: '阿禾沿退堤處追查洪痕',
    },
    B: {
      name: '增建貨埠',
      cost: '夜裡也能卸貨，沙灘年年縮小',
      mark: '夜船卸貨，沙灘變窄',
      later: '阿禾翻開貨船帳本',
    },
  },
  {
    turn: 5,
    era: '回水百年',
    person: '阿禾',
    role: '即將離鄉的記錄者',
    title: '離鄉之前',
    speech:
      '我下個月就走，只來得及做完一件事。編修河誌，失落的地名還有處可查，蘆洲就沒人顧；去復育蘆洲，水鳥或許會回來，老人家口裡的地名可等不了我。',
    note: '紙怕潮，蘆愛潮。同一片濕氣，一邊要防，一邊要養。',
    A: {
      name: '編修河誌',
      cost: '地名有處可查，蘆洲沒人照顧',
      mark: '舊地名寫進河誌',
      later: '河誌留下失落的地名',
    },
    B: {
      name: '復育蘆洲',
      cost: '水鳥有處可停，老地名沒人記下',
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
    speech:
      '公所只剩一筆錢。開通山路，遠方的人進得來，老人家的故事沒地方收；設立鐘館，舊鐘留在原址，山那頭的人還是得繞三天路。渡鐘，這回問的也是你的去處。',
    note: '山開一線，風就進來；屋留一角，聲就不散。路與屋，都是替人留的空處。',
    A: {
      name: '開通山路',
      cost: '遠客進得來，口述的故事沒地方收',
      mark: '山口與河岸連通',
      later: '遠客循山路來到渡口',
    },
    B: {
      name: '設立鐘館',
      cost: '故事有處可收，山那頭仍得繞三天路',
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
  charge: '興埠鎮志寫著：阿沅領走十二根橋木，只交回八根。少掉的四根去了哪裡？',
  traced: '木料去向可考，調令者未詳',
  open: '尚待查證',
}

export const EVIDENCE: Record<Evidence, { name: string; glyph: string; text: string }> = {
  ledger: { name: '渡口倉門', glyph: '倉', text: '初渡元年。編號一至十二，阿沅領訖。末四根各烙雙月。' },
  log: { name: '水位石背', glyph: '石', text: '大水前夜，急拆木四，橫護北岸渡棚。雙月印朝外，事急未補單。' },
  rubbing: { name: '北岸舊棚', glyph: '棚', text: '舊棚底橫木四根。雙月印下，仍辨得九、十、十一、十二。' },
}

export const THEORY_NAMES: Record<Theory, string> = { sale: '私售', shelter: '護棚', unsure: '暫不定論' }

/** Resolves a landmark ID such as "01A" to its source case and chosen option. */
export function landmark(id: string) {
  const source = CASES[Number(id.slice(0, 2)) - 1]
  const choice = id.slice(2)
  if (!source || (choice !== 'A' && choice !== 'B')) throw new Error(`Unknown landmark: ${id}`)
  return { id, source, choice: choice as Choice, option: source[choice] }
}
