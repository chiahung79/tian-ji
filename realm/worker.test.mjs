import assert from 'node:assert/strict'
import test, { afterEach } from 'node:test'
import { DatabaseSync } from 'node:sqlite'
import worker from './worker.mjs'

const site='https://game.test', real=globalThis.fetch
afterEach(()=>{ globalThis.fetch=real })
// The few calls of a D1 database that the server uses, on a database in memory.
export const database=()=>{
  const db=new DatabaseSync(':memory:'), rows=()=>db.prepare('SELECT * FROM saves').all()
  return {rows,db,prepare:sql=>({bind:(...values)=>({
    first:async()=>db.prepare(sql).get(...values) ?? null,
    run:async()=>({meta:{changes:Number(db.prepare(sql).run(...values).changes)}}),
  }),run:async()=>{ db.exec(sql) }})}
}
const settings=(extra={})=>({DB:database(),GOOGLE_ID:'id',GOOGLE_SECRET:'secret',CLOUD_KEY:'k'.repeat(40),CLOUD_OPEN:'yes',...extra})
const ask=(env,path,{method='GET',cookie='',origin=site,body}={})=>worker.fetch(new Request(site+path,{method,
  headers:{cookie,...(origin?{origin}:{}),'content-type':'application/json'},body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body)}),env)
const cookies=r=>r.headers.getSetCookie()
const jar=r=>cookies(r).map(c=>c.split(';')[0]).join('; ')
// Google answers the exchange of a code with a signed card. Only its middle part is read.
const google=claims=>{ const asked=[]
  globalThis.fetch=async(url,options)=>{ asked.push([String(url),Object.fromEntries(options.body)])
    return Response.json({id_token:'x.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.x'}) }
  return asked }
const login=async(env,sub='110001',change={})=>{
  const go=await ask(env,'/api/login'), to=new URL(go.headers.get('location')), asked=google({iss:'https://accounts.google.com',aud:'id',exp:Date.now()/1000+600,sub,nonce:to.searchParams.get('nonce'),...change})
  const back=await ask(env,'/api/back?code=c&state='+to.searchParams.get('state'),{cookie:jar(go)})
  return {go,to,back,asked,cookie:jar(back)}
}
const journey=(n,more={})=>JSON.stringify({schema:1,victories:n,...more}), token=n=>'version-'+String(n).padStart(4,'0')
const load=async(env,cookie)=>(await ask(env,'/api/save',{cookie})).json()
const put=(env,cookie,body)=>ask(env,'/api/save',{method:'PUT',cookie,body})

test('signing in asks Google for nothing but the number of the account, and never stores that number',async()=>{
  const env=settings(), {to,back,asked,cookie}=await login(env,'110001')
  assert.equal(to.origin+to.pathname,'https://accounts.google.com/o/oauth2/v2/auth')
  assert.equal(to.searchParams.get('scope'),'openid')
  assert.equal(to.searchParams.get('redirect_uri'),site+'/api/back')
  assert.equal(to.searchParams.get('prompt'),'select_account')
  assert.deepEqual([asked[0][0],asked[0][1].client_secret,asked[0][1].code],['https://oauth2.googleapis.com/token','secret','c'])
  assert.equal(back.status,302)
  assert.equal(back.headers.get('location'),site+'/#cloud')
  await put(env,cookie,{base:'',next:token(1),data:journey(1)})
  assert.ok(!JSON.stringify(env.DB.rows()).includes('110001'),'the number of the account is in the database')
  assert.ok(!cookie.includes('110001'))
  for (const c of cookies(back)) assert.match(c,/^__Host-.*; Path=\/; .*HttpOnly; Secure; SameSite=Lax$/)
})
test('a sign-in that Google did not answer for this visit is refused',async()=>{
  const env=settings()
  for (const [why,change] of Object.entries({audience:{aud:'other'},issuer:{iss:'https://evil.test'},late:{exp:Date.now()/1000-1},replay:{nonce:'old'},nobody:{sub:undefined}})) {
    const {back}=await login(env,'110001',change)
    assert.equal(back.headers.get('location'),site+'/#cloud-no',why)
    assert.ok(!jar(back).includes('__Host-tianji='),why)
  }
  const go=await ask(env,'/api/login'), state=new URL(go.headers.get('location')).searchParams.get('state')
  google({})
  for (const [path,cookie] of [['/api/back?code=c&state=wrong',jar(go)],['/api/back?code=c&state='+state,''],['/api/back?error=access_denied&state='+state,jar(go)],['/api/back','']])
    assert.equal((await ask(env,path,{cookie})).headers.get('location'),site+'/#cloud-no',path)
  // Somebody on the way back from Google must land in the game, whatever happened there.
  for (const trouble of [async()=>new Response('no',{status:400}),async()=>{ throw Error('offline') },async()=>Response.json({}),async()=>Response.json({id_token:'x.%%.x'})]) {
    globalThis.fetch=trouble
    assert.equal((await ask(env,'/api/back?code=c&state='+state,{cookie:jar(go)})).headers.get('location'),site+'/#cloud-no',String(trouble))
  }
})
test('a journey comes back on a second device, and an old version never replaces a newer one',async()=>{
  const env=settings(), a=(await login(env)).cookie, b=(await login(env)).cookie
  assert.equal((await load(env,a)).version,'')
  assert.equal((await put(env,a,{base:'',next:token(1),data:journey(1)})).status,200)
  const seen=await load(env,b)
  assert.deepEqual([seen.version,seen.data,seen.previous],[token(1),journey(1),null])
  assert.ok(Math.abs(seen.updated-Date.now())<5000)
  assert.equal((await put(env,b,{base:token(1),next:token(2),data:journey(2)})).status,200)
  assert.equal((await put(env,a,{base:token(1),next:token(3),data:journey(3)})).status,409)
  assert.equal((await put(env,a,{base:'',next:token(3),data:journey(3)})).status,409)
  assert.equal((await load(env,a)).data,journey(2))
  const other=(await login(env,'220002')).cookie, theirs=await load(env,other)
  assert.notEqual(theirs.who,seen.who)
  assert.equal(theirs.version,'','one account reads the journey of another')
})
test('every device can learn which of its own saves arrived last, even after another device went on',async()=>{
  // A page that is being closed sends its journey and never hears the answer.
  const env=settings(), phone=(await login(env)).cookie, desk=(await login(env)).cookie
  assert.equal((await load(env,phone)).mine,null)
  await put(env,phone,{base:'',next:token(1),data:journey(1)})
  await put(env,phone,{base:token(1),next:token(2),data:journey(2)})
  for (let i=3;i<60;i++) await put(env,desk,{base:token(i-1),next:token(i),data:journey(i)})
  assert.deepEqual([(await load(env,phone)).mine,(await load(env,desk)).mine,(await load(env,phone)).version],[token(2),token(59),token(59)])
  // Signing in again and again must not let the row grow without end.
  for (let i=60;i<200;i++) await put(env,(await login(env)).cookie,{base:token(i-1),next:token(i),data:journey(i)})
  assert.ok(env.DB.rows()[0].seen.length<2200)
  assert.equal((await load(env,phone)).version,token(199))
})
test('the journey that was replaced stays until the next replacement',async()=>{
  const env=settings(), {cookie}=await login(env), now=async()=>{ const {data,previous}=await load(env,cookie); return [data,previous] }
  await put(env,cookie,{base:'',next:token(1),data:journey(1)})
  await put(env,cookie,{base:token(1),next:token(2),data:journey(2),keep:true})
  assert.deepEqual(await now(),[journey(2),journey(1)])
  await put(env,cookie,{base:token(2),next:token(3),data:journey(3)})
  assert.deepEqual(await now(),[journey(3),journey(1)],'an ordinary save pushed it out')
  await put(env,cookie,{base:token(3),next:token(4),previous:journey(9)})
  assert.deepEqual(await now(),[journey(3),journey(9)])
})
test('a deleted journey is gone, and a device that still holds an old version cannot bring it back',async()=>{
  const env=settings(), a=(await login(env)).cookie, b=(await login(env)).cookie
  await put(env,a,{base:'',next:token(1),data:journey(1)})
  const gone=await ask(env,'/api/save',{method:'DELETE',cookie:a})
  assert.equal(gone.status,200)
  assert.match(cookies(gone)[0],/^__Host-tianji=; .*Max-Age=0/)
  assert.equal(env.DB.rows().length,0)
  assert.equal((await put(env,b,{base:token(1),next:token(2),data:journey(2)})).status,410)
  assert.equal(env.DB.rows().length,0)
})
test('strangers, other sites and spoiled bodies are refused',async()=>{
  const env=settings(), {cookie}=await login(env), good={base:'',next:token(1),data:journey(1)}
  const [name,value]=cookie.split('; ').find(c=>c.startsWith('__Host-tianji=')).split('='), [player,device,until,mark]=value.split('.'), flip=x=>(x[0]==='A'?'B':'A')+x.slice(1)
  for (const [why,c] of Object.entries({none:'',other:`${name}=${flip(player)}.${device}.${until}.${mark}`,longer:`${name}=${player}.${device}.${Number(until)+1}.${mark}`,forged:`${name}=${player}.${device}.${until}.${flip(mark)}`,junk:name+'=%%%'})) {
    assert.equal((await put(env,c,good)).status,401,why)
    assert.equal((await load(env,c)).who,null,why)
  }
  for (const origin of ['https://evil.test','null','']) for (const [method,path] of [['PUT','/api/save'],['DELETE','/api/save'],['POST','/api/logout']])
    assert.equal((await ask(env,path,{method,cookie,origin,body:method==='PUT'?good:undefined})).status,403,method+' from '+origin)
  for (const body of ['{',{},{...good,next:'x'},{...good,base:5},{...good,data:5},{...good,data:'[]'},{base:'',next:token(1)},{base:'',next:token(1),previous:journey(1)}])
    assert.equal((await put(env,cookie,body)).status,400,JSON.stringify(body))
  assert.equal((await put(env,cookie,{...good,data:journey(1,{x:'長'.repeat(120000)})})).status,413)
  assert.equal(env.DB.rows().length,0)
  for (const [method,path] of [['GET','/api/vault'],['GET','/api/'],['POST','/api/save'],['GET','/api/logout']]) assert.equal((await ask(env,path,{method,cookie})).status,404)
})
test('a sign-in ends after 180 days without play and is renewed by playing',async t=>{
  const env=settings(), {cookie}=await login(env), day=864e5, start=Date.now()
  t.mock.timers.enable({apis:['Date'],now:start+20*day})
  assert.equal(cookies(await ask(env,'/api/save',{cookie})).length,0,'a fresh sign-in is renewed at every visit')
  t.mock.timers.setTime(start+100*day)
  const later=jar(await ask(env,'/api/save',{cookie}))
  t.mock.timers.setTime(start+181*day)
  assert.equal((await load(env,cookie)).who,null)
  assert.ok((await load(env,later)).who)
})
test('journeys nobody touched for two years are cleared away now and then',async()=>{
  const env=settings(), {cookie}=await login(env)
  await put(env,cookie,{base:'',next:token(1),data:journey(1)})
  env.DB.db.exec('UPDATE saves SET updated=updated-63244800000')
  for (let i=0;i<400 && env.DB.rows().some(r=>r.version===token(1));i++) await put(env,(await login(env,'3000'+i)).cookie,{base:'',next:token(2),data:journey(2)})
  assert.ok(!env.DB.rows().some(r=>r.version===token(1)),'an abandoned journey stays for ever')
  assert.ok(env.DB.rows().length>0)
})
test('without its settings the server says closed, and tells when only the button is hidden',async()=>{
  for (const missing of ['DB','GOOGLE_ID','GOOGLE_SECRET','CLOUD_KEY']) {
    const env=settings({[missing]:undefined}), r=await ask(env,'/api/save')
    assert.deepEqual([r.status,await r.json()],[200,{open:false,ready:false}],missing)
    assert.equal((await ask(env,'/api/login')).status,503)
  }
  assert.deepEqual(await load(settings({CLOUD_KEY:'short'}),''),{open:false,ready:false},'a key that can be guessed is accepted')
  assert.deepEqual(await load(settings({CLOUD_OPEN:undefined}),''),{open:false,ready:true,who:null})
  assert.deepEqual(await load(settings(),''),{open:true,ready:true,who:null})
})
test('a broken database is an error for this request and tells nothing about it',async()=>{
  const env=settings(), {cookie}=await login(env)
  env.DB.prepare=()=>{ throw Error('secret detail') }
  const r=await ask(env,'/api/save',{cookie})
  assert.equal(r.status,500)
  assert.ok(!(await r.text()).includes('detail'))
  for (const r2 of [r,await ask(env,'/api/none')]) assert.deepEqual([r2.headers.get('cache-control'),r2.headers.get('x-content-type-options')],['no-store','nosniff'])
})
