import { describe, expect, test } from 'vitest'
import { emptySave, StoreError, type Loaded, type Save, type Slot, type Store } from '../../src/storage/store.ts'
import { exportRaw } from '../../src/storage/backup.ts'
import { createSession } from '../../src/ui/session.ts'

/** Two slots shared by several sessions, with the revision contract of IndexedDB. */
function sharedStore() {
  const slots = new Map<Slot, Loaded>()
  const store = {
    slots,
    unreadable: new Set<Slot>(),
    failNext: false,
    async read(slot: Slot): Promise<Loaded> {
      if (store.unreadable.has(slot)) throw new Error('unreadable')
      return structuredClone(slots.get(slot) ?? { status: 'ok', revision: 0, save: emptySave() })
    },
    async write(slot: Slot, expected: number, save: Save) {
      if (store.failNext) {
        store.failNext = false
        throw new StoreError('SAVE_FAILED')
      }
      if ((slots.get(slot)?.revision ?? 0) !== expected) throw new StoreError('STALE')
      slots.set(slot, structuredClone({ status: 'ok', revision: expected + 1, save }))
      return expected + 1
    },
  }
  return store satisfies Store
}
const path = (loaded: Loaded | null | undefined) =>
  loaded?.status === 'ok' ? loaded.save.moves.map((move) => move.choice).join('') : loaded?.status

describe('[T10-B1] a confirmation covers only what was shown', () => {
  test('a replacement is refused when this page has meanwhile read a newer record', async () => {
    const store = sharedStore()
    const [mine, other] = [createSession(store), createSession(store)]
    await mine.loadAll()
    await mine.decide('s1', 'A')
    const shown = mine.state.slots.s1
    // The other tab moves on, and this page happens to read it before I answer the question
    await other.loadAll()
    await other.decide('s1', 'B')
    await mine.load('s1')
    expect(await mine.replace('s1', emptySave(), shown)).toBe(false)
    expect(mine.state.fault?.code).toBe('STALE')
    expect(path(store.slots.get('s1'))).toBe('AB')
  })

  test('a retry is bound to the record it was meant for', async () => {
    const store = sharedStore()
    const [mine, other] = [createSession(store), createSession(store)]
    await mine.loadAll()
    await mine.decide('s1', 'A')
    store.failNext = true
    await mine.decide('s1', 'B')
    const retry = mine.state.fault?.recover
    await other.loadAll()
    await other.decide('s1', 'A')
    await mine.load('s1')
    await retry?.()
    expect(mine.state.fault?.code).toBe('STALE')
    expect(path(store.slots.get('s1'))).toBe('AA')
  })
})

describe('[T12-B9] one unreadable slot', () => {
  test('is reported on its own and does not block the other', async () => {
    const store = sharedStore()
    store.unreadable.add('s1')
    const session = createSession(store)
    await session.loadAll()
    expect(session.state.slots.s1).toBeNull()
    expect(session.state.phase.s1).toBe('unread')
    expect(session.state.fault).toMatchObject({ slot: 's1', code: 'LOAD_FAILED' })
    await session.decide('s2', 'A')
    expect(path(store.slots.get('s2'))).toBe('A')
    store.unreadable.clear()
    await session.load('s1')
    expect(path(session.state.slots.s1)).toBe('')
    expect(session.state.phase.s1).toBeNull()
  })
})

describe('[T12-B10] a damaged record leaves as it is or not at all', () => {
  test.each<[string, unknown]>([
    ['a gap in the turns', { schema: 1, revision: 4, moves: [{ turn: 2, choice: 'A' }] }],
    ['text, numbers, null and nesting', { a: ['渡', 1.5, null, true, { b: '\ud800' }] }],
    ['a bare value', 'not a record'],
  ])('%s survives the trip', (_name, raw) => {
    expect(JSON.parse(exportRaw(raw) ?? '')).toEqual(raw)
  })

  const loop: Record<string, unknown> = {}
  loop.self = loop
  test.each<[string, unknown]>([
    ['a big integer', { moves: 12n }],
    ['a map', { moves: new Map([[1, 'A']]) }],
    ['a date', { at: new Date(0) }],
    ['bytes', { raw: new Uint8Array([1, 2]) }],
    ['undefined inside', { moves: undefined }],
    ['not a number', { revision: NaN }],
    ['negative zero', { revision: -0 }],
    ['a hole in a list', { moves: [, 1] }],
    ['a loop', loop],
  ])('%s is refused instead of being changed silently', (_name, raw) => {
    expect(exportRaw(raw)).toBeNull()
  })
})
