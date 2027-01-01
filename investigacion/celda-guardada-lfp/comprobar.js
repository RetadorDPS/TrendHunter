'use strict'
// Control: integra la corriente de los ensayos originales de las dos celdas llenas a 35 °C y la compara con la tabla de los autores.
// No cambia ningún veredicto. Uso: node comprobar.js
const fs=require('node:fs'),path=require('node:path'),F=require('../datos/fuentes'),R=require('./resumen.json')
function descargas(t){ // → amperios hora de cada descarga a corriente constante, por tramo seguido
  const l=t.split(/\r?\n/),bas=l[0].startsWith('~'),c=l.findIndex(x=>bas?x.startsWith('~Time[h]'):x.startsWith('mode')),h=l[c].split('\t'),k=n=>{const i=h.findIndex(x=>x.replace(/^~/,'')===n);if(i<0)throw Error('Falta '+n);return i},T=k(bas?'Time[h]':'time/s'),I=k(bas?'I[A]':'I/mA'),V=k(bas?'U[V]':'Ewe/V'),f=bas?1:1/3600,g=bas?1:1e-3,o=[];let a=null
  for(const x of l.slice(c+1)){const v=x.split('\t');if(v.length<5)continue;const t=+v[T]*f,i=+v[I]*g,u=+v[V];if(i<-5){if(!a)a={Ah:0,t,i,horas:0,nominal:i,V0:u};a.Ah-=(i+a.i)/2*(t-a.t);a.horas+=t-a.t;a.t=t;a.i=i;a.fin=u;if(Math.abs(i/a.nominal-1)<.03)a.CC=a.Ah;else a.nominal=Math.abs(i)>Math.abs(a.nominal)?i:a.nominal}else if(a){if(a.Ah>50)o.push(a);a=null}}if(a?.Ah>50)o.push(a);return o
}
const ultima=d=>d.filter(x=>-x.nominal>=45&&-x.nominal<=60&&x.fin<2.9&&x.V0>3.2).at(-1)
if(require.main===module)(async()=>{
  const {juzgar}=require('./juzgar'),f=F.leerFichas().find(x=>x.id==='lfp-guardada'),q=F.deRed(new F.Red({hosts:['zenodo.org']}),f.archivos.find(a=>a.nombre==='Data.zip')),dir=path.join(new F.Gestor().cache,'fuentes',f.id),l=(await F.indiceZip(q)).filter(e=>/Checkup_0\/Capacity\/|Checkup_1500\/Capacity\/.*(Checkup_1500cycles|Capacity_check)\.txt/.test(e.nombre)),h=Object.keys(R.capacidades_Ah),A={},Z={},o=[];fs.mkdirSync(dir,{recursive:true})
  for(const e of l){const n=e.nombre.split('/').pop(),r=path.join(dir,n),c=/103-(\d+)/.exec(n)[1],ini=/Checkup_0/.test(e.nombre);if(!fs.existsSync(r))fs.writeFileSync(r,await F.entradaZip(q,e));const d=ultima(descargas(fs.readFileSync(r,'latin1')));if(!d)throw Error('Sin descarga completa: '+n);(ini?A:Z)[c]={CC:d.CC,CCCV:d.Ah};const t=R.capacidades_Ah[ini?h[0]:h.at(-1)][c];o.push({celda:+c,revision:ini?'0':'última',corriente_A:+(-d.nominal).toFixed(1),medida_Ah:+d.CC.toFixed(3),tabla_Ah:t.CC,archivo:n})}
  if(Object.keys(A).length!==12||Object.keys(Z).length!==12)throw Error('Faltan celdas: '+Object.keys(A).length+' y '+Object.keys(Z).length);const j=juzgar(A,Z),cambian=['L1','L2','L3','L4','L5'].filter(k=>j[k]!==R[k]),d={que:'Mismos criterios con las medidas originales a unos 50 A',...j,cambianConLaTabla:cambian,celdas:o};fs.writeFileSync(path.join(__dirname,'control.json'),JSON.stringify(d,(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(6):v,1)+'\n');console.table(o.map(({archivo,...x})=>x));const {celdas,...v}=d;console.log(JSON.stringify(v,(k,v)=>typeof v==='number'?+v.toPrecision(4):v))
})().catch(e=>{console.error(e);process.exit(1)})
module.exports={descargas,ultima}
