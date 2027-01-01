'use strict'
// Repetir el juicio de B sobre las cinco series DERIVADAS de diez minutos.
// No representa una réplica experimental ni sustituye los CSV originales.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {createHash}=require('node:crypto'),E=require('../../termo-150/ensayos.json'),J=require('../../termo-150/calentar')
const d=process.argv[2]||path.join(__dirname,'termo-calentar')
const m=JSON.parse(fs.readFileSync(path.join(d,'manifiesto.json')))
assert.equal(m.archivos.length,E.archivos.length)
const casos=E.archivos.map((e,i)=>{
  const n='ensayo-'+(i+1)+'.json',b=fs.readFileSync(path.join(d,n)),a=m.archivos[i]
  assert.equal(a.archivo,n);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);assert.equal(b.length,a.bytes)
  const q=JSON.parse(b);assert.equal(q.formato,'genesis.termo-calentar-mediana/v1');assert.equal(q.origen.nombre,e.nombre);assert.equal(q.origen.sha256,e.sha256);assert.equal(q.origen.bytes,e.bytes)
  const {serie,...calidad}=q.lectura
  return {nombre:e.nombre,calidad,...J.ensayo(q.lectura,e)}
})
console.log(JSON.stringify({fuga_W_K:J.UA,C_J_K:J.C,ensayos:casos,...J.juzgar(casos)},null,2))
