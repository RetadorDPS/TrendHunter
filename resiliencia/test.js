'use strict'
const assert=require('node:assert/strict')
const O=require('./fuentes')
const R=require('./investigar')
const {cota,verificar}=require('./verificar')
const {dimensionar}=require('../energia/modelo')
const base=R.completo()
assert.deepEqual(verificar(JSON.parse(JSON.stringify(base))),verificar(base))
assert.equal(base.protocolo.admisibles,7908)
assert.equal(base.protocolo.excluidos,781)
assert.equal(base.ventanas,49740)
assert.equal(base.prueba.base.fallos,1526)
assert.equal(base.diseno.base.fallos,2691)
assert.equal(base.prueba.generacion.fallos,1321)
assert.equal(base.prueba.bateria.fallos,1359)
assert(base.prueba.generacion.media>base.prueba.bateria.media)
assert.equal(base.elegida,'generacion')
assert.deepEqual(base.alertas,[{desde:3253,fin:3322,horas:69,prueba:false}])
assert.equal(base.minimo,72)
assert.equal(base.sensibilidad.minimo,65.5)
assert.equal(base.sensibilidad.excluidosDiseno,140)
assert.equal(base.sensibilidad.prueba.fallos,71)
assert.equal(base.prueba.minimo.fallos,0)
assert(R.barrer(base.p,false,71.9).fallos>0)
assert(R.barrer(base.p,false,65.4,1,base.alertas).fallos>0)
assert.equal(Math.ceil(cota(base.p)*10)/10,base.minimo)
assert.equal(Math.ceil(cota(base.p,base.alertas)*10)/10,base.sensibilidad.minimo)
assert.throws(()=>R.reproducir(base,'base',true,743),'Ventana que cruza de enero a febrero')
assert.throws(()=>R.reproducir(base,'base',false,0),'Ventana del conjunto incorrecto')
for(const prueba of [false,true]){
  const resultados=prueba?base.prueba:base.diseno
  for(const [k,r] of Object.entries(resultados)){
    assert(r.residuoMax<1e-9)
    if(r.peor){
      const vuelo=R.reproducir(base,k,prueba,r.peor.inicio)
      assert.equal(vuelo.deficit,r.peor.deficit)
      assert.equal(vuelo.primera,r.peor.primera)
    }
  }
}
function serie(horas,config={}){
  return {...R.prefijado,tipo:'csv',horas,fuente:'Prueba determinista',duracion:2,...config}
}
const sinPV=serie(Array.from({length:9},()=>[0,1]),{eficiencia:100,inicial:100})
assert.equal(R.completo(sinPV).minimo,2)
assert.equal(R.completo({...sinPV,potencia:.5}).minimo,null)
assert.equal(R.completo({...sinPV,inicial:0}).minimo,null)
assert.equal(R.completo(serie(Array(6).fill([2,1]))).minimo,0)
assert.equal(R.completo(serie(Array(96).fill([0,1]))).sensibilidad.minimo,null)
assert.throws(()=>R.nueva({...sinPV,horas:[[1,2]]}))
for(const campo of [{duracion:.5},{duracion:0},{duracion:169},{capacidad:-1},{eficiencia:0},{area:Infinity},{inicial:101}]){
  assert.throws(()=>R.nueva({...R.prefijado,...campo}))
}
const hipotetico=R.completo(serie([...Array(6).fill([1,1]),...Array(3).fill([0,1])]))
assert.equal(hipotetico.minimo,0)
assert.equal(hipotetico.prueba.minimo.fallos,2)
assert.equal(hipotetico.fijado.minimo,0)
const modificado=structuredClone(hipotetico)
modificado.prueba.minimo.fallos=0
assert.throws(()=>verificar(modificado))
const datos=structuredClone(base.p.datos)
for(let i=0;i<744;i++)datos.ghi[i]=800 // Solo el enero reservado.
const otro=R.nueva({...R.prefijado,tipo:'tmy',datos})
while(!otro.fijado)R.paso(otro)
assert.deepEqual(otro.diseno,base.diseno)
assert.deepEqual(otro.fijado,base.fijado)
assert.deepEqual(otro.prueba,{})
assert.throws(()=>O.leerTMY('time(UTC),G(h)\n20180101:0000,1'))
assert.throws(()=>O.comprobarTMY({...datos,ghi:[-1]}))
let seed=71
function azar(){seed=seed*16807%2147483647;return seed/2147483647}
for(let n=0;n<40;n++){
  const p=serie(Array.from({length:30},()=>[azar()*4,azar()*2]),{duracion:6,eficiencia:80+20*azar(),inicial:50+50*azar()})
  const c=R.completo(p)
  let esperado=0
  for(let i=0;i<=20-p.duracion;i++){
    const r=dimensionar({...p,horas:p.horas.slice(i,i+p.duracion)},1)
    esperado=Math.max(esperado,r.minimo)
  }
  assert.equal(esperado,c.minimo)
  assert.equal(Math.ceil(10*cota(p))/10,c.minimo)
}
console.log('OK · control de partición, 40 matrices, mínimos, ceros, réplica y alteración de resultados')
const V=require('./contraste')
const plan=V.fijar(sinPV,.25)
assert.deepEqual(plan.saldo.map(x=>+x.toFixed(1)),[23.1,22.1,21.1])
const cab='hora,bateria_final_kWh\n'
const prueba=V.leer(cab+'6,23.1\n7,21.7\n8,21.2',plan)
const comp=V.comparar(plan,prueba,'Control sintético')
assert.equal(comp.primera,7)
assert.equal(comp.fuera,1)
assert(Math.abs(comp.mae-.5/3)<1e-10)
assert(Math.abs(comp.rmse-Math.sqrt(.17/3))<1e-10)
assert.equal(verificar(comp).resultado,'Excede la tolerancia')
assert.equal(V.comparar(plan,plan.saldo,'Control sintético').fuera,0)
assert.throws(()=>V.leer(cab+'7,0\n8,1\n9,1',plan))
assert.throws(()=>V.comparar(plan,[0,0,100],'Prueba'))
assert.throws(()=>verificar({...comp,fuera:0}))
assert.throws(()=>V.fijar(base.p,.1))
console.log('OK · control de tolerancia, errores, discrepancia, cronología y réplica del contraste')
