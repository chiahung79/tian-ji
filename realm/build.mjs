import { mkdirSync, cpSync, rmSync, writeFileSync } from 'node:fs'
import { assemble } from './assemble.mjs'
mkdirSync('realm/dist', { recursive: true })
// A new classic build can change hashed asset names. Only replace its generated copy.
rmSync('realm/dist/duchuan', { recursive: true, force: true })
for (const folder of ['art','sound']) {
  rmSync('realm/dist/'+folder, { recursive: true, force: true })
  cpSync('realm/'+folder, 'realm/dist/'+folder, { recursive: true })
}
cpSync('dist', 'realm/dist/duchuan', { recursive: true })
writeFileSync('realm/dist/index.html', assemble())
mkdirSync('realm/dist/privacy', { recursive: true })
cpSync('realm/privacy.html', 'realm/dist/privacy/index.html')
writeFileSync('realm/dist/TianJi-RPG.html', assemble(''))
console.log('Tian Ji • realm/dist/index.html | offline edition • realm/dist/TianJi-RPG.html')
