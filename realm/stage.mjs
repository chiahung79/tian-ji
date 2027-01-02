// Prepare a private rehearsal outside the working tree. Nothing is uploaded.
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

export function stageSite() {
  const root='realm/dist'
  const files=readdirSync(root,{recursive:true,withFileTypes:true})
  if (files.some(f=>!f.isFile() && !f.isDirectory())) throw Error('Unexpected file type')
  const paths=files.filter(f=>f.isFile()).map(f=>join(f.parentPath,f.name).slice(root.length+1))
    .filter(file=>file!=='TianJi-RPG.html').sort()
  const allowed=/^(index\.html|privacy\/index\.html|art\/\w+\.(webp|svg|jpg|png|json)|sound\/\w+\.mp3|duchuan\/(index\.html|licenses\.json|sw\.js|assets\/[\w-]+\.(css|js|svg)))$/
  if(paths.some(file=>!allowed.test(file)))throw Error('Unexpected web file')
  const policies=['index.html','duchuan/index.html'].map(file=>{
    const page=readFileSync(join(root,file),'utf8')
    const csp=/Content-Security-Policy" content="([^"]+)"/.exec(page)?.[1]
    if (!csp) throw Error('Missing content policy')
    return csp.replaceAll('&#39;',"'")+"; frame-ancestors 'none'"
  })
  const directory=mkdtempSync(join(tmpdir(),'tianji-rc-'))
  const web=join(directory,'web')
  const hashes=paths.map(file=>{
    const bytes=readFileSync(join(root,file))
    const target=join(web,file)
    mkdirSync(dirname(target),{recursive:true})
    writeFileSync(target,bytes)
    return createHash('sha256').update(bytes).digest('hex')+'  web/'+file+'\n'
  })
  writeFileSync(join(directory,'SHA256SUMS.txt'),hashes.join(''))
  writeFileSync(join(directory,'policies.json'),JSON.stringify({main:policies[0],duchuan:policies[1]},null,2)+'\n')
  return {directory,web,realmPolicy:policies[0],classicPolicy:policies[1]}
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) console.log(stageSite().directory)
