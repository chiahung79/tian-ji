import type { Move } from '../domain/chronicle.ts'
import { NO_INQUIRY, type Inquiry } from '../domain/inquiry.ts'

export type Slot = 's1' | 's2'
export const SLOTS: readonly Slot[] = ['s1', 's2']
export type Save = { moves: Move[]; inquiry: Inquiry }
export type Loaded =
  | { status: 'ok'; revision: number; save: Save }
  | { status: 'corrupt'; revision: number; raw: unknown }

export interface Store {
  read(slot: Slot): Promise<Loaded>
  /** Resolves with the new revision once the save is durable, or rejects with a StoreError. */
  write(slot: Slot, expected: number, save: Save): Promise<number>
}

export class StoreError extends Error {
  readonly code: 'STALE' | 'SAVE_FAILED'
  constructor(code: 'STALE' | 'SAVE_FAILED', options?: ErrorOptions) {
    super(code, options)
    this.name = 'StoreError'
    this.code = code
  }
}

export const emptySave = (): Save => ({ moves: [], inquiry: { ...NO_INQUIRY, seen: [] } })
