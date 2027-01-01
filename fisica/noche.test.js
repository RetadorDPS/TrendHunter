'use strict'
const assert=require('node:assert/strict'),A=require('./astros'),G=require('./geo'),N=require('./noche'),R=require('./referencia-noche.json'),S=A.crear(),rad=Math.PI/180
const peor={direccion:0,evento_s:0,iluminada:0,anillos:0},donde={}
const nota=(k,v,c)=>{if(v>peor[k]){peor[k]=v;donde[k]=c.slice(0,5).join(' ')}}
for(const c of R.casos){const [lat,lon,ms,ini,astro,al,az,orto,ocaso,il,an]=c,s=G.sitio(lat,lon),q=A.cielo(S,astro,ms,s,G),v=(a,z)=>[Math.cos(a*rad)*Math.sin(z*rad),Math.cos(a*rad)*Math.cos(z*rad),Math.sin(a*rad)],a=v(q.altura,q.azimut),b=v(al,az)
  nota('direccion',2*Math.asin(Math.hypot(...a.map((x,i)=>x-b[i]))/2)/rad,c);assert(Math.abs(N.mediodia(ms,s)-ini)<1)
  const [o,p]=N.cruces(t=>N.exceso(S,astro,t,s),ini);for(const [x,y] of [[o,orto],[p,ocaso]]){assert.equal(x===null,y===null,c.join());if(x!==null)nota('evento_s',Math.abs(x-y)/1000,c)}
  if(astro!=='sol')nota('iluminada',Math.abs(N.aspecto(S,astro,ms).iluminada-il),c);/* Astronomy Engine usa el signo contrario; ver protocolo. */if(an!==null)nota('anillos',Math.abs(N.aspecto(S,astro,ms).anillos+an),c)}
console.log(JSON.stringify({peor,donde}))
assert(peor.direccion<.05&&peor.evento_s<90&&peor.iluminada<.005&&peor.anillos<.1)
// La regla se cumple dentro de cada ventana y falla fuera de ella.
for(const [lat,lon] of [[40.4,-3.7],[-33.87,151.21],[69.65,18.96]]){const s=G.sitio(lat,lon),n=N.noche(S,Date.UTC(2027,0,1,20),s);for(const a of n.astros)if(a.ventana){const ve=t=>A.cielo(S,a.astro,t,s,G).altura>=N.REGLA.altura-1e-3&&A.cielo(S,'sol',t,s,G).altura<=N.REGLA.sol+1e-3;assert(ve(a.ventana[0]+1e3)&&ve(a.ventana[1]-1e3)&&ve(a.mejor.ms)&&(a.ventana[1]>=n.fin||!ve(a.ventana[1]+6e4)))}}
assert.throws(()=>N.noche(S,Date.UTC(2031,0,1),G.sitio(0,0)));assert.equal(N.rumbo(359),'norte');assert.equal(N.rumbo(226),'sudoeste')
console.log('OK · noche: '+R.casos.length+' casos frente a Astronomy Engine')
