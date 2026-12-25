import { describe, expect, test } from 'vitest'
import { emptySave, StoreError, type Loaded, type Save, type Slot, type Store } from '../../src/storage/store.ts'
import { createSession } from '../../src/ui/session.ts'

/** In-memory store with the same revision contract as IndexedDB, plus one injectable failure. */
function fakeStore() {
  const slots = new Map<Slot, Loaded>()
  const store = {
    writes: 0,
    failNext: null as 'SAVE_FAILED' | null,
    gate: Promise.resolve(),
    slots,
    async read(slot: Slot): Promise<Loaded> {
      return structuredClone(slots.get(slot) ?? { status: 'ok', revision: 0, save: emptySave() })
    },
    async write(slot: Slot, expected: number, save: Save) {
      await store.gate
      if (store.failNext) {
        store.failNext = null
        throw new StoreError('SAVE_FAILED')
      }
      if ((await store.read(slot)).revision !== expected) throw new StoreError('STALE')
      store.writes += 1
      slots.set(slot, structuredClone({ status: 'ok', revision: expected + 1, save }))
      return expected + 1
    },
  }
  return store satisfies Store
}

const path = (loaded: Loaded | null) =>
  loaded?.status === 'ok' ? loaded.save.moves.map((move) => move.choice).join('') : loaded?.status

describe('session over a store', () => {
  test('[T11] a second submit while the first is in flight adds nothing', async () => {
    const store = fakeStore()
    const session = createSession(store)
    await session.load('s1')
    let release = () => {}
    store.gate = new Promise((resolve) => (release = resolve))
    const first = session.decide('s1', 'A')
    const second = session.decide('s1', 'A')
    // The screen must not move before the write is durable
    expect(path(session.state.slots.s1)).toBe('')
    release()
    await Promise.all([first, second])
    expect(path(session.state.slots.s1)).toBe('A')
    expect(store.writes).toBe(1)
  })

  test('[T12] a failed write keeps the old state and one retry writes once', async () => {
    const store = fakeStore()
    const session = createSession(store)
    await session.load('s1')
    await session.decide('s1', 'A')
    store.failNext = 'SAVE_FAILED'
    await session.decide('s1', 'B')
    expect(session.state.fault?.code).toBe('SAVE_FAILED')
    expect(session.state.busy).toBe(false)
    expect(session.state.slots.s1?.revision).toBe(1)
    expect(path(session.state.slots.s1)).toBe('A')
    await session.state.fault?.recover()
    expect(session.state.fault).toBeNull()
    expect(path(session.state.slots.s1)).toBe('AB')
    expect(session.state.slots.s1?.revision).toBe(2)
    expect(store.writes).toBe(2)
  })

  test('[T10] a stale session keeps its view until it reloads the newer record', async () => {
    const store = fakeStore()
    const [mine, other] = [createSession(store), createSession(store)]
    await Promise.all([mine.load('s1'), other.load('s1')])
    await other.decide('s1', 'A')
    await mine.decide('s1', 'B')
    expect(mine.state.fault?.code).toBe('STALE')
    expect(path(mine.state.slots.s1)).toBe('')
    await mine.state.fault?.recover()
    expect(path(mine.state.slots.s1)).toBe('A')
    expect(mine.state.slots.s1?.revision).toBe(1)
    expect(store.writes).toBe(1)
  })

  test('[T06-A8] only a decision of my own that was really saved is announced', async () => {
    const store = fakeStore()
    const [mine, other] = [createSession(store), createSession(store)]
    await Promise.all([mine.load('s1'), other.load('s1')])
    expect(mine.state.fresh).toBeNull()
    // A failed write is silent; its successful retry is not
    store.failNext = 'SAVE_FAILED'
    await mine.decide('s1', 'A')
    expect(mine.state.fresh).toBeNull()
    await mine.state.fault?.recover()
    expect(mine.state.fresh).toBe('01A')
    // Losing a race and reading the winner's decision is not my doing
    await other.load('s1')
    await other.decide('s1', 'B')
    await mine.decide('s1', 'A')
    expect(mine.state.fault?.code).toBe('STALE')
    await mine.state.fault?.recover()
    expect(path(mine.state.slots.s1)).toBe('AB')
    expect(mine.state.fresh).toBeNull()
  })

  test('[T24] side-case changes raise the revision once and repeats do not', async () => {
    const store = fakeStore()
    const session = createSession(store)
    await session.load('s1')
    await session.decide('s1', 'A')
    await session.readEvidence('s1', 'ledger')
    await session.readEvidence('s1', 'ledger')
    await session.setTheory('s1', 'shelter')
    await session.setTheory('s1', 'shelter')
    expect(session.state.slots.s1?.revision).toBe(3)
    expect(path(session.state.slots.s1)).toBe('A')
  })
})
