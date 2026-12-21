'use strict'
const simular = typeof module==='object' ? require('../motor').vuelo : vuelo
const ahora = ()=>new Date().toISOString()
function nueva(){
  const cola=[]
  for(const carga of [1,2,3,4])
    for(const aire of [true,false]) cola.push({carga,aire,dt:.02})
  cola.push({carga:2,aire:true,bajo:true,dt:.02})
  return {id:crypto.randomUUID(),inicio:ahora(),estado:'activa',motor:'motor.js 0.1',
    fuente:'Estación 01 · parámetros ilustrativos SI, sin calibración externa',
    pregunta:'¿Cómo cambia la diferencia de apogeo entre vacío y aire?',
    hipotesis:'La diferencia crece estrictamente entre cargas consecutivas de 1 a 4 kg.',
    criterio:'Mismo estado y cambio menor de 0,2 m al refinar el paso en los extremos. Control de 80 N sin despegue. Error en vacío inferior a 1 mm.',
    limite:12,euros:0,cola,ensayos:[],decisiones:['Atlas registró la hipótesis antes del primer cálculo.']}
}
function diferencias(c){
  const e=c.ensayos,d=[]
  for(let i=0;i<8 && i+1<e.length;i+=2)d.push(e[i+1].max-e[i].max)
  return d
}
// Integral cerrada para despegue inmediato en vacío y gravedad constante.
function exacta({seca,carga,flujo,empuje}){
  const T=carga/flujo,k=empuje/flujo,L=Math.log1p(carga/seca),g=9.81
  const v=k*L-g*T
  return k*(T-seca*L/flujo)-g*T*T/2+v*v/(2*g)
}
function avanzar(c){
  if(c.estado!=='activa')return
  const e=c.ensayos
  const {carga,aire,bajo,dt,original}=c.cola.shift()
  const p={seca:10,carga,flujo:.5,empuje:bajo?80:180,cdA:.08,rho:aire?1.225:0}
  const t=performance.now()
  const r=simular(p,dt)
  const fila={n:e.length+1,fecha:ahora(),p,dt,...r,ms:performance.now()-t,
    nombre:bajo?'Control 80 N':aire?'Aire':'Vacío'}
  if(!aire){
    fila.analitica_m=exacta(p)
    fila.error_m=Math.abs(r.max-fila.analitica_m)
  }
  if(original){
    const ref=e[original-1]
    fila.original=original
    fila.cambio=Math.abs(ref.max-r.max)
    fila.ok=ref.estado===r.estado && fila.cambio<.2
    c.decisiones.push('Euler repitió #'+original+' con '+dt*1000+' ms. Cambio de '+fila.cambio.toFixed(5)+' m.')
  }
  e.push(fila)
  if(e.length===9){
    for(const original of [1,7])c.cola.push({original,carga:e[original-1].p.carga,aire:true,dt:.01})
    c.decisiones.push('Vega registró '+r.estado+' con 80 N. El peso mínimo es 98,1 N. Revisar ambos extremos con aire.')
  }
  if(e.length===11){
    const peor=e[9].cambio>=e[10].cambio?e[9]:e[10]
    c.cola.push({original:peor.n,carga:peor.p.carga,aire:true,dt:.005})
    c.decisiones.push('Sócrates eligió '+peor.p.carga+' kg por la mayor discrepancia. Repetir a 5 ms.')
  }
  if(!c.cola.length || e.length>=c.limite){
    const d=diferencias(c),i=d.findIndex((v,i)=>i && v<=d[i-1])
    const error=Math.max(...e.filter(r=>r.p.rho===0).map(r=>r.error_m))
    c.decisiones.push('Newton comparó los cuatro vuelos en vacío con la solución analítica. Error máximo de '+(error*1000).toFixed(4)+' mm.')
    const ok=error<.001 && e[8].estado==='Sin despegue' && e.slice(9).every(x=>x.ok)
    c.informe=!ok?'Inconcluso por fallo de control.':i<0?'Las cuatro cargas respaldan la hipótesis en este modelo.':
      'Hipótesis contradicha entre '+i+' y '+(i+1)+' kg.'
    c.informe+=' Diferencias en metros por carga ascendente — '+d.map(x=>x.toFixed(3)).join(' · ')+'. Sensibilidad numérica parcial. Incertidumbre física desconocida.'
    c.estado='completa'
    c.motivo=c.cola.length?'Presupuesto agotado':'Matriz y controles completos'
    c.fin=ahora()
  }
}
function ordenar(c,accion){
  if(accion==='nueva' && (!c||['completa','detenida'].includes(c.estado)))return nueva()
  if(!c)throw Error('Sin campaña')
  if(accion==='pausar'&&c.estado==='activa')c.estado='pausada'
  else if(accion==='reanudar'&&c.estado==='pausada')c.estado='activa'
  else if(accion==='detener'&&['pausada','activa'].includes(c.estado)){
    c.estado='detenida';c.fin=ahora();c.motivo='Detenida por dirección'
  }else throw Error('Transición inválida')
  c.decisiones.push(ahora()+' · '+accion)
  return c
}
if(typeof module==='object')module.exports={nueva,avanzar,ordenar,diferencias}
