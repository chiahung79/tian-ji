import { readFileSync } from 'node:fs'

/** Rows are transcribed from page 7 of the spec. Never regenerate them from src/. */
export const oracle = readFileSync(new URL('../docs/oracle.csv', import.meta.url), 'utf8')
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => {
    const [path = '', ending = ''] = line.split(',')
    return { path, ending }
  })
