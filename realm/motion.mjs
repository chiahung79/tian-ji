// Battle motion. The painted pictures stay as they are: a shader bends hair, cloth and tails, and each move is staged
// with short keyframes. Without WebGL 2 or with reduced motion the still pictures and their old effects remain.

// Swaying parts: root x,y, tip x,y, half width, reach, waves along the part, speed. Fractions of the picture, reach and
// widths in picture heights. chest: x, y, radius, depth of a breath. foot: where the picture touches the ground.
const looks={
  0:{foot:.955,chest:[.56,.46,.24,.012],sway:[[.43,.12,.27,.46,.11,.018,.55,2.1],[.45,.1,.21,.29,.06,.019,.6,3],
    [.42,.56,.31,.76,.1,.02,.5,1.9],[.63,.58,.7,.77,.06,.014,.5,2.2]]},
  1:{chest:[.6,.45,.2,.006],sway:[[.55,.12,.24,.4,.13,.03,.7,8],[.55,.12,.21,.28,.06,.035,1,10],[.5,.53,.16,.64,.13,.035,.8,9]]},
  2:{chest:[.6,.45,.2,.006],sway:[[.55,.12,.27,.4,.13,.03,.7,8],[.55,.12,.21,.28,.06,.035,1,10],[.52,.52,.2,.58,.13,.035,.8,9]]},
  4:{foot:.87,chest:[.62,.6,.26,.014],sway:[[.44,.74,.24,.3,.27,.045,.35,1.7],[.62,.38,.595,.25,.05,.014,.1,3.7],
    [.77,.38,.76,.24,.045,.01,.1,2.9],[.775,.6,.775,.68,.035,.009,.1,2.6]]},
  7:{foot:.86,chest:[.45,.52,.26,.012],sway:[[.36,.36,.49,.24,.07,.014,.4,2.3],[.47,.45,.59,.26,.07,.016,.5,2],
    [.26,.4,.31,.29,.05,.012,.4,2.6],[.86,.46,.95,.66,.07,.014,.5,1.8],[.82,.69,.72,.81,.07,.03,.5,1.9]]},
  8:{act:'surge',foot:.98,chest:[.3,.5,.2,.009],sway:[[.42,.2,.76,.2,.1,.028,.8,1.8],[.46,.3,.69,.3,.07,.022,.7,2.1],
    [.15,.24,.02,.35,.05,.02,.5,2.4],[.13,.35,.08,.48,.05,.016,.4,2.3],[.21,.66,.17,.88,.1,.025,.5,2],
    [.22,.68,.32,.87,.045,.014,.4,2.2],[.92,.55,.72,.95,.18,.035,.7,1.5]]},
  9:{act:'dive',foot:.98,chest:[.24,.46,.17,.01],sway:[[.36,.36,.88,.12,.38,.04,.15,2.1],[.24,.5,.93,.47,.09,.024,1.1,2.2],
    [.24,.17,.44,.08,.08,.018,.5,2.4],[.42,.55,.9,.68,.14,.022,.7,1.7],[.66,.8,.17,.9,.16,.03,.8,1.6]]},
  10:{foot:.97,chest:[.3,.42,.2,.01],sway:[[.74,.47,.88,.04,.26,.035,.6,1.7],[.34,.24,.56,.23,.1,.024,.7,2.1],
    [.36,.32,.57,.37,.09,.02,.6,2.3],[.11,.3,.09,.42,.05,.01,.4,2.2],[.31,.6,.38,.72,.06,.02,.3,2.3]]},
  15:{foot:.95,chest:[.36,.5,.3,.012],sway:[[.3,.41,.99,.29,.2,.042,1,1.9],[.52,.46,.98,.58,.15,.038,.85,1.6],
    [.21,.24,.16,.55,.09,.007,.6,1.8],[.155,.08,.155,.2,.035,.014,.1,2.4],[.36,.18,.36,.33,.04,.02,.1,2.1],
    [.553,.1,.553,.24,.035,.02,.1,2.3],[.325,.58,.44,.75,.06,.017,.5,2.2]]},
  17:{act:'dive'},18:{act:'slam'},20:{act:'surge'},22:{act:'surge'},24:{act:'surge'},25:{act:'dive'},
}
const plain={foot:.95,chest:[.4,.5,.3,.008],sway:[]}
const inks={
  bolt:['#c9b6ff','#ffffff','#7fa8ff'],water:['#7fe9ff','#d9fbff','#3aa6e8'],fire:['#ffd36b','#ff7a2f','#fff1b8'],
  leaf:['#9dffb9','#e6ffd9','#4fd39a'],gold:['#ffe39a','#ffffff','#f1b34a'],spirit:['#9dffe6','#ffffff','#ffe39a'],
  star:['#ffe39a','#c7b6ff','#ffffff'],
}
const inkOf=id=>({1:'bolt',2:'water',5:'fire',8:'spirit',9:'leaf',15:'spirit'}[id] ??
  (id>=10 && id<15 || id>=60 && id<65 || id>=100 && id<105 ? ['leaf','fire','gold','gold','water'][id%5] : 'gold'))

const PARTS=8, PAD=.14 // Room around the picture so that a swaying tip is not cut off.
const vertex=`#version 300 es
in vec2 p;out vec2 v;void main(){v=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`
const fragment=`#version 300 es
precision highp float;in vec2 v;out vec4 c;
uniform sampler2D pic;uniform vec4 line[${PARTS}],how[${PARTS}],chest;uniform float aspect,time,gust,flash;
void main(){
  vec2 q=(v-.5)*(1.+2.*${PAD})+.5,p=vec2(q.x*aspect,q.y),move=vec2(0);
  for(int i=0;i<${PARTS};i++){
    if(how[i].x==0.)continue;
    vec2 a=vec2(line[i].x*aspect,line[i].y),d=vec2(line[i].z*aspect,line[i].w)-a;
    float l=length(d);d/=l;
    vec2 r=p-a,n=vec2(-d.y,d.x);
    float far=dot(r,d)/l,t=clamp(far,0.,1.15),side=abs(dot(r,n))/how[i].x;
    float w=(1.-smoothstep(.45,1.,side))*pow(t,1.35)*(1.-smoothstep(1.08,1.4,far));
    float f=float(i)*1.9,s=time*how[i].w;
    move+=n*w*how[i].y*gust*(sin(s-t*how[i].z*6.283+f)+.35*sin(s*1.73-t*how[i].z*9.+f*2.));
  }
  vec2 k=p-vec2(chest.x*aspect,chest.y);
  float near=1.-smoothstep(0.,1.,length(k)/chest.z),b=.5+.5*sin(time*1.9);
  p-=move+k*near*b*chest.w*4.+vec2(0,-b*chest.w*near);
  vec2 uv=vec2(p.x/aspect,p.y);
  if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.){c=vec4(0);return;}
  c=texture(pic,uv);c.rgb=min(c.rgb+flash*c.a,vec3(c.a));
}`

// One canvas and one graphics context per role, reused by every fight.
const cast={}
function figure(role) {
  const canvas=document.createElement('canvas'), g=canvas.getContext('webgl2',{antialias:false})
  if (!g) throw Error('WebGL 2 is not available')
  const program=g.createProgram()
  for (const [type,source] of [[g.VERTEX_SHADER,vertex],[g.FRAGMENT_SHADER,fragment]]) {
    const shader=g.createShader(type)
    g.shaderSource(shader,source)
    g.compileShader(shader)
    g.attachShader(program,shader)
  }
  g.bindAttribLocation(program,0,'p')
  g.linkProgram(program)
  if (!g.getProgramParameter(program,g.LINK_STATUS)) throw Error(g.getProgramInfoLog(program) || 'shader')
  g.useProgram(program)
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer())
  g.bufferData(g.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),g.STATIC_DRAW)
  g.enableVertexAttribArray(0)
  g.vertexAttribPointer(0,2,g.FLOAT,false,0,0)
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  const at=Object.fromEntries(['line','how','chest','aspect','time','gust','flash'].map(n=>[n,g.getUniformLocation(program,n)]))
  let poses={}, clock=Math.random()*9
  const f={canvas,box:null,look:plain,gust:1,flash:0,
    wear(n,pictures) {
      for (const {texture} of Object.values(poses)) g.deleteTexture(texture)
      poses={}
      for (const [id,picture] of Object.entries(pictures)) {
        const texture=g.createTexture()
        g.bindTexture(g.TEXTURE_2D,texture)
        g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,picture)
        g.generateMipmap(g.TEXTURE_2D)
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE)
        g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
        poses[id]={texture,aspect:picture.width/picture.height}
      }
      f.look={...plain,...looks[n]}
      f.tall=100/poses[n].aspect
      f.pose(n)
      Object.assign(canvas.style,{left:-PAD*100+'%',width:100+PAD*200+'%',
        top:(100-f.tall)/2-f.tall*PAD+'%',height:f.tall*(1+PAD*2)+'%'})
    },
    pose(id) {
      const {sway,chest}={...plain,...looks[id]}, line=new Float32Array(PARTS*4), how=new Float32Array(PARTS*4)
      sway.forEach((part,i)=>{ line.set(part.slice(0,4),i*4); how.set(part.slice(4),i*4) })
      g.uniform4fv(at.line,line)
      g.uniform4fv(at.how,how)
      g.uniform4fv(at.chest,chest)
      g.uniform1f(at.aspect,poses[id].aspect)
      g.bindTexture(g.TEXTURE_2D,poses[id].texture)
    },
    draw(dt) {
      const r=Math.min(devicePixelRatio || 1,2), w=Math.round(canvas.offsetWidth*r), h=Math.round(canvas.offsetHeight*r)
      if (!w || !h) return
      if (canvas.width!==w || canvas.height!==h) {
        canvas.width=w
        canvas.height=h
        g.viewport(0,0,w,h)
      }
      clock+=dt*(.75+.25*f.gust)
      f.gust+=(1-f.gust)*Math.min(1,dt*3)
      f.flash*=Math.exp(-dt*14)
      g.uniform1f(at.time,clock)
      g.uniform1f(at.gust,f.gust)
      g.uniform1f(at.flash,f.flash)
      g.drawArrays(g.TRIANGLE_STRIP,0,4)
    }}
  canvas.addEventListener('webglcontextlost',()=>{
    f.box?.classList.remove('live')
    canvas.remove()
    f.shade.remove()
    cast[role]=null
  })
  f.shade=document.createElement('i')
  f.shade.className='shade'
  return f
}
async function pictures(n,url) {
  const image=new Image
  image.src=url
  await image.decode()
  if (n>7) return {[n]:image}
  // The first eight figures share one sheet of four by two cells. The hero brings his two running poses.
  return Object.fromEntries((n?[n]:[0,1,2]).map(i=>{
    const cell=document.createElement('canvas'), size=cell.width=cell.height=Math.floor(image.width/4)
    cell.getContext('2d').drawImage(image,i%4*image.width/4,(i>>2)*image.height/2,image.width/4,image.height/2,0,0,size,size)
    return [i,cell]
  }))
}

let scene=null, loop=0, last=0, show=null, sky=null, lit=false
let bits=[], ghosts=[], rings=[], arcs=[], bolts=[]
const roles=['fighter','ally','monster'], still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const ready=()=>!!scene && roles.every(r=>cast[r]?.box?.isConnected && cast[r].box.classList.contains('live'))
function enter(el) {
  leave()
  if (still()) return
  scene=el
  last=performance.now()
  loop=requestAnimationFrame(frame)
  for (const role of roles) void join(role)
}
async function join(role) {
  if (!scene) return
  cast[role]?.canvas.remove()
  const box=scene.querySelector('.'+role), n=Number(box.className.match(/\ba(\d+)/)[1])
  try {
    const f=cast[role] ??= figure(role), set=await pictures(n,getComputedStyle(box).backgroundImage.slice(5,-2))
    if (box!==scene?.querySelector('.'+role) || !box.classList.contains('a'+n) || cast[role]!==f) return
    f.wear(n,set)
    f.box=box
    box.append(f.canvas)
    scene.prepend(f.shade)
    f.draw(0)
    box.classList.add('live')
    ground(f)
  } catch {
    return // The still picture is already on screen.
  }
}
function leave() {
  skip(true)
  cancelAnimationFrame(loop)
  for (const role of roles) if (cast[role]) {
    cast[role].box?.classList.remove('live')
    cast[role].canvas.remove()
    cast[role].shade.remove()
  }
  scene=null
}
function ground(f) {
  const {offsetLeft:x,offsetTop:y,offsetWidth:w}=f.box, [dx=0,dy=0]=getComputedStyle(f.box).translate.split(' ').map(v=>parseFloat(v) || 0)
  const air=Math.min(1,Math.max(0,-dy/70)), foot=(100-f.tall)/200+f.tall/100*f.look.foot
  Object.assign(f.shade.style,{left:x+w*.16+'px',width:w*.68+'px',top:y+w*(foot-.045)+'px',height:w*.09+'px',
    transform:`translateX(${dx}px) scale(${1-air*.35})`,opacity:1-air*.55})
}
function frame(now) {
  loop=requestAnimationFrame(frame)
  if (still()) return leave()
  // Swaying looks the same at half the rate and spares the battery; blows get every frame.
  if (!show && now-last<30) return
  const dt=Math.min(.05,(now-last)/1000), t=now/1000
  last=now
  const [hero,ally,foe]=roles.map(r=>cast[r]?.box?.classList.contains('live') && cast[r])
  if (hero) hero.canvas.style.transform=`rotate(${Math.sin(t*1.25)*.5}deg)`
  if (ally) ally.canvas.style.transform=`translateY(${-Math.abs(Math.sin(t*1.6))*1.2}%)`
  if (foe) foe.canvas.style.transform=`translateY(${Math.sin(t*1.45)*1.7}%) rotate(${Math.sin(t*1.45+1.1)*1.1}deg)`
  for (const f of [hero,ally,foe]) if (f) {
    f.draw(dt)
    if (show) ground(f)
  }
  paint(dt)
}

const between=(a,b)=>a+Math.random()*(b-a)
const point=(f,x,y)=>[f.box.offsetLeft+f.box.offsetWidth*x,f.box.offsetTop+f.box.offsetWidth*y]
function spray(x,y,n,colors,{speed=260,up=0,fall=380,life=.6,size=4}={}) {
  for (let i=0;i<n;i++) {
    const a=between(0,6.28), v=speed*between(.25,1)
    bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,fall,t:0,life:life*between(.6,1.2),r:size*between(.5,1.2),c:colors[i%colors.length]})
  }
}
function burst(kind,x,y,k) {
  const c=inks[kind]
  if (kind==='fire') {
    spray(x,y+20*k,54,c,{speed:230*k,up:190,fall:-260,size:8*k,life:.7})
    rings.push({x,y,t:0,life:.35,c:c[1],r:130*k})
  } else if (kind==='bolt') {
    for (let i=0;i<3;i++) {
      const p=[[x+between(-50,50)*k,-.32*scene.offsetHeight]]
      while (p.at(-1)[1]<y) p.push([x+(p.at(-1)[0]-x)*.72+between(-26,26)*k,p.at(-1)[1]+between(18,46)])
      bolts.push({p,t:-i*.05,life:.26,c:c[i%2]})
    }
    spray(x,y,34,c,{speed:460*k,fall:200,size:3*k,life:.45})
  } else {
    arcs.push({x,y,t:0,life:.42,c:c[0],r:122*k})
    if (kind==='spirit') arcs.push({x,y,t:-.06,life:.4,c:c[2],r:105*k,turn:1.6})
    spray(x,y,46,c,{speed:420*k,up:kind==='water'?120:20,fall:kind==='water'?900:200,size:4.3*k,life:.65})
  }
}
function ghost(f,tint) {
  const c=document.createElement('canvas'), g=c.getContext('2d'), {width,height}=f.canvas, style=getComputedStyle(f.box)
  if (!width) return
  c.width=width>>1
  c.height=height>>1
  f.draw(0)
  g.drawImage(f.canvas,0,0,c.width,c.height)
  g.globalCompositeOperation='source-atop'
  g.globalAlpha=.55
  g.fillStyle=tint
  g.fillRect(0,0,c.width,c.height)
  const r=f.canvas.getBoundingClientRect(), s=scene.getBoundingClientRect()
  ghosts.push({c,x:r.left+r.width/2-s.left,y:r.top+r.height/2-s.top,w:f.canvas.offsetWidth,h:f.canvas.offsetHeight,
    turn:(parseFloat(style.rotate) || 0)*Math.PI/180,flip:style.scale.startsWith('-')?-1:1,t:0,life:.24})
}
function paint(dt) {
  const list=[bits,ghosts,rings,arcs,bolts], busy=list.some(l=>l.length)
  if (!busy && !lit) return
  lit=busy
  if (!sky) {
    sky=document.createElement('canvas')
    sky.className='sparks'
  }
  if (sky.parentNode!==scene) scene.append(sky)
  const r=Math.min(devicePixelRatio || 1,1.5), w=Math.round(sky.offsetWidth*r), h=Math.round(sky.offsetHeight*r), pen=sky.getContext('2d')
  if (sky.width!==w || sky.height!==h) {
    sky.width=w
    sky.height=h
  }
  pen.setTransform(1,0,0,1,0,0)
  pen.clearRect(0,0,w,h)
  pen.setTransform(r,0,0,r,0,-sky.offsetTop*r)
  for (const o of ghosts) {
    pen.save()
    pen.globalAlpha=.36*(1-o.t/o.life)
    pen.translate(o.x,o.y)
    pen.rotate(o.turn)
    pen.scale(o.flip,1)
    pen.drawImage(o.c,-o.w/2,-o.h/2,o.w,o.h)
    pen.restore()
  }
  pen.globalCompositeOperation='lighter'
  for (const o of bits) {
    const q=o.t/o.life
    o.vy+=o.fall*dt
    o.x+=o.vx*dt
    o.y+=o.vy*dt
    pen.globalAlpha=1-q
    pen.fillStyle=o.c
    pen.beginPath()
    pen.arc(o.x,o.y,o.r*(1-q*.6),0,7)
    pen.fill()
  }
  for (const o of rings) {
    const q=o.t/o.life, size=o.r*(.25+q)
    pen.globalAlpha=(1-q)*.8
    pen.strokeStyle=o.c
    pen.lineWidth=6*(1-q)+1
    pen.beginPath()
    pen.ellipse(o.x,o.y,size,size*(o.flat?.25:1),0,0,7)
    pen.stroke()
  }
  for (const o of arcs) if (o.t>0) {
    const q=o.t/o.life
    pen.save()
    pen.translate(o.x,o.y)
    pen.rotate(-.9+(o.turn || 0)+q*1.5)
    pen.globalAlpha=Math.sin(q*Math.PI)
    pen.strokeStyle=o.c
    pen.lineCap='round'
    for (let i=0;i<5;i++) {
      pen.lineWidth=(15-i*3)*o.r/120
      pen.globalAlpha*=.8
      pen.beginPath()
      pen.arc(0,0,o.r*(.75+i*.07),-1.25+i*.08,1-i*.12)
      pen.stroke()
    }
    pen.restore()
  }
  for (const o of bolts) if (o.t>0) for (const [width,alpha,color] of [[13,.25,o.c],[5,.7,o.c],[2,1,'#fff']]) {
    pen.globalAlpha=alpha*(1-o.t/o.life)
    pen.strokeStyle=color
    pen.lineWidth=width
    pen.lineJoin='round'
    pen.beginPath()
    for (const [x,y] of o.p) pen.lineTo(x,y)
    pen.stroke()
  }
  pen.globalAlpha=1
  pen.globalCompositeOperation='source-over'
  for (const l of list) for (const o of l) o.t+=dt
  ;[bits,ghosts,rings,arcs,bolts]=list.map(l=>l.filter(o=>o.t<o.life))
}

// Steps: time, x, y, degrees, width, height, easing towards the next step.
const lunges={
  charge:(dx,k)=>[[190,24*k,2*k,11,1,1,'cubic-bezier(.55,0,1,.7)'],[360,dx,-8*k,-7,1.05,1.05],[420,dx,-8*k,-7,1.05,1.05,'ease-in-out'],[560,dx*.45,-44*k,5]],
  dive:(dx,k)=>[[210,34*k,-74*k,9,1,1,'cubic-bezier(.5,0,.9,.7)'],[360,dx,-6*k,-15,1.05,1.05],[410,dx,-2*k,-10,1.05,1.05,'ease-in-out'],[560,dx*.4,-86*k,7]],
  surge:(dx,k)=>[[190,32*k,8*k,5,.95,1.05,'ease-in'],[280,dx*.45,-34*k,-7,1,1,'ease-out'],[360,dx,0,4,1.06,1.03],[420,dx,0,2,1.05,1.05,'ease-in-out'],[560,dx*.45,18*k,-4]],
  slam:(dx,k)=>[[210,8*k,-58*k,7,1,1,'cubic-bezier(.7,0,1,.6)'],[360,dx*.22,0,-3,1.08,.9],[430,dx*.22,0,-3,1.05,.95,'ease-in-out']],
}
// Plays one turn and resolves when both sides are back, or at once when the player taps. Null: show the still version.
function play(id,b,strike) {
  if (!ready() || show || still()) return null
  const hero=cast.fighter, ally=cast.ally, foe=cast.monster, label=scene.querySelector('#damage')
  const k=Math.min(1.25,Math.max(.55,foe.box.offsetWidth/380)), ink=inkOf(id), spirit=id===8 || id===15, heal=id===9
  const hit=heal?80:spirit?430:300, blow=hit+150, home=blow+(foe.look.act==='slam'?610:700)
  const tracks=new Map(roles.map(r=>[cast[r],[[0]]])), timers=[], moves=[]
  const go=(f,...steps)=>tracks.get(f).push(...steps), cue=(at,fn)=>timers.push(setTimeout(fn,at))
  const say=(f,text,color)=>{
    const [x,y]=point(f,.45,f===foe?.27:.14) // Below the label that announces the next move.
    label.textContent=text
    Object.assign(label.style,{left:x+'px',top:y+'px',right:'auto',color})
    moves.push(label.animate([{opacity:0,transform:'translate(-50%,20px) scale(.6)'},
      {opacity:1,transform:'translate(-50%,-8px) scale(1.2)',offset:.25},{opacity:1,transform:'translate(-50%,-14px)',offset:.7},
      {opacity:0,transform:'translate(-50%,-40px)'}],{duration:620}))
  }
  const shake=n=>moves.push(scene.parentElement.animate([[0,0,1],[-6*n,4*n,1.012],[5*n,-3*n,1.01],[-2*n,n,1.004],[0,0,1]].map(
    ([x,y,s])=>({transform:`translate(${x*k}px,${y*k}px) scale(${s})`})),{duration:240}))
  const trail=(f,from,to,color)=>{ for (let t=from;t<to;t+=38) cue(t,()=>ghost(f,color)) }

  if (heal) {
    go(hero,[140,0,-9*k,0,.98,1.03,'ease-in-out'],[330])
    cue(0,strike)
    for (let t=0;t<300;t+=40) cue(t,()=>spray(...point(hero,between(.25,.75),between(.45,.95)),3,inks.leaf,{speed:30,up:90,fall:-60,size:4*k,life:.7}))
    cue(hit,()=>say(hero,'＋'+b.gain,'#b9ffd9'))
  } else {
    const f=spirit?ally:hero, from=point(f,.5,.5), to=spirit?point(foe,.36,.45):point(foe,.2,.5)
    const dx=to[0]-from[0]-(spirit?0:f.box.offsetWidth*.42), dy=spirit?to[1]-from[1]:-18*k
    if (spirit) {
      go(f,[170,0,0,0,1.12,.8,'cubic-bezier(.35,0,.8,.7)'],[310,dx*.5,dy-88*k,-14,1.1,1.1],[hit,dx,dy,20,1.14,1.14,'ease-in-out'],
        [600,dx*.45,dy-66*k,-10],[750,0,0,0,1.07,.9],[810])
      cue(0,strike)
      cue(0,()=>{ f.gust=1.7 })
      for (let t=0;t<170;t+=28) cue(t,()=>spray(...point(f,between(.2,.8),between(.3,.9)),3,inks[ink],{speed:60,up:50,fall:-60,size:3*k}))
      trail(f,190,hit,inks[ink][0])
    } else {
      go(f,[110,-12*k,3*k,0,1.05,.94,'cubic-bezier(.4,0,.9,.6)'],[hit,dx,dy,11,1.05,1.05],[360,dx,dy,11,1.05,1.05,'ease-in-out'],
        [480,dx*.42,-50*k,-7],[600,0,0,0,1.06,.91],[670])
      cue(110,()=>{ f.pose(1); f.gust=1.6 })
      cue(205,()=>f.pose(2))
      cue(360,()=>f.pose(0))
      trail(f,130,hit,inks[ink][0])
      cue(hit,strike)
    }
    go(foe,[hit],[hit+70,28*k,-6*k,4.5,1,1,'ease-out'],[blow,8*k,0,1])
    if (!b.received) go(foe,[hit+260])
    cue(hit,()=>{
      burst(ink,...point(foe,.34,.5),spirit?k*1.15:k)
      foe.flash=.3
      foe.gust=1.8
      shake(spirit?1.2:.8)
      if (b.damage) say(foe,'−'+b.damage,'#fff3cf')
      else if (b.gain) say(hero,'＋'+b.gain,'#b9ffd9')
    })
  }
  if (b.received) {
    const act=foe.look.act ?? 'charge', dx=point(hero,.62,0)[0]-point(foe,.12,0)[0], land=blow+360
    go(foe,...lunges[act](dx,k).map(([t,...rest])=>[blow+t,...rest]),[home])
    go(hero,[land],[land+90,-30*k,-9*k,-10,1,1,'ease-out'],[land+210,-18*k,0,-4],[land+360])
    if (!spirit) go(ally,[land],[land+110,0,-13*k,-4],[land+260])
    cue(blow,()=>{ foe.gust=1.7 })
    trail(foe,blow+215,land,act==='surge'?inks.water[2]:'#9f8cff')
    cue(land,()=>{
      const [x,y]=point(hero,.6,.5), c=act==='surge'?inks.water:inks.star
      spray(x,y,40,c,{speed:430*k,fall:260,size:4*k})
      rings.push({x,y,t:0,life:.3,c:c[0],r:120*k})
      if (act==='slam') {
        const [a,z]=point(foe,.4,.85)
        rings.push({x:a,y:z,t:0,life:.4,c:c[0],r:260*k,flat:true})
      }
      hero.flash=.3
      hero.gust=ally.gust=1.8
      shake(1.2)
      strike(true)
      say(hero,'−'+b.received,'#ffb59a')
    })
  }
  const total=Math.max(...[...tracks.values()].map(list=>list.at(-1)[0]))+20
  for (const [f,list] of tracks) if (list.length>1) moves.push(f.box.animate([...list,[total]].map(([t,x=0,y=0,turn=0,w=1,h=1,easing='linear'])=>
    ({offset:t/total,translate:x+'px '+y+'px',rotate:turn+'deg',transform:`scale(${w},${h})`,easing})),{duration:total}))
  return new Promise(done=>{
    show={start:performance.now(),end() {
      timers.forEach(clearTimeout)
      moves.forEach(m=>m.cancel())
      label.removeAttribute('style')
      hero.pose(0)
      show=null
      for (const r of roles) if (cast[r]) ground(cast[r])
      done()
    }}
    cue(total,()=>show?.end())
  })
}
// The tap that starts a move often comes in pairs, so the first moments cannot be skipped.
function skip(now) {
  if (show && (now || performance.now()-show.start>180)) show.end()
}
export const arena={enter,join,play,skip,leave}
