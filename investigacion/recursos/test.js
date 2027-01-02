'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),R=require('./modelo'),J=require('./juicio'),K=require('../mundo/compilar'),cerca=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<=e*Math.max(1,Math.abs(b)),a+' ≠ '+b),sano={agua_averia_dias:1e9,aire_averia_dias:1e9}
// A mano, sin averías: cada día se pierde el 2 % de 15 kg de agua, y la mitad de 3 kg de aire más 0,1 de fuga.
{const r=R.calcular(sano),q=r.resumen;cerca(q.agua.perdidoEnMarcha_kg,.3*365);cerca(q.agua.queda_kg,500-109.5);cerca(q.aire.queda_kg,700-1.6*365);cerca(q.energia.servida_kWh,365*(14.7+22.5+100));assert.equal(q.energia.noServida_kWh,0);assert.ok(R.comprobar(r))}
// Sin reciclar, la reserva dura lo que dice la división. Lo que falta, también.
{const q=R.calcular({...sano,agua_recicla_pct:0}).resumen;assert.equal(q.primeraFalta.agua,33);cerca(q.agua.falta_kg,15*365-500)}
// Sin energía no se recicla; con poca, se atiende antes el agua.
{const q=R.calcular({...sano,energia_kWh:0}).resumen;assert.equal(q.primeraFalta.agua,33);assert.ok(R.calcular({...sano,energia_kWh:0}).eventos.some(e=>e.tipo==='sin-energia'));const t=R.calcular({...sano,energia_kWh:20,envejece_pct_ano:0}).resumen;cerca(t.agua.perdidoEnMarcha_kg,109.5);assert.ok(t.aire.perdidoEnMarcha_kg>1.5*365)}
// Averías: la frecuencia sale la pedida, sin repuesto no vuelve y reparar cuesta un repuesto.
{let n=0;for(let i=0;i<400;i++)n+=R.calcular({semilla:i,dias:730,agua_averia_dias:73,agua_repuestos:50,reparar_dias:0}).resumen.agua.averias;cerca(n/400,10,.05)}
{const r=R.calcular({agua_repuestos:0,agua_averia_dias:20}),a=r.eventos.find(e=>e.cosa==='agua'&&e.tipo==='averia');assert.ok(r.eventos.some(e=>e.cosa==='agua'&&e.tipo==='sin-repuesto'));assert.ok(!r.eventos.some(e=>e.cosa==='agua'&&e.tipo==='vuelve'));assert.equal(r.resumen.agua.diasParado,365-a.dia)}
// Con la misma suerte, un repuesto más nunca empeora.
for(let i=0;i<60;i++)assert.ok(R.calcular({semilla:i,agua_repuestos:3}).resumen.agua.falta_kg<=R.calcular({semilla:i}).resumen.agua.falta_kg+1e-9)
for(let i=0;i<80;i++)assert.ok(R.comprobar(JSON.parse(JSON.stringify(R.calcular({...J.mundo(i),semilla:i,dias:[30,180,365,730][i%4]})))))
assert.deepEqual(R.calcular({semilla:9}),R.calcular({semilla:9}))
for(const o of [{dias:0},{dias:1.5},{agua_recicla_pct:100},{aire_uso:-1},{energia_kWh:NaN},{otra:1}])assert.throws(()=>R.calcular(o))
for(const f of [r=>{r.resumen.agua.queda_kg+=1},r=>{r.resumen.aire.falta_kg+=5},r=>{r.resumen.energia.sobra_kWh-=9},r=>{r.rotulo='Soporte vital'},r=>{r.serie[9].agua=1e6},r=>{r.noModelado=[]}]){const r=JSON.parse(JSON.stringify(R.calcular({})));f(r);assert.throws(()=>R.comprobar(r))}
{const j=JSON.parse(fs.readFileSync(path.join(__dirname,'recursos.json'))),v=J.juzgar();for(const k in j.criterios){assert.equal(v.criterios[k].estado,j.criterios[k].estado,k);cerca(v.criterios[k].valor,j.criterios[k].valor,1e-3)}}
assert.equal(fs.readFileSync(path.join(__dirname,'../mundo/recursos.js'),'utf8'),K.recursos,'recompilar recursos.js');assert.deepEqual(new Function(K.recursos+';return RecursosGenesis')().calcular({}),R.calcular({}))
console.log('OK · recursos: cuentas a mano, averías, energía escasa, 80 mundos cuadrados y contraste reproducido')
