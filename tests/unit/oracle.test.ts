import { expect, test } from 'vitest'
import { oracle } from '../oracle.ts'

test('[P0] oracle.csv holds 64 unique six-letter paths with the published distribution', () => {
  expect(oracle).toHaveLength(64)
  expect(new Set(oracle.map((row) => row.path)).size).toBe(64)
  for (const row of oracle) {
    expect(row.path).toMatch(/^[AB]{6}$/)
    expect(row.ending, row.path).toMatch(/^[WRMT]$/)
  }
  const count = (ending: string) => oracle.filter((row) => row.ending === ending).length
  expect({ W: count('W'), R: count('R'), M: count('M'), T: count('T') }).toEqual({ W: 16, R: 19, M: 19, T: 10 })
})
