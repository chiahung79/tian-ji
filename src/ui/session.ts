import { reactive, toRaw } from 'vue'
import { choose, replay, type Choice } from '../domain/chronicle.ts'
import { read, suppose, type Evidence, type Inquiry, type Theory } from '../domain/inquiry.ts'
import { SLOTS, StoreError, type Loaded, type Save, type Slot, type Store } from '../storage/store.ts'

export type Fault = {
  slot: Slot
  code: StoreError['code'] | 'LOAD_FAILED'
  /** Re-reads after STALE or LOAD_FAILED, repeats the same write after SAVE_FAILED. */
  recover: () => Promise<void>
}

export function createSession(store: Store) {
  const state = reactive({
    slots: { s1: null, s2: null } as Record<Slot, Loaded | null>,
    busy: false,
    fault: null as Fault | null,
  })

  async function load(slot: Slot) {
    try {
      state.slots[slot] = await store.read(slot)
      if (state.fault?.slot === slot) state.fault = null
    } catch {
      state.slots[slot] = null
      state.fault = { slot, code: 'LOAD_FAILED', recover: loadAll }
    }
  }
  const loadAll = async () => void (await Promise.all(SLOTS.map(load)))

  /**
   * Writes first and shows the result only once it is durable. Returns whether it was saved.
   * The busy lock, not disabled buttons, stops double submits: disabling a focused button drops keyboard focus.
   */
  async function replace(slot: Slot, save: Save): Promise<boolean> {
    const held = toRaw(state.slots[slot])
    if (!held || state.busy) return false
    state.busy = true
    try {
      const revision = await store.write(slot, held.revision, save)
      state.slots[slot] = { status: 'ok', revision, save }
      state.fault = null
      return true
    } catch (error) {
      const code = error instanceof StoreError ? error.code : 'SAVE_FAILED'
      const recover = async () => {
        if (code === 'STALE') await load(slot)
        else await replace(slot, save)
      }
      state.fault = { slot, code, recover }
      return false
    } finally {
      state.busy = false
    }
  }

  async function decide(slot: Slot, choice: Choice) {
    const held = toRaw(state.slots[slot])
    if (held?.status !== 'ok') return
    const { next } = replay(held.save.moves)
    if (next) await replace(slot, { ...held.save, moves: choose(held.save.moves, { turn: next, choice }) })
  }

  async function amend(slot: Slot, change: (inquiry: Inquiry, count: number) => Inquiry) {
    const held = toRaw(state.slots[slot])
    if (held?.status !== 'ok') return
    const inquiry = change(held.save.inquiry, held.save.moves.length)
    // Unchanged means already on record: nothing to write, no new revision.
    if (inquiry !== held.save.inquiry) await replace(slot, { ...held.save, inquiry })
  }

  return {
    state,
    load,
    loadAll,
    replace,
    decide,
    readEvidence: (slot: Slot, id: Evidence) => amend(slot, (inquiry, count) => read(inquiry, count, id)),
    setTheory: (slot: Slot, theory: Theory) => amend(slot, (inquiry, count) => suppose(inquiry, count, theory)),
  }
}
