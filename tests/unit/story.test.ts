import { describe, expect, test } from 'vitest'
import { CASES, disclose } from '../../src/content/chapter.ts'
import { epilogue } from '../../src/content/epilogue.ts'
import { replay, votes, type Move } from '../../src/domain/chronicle.ts'
import { NO_INQUIRY, type Evidence, type Inquiry, type Theory } from '../../src/domain/inquiry.ts'
import { chronicleText } from '../../src/storage/chronicle-text.ts'
import { describeSave } from '../../src/ui/slots.ts'
import { CARVED, CASE_COPY, closing, ENDING_COPY, LOST, LOST_NEEDS, RAIN, REVIEWS, ROAD, tally, WITNESSES } from '../copy-v1.1.ts'
import { oracle } from '../oracle.ts'

const moves = (path: string): Move[] => [...path].map((choice, i) => ({ turn: i + 1, choice: choice as 'A' | 'B' }))
const text = (path: string, inquiry: Inquiry = { ...NO_INQUIRY, seen: [] }) =>
  chronicleText({ moves: moves(path), inquiry })
const PREFIXES = [...new Set(oracle.flatMap(({ path }) => [0, 1, 2, 3, 4, 5, 6].map((n) => path.slice(0, n))))]

describe('[A] the v1.1 script', () => {
  test('six speeches, twelve costs and six notes match the guide word for word', () => {
    expect(CASE_COPY).toHaveLength(6)
    for (const [i, [speech, a, b, note]] of CASE_COPY.entries()) {
      const item = CASES[i]
      expect(item?.speech, `speech ${i + 1}`).toBe(speech)
      expect(`${item?.A.cost}。`, `cost 0${i + 1}A`).toBe(a)
      expect(`${item?.B.cost}。`, `cost 0${i + 1}B`).toBe(b)
      expect(item?.note, `note ${i + 1}`).toBe(note)
    }
  })
})

describe('[T08-A4] Nobody hears about a later generation early', () => {
  test('a witness speaks only once its echo is due', () => {
    expect(PREFIXES).toHaveLength(127)
    for (const path of PREFIXES) {
      const view = replay(moves(path))
      const due = path.length < 2 ? 0 : Math.min(path.length - 1, 4)
      for (const [i, id] of view.marks.entries()) {
        const { witness } = disclose(id, view)
        expect(witness && `${witness.person}「${witness.words}」`, `${path || 'empty'} ${id}`).toBe(
          i < due ? WITNESSES[id] : null,
        )
      }
    }
  })

  test('the text export never holds a witness, echo or trace that is not due', () => {
    for (const path of PREFIXES) {
      const view = replay(moves(path))
      const output = text(path)
      for (const item of CASES) {
        for (const choice of ['A', 'B'] as const) {
          const id = `0${item.turn}${choice}`
          const heard = view.echoes.includes(id)
          const closed = path.length === 6 && item.turn > 4 && view.marks.includes(id)
          expect(output.includes(item[choice].later), `${path || 'empty'} later ${id}`).toBe(heard || closed)
          if (item.turn < 5) expect(output.includes(WITNESSES[id] ?? ''), `${path} witness ${id}`).toBe(heard)
        }
      }
    }
  })

  test('05B starts as dug ground and gets its birds only when the chapter closes', () => {
    const birds = '水鳥停棲在新生的蘆洲'
    expect(text('AAAAB')).not.toContain(birds)
    expect(text('AAAAB')).toMatch(/痕跡：.*引水溝/)
    expect(text('AAAABA')).toContain(`後來：${birds}`)
  })
})

describe('[T09-A5] Each ending is assembled from what actually happened', () => {
  test('all 64 paths show the right paragraphs, bell, tally and reviews in screen and export', () => {
    for (const { path, ending } of oracle) {
      const view = replay(moves(path))
      const expected = closing(path, ending)
      expect(epilogue(view), path).toEqual(expected)
      const { title, bell } = ENDING_COPY[ending] ?? {}
      const { W, R, M } = tally(path)
      const reviews = [`05${path[4]}`, `06${path[5]}`].map((id) => `回顧：${REVIEWS[id]}`)
      const block = [`終章　${title}`, ...expected, bell, ...reviews, `水脈 ${W}　通路 ${R}　記憶 ${M}`]
      expect(text(path), path).toContain(block.join('\n'))
    }
  })

  test('4 lost registers and 15 carved names among the M endings, none anywhere else', () => {
    const using = (line: string) => oracle.filter(({ path }) => text(path).includes(line)).map(({ path }) => path)
    expect(using(LOST)).toEqual(['ABBAAB', 'ABBBAB', 'BBBAAB', 'BBBBAB'])
    expect(using(CARVED)).toHaveLength(15)
    expect(using(RAIN)).toHaveLength(10)
    const roads = oracle.filter(({ path, ending }) => ending === 'W' && path[5] === 'A').map(({ path }) => path)
    expect(using(ROAD)).toEqual(roads)
    const named = [...using(LOST), ...using(CARVED)]
    expect(oracle.filter(({ path }) => named.includes(path)).every(({ ending }) => ending === 'M')).toBe(true)
  })

  test('every fact behind the lost-register line holds on every M path without carved names', () => {
    // If the rules change, this names the path and the fact that went missing.
    for (const { path } of oracle.filter((row) => row.ending === 'M' && row.path[1] === 'B')) {
      const { marks } = replay(moves(path))
      expect(LOST_NEEDS.filter((id) => !marks.includes(id)), `${path} lacks`).toEqual([])
    }
  })

  test.each(['03B', '05A', '06B'])('the lost-register line is withheld when %s never happened', (gone) => {
    const view = replay(moves('ABBAAB'))
    const swapped = view.marks.map((id) => (id === gone ? id.slice(0, 2) + (id[2] === 'A' ? 'B' : 'A') : id))
    expect(epilogue({ ...view, marks: swapped })).toEqual([ENDING_COPY.M?.text])
  })

  test('an unfinished chronicle has no closing paragraphs', () => {
    expect(epilogue(replay(moves('ABBAA')))).toEqual([])
  })

  test('the ledger of six entries can be read in turn order', () => {
    expect(votes(moves('ABBAAB'))).toEqual(['W', 'W', 'M', 'W', 'M', 'M'])
    expect(votes(moves('BABBAA'))).toEqual(['R', 'M', 'M', 'R', 'M', 'R'])
  })
})

describe('[T24-A7] Only a complete case changes the record', () => {
  const ITEMS: Evidence[] = ['ledger', 'log', 'rubbing']
  const subsets = [0, 1, 2, 3, 4, 5, 6, 7].map((bits) => ITEMS.filter((_, i) => bits & (1 << i)))

  test('24 combinations: the new note needs all three items and the shelter theory', () => {
    for (const seen of subsets) {
      for (const theory of ['sale', 'shelter', 'unsure'] as Theory[]) {
        const output = text('AAAAAA', { seen, theory })
        const complete = seen.length === 3 && theory === 'shelter'
        expect(output.includes('木料去向可考，調令者未詳'), `${seen} ${theory}`).toBe(complete)
        expect(output.includes('尚待查證'), `${seen} ${theory}`).toBe(!complete)
        // The main story is the same text whatever the player made of the side case
        expect(output.split('舊案')[0]).toBe(text('AAAAAA').split('舊案')[0])
      }
    }
  })
})

describe('[A] a chronicle can be recognised by what happened last', () => {
  const summary = (path: string, inquiry: Inquiry = NO_INQUIRY) => describeSave({ moves: moves(path), inquiry })

  test('AB reads as a fishway already built and an embankment still to decide', () => {
    expect(summary('AB')).toContain('已落 2 案')
    expect(summary('AB')).toContain('上回，阿沅修了魚道。興埠四十年，末青正等你看堤頂。')
  })

  test('an empty chronicle claims no last decision, and a finished one names its ending and last act', () => {
    expect(summary('')).toBe('空卷')
    expect(summary('ABAABA')).toContain('水歸故道')
    expect(summary('ABAABA')).toContain('阿禾開通了山路')
    expect(summary('ABAABA')).not.toContain('正等你')
  })

  test('every option has its own wording and the side case never enters it', () => {
    const lines = ['A', 'B'].flatMap((choice) => [1, 2, 3, 4, 5, 6].map((n) => summary('A'.repeat(n - 1) + choice)))
    expect(new Set(lines).size).toBe(12)
    expect(summary('AB', { seen: ['ledger'], theory: 'sale' })).toBe(summary('AB'))
  })
})
