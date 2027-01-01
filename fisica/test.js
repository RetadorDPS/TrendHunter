'use strict'
const assert=require('node:assert/strict'),A=require('./ascenso'),M=require('./montaje')
const cerca=(a,b,rel,n)=>assert(Math.abs(a-b)<=rel*Math.abs(b),n+': '+a+' frente a '+b)
// Tolerancias fijadas antes de ejecutar. Atmósfera: tabla U.S. Standard Atmosphere 1976 (altitud geopotencial).
const geom=H=>6356766*H/(6356766-H)
for(const [H,rho,tol] of [[0,1.225,.001],[11000,.36392,.002],[20000,.08803,.002],[32000,.01322,.002],[47000,.001427,.003],[51000,.000862,.003],[71000,.0000642,.004]])
  cerca(A.atmosfera(geom(H)).densidad,rho,tol,'densidad '+H)
for(let h=0;h<150000;h+=100)assert(A.atmosfera(h+100).densidad<A.atmosfera(h).densidad)
// Órbita circular y elíptica: periodo, energía y momento tras una vuelta completa.
for(const k of [1,1.05]){
  const r=A.R+300000;let s=[0,r,Math.sqrt(A.MU/r)*k,0,1000];const o=A.orbita(...s),N=Math.ceil(o.periodo),h=o.periodo/N
  for(let i=0;i<N;i++)s=A.paso(s,h,{motor:null,ux:0,uy:1,k:1,area:0})
  const f=A.orbita(...s)
  assert(Math.hypot(s[0],s[1]-r)<1,'cierre '+Math.hypot(s[0],s[1]-r));cerca(f.energia,o.energia,1e-9,'energía');cerca(f.momento,o.momento,1e-9,'momento')
}
// Ecuación de Tsiolkovsky lejos de la Tierra y sin aire.
{const e=A.vehiculo.e2,flujo=e.empujeVacio/(e.isp*A.G0);let s=[0,1e13,0,0,10000];const T=6000/flujo,N=2000
  for(let i=0;i<N;i++)s=A.paso(s,T/N,{motor:e,ux:1,uy:0,k:1,area:0})
  cerca(s[2],e.isp*A.G0*Math.log(10000/4000),1e-8,'Tsiolkovsky')}
// Cuatro desenlaces calculados y convergencia al reducir el paso a la mitad.
const casos={nominal:{},exceso:{carga:2000},fallo:{fallo:120},flojo:{empuje:.7}}
const espera={nominal:'Órbita',exceso:'Suborbital',fallo:'Suborbital',flojo:'Sin despegue'}
const informe={}
for(const k in casos){
  const r=A.volar(casos[k]),f=A.volar(casos[k],{dt:.05})
  assert.equal(r.estado,espera[k]);assert.equal(f.estado,r.estado)
  informe[k]={estado:r.estado,max_km:+(r.max/1000).toFixed(2),cambio_m:+Math.abs(r.max-f.max).toFixed(2)}
  assert(Math.abs(r.max-f.max)<Math.max(1,r.max*.005),k+' convergencia '+(r.max-f.max))
  for(let i=0;i<r.serie.length;i++){
    const q=r.serie[i];assert(Object.values(q).every(v=>typeof v==='string'||Number.isFinite(v)))
    assert(q.h>=0&&q.p1>=0&&q.p2>=0&&(!i||q.t>r.serie[i-1].t))
  }
  assert(r.eventos.every((e,i)=>!i||e.t>=r.eventos[i-1].t))
}
{const r=A.volar(),m0=r.serie[0].m,f=r.serie.at(-1)
  cerca(m0-f.m,A.vehiculo.e1.propelente+A.vehiculo.e1.seca+A.vehiculo.cofia+A.vehiculo.e2.propelente-r.margen,1e-6,'masa')
  assert(r.deriva<1e-9);assert(r.orbita.perigeo>280000&&r.orbita.apogeo<320000)
  // Interpolación de la escena: retirar una muestra de cada dos y comparar con la original.
  const media=r.serie.filter((_,i)=>i%2===0||i===r.serie.length-1);let peor=0
  for(const q of r.serie)if(q.fase!=='Encendido')peor=Math.max(peor,Math.abs(A.en(media,q.t).h-q.h))
  informe.interpolacion_m=+peor.toFixed(3);assert(peor<5)
  assert(A.exportar(r).muestras.every(x=>x.dt_s===null||x.dt_s>0))
  // A menos carga, más margen. El límite está acotado por dos ensayos.
  let previo=Infinity;for(const c of [100,400,700,900]){const m=A.volar({carga:c}).margen;assert(m<previo);previo=m}}
for(const p of [{carga:NaN},{carga:10},{empuje:2},{altura:1e9},{fallo:-1}])assert.throws(()=>A.volar(p))
assert.throws(()=>A.volar({},{dt:1}))
// Vuelo de referencia: mismos números que motor.js.
const motor=require('../motor').estudio(2)
motor.forEach((m,i)=>{const r=A.referencia(i);assert.equal(r.max,m.max);assert.equal(r.estado,m.estado);assert.equal(r.serie.length,m.serie.length)
  for(let j=2;j<r.serie.length-2;j++){const a=r.serie[j-1],b=r.serie[j+1]
    if(r.serie[j-1].T===r.serie[j+1].T&&m.estado==='Apogeo')assert(Math.abs(Math.abs((b.v-a.v)/(b.t-a.t)+9.81)-r.serie[j].a)<.05)}})
// Montaje: dependencias, recursos y personal en 200 semillas. Estados continuos.
let rechazos=0
for(let semilla=1;semilla<=200;semilla++){
  const p=M.planificar({semilla});assert.deepEqual(M.comprobar(p),[]);assert.deepEqual(M.planificar({semilla}),p)
  rechazos+=p.tareas.filter(t=>t.ok===false).length
  assert.equal(M.estado(p,p.duracion).colocadas,M.piezas.length)
}
{const p=M.planificar();let a=M.estado(p,0),salto=0
  for(let t=1;t<=p.duracion+5;t+=1){const b=M.estado(p,t)
    b.piezas.forEach((q,i)=>{const o=a.piezas[i],d=Math.hypot(q.x-o.x,q.y-o.y,q.z-o.z);salto=Math.max(salto,d);assert(d<.6,'salto de '+M.piezas[i].id+' '+d+' en '+t)})
    assert(Math.abs(b.grua.x-a.grua.x)<.6,'grúa '+t);assert(b.colocadas>=a.colocadas);a=b}
  informe.montaje={tareas:p.tareas.length,horas:+(p.duracion/3600).toFixed(1),rechazos:p.tareas.filter(t=>t.ok===false).length,rechazos200:rechazos,salto_m:+salto.toFixed(3)}
  assert.throws(()=>M.planificar({semilla:0}))}
console.log('OK · atmósfera 1976, Kepler, Tsiolkovsky, cuatro desenlaces, convergencia, referencia y montaje');console.log(informe)
// La distancia recorrida en órbita crece siempre y da más de una vuelta en 98 minutos.
{const A=require('./ascenso'),r=A.volar();let p=0;for(let t=0;t<=r.t;t+=.7){const q=A.en(r.serie,t);require('node:assert/strict')(q.s-p>-1&&q.s-p<7800,'Salto de distancia en '+t);p=q.s}require('node:assert/strict')(p>2*Math.PI*A.R);console.log('OK · distancia en órbita continua, '+(p/1000).toFixed(0)+' km')}
