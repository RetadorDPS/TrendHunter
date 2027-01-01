'use strict'
// Contrato v1 entre ciencia (B) y campus (A). Solo lectura: la vista no cambia el estado científico.
const Contrato=(()=>{
  const nodo=typeof module==='object',L=nodo?require('./laboratorios'):Laboratorios,Co=nodo?require('./coordinador'):Coordinador,Me=nodo?require('./memoria'):Memoria
  const exigir=(ok,m)=>{if(!ok)throw Error(m)},fin=x=>typeof x==='number'&&Number.isFinite(x)
  const ROLES={Atlas:['Dirección','Centro de control'],Vega:['Ingeniería','Taller'],Newton:['Física','Laboratorio térmico'],Euler:['Cálculo','Sala de cálculo'],
    Curie:['Materiales','Zona de ensayos'],Sócrates:['Revisión','Sala de revisión'],Minerva:['Archivo','Biblioteca']}
  const ESTADOS=['espera','trabajando','revisando','fallo'],TAREAS=['pendiente','activa','completa','inconclusa','cancelada','error']
  function validarTelemetria(filas){
    exigir(Array.isArray(filas)&&filas.length,'Telemetría vacía');let t=null,T=null
    filas.forEach((x,i)=>{
      const d='Intervalo '+i+': ';for(const k of ['tStart_s','dt_s','requested_J','delivered_J','temperature_K','losses_J'])exigir(fin(x[k]),d+k+' no es un número finito')
      exigir(typeof x.runId==='string'&&x.runId===filas[0].runId,d+'runId');exigir(x.stepIndex===i,d+'stepIndex no consecutivo')
      exigir(x.dt_s>0,d+'dt_s debe ser positivo');exigir(t===null||Math.abs(x.tStart_s-t)<1e-6,d+'hueco o solape temporal')
      exigir(x.delivered_J>=0&&x.delivered_J<=x.requested_J,d+'energía recibida fuera de [0, pedida]');exigir(['full','partial','none'].includes(x.state),d+'state')
      const e=x.delivered_J===0?'none':x.delivered_J>=x.requested_J*(1-1e-9)?'full':'partial';exigir(x.state===e,d+'state debería ser '+e)
      exigir(x.temperature_K>0,d+'temperatura absoluta');exigir(typeof x.modelVersion==='string'&&x.modelVersion,d+'modelVersion')
      if(x.temperatureStart_K!==undefined){exigir(fin(x.temperatureStart_K)&&(T===null||Math.abs(x.temperatureStart_K-T)<1e-9),d+'salto de temperatura');T=x.temperature_K}
      t=x.tStart_s+x.dt_s
    });return true
  }
  // Instantánea de quién hace qué. «regla» significa que no hay una IA detrás del personaje.
  function campus(m,en=new Date().toISOString()){
    const a=Co.activo(m),ultima=a?.campana?.decisiones.at(-1),activo=m.estado==='investigando',tipo=a?.campana?.ensayos.at(-1)
    const rolActivo=a?(ultima?.rol||a.rol):null
    const trabajadores=Object.entries(ROLES).map(([nombre,[funcion,sala]])=>{
      const su=nombre===rolActivo&&activo
      return {nombre,funcion,sala,agente:'regla',estado:su?(tipo?.estado==='fallido'?'fallo':nombre==='Sócrates'?'revisando':'trabajando'):'espera',tarea:su?ultima?.texto||a.motivo:null,encargo:su?a.id:null}
    })
    const tareas=Object.values(m.trabajos).map(t=>({id:t.id,laboratorio:L.todos[t.lab].nombre,sala:L.todos[t.lab].sala,titulo:t.campana?.pregunta||t.entrada.pregunta||t.entrada.hipotesis?.texto||'',
      estado:t.estado==='pausada'?'activa':t.estado,responsable:Object.hasOwn(ROLES,t.rol)?t.rol:'Atlas',depende:t.padre,motivo:t.motivo,progreso:{hechos:t.campana?.ensayos.length||0,limite:t.campana?.presupuesto||12},
      fallos:(t.campana?.ensayos.filter(e=>e.estado==='fallido').length||0)+t.errores.length,resultado:Me.terminado(t)?t.campana?.informe||null:null}))
    const b=a&&(a.entrada.base),inventario=b?[{id:'deposito-'+a.id,tipo:'depósito virtual',volumen_m3:b.volumen_m3,esbeltez:b.esbeltez,aislamiento_m:b.e_m,temperaturaInicial_K:b.T0_K,ambiente_K:b.Tamb_K,encargo:a.id}]:[]
    return {formato:'genesis.campus',contrato:'v1',secuencia:m.seq,huella:m.cabeza,en,reloj:'tiempo real de cálculo, no tiempo físico simulado',estado:m.estado,motivo:m.motivo,trabajadores,tareas,inventario}
  }
  function validarCampus(c){
    exigir(c?.formato==='genesis.campus'&&c.contrato==='v1','Formato o versión');exigir(Number.isInteger(c.secuencia)&&/^[0-9a-f]{64}$/.test(c.huella),'Secuencia o huella')
    const ids=new Set(c.tareas.map(t=>t.id));exigir(ids.size===c.tareas.length,'Tareas repetidas')
    for(const t of c.tareas){exigir(TAREAS.includes(t.estado),t.id+': estado '+t.estado);exigir(t.depende===null||ids.has(t.depende),t.id+': dependencia desconocida');exigir(t.progreso.hechos>=0&&t.progreso.hechos<=t.progreso.limite,t.id+': progreso');exigir(Object.hasOwn(ROLES,t.responsable),t.id+': responsable')}
    for(const w of c.trabajadores){exigir(ESTADOS.includes(w.estado)&&w.agente==='regla',w.nombre+': estado');exigir(w.encargo===null||ids.has(w.encargo),w.nombre+': encargo')}
    exigir(c.trabajadores.filter(w=>w.estado!=='espera').length<=1,'Solo un papel actúa a la vez');return true
  }
  return {ROLES,ESTADOS,TAREAS,validarTelemetria,campus,validarCampus}
})()
if(typeof module==='object')module.exports=Contrato
