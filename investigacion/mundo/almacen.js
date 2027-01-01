'use strict'
// Dónde se guarda la memoria. Todos ofrecen leer(desde), agregar(eventos), guarda() y tomar(alTomar).
const AlmacenCiencia=(()=>{
  const BD='genesis-investigacion',SEGURO='genesis-investigacion' // los mismos de las versiones 01 y 02: una sola memoria
  // Navegador. «add» falla si el número ya existe, así que dos pestañas no pueden pisarse.
  function navegador(){
    let db=null,soltar=null;const fin=new AbortController()
    const abrir=()=>new Promise((ok,no)=>{const r=indexedDB.open(BD,1);r.onupgradeneeded=()=>r.result.createObjectStore('eventos',{keyPath:'seq'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('Base de datos bloqueada'))})
    return {
      tipo:'navegador',guarda:()=>!!db,
      async leer(desde=0){
        if(!db)try{db=await abrir();db.onversionchange=()=>{db.close();db=null}}catch{db=null;return []}
        return new Promise((ok,no)=>{const r=db.transaction('eventos').objectStore('eventos').getAll(IDBKeyRange.lowerBound(desde,true));r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
      },
      agregar(ev){if(!db)return Promise.resolve();return new Promise((ok,no)=>{const t=db.transaction('eventos','readwrite',{durability:'strict'}),s=t.objectStore('eventos');for(const e of ev)s.add(e);t.oncomplete=()=>ok();t.onabort=t.onerror=()=>no(t.error||Error('No se pudo guardar'))})},
      // Una sola pestaña escribe. Si está ocupada, espera turno y avisa al conseguirlo.
      async tomar(alTomar){
        if(!navigator.locks)return true
        const pedir=op=>new Promise(ok=>navigator.locks.request(SEGURO,op,l=>{ok(!!l);return l?new Promise(r=>{soltar=r}):undefined}).catch(()=>ok(false)))
        if(await pedir({ifAvailable:true}))return true
        pedir({signal:fin.signal}).then(si=>si&&alTomar());return false
      },
      cerrar(){fin.abort();soltar?.();db?.close();db=null}
    }
  }
  function memoria(previos=[]){const e=JSON.parse(JSON.stringify(previos));return {tipo:'sin guardar',eventos:e,guarda:()=>false,leer:async(d=0)=>JSON.parse(JSON.stringify(e.filter(x=>x.seq>d))),
    async agregar(ev){for(const x of ev){if(e.some(y=>y.seq===x.seq))throw Error('Número repetido');e.push(JSON.parse(JSON.stringify(x)))}},tomar:async()=>true,cerrar(){}}}
  // Servidor local de investigacion/servidor.js. Solo si quien integra lo pide; por defecto no hay red.
  function servidor(origen=''){
    const pedir=async(ruta,op)=>{const r=await fetch(origen+ruta,op),x=await r.json();if(!r.ok)throw Error(x.error||'El servidor local no responde');return x}
    return {tipo:'servidor local',remoto:true,guarda:()=>true,tomar:async()=>false,cerrar(){},
      async leer(desde=0){const r=[];for(;;){const x=await pedir('/eventos?desde='+(r.at(-1)?.seq??desde));if(!x.length)return r;r.push(...x)}},
      orden:o=>pedir('/orden',{method:'POST',headers:{'X-Genesis':'1','Content-Type':'application/json'},body:JSON.stringify(o)})}
  }
  // Borrador de trabajo: aparte de la memoria científica, porque todavía no es un ensayo.
  const borrador=(clave='genesis.mundo.borrador.v1')=>({leer(){try{return JSON.parse(localStorage.getItem(clave))}catch{return null}},escribir(x){try{localStorage.setItem(clave,JSON.stringify(x))}catch{}}})
  return {navegador,memoria,servidor,borrador}
})()
if(typeof module==='object')module.exports=AlmacenCiencia
