'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano. Motor de energia/ sin modificar.
const ApagonGenesis=(()=>{const module=undefined
const EnergiaBalance=(()=>{
// kWh en intervalos consecutivos de una hora. Potencias medias en el bus.
const VERSION='balance-1.0'
const MAX=1000000,EPS=1e-8
function exigir(ok,msg){if(!ok)throw new Error(msg)}
function numero(v,min,max,nombre){
  exigir(Number.isFinite(v)&&v>=min&&v<=max,nombre+' fuera de intervalo ['+min+', '+max+']')
}
function validar(p){
  numero(p.capacidad,0,MAX,'Capacidad')
  numero(p.potencia,0,MAX,'Potencia')
  numero(p.inicial,0,100,'Carga inicial')
  numero(p.eficiencia,1,100,'Eficiencia por sentido')
  exigir(typeof p.fuente==='string'&&p.fuente.trim().length>0&&p.fuente.length<=250,'Indica la procedencia de la serie')
  exigir(Array.isArray(p.horas)&&p.horas.length>=1&&p.horas.length<=8760,'Se necesitan de 1 a 8760 horas')
  p.horas.forEach(([g,d],i)=>{
    numero(g,0,MAX,'Generación h '+i)
    numero(d,0,MAX,'Demanda h '+i)
  })
}
function leerCSV(s){
  const [header,...lineas]=s.trim().split(/\r?\n/)
  exigir(header.trim()==='hora,generacion_kWh,demanda_kWh','Cabecera incorrecta')
  exigir(lineas.length>0&&lineas.length<=8760,'Se necesitan de 1 a 8760 horas')
  return lineas.map((l,i)=>{
    const a=l.split(',').map(x=>x.trim())
    exigir(a.length===3&&a[0]===String(i)&&a.slice(1).every(x=>/^\d+(\.\d+)?$/.test(x)),'Fila inválida o no consecutiva en línea '+(i+2))
    const par=a.slice(1).map(Number)
    par.forEach(v=>numero(v,0,MAX,'Energía h '+i))
    return par
  })
}
function ejemplo(){
  const sol=[0,0,0,0,0,0,.2,.6,1.4,2.1,2.6,3,3.2,3,2.5,2,1.2,.5,.1,0,0,0,0,0]
  return {capacidad:12,potencia:3,inicial:90,eficiencia:95,
    fuente:'Sintética · 72 h, segundo día con generación reducida',
    horas:Array.from({length:72},(_,i)=>[sol[i%24]*(i>=24&&i<48?.35:1),i%24>=8&&i%24<20?1.1:.65])}
}
function simularBalance(p,factor=1,guardar=true){
  validar(p);numero(factor,0,2,'Factor')
  const eta=p.eficiencia/100,C=p.capacidad,P=p.potencia
  let bateria=C*(p.inicial/100)
  const r={factor,inicio:bateria,produccion:0,demanda:0,deficit:0,vertido:0,perdidas:0,primera:null,horasFallo:0,serie:[]}
  for(let i=0;i<p.horas.length;i++){
    const [base,d]=p.horas[i],g=base*factor
    const entrada=Math.min(Math.max(0,g-d),P,Math.max(0,C-bateria)/eta)
    const salida=Math.min(Math.max(0,d-g),P,bateria*eta)
    const perdida=entrada*(1-eta)+salida*(1/eta-1)
    const falta=Math.max(0,d-g-salida),sobrante=Math.max(0,g-d-entrada)
    bateria=Math.max(0,Math.min(C,bateria+entrada*eta-salida/eta))
    if(falta>EPS){r.primera??=i;r.horasFallo++}
    r.produccion+=g;r.demanda+=d;r.deficit+=falta;r.vertido+=sobrante;r.perdidas+=perdida
    if(guardar)r.serie.push({hora:i,g,d,bateria,entrada,salida,falta,sobrante,perdida})
  }
  r.final=bateria
  r.residuo=r.inicio+r.produccion-r.final-(r.demanda-r.deficit)-r.vertido-r.perdidas
  exigir(Math.abs(r.residuo)<=1e-8*Math.max(1,r.inicio+r.produccion+r.demanda),'Balance incoherente')
  return r
}
// Con condiciones fijas, aumentar C nunca disminuye el saldo absoluto disponible.
// Búsqueda discreta en décimas de kWh, limitada al intervalo admitido.
function dimensionar(p,factor){
  const intentos=[]
  function prueba(n){
    const capacidad=n/10
    const r=simularBalance({...p,capacidad},factor,false)
    intentos.push({capacidad,deficit:r.deficit,primera:r.primera})
    return r.primera===null
  }
  if(prueba(0))return {minimo:0,intentos}
  if(p.horas.some(([g,d])=>d-g*factor>p.potencia+EPS))
    return {minimo:null,causa:'La potencia de descarga es insuficiente.',intentos}
  let a=0,b=MAX*10
  if(!prueba(b))return {minimo:null,causa:'Sin solución hasta un millón de kWh con esta carga inicial y esta serie.',intentos}
  while(b-a>1){
    const m=Math.floor((a+b)/2)
    if(prueba(m))b=m
    else a=m
  }
  return {minimo:b/10,intentos}
}
function investigar(p){
  validar(p)
  const hipotesis='Ninguna hora tendrá déficit superior a 0,00000001 kWh en la serie base.'
  const casos=[1,.8,1.2].map(factor=>{
    const balance=simularBalance(p,factor)
    return {balance,...dimensionar(p,factor)}
  })
  return {version:VERSION,hipotesis,parametros:p,casos,
    conclusion:casos[0].balance.primera===null?'Compatible con la serie base':'Hipótesis refutada en la serie base'}
}
if(typeof module==='object')module.exports={leerCSV,ejemplo,simularBalance,investigar,dimensionar}
return {simularBalance}})()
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
const HORAS={"enero":[[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0.152,1.1],[0.34,1.1],[0.156,1.1],[0.356,1.1],[0.128,1.1],[0.188,1.1],[0.152,1.1],[0.088,1.1],[0,1.1],[0,1.1],[0,1.1],[0,1.1],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0.18,1.1],[0.26,1.1],[0.24,1.1],[0.576,1.1],[0.252,1.1],[0.128,1.1],[0.124,1.1],[0.032,1.1],[0,1.1],[0,1.1],[0,1.1],[0,1.1],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0.044,1.1],[0.084,1.1],[0.372,1.1],[0.168,1.1],[0.176,1.1],[0.228,1.1],[0.22,1.1],[0.088,1.1],[0,1.1],[0,1.1],[0,1.1],[0,1.1],[0,0.65],[0,0.65],[0,0.65],[0,0.65]],"febrero":[[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0.1,0.65],[0.532,1.1],[0.832,1.1],[0.98,1.1],[1.136,1.1],[1.644,1.1],[1.724,1.1],[1.292,1.1],[0.744,1.1],[0.084,1.1],[0,1.1],[0,1.1],[0,1.1],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0.064,0.65],[0.364,1.1],[0.968,1.1],[1.376,1.1],[1.808,1.1],[0.996,1.1],[0.712,1.1],[0.86,1.1],[0.5,1.1],[0.096,1.1],[0,1.1],[0,1.1],[0,1.1],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0.016,0.65],[0.188,1.1],[0.252,1.1],[0.752,1.1],[0.256,1.1],[0.296,1.1],[0.428,1.1],[0.24,1.1],[0.192,1.1],[0.076,1.1],[0,1.1],[0,1.1],[0,1.1],[0,0.65],[0,0.65],[0,0.65],[0,0.65]],"julio":[[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0.008,0.65],[0.552,0.65],[1.248,0.65],[2,0.65],[2.62,1.1],[3.184,1.1],[3.56,1.1],[3.696,1.1],[3.708,1.1],[3.472,1.1],[3.1,1.1],[2.476,1.1],[1.796,1.1],[1.112,1.1],[0.408,1.1],[0,1.1],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0.036,0.65],[0.588,0.65],[1.204,0.65],[1.9,0.65],[2.452,1.1],[3.084,1.1],[3.244,1.1],[3.524,1.1],[3.284,1.1],[3.384,1.1],[2.604,1.1],[2.232,1.1],[1.728,1.1],[1.036,1.1],[0.324,1.1],[0,1.1],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0,0.65],[0.028,0.65],[0.452,0.65],[0.688,0.65],[0.896,0.65],[1.304,1.1],[1.52,1.1],[2.18,1.1],[1.472,1.1],[3.476,1.1],[3.4,1.1],[2.552,1.1],[2.304,1.1],[1.424,1.1],[1.048,1.1],[0.248,1.1],[0,1.1],[0,0.65],[0,0.65],[0,0.65],[0,0.65]]},CASOS=[{"id":"enero","nombre":"Enero, poco sol"},{"id":"febrero","nombre":"Febrero, sobra sol a ratos"},{"id":"julio","nombre":"Julio, sobra sol"}]
function correr(caso,cambios={}){if(!Object.hasOwn(HORAS,caso))throw Error('Caso desconocido: '+caso);const c=ReservaGenesis.validar(cambios);return {procedencia:'simulación con supuestos, sin validar',caso,parametros:c,...ReservaGenesis.corte(c,HORAS[caso],true)}}
return Object.freeze({VERSION:ReservaGenesis.VERSION,BASE:ReservaGenesis.BASE,CAMPOS:ReservaGenesis.CAMPOS,CASOS,correr})})()
