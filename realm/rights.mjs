// Emit a draft in the grant index format. Never write to the approval ledger.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { auditRights } from '../scripts/audit-assets.ts'

const inventory=process.argv[2]==='--inventory'
if(process.argv.length!==(inventory?3:2))throw Error('Expected --inventory or no options')
const read=path=>readFileSync(path,'utf8')
const ledger=read('docs/rights/index.csv')
const version=/const VERSION = '(.+)-[0-9a-f]{12}'/.exec(read('dist/sw.js'))?.[1]
if (!version) throw Error('先執行 npm run build')
const classic=readdirSync('dist',{recursive:true,withFileTypes:true})
  .filter(f=>f.isFile() && f.name!=='licenses.json').map(f=>join(f.parentPath,f.name).slice(5))
const register=read('realm/assets.csv')
const realm=register.trim().split(/\r?\n/).slice(1).map(line=>line.split(',')[0])
const origins=new Map(read('docs/rights/origins.csv').trim().split(/\r?\n/).slice(1).map(line=>line.split(',')))
console.log(inventory?'item,version,sha256,source,license,status,comparison,missing':ledger.split(/\r?\n/)[0])
for (const [files,prefix,tag,csv] of [[classic,'dist',version,read('docs/assets.csv')],[realm,'','zhaoye-preview',register]]) {
  for(const file of files.sort()) {
    const sha256=createHash('sha256').update(readFileSync(join(prefix,file))).digest('hex')
    const reasons=auditRights([{file,sha256}],tag,csv,ledger)
    if(inventory) {
      const row=csv.trim().split(/\r?\n/).slice(1).map(line=>line.split(',')).find(([item])=>{
        const [start,end]=item.split('*')
        return end===undefined?file===start:file.startsWith(start) && file.endsWith(end)
      })
      const media=file.startsWith('realm/art/') || file.startsWith('realm/sound/')
      const comparison=!media?'建置產物':!origins.has(file)?'缺少來源':origins.get(file)===sha256?'相符':'內容變更'
      const fields=[file,tag,sha256,row?.[2],row?.[3],row?.[5],comparison,reasons.join(' / ')]
      console.log(fields.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(','))
    } else if(reasons.length) {
      console.log([file,tag,sha256,'public-web-free','','',''].join(','))
      console.error(reasons.join('\n'))
    }
  }
}
