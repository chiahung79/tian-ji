import { describe, expect, test } from 'vitest'
import { decodeBackup, encodeBackup } from '../../src/storage/backup.ts'
import { chronicleText } from '../../src/storage/chronicle-text.ts'
import type { Move } from '../../src/domain/chronicle.ts'

const bytes = (text: string) => new TextEncoder().encode(text)
const AB: Move[] = [{ turn: 1, choice: 'A' }, { turn: 2, choice: 'B' }]
const file = (patch: object = {}) => ({ schema: 1, chapter: 'duchuan-v1', moves: AB, ...patch })
const json = (patch: object = {}) => bytes(JSON.stringify(file(patch)))
const LIMIT = 64 * 1024

describe('[T13] Import accepts only a well-formed backup', () => {
  test('the published minimal example loads with the default inquiry', () => {
    expect(decodeBackup(json())).toEqual({ moves: AB, inquiry: { seen: [], theory: 'unsure' } })
  })

  test('exactly 64 KiB with trailing spaces loads and one more byte does not', () => {
    const text = JSON.stringify(file())
    expect(decodeBackup(bytes(text.padEnd(LIMIT, ' '))).moves).toEqual(AB)
    expect(() => decodeBackup(bytes(text.padEnd(LIMIT + 1, ' ')))).toThrow(expect.objectContaining({ code: 'TOO_LARGE' }))
  })

  const seven = Array.from({ length: 7 }, (_, i) => ({ turn: i + 1, choice: 'A' }))
  test.each<[string, Uint8Array, string]>([
    ['truncated JSON', bytes('{"schema":1,"chapter":"duch'), 'BAD_JSON'],
    ['bytes that are not UTF-8', new Uint8Array([0x7b, 0xff, 0x7d]), 'BAD_JSON'],
    ['an empty file', bytes(''), 'BAD_JSON'],
    ['null', bytes('null'), 'BAD_FORMAT'],
    ['an array', bytes('[]'), 'BAD_FORMAT'],
    ['an unknown schema', json({ schema: 2 }), 'BAD_VERSION'],
    ['a schema given as text', json({ schema: '1' }), 'BAD_VERSION'],
    ['another chapter', json({ chapter: 'duchuan-v2' }), 'BAD_VERSION'],
    ['an extra key', json({ revision: 3 }), 'BAD_FORMAT'],
    ['an own __proto__ key', bytes('{"schema":1,"chapter":"duchuan-v1","moves":[],"__proto__":{}}'), 'BAD_FORMAT'],
    ['missing moves', bytes('{"schema":1,"chapter":"duchuan-v1"}'), 'BAD_FORMAT'],
    ['an extra key inside a move', json({ moves: [{ turn: 1, choice: 'A', score: 9 }] }), 'BAD_FORMAT'],
    ['a move that is not an object', json({ moves: ['A'] }), 'BAD_FORMAT'],
    ['a repeated turn', json({ moves: [AB[0], AB[0]] }), 'BAD_FORMAT'],
    ['a gap in turns', json({ moves: [AB[1]] }), 'BAD_FORMAT'],
    ['a turn given as text', json({ moves: [{ turn: '1', choice: 'A' }] }), 'BAD_FORMAT'],
    ['choice C', json({ moves: [{ turn: 1, choice: 'C' }] }), 'BAD_FORMAT'],
    ['seven moves', json({ moves: seven }), 'BAD_FORMAT'],
    ['an extra key inside inquiry', json({ inquiry: { seen: [], theory: 'unsure', by: 'me' } }), 'BAD_FORMAT'],
    ['an inquiry without theory', json({ inquiry: { seen: [] } }), 'BAD_FORMAT'],
    ['inquiry null', json({ inquiry: null }), 'BAD_FORMAT'],
    ['[T13-B2] the same item read twice', json({ inquiry: { seen: ['ledger', 'ledger'], theory: 'unsure' } }), 'BAD_FORMAT'],
    ['[T13-B2] an item that does not exist', json({ inquiry: { seen: ['letter'], theory: 'unsure' } }), 'BAD_FORMAT'],
    ['[T13-B2] a theory that does not exist', json({ inquiry: { seen: [], theory: 'theft' } }), 'BAD_FORMAT'],
    ['[T13-B2] turns in the wrong order', json({ moves: [AB[1], AB[0]] }), 'BAD_FORMAT'],
    ['[T24] rubbing before it opens', json({ inquiry: { seen: ['rubbing'], theory: 'unsure' } }), 'BAD_FORMAT'],
    ['[T24] a theory on an empty chronicle', json({ moves: [], inquiry: { seen: [], theory: 'sale' } }), 'BAD_FORMAT'],
  ])('rejects %s', (_name, input, code) => {
    expect(() => decodeBackup(input)).toThrow(expect.objectContaining({ code }))
  })
})

describe('[T14] Export', () => {
  test('a backup carries the inquiry but neither revision nor slot', () => {
    const save = { moves: AB, inquiry: { seen: ['log' as const], theory: 'shelter' as const } }
    const text = encodeBackup(save)
    expect(JSON.parse(text)).toEqual({ ...file(), inquiry: { seen: ['log'], theory: 'shelter' } })
    expect(decodeBackup(bytes(text))).toEqual(save)
  })

  test('the text chronicle names eras, people, choices, traces, echoes and an unfinished state', () => {
    const text = chronicleText({
      moves: [...AB, { turn: 3, choice: 'A' }],
      inquiry: { seen: ['ledger'], theory: 'sale' },
    })
    for (const part of [
      '初渡元年', '阿沅', '興埠四十年', '末青', '疏通舊汊', '修築魚道', '拓寬驛道',
      '蘆根浸水，舊橋基仍空著', '末青在舊汊測到白鷺巢位', '末青記下洄游魚群',
      '未完', '渡口倉門', '私售', '尚待查證',
    ]) expect(text).toContain(part)
    // The echo of 03A belongs to decision 05, which has not opened yet.
    expect(text).not.toContain('阿禾找到藥商的車印')
    expect(text).not.toContain('終章')
  })

  test('a finished text chronicle carries the ending and both closing reviews, and is not a backup', () => {
    const moves = [...'ABAABA'].map((choice, i) => ({ turn: i + 1, choice: choice as 'A' | 'B' }))
    const text = chronicleText({ moves, inquiry: { seen: ['ledger', 'log', 'rubbing'], theory: 'shelter' } })
    for (const part of ['終章', '水歸故道', '鳥影映在蘆葦間', '遠客循山路來到渡口', '木料去向可考，調令者未詳']) {
      expect(text).toContain(part)
    }
    expect(text).not.toContain('未完')
    expect(() => decodeBackup(bytes(text))).toThrow(expect.objectContaining({ code: 'BAD_JSON' }))
  })
})
