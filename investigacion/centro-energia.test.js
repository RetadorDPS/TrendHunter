'use strict'
const assert=require('node:assert/strict'),C=require('./centro-energia'),A=require('./acople'),{CONFIG,SERIE,inicios}=require('./acople.campana'),{simularBalance}=require('../energia/modelo'),cerca=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<=e*Math.max(1,Math.abs(b)),a+' ≠ '+b)
// Sin reserva ni consumo propio es el motor de la estación 04 por horas, y también el acoplado con el calentador apagado.
for(const i of inicios(true,61)){const horas=SERIE.slice(i,i+72),r=C.corte(C.BASE,horas);cerca(r.falta,simularBalance({...A.CASA.bateria,fuente:'prueba',horas}).deficit);cerca(r.falta,A.simular({...CONFIG.Base,horas,control:{tipo:'apagado'}}).casaFalta_J/3.6e6,1e-6);cerca(r.falta,r.imprescindible+r.resto)
  // Nada imprescindible se pierde antes que lo demás y más reserva nunca lo empeora. La decisión no mira el futuro.
  let antes=Infinity;for(const umbral of [0,30,50,100]){const x=C.corte({...C.BASE,umbral},horas).imprescindible;assert.ok(x<=antes+1e-9);antes=x}
  const u={...C.BASE,umbral:50};cerca(C.corte(u,horas.slice(0,40)).falta+0,C.corte(u,[...horas.slice(0,40),[0,0]]).falta)}
// Batería vacía y noche: falta todo; con sol justo para lo imprescindible, solo eso se sirve.
const v={...C.BASE,capacidad:0};cerca(C.corte(v,[[0,1]]).falta,1);{const r=C.corte({...v,umbral:50},[[.4,1]]);cerca(r.imprescindible,0);cerca(r.resto,.6)}{const r=C.corte({...v,equipo_kW:.1},[[.4,1]]);cerca(r.imprescindible,.1);cerca(r.resto,.6)} // el equipo gasta antes que la casa
const t=C.todo();assert.deepEqual(t.veredictos,{E1:true,E2:true,E3:true,E4:true,R1:true,R2:false,R3:false});assert.ok(t.bajaImprescindible['.6']===undefined&&t.bajaImprescindible['0.6']>.5)
console.log('OK · centro energético: igual a los dos motores, prioridad, causalidad, casos límite y veredictos')
