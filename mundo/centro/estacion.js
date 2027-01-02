'use strict'
// Estación solar en órbita de la Tierra. Lugar, sombra, potencia y batería salen de genesis.orbita/v1 (sesión B).
// Aquí solo se coloca y se dibuja. El tamaño de la estación está aumentado para que se vea; cuánto, se dice en pantalla.
const Estacion=(()=>{
  const LARGO=26,CELDAS=10,MIN=6e4,RAD=Math.PI/180
  const inicio=r=>Date.parse(r.inicio_UTC),paso=(r,h)=>Math.max(0,Math.min(r.series.luz.length-1,Math.floor(h*3600/r.paso_s+1e-9)))
  // Energía servida en cada paso: la que da el panel más la que sale de la batería, con sus pérdidas. Repite las cuentas de B.
  const servidas=new WeakMap()
  function servida(r){
    if(servidas.has(r))return servidas.get(r);const {luz,generacion_W:G,carga_kWh:C}=r.series,h=r.paso_s/3600,e=Math.sqrt(r.entrada.rendimiento_pct/100),d=r.entrada.demanda_W*h/1000,s=new Float64Array(luz.length+1)
    for(let k=0;k<luz.length;k++){const g=G[k]*h/1000,c=k?C[k-1]:r.entrada.bateria_kWh;s[k+1]=s[k]+(d-(g>=d?d:Math.min(d,g+(c-C[k])*e)))}servidas.set(r,s);return s
  }
  function lectura(r,horas){const k=paso(r,horas),f=servida(r),d=r.entrada.demanda_W*r.paso_s/3.6e6;return {horas,luz:r.series.luz[k],generacion_W:r.series.generacion_W[k],carga_kWh:horas?r.series.carga_kWh[k]:r.entrada.bateria_kWh,falta_kWh:horas>=r.entrada.horas?f.at(-1):horas?f[k+1]:0,sirve:d?1-(f[k+1]-f[k])/d:1}}
  // Del ecuador y equinoccio de la fecha a ICRF, los ejes de astros.js: se deshace el giro medio de la Tierra y su precesión.
  function aICRF(ms){const G=Astros.giro(ms),d=ms/864e5+2440587.5-2451545,u=d/36525,g=((280.46061837+360.98564736629*d+.000387933*u*u)%360)*RAD,c=Math.cos(g),s=Math.sin(g);return v=>Astros.deshace(G,[c*v[0]+s*v[1],c*v[1]-s*v[0],v[2]])}
  const marcoEn=(r,s)=>{const p=r.entrada;return OrbitaGenesis.marco(p.altura_km,p.inclinacion_grados,p.nodo_grados+OrbitaGenesis.deriva(p.altura_km,p.inclinacion_grados)*s)}
  // Posición respecto a la Tierra, km, ICRF. Fuera del día calculado se queda en el extremo.
  function lugar(r,ms){const s=Math.max(0,Math.min(r.entrada.horas*3600,(ms-inicio(r))/1000));return aICRF(ms)(marcoEn(r,s).en(2*Math.PI*s/OrbitaGenesis.periodo(r.entrada.altura_km)))}
  // Una vuelta completa, con la luz que llega a cada punto.
  function vuelta(r,ms,n){const s=Math.max(0,Math.min(r.entrada.horas*3600,(ms-inicio(r))/1000)),m=marcoEn(r,s),S=OrbitaGenesis.sol(ms).v,f=aICRF(ms);return Array.from({length:n},(_,i)=>{const p=m.en(2*Math.PI*i/n);return {p:f(p),luz:OrbitaGenesis.luz(p,S)}})}
  // Perpendicular al plano de la órbita, ICRF.
  const perpendicular=(r,ms)=>aICRF(ms)(marcoEn(r,Math.max(0,Math.min(r.entrada.horas*3600,(ms-inicio(r))/1000))).polo)
  // Largo dibujado en miles de km. De cerca no puede tocar la Tierra.
  const tam=(altura_km,cerca)=>{const a=(OrbitaGenesis.RT+altura_km)/1000;return cerca?Math.min(.08*a,.3*altura_km/1000):.08*a}
  const aumento=(altura_km,cerca)=>tam(altura_km,cerca)*1e6/LARGO
  function crear(){
    const T=THREE,{Obra}=Nucleo,grupo=new T.Group(),o=new Obra(),m=new T.Matrix4(),c=new T.Color();grupo.visible=false
    // En metros. Las alas miran al Sol, hacia +z: dos de 3,6 × 10,4 m, los 75 m² del cálculo.
    o.cil('pintura','#e6eaec',0,-3.4,-1.2,1.5,6.8,1.5,28).cil('metal','#aab4b9',0,3.4,-1.2,1.5,.7,.75,28).cil('metal','#8f9aa0',0,-4,-1.2,1,.6,1.5,28).caja('metal','#c9a24a',0,-1.1,.45,1.5,2.2,.5)
    for(const y of [-2.5,-1.5,1.5,2.5])o.cil('metal','#98a3a9',0,y-.06,-1.2,1.54,.12,1.54,28)
    o.barra('metal','#9aa5ab',[-12.8,0,-.2],[12.8,0,-.2],.12,10).barra('metal','#9aa5ab',[0,4,-1.2],[0,5.4,-1.2],.06,8).poner('pintura','#f2f4f5',new T.SphereGeometry(.9,20,8,0,2*Math.PI,0,1),0,6.1,-1.2,Math.PI)
    for(const s of [-1,1]){const x=s*7.6;o.caja('metal','#aab4b9',x,-1.8,-.1,10.4,3.6,.05);for(let i=0;i<13;i++)for(let j=0;j<4;j++)o.caja('pintura',(i+j)%2?'#1c3d6b':'#20457a',x-5.2+.8*(i+.5),-1.8+.9*j+.03,-.05,.75,.84,.02)}
    grupo.add(o.grupo({sombra:false,recibe:false}))
    const haz=(n,g)=>{const x=new T.InstancedMesh(g,new T.MeshBasicMaterial(),n);x.frustumCulled=false;grupo.add(x);return x},celdas=haz(CELDAS,new T.BoxGeometry(1.1,.15,.06)),ventanas=haz(6,new T.BoxGeometry(.34,.34,.08))
    for(let i=0;i<CELDAS;i++)celdas.setMatrixAt(i,m.makeTranslation(0,-.92+.2*i,.74));for(let i=0;i<6;i++)ventanas.setMatrixAt(i,m.makeTranslation((i%3-1)*.55,i<3?2.05:-2,.27-.11*Math.abs(i%3-1)))
    const luz=new T.DirectionalLight('#fff3d6',2.6),cielo=new T.HemisphereLight('#9fb6d6','#2a2f38',.55);luz.position.set(2,3,10);luz.target=grupo;grupo.add(luz,cielo)
    let r=null,llenas=-1,sirve=null,visto=null
    function mostrar(x){r=x;grupo.visible=!!x;visto=null;llenas=-1;sirve=null}
    // capacidad: lo que queda de una batería gastada, de 0 a 1. Sin ella, se enseña la carga del ensayo.
    function mover(horas,capacidad=null){
      if(!r)return;const l=lectura(r,horas),parte=capacidad??(r.entrada.bateria_kWh?l.carga_kWh/r.entrada.bateria_kWh:0),n=parte<=1e-6?0:Math.max(1,Math.round(parte*CELDAS));visto={...l,parte};luz.intensity=.04+2.56*l.luz
      if(n!==llenas){llenas=n;for(let i=0;i<CELDAS;i++)celdas.setColorAt(i,c.set(i<n?n<=2?'#e8845a':'#6fd08c':'#20282c'));celdas.instanceColor.needsUpdate=true}
      const va=capacidad===null?l.sirve>.99:parte>0;if(va!==sirve){sirve=va;for(let i=0;i<6;i++)ventanas.setColorAt(i,c.set(va?'#ffdf9a':'#161c20'));ventanas.instanceColor.needsUpdate=true}
    }
    return {grupo,mostrar,mover,get dato(){return r},medir:()=>({visible:grupo.visible,celdas:llenas,ventanas:sirve,...visto})}
  }
  return {crear,lectura,servida,lugar,vuelta,perpendicular,aICRF,inicio,tam,aumento,LARGO,CELDAS}
})()
if(typeof module!=='undefined')module.exports=Estacion
