'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),C=require('./modelo'),J=require('./juicio'),K=require('../mundo/compilar'),q=o=>C.calcular(o).resumen,M=300+331+2*197
// A mano: un módulo, sin roturas y todo en el primer envío. 1 + 1 + 2·14/24 salidas: cuatro salidas, a dos por semana.
{const r=C.calcular({modulos:1,rompe_pct:0});assert.equal(r.resumen.masaEnviada_kg,M);assert.equal(r.resumen.envios,1);assert.equal(r.resumen.salidasConTrabajo,4);assert.equal(r.resumen.dias,14);assert.equal(r.resumen.energiaObra_kWh,4*32.5);assert.equal(r.resumen.salidasParadas,0)}
assert.equal(q({rompe_pct:0}).masaEnviada_kg,12*M);assert.equal(q({rompe_pct:0,reutiliza:1}).masaEnviada_kg,12*M-5*300,'3.000 kg a la mitad dan cinco armazones');assert.equal(q({rompe_pct:0,repuestos:1}).masaEnviada_kg,12*M+300+331+197)
// Sin recursos la obra se para, y no termina.
for(const o of [{equipos:0},{envio_kg:0},{energia_kW:0}]){const r=C.calcular(o);assert.ok(C.comprobar(r));assert.equal(r.terminada,false);assert.equal(r.resumen.dias,null);assert.equal(r.resumen.modulos,0);if(o.equipos!==0)assert.ok(r.eventos.some(e=>e.tipo==='parada'))}
// Se para por falta de piezas y sigue cuando llega el envío.
{const e=C.calcular({modulos:4,rompe_pct:0,salidasSemana:5}).eventos,a=e.findIndex(x=>x.tipo==='parada'),b=e.findIndex((x,i)=>i>a&&x.tipo==='envio'),c=e.findIndex((x,i)=>i>b&&x.tipo==='sigue');assert.ok(a>=0&&b>a&&c>b);assert.ok(['armazon','ala','bateria'].includes(e[a].falta))}
// Nadie coloca nada en un módulo sin armazón, tampoco con varios equipos.
for(const equipos of [1,3]){const r=C.calcular({equipos,rompe_pct:20,salidasSemana:4}),con=new Set;for(const e of r.eventos){if(e.tipo==='monta'&&e.pieza==='armazon')con.add(e.modulo);if(e.tipo==='empieza'&&e.pieza!=='armazon')assert.ok(con.has(e.modulo),'módulo '+e.modulo+' sin armazón')}}
let n=0;for(let i=0;i<60;i++)for(const x of [{},{reutiliza:1,repuestos:2,equipos:2}]){assert.ok(C.comprobar(JSON.parse(JSON.stringify(C.calcular({...J.variante(i),...x})))));n++}
assert.deepEqual(C.calcular({semilla:7}),C.calcular({semilla:7}));{let s=0;for(let i=0;i<20000;i++)s+=C.azar(i,'ala',i%13);assert.ok(Math.abs(s/20000-.5)<.01)}
for(const o of [{modulos:0},{modulos:1.5},{equipos:-1},{rompe_pct:80},{semilla:.5},{envio_kg:NaN},{otra:1}])assert.throws(()=>C.calcular(o))
for(const f of [r=>{r.libro.almacen.ala++},r=>{r.resumen.masaEnviada_kg+=10},r=>{r.resumen.energiaObra_kWh+=5},r=>{r.rotulo=''},r=>{r.resumen.materialUsado_kg=9e4},r=>{r.serie[5]=9}]){const r=JSON.parse(JSON.stringify(C.calcular({reutiliza:1})));f(r);assert.throws(()=>C.comprobar(r))}
const j=JSON.parse(fs.readFileSync(path.join(__dirname,'construccion.json'))),v=J.juzgar();for(const k in j.criterios){assert.equal(v.criterios[k].estado,j.criterios[k].estado,k);assert.ok(Math.abs(v.criterios[k].valor-j.criterios[k].valor)<1e-3*Math.max(1,j.criterios[k].valor))}
if(K.construccion){assert.equal(fs.readFileSync(path.join(__dirname,'../mundo/construccion.js'),'utf8'),K.construccion,'recompilar construccion.js');const G=new Function(K.construccion+';return ConstruccionGenesis')();assert.deepEqual(G.calcular({}),C.calcular({}))}
console.log('OK · construcción: cuenta a mano, paradas y reanudación, '+n+' libros cuadrados, obra repetible y contraste reproducido')
