import { afterEach, describe, expect, test, vi } from 'vitest'
import { choose, compare, reasonOf, replay, type Choice, type Move } from '../../src/domain/chronicle.ts'
import { oracle } from '../oracle.ts'

// Hand-copied from page 5 of the spec so the expectations stay independent of src/.
const AXIS: Record<string, 'W' | 'R' | 'M'> = {
  '01A': 'W', '01B': 'R', '02A': 'M', '02B': 'W', '03A': 'R', '03B': 'M',
  '04A': 'W', '04B': 'R', '05A': 'M', '05B': 'W', '06A': 'R', '06B': 'M',
}

const moves = (path: string): Move[] => [...path].map((choice, i) => ({ turn: i + 1, choice: choice as Choice }))
const marks = (path: string) => [...path].map((choice, i) => `0${i + 1}${choice}`)

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllEnvs()
})

describe('[T01] Resolve the sixth decision', () => {
  test.each([
    ['AAAAAA', 2, 2, 2, 'T'],
    ['BBBBBB', 2, 2, 2, 'T'],
    ['BAABAB', 0, 3, 3, 'M'],
    ['BABBAA', 0, 3, 3, 'R'],
    ['AAAABB', 3, 1, 2, 'W'],
  ])('%s scores %i/%i/%i and ends in %s', (path, W, R, M, ending) => {
    // Given a new chronicle
    let history: Move[] = []
    // When I confirm the six choices in order
    for (const move of moves(path)) history = choose(history, move)
    // Then the score and the ending match the fixed answer
    const view = replay(history)
    expect(view.score).toEqual({ W, R, M })
    expect(view.ending).toBe(ending)
  })
})

describe('[T02] Replay the whole oracle', () => {
  test('all 64 paths reach the published ending', () => {
    // Given the fixed CSV, When each row is replayed, Then no row disagrees
    const wrong = oracle
      .map(({ path, ending }) => ({ path, expected: ending, actual: replay(moves(path)).ending }))
      .filter((row) => row.expected !== row.actual)
    expect(wrong).toEqual([])
  })

  test('all 127 distinct prefixes keep the invariants', () => {
    // Given every prefix of every path, including the empty chronicle
    const prefixes = new Set(oracle.flatMap(({ path }) => [0, 1, 2, 3, 4, 5, 6].map((k) => path.slice(0, k))))
    expect(prefixes.size).toBe(127)
    for (const path of prefixes) {
      // When the prefix is replayed
      const view = replay(moves(path))
      const k = path.length
      const score = { W: 0, R: 0, M: 0 }
      for (const mark of marks(path)) score[AXIS[mark] ?? 'W'] += 1
      // Then count, score, marks, next, echoes and ending follow the rulebook
      const echoCount = [0, 0, 1, 2, 3, 4, 4][k]
      expect(view, path).toMatchObject({
        count: k,
        next: k === 6 ? null : k + 1,
        score,
        marks: marks(path),
        echoes: marks(path).slice(0, echoCount),
      })
      expect(view.score.W + view.score.R + view.score.M, path).toBe(k)
      expect(view.ending === null, path).toBe(k < 6)
      expect(replay(moves(path)), path).toEqual(view)
    }
  })
})

describe('[T03] Reject an illegal move as a whole', () => {
  const illegal: [string, Move, string][] = [
    ['turn 01 again', { turn: 1, choice: 'B' }, 'BAD_TURN'],
    ['a jump to turn 03', { turn: 3, choice: 'A' }, 'BAD_TURN'],
    ['choice C on turn 02', { turn: 2, choice: 'C' as Choice }, 'BAD_CHOICE'],
    ['an inherited object key as choice', { turn: 2, choice: 'constructor' as Choice }, 'BAD_CHOICE'],
  ]
  test.each(illegal)('%s', (_name, move, code) => {
    // Given the first decision is A
    const history = Object.freeze([Object.freeze({ turn: 1, choice: 'A' } as const)])
    const before = replay(history)
    // When the illegal move is sent, Then it fails with a typed error
    expect(() => choose(history, move)).toThrow(expect.objectContaining({ code }))
    // And the original history and score are untouched
    expect(history).toEqual([{ turn: 1, choice: 'A' }])
    expect(replay(history)).toEqual(before)
  })

  test('replay refuses a history with one bad entry instead of keeping the valid part', () => {
    expect(() => replay([{ turn: 1, choice: 'A' }, { turn: 3, choice: 'A' }])).toThrow(
      expect.objectContaining({ code: 'BAD_TURN' }),
    )
  })
})

describe('[T04] Close the chronicle after six decisions', () => {
  test('a seventh move is FINISHED and the record keeps six entries', () => {
    const history = moves('ABAABA')
    expect(() => choose(history, { turn: 7, choice: 'A' })).toThrow(expect.objectContaining({ code: 'FINISHED' }))
    expect(replay(history).marks).toHaveLength(6)
  })

  test('time zone, date and repeated replays do not change the result', () => {
    const first = replay(moves('BABBAA'))
    vi.useFakeTimers()
    for (const [zone, date] of [['Asia/Taipei', '2026-12-25'], ['Pacific/Honolulu', '1999-01-01'], ['UTC', '2100-02-28']]) {
      vi.stubEnv('TZ', zone)
      vi.setSystemTime(new Date(date ?? 0))
      expect(replay(moves('BABBAA'))).toEqual(first)
    }
  })
})

describe('[T05] Enter A then B on an empty chronicle', () => {
  test('scores 2/0/0, waits for 03 and shows only the 01A echo', () => {
    // Given an empty chronicle
    const empty: Move[] = []
    // When A and B are confirmed
    const history = choose(choose(empty, { turn: 1, choice: 'A' }), { turn: 2, choice: 'B' })
    // Then
    expect(replay(history)).toMatchObject({ score: { W: 2, R: 0, M: 0 }, next: 3, echoes: ['01A'] })
    expect(empty).toEqual([])
  })

  test('two calls share no mutable object', () => {
    const input = moves('A')
    const first = choose(input, { turn: 2, choice: 'B' })
    const second = choose(input, { turn: 2, choice: 'B' })
    Object.assign(first[0] ?? {}, { choice: 'B' })
    first.pop()
    expect(second).toEqual(moves('AB'))
    expect(input).toEqual(moves('A'))

    const view = replay(input)
    view.score.W = 99
    view.marks.push('tampered')
    expect(replay(input)).toMatchObject({ score: { W: 1 }, marks: ['01A'] })
  })
})

describe('[T01] Explain why an ending was reached', () => {
  test.each([
    ['AAAAAA', 'EVEN'],
    ['AAAABB', 'LEAD'],
    ['BAABAB', 'LAST'],
    ['BABBAA', 'LAST'],
    ['ABAABA', 'LEAD'],
  ])('%s is decided by %s', (path, reason) => {
    expect(reasonOf(replay(moves(path)).score)).toBe(reason)
  })
})

describe('[T15] Compare two chronicles', () => {
  test.each([
    ['AAAAAA', 'BBBBBB', { kind: 'differ', turn: 1 }],
    ['AABA', 'AABBAA', { kind: 'differ', turn: 4 }],
    ['ABAABA', 'ABAABA', { kind: 'same' }],
    ['', '', { kind: 'same' }],
    ['AB', 'ABAABA', { kind: 'prefix', turn: 3 }],
    ['ABAABA', 'AB', { kind: 'prefix', turn: 3 }],
  ])('%s against %s', (a, b, expected) => {
    expect(compare(moves(a), moves(b))).toEqual(expected)
  })
})
