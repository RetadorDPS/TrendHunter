'use strict'
const assert=require('node:assert/strict')
const {ejemplo,leerCSV,simularBalance,dimensionar,investigar}=require('./modelo')
const base=ejemplo(),r=investigar(base)
assert.equal(r.casos[0].balance.primera,35)
assert.deepEqual(r.casos.map(c=>c.minimo),[24.1,27,22.3])
for(const c of r.casos){
  const sim=capacidad=>simularBalance({...base,capacidad},c.balance.factor)
  assert.equal(sim(c.minimo).primera,null)
  assert.notEqual(sim(c.minimo-.1).primera,null)
}
const ideal={...base,capacidad:10,inicial:100,eficiencia:100,potencia:5,horas:[[0,5],[0,5],[0,5]]}
assert.equal(simularBalance(ideal).deficit,5)
assert.equal(dimensionar(ideal,1).minimo,15)
assert.equal(dimensionar({...ideal,potencia:4},1).minimo,null)
assert.equal(dimensionar({...ideal,inicial:0},1).minimo,null)
assert.equal(dimensionar({...ideal,horas:[[5,3]]},1).minimo,0)
const carga=simularBalance({...ideal,inicial:0,eficiencia:80,horas:[[5,0],[0,4]]})
assert(Math.abs(carga.perdidas-1.8)<1e-10)
assert(Math.abs(carga.deficit-.8)<1e-10)
const header='hora,generacion_kWh,demanda_kWh\n'
assert.deepEqual(leerCSV(header+'0,1.5,2\r\n1,0,0'),[[1.5,2],[0,0]])
for(const fila of ['','1,0,1','0,,1','0,0,-1','0,NaN,0','0,1,1\n0,2,2'])assert.throws(()=>leerCSV(header+fila))
for(const cambio of [{eficiencia:0},{inicial:101},{capacidad:-1},{potencia:Infinity},{horas:[[NaN,0]]}])
  assert.throws(()=>investigar({...ideal,...cambio}))
// Referencia exhaustiva reproducible para comprobar el mínimo discreto.
let semilla=71
function azar(){semilla=(semilla*16807)%2147483647;return semilla/2147483647}
for(let i=0;i<100;i++){
  const p={...ideal,eficiencia:70+30*azar(),inicial:50+50*azar(),
    horas:Array.from({length:10},()=>[azar()*3,azar()*3])}
  let n=0
  while(n<1000&&simularBalance({...p,capacidad:n/10}).primera!==null)n++
  assert.equal(dimensionar(p,1).minimo,n/10)
  const b=simularBalance(p)
  assert(Math.abs(b.residuo)<1e-9)
  for(const h of b.serie){
    assert(h.bateria>=0&&h.bateria<=p.capacidad)
    assert(Math.abs(h.g+h.salida+h.falta-h.d-h.entrada-h.sobrante)<1e-9)
  }
}
console.log('OK · energía, CSV, límites, 100 comparaciones exhaustivas y conservación por hora')
