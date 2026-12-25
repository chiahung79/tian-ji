import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { audit, auditContent, auditRights } from '../scripts/audit-assets.ts'
import { assemble } from './assemble.mjs'

const args = process.argv.slice(2)
if (args.length && (args.length !== 1 || args[0] !== '--release')) throw Error('Expected --release or no options')
const files = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name))
const read = (path) => readFileSync(path, 'utf8')
const register = read('realm/assets.csv')
const entries = files('realm/dist').filter((p) => !p.startsWith('realm/dist/duchuan/'))
const images = files('realm/art')
const all = [...entries, ...images]
const problems = audit(all, [], register)
for (const path of entries) {
  const html = read(path)
  problems.push(...auditContent(path, html))
  if (html !== assemble(path.endsWith('/index.html') ? './duchuan/' : '')) problems.push(path + ': stale build')
}
const classic = files('dist')
const copy = files('realm/dist/duchuan')
if (copy.length !== classic.length || classic.some((p) =>
  !readFileSync(p).equals(readFileSync(p.replace(/^dist/, 'realm/dist/duchuan')))))
  problems.push('The packaged copy of 渡川 differs from dist')
if (args.length) {
  const shipped = all.map((file) => ({file, sha256: createHash('sha256').update(readFileSync(file)).digest('hex')}))
  problems.push(...auditRights(shipped, 'zhaoye-preview', register, read('docs/rights/index.csv')))
}
for (const problem of problems) console.error(problem)
console.log(`RPG: ${entries.length} pages, ${images.length} images, ${problems.length} problems`)
if (problems.length) process.exitCode = 1
