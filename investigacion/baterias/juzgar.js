'use strict'
// Aplica P1, P2 y P3 de PROTOCOLO_G09.md a los resúmenes de leer.js. Función pura: no ajusta nada.
const fs=require('node:fs'),path=require('node:path')
const UTIL={1:2,2:2,3:2,4:2,5:2,6:2,7:8.464,8:8.464,9:8.464,10:8.464,11:7.5,12:10,13:8.8,14:8,15:10,16:8,17:8,18:8,19:7,20:7,21:10.5} // kWh de catálogo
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
if(require.main===module){const d=process.argv[2]||path.join(__dirname,'resumen'),r=juzgar(fs.readdirSync(d).filter(x=>/^\d+\.json$/.test(x)).map(x=>JSON.parse(fs.readFileSync(path.join(d,x)))));console.table(r.sistemas.map(x=>({id:x.id,meses:x.mesesValidos+'/'+x.meses,carga_kWh:Math.round(x.carga_kWh),rend:x.rendimiento?.toFixed(3),cota:x.cota?.toFixed(3),Ah:x.amperios?.toFixed(3),pruebas:x.pruebasValidas+'/'+x.pruebas,anios:x.anios?.toFixed(1),cambio:x.cambio?.toFixed(3),kWh:x.capacidades.map(c=>c.kWh.toFixed(2)).join(' '),err:x.autonomia.map(a=>a.error.toFixed(2)).join(' ')})));console.log(JSON.stringify({faltan:r.faltan,P1:r.P1,P2:r.P2,P3:r.P3},null,1))}
module.exports={uno,juzgar,mediana}
