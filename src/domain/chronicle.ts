export type Choice = 'A' | 'B'
export type Axis = 'W' | 'R' | 'M'
export type Ending = Axis | 'T'
export type Move = { turn: number; choice: Choice }
export type View = {
  count: number
  next: number | null
  score: Record<Axis, number>
  ending: Ending | null
  marks: string[]
  echoes: string[]
}
export type RuleCode = 'BAD_TURN' | 'BAD_CHOICE' | 'FINISHED'

export class RuleError extends Error {
  readonly code: RuleCode
  constructor(code: RuleCode) {
    super(code)
    this.name = 'RuleError'
    this.code = code
  }
}

/** The axis scored by each decision, in turn order: [A, B]. */
const AXES: readonly (readonly [Axis, Axis])[] = [
  ['W', 'R'],
  ['M', 'W'],
  ['R', 'M'],
  ['W', 'R'],
  ['M', 'W'],
  ['R', 'M'],
]

function axisOf(move: Move, turn: number): Axis {
  const pair = AXES[turn - 1]
  if (!pair) throw new RuleError('FINISHED')
  if (move.turn !== turn) throw new RuleError('BAD_TURN')
  if (move.choice !== 'A' && move.choice !== 'B') throw new RuleError('BAD_CHOICE')
  return pair[move.choice === 'A' ? 0 : 1]
}

/** The one direction each decision adds to, in turn order. */
export function votes(moves: readonly Move[]): Axis[] {
  return moves.map((move, i) => axisOf(move, i + 1))
}

export function replay(moves: readonly Move[]): View {
  const cast = votes(moves)
  const count = cast.length
  const score = { W: 0, R: 0, M: 0 }
  for (const axis of cast) score[axis] += 1

  const marks = moves.map((move) => `0${move.turn}${move.choice}`)
  const finished = count === AXES.length
  return {
    count,
    next: finished ? null : count + 1,
    score,
    ending: finished ? endingOf(cast, score) : null,
    marks,
    // Decision n reveals the echo of decision n - 2; the last one appears on entering 06.
    echoes: marks.slice(0, Math.max(0, Math.min(count, AXES.length - 1) - 1)),
  }
}

function endingOf(cast: Axis[], score: Record<Axis, number>): Ending | null {
  if (reasonOf(score) === 'EVEN') return 'T'
  const top = Math.max(score.W, score.R, score.M)
  return cast.findLast((axis) => score[axis] === top) ?? null
}

/** Why a finished chronicle ends as it does: all even, one clear lead, or a tie broken by the last vote. */
export function reasonOf(score: Record<Axis, number>): 'EVEN' | 'LEAD' | 'LAST' {
  const top = Math.max(score.W, score.R, score.M)
  const leaders = Object.values(score).filter((points) => points === top).length
  return leaders === 3 ? 'EVEN' : leaders === 1 ? 'LEAD' : 'LAST'
}

export function choose(moves: readonly Move[], move: Move): Move[] {
  const next = [...moves, move].map(({ turn, choice }) => ({ turn, choice }))
  replay(next)
  return next
}

export type Comparison = { kind: 'same' } | { kind: 'differ' | 'prefix'; turn: number }

/** Finds the first differing decision, or the first one the shorter chronicle has not reached. */
export function compare(a: readonly Move[], b: readonly Move[]): Comparison {
  const shared = Math.min(a.length, b.length)
  for (let i = 0; i < shared; i += 1) {
    if (a[i]?.choice !== b[i]?.choice) return { kind: 'differ', turn: i + 1 }
  }
  return a.length === b.length ? { kind: 'same' } : { kind: 'prefix', turn: shared + 1 }
}
