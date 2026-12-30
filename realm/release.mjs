import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { evaluateEvidence } from './evidence.mjs'

const args=process.argv.slice(2)
if (args.length && (args.length!==2 || args[0]!=='--evidence' || !args[1]))
  throw Error('Expected --evidence <private directory> or no options')
const root='realm/dist'
const files=readdirSync(root,{recursive:true,withFileTypes:true})
if (files.some(f=>!f.isFile() && !f.isDirectory())) throw Error('Unexpected file type in release')
const hashes=files.filter(f=>f.isFile()).map(f=>join(f.parentPath,f.name)).sort()
  .map(file=>createHash('sha256').update(readFileSync(file)).digest('hex')+'  '+file+'\n')
const digest=createHash('sha256').update(hashes.join('')).digest('hex')
const build=/name="trial-build" content="([a-f0-9]{16})"/.exec(readFileSync(root+'/index.html','utf8'))?.[1]
const classic=/const VERSION = '([^']+)'/.exec(readFileSync(root+'/duchuan/sw.js','utf8'))?.[1]
if (!build || !classic) throw Error('Unknown build')
const records=[]
let readable=true
if (args.length) {
  try {
    const entries=readdirSync(args[1],{withFileTypes:true}).filter(f=>f.name.endsWith('.json'))
    if (entries.length>8) throw Error()
    for (const entry of entries) {
      const file=join(args[1],entry.name)
      if (!entry.isFile() || statSync(file).size>2048) throw Error()
      records.push(JSON.parse(readFileSync(file,'utf8')))
    }
  } catch {
    readable=false
    records.length=0
  }
}
const audit=script=>spawnSync(process.execPath,[script,'--release'],{stdio:'ignore'}).status===0
const checks={
  '照夜行建置與公開授權':audit('realm/audit.mjs'),
  '渡川建置與公開授權':audit('scripts/audit-assets.ts'),
  '驗收資料可讀':readable && records.length>0,
  ...evaluateEvidence(records,build,classic),
}
console.log('天機 1.0.0-rc.2　網頁 '+build+'　渡川 '+classic)
console.log('完整清單 SHA-256 '+digest)
for (const [name,ok] of Object.entries(checks)) console.log((ok?'PASS':'HOLD')+' | '+name)
if (!Object.values(checks).every(Boolean)) {
  console.log('HOLD | 暫緩公開。請依 docs/v1-release.md 核對缺項。')
  process.exitCode=1
} else console.log('REVIEW | 格式及門檻通過。仍須人工核對原始證據、測試結果、主機與部署授權。')
