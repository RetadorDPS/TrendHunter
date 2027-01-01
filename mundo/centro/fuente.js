'use strict'
// Lector provisional de la memoria científica de B. Solo lee IndexedDB y aplica las funciones de investigacion/.
// Se sustituye por CienciaGenesis.crear() (genesis.ciencia/v1) cuando B lo entregue: basta con cambiar «campus».
const Fuente=(()=>{
  const SIN_AVANCE_ms=5000,LOTE=400;let m=Memoria.vacia(),db=null,ocupada=false,foto=null,ultimo=0,fallo=null
  // Si la memoria aún no existe se aborta la apertura: crearla es cosa de B.
  const abrir=()=>new Promise((ok,no)=>{const r=indexedDB.open('genesis-investigacion');r.onupgradeneeded=()=>r.transaction.abort();r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();db=null};ok(r.result)};r.onerror=e=>{e.preventDefault();r.error?.name==='AbortError'?ok(null):no(r.error)}})
  async function poner(){
    if(ocupada)return;ocupada=true
    try{db??=await abrir();if(db){for(;;){const ev=await new Promise((ok,no)=>{const r=db.transaction('eventos').objectStore('eventos').getAll(IDBKeyRange.lowerBound(m.seq,true),LOTE);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
      if(!ev.length)break;Memoria.aplicar(m,ev);ultimo=Date.parse(ev.at(-1).en)||0;foto=null;if(ev.length<LOTE)break;await new Promise(r=>setTimeout(r))}}fallo=null
    }catch(e){fallo=e.message;m=Memoria.vacia();foto=null;db=null}
    ocupada=false
  }
  // Una memoria «investigando» sin anotaciones recientes significa que la página que trabajaba se cerró o quedó suspendida.
  function interpretar(c,ultimo,ahora){if(c.estado!=='investigando'||ahora-ultimo<SIN_AVANCE_ms)return c
    return {...c,estado:'interrumpida',motivo:'El trabajo se interrumpió. Abre la agenda y continuará donde estaba, sin repetir nada.',trabajadores:c.trabajadores.map(w=>({...w,estado:'espera',tarea:null,encargo:null}))}}
  function campus(){poner();if(fallo)return null;foto??=Contrato.campus(m);return interpretar(foto,ultimo,Date.now())}
  return {campus,interpretar,get fallo(){return fallo}}
})()
if(typeof module!=='undefined')module.exports=Fuente
