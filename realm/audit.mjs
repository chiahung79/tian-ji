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
const entries = files('realm/dist').filter((p) => !p.startsWith('realm/dist/duchuan/') && !p.startsWith('realm/dist/art/') && !p.startsWith('realm/dist/sound/'))
const images = files('realm/art')
const music = files('realm/sound')
const all = [...entries, ...images, ...music]
const problems = audit(all, [], register)
// The provenance snapshot is independent of both the build and the approval ledger.
const records = read('docs/rights/origins.csv').trim().split(/\r?\n/).slice(1).map(line=>line.split(','))
const registered = register.trim().split(/\r?\n/).slice(1).map(line=>line.split(','))
const media = [...images, ...music]
if (records.length!==media.length) problems.push('Unexpected media provenance count')
for (const path of media) {
  const rows=records.filter(([name])=>name===path)
  const digest=createHash('sha256').update(readFileSync(path)).digest('hex')
  const sources=registered.filter(([name])=>name===path)
  if(sources.length!==1 || rows[0]?.[2]!==sources[0]?.[2]) problems.push(path+': inconsistent source description')
  if(rows.length!==1 || rows[0].length!==5 || rows[0].some(v=>!v.trim()) || rows[0][1]!==digest)
    problems.push(path+': missing or changed media provenance')
  if(path.endsWith('.svg')) problems.push(...auditContent(path,read(path)))
}
const web = read('realm/dist/index.html')
const urls = new Set([...web.matchAll(/(?:url\(|href="|'|content="https:\/\/tianji\.oldsiao\.com\/)(art\/\w+\.\w+)/g)].map(m=>m[1]))
if (files('realm/dist/art').length!==images.length || urls.size!==images.length ||
    images.some(p=>!urls.has(p.slice(6)) || !readFileSync(p).equals(readFileSync(p.replace('realm/art/', 'realm/dist/art/')))))
  problems.push('Web artwork differs from the registered sources')
// Strips, the cover and icons show no blurred picture first. Everything else must have one, and nothing that is gone.
const whole = images.map(p=>/(\w+)\.\w+$/.exec(p)[1]).filter(name=>!['actors','pets','regions','shelf','lake','lakeside','strings','share','icon','glimpse'].includes(name))
if (Object.keys(JSON.parse(read('realm/art/glimpse.json'))).sort().join()!==whole.sort().join()) problems.push('Small pictures differ from the large ones')
if (files('realm/dist/sound').length!==music.length || music.some(p=>
  !web.includes(p.slice(6)) || !readFileSync(p).equals(readFileSync(p.replace('realm/sound/', 'realm/dist/sound/')))))
  problems.push('Web music differs from the registered sources')
for (const path of entries) {
  const html = read(path)
  problems.push(...auditContent(path, html))
  if (html !== (path.includes('/privacy/') ? read('realm/privacy.html') : assemble(path.endsWith('/index.html') ? './duchuan/' : ''))) problems.push(path + ': stale build')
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
console.log(`RPG: ${entries.length} pages, ${images.length} images, ${music.length} tracks, ${problems.length} problems`)
if (problems.length) process.exitCode = 1
