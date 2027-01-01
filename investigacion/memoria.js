'use strict'
// Memoria de solo añadir. El estado se reconstruye aplicando los eventos en orden.
// Cada evento incluye la huella del anterior: borrar o retocar uno rompe la cadena.
const Memoria=(()=>{
  const H=typeof module==='object'?require('../termica/huella'):Huella
  const VERSION=1,INICIO='0'.repeat(64),FINALES=['completa','inconclusa','cancelada','error']
  const TIPOS=['inicio','propuesto','rechazado','avance','error','orden','conocimiento','necesidad','ronda','importado']
  const vacia=()=>({seq:0,cabeza:INICIO,estado:'parada',motivo:'Todavía no ha empezado.',ronda:null,trabajos:{},claves:{},conocimiento:{},necesidades:{},rechazos:[],errores:0})
  function sellar(m,borradores,en=new Date().toISOString()){
    let seq=m.seq,previo=m.cabeza
    return borradores.map(({tipo,rol=null,datos})=>{
      if(!TIPOS.includes(tipo))throw Error('Tipo de evento desconocido: '+tipo)
      const e={v:VERSION,seq:++seq,en,tipo,rol,datos:JSON.parse(JSON.stringify(datos)),previo};e.hash=H.de(e);previo=e.hash;return e
    })
  }
  function revisar(e,m){
    if(e.v!==VERSION)throw Error('Evento '+e.seq+': versión de memoria no compatible')
    if(e.seq!==m.seq+1||e.previo!==m.cabeza)throw Error('Evento '+e.seq+': la cadena no continúa')
    if(!TIPOS.includes(e.tipo))throw Error('Evento '+e.seq+': tipo desconocido')
    const {hash,...r}=e,texto=H.canonico(r)
    if(/"(__proto__|constructor|prototype)":/.test(texto)||(e.datos.id!==undefined&&!/^I-[0-9a-f]{12}$/.test(e.datos.id)))throw Error('Evento '+e.seq+': identificador no admitido')
    if(H.sha256(texto)!==hash)throw Error('Evento '+e.seq+': el contenido no coincide con su huella')
  }
  function aplicar(m,eventos,comprobar=true){
    for(const e of eventos){
      if(comprobar)revisar(e,m)
      const d=e.datos,t=d.id&&m.trabajos[d.id]
      if(!t&&['avance','importado','error','orden'].includes(e.tipo))throw Error('Evento '+e.seq+': encargo desconocido')
      if(e.tipo==='ronda'){m.estado=d.estado;m.motivo=d.motivo||'';if(d.ronda)m.ronda=d.ronda}
      else if(e.tipo==='propuesto'){
        m.trabajos[d.id]={id:d.id,clave:d.clave,lab:d.lab,entrada:d.entrada,regla:d.regla,motivo:d.motivo,padre:d.padre||null,prioridad:d.prioridad,nivel:d.nivel||0,estado:'pendiente',propuesto:e.en,rol:e.rol,ronda:d.ronda??null,campana:null,errores:[]}
        m.claves[d.clave]=d.id
      }else if(e.tipo==='avance'){
        t.campana??={ensayos:[],decisiones:[]};const {ensayos,decisiones,...resto}=d.cambio
        t.campana.ensayos.push(...ensayos);t.campana.decisiones.push(...decisiones);Object.assign(t.campana,resto);t.estado=t.campana.estado;t.ultimo=e.en
      }else if(e.tipo==='importado'){t.campana=d.campana;t.estado=d.campana.estado;t.importado=true;t.ultimo=e.en}
      else if(e.tipo==='error'){t.errores.push({en:e.en,mensaje:d.mensaje});m.errores++;if(d.definitivo)t.estado='error'}
      else if(e.tipo==='orden'){
        if(d.accion==='cancelar')t.estado='cancelada'
        // Continúa donde se dejó, delante de las propuestas del equipo. Lo anterior no se borra.
        else if(d.accion==='reabrir'){t.estado='pendiente';t.prioridad=100;t.reabierta=true}
      }
      else if(e.tipo==='conocimiento')m.conocimiento[d.clave]={...d,en:e.en}
      else if(e.tipo==='necesidad'){
        const n=m.necesidades[d.dato]??={dato:d.dato,nombre:d.nombre,medir:d.medir,trabajos:[]}
        if(!n.trabajos.includes(d.trabajo))n.trabajos.push(d.trabajo)
      }else if(e.tipo==='rechazado')m.rechazos.push({en:e.en,...d})
      m.seq=e.seq;m.cabeza=e.hash
    }
    return m
  }
  const reconstruir=eventos=>aplicar(vacia(),eventos)
  const terminado=t=>FINALES.includes(t.estado)
  return {VERSION,INICIO,TIPOS,vacia,sellar,aplicar,reconstruir,terminado}
})()
if(typeof module==='object')module.exports=Memoria
