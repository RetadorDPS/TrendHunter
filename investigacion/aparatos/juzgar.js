'use strict'
// Cuánto consumo de una casa es frío, y cuánto lo imprescindible. Criterios en PROTOCOLO_G09.md, parte 16. Uso: node juzgar.js
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{Worker,isMainThread,parentPort,workerData}=require('node:worker_threads')
// Canales de neveras y congeladores, según los metadatos de NILMTK 0.4.3.
const FRIO={1:[1,2,3],2:[1],3:[2,3],4:[1,2,3],5:[1],11:[1,2]},FIJO=.6,CAB='Time,Unix,Aggregate,Appliance1,Appliance2,Appliance3,Appliance4,Appliance5,Appliance6,Appliance7,Appliance8,Appliance9,Issues'
const mediana=x=>{const a=[...x].sort((p,q)=>p-q),n=a.length;return n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2}
// Lee por trozos. trozos: iterable, también asíncrono, de Buffer. → energía en kWh y tiempo en días, por mes.
async function leerCasa(trozos,frio){
  const meses={},r={lecturas:0,malas:0,huecos:0,repetidas:0,negativas:0},v=new Float64Array(11);let resto='',cab=false,ant=null,sobra=0,tiempo=0,mes0=-1,caja=null
  const linea=l=>{if(!l)return;if(!cab){if(l.trim()!==CAB)throw Error('Cabecera distinta: '+l.slice(0,80));cab=true;return}r.lecturas++
    let p=l.indexOf(',')+1,ok=p>0;for(let k=0;k<11;k++){let q=l.indexOf(',',p);if(q<0)q=l.length;const t=l.slice(p,q);v[k]=t===''?NaN:+t;if(!Number.isFinite(v[k]))ok=false;p=q+1}if(!ok){r.malas++;return}
    if(ant){const d=v[0]-ant.t;if(d<=0){r.repetidas++;return}if(d>60)r.huecos++;else{const m=Math.floor(ant.t/86400);if(m!==mes0){mes0=m;const f=new Date(ant.t*1e3);caja=meses[f.getUTCFullYear()+'-'+String(f.getUTCMonth()+1).padStart(2,'0')]??={dias:0,total:0,frio:0,aparatos:0}}const h=d/3.6e6;caja.dias+=d/86400;caja.total+=ant.T*h;caja.frio+=ant.F*h;caja.aparatos+=ant.A*h;tiempo+=d;if(ant.A>1.1*ant.T+20)sobra+=d}}
    let F=0,A=0;for(const c of frio)F+=v[1+c];for(let k=2;k<11;k++)A+=v[k];if(v[1]<0)r.negativas++;ant={t:v[0],T:v[1],F,A}}
  for await(const b of trozos){const l=(resto+b.toString('latin1')).split('\n');resto=l.pop();for(const x of l)linea(x.replace('\r',''))}linea(resto)
  return {...r,sobra:tiempo?sobra/tiempo:1,meses}
}
function resumir(c){
  const S=(m=null)=>{const o={dias:0,total:0,frio:0,aparatos:0};for(const [k,x] of Object.entries(c.meses))if(!m||m.includes(+k.slice(5)))for(const q in o)o[q]+=x[q];return o},t=S(),i=S([12,1,2]),v=S([6,7,8]),motivos=[];if(!(t.dias>=180))motivos.push('menos de 180 días');if(c.sobra>.05)motivos.push('los aparatos suman más que el total')
  return {dias:t.dias,totalDia:t.total/t.dias,frioDia:t.frio/t.dias,parteFrio:t.frio/t.total,imprescindible:(t.frio+FIJO*t.dias)/t.total,parteMedida:t.aparatos/t.total,frioInvierno:i.dias>=30?i.frio/i.dias:null,frioVerano:v.dias>=30?v.frio/v.dias:null,imprescindibleInvierno:i.dias>=30?(i.frio+FIJO*i.dias)/i.total:null,motivos}
}
function juzgar(l){const v=l.filter(x=>!x.motivos.length),s=v.length>=4,m=k=>v.length?mediana(v.map(x=>x[k])):null,e=v.filter(x=>x.frioInvierno!==null&&x.frioVerano!==null),Z1=m('parteFrio'),Z2=m('imprescindible'),Z3=Math.max(...v.map(x=>x.imprescindible)),Z4=e.filter(x=>x.frioInvierno<x.frioVerano).length;return {casas:l.length,juzgadas:v.length,medidas:{Z1,Z2,Z3,Z4:[Z4,e.length]},Z1:s?Z1>=.1&&Z1<=.25:null,Z2:s?Z2<=.3:null,Z3:s?Z3<=.4:null,Z4:e.length>=4?Z4===e.length:null}}
if(!isMainThread)(async()=>{for(const [n,r] of workerData)parentPort.postMessage({casa:n,...await leerCasa(fs.createReadStream(r,{highWaterMark:1<<22}),FRIO[n])})})()
else if(require.main===module)(async()=>{
  const F=require('../datos/fuentes'),f=F.leerFichas().find(x=>x.id==='aparatos-casa'),g=new F.Gestor(),l=f.archivos.map(a=>[+/House(\d+)/.exec(a.nombre)[1],g.ruta(f,a),a.bytes]).filter(([,r,b])=>fs.existsSync(r)&&fs.statSync(r).size===b).sort((a,b)=>b[2]-a[2]);if(l.length<f.archivos.length)return console.log('Verificadas '+l.length+' de '+f.archivos.length+'. Sin veredicto.')
  const n=Math.min(3,os.availableParallelism()),o=[];await Promise.all(Array.from({length:n},(_,i)=>new Promise((si,no)=>{const w=new Worker(__filename,{workerData:l.filter((_,k)=>k%n===i)});w.on('message',m=>o.push(m));w.on('error',no);w.on('exit',si)})));if(o.length!==l.length)throw Error('Faltan casas');o.sort((a,b)=>a.casa-b.casa);const c=o.map(x=>({casa:x.casa,...resumir(x),calidad:{lecturas:x.lecturas,malas:x.malas,huecos:x.huecos,repetidas:x.repetidas,negativas:x.negativas,sobra:x.sobra}}))
  const d={fuente:'REFIT, Murray y otros, Zenodo 5063428, CC BY 4.0',doi:f.registro.doi,protocolo:{archivo:'investigacion/PROTOCOLO_G09.md, parte 16',commit:f.protocolo.commit},supuesto_kWh_dia:FIJO,...juzgar(c),detalle:c,meses:Object.fromEntries(o.map(x=>[x.casa,x.meses]))},t=JSON.stringify(d,(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(5):v,1);fs.writeFileSync(path.join(__dirname,'resumen.json'),t+'\n');const {meses,detalle,...w}=JSON.parse(t);console.log(JSON.stringify(w,null,1));console.table(detalle.map(({calidad,motivos,...x})=>({...x,motivos:motivos.join()})));console.table(detalle.map(x=>({casa:x.casa,...x.calidad})))
})().catch(e=>{console.error(e);process.exit(1)})
module.exports={leerCasa,resumir,juzgar,FRIO,FIJO,CAB}
