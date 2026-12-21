'use strict'
// Evaluar la trayectoria continua de la base en el tramo final del CSV.
// El estado inicial es el indicado para su primera hora, sin reinicios diarios.
const Contraste=(()=>{
  const node=typeof module==='object'
  const R=node?require('./investigar'):Resiliencia
  const {exigir}=node?require('./fuentes'):Origen
  const sim=node?require('../energia/modelo').simularBalance:simularBalance
  function fijar(entrada,tolerancia){
    exigir(entrada.tipo==='csv','Se requiere una campaña con generación y demanda propias.')
    const p=R.normalizar(entrada)
    exigir(Number.isFinite(tolerancia)&&tolerancia>=0&&tolerancia<=p.capacidad,'Tolerancia en kWh fuera de rango.')
    const {desde,hasta}=R.bloques(p)[1]
    const saldo=sim({...p,horas:p.horas.slice(desde,hasta)}).serie.map(h=>h.bateria)
    return {tipo:'contraste-1',motor:R.version,criterio:'Error absoluto máximo ≤ tolerancia en kWh',p,desde,hasta,tolerancia,saldo}
  }
  function leer(s,plan){
    const [header,...filas]=s.trim().split(/\r?\n/)
    exigir(header==='hora,bateria_final_kWh','La cabecera debe ser hora,bateria_final_kWh')
    exigir(filas.length===plan.saldo.length,'Se necesita exactamente una medición para cada hora del tramo reservado.')
    return filas.map((fila,i)=>{
      const [h,v,...extra]=fila.trim().split(',')
      exigir(!extra.length&&h===String(i+plan.desde)&&/^\d+(\.\d+)?$/.test(v),'Fila no válida o sin correspondencia en h '+(i+plan.desde))
      return Number(v)
    })
  }
  function comparar(plan,observaciones,origen){
    exigir(typeof origen==='string'&&origen.trim().length>0&&origen.length<=200,'Describe el instrumento y el origen de la serie.')
    exigir(Array.isArray(observaciones)&&observaciones.length===plan.saldo.length,'Faltan mediciones.')
    let maximo=-1,peor=null,primera=null,suma=0,absoluto=0,cuadrado=0,fuera=0
    observaciones.forEach((v,i)=>{
      exigir(Number.isFinite(v)&&v>=0&&v<=plan.p.capacidad,'Medición fuera del intervalo útil en h '+(i+plan.desde)+'. Comprueba las unidades y la capacidad.')
      const error=plan.saldo[i]-v,abs=Math.abs(error)
      if(abs>maximo){maximo=abs;peor=i+plan.desde}
      if(abs>plan.tolerancia){primera??=i+plan.desde;fuera++}
      suma+=error;absoluto+=abs;cuadrado+=error*error
    })
    const n=observaciones.length
    return {...plan,observaciones,origen:origen.trim(),n,maximo,peor,primera,fuera,
      sesgo:suma/n,mae:absoluto/n,rmse:Math.sqrt(cuadrado/n),
      resultado:fuera?'Excede la tolerancia':'Dentro de tolerancia en esta serie',
      alcance:'Comparación condicional del saldo horario. La independencia, procedencia y calibración requieren revisión externa.'}
  }
  function repetir(r){return comparar(fijar(r.p,r.tolerancia),r.observaciones,r.origen)}
  return {fijar,leer,comparar,repetir}
})()
if(typeof module==='object')module.exports=Contraste
