'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),O=require('./modelo'),J=require('./juicio'),A=require('../../fisica/astros'),K=require('../mundo/compilar'),cerca=(a,b,t,m='')=>assert.ok(Math.abs(a-b)<=t,m+' '+a+' '+b),q=o=>O.calcular(o).resumen
// Analítica: sombra en cilindro de una órbita cuyo plano contiene al Sol. La penumbra pone y quita casi lo mismo.
for(const h of [400,2000,35786]){const eq=Date.UTC(2027,2,20,20,25),v=O.vuelta(eq,{altura_km:h,inclinacion_grados:0,nodo_grados:0},20000);cerca(v.sombra_min,Math.asin(O.RT/(O.RT+h))/Math.PI*O.periodo(h)/60,.02*v.sombra_min,'cilindro '+h)}
cerca(O.periodo(35786)/60,1436.07,.1,'un día sidéreo');cerca(O.deriva(800,98.6)*86400,.9856,.01,'sigue al Sol');cerca(O.deriva(400,90),0,1e-12)
// Posición del Sol contra el motor de A, girada al equinoccio de la fecha: se comparan declinación y distancia.
{const S=A.crear();for(let d=0;d<365;d+=15){const t=Date.UTC(2027,0,1)+d*864e5,a=S.aparente('sol',t),b=O.sol(t).v,R=A.giro(t),z=A.aplica(R,a)[2];cerca(Math.asin(z/Math.hypot(...a))*180/Math.PI,Math.asin(b[2]/Math.hypot(...b))*180/Math.PI,.02,'declinación');cerca(Math.hypot(...a)/Math.hypot(...b),1,2e-4,'distancia')}}
// Luz: frente al Sol, toda; justo detrás, ninguna; en el borde, la mitad más o menos.
{const s=[149.6e6,0,0];assert.equal(O.luz([7000,0,0],s),1);assert.equal(O.luz([-7000,0,0],s),0);const b=O.luz([-7000,O.RT-7000*.0000,0],s);assert.ok(b>.2&&b<.8,String(b))}
let n=0;for(const o of O.ORBITAS)for(const fecha of ['2027-03-20','2027-06-21'])for(const [bat,dem] of [[0,10000],[10,10000],[10,0],[2,60000]]){const r=O.calcular({altura_km:o.altura_km,inclinacion_grados:o.inclinacion_grados,fecha,bateria_kWh:bat,demanda_W:dem});assert.ok(O.comprobar(JSON.parse(JSON.stringify(r))));if(!dem)assert.equal(r.resumen.noServida_kWh,0);n++}
// Con la batería mínima no falta nada; con un 2 % menos, sí. Si falta panel, ninguna batería basta.
{const b=q({altura_km:35786,inclinacion_grados:0,horas:48}).bateriaMinima_kWh;assert.ok(q({altura_km:35786,inclinacion_grados:0,horas:48,bateria_kWh:b*1.0001}).noServida_kWh<1e-6);assert.ok(q({altura_km:35786,inclinacion_grados:0,horas:48,bateria_kWh:b*.98}).noServida_kWh>.01);assert.equal(q({superficie_m2:20}).bateriaMinima_kWh,null);assert.equal(q({superficie_m2:0}).generada_kWh,0)}
// Dos pasos de tiempo, mismo resultado.
{const a=O.calcular({}).resumen,b=O.calcular({},{paso_s:10}).resumen;cerca(a.generada_kWh/b.generada_kWh,1,.002,'paso');cerca(a.bateriaMinima_kWh/b.bateriaMinima_kWh,1,.03,'paso, batería')}
for(const o of [{altura_km:100},{altura_km:NaN},{fecha:'2031-01-01'},{fecha:'2027-02-30'},{fecha:'hoy'},{horas:0},{rendimiento_pct:10},{demanda_W:-1},{otra:1}])assert.throws(()=>O.calcular(o))
const base=O.calcular({});for(const f of [r=>{r.resumen.servida_kWh+=1},r=>{r.series.luz[3]=2},r=>{r.rotulo=''},r=>{r.series.generacion_W.pop()},r=>{r.unidades.periodo_min='s'},r=>{r.resumen.noServida_kWh=-1}]){const r=JSON.parse(JSON.stringify(base));f(r);assert.throws(()=>O.comprobar(r))}
const j=JSON.parse(fs.readFileSync(path.join(__dirname,'orbita.json'))),v=J.juzgar();for(const k in j.criterios){assert.equal(v.criterios[k].estado,j.criterios[k].estado,k);cerca(v.criterios[k].valor,j.criterios[k].valor,1e-3*Math.max(1,j.criterios[k].valor),k)}assert.equal(j.criterios.S1.estado,'se cumple')
if(K.orbita){assert.equal(fs.readFileSync(path.join(__dirname,'../mundo/orbita.js'),'utf8'),K.orbita,'recompilar orbita.js');const G=new Function(K.solar+K.orbita.replace(/^'use strict'/,'')+';return OrbitaGenesis')();assert.deepEqual(G.calcular({horas:2}),O.calcular({horas:2}))}
console.log('OK · órbita: sombra analítica, Sol contra astros.js, '+n+' balances, batería mínima, entradas inválidas y contraste reproducido')
