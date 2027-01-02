import { copyFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { stageSite } from './stage.mjs'

const { web, realmPolicy, classicPolicy } = stageSite()
const headers = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Robots-Tag: noindex, nofollow
  Cache-Control: no-cache
  Content-Security-Policy: ${realmPolicy}
/art/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
/duchuan/*
  ! Content-Security-Policy
  Content-Security-Policy: ${classicPolicy}
/duchuan/assets/*
  ! Cache-Control
  Cache-Control: public, max-age=31536000, immutable
`
writeFileSync(join(web, '_headers'), headers)
// The cloud save. Only its own addresses reach the program, so the site stays up and free of charge whatever happens to it.
copyFileSync('realm/worker.mjs', join(web, '_worker.js'))
writeFileSync(join(web, '_routes.json'), JSON.stringify({ version: 1, include: ['/api/*'], exclude: [] }))
writeFileSync(join(web, '404.html'), '<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>天機｜找不到頁面</title><h1>找不到這個頁面</h1><a href="/">回《天機》試玩首頁</a></html>')
console.log(web)
