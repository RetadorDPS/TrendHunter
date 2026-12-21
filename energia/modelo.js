'use strict'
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
