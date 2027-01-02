'use strict'
// Seis meses reales de clima para el mundo: en cada lugar, el de fallo mediano y el peor con la referencia. Regla fija. Uso: node muestra.js
const fs=require('node:fs'),path=require('node:path'),K=require('./campana'),H=require('./modelo'),C=require('./clima'),R=require('./resumen.json')
const o=K.SITIOS.flatMap(k=>{const c=K.clima(k),hora0=Math.round(C.SITIOS[k][2]/15)+24,p={...H.BASE,...R.elegido,placas_kW:R.sitios[k].placas_kW},e=K.inicios(K.RESERVA).map(x=>({...x,f:H.simular(p,K.tramo(c,x),{hora0}).horasFallo})).sort((a,b)=>a.f-b.f||a.i-b.i)
  let s=0,d=0;for(const x of K.inicios(K.DISENO))for(const [g,T] of K.tramo(c,x)){const usa=(p.esencial_W+p.inversor_W+p.resto_W)/1000;s+=g;d+=usa+Math.max(0,p.UA_W_K*(p.consigna_C-T)/1000-usa)/3}
  return [['normal',e[16]],['peor',e[32]]].map(([que,x])=>({id:k+'-'+que,lugar:C.SITIOS[k][0],que,mes:x.de,hora0,placas_kW:{resistencia:p.placas_kW,bomba:Math.round(10*K.MARGEN*d/s)/10},sol_W_kW:K.tramo(c,x).map(q=>Math.round(1000*q[0])),fuera_dC:K.tramo(c,x).map(q=>Math.round(10*q[1]))}))})
fs.writeFileSync(path.join(__dirname,'muestra.json'),JSON.stringify(o)+'\n');console.log(o.map(x=>x.id+' '+x.mes+' '+JSON.stringify(x.placas_kW)).join('\n'))
