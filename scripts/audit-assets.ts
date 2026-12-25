import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export type Package = { name: string; version: string; identifier: string }

const COLUMNS = ['item', 'kind', 'source', 'license', 'rights', 'status'] as const
type Row = Record<(typeof COLUMNS)[number], string>
/** "playtest-only" is cleared for the closed test; public release still needs the owner's decision. */
const CLEARED = ['approved', 'playtest-only']

const FORBIDDEN: [string, RegExp][] = [
  ['credential', /passw(or)?d|secret|api[_-]?key|private key/i],
  ['local path', /\/(Users|home)\/|[A-Z]:\\\\/],
  ['stored save', /"revision"\s*:\s*\d/],
  ['remote address', /https?:\/\/(?!www\.w3\.org\/|vuejs\.org\/error-reference\/)/],
]

// The register uses no quoted fields, so a plain split is enough; a stray comma shows up as an extra column.
function parse(csv: string): Row[] {
  const [, ...lines] = csv.trim().split('\n')
  return lines.map((line) => {
    const cells = line.split(',')
    const row = Object.fromEntries(COLUMNS.map((column, i) => [column, cells[i]?.trim() ?? ''])) as Row
    if (cells.length > COLUMNS.length) row.status = `extra column in "${line}"`
    return row
  })
}

function matches(pattern: string, file: string): boolean {
  const [head = '', tail] = pattern.split('*')
  return tail === undefined ? file === pattern : file.startsWith(head) && file.endsWith(tail)
}

export function audit(files: string[], packages: Package[], csv: string): string[] {
  const rows = parse(csv)
  const problems: string[] = []
  for (const row of rows) {
    for (const column of COLUMNS) if (!row[column]) problems.push(`${row.item || 'a row'}: missing ${column}`)
    if (row.status && !CLEARED.includes(row.status)) problems.push(`${row.item}: not cleared (${row.status})`)
    const ships = files.some((file) => matches(row.item, file)) || packages.some(({ name }) => row.item === `npm:${name}`)
    if (!ships) problems.push(`${row.item}: registered but not in the build`)
  }
  for (const file of files) {
    if (!rows.some((row) => matches(row.item, file))) problems.push(`${file}: not in the register`)
  }
  for (const { name, version, identifier } of packages) {
    const row = rows.find(({ item }) => item === `npm:${name}`)
    if (!row) problems.push(`${name}: not in the register`)
    else if (row.license !== identifier) problems.push(`${name}: license is ${identifier}, register says ${row.license}`)
    else if (!row.source.endsWith(` ${version}`)) problems.push(`${name}: version ${version} was not reviewed`)
  }
  return problems
}

export function auditContent(file: string, text: string): string[] {
  return FORBIDDEN.filter(([, pattern]) => pattern.test(text)).map(([what]) => `${file}: contains a ${what}`)
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  const files = readdirSync('dist', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice('dist/'.length))
    .sort()
  const packages = JSON.parse(readFileSync('dist/licenses.json', 'utf8')) as Package[]
  const problems = [
    ...audit(files, packages, readFileSync('docs/assets.csv', 'utf8')),
    // licenses.json is a verbatim third-party notice, everything else is ours to answer for.
    ...files
      .filter((file) => file !== 'licenses.json')
      .flatMap((file) => auditContent(file, readFileSync(join('dist', file), 'utf8'))),
  ]
  for (const problem of problems) console.error(problem)
  console.log(`${files.length} files, ${packages.length} packages, ${problems.length} problems`)
  if (problems.length) process.exitCode = 1
}
