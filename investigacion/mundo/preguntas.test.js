'use strict'
// Contrato genesis.preguntas/v1: cada ficha corre con sus valores de inicio, en sus límites, y sus frases salen de los motores.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),l=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),C=require('./compilar')
assert.equal(l('preguntas.js'),C.preguntas,'recompilar preguntas.js');const [P,A,T]=new Function(l('apagon.js')+l('termo-medido.js')+l('preguntas.js')+';return [PreguntasGenesis,ApagonGenesis,TermoGenesis]')(),f=P.lista();assert.equal(new Set(f.map(x=>x.id)).size,5);JSON.parse(JSON.stringify(f));let n=0
for(const x of f){
  for(const k of ['pregunta','tema','importa','evidencia','prediccion','control','incertidumbre','limite','protocolo'])assert.ok(x[k]?.length>3,x.id+' '+k);assert.ok(x.fuente.titulo&&(x.fuente.doi||x.fuente.url));assert.ok(x.controles.length<=3);assert.ok(x.veredictos.fallan.length,'los fallos se enseñan')
  for(const c of x.controles)for(const v of c.opciones?c.opciones.map(o=>o.valor):[c.min,c.inicio,c.max]){const r=P.correr(x.id,{[c.clave]:v});n++;assert.match(r.frase,/\.$/);assert.ok(r.comparacion.length>10&&!/NaN|undefined|null|Infinity/.test(r.frase+r.comparacion),r.frase+r.comparacion);for(const k of r.numeros)assert.ok(Number.isFinite(k.valor)||k.sinFallo)}
  assert.throws(()=>P.correr(x.id,{otro:1}),/desconocido/);for(const c of x.controles)assert.throws(()=>P.correr(x.id,{[c.clave]:c.opciones?'zz':c.max+1}))
}
assert.throws(()=>P.correr('no'),/desconocida/)
// Identidades: sin pérdida no hay cambio, y con ella el motor recibe justo esa capacidad.
{const d=JSON.parse(l('../celda-guardada/resumen.json')).condiciones,g=P.correr('bateria-llena'),w=A.correr('febrero',{inicial:95,umbral:30,capacidad:A.BASE.capacidad*(1-d['25/95'].pierde)});assert.ok(Math.abs(g.resultado.falta-w.falta)<1e-4);assert.ok(Math.abs(g.numeros[2].valor-100*d['25/95'].pierde)<.01);assert.ok(g.resultado.falta<g.control.falta)}
const z=P.correr('bateria-frio',{pierde:0});assert.equal(z.resultado.falta,z.control.falta);const y=P.correr('bateria-frio'),b=A.correr('febrero',{umbral:30,capacidad:A.BASE.capacidad*.8});assert.equal(y.valores.pierde,20);assert.deepEqual(P.una('bateria-frio').controles[1].referencias.map(x=>x.valor),[20,11,36,16]);assert.ok(Math.abs(y.resultado.falta-b.falta)<1e-12&&y.resultado.falta>y.control.falta);assert.equal(P.correr('termo-real').resultado.errorMaximo_K,T.predecir(64).errorMaximo_K);assert.equal(P.una('bateria-vieja').controles[1].opciones.length,13)
console.log('OK · experimentos para personas: '+f.length+' fichas, '+n+' ensayos en inicio y límites');if(process.argv.includes('--ver'))for(const x of f){const r=P.correr(x.id);console.log('\n'+x.pregunta+'\n  '+r.frase+' '+r.comparacion+'\n  '+x.incertidumbre)}
