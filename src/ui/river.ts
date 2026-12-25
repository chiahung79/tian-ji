import type { Sight } from '../content/chapter.ts'
import type { Evidence } from '../domain/inquiry.ts'

type Point = readonly [x: number, y: number]

/** Fixed bearings in the 640 x 600 drawing. They never move, whichever option is chosen. */
export const PLACES: readonly Point[] = [
  [128, 172],
  [590, 262],
  [330, 218],
  [404, 408],
  [84, 500],
  [588, 140],
]
export const CLUES: Record<Evidence, Point> = {
  ledger: [536, 372],
  log: [302, 336],
  rubbing: [404, 46],
}
/** The stone shows its front where its back will be read later. */
export const LOOKOUTS: Record<Sight, Point> = { stone: CLUES.log, post: [176, 336] }

/** Where the bell ring spreads: on the water for 01A, on the deck for 01B, otherwise around the seal. */
const RINGS: Record<string, Point> = { '01A': [64, 226], '01B': [228, 126] }
const placeOf = (id: string): Point => PLACES[Number(id.slice(0, 2)) - 1] ?? [0, 0]
export const ringOf = (id: string): Point => RINGS[id] ?? placeOf(id)

export const at = ([x, y]: Point) => ({ left: `${x / 6.4}%`, top: `${y / 6}%` })

/** A full-width slice of the drawing around one landmark, for screens too narrow for the whole map. */
export function cropAt(id: string | undefined, height = 220): string {
  const y = id ? ringOf(id)[1] : 236
  return `0 ${Math.round(Math.min(Math.max(y - height / 2, 0), 600 - height))} 640 ${height}`
}
