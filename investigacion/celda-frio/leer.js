'use strict'
// Ensayos de capacidad de una celda LFP a cinco temperaturas, Zenodo 19632939. Energía y carga de cada descarga completa.
// Definición, fijada sin mirar energías: tramo con corriente del mismo signo y más de 5 A, sin pausas de más de 60 s, en el que baja la tensión.
// Es completa si antes hubo una carga que llegó a la tensión máxima del ensayo (−20 mV) y acaba en la mínima de las descargas (+20 mV).
const fs=require('node:fs'),UMBRAL_A=5,PAUSA_s=60,MARGEN_V=.02
function tramos(filas){
  const l=[];let a=null,ult=null
  for(const [t,I,V,T] of filas){
    if(Math.abs(I)>UMBRAL_A){const s=Math.sign(I)
      if(!a||a.signo!==s||t-a.fin>PAUSA_s){a={signo:s,inicio:t,fin:t,V0:V,V1:V,Vmax:V,Vmin:V,Wh:0,Ah:0,Tsuma:0,n:0,T0:T,Tmax:T};l.push(a)}else{const dt=(t-ult[0])/3600;a.Wh+=(I*V+ult[1]*ult[2])/2*dt;a.Ah+=(I+ult[1])/2*dt}
      a.fin=t;a.V1=V;a.Vmax=Math.max(a.Vmax,V);a.Vmin=Math.min(a.Vmin,V);a.Tsuma+=T;a.n++;a.Tmax=Math.max(a.Tmax,T)}
    ult=[t,I,V,T]
  }
  return l
}
function descargas(filas){
  const l=tramos(filas).filter(a=>a.fin-a.inicio>600);if(!l.length)return {signo:null,completas:[],tramos:l}
  // La carga acaba con más tensión de la que empieza. El signo se deduce, no se supone.
  const v=s=>l.filter(a=>a.signo===s).reduce((n,a)=>n+a.V1-a.V0,0),signo=v(1)<v(-1)?1:-1,c=l.filter(a=>a.signo!==signo),d=l.filter(a=>a.signo===signo);if(!c.length||!d.length)return {signo,completas:[],tramos:l}
  const alto=Math.max(...c.map(a=>a.Vmax))-MARGEN_V,bajo=Math.min(...d.map(a=>a.Vmin))+MARGEN_V
  const completas=d.filter(a=>{const i=l.indexOf(a),p=l[i-1];return p&&p.signo!==signo&&p.Vmax>=alto&&a.Vmin<=bajo}).map(a=>({inicio_s:a.inicio,dura_s:a.fin-a.inicio,Wh:Math.abs(a.Wh),Ah:Math.abs(a.Ah),V_media:a.Wh/a.Ah,A_media:Math.abs(a.Ah)/((a.fin-a.inicio)/3600),T_inicio_C:a.T0-273.15,T_media_C:a.Tsuma/a.n-273.15,T_max_C:a.Tmax-273.15,V_fin:a.Vmin}))
  return {signo,completas,tramos:l}
}
function leer(ruta){
  const [cab,...l]=fs.readFileSync(ruta,'utf8').trim().split(/\r?\n/);if(cab.trim()!=='Time_s,Current_A,Voltage_V,Temperature_K')throw Error('Cabecera inesperada')
  let malas=0,antes=-Infinity;const f=[];for(const x of l){const v=x.split(',').map(Number);if(v.length!==4||!v.every(Number.isFinite)||x.includes(',,')||v[0]<=antes){malas++;continue}antes=v[0];f.push(v)}return {filas:f,malas}
}
module.exports={tramos,descargas,leer}
