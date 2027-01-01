'use strict'
// Casos de tres días sin red para la sala de la instalación. Se carga después de electricidad-calor.js y usa su motor sin tocarlo.
// Casa, batería y depósito son los de AcopleGenesis.CASA. Solo cambian el sol o los paneles.
const CasosGenesis=(()=>{
const A=typeof module==='object'?require('../acople'):AcopleGenesis
// W/m² por hora, año típico PVGIS (45° N, 8° E). Tres días desde el día 5 de cada mes.
const SOL=Object.freeze({enero:[0,0,0,0,0,0,0,0,38,85,39,89,32,47,38,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,45,65,60,144,63,32,31,8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,11,21,93,42,44,57,55,22,0,0,0,0,0,0,0,0],
  febrero:[0,0,0,0,0,0,0,25,133,208,245,284,411,431,323,186,21,0,0,0,0,0,0,0,0,0,0,0,0,0,0,16,91,242,344,452,249,178,215,125,24,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,47,63,188,64,74,107,60,48,19,0,0,0,0,0,0,0],
  julio:[0,0,0,0,2,138,312,500,655,796,890,924,927,868,775,619,449,278,102,0,0,0,0,0,0,0,0,0,9,147,301,475,613,771,811,881,821,846,651,558,432,259,81,0,0,0,0,0,0,0,0,0,7,113,172,224,326,380,545,368,869,850,638,576,356,262,62,0,0,0,0,0]})
const CASOS=Object.freeze([{id:'enero',nombre:'Enero, poco sol',mes:'enero',m2:25},{id:'febrero',nombre:'Febrero, sobra sol a ratos',mes:'febrero',m2:25},{id:'julio',nombre:'Julio, sobra sol',mes:'julio',m2:25},{id:'enero-50',nombre:'Enero, el doble de paneles',mes:'enero',m2:50}].map(Object.freeze))
function horas(id){const c=CASOS.find(x=>x.id===id);if(!c)throw Error('Caso desconocido: '+id);return SOL[c.mes].map((g,i)=>[g*c.m2*.16/1000,i%24>=8&&i%24<20?1.1:.65])}
function correr(id,{aislante=false,bateria=false,horario=false}={}){
  const {CASA}=A,h=horas(id)
  return {procedencia:'simulación con supuestos, sin validar',caso:id,...A.simular({...CASA,horas:h,guardar:true,deposito:{...CASA.deposito,e_m:aislante?.1:.05},bateria:{...CASA.bateria,capacidad:CASA.bateria.capacidad*(bateria?1.2:1)},control:{tipo:horario?'excedente':'termostato'}})}
}
return Object.freeze({VERSION:'casos-1.0',CASOS,horas,correr})
})()
if(typeof module==='object')module.exports=CasosGenesis
