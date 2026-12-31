// Six original tunes for 照夜行. Every note is written here and every sound is computed while playing:
// no samples, no recordings and no existing melodies.
const midi=n=>{const m=/^([A-G])([#b]?)(\d)$/.exec(n);if(!m)throw Error('Bad note '+n);return 12*(+m[3]+1)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)}
const hz=m=>440*2**((m-69)/12)
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
// "~" slides into the note, "^" adds a grace note, "*" is a fast repeated pluck, "-" rests.
function tune(text,bars){
  let at=0;const out=[]
  for(const word of text.replaceAll('|',' ').trim().split(/\s+/)){
    const [,orn,name,len]=/^([~^*]?)([A-G][#b]?\d|-):([\d.]+)$/.exec(word)||(()=>{throw Error('Bad word '+word)})()
    if(name!=='-')out.push({at,d:+len,m:midi(name),orn})
    at+=+len
  }
  if(Math.abs(at-bars*4)>1e-6)throw Error('Expected '+bars*4+' beats, got '+at)
  return out
}
function rig(ctx,seed=7){
  const out=ctx.createGain(),door=ctx.createGain(),limit=ctx.createDynamicsCompressor(),dry=ctx.createGain(),wet=ctx.createGain(),hall=ctx.createConvolver()
  Object.assign(limit.threshold,{value:-9});limit.ratio.value=10;limit.attack.value=.004;limit.release.value=.18
  const rand=rng(seed),n=Math.floor(ctx.sampleRate*2.6),ir=ctx.createBuffer(2,n,ctx.sampleRate)
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let low=0;for(let i=0;i<n;i++){const k=i/n;low+=(rand()*2-1-low)*(.55-.4*k);d[i]=low*(1-k)**2.6*Math.min(1,i/400)}}
  hall.buffer=ir;wet.gain.value=.55
  dry.connect(limit);wet.connect(hall).connect(limit);limit.connect(out).connect(door).connect(ctx.destination)
  const noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),nd=noise.getChannelData(0)
  for(let i=0;i<nd.length;i++)nd[i]=rand()*2-1
  return {ctx,out,door,dry,wet,noise,rand,strings:new Map(),buses:new Map()}
}
// Notes that sit in the same place share one panner and one reverb send.
const send=(r,node,pan=0,wet=.35)=>{
  const id=pan+'/'+wet;let bus=r.buses.get(id)
  if(!bus){bus=r.ctx.createStereoPanner();bus.pan.value=pan;const w=r.ctx.createGain();w.gain.value=wet;bus.connect(r.dry);bus.connect(w).connect(r.wet);r.buses.set(id,bus)}
  node.connect(bus)
}
// Plucked string: a tuned delay line fed by a short burst (Karplus-Strong with a tuning all-pass).
// Played with the fingertip near the middle of the string, so the attack is round and overtones fade first.
const touch={lp:.3,low:.2,pos:.21,cut:2900,ms:4}
function filter(y,sr,type,f,q,db=0){
  const w=2*Math.PI*f/sr,al=Math.sin(w)/(2*q),c=Math.cos(w),A=10**(db/40)
  const [b0,b1,b2,a0,a1,a2]=type==='low'?[(1-c)/2,1-c,(1-c)/2,1+al,-2*c,1-al]:[1+al*A,-2*c,1-al*A,1+al/A,-2*c,1-al/A]
  let x1=0,x2=0,y1=0,y2=0
  for(let i=0;i<y.length;i++){const x=y[i],v=(b0*x+b1*x1+b2*x2-a1*y1-a2*y2)/a0;x2=x1;x1=x;y2=y1;y1=v;y[i]=v}
}
function string(r,m,soft){
  const id=m+'/'+soft;if(r.strings.has(id))return r.strings.get(id)
  const T=touch,sr=r.ctx.sampleRate,f=hz(m),w=2*Math.PI*f/sr,ring=7.5-(m-36)*.06,len=Math.floor(sr*Math.min(4.2,ring))
  const s=.5*Math.min(1,900/f)**1.5
  let N=Math.floor(sr/f-s),frac=sr/f-s-N;if(frac<.1){N--;frac++}
  // The averaging loss at the fundamental is given back, so the overtones fade first and the note still rings.
  const loss=Math.sqrt((1-s)**2+s*s+2*s*(1-s)*Math.cos(w))
  const c=(1-frac)/(1+frac),g=Math.min(.99996,.001**(1/(f*ring))/loss),rand=rng(m*97+(soft?1:0)),buf=r.ctx.createBuffer(1,len,sr),y=buf.getChannelData(0)
  const burst=new Float32Array(N),k=soft?T.low:T.lp;let lp=0,lp2=0,mean=0
  for(let i=0;i<N;i++){lp+=(rand()*2-1-lp)*k;lp2+=(lp-lp2)*Math.min(1,k*2.2);burst[i]=lp2}
  const pos=Math.max(1,Math.floor(N*T.pos));for(let i=N-1;i>=pos;i--)burst[i]-=burst[i-pos]*.8
  for(const v of burst)mean+=v/N
  let x1=0,y1=0
  for(let i=0;i<len;i++){
    const a=i>=N?y[i-N]:0,b=i>N?y[i-N-1]:0,x=g*((1-s)*a+s*b),ap=c*x+x1-c*y1
    x1=x;y1=ap;y[i]=(i<N?burst[i]-mean:0)+ap
  }
  filter(y,sr,'low',Math.max(T.cut,f*2.2),.6);filter(y,sr,'peak',230,.9,3)
  const on=sr*T.ms/1000;for(let i=0;i<on;i++)y[i]*=.5-.5*Math.cos(Math.PI*i/on)
  let e=0,p=0;const z=Math.floor(sr*.3);for(let i=0;i<z;i++){e+=y[i]*y[i];p=Math.max(p,Math.abs(y[i]))}
  const scale=Math.min(.17/Math.sqrt(e/z),1/p)
  const tail=Math.floor(sr*.25);for(let i=0;i<len;i++)y[i]*=Math.min(1,(len-i)/tail)*scale
  r.strings.set(id,buf);return buf
}
const env=(r,t,pairs)=>{const g=r.ctx.createGain();g.gain.setValueAtTime(.0001,t);for(const [dt,v] of pairs)g.gain.linearRampToValueAtTime(Math.max(.0001,v),t+dt);return g}
const fall=(r,t,v,d)=>{const g=r.ctx.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+d);return g}
const hiss=(r,t,d,type,f,q=1)=>{const n=r.ctx.createBufferSource(),b=r.ctx.createBiquadFilter();n.buffer=r.noise;n.loop=true;b.type=type;b.frequency.value=f;b.Q.value=q;n.connect(b);n.start(t,r.rand());n.stop(t+d+.05);return b}
const inst={
  zither(r,t,m,d,v,o={}){
    if(o.orn==='*'){const n=Math.max(2,Math.round(d/.11));for(let i=0;i<n;i++)inst.zither(r,t+i*d/n,m,.1,v*(.36+.3*i/n)*(i%2?.85:1),{...o,orn:''});return}
    if(o.orn==='^')inst.zither(r,t-.07,m+(o.up??2),.07,v*.5,{...o,orn:''})
    const src=r.ctx.createBufferSource(),g=r.ctx.createGain();src.buffer=string(r,m,o.soft)
    if(o.orn==='~'){src.playbackRate.setValueAtTime(2**(-2/12),t);src.playbackRate.setValueAtTime(2**(-2/12),t+.05);src.playbackRate.linearRampToValueAtTime(1,t+.17)}
    if(d>.9){const l=r.ctx.createOscillator(),a=env(r,t,[[.3,.0001],[.7,.0035],[2.2,.0001]]);l.frequency.value=5.2;l.connect(a).connect(src.playbackRate);l.start(t);l.stop(t+2.3)}
    g.gain.setValueAtTime(v*.62,t);const end=o.ring?4.2:Math.max(d+.5,.7)
    g.gain.setValueAtTime(v*.62,t+end*.6);g.gain.linearRampToValueAtTime(.0001,t+end)
    src.connect(g);send(r,g,o.pan??-.18,o.wet??.3);src.start(t);src.stop(t+end+.02)
  },
  flute(r,t,m,d,v,o={}){
    if(o.orn==='^'){inst.flute(r,t,m+2,.09,v*.7,{...o,orn:''});t+=.09;d-=.09}
    const f=hz(m),long=Math.max(.12,d*.96),g=env(r,t,[[.05,v*.12],[Math.max(.06,long*.5),v*.15],[long,v*.11],[long+.13,.0001]])
    const l=r.ctx.createOscillator(),depth=env(r,t,[[.28,.0001],[.6,d>.7?14:5],[long,d>.7?18:5]]);l.frequency.value=4.9;l.connect(depth);l.start(t);l.stop(t+long+.2)
    for(const [k,a] of [[1,1],[2,.3],[3,.11],[4,.04]]){
      const w=r.ctx.createOscillator(),a1=r.ctx.createGain();a1.gain.value=a;const from=o.orn==='~'?2**(-2/12):o.low?1:.992
      w.frequency.setValueAtTime(f*k*from,t);w.frequency.linearRampToValueAtTime(f*k,t+(o.orn==='~'?.16:.035));depth.connect(w.detune);w.connect(a1).connect(g);w.start(t);w.stop(t+long+.2)
    }
    const air=r.ctx.createGain();air.gain.value=o.low?.22:.14;hiss(r,t,long+.15,'bandpass',f*2,1.4).connect(air).connect(g);send(r,g,o.pan??.15,o.wet??.5)
  },
  bow(r,t,m,d,v,o={}){
    const f=hz(m),long=Math.max(.1,d*.98),g=env(r,t,[[.045,v*.1],[Math.max(.06,long*.6),v*.125],[long,v*.09],[long+.09,.0001]]),w=r.ctx.createOscillator()
    w.type='sawtooth';w.frequency.setValueAtTime(o.from?hz(o.from):f*.97,t);w.frequency.exponentialRampToValueAtTime(f,t+(o.from?.075:.05))
    const l=r.ctx.createOscillator(),depth=env(r,t,[[.12,.0001],[.3,d>.5?20:8],[long,d>.5?24:8]]);l.frequency.value=5.7;l.connect(depth).connect(w.detune);l.start(t);l.stop(t+long+.15)
    let node=w;for(const [type,fr,q,gain] of [['peaking',430,1.2,5],['peaking',1100,1.6,2],['lowpass',2300,.5,0]]){const b=r.ctx.createBiquadFilter();b.type=type;b.frequency.value=fr;b.Q.value=q;b.gain.value=gain;node.connect(b);node=b}
    node.connect(g);send(r,g,o.pan??.1,.42);w.start(t);w.stop(t+long+.15)
  },
  pad(r,t,m,d,v){
    const g=env(r,t,[[Math.min(1.1,d*.4),v*.045],[d*.85,v*.04],[d+.9,.0001]]),b=r.ctx.createBiquadFilter();b.type='lowpass';b.frequency.value=950
    for(const c of [-6,5]){const w=r.ctx.createOscillator();w.type='triangle';w.frequency.value=hz(m);w.detune.value=c;w.connect(b);w.start(t);w.stop(t+d+1)}
    b.connect(g);send(r,g,0,.6)
  },
  bell(r,t,m,d,v,o={}){for(const [k,a,x] of [[1,1,3.4],[2,.5,2.4],[2.76,.32,1.7],[5.4,.13,.8]]){const w=r.ctx.createOscillator(),g=fall(r,t,v*.1*a,x);w.frequency.value=hz(m)*k;w.connect(g);send(r,g,o.pan??.35,.7);w.start(t);w.stop(t+x+.05)}},
  drum(r,t,_,d,v){const w=r.ctx.createOscillator(),g=fall(r,t,v*.78,.75);w.frequency.setValueAtTime(138,t);w.frequency.exponentialRampToValueAtTime(54,t+.13);w.connect(g);send(r,g,0,.22);w.start(t);w.stop(t+.8);const s=fall(r,t,v*.28,.06);hiss(r,t,.07,'lowpass',900).connect(s);send(r,s,0,.2)},
  tom(r,t,_,d,v,o={}){const w=r.ctx.createOscillator(),g=fall(r,t,v*.34,.2);w.type='triangle';w.frequency.setValueAtTime(330,t);w.frequency.exponentialRampToValueAtTime(196,t+.06);w.connect(g);send(r,g,o.pan??-.3,.25);w.start(t);w.stop(t+.25);const s=fall(r,t,v*.16,.05);hiss(r,t,.06,'bandpass',1700,.8).connect(s);send(r,s,o.pan??-.3,.25)},
  wood(r,t,_,d,v,o={}){const w=r.ctx.createOscillator(),g=fall(r,t,v*.13,.075);w.frequency.value=o.high?1240:930;w.connect(g);send(r,g,.4,.3);w.start(t);w.stop(t+.1)},
  brush(r,t,_,d,v){const g=fall(r,t,v*.05,.07);hiss(r,t,.08,'highpass',6500).connect(g);send(r,g,.3,.2)},
  cymbal(r,t,_,d,v){const g=fall(r,t,v*.17,1.3);hiss(r,t,1.35,'highpass',5200).connect(g);send(r,g,.3,.35)},
  gong(r,t,_,d,v){for(const [k,a] of [[1,1],[1.48,.7],[1.93,.55],[2.62,.4],[3.41,.22]]){const w=r.ctx.createOscillator(),g=fall(r,t,v*.13*a,4/k**.5);w.frequency.setValueAtTime(98*k*1.03,t);w.frequency.exponentialRampToValueAtTime(98*k,t+.6);w.connect(g);send(r,g,-.1,.5);w.start(t);w.stop(t+4.1)}},
}
const chord=(...n)=>n.map(midi)
const add=(list,name,notes,start,v,o={})=>{for(const n of notes)list.push({i:name,at:start+n.at,d:n.d,m:n.m,v,o:{...o,orn:n.orn}})}

export const pieces={
  home:{ // 《展卷》首頁
    bpm:58,bars:18,gain:1.12,score(rand,pass){
    const e=[],D=chord('D2','A2','D3','F3','A3'),B=chord('Bb1','F2','Bb2','D3','F3'),F=chord('F2','C3','F3','A3','C4'),G=chord('G2','D3','G3','Bb3','D4'),C=chord('C2','G2','C3','E3','G3')
    const plan=[D,D,F,G,D,B,F,D,B,G,C,D,F,G,B,D,D,D]
    plan.forEach((c,b)=>{
      for(const m of c.slice(1,4))e.push({i:'pad',at:b*4,d:4,m,v:b>1?.8:.6})
      const steps=b<4?[[0,0],[2.5,1]]:b>15?[[0,0],[2,2]]:[[0,0],[1,1],[1.5,2],[2.5,3],[3,4]]
      for(const [t,k] of steps)if(t===0||rand()<.88)e.push({i:'zither',at:b*4+t,d:2,m:c[k],v:t?.36:.62,o:{soft:true,ring:true,pan:-.25,wet:.4}})
    })
    add(e,'zither',tune('D4:1 A4:1 ~D5:2 | F4:1 G4:1 ^A4:2 | C5:1 A4:.5 G4:.5 F4:2 | G4:1 ~D4:3',4),0,.55,{ring:true,wet:.45})
    add(e,'flute',tune('~A4:3 C5:1 | D5:2 C5:.5 A4:.5 G4:1 | A4:1 F4:1 ^G4:2 | D4:3.5 -:.5 | F4:1 G4:1 A4:1.5 C5:.5 | ~D5:3 F5:1 | G5:1 F5:.5 D5:.5 C5:1 A4:1 | ^D5:3.5 -:.5 | C5:1.5 D5:.5 A4:2 | G4:1 A4:.5 G4:.5 F4:2 | D4:1 F4:1 G4:1 C4:1 | ~D4:4',12),16,1,{low:true})
    if(pass%2)add(e,'zither',tune('-:2 D5:.5 F5:.5 A5:1 | -:4 | -:2 C5:.5 F5:.5 A5:1 | -:4 | -:4 | -:2 Bb4:.5 D5:.5 G5:1 | -:4 | -:1 A5:.5 F5:.5 D5:2',8),16,.3,{ring:true,pan:.3})
    for(const [b,n] of [[0,'D6'],[4,'A5'],[8,'F5'],[12,'C6'],[16,'D5'],[17,'A5']])e.push({i:'bell',at:b*4+(b>15?1:0),d:3,m:midi(n),v:.55})
    return e}},
  village:{ // 《棲霞晨市》村落、水鄉
    bpm:94,bars:26,gain:1.2,score(rand,pass){
    const e=[],G=chord('G2','D3','G3','B3','D4'),E=chord('E2','B2','E3','G3','B3'),D=chord('D2','A2','D3','A3','D4'),C=chord('C2','G2','C3','E3','G3')
    const A=[G,G,E,D,C,G,D,G],B=[E,D,G,D,E,C,D,G],plan=[G,C,...A,...B,...A]
    plan.forEach((c,b)=>{
      const fig=b%4===3?[[0,0],[1,2],[2,3],[3,4]]:[[0,0],[.5,2],[1,3],[1.5,4],[2,1],[2.5,3],[3,4],[3.5,2]]
      for(const [t,k] of fig)if(t%2===0||rand()<.92)e.push({i:'zither',at:b*4+t,d:1.2,m:c[k],v:t===0?.5:t===2?.4:.27,o:{soft:true,pan:-.35}})
      if(b>1){for(const t of [1,2.5,3])e.push({i:'wood',at:b*4+t,d:.1,m:0,v:t===2.5?.55:.8,o:{high:t===3}});for(const t of [.5,1.5,2,3.5])e.push({i:'brush',at:b*4+t,d:.1,m:0,v:.8})}
      if(b>17)for(const m of c.slice(2,5))e.push({i:'pad',at:b*4,d:4,m:m+12,v:.45})
      if(b>1&&b%8===2)e.push({i:'drum',at:b*4,d:1,m:0,v:.28})
    })
    const a='D5:1 E5:.5 G5:.5 ^B5:1 A5:1 | G5:1.5 E5:.5 D5:2 | B4:.5 D5:.5 E5:1 G5:.5 A5:.5 E5:1 | ~D5:3 -:1 | E5:1 G5:1 A5:.5 B5:.5 ^D6:1 | B5:1.5 A5:.5 G5:1 E5:1 | A4:.5 B4:.5 D5:1 E5:.5 D5:.5 B4:1 | G4:3 -:1'
    const lead=pass%2?'zither':'flute'
    add(e,lead,tune(a,8),8,lead==='flute'?.95:.62,lead==='flute'?{}:{pan:.15})
    add(e,'zither',tune('E5:.5 E5:.5 G5:1 E5:.5 D5:.5 B4:1 | A4:1 B4:.5 D5:.5 *B4:2 | G4:.5 A4:.5 B4:1 D5:1 E5:1 | ~A5:2 G5:.5 E5:.5 D5:1 | B5:1 A5:.5 G5:.5 A5:1 E5:1 | G5:.5 E5:.5 D5:1 *E5:2 | D5:.5 B4:.5 A4:1 B4:.5 D5:.5 A4:1 | ^G4:3 -:1',8),40,.6,{pan:.12})
    add(e,'flute',tune('-:4 | -:2 D6:1 B5:1 | -:4 | -:2 A5:2 | -:4 | -:2 B5:1 G5:1 | -:4 | -:1 D5:.5 E5:.5 G5:1 A5:1',8),40,.5,{pan:.35})
    add(e,'flute',tune(a,8),72,1)
    add(e,'zither',tune('-:2 G4:.5 B4:.5 D5:1 | -:2 B4:.5 A4:.5 G4:1 | -:2 E4:.5 G4:.5 B4:1 | A4:.5 D5:.5 E5:.5 A5:.5 D5:1 -:1 | -:2 E4:.5 G4:.5 C5:1 | -:2 D5:.5 B4:.5 G4:1 | -:2 A4:.5 D5:.5 E5:1 | B4:.5 D5:.5 G5:.5 B5:.5 ~D6:2',8),72,.42,{pan:.3})
    return e}},
  battle:{ // 《鏡鋒》戰鬥
    bpm:148,bars:40,gain:.74,score(rand,pass){
    const e=[],A=chord('A1','E2','A2'),F=chord('F1','C2','F2'),C=chord('C2','G2','C3'),G=chord('G1','D2','G2'),E=chord('E1','B1','E2'),D=chord('D2','A2','D3')
    const a=[A,A,F,A,C,G,E,A],b=[D,A,F,A,C,F,G,A],plan=[A,A,A,E,...a,...a,...b,A,F,G,E,...a]
    const riff=[0,0,3,0,5,0,7,5], calm=n=>n>=28&&n<32
    plan.forEach((c,n)=>{
      const at=n*4,quiet=calm(n)
      for(const [t,v] of [[0,1],[1.5,.72],[3,.82]])if(!quiet||t===0)e.push({i:'drum',at:at+t,d:1,m:0,v:quiet?.6:v})
      if(n>1&&!quiet)for(let k=0;k<8;k++){const on=[0,3,6].includes(k);if(on||rand()<.7)e.push({i:'tom',at:at+k/2,d:.2,m:0,v:on?.62:.3,o:{pan:k%2?-.35:.25}})}
      if(n%4===3)for(let k=0;k<6;k++)e.push({i:'tom',at:at+2.5+k/4,d:.2,m:0,v:.35+.1*k,o:{pan:-.4+.15*k}})
      if(!quiet)for(const t of [1,3])e.push({i:'brush',at:at+t,d:.1,m:0,v:1.3})
      for(const [t,k] of [[0,0],[1.5,2],[3,1]])e.push({i:'zither',at:at+t,d:1,m:c[k]+12*(c[k]<33),v:.62,o:{soft:true,pan:0,wet:.12}})
      const root=c[0]%12,base=57+((root-9)+12)%12-(((root-9)+12)%12>7?12:0)
      const pent=[57,60,62,64,67,69,72],near=m=>pent.reduce((x,y)=>Math.abs(y-m)<Math.abs(x-m)?y:x)
      riff.forEach((s,k)=>{if(!quiet||k%2===0)e.push({i:'zither',at:at+k/2,d:.4,m:near(base+s),v:(k%3===0?.4:.26)*(quiet?.8:1),o:{pan:-.4,wet:.15}})})
    })
    for(const n of [0,4,20,32])e.push({i:n%16===4?'cymbal':'gong',at:n*4,d:2,m:0,v:n?.7:.95},{i:'cymbal',at:n*4,d:1,m:0,v:.7})
    const one=tune('A4:1.5 C5:.5 D5:1 E5:1 | G5:1 E5:.5 D5:.5 E5:2 | D5:.5 E5:.5 D5:.5 C5:.5 A4:1 G4:1 | A4:3 -:1 | C5:1 D5:.5 E5:.5 G5:1 A5:1 | G5:.5 A5:.5 G5:.5 E5:.5 D5:2 | E5:1 C5:.5 D5:.5 E5:.5 G5:.5 D5:1 | A4:3.5 -:.5',8)
    const bow=(start,v,up=0)=>one.forEach((n,i)=>e.push({i:'bow',at:start+n.at,d:n.d,m:n.m+up,v,o:{from:i&&n.at-one[i-1].at-one[i-1].d<.01?one[i-1].m+up:0}}))
    bow(16,1.05);bow(48,1.05);add(e,'flute',one.map(n=>({...n,m:n.m+12})),48,.55,{pan:.4})
    add(e,'flute',tune('D5:.5 E5:.5 G5:1 A5:2 | C6:1 A5:.5 G5:.5 ^A5:2 | G5:.5 A5:.5 C6:1 D6:1 C6:1 | A5:3 -:1 | ^E6:1 D6:.5 C6:.5 A5:1 G5:1 | A5:.5 G5:.5 E5:1 G5:2 | D5:.5 E5:.5 G5:.5 A5:.5 C6:.5 A5:.5 G5:.5 E5:.5 | ~A5:3.5 -:.5',8),80,1.15)
    add(e,'zither',tune('*A4:2 *E5:2 | *A4:2 *C5:2 | *F4:2 *C5:2 | *E5:4 | *G4:2 *E5:2 | *A4:2 *C5:2 | *D5:2 *G4:2 | *A4:4',8),80,.42,{pan:.3})
    add(e,'zither',tune('~E5:2 D5:1 C5:1 | A4:2 C5:2 | ~D5:2 E5:.5 D5:.5 B4:1 | *E5:4',4),112,.62,{pan:.1,wet:.45,ring:true})
    bow(128,1.1);add(e,'zither',one.map(n=>({...n,m:n.m+(pass%2?12:0),orn:n.d>=1.5?'*':n.orn})),128,.5,{pan:-.1})
    return e}},
  valley:{ // 《空谷》山林、谷地
    bpm:63,bars:20,gain:1.15,score(rand,pass){
    const e=[],E=chord('E2','B2','E3','G3','B3'),C=chord('C2','G2','C3','E3','G3'),G=chord('G2','D3','G3','B3','D4'),D=chord('D2','A2','D3','A3','D4'),A=chord('A1','E2','A2','E3','G3')
    const plan=[E,E,C,G,E,C,G,D,A,C,D,E,C,G,A,D,E,C,D,E]
    plan.forEach((c,b)=>{
      for(const m of c.slice(1,4))e.push({i:'pad',at:b*4,d:4,m,v:.75})
      for(const [t,k] of b%2?[[0,0],[2.5,2]]:[[0,0],[1.5,1],[3,3]])if(t===0||rand()<.85)e.push({i:'zither',at:b*4+t,d:2,m:c[k],v:t?.32:.55,o:{soft:true,ring:true,pan:-.25,wet:.5}})
      if(b%4===1)for(const [t,h] of [[1,0],[1.75,1]])e.push({i:'wood',at:b*4+t,d:.1,m:0,v:.4,o:{high:!!h}})
    })
    add(e,'zither',tune('E4:1 B4:1 ~E5:2 | -:2 D5:.5 B4:.5 A4:1 | G4:1 ^B4:3 | A4:1 B4:.5 A4:.5 ~D4:2',4),0,.66,{ring:true,wet:.55})
    add(e,'flute',tune('~B4:3 D5:1 | E5:2.5 -:1.5 | D5:1 B4:1 ^A4:2 | B4:3 -:1 | G4:1 A4:1 B4:2 | ~E5:3 D5:1 | B4:.5 A4:.5 G4:1 A4:2 | E4:3 -:1',8),16,1,{low:true,wet:.7})
    add(e,'zither',tune('G4:1 E5:1 ~D5:2 | B4:1 D5:1 G5:2 | A5:1 G5:.5 E5:.5 D5:2 | ^A4:3 -:1 | B4:1 E5:1 G5:1 B5:1 | ~A5:2 G5:1 E5:1 | D5:1 B4:1 A4:1 G4:1 | ~E4:4',8),48,.78,{ring:true,wet:.55,pan:.12})
    add(e,'flute',tune(pass%2?'-:2 B4:2 | -:4 | -:2 G4:1 A4:1 | -:4 | -:2 E5:2 | -:4 | -:2 A4:2 | B4:3.5 -:.5':'-:4 | -:3 B4:1 | -:4 | -:1 D5:1 ~A4:2 | -:4 | E5:3 -:1 | -:4 | -:1 B4:2.5 -:.5',8),48,.62,{low:true,wet:.8,pan:.35})
    for(const [b,n] of [[2,'B5'],[7,'A5'],[11,'E5'],[15,'D5'],[19,'B5']])e.push({i:'bell',at:b*4+2,d:3,m:midi(n),v:.32})
    return e}},
  snow:{ // 《霜燈》雪地、星空
    bpm:76,bars:22,gain:1.2,score(rand,pass){
    const e=[],B=chord('B1','F#2','B2','D3','F#3'),G=chord('G1','D2','G2','B2','D3'),D=chord('D2','A2','D3','F#3','A3'),A=chord('A1','E2','A2','C#3','E3'),E=chord('E2','B2','E3','G3','B3')
    const plan=[B,B,B,G,D,A,E,G,A,B,G,D,E,B,G,A,D,A,B,G,A,B]
    plan.forEach((c,b)=>{
      for(const m of c.slice(2,5))e.push({i:'pad',at:b*4,d:4,m:m+(m<50?12:0),v:.7})
      for(const [t,k] of [[0,0],[2,1]])e.push({i:'zither',at:b*4+t,d:2,m:c[k],v:t?.3:.48,o:{soft:true,ring:true,pan:-.2,wet:.45}})
      for(const [t,k] of [[.5,2],[1.5,4],[2.5,3],[3.5,4]])if(rand()<(b<2||b>19?.95:.8))e.push({i:'bell',at:b*4+t,d:1,m:c[k]+24,v:.26+.05*rand(),o:{pan:k===4?.4:-.35}})
    })
    add(e,'zither',tune('F#5:2 ~B5:2 | A5:1 F#5:1 D5:2 | E5:1.5 F#5:.5 A5:2 | ~E5:3 -:1 | B4:1 E5:1 G5:1 F#5:1 | D5:1 F#5:1 B5:2 | A5:1 F#5:.5 E5:.5 C#5:2 | B4:3 -:1',8),8,.95,{ring:true,wet:.5,pan:.1})
    add(e,'flute',tune('~D5:3 F#5:1 | A5:2 F#5:1 E5:1 | G5:1 F#5:1 E5:1 B4:1 | D5:3 -:1 | B5:2 A5:1 F#5:1 | ^E5:3 C#5:1 | D5:1 E5:1 F#5:1 A5:1 | ~E5:3.5 -:.5',8),40,.85,{wet:.65})
    if(pass%2)add(e,'zither',tune('-:2 B4:.5 D5:.5 G5:1 | -:4 | -:2 G4:.5 B4:.5 E5:1 | F#5:1 D5:1 B4:2 | -:4 | -:2 A4:.5 C#5:.5 E5:1 | -:4 | -:2 C#5:1 A4:1',8),40,.36,{ring:true,pan:-.3,wet:.5})
    add(e,'zither',tune('F#5:2 ~B5:2 | A5:1 F#5:1 D5:2 | E5:1 C#5:1 A4:2 | ~B4:4',4),72,.9,{ring:true,wet:.55,pan:.1})
    return e}},
  palace:{ // 《九重影》宮殿、地宮
    bpm:60,bars:18,gain:1.1,score(rand,pass){
    const e=[],C=chord('C2','G2','C3','Eb3','G3'),A=chord('Ab1','Eb2','Ab2','C3','Eb3'),F=chord('F1','C2','F2','Ab2','C3'),B=chord('Bb1','F2','Bb2','D3','F3'),G=chord('G1','D2','G2','Bb2','D3')
    const plan=[C,C,C,A,F,G,C,B,A,G,F,C,A,B,C,F,G,C]
    plan.forEach((c,b)=>{
      for(const m of c.slice(1,4))e.push({i:'pad',at:b*4,d:4,m:m+(m<43?12:0),v:.85})
      for(const [t,k] of [[0,0],[1.5,1],[2,2],[3.5,1]])if(t===0||rand()<.85)e.push({i:'zither',at:b*4+t,d:1.5,m:c[k],v:t?.36:.62,o:{soft:true,ring:true,pan:-.15,wet:.4}})
      if(b>1){e.push({i:'drum',at:b*4,d:1,m:0,v:.4});if(b%2)e.push({i:'drum',at:b*4+2.5,d:1,m:0,v:.24},{i:'drum',at:b*4+3,d:1,m:0,v:.3})}
      if(b%2===0)for(const [t,k] of [[1,4],[2.5,3]])e.push({i:'bell',at:b*4+t,d:2,m:c[k]+12,v:.5,o:{pan:t>2?-.35:.35}})
    })
    e.push({i:'gong',at:0,d:4,m:0,v:.55},{i:'gong',at:40,d:4,m:0,v:.42})
    add(e,'bow',tune('C4:2 Eb4:1 F4:1 | G4:3 Eb4:1 | F4:1.5 Eb4:.5 C4:2 | Bb3:1 C4:1 D4:2 | G4:2 Bb4:1 G4:1 | F4:3 D4:1 | Eb4:1 C4:1 Bb3:1 C4:1 | G3:3 -:1',8),8,.95)
    add(e,'zither',tune('F4:.5 Ab4:.5 C5:1 ~Bb4:2 | G4:1 Eb4:1 C4:2 | Eb4:1 Ab4:1 C5:1.5 Bb4:.5 | F4:3 -:1',4),40,.78,{ring:true,wet:.5,pan:.15})
    add(e,'flute',tune('G4:2 ~C5:2 | Ab4:1 G4:.5 F4:.5 C5:2 | Bb4:1 G4:1 D4:2 | C4:3.5 -:.5',4),56,.95,{low:true,wet:.65})
    if(pass%2)add(e,'bow',tune('C3:4 | F3:4 | G3:2 D3:2 | C3:3.5 -:.5',4),56,.6,{pan:-.3})
    return e}},
}
// One time through, in seconds, with a player's small unevenness.
export function notes(piece,rand,pass) {
  const beat=60/piece.bpm
  return piece.score(rand,pass).map(n=>({...n,t:Math.max(0,n.at*beat+(rand()-.5)*.012),s:n.d*beat,v:n.v*(.93+.14*rand())})).sort((x,y)=>x.t-y.t)
}
// The tune of each place, in map order. inn and lantern are the two recorded tracks in sound/.
export const tuneAt=['village','valley','village','snow','snow','village','palace','valley','palace','valley','valley','inn','lantern','valley','valley','village','palace','village','palace','snow','snow','palace','village','snow','snow','snow','village','palace','village','snow']
// Matches the recorded tracks, so the tunes sit under the interface effects.
const level=.42
export function perform(ctx,id) {
  const piece=pieces[id],r=rig(ctx),rand=rng(Date.now()),length=piece.bars*240/piece.bpm
  let pass=0,start=ctx.currentTime+.3,list=notes(piece,rand,pass),k=0
  r.out.gain.setValueAtTime(0,ctx.currentTime)
  r.out.gain.linearRampToValueAtTime(piece.gain*level,ctx.currentTime+.4)
  const tick=()=>{
    for (;;) {
      if (k===list.length) {
        start+=length
        list=notes(piece,rand,++pass)
        k=0
      }
      const n=list[k],at=start+n.t+.08
      if (at>ctx.currentTime+1.4) return
      k++
      // After a stalled page, late notes are dropped instead of sounding all at once.
      if (at>ctx.currentTime) inst[n.i](r,at,n.m,n.s,n.v,n.o)
    }
  }
  tick()
  const timer=setInterval(tick,200)
  return () => {
    clearInterval(timer)
    r.door.gain.setTargetAtTime(0,ctx.currentTime,.25)
    setTimeout(()=>r.door.disconnect(),1500)
  }
}
// Sounds of a fight, made like the tunes and soft on top. They answer at once, end within about a second and take their
// notes from the scale of 《鏡鋒》, so they fit any bar of it. at, d: seconds; v: loudness; f to g: a gliding pitch in Hz.
const air=(at,d,v,f,g,a=.04,type='bandpass')=>({i:'air',at,d,v,f,g,a,type})
const thump=(at,d,v,f,g)=>({i:'tone',at,d,v,f,g,a:.008})
const drop=(at,v,f)=>({i:'tone',at,d:.09,v,f,g:f*1.7,a:.012})
const chime=(at,d,v,name,stone=false)=>({i:'chime',at,d,v,m:midi(name),stone})
const row=(names,at,gap,d,v,stone)=>names.split(' ').map((n,k)=>chime(at+k*gap,d,v*(1-k*.08),n,stone))
export const effects={
  // Setting off, and the change of companions.
  dash:[air(0,.24,.3,380,1100,.07)],
  rise:[air(0,.4,.26,260,1000,.16),chime(.02,.5,.05,'A4'),chime(.14,.5,.05,'E5')],
  relay:[air(0,.3,.3,900,280,.05),air(.2,.34,.26,300,1000,.14),chime(.02,.6,.07,'E5'),chime(.2,.7,.08,'A5')],
  land:[thump(0,.16,.26,150,70),thump(0,.09,.09,380,220),air(0,.24,.3,700,380,.015)],
  // One for each colour in `inks` in motion.mjs.
  fire:[air(0,.75,.75,240,620,.07,'lowpass'),air(.05,.6,.24,700,1500,.12),thump(0,.35,.42,120,48),
    ...[.12,.19,.27,.33,.44].map((at,k)=>air(at,.035,.3-k*.04,1500+k%3*300,1200,.006))],
  water:[air(0,.5,.6,1300,420,.02),air(.03,.7,.3,500,260,.08,'lowpass'),thump(0,.2,.34,140,66),
    ...[[.07,520],[.14,690],[.2,440],[.29,800],[.38,590]].map(([at,f],k)=>drop(at,.13-k*.015,f))],
  bolt:[...[0,.028,.05,.085,.13,.19].map((at,k)=>air(at,.05,.62-k*.08,1900-k*150,1100,.004)),
    air(.02,.95,.8,170,80,.03,'lowpass'),thump(0,.4,.42,130,42)],
  leaf:[air(0,.42,.36,1700,900,.05),...row('E5 G5 A5',.01,.07,.5,.13),thump(0,.16,.26,140,70)],
  gold:[thump(0,.26,.46,150,58),air(0,.16,.4,900,400,.008),chime(.01,.9,.17,'A4',true),chime(.02,.8,.1,'E5',true)],
  spirit:[thump(0,.3,.38,130,52),air(0,.6,.24,500,1400,.14),...row('A4 C5 E5 A5',0,.045,.95,.12)],
  star:[...[0,.075,.15].map((at,k)=>air(at,.15,.6-k*.06,1250-k*130,480,.02)),thump(.01,.28,.44,135,50),chime(.16,.8,.09,'D5',true)],
  blossom:[thump(0,.18,.28,140,66),air(0,.5,.16,1100,1700,.12),...row('E6 D6 C6 A5 G5',0,.065,.6,.13)],
  moon:[thump(0,.26,.3,110,52),air(0,.8,.14,420,700,.25),chime(0,1.2,.16,'A4'),chime(.09,1.15,.14,'E5'),chime(.18,1.05,.11,'A5')],
  silk:[air(0,.36,.34,800,1900,.05),thump(.02,.2,.34,140,62),...row('A4 C5 D5 E5 G5 A5',0,.034,.5,.12)],
  jade:[thump(0,.42,.52,105,44),air(0,.3,.4,420,180,.012,'lowpass'),chime(.01,.9,.17,'G4',true),chime(.05,.8,.11,'D5',true)],
  // What a move brings besides the blow.
  heal:[air(0,.8,.1,600,1200,.25),...row('C5 E5 G5 C6 E6',.01,.1,.75,.17)],
  gather:[air(0,.6,.24,300,1300,.3),...row('A4 D5 A5',.02,.13,.7,.11)],
  break:[thump(0,.3,.42,170,46),air(0,.12,.5,1500,600,.005),...row('G5 E5 C5 D5',.03,.05,.4,.12,true)],
  shield:[chime(.01,1.15,.17,'E4',true),chime(.03,1.1,.13,'A4',true),chime(.08,1.05,.09,'E5',true),air(0,.5,.12,500,800,.2)],
  // The answer of the opponent, and its rest.
  blow:[thump(0,.3,.5,145,46),thump(0,.14,.2,420,190),air(0,.26,.62,820,360,.012)],
  splash:[air(0,.55,.62,1000,320,.02),thump(0,.3,.44,125,48),...[[.09,430],[.17,610],[.26,500]].map(([at,f])=>drop(at,.1,f))],
  quake:[thump(0,.6,.44,92,36),thump(.01,.2,.2,330,150),air(0,.8,.6,170,80,.02,'lowpass'),air(.02,.5,.5,640,260,.02)],
  calm:[air(0,1.4,.12,900,350,.4),...row('A5 G5 E5 D5 C5 A4',.02,.15,1.3,.15)],
}
const strikes={
  air(r,t,p) { const b=hiss(r,t,p.d,p.type,p.f,.7); b.frequency.setValueAtTime(p.f,t); b.frequency.exponentialRampToValueAtTime(p.g,t+p.d); return b },
  tone(r,t,p) {
    const w=r.ctx.createOscillator()
    w.frequency.setValueAtTime(p.f,t)
    w.frequency.exponentialRampToValueAtTime(p.g,t+p.d*.6)
    w.start(t)
    w.stop(t+p.d+.05)
    return w
  },
}
// The hall takes a moment to build, so a fight does it before the first blow.
const halls=new WeakMap
export function stage(ctx) {
  if (!halls.has(ctx)) halls.set(ctx,rig(ctx,3))
  return halls.get(ctx)
}
export function effect(ctx,name,late=0) {
  const r=stage(ctx), start=ctx.currentTime+.005+late
  const swell=(node,t,a,d,v,wet,breath)=>{
    const g=ctx.createGain()
    g.gain.setValueAtTime(.0001,t)
    g.gain.linearRampToValueAtTime(v,t+a)
    // Wind and water thin out evenly, everything struck fades like a bell.
    if (breath) g.gain.linearRampToValueAtTime(v*.3,t+a+(d-a)*.5).linearRampToValueAtTime(.0001,t+d)
    else g.gain.exponentialRampToValueAtTime(.0001,t+d)
    node.connect(g)
    send(r,g,0,wet)
  }
  for (const p of effects[name]) {
    const t=start+p.at
    if (p.i==='chime') for (const [k,v,d] of p.stone?[[1,1,1],[2.76,.3,.45],[5.4,.07,.2]]:[[1,1,1],[2,.22,.6],[3,.06,.35]]) {
      const w=ctx.createOscillator()
      w.frequency.value=hz(p.m)*k
      w.start(t)
      w.stop(t+p.d*d+.05)
      swell(w,t,.007,p.d*d,p.v*v,.5)
    } else swell(strikes[p.i](r,t,p),t,p.a,p.d,p.v,.22,p.i==='air')
  }
}
