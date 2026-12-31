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

/** The middle of what each option draws: where the ripples end, and where a narrow screen looks. */
const SPOTS: Record<string, Point> = {
  '01A': [64, 226], '01B': [230, 126], '02A': [529, 262], '02B': [428, 228], '03A': [260, 240], '03B': [169, 226],
  '04A': [400, 424], '04B': [386, 466], '05A': [168, 496], '05B': [178, 506], '06A': [516, 124], '06B': [529, 236],
}
export const spotOf = (id: string): Point => SPOTS[id] ?? [320, 300]
/** The ground each question is about, before anything is decided there. */
const GROUNDS: readonly Point[] = [[214, 130], [476, 236], [236, 232], [428, 420], [186, 480], [496, 140]]

export const at = ([x, y]: Point) => ({ left: `${x / 6.4}%`, top: `${y / 6}%` })

/** A window on the drawing: its middle and its width. The height follows from the frame that shows it. */
export type Look = { x: number; y: number; w: number }
export const WHOLE: Look = { x: 320, y: 300, w: 640 }
export const lookAt = (id: string): Look => ({ x: spotOf(id)[0], y: spotOf(id)[1], w: 380 })
export function lookAhead(count: number): Look {
  const ground = GROUNDS[count]
  return ground ? { x: ground[0], y: ground[1], w: 380 } : WHOLE
}

/** Each generation has its own light: dusk after the flood, a working day in the rain, a clear early morning. */
export const SKIES = ['dusk', 'rain', 'dawn'] as const
export type Sky = 'night' | (typeof SKIES)[number]
export const skyOf = (count: number): Sky => SKIES[Math.min(Math.floor(count / 2), 2)] ?? 'dawn'
