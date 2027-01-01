'use strict'
// Un paso = un lote indivisible de eventos. Si el equipo se apaga, se pierde como mucho el paso en curso.
const Coordinador=(()=>{
  const nodo=typeof module==='object',Me=nodo?require('./memoria'):Memoria,L=nodo?require('./laboratorios'):Laboratorios,In=nodo?require('./investigadores'):Investigadores,
    H=nodo?require('../termica/huella'):Huella
  const copia=x=>JSON.parse(JSON.stringify(x))
  const activo=m=>Object.values(m.trabajos).find(t=>['activa','pausada'].includes(t.estado))
  const pendientes=m=>Object.values(m.trabajos).filter(t=>t.estado==='pendiente').sort((a,b)=>b.prioridad-a.prioridad||a.propuesto.localeCompare(b.propuesto))
  const encargado=t=>t.regla==='encargo'||!!t.reabierta
  const hechos=m=>m.ronda?Object.values(m.trabajos).filter(t=>t.ronda===m.ronda.num&&t.campana).length:0
  const proponer=(m,x)=>({tipo:'propuesto',rol:x.rol,datos:{id:'I-'+x.clave.slice(0,12),clave:x.clave,lab:x.lab,entrada:x.entrada,regla:x.regla,motivo:x.motivo,padre:x.padre,prioridad:x.prioridad,nivel:x.nivel,ronda:m.ronda?.num??null}})
  // Solo se guardan los campos que cambian; los ensayos se añaden y nunca se reescriben.
  function cambio(a,c){
    const r={ensayos:c.ensayos.slice(a?a.ensayos.length:0).map(({corridas,...e})=>e),decisiones:c.decisiones.slice(a?a.decisiones.length:0)}
    for(const k of Object.keys(c))if(!['ensayos','decisiones'].includes(k)&&(!a||H.canonico(a[k]===undefined?null:a[k])!==H.canonico(c[k]===undefined?null:c[k])))r[k]=c[k]
    return r
  }
  function paso(m){
    if(m.estado!=='investigando')return []
    let t=activo(m)
    if(!t){
      // Ronda solo de encargos: hace lo pedido por una persona y para, sin elegir preguntas propias.
      if(m.ronda.solo==='encargos'){
        t=pendientes(m).find(encargado)
        if(!t)return [{tipo:'ronda',rol:'Atlas',datos:{estado:'parada',motivo:'Encargos terminados.'}}]
      }else if(hechos(m)>=m.ronda.limite)return [{tipo:'ronda',rol:'Atlas',datos:{estado:'parada',motivo:'Ronda terminada: '+m.ronda.limite+' investigaciones. La memoria queda guardada para la siguiente.'}}]
      t??=pendientes(m)[0]
      if(!t){
        const x=In.decidir(m)
        if(x)return [proponer(m,x)]
        const n=Object.values(m.necesidades).sort((a,b)=>b.trabajos.length-a.trabajos.length)[0]
        return [{tipo:'ronda',rol:'Atlas',datos:{estado:'agotada',motivo:'No quedan preguntas que estas reglas puedan resolver calculando.'+(n?' Lo siguiente es medir: '+n.nombre.toLowerCase()+'.':'')}}]
      }
    }
    try{
      const lab=L.pedir(t.lab),antes=t.campana,c=antes?copia(antes):lab.crear(t.entrada,t.id)
      if(antes&&(antes.modelo+'/'+antes.protocolo)!==lab.version)throw Object.assign(Error('La campaña empezó con otra versión del motor'),{definitivo:true})
      lab.avanzar(c)
      const r=[{tipo:'avance',rol:c.decisiones.at(-1)?.rol||null,datos:{id:t.id,cambio:cambio(antes,c)}}]
      if(c.estado!=='activa')r.push(...In.aprender(m,t,copia(c)))
      return r
    }catch(e){
      const n=t.errores.length+1,definitivo=!!e.definitivo||n>=In.LIMITES.reintentos
      return [{tipo:'error',rol:'Sócrates',datos:{id:t.id,mensaje:String(e.message).slice(0,500),intento:n,definitivo}}]
    }
  }
  function orden(m,o){
    const {accion}=o
    if(accion==='investigar'){
      if(m.estado==='investigando')throw Error('Ya se está investigando')
      const [a,b]=In.LIMITES.porRonda;if(!Number.isInteger(o.limite)||o.limite<a||o.limite>b)throw Error('El límite por ronda va de '+a+' a '+b)
      return [{tipo:'ronda',rol:'Dirección',datos:{estado:'investigando',ronda:{num:(m.ronda?.num||0)+1,limite:o.limite,...(o.solo==='encargos'?{solo:o.solo}:{})}}}]
    }
    if(accion==='pausar'&&m.estado==='investigando')return [{tipo:'ronda',rol:'Dirección',datos:{estado:'pausada',motivo:'Pausada por dirección.'}}]
    if(accion==='reanudar'&&m.estado==='pausada')return [{tipo:'ronda',rol:'Dirección',datos:{estado:'investigando'}}]
    if(accion==='cancelar'){const t=m.trabajos[o.id];if(!t||Me.terminado(t))throw Error('Ese encargo no se puede cancelar');return [{tipo:'orden',rol:'Dirección',datos:{id:o.id,accion}}]}
    if(accion==='reabrir'){const t=m.trabajos[o.id];if(!t||!['cancelada','error','pendiente'].includes(t.estado))throw Error('Ese encargo no se puede reabrir');return [{tipo:'orden',rol:'Dirección',datos:{id:o.id,accion}}]}
    if(accion==='encargar'){
      const e=L.pedir(o.lab).normalizar(o.entrada),clave=L.clave(o.lab,e)
      if(m.claves[clave])return [{tipo:'rechazado',rol:'Minerva',datos:{clave,motivo:'Ya está en la memoria.',trabajo:m.claves[clave],origen:o.origen||'dirección'}}]
      return [proponer({ronda:null},{lab:o.lab,entrada:e,clave,rol:o.origen||'Dirección',regla:'encargo',motivo:String(o.motivo||'Encargo directo.').slice(0,300),padre:null,prioridad:100,nivel:0})]
    }
    if(accion==='importar'){ // campaña ya ejecutada en el laboratorio térmico
      const c=o.campana,lab=L.pedir('termico')
      if(!c||!['completa','inconclusa'].includes(c.estado))throw Error('Solo se importan campañas terminadas')
      const e=lab.normalizar({pregunta:c.pregunta,base:c.base,hipotesis:c.hipotesis,origen:c.origen}),clave=L.clave('termico',e)
      if(m.claves[clave])return [{tipo:'rechazado',rol:'Minerva',datos:{clave,motivo:'Ya está en la memoria.',trabajo:m.claves[clave],origen:'cuaderno'}}]
      const v=lab.verificar(c)
      if(!v.ok)return [{tipo:'rechazado',rol:'Sócrates',datos:{clave,motivo:'No se reproduce. '+v.motivo,origen:'cuaderno'}}]
      const p=proponer({ronda:null},{lab:'termico',entrada:e,clave,rol:'Dirección',regla:'encargo',motivo:'Campaña traída del laboratorio térmico y reproducida antes de aceptarla.',padre:null,prioridad:100,nivel:0})
      const limpia={...copia(c),ensayos:c.ensayos.map(({corridas,...x})=>x)}
      return [p,{tipo:'importado',rol:'Minerva',datos:{id:p.datos.id,campana:limpia}},...In.aprender(m,{id:p.datos.id,lab:'termico'},limpia)]
    }
    throw Error('Orden no válida ahora')
  }
  function verificarTodo(m){return Object.values(m.trabajos).filter(t=>t.campana&&['completa','inconclusa'].includes(t.estado)).map(t=>({id:t.id,...L.pedir(t.lab).verificar(t.campana)}))}
  return {paso,orden,activo,pendientes,encargado,hechos,verificarTodo}
})()
if(typeof module==='object')module.exports=Coordinador
