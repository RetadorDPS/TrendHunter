'use strict'
// G6: ¿aguanta lo aprendido si el hábitat tiene aire y paredes? Criterio en PROTOCOLO_G12.md, parte 6. Compara modelos, no valida. Uso: node paredes.js
const fs=require('node:fs'),path=require('node:path'),H=require('./modelo'),E=require('./equipo'),K=require('./campana'),casa=require('./casa.json')
const d=casa.ajuste.dos.p,C=H.BASE.C_J_K,M2=165.75,AREA=40,masa_pct=100*d.masa,L=['madrid','paris','berlin']
// Dos lecturas de «la proporción de esta casa» para el acople: mismo tiempo de las paredes, o mismo acople por metro cuadrado.
const V={una:{},tiempo:{masa_pct,acople_W_K:d.H*C/d.C},superficie:{masa_pct,acople_W_K:d.H/M2*AREA},
  // Exploración, sin criterio: además, la inercia por metro cuadrado de la casa.
  ladrillo:{masa_pct,acople_W_K:d.H/M2*AREA,C_J_K:d.C/M2*AREA}}
const r=Object.fromEntries(Object.entries(V).map(([v,o])=>[v,{parametros:o,...Object.fromEntries(L.map(k=>{const p={...H.BASE,umbral_pct:70,placas_kW:E.placas(k,K.DISENO),...o},x=E.partes(k,K.RESERVA,p,300);return [k,{referencia_h:x.referencia_h,completa_h:x.completa_h,soloFrio_h:x.soloFrio_h,conserva:x.valor,soloResto:x.parteResto}]}))}]))
const v=['tiempo','superficie'].flatMap(q=>L.map(k=>r[q][k].conserva)),o={formato:'genesis.paredes/v1',motor:H.VERSION,G6:{estado:v.every(x=>x>=.7)?'se cumple':'falla',valor:Math.min(...v)},...r}
fs.writeFileSync(path.join(__dirname,'paredes.json'),JSON.stringify(o,(k,x)=>typeof x==='number'&&!Number.isInteger(x)?+x.toPrecision(6):x,1)+'\n');console.log(o.G6);for(const q in V)console.log(q,L.map(k=>k+' '+[r[q][k].referencia_h,r[q][k].completa_h,r[q][k].soloFrio_h].map(Math.round)+' conserva '+Math.round(100*r[q][k].conserva)+' % resto '+Math.round(100*r[q][k].soloResto)+' %').join(' · '))
