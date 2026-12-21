'use strict'
const $=s=>document.querySelector(s)
const local=location.protocol==='file:' || location.hostname!=='127.0.0.1' || location.pathname!=='/'
const key='genesis-campanas-02'
let memoria='[]',persistente=true
function historial(){
  try{if(persistente)return JSON.parse(localStorage.getItem(key)||'[]')}
  catch(e){if(e instanceof SyntaxError)throw e;persistente=false}
  return JSON.parse(memoria)
}
function guardar(h){
  memoria=JSON.stringify(h)
  try{if(persistente)localStorage.setItem(key,memoria)}catch{persistente=false}
  if(!persistente)$('#mode').textContent='SOLO MEMORIA · EXPORTA ANTES DE SALIR'
}
let actualCamp,seleccion,tiempo=0,enMarcha=false,ocupado=false
const preview=()=>({n:0,nombre:'Vista previa',...estudio(2)[0]})
function elegir(r){
  seleccion=r;tiempo=0;enMarcha=false
  $('#play').textContent='Reproducir'
  $('#flight').textContent=(r.n?'#'+r.n+' · '+r.nombre:'Vista previa · 2 kg')+' / '+r.estado+' · '+r.max.toFixed(2)+' m'
  $('#spec').textContent=r.p.carga+' kg de propelente · '+r.p.seca+' kg en seco · '+r.p.empuje+' N · '+r.p.flujo+' kg/s · ρ₀ '+r.p.rho+' kg/m³ · CdA '+r.p.cdA+' m² · paso '+(r.dt||.02)*1000+' ms'
  for(const b of $('#rows').children)b.setAttribute('aria-pressed',+b.dataset.n===r.n)
}
function mostrar(c){
  if(actualCamp && c && c.id===actualCamp.id && c.estado===actualCamp.estado && c.ensayos.length===actualCamp.ensayos.length)return
  const cambio=c?.id!==actualCamp?.id
  actualCamp=c
  const e=c?.ensayos||[],estado=c?.estado||'lista'
  for(const b of document.querySelectorAll('[data-a]'))b.disabled=!({nueva:['lista','detenida','completa'],pausar:['activa'],reanudar:['pausada'],detener:['activa','pausada']})[b.dataset.a].includes(estado)
  $('#save').disabled=!c
  $('#status').textContent=estado.toUpperCase()+' · '+e.length+'/12 · 0 €'
  $('progress').value=e.length
  $('#hyp').textContent=c?.hipotesis||'Compara cuatro cargas en aire y vacío. El equipo repetirá el caso con mayor discrepancia entre los controles.'
  $('#decision').textContent=c?.decisiones.at(-1)||'Inicia la campaña para registrar la hipótesis.'
  $('#report').textContent=[c?.motivo,c?.informe].filter(Boolean).join('. ')
  $('#criteria').textContent=c?.criterio||''
  $('#rows').replaceChildren()
  for(const r of [...e].reverse()){
    const b=document.createElement('button')
    b.dataset.n=r.n
    b.textContent='#'+r.n+' '+r.nombre+' · '+r.p.carga+' kg · '+(r.estado==='Apogeo'?r.max.toFixed(2)+' m':'Sin despegue')+' · '+r.dt*1000+' ms'
    b.onclick=()=>elegir(r)
    b.setAttribute('aria-pressed',r.n===seleccion?.n)
    $('#rows').append(b)
  }
  if(!seleccion||cambio||(!seleccion.n&&e.length&&!enMarcha))elegir(e.at(-1)||preview())
  $('#team').replaceChildren()
  for(const [rol,tarea] of Object.entries({Atlas:'Dirección · '+estado,Newton:'Física · SI, altura máxima de 10 km',Vega:'Operaciones · '+e.length+' ensayos registrados',Euler:'Cálculo · '+diferencias(c||{ensayos:[]}).length+' pares comparados',Sócrates:'Revisión · '+e.filter(r=>r.original).length+' réplicas',Minerva:'Archivo · '+(c?.id||'en espera')})){
    const p=document.createElement('p');p.textContent=rol+' — '+tarea;$('#team').append(p)
  }
  $('#log').replaceChildren()
  for(const s of c?.decisiones||[]){const li=document.createElement('li');li.textContent=s;$('#log').append(li)}
}
async function actualizar(a){
  if(ocupado&&!a)return
  if(ocupado){setTimeout(()=>actualizar(a),100);return}
  ocupado=true
  try{
    if(local){
      const h=historial()
      let c=h.at(-1)
      if(a){c=ordenar(c,a);if(a==='nueva')h.push(c)}
      else if(c?.estado==='activa')avanzar(c)
      if(c && (a||c.estado==='activa'||c.estado!==actualCamp?.estado))guardar(h)
      mostrar(c)
    }else{
      const res=await fetch('/'+(a||'estado'),a?{method:'POST',headers:{'X-Genesis':'1'}}:{})
      if(!res.ok)throw Error('Revisa el estado del servidor')
      mostrar(await res.json())
    }
    $('#warning').textContent=''
  }catch(err){$('#warning').textContent='No se pudo sincronizar. '+err.message}
  finally{ocupado=false}
}
$('#mode').textContent=local?'LOCAL · MANTÉN ESTA PESTAÑA ABIERTA':'SQLITE · PROCESO INDEPENDIENTE'
for(const b of document.querySelectorAll('[data-a]'))b.onclick=()=>actualizar(b.dataset.a)
$('#save').onclick=async()=>{
  const data=local?historial():await (await fetch('/archivo')).json()
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
  a.download='genesis-campanas.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
mostrar(null);actualizar();setInterval(()=>actualizar(),local?1200:500)

// Proyección en perspectiva en metros. Las caras se recortan en el plano cercano.
const canvas=$('canvas'),ctx=canvas.getContext('2d'),cam=$('#cam')
let X=5,Y=1.65,Z=-17,yaw=-.28,pitch=.12,drag,prev=0
const keys=new Set()
function caminar(){cam.selectedIndex=2;Y=1.65}
function tecla(k){if('wasdqe'.includes(k)&&k.length===1){caminar();keys.add(k)}}
window.onkeydown=e=>tecla(e.key.toLowerCase())
window.onkeyup=e=>keys.delete(e.key.toLowerCase())
window.onblur=()=>keys.clear()
for(const b of document.querySelectorAll('[data-k]')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);tecla(b.dataset.k)}
  b.onlostpointercapture=()=>keys.delete(b.dataset.k)
}
canvas.onpointerdown=e=>{caminar();drag=e;canvas.setPointerCapture(e.pointerId)}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
  if(!drag)return
  yaw-=(e.clientX-drag.clientX)*.006
  pitch=Math.max(-1.3,Math.min(1.55,pitch+(e.clientY-drag.clientY)*.006));drag=e
}
cam.onchange=()=>{
  if(cam.selectedIndex===3){X=-10;Z=1;Y=1.65;yaw=0;pitch=0}
  else if(cam.selectedIndex===2)caminar()
  else {X=5;Y=1.65;Z=-17;yaw=-.28;pitch=.12}
}
$('#play').onclick=()=>{
  if(tiempo>=seleccion.t)tiempo=0
  enMarcha=!enMarcha
  if(enMarcha&&cam.selectedIndex===0)cam.selectedIndex=1
  $('#play').textContent=enMarcha?'Pausar vuelo':'Reproducir'
}
$('#time').oninput=e=>{tiempo=seleccion.t*e.target.value/1000;enMarcha=false;$('#play').textContent='Reproducir'}
function muestra(r,t){
  const b=r.serie.findIndex(s=>s.t>=t)
  if(b<1)return b===0?r.serie[0]:r.serie.at(-1)
  const l=r.serie[b-1],u=r.serie[b],f=(t-l.t)/(u.t-l.t)
  return {h:l.h+f*(u.h-l.h),v:l.v+f*(u.v-l.v)}
}
const paredes=[[-14,2,.2,9],[-6,2,.2,9],[-10,6.5,8,.2],[-12.6,-2.5,2.8,.2],[-7.4,-2.5,2.8,.2]]
function frame(now){
  const dt=Math.min(.1,(now-prev)/1000);prev=now
  if(enMarcha){
    tiempo=Math.min(seleccion.t,tiempo+dt*parseFloat($('#speed').value))
    if(tiempo===seleccion.t){enMarcha=false;$('#play').textContent='Repetir'}
  }
  $('#time').value=1000*tiempo/seleccion.t
  const {h,v}=muestra(seleccion,tiempo)
  $('#hud').textContent=tiempo.toFixed(2)+' s　'+h.toFixed(2)+' m　'+v.toFixed(1)+' m/s'
  const {sin,cos}=Math
  if(cam.selectedIndex===1)pitch=Math.atan2(h+.4,17.72)
  const step=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  yaw+=dt*1.6*step('e','q')
  const x=X+dt*4*(step('w','s')*sin(yaw)+step('d','a')*cos(yaw))
  const z=Z+dt*4*(step('w','s')*cos(yaw)-step('d','a')*sin(yaw))
  if(Math.abs(x)<32&&Math.abs(z)<32&&!paredes.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.24&&Math.abs(z-b)<d/2+.24)){X=x;Z=z}
  const W=canvas.clientWidth,H=canvas.clientHeight,s=Math.min(devicePixelRatio,1.6),f=Math.min(W,H)*.95
  if(canvas.width!==Math.round(W*s)||canvas.height!==Math.round(H*s)){canvas.width=Math.round(W*s);canvas.height=Math.round(H*s)}
  ctx.setTransform(s,0,0,s,0,0)
  const sky=ctx.createLinearGradient(0,0,0,H)
  sky.addColorStop(0,'#24507b');sky.addColorStop(1,'#bedfe5');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H)
  ctx.fillStyle='#426264';ctx.fillRect(0,H/2+f*Math.tan(pitch),W,H*10)
  const faces=[]
  function punto(x,y,z){
    const dx=x-X,dz=z-Z,dy=y-Y,d=dx*sin(yaw)+dz*cos(yaw)
    return [dx*cos(yaw)-dz*sin(yaw),dy*cos(pitch)-d*sin(pitch),d*cos(pitch)+dy*sin(pitch)]
  }
  function cara(points,color){
    const pts=[]
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length]
      if(a[2]>=.05)pts.push(a)
      if((a[2]>=.05)!==(b[2]>=.05))pts.push(a.map((v,j)=>v+(b[j]-v)*(.05-a[2])/(b[2]-a[2])))
    }
    if(pts.length>2)faces.push({pts,color,depth:pts.reduce((a,b)=>a+b[2],0)/pts.length})
  }
  function box(x,y,z,w,l,d,c,k=c,top=c){
    const a=Array.from({length:8},(_,i)=>punto(x+(i&1?w:-w)/2,y+(i&2?l:0),z+(i&4?d:-d)/2))
    const side=(ids,col)=>cara(ids.map(i=>a[i]),col)
    if(Z<z-d/2)side([0,1,3,2],c)
    if(Z>z+d/2)side([4,5,7,6],c)
    if(X>x+w/2)side([1,5,7,3],k)
    if(X<x-w/2)side([0,4,6,2],k)
    if(Y>y+l)side([2,3,7,6],top)
    if(Y<y)side([0,1,5,4],k)
  }
  for(let i=-6;i<=6;i++){
    box(i*4,0,0,.03,.004,56,'#668181')
    box(0,0,i*4,56,.004,.03,'#668181')
  }
  for(let i=-6;i<7;i++){
    box(i*7,0,37,6,2+Math.abs(i*13%7),5,'#527787','#396075')
  }
  for(const [x,z,w,d] of paredes)box(x,0,z,w,4,d,'#dee3db','#a3bcc1')
  box(-10,4,2,8.5,.4,9.5,'#15455a','#1b3341')
  box(-10,3,-2.55,3,.9,.28,'#278b87')
  box(-10,0,4,4,.9,1,'#243b4c','#657d87','#debe91')
  box(-10,.9,4,1.5,.9,.12,'#173649')
  for(let i=0;i<4;i++)box(-10.52+i*.33,1,3.91,.2,.1+i*.16,.04,'#65ead0')
  function persona(x,z){
    for(const a of [-.13,.13])box(x+a,0,z,.19,.78,.28,'#163646')
    box(x,.65,z,.57,.8,.36,'#eff7f0','#98bec8')
    box(x,1.45,z,.38,.38,.38,'#bc896d','#965f46')
    box(x,1.76,z,.4,.13,.42,'#293948')
    box(x+.13,1.18,z-.2,.12,.16,.03,'#27ad9e')
  }
  persona(-11.5,3);persona(-4,-4);persona(5,2)
  box(0,0,0,6,.12,6,'#354657','#203546','#84969b')
  for(const x of [-2,2])box(x,.12,0,.14,.02,5,'#ffb856')
  box(0,h+.12,0,.46,2,.46,'#f6f7e9','#bfcdd5')
  box(0,h+2.12,0,.4,.38,.4,'#ff804e','#ca5340')
  box(0,h+.4,0,.47,.23,.47,'#245068')
  for(const x of [-.31,.31])box(x,h+.12,0,.17,.48,.25,'#f58b52')
  faces.sort((a,b)=>b.depth-a.depth)
  for(const {pts,color} of faces){
    ctx.fillStyle=color;ctx.beginPath()
    for(const [x,y,z] of pts)ctx.lineTo(W/2+f*x/z,H/2-f*y/z)
    ctx.closePath();ctx.fill()
  }
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
