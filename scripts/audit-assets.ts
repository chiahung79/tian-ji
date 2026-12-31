import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export type Package = { name: string; version: string; identifier: string; text?: string }
export type Shipped = { file: string; sha256: string }

const COLUMNS = ['item', 'kind', 'source', 'license', 'rights', 'status'] as const
const GRANT_COLUMNS = ['item', 'version', 'sha256', 'scope', 'evidence', 'approved_by', 'approved_on'] as const
/** "playtest-only" is cleared for the closed test; public release still needs the owner's decision. */
const CLEARED = ['approved', 'playtest-only']

const FORBIDDEN: [string, RegExp][] = [
  ['credential', /passw(or)?d|secret|api[_-]?key|private key/i],
  ['local path', /\/(Users|home)\/|[A-Z]:\\\\/],
  ['stored save', /"revision"\s*:\s*\d/],
  ['remote address', /https?:\/\/(?!www\.w3\.org\/|vuejs\.org\/error-reference\/|tianji\.oldsiao\.com\/)/],
]

/** What a public release needs, and what a grant must therefore say, word for word. */
const PUBLIC_SCOPE = 'public-web-free'
const UNDECIDED = '未決定'

// Neither table uses quoted fields, so a plain split is enough. A stray comma spoils the last column, which both
// checks validate.
function parse<Column extends string>(csv: string, columns: readonly Column[]): Record<Column, string>[] {
  const [, ...lines] = csv.trim().split('\n')
  return lines.map((line) => {
    const cells = line.split(',').map((cell) => cell.trim())
    if (cells.length > columns.length) cells[columns.length - 1] = `extra column in "${line}"`
    return Object.fromEntries(columns.map((column, i) => [column, cells[i] ?? ''])) as Record<Column, string>
  })
}

function matches(pattern: string, file: string): boolean {
  const [head = '', tail] = pattern.split('*')
  return tail === undefined ? file === pattern : file.startsWith(head) && file.endsWith(tail)
}

export function audit(files: string[], packages: Package[], csv: string): string[] {
  const rows = parse(csv, COLUMNS)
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

/** A third-party notice must travel with the code it covers, whoever the build is for. */
export function auditNotices(packages: Package[]): string[] {
  return packages.filter(({ text }) => !/copyright/i.test(text ?? '')).map(({ name }) => `${name}: copyright notice is missing`)
}

/**
 * What still stands between our own files and the public. The register is only a claim: each file also needs an
 * authorization for this scope, this version and exactly these bytes. Whether the evidence itself holds is for a
 * person to judge. licenses.json is left out because it is third-party text, checked by auditNotices.
 */
export function auditRights(files: Shipped[], version: string, csv: string, rights: string): string[] {
  const rows = parse(csv, COLUMNS)
  const grants = parse(rights, GRANT_COLUMNS)
  return files
    .filter(({ file }) => file !== 'licenses.json')
    .flatMap(({ file, sha256 }) => {
      const reasons: string[] = []
      const row = rows.find(({ item }) => matches(item, file))
      if (row && row.status !== 'approved') reasons.push(`register says ${row.status}`)
      if (row?.license === UNDECIDED) reasons.push(`license is ${UNDECIDED}`)
      const given = grants.filter(({ item }) => matches(item, file))
      const grant = given.findLast((one) => one.version === version) ?? given.at(-1)
      if (!grant) reasons.push('no authorization in docs/rights/index.csv')
      else {
        if (grant.scope !== PUBLIC_SCOPE) reasons.push(`authorized for ${grant.scope || 'nothing'}, not ${PUBLIC_SCOPE}`)
        if (grant.version !== version) reasons.push(`authorized for ${grant.version || 'no version'}, this build is ${version}`)
        else if (grant.sha256 !== sha256) reasons.push('differs from the file that was authorized')
        if (!/^R-\d{4}-\d{3}$/.test(grant.evidence)) reasons.push('evidence is not a record number such as R-2026-001')
        if (!grant.approved_by) reasons.push('approved_by is empty')
        const day = Date.parse(grant.approved_on + 'T00:00:00Z')
        if (!Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== grant.approved_on)
          reasons.push(`approved_on is no date (${grant.approved_on})`)
      }
      return reasons.map((reason) => `${file}: ${reason}`)
    })
}

export function auditContent(file: string, text: string): string[] {
  return FORBIDDEN.filter(([, pattern]) => pattern.test(text)).map(([what]) => `${file}: contains a ${what}`)
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
  const [mode, ...rest] = process.argv.slice(2)
  if ((mode && mode !== '--release') || rest.length) {
    console.error(`unknown option ${process.argv.slice(2).join(' ')}; use --release or nothing`)
    process.exit(2)
  }
  const read = (path: string) => readFileSync(path, 'utf8')
  const files = readdirSync('dist', { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice('dist/'.length))
    .sort()
  const packages = JSON.parse(read('dist/licenses.json')) as Package[]
  const register = read('docs/assets.csv')
  const problems = [
    ...audit(files, packages, register),
    ...auditNotices(packages),
    // licenses.json is a verbatim third-party notice, everything else is ours to answer for.
    ...files.filter((file) => file !== 'licenses.json').flatMap((file) => auditContent(file, read(join('dist', file)))),
  ]
  const unproven = auditRights(
    files.map((file) => ({ file, sha256: createHash('sha256').update(readFileSync(join('dist', file))).digest('hex') })),
    /const VERSION = '(.+)-[0-9a-f]{12}'/.exec(read('dist/sw.js'))?.[1] ?? 'unknown',
    register,
    read('docs/rights/index.csv'),
  )
  if (mode) problems.push(...unproven)
  else {
    // The closed test does not need these answers, but "approved" must not look settled while they are missing.
    const claimed = parse(register, COLUMNS).filter(({ status }) => status === 'approved')
    for (const line of unproven) {
      if (claimed.some(({ item }) => matches(item, line.split(': ')[0] ?? ''))) console.log(`needs a person to check: ${line}`)
    }
  }
  for (const problem of problems) console.error(problem)
  console.log(`${mode ? 'public release' : 'closed test'}: ${files.length} files, ${packages.length} packages, ${problems.length} problems`)
  if (problems.length) process.exitCode = 1
}
