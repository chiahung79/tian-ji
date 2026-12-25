export type Evidence = 'ledger' | 'log' | 'rubbing'
export type Theory = 'sale' | 'shelter' | 'unsure'
export type Inquiry = { seen: Evidence[]; theory: Theory }

export const THEORIES: readonly Theory[] = ['sale', 'shelter', 'unsure']
export const NO_INQUIRY: Readonly<Inquiry> = Object.freeze({ seen: [], theory: 'unsure' })

/** Completed decisions needed before each item can be read. */
const OPENS_AT: Record<Evidence, number> = { ledger: 1, log: 2, rubbing: 4 }
const EVIDENCE = Object.keys(OPENS_AT) as Evidence[]

export class InquiryError extends Error {
  readonly code = 'BAD_INQUIRY'
  constructor() {
    super('BAD_INQUIRY')
    this.name = 'InquiryError'
  }
}

export function unlocked(count: number): Evidence[] {
  return EVIDENCE.filter((id) => count >= OPENS_AT[id])
}

export function checkInquiry({ seen, theory }: Inquiry, count: number): void {
  const open = unlocked(count)
  const valid =
    Array.isArray(seen) &&
    seen.every((id) => open.includes(id)) &&
    new Set(seen).size === seen.length &&
    THEORIES.includes(theory) &&
    (count > 0 || theory === 'unsure')
  if (!valid) throw new InquiryError()
}

/** Returns the same object when nothing changed, so callers can skip saving. */
export function read(inquiry: Inquiry, count: number, id: Evidence): Inquiry {
  if (inquiry.seen.includes(id)) return inquiry
  const next = { ...inquiry, seen: [...inquiry.seen, id] }
  checkInquiry(next, count)
  return next
}

/** Returns the same object when nothing changed, so callers can skip saving. */
export function suppose(inquiry: Inquiry, count: number, theory: Theory): Inquiry {
  if (inquiry.theory === theory) return inquiry
  const next = { ...inquiry, theory }
  checkInquiry(next, count)
  return next
}

export function isTraced({ seen, theory }: Inquiry): boolean {
  return theory === 'shelter' && EVIDENCE.every((id) => seen.includes(id))
}
