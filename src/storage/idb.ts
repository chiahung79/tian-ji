import { fromPortable, toPortable } from './backup.ts'
import { emptySave, StoreError, type Loaded, type Slot, type Store } from './store.ts'

const DATABASE = 'tianji-duchuan'
const SLOTS_STORE = 'slots'
/** Revision reported for a damaged record whose own revision cannot be trusted. */
const UNKNOWN = -1

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1)
    request.onupgradeneeded = () => request.result.createObjectStore(SLOTS_STORE)
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function revisionOf(record: unknown): number {
  if (record === undefined) return 0
  const revision = (record as { revision?: unknown } | null)?.revision
  return Number.isSafeInteger(revision) && (revision as number) > 0 ? (revision as number) : UNKNOWN
}

function decode(record: unknown): Loaded {
  const revision = revisionOf(record)
  if (record === undefined) return { status: 'ok', revision, save: emptySave() }
  try {
    if (revision === UNKNOWN) throw new Error('missing revision')
    const portable: Record<string, unknown> = { ...(record as object) }
    delete portable.revision
    return { status: 'ok', revision, save: fromPortable(portable) }
  } catch {
    return { status: 'corrupt', revision, raw: record }
  }
}

export const idbStore: Store = {
  async read(slot) {
    const db = await open()
    try {
      return await new Promise<Loaded>((resolve, reject) => {
        const request = db.transaction(SLOTS_STORE).objectStore(SLOTS_STORE).get(slot)
        request.onsuccess = () => resolve(decode(request.result))
        request.onerror = () => reject(request.error)
      })
    } finally {
      db.close()
    }
  },

  async write(slot: Slot, expected, save) {
    let db: IDBDatabase
    try {
      db = await open()
    } catch (cause) {
      throw new StoreError('SAVE_FAILED', { cause })
    }
    try {
      return await new Promise<number>((resolve, reject) => {
        // Compare, validate and put share one transaction, so no other tab can slip in between.
        const tx = db.transaction(SLOTS_STORE, 'readwrite', { durability: 'strict' })
        const slots = tx.objectStore(SLOTS_STORE)
        const revision = Math.max(expected, 0) + 1
        let failure: unknown
        const current = slots.get(slot)
        current.onsuccess = () => {
          try {
            if (revisionOf(current.result) !== expected) throw new StoreError('STALE')
            const portable = toPortable(save)
            fromPortable(portable)
            slots.put({ ...portable, revision }, slot)
          } catch (error) {
            failure = error
            tx.abort()
          }
        }
        // Only a completed transaction counts as saved.
        tx.oncomplete = () => resolve(revision)
        tx.onabort = () =>
          reject(
            failure instanceof StoreError ? failure : new StoreError('SAVE_FAILED', { cause: failure ?? tx.error }),
          )
      })
    } catch (cause) {
      throw cause instanceof StoreError ? cause : new StoreError('SAVE_FAILED', { cause })
    } finally {
      db.close()
    }
  },
}
