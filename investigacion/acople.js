'use strict'
// Electricidad limitada y depósito de agua, paso a paso. Aislado: no lo usa el equipo autónomo ni el mundo.
// Protocolo y criterios en PROTOCOLO_G09.md. Energía en J por dentro; kWh solo al llamar a energia/modelo.js.
const Acople=(()=>{
const nodo=typeof module==='object',M=nodo?require('../termica/modelo'):Termica,{simularBalance}=nodo?require('../energia/modelo'):EnergiaBalance
const VERSION='acople-1.0',J=3600000,CONTROLES=['termostato','excedente','apagado']
const CONTROL=Object.freeze({tipo:'termostato',enciende_K:M.KELVIN+51,apaga_K:M.KELVIN+55,tope_K:M.KELVIN+65,minimo_K:M.KELVIN+50})
// Casa de referencia de PROTOCOLO_G09.md. Supuestos, no medidas.
const CASA=Object.freeze({bateria:Object.freeze({capacidad:24.1,potencia:3,inicial:90,eficiencia:95}),deposito:Object.freeze({...M.BASE,puentes_W_K:1.1}),calentador_W:1500,dt_s:300})
// Tres días de enero del año típico PVGIS (45° N, 8° E), desde el día 5: cambios = {aislante, bateria, horario}.
const ENERO_W_M2=Object.freeze([0,0,0,0,0,0,0,0,38,85,39,89,32,47,38,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,45,65,60,144,63,32,31,8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,11,21,93,42,44,57,55,22,0,0,0,0,0,0,0,0])
function ejemplo({aislante=false,bateria=false,horario=false}={}){
  const horas=ENERO_W_M2.map((g,i)=>[g*25*.16/1000,i%24>=8&&i%24<20?1.1:.65])
  return {procedencia:'simulación con supuestos, sin validar',...simular({...CASA,horas,guardar:true,deposito:{...CASA.deposito,e_m:aislante?.1:.05},bateria:{...CASA.bateria,capacidad:CASA.bateria.capacidad*(bateria?1.2:1)},control:{tipo:horario?'excedente':'termostato'}})}
}
// horas: [generación, consumo de fondo] en kWh por hora, repartidos por igual dentro de la hora.
function simular({horas,bateria,deposito,calentador_W,control={},dt_s=300,guardar=false}){
  const k={...CONTROL,...control};if(!CONTROLES.includes(k.tipo))throw Error('Control desconocido')
  if(!(k.enciende_K<k.apaga_K&&k.apaga_K<=k.tope_K))throw Error('Banda incoherente')
  if(!Number.isInteger(3600/dt_s)||dt_s<1)throw Error('El paso debe dividir una hora')
  if(!(Number.isFinite(calentador_W)&&calentador_W>=0&&calentador_W<=1e6))throw Error('Calentador fuera de intervalo')
  if(!Array.isArray(horas)||!horas.length||horas.length>8760)throw Error('Se necesitan de 1 a 8760 horas')
  const p=M.validar(deposito),d=M.derivar(p),UA=d.UA_W_K,C=d.C_J_K,n=3600/dt_s,x=UA*dt_s/C,phi=x?-Math.expm1(-x)/x:1
  let T=p.T0_K,B=bateria.capacidad*bateria.inicial/100,on=false
  const B0=B,r={version:VERSION,bajo_s:0,casa_J:0,casaFalta_J:0,calorPedido_J:0,calor_J:0,perdida_J:0,generacion_J:0,vertido_J:0,perdidaBateria_J:0,T_min_K:T,serie:[]}
  for(let h=0;h<horas.length;h++)for(let s=0;s<n;s++){
    const g=horas[h][0]/n,f=horas[h][1]/n,T0=T,B1=B
    // Decisión con lo que se sabe ahora: temperatura y generación de este instante.
    if(T<k.enciende_K)on=true;else if(T>=k.apaga_K)on=false
    const sobra=Math.max(0,g-f)*J,hasta=tope=>Math.max(0,C*(tope-T)/phi+UA*(T-p.Tamb_K)*dt_s) // energía que deja el agua en el tope al acabar el paso
    let pide=0;if(k.tipo!=='apagado'){if(on)pide=Math.min(calentador_W*dt_s,hasta(k.apaga_K));if(k.tipo==='excedente'&&sobra>0)pide=Math.max(pide,Math.min(calentador_W*dt_s,hasta(k.tope_K),sobra))}
    const e=simularBalance({capacidad:bateria.capacidad,potencia:bateria.potencia/n,inicial:bateria.capacidad?Math.min(100,100*B/bateria.capacidad):0,eficiencia:bateria.eficiencia,fuente:'paso de acople',horas:[[g,f+pide/J]]},1,false)
    // La casa va primero: lo que falta se descuenta antes del calentador.
    const falta=e.deficit*J,calor=Math.max(0,pide-falta),casaFalta=Math.max(0,falta-pide)
    B=e.final;T=M.exacta(T0,p.Tamb_K,UA,C,calor/dt_s,dt_s);const q=M.perdidaExacta(T0,p.Tamb_K,UA,C,calor/dt_s,dt_s)
    if(!(T>=M.DOMINIO.min_K&&T<=M.DOMINIO.max_K))throw Error('Temperatura fuera de dominio')
    const u=k.minimo_K;if(T0<u&&T<u)r.bajo_s+=dt_s;else if(T0<u||T<u)r.bajo_s+=dt_s*(u-Math.min(T0,T))/Math.abs(T-T0)
    r.casa_J+=f*J;r.casaFalta_J+=casaFalta;r.calorPedido_J+=pide;r.calor_J+=calor;r.perdida_J+=q;r.generacion_J+=g*J;r.vertido_J+=e.vertido*J;r.perdidaBateria_J+=e.perdidas*J;r.T_min_K=Math.min(r.T_min_K,T)
    if(guardar)r.serie.push({t_s:(h*n+s)*dt_s,dt_s,T0_K:T0,T_K:T,bateria0_J:B1*J,bateria_J:B*J,generacion_J:g*J,casa_J:f*J,casaFalta_J:casaFalta,pedida_J:pide,recibida_J:calor,perdida_J:q,vertido_J:e.vertido*J})
  }
  r.T_final_K=T;r.bateria_J=B*J
  const e=B0*J+r.generacion_J-B*J-(r.casa_J-r.casaFalta_J)-r.calor_J-r.vertido_J-r.perdidaBateria_J,t=r.calor_J-r.perdida_J-C*(T-p.T0_K)
  r.residuo={electrico:Math.abs(e)/Math.max(1,B0*J+r.generacion_J+r.casa_J),termico:Math.abs(t)/Math.max(1,C,r.calor_J,Math.abs(r.perdida_J))}
  if(r.residuo.electrico>1e-9||r.residuo.termico>1e-9)throw Error('Balance incoherente')
  return r
}
return {VERSION,CONTROL,CASA,ejemplo,simular}
})()
if(typeof module==='object')module.exports=Acople
