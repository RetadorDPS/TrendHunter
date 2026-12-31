'use strict'
const O=require('./orbitas'), assert=require('node:assert/strict'), verificar=require('./verificar')
const cerca=(real,esperado,tol=1e-7)=>assert.ok(Math.abs(real-esperado)<tol, real+' ≠ '+esperado)
const {base}=O, t=O.simular('Tierra',base), l=O.simular('Luna',base)
cerca(t.o.periodo/60,92.4144,.0001)
cerca(l.o.periodo/60,147.7867,.0001)
cerca(t.o.sombra/60,36.0454,.0001)
cerca(l.o.sombra/60,44.6447,.0001)
cerca(l.primera,2520)
assert.equal(t.primera,null)
cerca(l.deficit,528.94,.01)
cerca(O.instante(l,2520).carga,0)
assert(O.instante(l,2521).corte)
assert(O.instante(l,l.o.sombra).luz)
assert(!O.instante(l,l.o.sombra).corte)
assert(!O.instante(l,l.o.periodo).luz)
cerca(O.instante(l,1e9).carga,l.final)
const oscuro=O.simular('Luna',{...base,panel:0,capacidad:0})
cerca(oscuro.deficit,oscuro.requerida)
cerca(oscuro.tiempoSin,base.vueltas*oscuro.o.periodo)
const luz=O.simular('Tierra',{...base,beta:90,capacidad:0})
assert(luz.estable && luz.o.sombra===0 && luz.deficit===0)
const agotado=O.simular('Tierra',{...base,panel:900,beta:90,capacidad:250})
cerca(agotado.primera,9000)
const temporal=O.simular('Tierra',{...base,panel:1001,vueltas:1})
assert(!temporal.estable && temporal.primera===null)
assert.throws(()=>O.simular('Marte',base))
for (const [k,v] of Object.entries({beta:91,altura:Infinity,capacidad:-1,eficiencia:0,panel:NaN,demanda:0,vueltas:1.5}))
  assert.throws(()=>O.investigar({...base,[k]:v}))
assert.throws(()=>O.instante(t,NaN))
const campaña=O.investigar(base)
assert.deepEqual(campaña.min,{capacidad:750,panel:1640})
assert.equal(campaña.propuesta.capacidad,750)
assert.equal(verificar(JSON.parse(JSON.stringify(campaña))),3)
campaña.pruebas[0].casos[1].deficit=0
assert.throws(()=>verificar(campaña))
// Control geométrico independiente por producto escalar y distancia al eje de sombra.
for (const cuerpo of ['Tierra','Luna']) for(const beta of [0,21,45,68,90]) {
  const o=O.orbita(cuerpo,{...base,beta})
  let n=0
  for(let i=0;i<20000;i++){
    const proyeccion=Math.cos(i*Math.PI/10000)*Math.cos(beta*Math.PI/180)
    if(proyeccion>0 && o.r*Math.sqrt(1-proyeccion**2)<o.radio)n++
  }
  cerca(n/20000,o.sombra/o.periodo,1/20000+1e-9)
}
let semilla=71
const sortear=n=>(semilla=semilla*16807%2147483647)%n
for (let i=0;i<180;i++) {
  const p={altura:200+sortear(1801),beta:sortear(91),panel:sortear(5000),capacidad:sortear(2000),
    eficiencia:60+sortear(41),demanda:100+sortear(2901),vueltas:1+sortear(100)}
  const r=O.investigar(p)
  assert(r.pruebas.at(-1).supera)
  assert(r.pruebas.length<=7)
  const pasa=s=>['Tierra','Luna'].every(c=>O.simular(c,s).estable)
  const minimo={...p,...r.min}
  assert(pasa(minimo))
  for (const k of ['panel','capacidad']) if (r.min[k]>0) assert(!pasa({...minimo,[k]:minimo[k]-10}))
  for (const nombre of ['Luna','Tierra']) {
    const s=O.simular(nombre,p)
    cerca(s.residuo,0,1e-6)
    assert(s.tramos.every(x=>x.inicial>=0&&x.final>=0&&x.final<=p.capacidad))
    // Segunda contabilidad de energía al subdividir cada tramo en siete partes.
    let e=p.capacidad,f=0
    const eta=p.eficiencia/100
    for(const tramo of s.tramos)for(let j=0;j<7;j++){
      const saldo=((tramo.luz?p.panel:0)-p.demanda)*tramo.duracion/25200
      e+=saldo<0?saldo/eta:saldo*eta
      if(e<0){f-=e*eta;e=0}
      if(e>p.capacidad)e=p.capacidad
    }
    cerca(f,s.deficit,1e-6);cerca(e,s.final,1e-6)
  }
}
console.log('OK · órbitas, eclipses, energía, réplicas, controles y 180 campañas')
