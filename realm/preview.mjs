// Optional, loopback-only mailbox for opaque snapshots. No access codes in URLs or filenames.
import { preview } from 'vite'
import { homedir } from 'node:os'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, writeFileSync, renameSync } from 'node:fs'

function mailbox(root) {
  return async (req,res,next)=>{
    if (!req.url.startsWith('/api/vault')) return next()
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Content-Type','application/json')
    const reply=(code,data={})=>{
      res.statusCode=code
      res.end(JSON.stringify(data))
    }
    const host='127.0.0.1:'+req.socket.localPort
    const origin=req.headers.origin
    if (req.headers.host!==host || ((origin || req.method!=='GET') && origin!=='http://'+host)) return reply(403)
    const token=/^Bearer ([\da-f]{32})$/.exec(req.headers.authorization || '')?.[1]
    if (!token) return reply(401)
    const folder=join(root,createHash('sha256').update(token).digest('hex'))
    const match=/^\/api\/vault(?:\/([1-9]\d?))?$/.exec(req.url)
    if (!match) return reply(404)
    try {
      if (req.method==='GET') {
        try {
          if (match[1]) return reply(200,JSON.parse(readFileSync(join(folder,match[1]),'utf8')))
          const revision=readdirSync(folder).filter(f=>/^\d+$/.test(f)).length
          return reply(200,{revision})
        } catch(e) {
          if (e.code==='ENOENT') return match[1]?reply(404):reply(200,{revision:0})
          throw e
        }
      }
      if (req.method!=='POST' || match[1]) return reply(405)
      if(req.headers['content-type']!=='application/json') return reply(415)
      let body=''
      for await (const chunk of req) {
        if (body.length+chunk.length>120000) return reply(413)
        body+=chunk
      }
      let data
      try { data=JSON.parse(body) } catch { return reply(400) }
      const {revision,iv,box}=data || {}
      if (!Number.isInteger(revision) || revision<0 || revision>=50 ||
        typeof iv!=='string' || !/^[A-Za-z0-9+/]{16}$/.test(iv) ||
        typeof box!=='string' || !/^[A-Za-z0-9+/]{24,119900}={0,2}$/.test(box)) return reply(400)
      // The compare and append share one synchronous section in this single-process preview.
      mkdirSync(folder,{recursive:true,mode:0o700})
      const latest=readdirSync(folder).filter(f=>/^\d+$/.test(f)).length
      if (latest!==revision) return reply(409,{revision:latest})
      const tmp=join(folder,'.pending')
      writeFileSync(tmp,JSON.stringify({iv,box}),{mode:0o600})
      renameSync(tmp,join(folder,String(latest+1)))
      return reply(201,{revision:latest+1})
    } catch { return reply(500) }
  }
}
export function startPreview(root,port) {
  return preview({
    configFile:false,appType:'mpa',build:{outDir:resolve('realm/dist')},
    preview:{host:'127.0.0.1',port,strictPort:true,cors:false},
    plugins:[{name:'tianji-local',configurePreviewServer(server){
      server.middlewares.use(mailbox(root))
    }}],
  })
}
if (import.meta.url===pathToFileURL(process.argv[1]).href) {
  const server=await startPreview(join(homedir(),'.tianji','vault'),4174)
  server.printUrls()
}
