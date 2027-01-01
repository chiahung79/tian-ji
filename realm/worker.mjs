// The cloud save of 照夜行. Cloudflare runs this file for /api/ only, the rest of the site stays static. See docs/cloud-save.md.
const day=864e5, signedIn='__Host-tianji', asking='__Host-tianji-login', largest=120000
const bytes=words=>new TextEncoder().encode(words)
const base64=buffer=>btoa(String.fromCharCode(...new Uint8Array(buffer))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')
const plain=words=>Uint8Array.from(atob(words.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0))
const key=env=>crypto.subtle.importKey('raw',bytes(env.CLOUD_KEY),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
const sign=async(env,words)=>base64(await crypto.subtle.sign('HMAC',await key(env),bytes(words)))
const ready=env=>!!(env.DB && env.GOOGLE_ID && env.GOOGLE_SECRET && env.CLOUD_KEY?.length>=32)

const headers={'cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','content-security-policy':"default-src 'none'"}
function reply(status,data={},...cookies) {
  const response=Response.json(data,{status,headers})
  for (const cookie of cookies) response.headers.append('set-cookie',cookie)
  return response
}
function goTo(place,...cookies) {
  const response=new Response(null,{status:302,headers:{...headers,location:place}})
  for (const cookie of cookies) response.headers.append('set-cookie',cookie)
  return response
}
const cookie=(name,value,seconds)=>`${name}=${value}; Path=/; Max-Age=${seconds}; HttpOnly; Secure; SameSite=Lax`
const held=(request,name)=>(request.headers.get('cookie') ?? '').split('; ').find(c=>c.startsWith(name+'='))?.slice(name.length+1) ?? ''

// Every sign-in gets a name of its own, so that the cloud can tell each device which of its saves arrived.
async function pass(env,player,device) {
  const card=player+'.'+device+'.'+(Date.now()+180*day)
  return cookie(signedIn,card+'.'+await sign(env,'pass '+card),180*day/1000)
}
async function visitor(request,env) {
  const [,card,player,device,until,mark]=/^(([\w-]{43})\.([0-9a-f]{12})\.(\d{13}))\.([\w-]{43})$/.exec(held(request,signedIn)) ?? []
  if (!card || until<Date.now()) return null
  return await crypto.subtle.verify('HMAC',await key(env),plain(mark),bytes('pass '+card)) ? {player,device,until} : null
}

async function login(url,env) {
  const state=base64(crypto.getRandomValues(new Uint8Array(24)))
  return goTo('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({
    client_id:env.GOOGLE_ID,redirect_uri:url.origin+'/api/back',response_type:'code',scope:'openid',
    state,nonce:await sign(env,'nonce '+state),prompt:'select_account',
  }),cookie(asking,state,600))
}
// The sign-in cookie of somebody whom Google vouches for, or nothing.
async function welcome(request,url,env) {
  const state=held(request,asking), code=url.searchParams.get('code')
  if (!state || !code || url.searchParams.get('state')!==state) return null
  const answer=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({
    code,client_id:env.GOOGLE_ID,client_secret:env.GOOGLE_SECRET,redirect_uri:url.origin+'/api/back',grant_type:'authorization_code',
  })})
  if (!answer.ok) return null
  // This card comes straight from Google in answer to our secret, so its signature needs no check of its own.
  const card=JSON.parse(new TextDecoder().decode(plain((await answer.json()).id_token.split('.')[1])))
  if (!['https://accounts.google.com','accounts.google.com'].includes(card.iss) || card.aud!==env.GOOGLE_ID ||
    !(card.exp*1000>Date.now()) || card.nonce!==await sign(env,'nonce '+state) || typeof card.sub!=='string' || !card.sub) return null
  await env.DB.prepare('CREATE TABLE IF NOT EXISTS saves (player TEXT PRIMARY KEY, version TEXT NOT NULL, updated INTEGER NOT NULL, data TEXT NOT NULL, previous TEXT, seen TEXT NOT NULL) WITHOUT ROWID').run()
  // The number of the account is scrambled with our key. Whoever reads the table cannot tell who plays.
  return pass(env,await sign(env,'player '+card.sub),crypto.randomUUID().slice(-12))
}

async function load(request,env) {
  if (!ready(env)) return reply(200,{open:false,ready:false})
  const open=env.CLOUD_OPEN==='yes', who=await visitor(request,env)
  if (!who) return reply(200,{open,ready:true,who:null})
  const row=await env.DB.prepare('SELECT version,updated,data,previous,json_extract(seen,?) AS mine FROM saves WHERE player=?').bind(`$."${who.device}"`,who.player).first()
  return reply(200,{open,ready:true,who:who.player.slice(0,12),version:'',mine:null,...row},...(who.until-Date.now()<90*day ? [await pass(env,who.player,who.device)] : []))
}
const journey=value=>value===undefined || (typeof value==='string' && value.startsWith('{"'))
async function save(request,env,{player,device}) {
  const body=await request.text()
  if (body.length>2*largest+1000) return reply(413)
  let sent
  try { sent=JSON.parse(body) } catch { return reply(400) }
  const {base,next,data,previous,keep}=sent ?? {}
  if (typeof base!=='string' || !/^[\w-]{8,40}$/.test(next) || !journey(data) || !journey(previous) || (data ?? previous)===undefined || (!base && data===undefined)) return reply(400)
  if (data?.length>largest || previous?.length>largest) return reply(413)
  const now=Date.now()
  if (!base) {
    const made=await env.DB.prepare('INSERT INTO saves (player,version,updated,data,seen) VALUES (?,?,?,?,?) ON CONFLICT DO NOTHING').bind(player,next,now,data,JSON.stringify({[device]:next})).run()
    if (!made.meta.changes) return reply(409)
    // ponytail: reads the whole table, so only about one new player in 64 sets it off. An index would double the cost of every save.
    if (player[0]==='A') await env.DB.prepare('DELETE FROM saves WHERE updated<?').bind(now-730*day).run()
    return reply(200,{version:next})
  }
  const done=await env.DB.prepare(`UPDATE saves SET version=?,updated=?,previous=CASE WHEN ? THEN data ELSE COALESCE(?,previous) END,data=COALESCE(?,data),
    seen=json_set(CASE WHEN length(seen)>2000 THEN '{}' ELSE seen END,?,?) WHERE player=? AND version=?`)
    .bind(next,now,keep===true?1:0,previous ?? null,data ?? null,`$."${device}"`,next,player,base).run()
  if (done.meta.changes) return reply(200,{version:next})
  return reply(await env.DB.prepare('SELECT version FROM saves WHERE player=?').bind(player).first() ? 409 : 410)
}

async function answer(request,env) {
  const url=new URL(request.url), act=request.method+' '+url.pathname
  if (act==='GET /api/save') return load(request,env)
  if (!['GET /api/login','GET /api/back','PUT /api/save','DELETE /api/save','POST /api/logout'].includes(act)) return reply(404)
  if (!ready(env)) return reply(503)
  if (act==='GET /api/login') return login(url,env)
  if (act==='GET /api/back') {
    // Whatever went wrong, the player lands in the game and not on a page with an error code.
    const entry=await welcome(request,url,env).catch(error=>console.error(error))
    return goTo(url.origin+(entry ? '/#cloud' : '/#cloud-no'),cookie(asking,'',0),...(entry ? [entry] : []))
  }
  // Only our own page may change anything.
  if (request.headers.get('origin')!==url.origin) return reply(403)
  if (act==='POST /api/logout') return reply(200,{},cookie(signedIn,'',0))
  const who=await visitor(request,env)
  if (!who) return reply(401)
  if (act==='PUT /api/save') return save(request,env,who)
  await env.DB.prepare('DELETE FROM saves WHERE player=?').bind(who.player).run()
  return reply(200,{},cookie(signedIn,'',0))
}
export default {
  async fetch(request,env) {
    try { return await answer(request,env) } catch (error) {
      console.error(error)
      return reply(500)
    }
  },
}
