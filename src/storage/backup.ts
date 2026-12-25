import { CHAPTER } from '../content/chapter.ts'
import { replay, type Move } from '../domain/chronicle.ts'
import { checkInquiry, type Inquiry } from '../domain/inquiry.ts'
import { emptySave, type Save } from './store.ts'

export const SCHEMA = 1
export const BACKUP_LIMIT = 64 * 1024

export type BackupCode = 'TOO_LARGE' | 'BAD_JSON' | 'BAD_FORMAT' | 'BAD_VERSION'

export class BackupError extends Error {
  readonly code: BackupCode
  constructor(code: BackupCode, options?: ErrorOptions) {
    super(code, options)
    this.name = 'BackupError'
    this.code = code
  }
}

/** The portable form: everything the player owns, without slot or revision. */
export const toPortable = ({ moves, inquiry }: Save) => ({
  schema: SCHEMA,
  chapter: CHAPTER,
  moves: moves.map(({ turn, choice }) => ({ turn, choice })),
  inquiry: { seen: [...inquiry.seen], theory: inquiry.theory },
})

export const encodeBackup = (save: Save): string => `${JSON.stringify(toPortable(save), null, 2)}\n`

/** A damaged record exactly as stored, or null when JSON would drop or change any part of it. */
export const exportRaw = (raw: unknown): string | null => (survives(raw, []) ? JSON.stringify(raw, null, 2) : null)

function survives(value: unknown, above: unknown[]): boolean {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true
  if (typeof value === 'number') return Number.isFinite(value) && !Object.is(value, -0)
  if (typeof value !== 'object' || above.includes(value)) return false
  const plain = Array.isArray(value)
    ? Object.keys(value).length === value.length
    : Object.getPrototypeOf(value) === Object.prototype
  return plain && Object.values(value).every((item) => survives(item, [...above, value]))
}

export function decodeBackup(bytes: Uint8Array): Save {
  if (bytes.byteLength > BACKUP_LIMIT) throw new BackupError('TOO_LARGE')
  let value: unknown
  try {
    value = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes))
  } catch (cause) {
    throw new BackupError('BAD_JSON', { cause })
  }
  return fromPortable(value)
}

/** Validates untrusted data as a whole and rebuilds it, so nothing unexpected is carried along. */
export function fromPortable(value: unknown): Save {
  const file = fields(value, ['schema', 'chapter', 'moves'], ['inquiry'])
  if (!Array.isArray(file.moves)) throw new BackupError('BAD_FORMAT')
  const moves = file.moves.map((move: unknown) => {
    const { turn, choice } = fields(move, ['turn', 'choice'])
    return { turn, choice } as Move
  })
  const { seen, theory } =
    'inquiry' in file ? (fields(file.inquiry, ['seen', 'theory']) as Inquiry) : emptySave().inquiry
  try {
    replay(moves)
    checkInquiry({ seen, theory }, moves.length)
  } catch (cause) {
    throw new BackupError('BAD_FORMAT', { cause })
  }
  return { moves, inquiry: { seen: [...seen], theory } }
}

function fields(value: unknown, required: string[], optional: string[] = []): Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new BackupError('BAD_FORMAT')
  const record = value as Record<string, unknown>
  // Name a newer format as such, before its unknown fields are reported as damage.
  if (required.includes('schema') && 'schema' in record && 'chapter' in record) {
    if (record.schema !== SCHEMA || record.chapter !== CHAPTER) throw new BackupError('BAD_VERSION')
  }
  const keys = Object.keys(record)
  const known = keys.every((key) => required.includes(key) || optional.includes(key))
  if (!known || !required.every((key) => keys.includes(key))) throw new BackupError('BAD_FORMAT')
  return record
}
