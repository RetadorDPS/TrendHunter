'use strict'
// Recorrido a pie. Colisiones puras en metros, comprobables sin pantalla. Planta: x este, z sur.
const Paseo=(()=>{
  const LAB=typeof module!=='undefined'?require('./laboratorio'):Laboratorio
  const SEDE=typeof module!=='undefined'?require('./sede'):Sede
  const ENERGIA=typeof module!=='undefined'?require('./energia'):Energia
  const INSTALACION=typeof module!=='undefined'?require('./instalacion'):Instalacion
  const RESERVA=typeof module!=='undefined'?require('./reserva'):Reserva
  const OBS=typeof module!=='undefined'?require('./observatorio'):Observatorio
  const TERMO=typeof module!=='undefined'?require('./termoreal'):TermoReal
  const FLEXION=typeof module!=='undefined'?require('./flexion'):Flexion
  const RADIO=.32,ESCALON=.45,OJOS=1.66,INF=Infinity,px=330,pz=-70
  // Cajas [x0,x1,z0,z1,altura]. Las bajas se suben, las altas cierran el paso.
  const cajas=[
    [-36.4,13.4,-13.4,-12.45,INF],[-36.4,-35.7,-13.4,13.5,INF],[12.55,13.4,-13.4,13.5,INF],[-36.4,-7.4,12.8,13.5,INF],[9.4,13.4,12.8,13.5,INF],[-7.6,-5.1,13.2,14.3,INF],
    [-34.6,-10.4,-10.05,-8.75,.16],[3.25,12.1,-12.3,-11,INF],[8.7,10.1,2.4,4.8,INF],[-35.4,-27,10.5,11.3,INF],[-22.6,-15.4,9.3,12.2,INF],[10.2,12.55,8.3,10.8,INF],[3.7,5,-4.15,-2.85,INF],
    ...Array.from({length:7},(_,i)=>[-33.5+3.3*i,-30.5+3.3*i,-7.15,-4.85,INF]),
    [-109.3,-90.7,-7.3,-.7,INF],...Array.from({length:8},(_,i)=>[-154.3,-79.2,-62+8*i,-58+8*i,INF]),...Array.from({length:9},(_,i)=>[41.1+3.6*i,42.9+3.6*i,73.8,78.2,INF]),
    [px-8.5,px+8.5,pz-8.5,pz+8.5,2.1],...Array.from({length:8},(_,i)=>[px-8.75-.45*i,px-8.25-.45*i,pz-1.5,pz+1.5,2.1-.26*i]),
    ...[-3,1.5].flatMap(a=>Array.from({length:13},(_,i)=>[px+a,px+a+1.5,-61.5+2*i,-59.5+2*i,2.1*(1-(i+.5)/13)])),
    [275,317,-15.1,-14.9,INF],[333.8,385,-15.1,-14.9,INF],[275,385,-125.1,-124.9,INF],...LAB.obstaculos.cajas,...SEDE.obstaculos.cajas,...ENERGIA.obstaculos.cajas,...INSTALACION.obstaculos.cajas,...RESERVA.obstaculos.cajas,...OBS.obstaculos.cajas,...TERMO.obstaculos.cajas,...FLEXION.obstaculos.cajas]
  // Discos [x,z,radio].
  const discos=[[-3.3,-3.7,.75],[3.3,-3.7,.75],[88,96,1.7],[30,70,.12],[34,70,.12],[38,70,.12],[px,pz,2],[px-34,pz-30,1.3],[px+34,pz-30,1.3],[px+14,pz+38,1.3],[px-42,pz+14,4.6],[px-42,pz+26,4.6],[px+42,pz+18,4.6],[px+30,pz-32,1],
    ...[-7.5,-4.5].flatMap(a=>[-1.5,1.5].map(b=>[px+a,pz+b,.25])),...Array.from({length:10},(_,i)=>[26+32*i,44.5,.15]),...LAB.obstaculos.discos,...SEDE.obstaculos.discos,...OBS.obstaculos.discos]
  const LIMITE=[-225,690,-235,195]
  function altura(x,z,y){let h=0;for(const c of cajas)if(c[4]<=y+ESCALON&&c[4]>h&&x>=c[0]&&x<=c[1]&&z>=c[2]&&z<=c[3])h=c[4];return h}
  function libre(x,z,y,mas=[]){
    if(x<LIMITE[0]||x>LIMITE[1]||z<LIMITE[2]||z>LIMITE[3])return false
    for(const c of cajas)if(c[4]>y+ESCALON){const a=Math.max(c[0]-x,0,x-c[1]),b=Math.max(c[2]-z,0,z-c[3]);if(a*a+b*b<RADIO*RADIO)return false}
    for(const l of [discos,mas])for(const d of l){const r=d[2]+RADIO,a=x-d[0],b=z-d[1];if(a*a+b*b<r*r)return false}
    return true
  }
  // Avanza en tramos cortos y desliza por las paredes. Si algo móvil ya toca a la persona, puede alejarse.
  function mover(p,dx,dz,mas=[]){
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.12)),vale=(x,z)=>{const y=altura(x,z,p.y);if(!libre(x,z,p.y)||!libre(x,z,y))return false // Un borde alto actúa como barandilla.
      if(libre(x,z,y,mas))return true
      return mas.every(d=>{const r=d[2]+RADIO,a=Math.hypot(x-d[0],z-d[1]);return a>=r||a>Math.hypot(p.x-d[0],p.z-d[1])+1e-9})}
    for(let i=0;i<n;i++){const a=dx/n,b=dz/n;if(vale(p.x+a,p.z+b)){p.x+=a;p.z+=b}else if(vale(p.x+a,p.z))p.x+=a;else if(vale(p.x,p.z+b))p.z+=b;else break;p.y=altura(p.x,p.z,p.y)}
    return p
  }
  // Interiores con alumbrado propio: límites, dos focos y su intensidad.
  const interiores=[{caja:[-36,13,-13,13],borde:3,focos:[[1,24,4],[-23,9.5,3]],fuerza:[120,60]},{caja:[LAB.X0,LAB.X1,LAB.Z0,LAB.Z1],borde:1.6,focos:[[88.5,3.9,57],[96.5,3.9,56]],fuerza:[15,15]},{caja:[SEDE.X0,SEDE.X1,SEDE.Z0,SEDE.Z1],borde:1.6,focos:[[53.5,3.9,92.5],[69,3.9,92.5]],fuerza:[22,22]},{caja:[ENERGIA.X0,ENERGIA.X1,ENERGIA.Z0,ENERGIA.Z1],borde:1.6,focos:[[-113.5,3.7,14],[-105,3.7,14]],fuerza:[14,14]},{caja:[OBS.CX-4.9,OBS.CX+4.9,OBS.CZ-4.9,OBS.CZ+4.9],borde:2.4,focos:[[OBS.CX-3.5,2.6,OBS.CZ-3],[OBS.CX+3.5,2.6,OBS.CZ+2]],fuerza:[3.5,3.5]}]
  function dentro(x,z){let r={f:0,i:0};interiores.forEach((q,i)=>{const c=q.caja,d=Math.max(c[0]-x,x-c[1],c[2]-z,z-c[3]),f=Math.max(0,Math.min(1,.5-d/q.borde));if(f>r.f)r={f,i}});return r}
  const entradas={'Nave de integración':[3,20,0],'Plataforma de ensayos':[326,-8,-.1],'Laboratorio térmico':[94.3,57.6,.66],'Electricidad y agua caliente':[89.1,55.4,Math.PI],'Banco de flexión':[-25.3,8.1,Math.PI+.12],'Un termo de verdad':[98.2,59.2,-.2],'Centro de control':[60.4,97.2,.1],'Centro de energía':[-110,17.3,0],'Apagón con reserva':[-112.1,14.2,Math.PI/2],Observatorio:[-95.2,66.6,Math.PI+.5],'Energía y observatorio':[-86,11,.55]}
  // Mandos: teclado, arrastre y palanca táctil. Devuelve lo que pide la persona, sin moverla.
  function mandos(lienzo,palanca,activo){
    const teclas=new Set(),v={x:0,y:0},giro={yaw:0,pitch:0},usa=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']
    const enCampo=e=>/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)
    addEventListener('keydown',e=>{if(activo()&&usa.includes(e.code)&&!enCampo(e)){teclas.add(e.code);e.preventDefault()}});addEventListener('keyup',e=>teclas.delete(e.code));addEventListener('blur',()=>teclas.clear())
    let mira=null;lienzo.addEventListener('pointerdown',e=>{if(activo()&&mira===null){mira=[e.pointerId,e.clientX,e.clientY];lienzo.setPointerCapture(e.pointerId)}})
    lienzo.addEventListener('pointermove',e=>{if(mira?.[0]!==e.pointerId)return;giro.yaw+=(e.clientX-mira[1])*.0045;giro.pitch+=(e.clientY-mira[2])*.0038;mira[1]=e.clientX;mira[2]=e.clientY})
    for(const t of ['pointerup','pointercancel'])lienzo.addEventListener(t,e=>{if(mira?.[0]===e.pointerId)mira=null})
    const bola=palanca.firstElementChild;let dedo=null
    const lleva=e=>{const r=palanca.getBoundingClientRect(),R=r.width/2;let a=(e.clientX-r.left-R)/R,b=(e.clientY-r.top-R)/R;const n=Math.hypot(a,b);if(n>1){a/=n;b/=n}v.x=a;v.y=b;bola.style.transform='translate('+a*R*.6+'px,'+b*R*.6+'px)'}
    palanca.addEventListener('pointerdown',e=>{dedo=e.pointerId;palanca.setPointerCapture(dedo);lleva(e)});palanca.addEventListener('pointermove',e=>{if(dedo===e.pointerId)lleva(e)})
    for(const t of ['pointerup','pointercancel'])palanca.addEventListener(t,()=>{dedo=null;v.x=v.y=0;bola.style.transform=''})
    return ()=>{const k=c=>teclas.has(c)?1:0,o={lado:v.x+k('KeyD')-k('KeyA'),frente:-v.y+k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown'),giro:k('ArrowLeft')-k('ArrowRight'),corre:k('ShiftLeft')||k('ShiftRight')||Math.hypot(v.x,v.y)>.97,yaw:giro.yaw,pitch:giro.pitch};giro.yaw=giro.pitch=0;return o}
  }
  return {RADIO,OJOS,ESCALON,cajas,discos,altura,libre,mover,dentro,interiores,entradas,mandos}
})()
if(typeof module!=='undefined')module.exports=Paseo
