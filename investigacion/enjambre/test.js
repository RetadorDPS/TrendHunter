'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),E=require('./modelo'),J=require('./juicio'),K=require('../mundo/compilar'),cerca=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<=e*Math.abs(b),a+' ≠ '+b)
// Sin material nuevo, solo queda la rotura: una exponencial. Con material fijo, el techo.
cerca(E.calcular({material_kg_ano:0,anios:20}).resumen.masa_kg,1e4/Math.E);{const r=E.calcular({anios:1000});cerca(r.resumen.masa_kg,r.techo_kg,1e-6);cerca(r.resumen.repone_pct,100,1e-6)}
// Mientras manda la energía crece como dice la cuenta a mano: potencia por kilo, horas del año y parte dedicada.
{const r=E.calcular({anios:2,material_kg_ano:1e25}),g=E.BASE.W_kg*.8*8.766*.5/100-1/20;cerca(r.resumen.masa_kg,1e4*Math.exp(2*g),.005)}
// Nunca capta más que el Sol, ni con material de sobra. Más lejos, menos luz por metro.
{const r=E.calcular({material_kg_ano:1e25,anios:100});assert.ok(E.comprobar(r));assert.ok(r.resumen.delSol>.99&&r.resumen.delSol<=1)}
{const uno=E.calcular({material_kg_ano:0}).resumen.util_W,dos=E.calcular({material_kg_ano:0,distancia_UA:2}).resumen.util_W;cerca(dos*4,uno,1e-6)}
assert.equal(E.calcular({}).alcanzaMeta_anio,null,'hoy no se alcanza la meta');assert.ok(E.calcular({material_kg_ano:2171391e4}).alcanzaMeta_anio>0)
// Un colector que cuesta más energía de la que da no crece.
{const r=E.calcular({energia_kWh_kg:1e5,crecer_pct:50});assert.ok(r.resumen.masa_kg<1e4);assert.ok(r.resumen.dada_kWh<r.resumen.gastada_kWh);assert.equal(r.limita,'energia')}
for(let i=0;i<60;i++)assert.ok(E.comprobar(JSON.parse(JSON.stringify(E.calcular(J.mundo(i))))))
for(const o of [{anios:0},{distancia_UA:.1},{W_kg:1e4},{vida_anios:0},{material_kg_ano:NaN},{otra:1}])assert.throws(()=>E.calcular(o))
for(const f of [r=>{r.resumen.delSol=1.1},r=>{r.resumen.masa_kg*=2},r=>{r.resumen.gastada_kWh=0},r=>{r.rotulo='Proyecto'},r=>{r.noModelado=[]}]){const r=JSON.parse(JSON.stringify(E.calcular({})));f(r);assert.throws(()=>E.comprobar(r))}
{const j=JSON.parse(fs.readFileSync(path.join(__dirname,'enjambre.json'))),v=J.juzgar();for(const k in j.criterios){assert.equal(v.criterios[k].estado,j.criterios[k].estado,k);cerca(v.criterios[k].valor,j.criterios[k].valor,1e-3)}}
assert.equal(fs.readFileSync(path.join(__dirname,'../mundo/enjambre.js'),'utf8'),K.enjambre,'recompilar enjambre.js');assert.deepEqual(new Function(K.enjambre+';return EnjambreGenesis')().calcular({}),E.calcular({}))
console.log('OK · enjambre: rotura y techo a mano, tope del Sol, colector que no compensa, 60 mundos cuadrados y contraste reproducido')
