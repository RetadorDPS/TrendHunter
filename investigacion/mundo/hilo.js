'use strict'
// Cálculo fuera del dibujo. El hilo tiene su propia copia de la memoria, recibe los mismos eventos y solo propone pasos.
const HiloCiencia=(()=>{
  const nodo=typeof module==='object',Me=nodo?require('../memoria'):Memoria,Co=nodo?require('../coordinador'):Coordinador,L=nodo?require('../laboratorios'):Laboratorios
  function obrero(){
    let m=Me.vacia()
    const hacer={
      // Comprueba la cadena entera. Devuelve null si está sana.
      cargar(ev){const r=Me.vacia();try{Me.aplicar(r,ev)}catch(e){return e.message}m=r;return null},
      aplicar(ev){Me.aplicar(m,ev,false);return null},
      paso:()=>({seq:m.seq,borradores:Co.paso(m)}),
      verificar(id){const t=m.trabajos[id];if(!t?.campana)throw Error('Ese encargo no tiene resultados');const {ok,motivo='',ensayos=0}=L.pedir(t.lab).verificar(t.campana);return {ok,motivo,ensayos}},
      cadena(ev){try{Me.reconstruir(ev);return null}catch(e){return e.message}}}
    return (que,dato)=>hacer[que](dato)
  }
  const directo=()=>{const o=obrero();return {tipo:'principal',pedir:async(q,d)=>o(q,d===undefined?d:JSON.parse(JSON.stringify(d))),cerrar(){}}}
  // fuente: función que define los motores. Se ejecuta igual en el hilo y fuera, así no hay dos versiones del cálculo.
  function aparte(fuente){
    const url=URL.createObjectURL(new Blob(['const {HiloCiencia}=('+fuente+')();const o=HiloCiencia.obrero();onmessage=({data:{n,que,dato}})=>{try{postMessage({n,ok:true,r:o(que,dato)})}catch(e){postMessage({n,ok:false,r:String(e.message)})}}'],{type:'text/javascript'}))
    const w=new Worker(url),espera=new Map();let n=0,roto=null
    const romper=e=>{roto=Error('El hilo de cálculo se detuvo. '+(e.message||''));for(const {no} of espera.values())no(roto);espera.clear()}
    w.onerror=romper;w.onmessage=({data})=>{const p=espera.get(data.n);espera.delete(data.n);if(p)data.ok?p.ok(data.r):p.no(Error(data.r))}
    return {tipo:'aparte',pedir:(que,dato)=>roto?Promise.reject(roto):new Promise((ok,no)=>{espera.set(++n,{ok,no});w.postMessage({n,que,dato})}),cerrar(){w.terminate();URL.revokeObjectURL(url);romper(Error('cerrado'))}}
  }
  return {obrero,directo,aparte}
})()
if(typeof module==='object')module.exports=HiloCiencia
