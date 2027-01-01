'use strict'
// Contraste de astros.js con DE421 (referencia-astros.json) según PROTOCOLO_ASTROS.md. Imprime lo medido.
const assert=require('node:assert/strict'),A=require('./astros'),Geo=require('./geo'),R=require('./referencia-astros.json'),t0=performance.now(),S=A.crear(),ms=performance.now()-t0
for(const [n,v] of Object.entries(R.cuerpos)){const p=S.pos(n,A.EPOCA_ms);p.forEach((x,i)=>assert(Math.abs(x-v[i+1])<1e-6))}
const norma=a=>Math.hypot(...a),ang=(a,b)=>{const c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];return Math.atan2(norma(c),a[0]*b[0]+a[1]*b[1]+a[2]*b[2])*180/Math.PI},ep=d=>A.EPOCA_ms+d*864e5
const c1=S.conserva();let c3=0,c4=0,c5=0;for(const [d,...x] of R.control){const l=S.desdeTierra('luna',ep(d)),s=S.desdeTierra('sol',ep(d));c3=Math.max(c3,ang(l,x.slice(0,3)));c4=Math.max(c4,Math.abs(norma(l)-norma(x.slice(0,3))));c5=Math.max(c5,ang(s,x.slice(3)))}
const luna=h=>{const k=A.crear({paso_s:h,guardar_s:43200,desde:A.EPOCA_ms,hasta:A.EPOCA_ms+60*864e5});return k.desdeTierra('luna',A.EPOCA_ms+60*864e5)},d=(a,b)=>norma(a.map((v,i)=>v-b[i])),[a,b,c]=[43200,21600,10800].map(luna),c2=Math.log2(d(a,b)/d(b,c))
const E=A.eclipses(S),ref=R.eclipses;let c7=0;ref.forEach((r,i)=>{const e=E[i];assert.deepEqual([e?.tipo,e?.clase],[r[0],r[2]],'eclipse '+i);c7=Math.max(c7,Math.abs(e.ms-ep(r[1]))/60000)})
let c8=0;for(const s of [Geo.sitio(5.2,-52.8),Geo.sitio(40.4,-3.7),Geo.sitio(-33.87,151.21)])for(let i=0;i<60;i++){const m=Date.UTC(2025,0,2)+i*24.3*864e5;c8=Math.max(c8,Math.abs(A.cielo(S,'sol',m,s,Geo).altura-Geo.sol(m,s).altura))}
console.log({integrar_ms:Math.round(ms),C1_energia:c1.energia,C1_momento:c1.momento,C2_orden:c2,C3_luna_grados:c3,C4_luna_km:c4,C5_sol_grados:c5,C6_eclipses:E.length+' de '+ref.length,C7_minutos:c7,C8_grados:c8})
assert(c1.energia<1e-9&&c1.momento<1e-9);assert(c2>3.5&&c2<4.5);assert(c3<.1);assert(c4<100);assert(c5<.01);assert.equal(E.length,ref.length);assert(c7<10);assert(c8<.05)
// Eclipses de Sol desde un lugar. Referencia: Astronomy Engine 2.1.19, instante UTC, fracción tapada y altura del Sol.
for(const [a,b,t,f,h] of [[5.2,-52.8,1801934337563,.07119,58.894],[5.2,-52.8,1832512111671,.82589,64.566],[40.4,-3.7,1743244808747,.20522,46.907],[40.4,-3.7,1786559536106,.99959,7.326],[40.4,-3.7,1817196668049,.86302,39.763],[40.4,-3.7,1832518534090,.82327,4.371],[-33.87,151.21,1847851284076,1,28.922]]){const r=A.desde(S,E.find(e=>e.tipo==='sol'&&Math.abs(e.ms-t)<4*36e5),Geo.sitio(a,b),Geo);assert(Math.abs(r.ms-t)<90000&&Math.abs(r.tapado-f)<.005&&Math.abs(r.altura-h)<.4,JSON.stringify([r,t,f,h]))}
assert.equal(A.desde(S,E.find(e=>e.lugar&&Math.abs(e.ms-Date.UTC(2027,7,2,10))<36e5),Geo.sitio(5.2,-52.8),Geo),null)
assert.throws(()=>S.pos('luna',Date.UTC(2031,0,1)));assert.throws(()=>A.crear({paso_s:5000}))
{const R3=A.giro(A.EPOCA_ms),v=[1,2,3];A.deshace(R3,A.aplica(R3,v)).forEach((x,i)=>assert(Math.abs(x-v[i])<1e-12))}
console.log('OK · Tierra, Luna y Sol: conservación, orden, posiciones y '+E.length+' eclipses frente a DE421')
