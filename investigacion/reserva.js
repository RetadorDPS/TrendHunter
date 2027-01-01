'use strict'
// Apagón con reserva para lo imprescindible. Motor de energia/modelo.js, una hora por paso. Simulación con supuestos.
// Criterios y resultados en PROTOCOLO_G09.md, parte 5.
const ReservaGenesis=(()=>{
const nodo=typeof module==='object',{simularBalance}=nodo?require('../energia/modelo'):EnergiaBalance,VERSION='reserva-1.0'
const BASE=Object.freeze({capacidad:24.1,potencia:3,inicial:90,eficiencia:95,equipo_kW:0,sol:1,umbral:0,imprescindible:.4})
// clave: [nombre, unidad, mínimo, máximo, paso]. Lo que se puede cambiar desde la sala.
const CAMPOS=Object.freeze({inicial:['Batería al empezar el corte','%',0,100,5],umbral:['Reserva para lo imprescindible','%',0,100,5],imprescindible:['Parte del consumo que es imprescindible','fracción',0,1,.05],capacidad:['Tamaño de la batería','kWh',0,100,.1],eficiencia:['Eficiencia por sentido','%',50,100,1],equipo_kW:['Consumo del propio equipo','kW',0,.5,.01],sol:['Sol respecto al año típico','fracción',0,2,.05]})
function validar(o){const c={...BASE,...o};for(const k in c)if(!Object.hasOwn(BASE,k))throw Error('Parámetro desconocido: '+k);for(const [k,[n,u,a,b]] of Object.entries(CAMPOS))if(typeof c[k]!=='number'||!(c[k]>=a&&c[k]<=b))throw Error(n+': debe estar entre '+a+' y '+b+(u==='fracción'?'':' '+u));return c}
// horas: [sol, consumo] en kWh. Lo imprescindible va primero; con la batería bajo el umbral, no atiende el resto. Decide con la carga de ese instante.
function corte(c,horas,guardar=false){
  const r={falta:0,imprescindible:0,resto:0,vertido:0,residuo:0,primera:null,primeraImprescindible:null,serie:[]};let B=c.capacidad*c.inicial/100
  horas.forEach(([g0,casa],h)=>{
    const g=g0*c.sol,imp=casa*c.imprescindible,resto=casa-imp,eq=c.equipo_kW,recorta=c.umbral>0&&B<c.capacidad*c.umbral/100,B0=B
    // Recortado, el resto solo usa el sol que sobre tras el equipo y lo imprescindible.
    const pedidoResto=recorta?Math.min(resto,Math.max(0,g-eq-imp)):resto,d=eq+imp+pedidoResto
    const e=simularBalance({capacidad:c.capacidad,potencia:c.potencia,inicial:c.capacidad?Math.min(100,100*B/c.capacidad):0,eficiencia:c.eficiencia,fuente:'reserva',horas:[[g,d]]},1,false)
    const f1=Math.min(pedidoResto,e.deficit),f2=Math.min(imp,e.deficit-f1),fResto=resto-pedidoResto+f1;r.residuo=Math.max(r.residuo,Math.abs(e.residuo));B=e.final
    r.resto+=fResto;r.imprescindible+=f2;r.falta+=fResto+f2;r.vertido+=e.vertido;if(f2>1e-8)r.primeraImprescindible??=h;if(fResto+f2>1e-8)r.primera??=h
    if(guardar)r.serie.push({hora:h,bateria0_kWh:B0,bateria_kWh:B,sol_kWh:g,imprescindible_kWh:imp,resto_kWh:resto,faltaImprescindible_kWh:f2,faltaResto_kWh:fResto,vertido_kWh:e.vertido,recorta})
  });r.final=B;return r
}
return Object.freeze({VERSION,BASE,CAMPOS,validar,corte})
})()
if(typeof module==='object')module.exports=ReservaGenesis
