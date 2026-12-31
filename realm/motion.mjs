// Motion in a fight and on the map. The painted pictures stay as they are: a shader bends hair, cloth and tails, and
// each move is staged with short keyframes. Without WebGL 2 or with reduced motion the still pictures and their old effects remain.

// Swaying parts: root x,y, tip x,y, half width, reach, waves along the part, speed. Fractions of the picture, reach and
// widths in picture heights. chest: x, y, radius, depth of a breath. foot: where the picture touches the ground.
export const looks={
  0:{foot:.955,chest:[.56,.46,.24,.012],sway:[[.43,.12,.27,.46,.11,.018,.55,2.1],[.45,.1,.21,.29,.06,.019,.6,3],
    [.42,.56,.31,.76,.1,.02,.5,1.9],[.63,.58,.7,.77,.06,.014,.5,2.2]]},
  1:{chest:[.6,.45,.2,.006],sway:[[.55,.12,.24,.4,.13,.03,.7,8],[.55,.12,.21,.28,.06,.035,1,10],[.5,.53,.16,.64,.13,.035,.8,9]]},
  2:{chest:[.6,.45,.2,.006],sway:[[.55,.12,.27,.4,.13,.03,.7,8],[.55,.12,.21,.28,.06,.035,1,10],[.52,.52,.2,.58,.13,.035,.8,9]]},
  3:{chest:[.48,.44,.2,.006],sway:[[.5,.1,.48,.47,.12,.02,.6,7],[.49,.09,.32,.36,.06,.032,1,9],[.42,.5,.35,.72,.1,.02,.6,8],[.52,.52,.7,.73,.09,.026,.7,8]]},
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
  11:{foot:.97,chest:[.42,.55,.22,.01],sway:[[.84,.6,.87,.17,.2,.032,.3,1.8],[.5,.32,.72,.1,.2,.026,.2,2.1],[.72,.12,.9,.07,.09,.02,.6,2.3],
    [.62,.36,.81,.48,.08,.02,.7,2.2],[.29,.22,.42,.06,.1,.014,.3,2.4],[.22,.7,.215,.84,.04,.012,.2,2.6]]},
  13:{foot:.97,chest:[.45,.6,.2,.008],sway:[[.27,.2,.83,.06,.12,.03,.7,1.8],[.3,.28,.97,.19,.12,.03,.8,1.9],[.78,.28,.95,.55,.1,.022,.7,2],
    [.7,.68,.96,.62,.1,.02,.7,2.1],[.52,.72,.4,.95,.17,.022,.6,1.8],[.33,.34,.45,.4,.05,.01,.4,2.6],[.3,.72,.325,.8,.04,.009,.2,2.5]]},
  15:{foot:.95,chest:[.36,.5,.3,.012],sway:[[.3,.41,.99,.29,.2,.042,1,1.9],[.52,.46,.98,.58,.15,.038,.85,1.6],
    [.21,.24,.16,.55,.09,.007,.6,1.8],[.155,.08,.155,.2,.035,.014,.1,2.4],[.36,.18,.36,.33,.04,.02,.1,2.1],
    [.553,.1,.553,.24,.035,.02,.1,2.3],[.325,.58,.44,.75,.06,.017,.5,2.2]]},
  17:{act:'dive',foot:.98,chest:[.3,.55,.12,.008],sway:[[.42,.42,.88,.12,.24,.03,.15,2.1],[.19,.4,.17,.06,.16,.02,.15,2.1],[.5,.63,.95,.5,.1,.03,.8,1.8],
    [.6,.7,.95,.78,.13,.032,.7,1.7],[.55,.72,.7,.92,.09,.024,.6,1.9],[.62,.86,.52,.97,.07,.014,.4,2],[.3,.25,.41,.24,.05,.012,.4,2.6],[.3,.54,.68,.56,.035,.016,.8,2.3]]},
  18:{act:'slam',foot:.97,chest:[.25,.42,.12,.006],sway:[[.42,.24,.92,.1,.12,.03,.8,1.8],[.78,.35,.97,.4,.08,.014,.3,1.7],[.12,.5,.04,.68,.1,.014,.2,1.6],
    [.36,.65,.68,.97,.16,.016,.2,1.5],[.78,.6,.98,.74,.09,.014,.2,1.6],[.5,.61,.56,.69,.045,.01,.2,2.5],[.65,.62,.71,.7,.045,.01,.2,2.4]]},
  19:{foot:.93,chest:[.4,.7,.2,.01],sway:[[.78,.6,.83,.16,.2,.032,.2,1.7],[.36,.22,.97,.1,.12,.03,.9,2],[.46,.46,.93,.55,.11,.018,.8,2.1],[.5,.54,.56,.67,.05,.008,.2,2.5]]},
  20:{act:'surge',foot:.96,chest:[.35,.45,.25,.008],sway:[[.76,.46,.85,.1,.3,.036,.2,1.5],[.5,.72,.97,.68,.22,.036,.6,1.6],[.42,.7,.68,.93,.12,.02,.5,1.7],
    [.1,.65,.03,.85,.12,.018,.3,1.9],[.11,.72,.24,.92,.08,.018,.5,2],[.28,.3,.5,.17,.12,.024,.5,1.9],[.45,.27,.63,.3,.06,.014,.7,2.4],[.58,.5,.73,.42,.08,.012,.4,2]]},
  21:{foot:.97,chest:[.55,.5,.25,.012],sway:[[.28,.3,.5,.08,.22,.022,.5,3],[.2,.28,.3,.02,.15,.016,.5,3.4],[.86,.6,.84,.05,.32,.04,.35,2.2],
    [.72,.47,.92,.6,.1,.018,.5,2.3],[.3,.7,.28,.87,.1,.012,.4,2.2],[.41,.6,.4,.72,.04,.01,.2,2.6]]},
  22:{act:'surge',foot:.98,chest:[.22,.55,.16,.006],sway:[[.48,.35,.9,.08,.18,.042,.7,1.7],[.5,.38,.97,.3,.14,.038,.7,1.6],[.55,.4,.82,.58,.12,.03,.6,1.8],
    [.47,.3,.47,.03,.14,.02,.4,1.9],[.25,.68,.53,.66,.13,.024,.5,2],[.28,.75,.5,.9,.14,.024,.5,1.9],[.18,.75,.27,.97,.1,.02,.6,2.2],[.09,.62,.03,.5,.1,.012,.3,2.3]]},
  23:{foot:.95,chest:[.45,.55,.22,.012],sway:[[.86,.72,.84,.08,.3,.038,.25,1.8],[.25,.3,.38,.05,.22,.022,.5,2.4],[.36,.33,.72,.22,.16,.028,.8,2.1],
    [.52,.28,.84,.45,.1,.022,.7,2.2],[.53,.58,.54,.71,.05,.01,.2,2.6],[.625,.6,.64,.73,.05,.01,.2,2.5],[.2,.62,.18,.73,.05,.008,.2,2.7]]},
  24:{act:'surge',foot:.97,chest:[.28,.6,.14,.005],sway:[[.93,.42,.84,.04,.22,.036,.4,2.3],[.36,.28,.6,.15,.08,.02,.6,2.8],[.08,.32,.04,.44,.06,.014,.4,2.4],
    [.07,.3,.15,.15,.05,.012,.4,2.5],[.14,.42,.15,.52,.06,.012,.4,2.7],[.58,.5,.66,.34,.07,.014,.5,2.9],[.4,.83,.55,.9,.07,.02,.6,2.6],[.88,.66,.95,.6,.06,.014,.4,2.8]]},
  25:{act:'dive',foot:.96,chest:[.33,.5,.12,.008],sway:[[.5,.48,.9,.1,.25,.03,.15,2.1],[.3,.58,.07,.85,.2,.024,.15,2.1],[.42,.56,.97,.44,.08,.028,1,2],
    [.5,.6,.98,.58,.07,.026,1,1.9],[.5,.66,.9,.72,.11,.022,.6,1.8],[.3,.33,.5,.34,.07,.018,.5,2.5],[.42,.66,.47,.78,.08,.014,.4,2.2],[.335,.6,.335,.66,.035,.008,.1,2.6]]},
}
const plain={foot:.95,chest:[.4,.5,.3,.008],sway:[]}
const inks={
  bolt:['#c9b6ff','#ffffff','#7fa8ff'],water:['#7fe9ff','#d9fbff','#3aa6e8'],fire:['#ffd36b','#ff7a2f','#fff1b8'],
  leaf:['#9dffb9','#e6ffd9','#4fd39a'],gold:['#ffe39a','#ffffff','#f1b34a'],spirit:['#9dffe6','#ffffff','#ffe39a'],
  star:['#ffe39a','#c7b6ff','#ffffff'],blossom:['#ff9dbd','#ffe3ec','#ff7aa6'],moon:['#fff3cf','#ffffff','#ffc9dc'],
  silk:['#ff8f7a','#ffe0b0','#ff5a4a'],jade:['#8ff0c8','#ffe39a','#e6ffd9'],
}
// The signature move of each companion, in step with `arts` in rules.mjs. boons: what it brings besides the blow.
export const gifts={
  4:{move:'cast',ink:'blossom',mark:'petals',boons:['heal']},
  7:{move:'pounce',ink:'star',mark:'claws',boons:[]},
  8:{move:'surge',ink:'water',mark:'waves',boons:['gather']},
  9:{move:'dive',ink:'fire',mark:'star',boons:['break']},
  10:{move:'leap',ink:'gold',mark:'sun',boons:['heal','gather']},
  11:{move:'dive',ink:'bolt',mark:'claws',boons:[]},
  13:{move:'cast',ink:'moon',mark:'moon',boons:['heal','gather']},
  15:{move:'leap',ink:'fire',mark:'lamp',boons:['break']},
  17:{move:'cast',ink:'spirit',mark:'feathers',boons:['shield','gather']},
  18:{move:'slam',ink:'jade',mark:'shell',boons:['shield','break']},
  19:{move:'pounce',ink:'silk',mark:'web',boons:['heal','gather']},
}
// Both emblems of two companions that belong together and what their bond brings, in step with `pairArts` in rules.mjs.
export const duets={
  guard:{on:{4:'hero',13:'hero'},boons:['shield']},
  break:{on:{7:'foe',11:'foe'},boons:['break']},
  charge:{on:{8:'hero',10:'hero'},boons:['gather']},
  mist:{on:{17:'hero',15:'foe'},boons:['shield','break']},
  tide:{on:{8:'hero',18:'hero'},boons:['shield','gather']},
  stitch:{on:{19:'hero',18:'foe'},boons:['break','heal']},
}
// Moves come in tens, one ten for each kind of fight (see `moves` in rules.mjs): the first number and the colours in turn.
const five=['leaf','fire','gold','gold','water'], compass=['water','jade','bolt','spirit','fire','gold','water','star']
const sets=[[160,['gold','bolt','water','water','jade','fire','spirit','star']],
  [140,['water','gold','leaf','leaf','gold','fire','fire','gold','gold','gold','gold','water']],
  [110,['leaf','fire','gold','water'].flatMap(season=>Array(6).fill(season))],
  [100,five],[90,compass],[80,['silk']],[70,['moon']],[60,five],[50,compass],[40,['spirit']],[30,['jade']],[20,['water','leaf','fire','gold']],[10,five]]
function inkOf(id) {
  if (id<10) return {1:'bolt',2:'water',5:'fire',9:'leaf'}[id] ?? 'gold'
  const [from,list]=sets.find(([from])=>id>=from)
  return list[(id-from)%list.length]
}
// What is heard when somebody sets off, when the blow lands, when the opponent answers and at the end of a fight.
// The names are those of `effects` in score.mjs.
export function voices(id,b,ally,foe) {
  const {ink,boons}=gifts[ally], joint=id===8, art=id===15, heal=id===9
  return {start:heal?[]:[joint || art?'rise':'dash'],
    hit:heal?['heal']:art?[ink,...boons]:joint?[...new Set(['spirit',ink])]:[inkOf(id)],
    back:b.received?[{surge:'splash',slam:'quake'}[looks[foe].act] ?? 'blow']:[],
    end:b.enemy?[]:['calm']}
}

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
  c=texture(pic,uv,-.7);c.rgb=min(c.rgb+flash*c.a,vec3(c.a));
}`

// One canvas and one graphics context per role, shared by every fight and by the map.
const cast={}
const bare=f=>{
  f.box?.classList.remove('live')
  f.box?.style.removeProperty('background-image')
  f.box?.style.removeProperty('animation')
  f.canvas.remove()
  f.shade.remove()
}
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
  const f={canvas,box:null,look:plain,gust:1,flash:0,zoom:1,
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
      f.n=n
      f.look={...plain,...looks[n]}
      f.tall=100/poses[n].aspect
      f.pose(n)
      Object.assign(canvas.style,{left:-PAD*100+'%',width:100+PAD*200+'%',
        top:(100-f.tall)/2-f.tall*PAD+'%',height:f.tall*(1+PAD*2)+'%'})
    },
    pose(id) {
      f.on=id
      const {sway,chest}={...plain,...looks[id]}, line=new Float32Array(PARTS*4), how=new Float32Array(PARTS*4)
      sway.forEach((part,i)=>{ line.set(part.slice(0,4),i*4); how.set(part.slice(4),i*4) })
      g.uniform4fv(at.line,line)
      g.uniform4fv(at.how,how)
      g.uniform4fv(at.chest,chest)
      g.uniform1f(at.aspect,poses[id].aspect)
      g.bindTexture(g.TEXTURE_2D,poses[id].texture)
    },
    // Finer than the screen: at the plain size of an ordinary monitor faces turn soft.
    fit() {
      const r=Math.min((devicePixelRatio || 1)*f.zoom*1.5,2), w=Math.round(canvas.offsetWidth*r), h=Math.round(canvas.offsetHeight*r)
      if (!w || !h) return false // Not on screen yet.
      if (canvas.width!==w || canvas.height!==h) {
        canvas.width=w
        canvas.height=h
        g.viewport(0,0,w,h)
      }
      return true
    },
    draw(dt) {
      clock+=dt*(.75+.25*f.gust)
      f.gust+=(1-f.gust)*Math.min(1,dt*3)
      f.flash*=Math.exp(-dt*14)
      g.uniform1f(at.time,clock)
      g.uniform1f(at.gust,f.gust)
      g.uniform1f(at.flash,f.flash)
      g.drawArrays(g.TRIANGLE_STRIP,0,4)
    }}
  canvas.addEventListener('webglcontextlost',()=>{
    bare(f)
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
  // The first eight figures share one sheet of four by two cells. The hero brings his running poses.
  return Object.fromEntries((n?[n]:[0,1,2,3]).map(i=>{
    const cell=document.createElement('canvas'), size=cell.width=cell.height=Math.floor(image.width/4)
    cell.getContext('2d').drawImage(image,i%4*image.width/4,(i>>2)*image.height/2,image.width/4,image.height/2,0,0,size,size)
    return [i,cell]
  }))
}

let scene=null, loop=0, last=0, show=null, sky=null, lit=false
let bits=[], ghosts=[], rings=[], arcs=[], bolts=[], signs=[]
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
const picture=box=>Number(box.className.match(/\ba(\d+)/)[1])
async function join(role,box=scene?.querySelector('.'+role)) {
  if (!box) return
  if (cast[role]) bare(cast[role])
  const n=role==='fighter'?0:picture(box)
  try {
    const f=cast[role] ??= figure(role), turn=f.turn={}, set=await pictures(n,getComputedStyle(box).backgroundImage.slice(5,-2))
    // Somebody else took this place, or the fight is over.
    if (f.turn!==turn || cast[role]!==f) return
    f.wear(n,set)
    f.box=box
    f.zoom=1
    f.fitted=f.pace=0
    box.append(f.canvas)
    if (scene) scene.prepend(f.shade)
    f.fit()
    f.draw(0)
    f.canvas.style.transform=''
    // Without its picture and its own animation the box costs nothing when it moves.
    box.style.backgroundImage=box.style.animation='none'
    box.classList.add('live')
    if (scene) ground(f)
  } catch {
    return // The still picture is already on screen.
  }
}
function leave() {
  skip(true)
  cancelAnimationFrame(loop)
  for (const role of roles) if (cast[role]) {
    bare(cast[role])
    cast[role].turn=null
  }
  scene=null
  due={}
}
// On the map the hero and the companion follow the steps of the game. pace: 0 at rest to 1 at a run.
// pose: picture of the hero. True once the figure is drawn here, so that its box needs no other picture.
let due={}
function stroll(role,box,pace,dt,zoom,pose) {
  if (still()) {
    if (due[role]!==undefined) leave()
    return false
  }
  const f=cast[role], n=role==='fighter'?0:picture(box)
  if (due[role]!==n) {
    due[role]=n
    void join(role,box)
    return false
  }
  if (!f?.canvas.isConnected) return false
  // At rest half the pictures are enough, as in a fight.
  f.rest=(f.rest || 0)+dt
  if (!pace && f.pace<.02 && f.rest<.03) return true
  dt=f.rest
  f.rest=0
  if (!pace!==!f.goal) f.gust=1.9 // Hair and cloth swing on after a start and a stop.
  f.goal=pace
  f.pace+=(pace-f.pace)*Math.min(1,dt*10)
  f.step=(f.step || 0)+dt*f.pace*12
  f.zoom=zoom
  if (f.fitted!==zoom && f.fit()) f.fitted=zoom
  if (role==='fighter') {
    if (f.on!==pose) f.pose(pose)
    f.canvas.style.transform=`translateY(${(-Math.abs(Math.sin(f.step*1.69))*3.6*f.pace).toFixed(2)}%)` // One hop for each step.
  } else {
    // Dragon and birds glide, the others hop. All look to the left in their pictures, only the fox to the right.
    // Fox and stag keep the lighter step that they earn with the old bells.
    const p=f.pace, ahead=n===4?1:-1, {act}=f.look, light=box.parentNode.classList.contains('echo')
    const glides=['surge','dive'].includes(act) || light && n===15, high=act==='slam'?4:light?13:8
    const lift=glides?-3*p+Math.sin(f.step*.45)*3*p:-Math.abs(Math.sin(f.step))*high*p
    const lean=glides?6*p:Math.sin(f.step*2)*high*.45*p
    f.canvas.style.transform=`translateY(${lift.toFixed(2)}%) rotate(${(ahead*lean).toFixed(2)}deg)`
  }
  f.draw(dt)
  return true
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
    f.fit()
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
function burst(kind,x,y,k,slash=true) {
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
    if (slash) arcs.push({x,y,t:0,life:.42,c:c[0],r:122*k})
    else rings.push({x,y,t:0,life:.35,c:c[0],r:120*k})
    if (kind==='spirit') arcs.push({x,y,t:-.06,life:.4,c:c[2],r:105*k,turn:1.6})
    spray(x,y,46,c,{speed:420*k,up:kind==='water'?120:20,fall:kind==='water'?900:200,size:4.3*k,life:.65})
  }
}
// Motes that travel from one place to another in the given time.
function stream([x,y],[a,z],n,colors,life,size) {
  for (let i=0;i<n;i++) {
    const dx=between(-26,26), dy=between(-26,26)
    bits.push({x:x+dx,y:y+dy,vx:(a-x-dx*.4)/life,vy:(z-y-dy*.4)/life,fall:0,t:0,life,r:size*between(.5,1.2),c:colors[i%colors.length]})
  }
}
// Emblems of the signature moves in a circle of radius 1. q runs from 0 to 1.
const oval=(pen,x,y,a,l,w)=>{ pen.beginPath(); pen.ellipse(x,y,l,w,a,0,7); pen.fill() }
const path=(pen,points,close)=>{
  pen.beginPath()
  for (const [x,y] of points) pen.lineTo(x,y)
  if (close) pen.closePath()
  pen.stroke()
}
const around=(n,r,turn=0)=>Array.from({length:n},(_,i)=>[r*Math.cos(turn+i*6.283/n),r*Math.sin(turn+i*6.283/n)])
const marks={
  petals(pen,q) { for (let i=0;i<11;i++) { const a=i*.57+q*2.6,d=.45+.5*((i*.37+q*.6)%1); oval(pen,Math.cos(a)*d,Math.sin(a)*d,a+1.1,.13,.06) } },
  feathers(pen,q) { around(12,.86,q*.7).forEach(([x,y])=>oval(pen,x,y,Math.atan2(y,x)+.5,.27*Math.min(1,q*5),.065)) },
  claws(pen,q) {
    const s=Math.min(1,q*3.5)
    for (const x of [-.42,0,.42]) {
      pen.beginPath()
      pen.moveTo(x+.4,-.9)
      pen.quadraticCurveTo(x+.18,-.1,x+.4-.8*s,-.9+1.8*s)
      pen.quadraticCurveTo(x-.02,-.2,x+.4,-.9)
      pen.fill()
    }
  },
  waves(pen,q) { for (const y of [-.35,0,.35]) path(pen,Array.from({length:25},(_,i)=>[i/12-1,y+Math.sin(i*.55-q*9+y*4)*.15*Math.sin(i*.131)])) },
  star(pen,q) {
    pen.beginPath()
    around(16,Math.min(1,q*4),-1.571).forEach(([x,y],i)=>{ const s=i%2?.2:i%4?.5:1; pen.lineTo(x*s,y*s) })
    pen.fill()
  },
  sun(pen,q) {
    path(pen,around(40,.42),true)
    const ray=around(12,1,q*1.3), s=.62+.34*Math.min(1,q*3)
    ray.forEach(([x,y],i)=>path(pen,[[x*.54,y*.54],[x*s*(i%2?.82:1),y*s*(i%2?.82:1)]]))
  },
  // A thin crescent that holds the figure instead of covering it.
  moon(pen) {
    pen.beginPath()
    pen.arc(0,0,1,.632,5.651)
    pen.arc(.16,0,.876,5.543,.74,true)
    pen.fill()
  },
  // Burning horn: the old tale of a flame that shows what hides in dark water.
  lamp(pen,q) {
    const s=.5+.5*Math.min(1,q*4)+.05*Math.sin(q*30), glow=pen.createRadialGradient(0,0,0,0,0,s)
    for (const [at,color] of [[0,'#fff6cf'],[.22,'#ffc45acc'],[.6,'#ff7a2f55'],[1,'#ff5a1f00']]) glow.addColorStop(at,color)
    pen.fillStyle=glow
    oval(pen,0,0,0,s,s)
    around(8,1,.39+q*.5).forEach(([x,y])=>path(pen,[[x*.62,y*.62],[x*(.7+.3*q),y*(.7+.3*q)]]))
  },
  shell(pen,q) { for (const [x,y] of [[0,0],...around(6,.6,.524)]) path(pen,around(6,.33*Math.min(1,q*5)).map(([a,b])=>[x+a,y+b]),true) },
  web(pen,q) { const p=around(9,.95,-1.571); path(pen,Array.from({length:2+Math.floor(8*Math.min(1,q*2.2))},(_,i)=>p[i*4%9])) },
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
  const list=[bits,ghosts,rings,arcs,bolts,signs], busy=list.some(l=>l.length)
  if (!busy && !lit) return
  lit=busy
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
  for (const o of signs) if (o.t>0) {
    const q=o.t/o.life
    pen.save()
    pen.translate(o.x,o.y)
    pen.scale(o.r*(.9+q*.2)*(o.flip?-1:1),o.r*(.9+q*.2))
    pen.lineCap=pen.lineJoin='round'
    // A wide soft layer below a narrow bright one.
    for (const [width,alpha,color] of [[.13,.28,o.c[2]],[.04,.75,o.c[0]]]) {
      pen.globalAlpha=alpha*Math.min(1,q*8,(1-q)*2.4)
      pen.fillStyle=pen.strokeStyle=color
      pen.lineWidth=width
      marks[o.mark](pen,q)
    }
    pen.restore()
  }
  pen.globalAlpha=1
  pen.globalCompositeOperation='source-over'
  for (const l of list) for (const o of l) o.t+=dt
  ;[bits,ghosts,rings,arcs,bolts,signs]=list.map(l=>l.filter(o=>o.t<o.life))
}

// Steps: time, x, y, degrees, width, height, easing towards the next step.
const lunges={
  charge:(dx,k)=>[[190,24*k,2*k,11,1,1,'cubic-bezier(.55,0,1,.7)'],[360,dx,-8*k,-7,1.05,1.05],[420,dx,-8*k,-7,1.05,1.05,'ease-in-out'],[560,dx*.45,-44*k,5]],
  dive:(dx,k)=>[[210,34*k,-74*k,9,1,1,'cubic-bezier(.5,0,.9,.7)'],[360,dx,-6*k,-15,1.05,1.05],[410,dx,-2*k,-10,1.05,1.05,'ease-in-out'],[560,dx*.4,-86*k,7]],
  surge:(dx,k)=>[[190,32*k,8*k,5,.95,1.05,'ease-in'],[280,dx*.45,-34*k,-7,1,1,'ease-out'],[360,dx,0,4,1.06,1.03],[420,dx,0,2,1.05,1.05,'ease-in-out'],[560,dx*.45,18*k,-4]],
  slam:(dx,k)=>[[210,8*k,-58*k,7,1,1,'cubic-bezier(.7,0,1,.6)'],[360,dx*.22,0,-3,1.08,.9],[430,dx*.22,0,-3,1.05,.95,'ease-in-out']],
}
// How a spirit moves to strike after 430 ms, same steps.
const flights={
  leap:(dx,dy,k)=>[[170,0,0,0,1.12,.8,'cubic-bezier(.35,0,.8,.7)'],[310,dx*.5,dy-88*k,-14,1.1,1.1],[430,dx,dy,20,1.14,1.14,'ease-in-out'],[600,dx*.45,dy-66*k,-10],[750,0,0,0,1.07,.9],[810]],
  dive:(dx,dy,k)=>[[210,dx*.25,-150*k,-22,1.06,1.06,'cubic-bezier(.6,0,1,.6)'],[430,dx,dy,26,1.16,1.16,'ease-out'],[620,dx*.6,dy-110*k,-16,1,1,'ease-in-out'],[800,0,0,0,1.05,.93],[860]],
  surge:(dx,dy,k)=>[[170,-22*k,8*k,-7,.92,1.1,'ease-in'],[300,dx*.45,dy*.3+24*k,12,1.1,1],[430,dx,dy,-8,1.22,1.12,'ease-in-out'],[620,dx*.5,-34*k,9],[790]],
  pounce:(dx,dy,k)=>[[200,-26*k,5*k,-4,1.15,.78,'cubic-bezier(.7,0,1,.5)'],[430,dx+50*k,dy,8,1.16,1.05,'ease-out'],[510,dx+80*k,dy-6*k,4,1.1,1.1,'ease-in-out'],[670,dx*.4,-72*k,-12],[810]],
  cast:(dx,dy,k)=>[[230,4*k,-34*k,-6,1.14,1.14,'ease-in-out'],[430,10*k,-40*k,7,1.2,1.2,'ease-in-out'],[700]],
  slam:(dx,dy,k)=>[[230,6*k,-92*k,-9,1.1,1.1,'cubic-bezier(.7,0,1,.5)'],[330,6*k,0,0,1.24,.8,'ease-out'],[450,6*k,0,0,1.02,1],[650]],
}
// How a new companion arrives, same steps.
const arrivals={
  leap:k=>[[0,-150*k,-46*k,-16,.96,1.08,'ease-out'],[130,-78*k,-112*k,-4,1,1,'ease-in'],[280,0,0,6,1.15,.8,'ease-out'],[400,0,-15*k,-3,.97,1.05,'ease-in-out'],[520]],
  glide:k=>[[0,-170*k,-130*k,-20,1,1,'cubic-bezier(.2,.6,.4,1)'],[280,8*k,-12*k,7,1.06,.97,'ease-in-out'],[520]],
  slam:k=>[[0,-34*k,-190*k,-9,.96,1.06,'cubic-bezier(.6,0,1,.6)'],[280,0,0,0,1.22,.78,'ease-out'],[400,0,0,0,.98,1.04,'ease-in-out'],[520]],
}
// Everything one performance needs. All times count from run().
function stagehand(free=false) {
  // Added together with the change of classes: a new element later on would make slow phones restyle the page mid-blow.
  if (!sky) {
    sky=document.createElement('canvas')
    sky.className='sparks'
  }
  scene.append(sky)
  const hero=cast.fighter, ally=cast.ally, foe=cast.monster, k=Math.min(1.25,Math.max(.55,foe.box.offsetWidth/380))
  const tracks=new Map(roles.map(r=>[cast[r],[]])), timers=[], moves=[]
  const go=(f,...steps)=>tracks.get(f).push(...steps), cue=(at,fn)=>timers.push(setTimeout(fn,at))
  let bow, resolve
  const done=new Promise(r=>{ resolve=r })
  const say=(f,text,color,id='#damage')=>{
    const label=scene.querySelector(id), [x,y]=point(f,.45,f===foe?.27:.14) // Below the label that announces the next move.
    label.textContent=text
    Object.assign(label.style,{left:x+'px',top:y+'px',right:'auto',color})
    moves.push(label.animate([{opacity:0,transform:'translate(-50%,20px) scale(.6)'},
      {opacity:1,transform:'translate(-50%,-8px) scale(1.2)',offset:.25},{opacity:1,transform:'translate(-50%,-14px)',offset:.7},
      {opacity:0,transform:'translate(-50%,-40px)'}],{duration:620}))
  }
  const mend=()=>{ for (let t=0;t<300;t+=40) cue(t,()=>spray(...point(hero,between(.25,.75),between(.45,.95)),3,inks.leaf,{speed:30,up:90,fall:-60,size:4*k,life:.7})) }
  // Not the parent: it carries the backdrop, which slow phones take a tenth of a second to restyle.
  const shake=n=>moves.push(scene.animate([[0,0,1],[-6*n,4*n,1.012],[5*n,-3*n,1.01],[-2*n,n,1.004],[0,0,1]].map(
    ([x,y,s])=>({transform:`translate(${x*k}px,${y*k}px) scale(${s})`})),{duration:240}))
  const trail=(f,from,to,color)=>{ for (let t=from;t<to;t+=38) cue(t,()=>ghost(f,color)) }
  // What a move or a bond brings besides a blow.
  const bless=(boons,ink)=>{
    const heart=point(hero,.5,.55), [x,y]=point(foe,.34,.5)
    if (boons.includes('heal')) mend()
    if (boons.includes('shield')) rings.push({x:heart[0],y:heart[1],t:0,life:.6,c:inks[ink][0],r:115*k})
    if (boons.includes('gather')) for (const [a,z] of around(20,130*k)) stream([heart[0]+a,heart[1]+z],heart,1,inks[ink],.45,4.5*k)
    if (boons.includes('break')) {
      rings.push({x,y,t:0,life:.5,c:inks.gold[0],r:210*k})
      spray(x,y,26,inks.gold,{speed:520*k,fall:700,size:5*k,life:.6})
      foe.flash=.36
    }
  }
  const run=won=>{
    const total=Math.max(...[...tracks.values()].map(list=>list.at(-1)?.[0] ?? 0))+20
    for (const [f,list] of tracks) if (list.length) {
      const down=won && f===foe, played=f.box.animate([...list[0][0]?[[0]]:[],...list,[total,...down?list.at(-1).slice(1):[]]].map(([t,x=0,y=0,turn=0,w=1,h=1,easing='linear'])=>
      ({offset:t/total,translate:x+'px '+y+'px',rotate:turn+'deg',transform:`scale(${w},${h})`,easing})),{duration:total,fill:down?'forwards':'none'})
      if (down) bow=played
      else moves.push(played)
    }
    cue(total,()=>show?.end())
    return done
  }
  // free: the next move may begin at any time and ends this one.
  show={free,start:performance.now(),end() {
    timers.forEach(clearTimeout)
    moves.forEach(m=>m.cancel())
    bow?.finish() // Stays down until the scene closes.
    for (const el of scene.querySelectorAll('#damage,#gained')) el.removeAttribute('style')
    scene.querySelector('.leaving')?.remove()
    ally.box.style.removeProperty('opacity')
    hero.pose(0)
    show=null
    for (const r of roles) if (cast[r]) ground(cast[r])
    resolve()
  }}
  return {hero,ally,foe,k,go,cue,moves,say,mend,shake,trail,bless,run}
}
// Plays one turn and resolves when both sides are back, or at once when the player taps. Null: show the still version.
// hear(part): plays that part of `voices`.
function play(id,b,hear) {
  if (show?.free) show.end()
  if (!ready() || show || still()) return null
  const {hero,ally,foe,k,go,cue,say,mend,shake,trail,bless,run}=stagehand()
  const art=id===15, joint=id===8, spirit=art || joint, heal=id===9
  const gift=gifts[ally.n], ink=spirit?gift.ink:inkOf(id), won=!b.enemy
  const hit=heal?80:spirit?430:300, blow=hit+150, home=blow+(foe.look.act==='slam'?610:700)

  if (heal) {
    go(hero,[140,0,-9*k,0,.98,1.03,'ease-in-out'],[330])
    mend()
    cue(0,()=>hear('hit'))
    cue(hit,()=>say(hero,'＋'+b.gain,'#b9ffd9'))
  } else {
    const target=point(foe,.36,.45), way=(f,[x,y],[a,z])=>[x-point(f,a,z)[0],y-point(f,a,z)[1]]
    cue(spirit?60:20,()=>hear('start'))
    if (spirit) {
      const move=joint?'leap':gift.move, away=move!=='cast' && move!=='slam'
      go(ally,...flights[move](...way(ally,target,[.5,.5]),k))
      cue(0,()=>{ ally.gust=1.7 })
      for (let t=0;t<170;t+=28) cue(t,()=>spray(...point(ally,between(.2,.8),between(.3,.9)),3,inks[ink],{speed:60,up:50,fall:-60,size:3*k}))
      if (away) trail(ally,190,hit,inks[ink][0])
      else for (let t=230;t<hit;t+=40) cue(t,()=>stream(point(ally,.7,.4),target,9,inks[ink],(hit-t)/1000+.04,4.5*k))
      if (move==='slam') cue(330,()=>{
        const [x,y]=point(ally,.5,.85)
        rings.push({x,y,t:0,life:.45,c:inks[ink][0],r:300*k,flat:true})
        shake(.7)
      })
    }
    if (!spirit || joint) {
      const at=hit-300, dx=way(hero,point(foe,.2,0),[.92,0])[0], dy=-18*k
      if (at) go(hero,[at])
      go(hero,[at+110,-12*k,3*k,0,1.05,.94,'cubic-bezier(.4,0,.9,.6)'],[hit,dx,dy,11,1.05,1.05],[at+360,dx,dy,11,1.05,1.05,'ease-in-out'],
        [at+480,dx*.42,-50*k,-7],[at+600,0,0,0,1.06,.91],[at+670])
      cue(at+110,()=>{ hero.pose(1); hero.gust=1.6 })
      cue(at+205,()=>hero.pose(2))
      cue(at+360,()=>hero.pose(0))
      trail(hero,at+130,hit,inks[ink][0])
    }
    cue(hit,()=>hear('hit'))
    go(foe,[hit],[hit+70,28*k,-6*k,4.5,1,1,'ease-out'],[blow,8*k,0,1,1,1,'ease-in-out'])
    // Stories end with a creature that calms down, not with one that dies: it lowers its head and light drifts off.
    if (won) {
      const rest=[2*k,(foe.look.act==='dive'?26:4)*k,-12,1.05,.85]
      go(foe,[blow+380,...rest],[blow+600,...rest])
      cue(blow+60,()=>hear('end'))
      for (let t=blow;t<blow+520;t+=34) cue(t,()=>{
        foe.gust=.35
        spray(...point(foe,between(.15,.9),between(.25,.85)),5,inks.spirit,{speed:40,up:95,fall:-80,size:5*k,life:.9})
      })
    } else if (!b.received) go(foe,[hit+260])
    cue(hit,()=>{
      const [x,y]=point(foe,.34,.5), boons=art?gift.boons:[]
      if (joint) burst('spirit',x,y,k*1.15)
      burst(ink,x,y,k,!spirit)
      foe.flash=.3
      foe.gust=1.8
      shake(spirit?1.2:.8)
      if (art) {
        const own=boons.includes('heal') || boons.includes('shield'), [a,z]=own?point(hero,.5,.55):point(foe,.4,.5)
        signs.push({mark:gift.mark,c:inks[ink],x:a,y:z,t:0,life:.75,r:(own?122:125)*k})
      }
      bless(boons,ink)
      if (b.damage) say(foe,'−'+b.damage,'#fff3cf')
      if (b.gain) say(hero,'＋'+b.gain,'#b9ffd9','#gained')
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
      hear('back')
      say(hero,'−'+b.received,'#ffb59a')
    })
  }
  return run(won)
}
// One companion leaves and the other leaps in with the bond of the two. change(): puts the new one in place.
// type: the entry of `duets`, if they have one. gain: health it brings. hear(names): sounds of score.mjs.
async function swap(change,type,gain,hear) {
  const {on={},boons=[]}=duets[type] ?? {}
  if (!ready() || show || still()) {
    change()
    void join('ally')
    hear(['relay',...boons])
    return
  }
  const {hero,ally,foe,k,go,cue,moves,say,shake,bless,run}=stagehand(true), mine=show
  const {offsetLeft:x,offsetTop:y,offsetWidth:w}=ally.box, scale=getComputedStyle(ally.box).scale, old=document.createElement('canvas'), ink=inks[gifts[ally.n].ink]
  // From here on the old one is a picture that goes its own way.
  ally.draw(0)
  old.width=ally.canvas.width
  old.height=ally.canvas.height
  old.getContext('2d').drawImage(ally.canvas,0,0)
  old.className='leaving'
  Object.assign(old.style,{left:x+w*(-PAD)+'px',width:w*(1+PAD*2)+'px',top:y+w*((100-ally.tall)/2-ally.tall*PAD)/100+'px',height:w*ally.tall*(1+PAD*2)/100+'px'})
  const away=scale.startsWith('-')?'1 1':'-1 1' // Turns round before it goes.
  scene.append(old)
  old.animate([{translate:'0 0',rotate:'0deg',scale,opacity:1,easing:'ease-in-out'},
    {translate:`0 ${5*k}px`,rotate:'0deg',scale:away,opacity:1,offset:.32,easing:'cubic-bezier(.4,0,.8,.7)'},
    {translate:`${-70*k}px ${-54*k}px`,rotate:'-7deg',scale:away,opacity:.9,offset:.66,easing:'linear'},
    {translate:`${-180*k}px ${-40*k}px`,rotate:'-14deg',scale:away,opacity:0}],{duration:380,fill:'forwards'})
  for (let t=60;t<330;t+=30) cue(t,()=>spray(x+w*(between(.2,.8)-t/700),y+w*between(.3,.8),3,ink,{speed:50,up:40,fall:-50,size:3*k}))
  hero.gust=1.5
  hear(['relay'])
  change()
  ally.box.style.opacity=0
  await Promise.all([join('ally'),new Promise(done=>{ cue(200,done) })])
  if (show!==mine) return
  if (!ready()) return show.end()
  const {act}=ally.look, kind=act==='slam'?act:act?'glide':'leap', land=280, bright=inks[gifts[ally.n].ink]
  moves.push(ally.box.animate([{opacity:0},{opacity:1}],{duration:110}))
  ally.gust=1.9
  go(ally,...arrivals[kind](k),...type?[[land+660]]:[])
  cue(land,()=>{
    const [a,z]=point(ally,.5,.86)
    spray(a,z,18,bright,{speed:150*k,up:50,fall:240,size:3.4*k,life:.45})
    if (kind!=='glide') rings.push({x:a,y:z,t:0,life:.4,c:bright[0],r:(kind==='slam'?230:110)*k,flat:true})
    if (kind==='slam') shake(.7)
    hear(['land',...boons])
    if (!type) return
    // Two emblems at one place: the second one lies inside the first or crosses it.
    Object.entries(on).forEach(([n,who],i,all)=>{
      const {mark,ink}=gifts[n], [a,z]=who==='hero'?point(hero,.5,.55):point(foe,.4,.5), both=i && who===all[0][1]
      signs.push({mark,c:inks[ink],x:a,y:z,t:-.1*i,life:.8,r:(both && who==='hero'?88:125)*k,flip:both})
    })
    bless(boons,gifts[ally.n].ink)
    hero.gust=1.8
    if (gain) say(hero,'＋'+gain,'#b9ffd9','#gained')
  })
  void run()
}
// The tap that starts a move often comes in pairs, so the first moments cannot be skipped.
function skip(now) {
  if (show && (now || performance.now()-show.start>180)) show.end()
}
export const arena={enter,play,swap,stroll,skip,leave}
