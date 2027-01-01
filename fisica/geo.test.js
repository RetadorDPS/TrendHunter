'use strict'
const assert=require('node:assert/strict'),G=require('./geo'),R=require('./referencia-geo.json'),rad=Math.PI/180
// Tolerancias fijadas antes de comparar: ECEF 1 mm, ida y vuelta 1 mm, Sol 0,05°, orto y ocaso 60 s.
const TOL={ecef:.001,vuelta:.001,sol:.05,evento:60}
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i])),peor={ecef:0,vuelta:0,sol:0,evento:0}
for(const [lat,lon,h,...p] of R.ecef){const s=G.sitio(lat,lon,h),q=G.aECEF(s);peor.ecef=Math.max(peor.ecef,dist(q,p));peor.vuelta=Math.max(peor.vuelta,dist(G.aECEF(G.deECEF(q)),q),Math.abs(G.deECEF(q).h-h))}
for(let lat=-90;lat<=90;lat+=2.5)for(const lon of [-180,-90,-.001,0,77,180])for(const h of [-50,0,1000,4e5,4e8]){const q=G.aECEF(G.sitio(lat,lon,h));peor.vuelta=Math.max(peor.vuelta,dist(G.aECEF(G.deECEF(q)),q)/Math.max(1,h/1e6))}
const dir=(al,az)=>[Math.cos(al*rad)*Math.sin(az*rad),Math.cos(al*rad)*Math.cos(az*rad),Math.sin(al*rad)]
for(const [n,lat,lon,ms,al,az] of R.sol){const s=G.sol(ms,G.sitio(lat,lon)),d=2*Math.asin(Math.min(1,dist(s.enu,dir(al,az))/2))/rad;peor.sol=Math.max(peor.sol,d);assert(d<TOL.sol,n+' '+new Date(ms).toISOString()+' '+d)}
for(const [n,lat,lon,ini,orto,ocaso] of R.dias){const d=G.dia(ini+1000,G.sitio(lat,lon)),a=[d.orto,d.ocaso].sort(),b=[orto,ocaso].sort();for(const i of [0,1]){const x=Math.abs(a[i]-b[i])/1000;peor.evento=Math.max(peor.evento,x);assert(x<TOL.evento,n+' '+x+' s')}}
assert(peor.ecef<TOL.ecef);assert(peor.vuelta<TOL.vuelta,peor.vuelta)
// Marco local: ejes, ida y vuelta y continuidad local sin saltos de precisión.
const o=G.sitio(5.2,-52.8,10);for(const v of [[0,0,0],[100,0,0],[0,100,0],[0,0,100],[-3000,4000,120]])assert(dist(G.aENU(G.deENU(v,o),o),v)<1e-8)
assert(G.deECEF(G.deENU([0,1000,0],o)).lat>o.lat);assert(G.deECEF(G.deENU([1000,0,0],o)).lon>o.lon)
for(let x=0,p=null;x<100;x+=.5){const q=G.aENU(G.deENU([x,x,0],o),o);if(p)assert(Math.abs(dist(q,p)-Math.SQRT1_2)<1e-8);p=q}
assert.deepEqual(G.deCampus(G.aCampus([1,2,3])),[1,2,3])
// Fecha: bisiesto, cambio de día y latitudes extremas.
assert.equal(G.juliano(Date.UTC(2000,0,1,12)),2451545)
for(const ms of [Date.UTC(2027,0,1),Date.UTC(2028,1,29),Date.UTC(2027,11,31,23,59)]){const a=G.sol(ms,o),b=G.sol(ms+60000,o);assert(dist(a.enu,b.enu)<.005);assert(Math.abs(Math.hypot(...a.enu)-1)<1e-12)}
assert.equal(G.dia(Date.UTC(2027,5,21,12),G.sitio(69.65,18.96)).tipo,'sol de medianoche');assert.equal(G.dia(Date.UTC(2027,11,22,12),G.sitio(69.65,18.96)).tipo,'noche polar')
assert(Math.abs(G.dia(Date.UTC(2027,2,20,12),G.sitio(0,0)).luz_h-12.12)<.03)
// Energía: nunca negativa, nula de noche, máxima cerca de la perpendicular.
for(let h=-20;h<=90;h+=.5){const i=G.irradiancia(h);assert(i.global>=0&&i.global<1361);if(h<=0)assert.equal(i.global,0)}
{const s=G.sol(Date.UTC(2027,0,1,15,30),o);assert(G.enPanel(s,90-s.altura,s.azimut)>=G.enPanel(s,0,0));const n=G.sol(Date.UTC(2027,0,1,4),o);assert.equal(G.enPanel(n,26,180),0)}
{const r=G.reloj(1000,60);r.avanzar(1);assert.equal(r.ms,61000);r.pausa(true);r.avanzar(5);assert.equal(r.ms,61000);assert.throws(()=>r.avanzar(-1))}
for(const f of [()=>G.sitio(91,0),()=>G.sitio(0,NaN),()=>G.sol(NaN,o),()=>G.sol(Date.UTC(1800,0,1),o),()=>G.deECEF([0,0,0])])assert.throws(f)
console.log('OK · WGS84, ENU, Sol y horas de luz contrastados con '+R.fuente.split('.').slice(0,-2).join('.'));console.log({casos:{ecef:R.ecef.length,sol:R.sol.length,dias:R.dias.length},peor:{ecef_m:+peor.ecef.toExponential(1),vuelta_m:+peor.vuelta.toExponential(1),sol_grados:+peor.sol.toFixed(4),orto_ocaso_s:+peor.evento.toFixed(1)}})
