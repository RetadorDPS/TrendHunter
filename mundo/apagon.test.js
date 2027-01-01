'use strict'
const assert=require('node:assert/strict')
const A=require('./apagon'),E=require('../energia/modelo'),verificar=require('./verificar')
const base=A.ejemplo
const r=A.investigar(base,400)
assert.equal(r.control.corte,450)
assert.equal(r.control.util,450)
assert.equal(r.control.saldo,-30)
assert.equal(r.plan.m,435)
assert.equal(r.plan.saldo,0)
assert.equal(r.estres.supera,false)
assert.equal(r.margen.m,373)
assert.equal(r.minimoWh,534)
assert.equal(r.contraste.errorPorcentaje,12.5)
assert.equal(A.instante(base,r.control,450).activo,false)
assert.equal(A.instante(base,r.plan,435).fan,false)
assert.equal(A.instante(base,r.plan,450).luz,true)
assert.equal(A.instante(base,r.plan,480).util,0)
assert.equal(A.instante(base,r.plan,480).activo,true)
assert.equal(verificar(JSON.parse(JSON.stringify(r))),20)
assert.throws(()=>A.replicar({...r,plan:r.control}))
assert.throws(()=>A.replicar({...r,contraste:{...r.contraste,observado:999}}))
for(const alterados of [{horas:0},{luz:-1},{bateria:Infinity},{carga:101},{router:1.9},{luz:0,router:0},{rendimiento:0}]){
  assert.throws(()=>A.investigar({...base,...alterados}))
}
for(const v of [0,-5,Infinity,1.17])assert.throws(()=>A.investigar(base,v))
const vacia=A.investigar({...base,carga:0})
assert(!vacia.plan&&vacia.control.corte===0&&vacia.minimoWh===null)
const potencia=A.investigar({...base,limite:20})
assert(potencia.control.excede&&potencia.minimoWh===null&&potencia.plan.m===0&&!potencia.margen)
assert.equal(A.instante(base,potencia.control,10).util,null)
assert.throws(()=>A.investigar({...base,limite:20},100))
const exacta=A.investigar({...base,ventilador:0,bateria:160,rendimiento:100})
assert(exacta.control.supera&&!exacta.margen&&exacta.minimoWh===160)
let semilla=71
const sortear=n=>(semilla=semilla*16807%2147483647)%n
for(let i=0;i<500;i++){
  const p={horas:1+sortear(72),luz:1+sortear(100),router:sortear(50),ventilador:sortear(300),
    limite:sortear(600),bateria:1+sortear(9000),carga:sortear(101),rendimiento:1+sortear(100)}
  const r=A.investigar(p)
  assert(r.intentos.length<=30)
  assert.equal(!!r.plan,r.plan?.supera===true)
  if(!r.control.excede){
    // Contraste del control con el balance horario independiente de la versión 03.
    const b=E.simularBalance({fuente:'Prueba doméstica',horas:Array.from({length:p.horas},()=>[0,r.control.potencia/1000]),
      capacidad:p.bateria/1000,eficiencia:p.rendimiento,inicial:p.carga,potencia:p.limite/1000})
    assert(Math.abs(1000*b.deficit-Math.max(0,-r.control.saldo))<1e-6)
    if(r.minimoWh!==null)assert.equal(r.minimoWh<=p.bateria,r.control.supera)
  }
  for(const [factor,caso] of [[1,r.plan],[1.1,r.margen]]){
    let maximo=null
    for(let m=0;m<=60*p.horas;m++){
      const pico=(p.luz+p.router+(m?p.ventilador:0))*factor
      const energia=((p.luz+p.router)*p.horas+p.ventilador*m/60)*factor
      if(pico<=p.limite+1e-9&&energia<=p.bateria*(p.carga/100)*(p.rendimiento/100)+1e-9)maximo=m
    }
    assert.equal(caso?.m??null,maximo)
  }
  for(const caso of [r.control,r.plan,r.estres,r.margen]){
    if(!caso||caso.excede)continue
    const fin=A.instante(p,caso,p.horas*60)
    assert(Math.abs(fin.util-Math.max(0,caso.saldo))<1e-7)
    if(caso.corte!==null)assert(A.instante(p,caso,caso.corte).util<1e-6)
  }
}
console.log('OK · apagones, potencias, observación declarada, réplica, 500 escenarios y 1.000 búsquedas exhaustivas')
