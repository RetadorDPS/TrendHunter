'use strict'
// Aplica P1, P2 y P3 de PROTOCOLO_G09.md a los resúmenes de leer.js. Función pura: no ajusta nada.
const fs=require('node:fs'),path=require('node:path')
const UTIL=Object.fromEntries(require('./metadatos.json').sistemas.map(x=>[x.id,x.util_kWh])) // kWh de catálogo
const ANIO=365.25*86400,mediana=l=>{if(!l.length)return null;const a=[...l].sort((x,y)=>x-y),n=a.length>>1;return a.length%2?a[n]:(a[n-1]+a[n])/2}
const segundos=m=>{const [y,n]=m.split('_').map(Number);return new Date(Date.UTC(y,n,0)).getUTCDate()*86400}
function uno(r){
  const v=r.meses.filter(m=>m.medidas/segundos(m.mes)>=.95),s=k=>v.reduce((a,m)=>a+m[k],0),c=s('carga_J'),q=s('carga_C'),o={id:r.id,util_kWh:UTIL[r.id],mesesValidos:v.length,meses:r.meses.length,carga_kWh:c/3.6e6,rendimiento:c?s('descarga_J')/c:null,cota:c?UTIL[r.id]*3.6e6/c:null,amperios:q?s('descarga_C')/q:null}
  o.dudoso=o.amperios!==null&&(o.amperios<.97||o.amperios>1.01)
  const t=r.pruebas.filter(p=>p.energia_kWh>0&&p.roto===false);o.pruebas=r.pruebas.length;o.pruebasValidas=t.length
  const a=t[0],b=t.at(-1);if(t.length>1&&b.desde-a.desde>=2*ANIO)Object.assign(o,{anios:(b.desde-a.desde)/ANIO,cambio:b.energia_kWh/a.energia_kWh-1})
  o.autonomia=t.slice(1).filter(p=>!p.corta&&p.potencia1h_W>0).map(p=>({desde:p.desde,anios:(p.desde-a.desde)/ANIO,previsto_h:.98*a.energia_kWh*1000/p.potencia1h_W,real_h:p.real_s/3600})).map(x=>({...x,error:x.previsto_h/x.real_h-1}))
  o.capacidades=t.map(p=>({desde:p.desde,kWh:p.energia_kWh,Ah:p.carga_Ah}));return o
}
function juzgar(rs){
  const s=rs.map(uno).sort((a,b)=>a.id-b.id),con=s.filter(x=>x.rendimiento!==null),limpios=con.filter(x=>!x.dudoso),p1=mediana(con.map(x=>x.rendimiento)),p1l=mediana(limpios.map(x=>x.rendimiento)),c=s.filter(x=>x.cambio!==undefined),p2=mediana(c.map(x=>x.cambio)),e=s.filter(x=>x.autonomia.length).map(x=>mediana(x.autonomia.map(y=>Math.abs(y.error)))),p3=mediana(e)
  const si=(x,f)=>x===null?null:f(x);return {sistemas:s,faltan:Object.keys(UTIL).map(Number).filter(i=>!s.some(x=>x.id===i)),P1:{mediana:p1,sinDudosos:p1l,n:con.length,nLimpios:limpios.length,cumple:si(p1,x=>Math.abs(x-.9025)<=.05)},P2:{mediana:p2,n:c.length,cumple:si(p2,x=>Math.abs(x)<=.05)},P3:{mediana:p3,n:e.length,cumple:si(p3,x=>x<=.1)}}
}
// Modelo corregido, con la forma registrada antes de evaluar. Ajusta con los impares; los pares solo se usan para Q1 a Q4.
function corregir(j){
  const dos=p=>j.sistemas.filter(s=>s.id%2===p&&s.cambio!==undefined),abs=(l,f)=>mediana(l.map(x=>Math.abs(f(x)))),rend=p=>mediana(j.sistemas.filter(s=>s.id%2===p&&s.rendimiento!==null).map(s=>s.rendimiento)),a=mediana(dos(1).map(s=>-s.cambio/s.anios)),pares=dos(0),eta=rend(1),par=rend(0)
  if(a===null||!pares.length)return {a,eta,motivo:'Faltan sistemas con dos pruebas'}
  const error=s=>(1-a*s.anios)/(1+s.cambio)-1,cte=s=>1/(1+s.cambio)-1,au=f=>mediana(j.sistemas.filter(s=>s.id%2===0&&s.autonomia.length).map(s=>mediana(s.autonomia.map(x=>Math.abs(f(x)))))),q3=au(x=>(1+x.error)*(1-a*x.anios)-1),q3c=au(x=>x.error)
  return {a,eta,ajuste:dos(1).map(s=>s.id),evaluados:pares.map(s=>s.id),Q1:{error:abs(pares,error),constante:abs(pares,cte),cumple:abs(pares,error)<=.05},Q2:{mejoran:pares.filter(s=>Math.abs(error(s))<Math.abs(cte(s))).length,de:pares.length,cumple:pares.filter(s=>Math.abs(error(s))<Math.abs(cte(s))).length>pares.length/2},Q3:{error:q3,constante:q3c,cumple:q3===null?null:q3<q3c},Q4:{impares:eta,pares:par,cumple:par===null?null:Math.abs(par-eta)<=.03}}
}
// Evaluación ciega: sin los 21 sistemas procesados e íntegros no se enseña ningún resultado. El criterio de parcialidad es el del protocolo.
async function permiso(manifiesto,carpeta,{parcial=false}={}){
  const {huella}=require('../datos/gestor.js'),{VERSION}=require('./leer.js'),no=[]
  for(const a of manifiesto.archivos){const f=a.resumen&&path.join(carpeta,a.resumen.archivo);if(!f||!fs.existsSync(f)||a.lector!==VERSION||(await huella(f,'sha256'))[0]!==a.resumen.sha256)no.push(a.id)}
  if(no.length&&!parcial)throw Error('Faltan sistemas por procesar o comprobar: '+no.sort((a,b)=>a-b).join(', ')+'. No se muestra nada hasta tenerlos todos. --parcial lo permite, y hay que declararlo en el protocolo.')
  return {parcial:no.length>0,excluidos:no,archivos:manifiesto.archivos.filter(a=>!no.includes(a.id)).map(a=>path.join(carpeta,a.resumen.archivo))}
}
async function principal(){
  const d=path.join(__dirname,'resumen'),p=await permiso(JSON.parse(fs.readFileSync(path.join(__dirname,'../datos/manifiestos/zenodo-12091223.json'))),d,{parcial:process.argv.includes('--parcial')}),r=juzgar(p.archivos.map(f=>JSON.parse(fs.readFileSync(f))))
  console.table(r.sistemas.map(x=>({id:x.id,meses:x.mesesValidos+'/'+x.meses,carga_kWh:Math.round(x.carga_kWh),rend:x.rendimiento?.toFixed(3),cota:x.cota?.toFixed(3),Ah:x.amperios?.toFixed(3),pruebas:x.pruebasValidas+'/'+x.pruebas,anios:x.anios?.toFixed(1),cambio:x.cambio?.toFixed(3),kWh:x.capacidades.map(c=>c.kWh.toFixed(2)).join(' '),err:x.autonomia.map(a=>a.error.toFixed(2)).join(' ')})))
  console.log(JSON.stringify({parcial:p.parcial,faltan:r.faltan,P1:r.P1,P2:r.P2,P3:r.P3,...(process.argv.includes('--corregido')?{corregido:corregir(r)}:{})},null,1));const s=process.argv.find(x=>x.startsWith('--guardar='));if(s)fs.writeFileSync(s.slice(10),JSON.stringify({parcial:p.parcial,...r},null,1)+'\n')
}
if(require.main===module)principal().catch(e=>{console.error(e.message);process.exit(1)})
module.exports={uno,juzgar,corregir,mediana,permiso,UTIL}
