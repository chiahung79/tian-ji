import { describe, expect, test } from 'vitest'
import { checkInquiry, isTraced, NO_INQUIRY, read, suppose, unlocked, type Inquiry } from '../../src/domain/inquiry.ts'

describe('[T24] The missing timber', () => {
  test('evidence opens at counts 1, 2 and 4', () => {
    expect([0, 1, 2, 3, 4, 5, 6].map(unlocked)).toEqual([
      [], ['ledger'], ['ledger', 'log'], ['ledger', 'log'],
      ['ledger', 'log', 'rubbing'], ['ledger', 'log', 'rubbing'], ['ledger', 'log', 'rubbing'],
    ])
  })

  test('only all three items plus the shelter theory trace the timber, and changing it reverts', () => {
    let inquiry: Inquiry = suppose(read(read(NO_INQUIRY, 6, 'ledger'), 6, 'log'), 6, 'shelter')
    expect(isTraced(inquiry)).toBe(false)
    inquiry = read(inquiry, 6, 'rubbing')
    expect(isTraced(inquiry)).toBe(true)
    expect(isTraced(suppose(inquiry, 6, 'sale'))).toBe(false)
  })

  test('re-reading or re-choosing hands back the same object, so nothing needs saving', () => {
    const inquiry = suppose(read(NO_INQUIRY, 1, 'ledger'), 1, 'sale')
    expect(read(inquiry, 1, 'ledger')).toBe(inquiry)
    expect(suppose(inquiry, 1, 'sale')).toBe(inquiry)
    expect(NO_INQUIRY).toEqual({ seen: [], theory: 'unsure' })
  })

  test.each<[string, number, unknown]>([
    ['rubbing before the fourth decision', 3, { seen: ['rubbing'], theory: 'unsure' }],
    ['a repeated item', 6, { seen: ['log', 'log'], theory: 'unsure' }],
    ['an unknown item', 6, { seen: ['diary'], theory: 'unsure' }],
    ['an unknown theory', 6, { seen: [], theory: 'theft' }],
    ['a theory on an empty chronicle', 0, { seen: [], theory: 'sale' }],
    ['seen that is not a list', 6, { seen: 'log', theory: 'unsure' }],
  ])('rejects %s', (_name, count, inquiry) => {
    expect(() => checkInquiry(inquiry as Inquiry, count)).toThrow(expect.objectContaining({ code: 'BAD_INQUIRY' }))
  })

  test('refuses to read a locked item', () => {
    expect(() => read(NO_INQUIRY, 1, 'log')).toThrow(expect.objectContaining({ code: 'BAD_INQUIRY' }))
  })
})
