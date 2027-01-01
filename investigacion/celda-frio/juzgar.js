'use strict'
// Aplica T1 a T4 de PROTOCOLO_G09.md, parte 6. Uso: node juzgar.js carpeta → resumen.json. Necesita las cinco temperaturas.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),{leer,descargas}=require('./leer'),TEMPS=[15,20,25,30,35]
const MD5={15:'6004167c025ed5b20edb6db2ceee1c52',20:'34ffeca232153647a61d8fabf029dcb7',25:'570ba1e0796e30cff73a09333e193414',30:'9c356b11d4e84a15ae4e4d532b46024e',35:'244cba0f82dbe9b82c0d81e541a3feee'}
const media=(l,k)=>l.reduce((a,x)=>a+x[k],0)/l.length
function juzgar(t){
  for(const T of TEMPS)if(!t[T]?.length)throw Error('Sin descarga completa a '+T+' °C')
  const E=T=>media(t[T],'Wh'),Q=T=>media(t[T],'Ah'),rel=(f,T)=>f(T)/f(25)-1
  return {energia:Object.fromEntries(TEMPS.map(T=>[T,{Wh:E(T),Ah:Q(T),energia:rel(E,T),carga:rel(Q,T),descargas:t[T].length}])),
    veredictos:{T1:Math.abs(rel(E,15))<=.05,T2:TEMPS.slice(1).every((T,i)=>E(T)>=E(TEMPS[i])*.995),T3:-rel(E,15)>-rel(Q,15),T4:-rel(E,15)<.2}}
}
if(require.main===module){
  const d=process.argv[2],t={},origen={};for(const T of TEMPS){const f=path.join(d,T+'C_capacity.csv'),b=fs.readFileSync(f),h=a=>createHash(a).update(b).digest('hex');if(h('md5')!==MD5[T])throw Error('Huella distinta: '+T+' °C');const r=leer(f);t[T]=descargas(r.filas).completas;origen[T]={bytes:b.length,md5:MD5[T],sha256:h('sha256'),filas:r.filas.length,ilegibles:r.malas}}
  const red=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(7):v,r={fuente:'Zenodo 19632939, LIC cell characterisation, CC BY 4.0',doi:'10.5281/zenodo.19632939',origen,completas:t,...juzgar(t)};fs.writeFileSync(path.join(__dirname,'resumen.json'),JSON.stringify(r,red,1)+'\n');console.log(JSON.stringify({completas:t,energia:r.energia,veredictos:r.veredictos},red,1))
}
module.exports={juzgar}
