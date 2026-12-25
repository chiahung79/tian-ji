import { reactive, toRaw } from 'vue'
import { choose, replay, type Choice } from '../domain/chronicle.ts'
import { read, suppose, type Evidence, type Inquiry, type Theory } from '../domain/inquiry.ts'
import { SLOTS, StoreError, type Loaded, type Save, type Slot, type Store } from '../storage/store.ts'

export type Fault = {
  slot: Slot
  code: StoreError['code'] | 'LOAD_FAILED'
  /** The record the failed write would have replaced; it is still the one in storage after SAVE_FAILED. */
  held: Loaded | null
  /** Re-reads after STALE or LOAD_FAILED, repeats the same write after SAVE_FAILED. */
  recover: () => Promise<void>
}

/** What is happening to a slot, or what last happened to it, in words the player can be shown. */
export type Phase = 'reading' | 'unread' | 'writing' | 'saved' | null

export function createSession(store: Store) {
  const state = reactive({
    slots: { s1: null, s2: null } as Record<Slot, Loaded | null>,
    phase: { s1: 'reading', s2: 'reading' } as Record<Slot, Phase>,
    busy: false,
    fault: null as Fault | null,
    /** Landmark of the decision this page has just saved. Never set by loading, importing or a failure. */
    fresh: null as string | null,
  })

  async function load(slot: Slot) {
    state.fresh = null
    state.phase[slot] = 'reading'
    try {
      state.slots[slot] = await store.read(slot)
      if (state.phase[slot] === 'reading') state.phase[slot] = null
      if (state.fault?.slot === slot) state.fault = null
    } catch {
      state.slots[slot] = null
      state.phase[slot] = 'unread'
      state.fault = { slot, code: 'LOAD_FAILED', held: null, recover: loadAll }
    }
  }
  const loadAll = async () => void (await Promise.all(SLOTS.map(load)))

  /**
   * Writes first and shows the result only once it is durable. Returns whether it was saved.
   * `held` is the record the player was looking at when they agreed: anything newer makes the write STALE.
   * The busy lock, not disabled buttons, stops double submits: disabling a focused button drops keyboard focus.
   */
  async function replace(
    slot: Slot,
    save: Save,
    held: Loaded | null = toRaw(state.slots[slot]),
    landmark: string | null = null,
  ): Promise<boolean> {
    if (!held || state.busy) return false
    state.busy = true
    state.phase[slot] = 'writing'
    try {
      const revision = await store.write(slot, held.revision, save)
      state.slots[slot] = { status: 'ok', revision, save }
      state.phase[slot] = 'saved'
      state.fault = null
      state.fresh = landmark
      return true
    } catch (error) {
      const code = error instanceof StoreError ? error.code : 'SAVE_FAILED'
      const recover = async () => {
        if (code === 'STALE') await load(slot)
        else await replace(slot, save, held, landmark)
      }
      state.phase[slot] = null
      state.fault = { slot, code, held, recover }
      return false
    } finally {
      state.busy = false
    }
  }

  async function decide(slot: Slot, choice: Choice) {
    const held = toRaw(state.slots[slot])
    if (held?.status !== 'ok') return
    const { next } = replay(held.save.moves)
    if (!next) return
    const moves = choose(held.save.moves, { turn: next, choice })
    await replace(slot, { ...held.save, moves }, held, `0${next}${choice}`)
  }

  async function amend(slot: Slot, change: (inquiry: Inquiry, count: number) => Inquiry) {
    const held = toRaw(state.slots[slot])
    if (held?.status !== 'ok') return
    const inquiry = change(held.save.inquiry, held.save.moves.length)
    // Unchanged means already on record: nothing to write, no new revision.
    if (inquiry !== held.save.inquiry) await replace(slot, { ...held.save, inquiry }, held, state.fresh)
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
