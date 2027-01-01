'use strict'
const assert=require('node:assert/strict'),A=require('./acople'),C=require('./acople.campana'),M=require('../termica/modelo'),b=C.CONFIG.Horario,K0=M.KELVIN
const r=C.todo();assert.ok(r.controles.ok,JSON.stringify(r.controles));assert.deepEqual(r.veredictos,{G1:false,G2:true,G3:false,G4:true},'los fallos registrados siguen siéndolo')
// Cada paso conserva la energía y encadena con el siguiente, en 60 cortes al azar con semilla.
let z=7;const al=()=>(z=(z*16807)%2147483647)/2147483647
for(let i=0;i<60;i++){
  const c={...b,guardar:true,dt_s:[60,300,900][i%3],calentador_W:al()*4000,bateria:{capacidad:al()*30,potencia:al()*4,inicial:al()*100,eficiencia:60+al()*40},control:{tipo:['termostato','excedente','apagado'][i%3]},deposito:{...b.deposito,T0_K:K0+10+al()*60,Tamb_K:K0+al()*30,volumen_m3:.05+al()*.4},horas:Array.from({length:24},()=>[al()*5,al()*2])},x=A.simular(c)
  x.serie.forEach((s,j)=>{assert.ok(s.recibida_J<=s.pedida_J+1e-6&&s.recibida_J>=0&&s.bateria_J>=-1e-6&&s.bateria_J<=c.bateria.capacidad*3.6e6+1e-3);assert.ok(s.casaFalta_J<1e-6||s.recibida_J<1e-6,'la casa va antes que el calentador');assert.ok(s.T_K<=Math.max(s.T0_K,K0+65)+1e-9);if(j){assert.equal(s.T0_K,x.serie[j-1].T_K);assert.equal(s.bateria0_J,x.serie[j-1].bateria_J)}})
  if(c.control.tipo==='apagado')assert.equal(x.calor_J,0)
}
for(const o of [{dt_s:7},{dt_s:0},{horas:[]},{calentador_W:-1},{calentador_W:NaN},{control:{tipo:'x'}},{control:{enciende_K:K0+60}},{horas:[[-1,0]]},{bateria:{...b.bateria,eficiencia:0}}])assert.throws(()=>A.simular({...b,horas:[[1,1]],...o}))
// El ejemplo que se entrega al mundo es la misma ventana de la campaña, y el paquete da lo mismo que Node.
{const vm=require('node:vm'),e=A.ejemplo({horario:true}),d=A.simular({...b,horas:C.SERIE.slice(96,168),guardar:true});assert.deepEqual(e.serie,d.serie);const c=vm.createContext({console,TextEncoder});vm.runInContext(require('./mundo/compilar').acople+';globalThis.G=AcopleGenesis',c);assert.equal(JSON.stringify(c.G.ejemplo({horario:true})),JSON.stringify(e));assert.equal(vm.runInContext('typeof simularBalance+typeof Acople+typeof Termica',c),'undefinedundefinedundefined')}
// Ningún cambio gana siempre: la conclusión publicada depende de los supuestos.
const s=Object.values(C.sensibilidad()),gana=x=>['Aislante','Batería','Horario'].sort((p,q)=>x[q]-x[p])[0],n={};for(const x of s)n[gana(x)]=(n[gana(x)]||0)+1;assert.deepEqual(n,{Aislante:4,Batería:4,Horario:4});assert.ok(s.every(x=>x.horarioCasa>.02))
const f=C.fugas();assert.deepEqual(f.veredictos,{F1:false,F2:true,F3:true,F4:false});assert.equal(f.gana,11);assert.ok(Math.abs(f.casos.referencia['100 mm']-r.reduccion.Aislante)<1e-12)
// Casos de la sala: enero es el ejemplo ya entregado, los demás salen de la misma serie, y en la página dan lo mismo que aquí.
{const vm=require('node:vm'),fs=require('node:fs'),K=require('./mundo/casos'),c=vm.createContext({console,TextEncoder});vm.runInContext(require('./mundo/compilar').acople+fs.readFileSync(__dirname+'/mundo/casos.js')+';globalThis.K=CasosGenesis',c);assert.deepEqual(K.correr('enero',{aislante:true}).serie,A.ejemplo({aislante:true}).serie)
for(const [id,i] of [['febrero',840],['julio',4440]])assert.deepEqual(K.correr(id).serie,A.simular({...C.CONFIG.Base,horas:C.SERIE.slice(i,i+72),guardar:true}).serie);assert.equal(JSON.stringify(c.K.correr('febrero',{horario:true})),JSON.stringify(K.correr('febrero',{horario:true})));assert.throws(()=>K.correr('marte'),/desconocido/)
const e=C.excedente();assert.deepEqual(e.veredictos,{S1:true,S2:true,S3:true,S4:false,S5:false});assert.deepEqual(e.total,{cortes:1137,ayuda:359,quita:369,ambas:257})}
console.log('OK · electricidad y calor: controles contra los dos motores, causalidad, prioridad, 60 cortes al azar, entradas imposibles, veredictos y sensibilidad')
