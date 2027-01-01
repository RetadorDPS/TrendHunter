'use strict'
// Energía de celdas LFP y NMC a 25, 0 y −10 °C según la velocidad. Criterios en PROTOCOLO_G09.md, parte 9.
// Uso: node juzgar.js → trae por tramos lo que falte y escribe resumen.json
const GRUPOS=[{q:'LFP',T:0,de:57,a:76},{q:'LFP',T:25,de:77,a:78},{q:'LFP',T:-10,de:1,a:20},{q:'NMC',T:0,de:213,a:232},{q:'NMC',T:25,de:233,a:234},{q:'NMC',T:-10,de:157,a:176}],FIN_V=2.5,I={LFP:{lento:.6,uno:1.8,rapido:4.32},NMC:{lento:1.2,uno:3.5}},CANAL={LFP:{25:[3,4],frio:[5,6]},NMC:{25:[1,2],frio:[7,8]}}
const segundos=s=>{if(typeof s==='number')return s*86400;const m=/^(?:(\d+)[d ])?\s*(\d+):(\d\d):(\d\d(?:\.\d+)?)$/.exec(s);if(!m)throw Error('Tiempo ilegible: '+s);return (+m[1]||0)*86400+ +m[2]*3600+ +m[3]*60+ +m[4]}
// Hoja «record» → una entrada por descarga. El tiempo es el del paso. Trapecios.
async function descargas(filas){
  let h=null,c,o=[],d=null;for await(const f of filas){
    if(!h){h=f.map(x=>String(x));const i=n=>{const k=h.findIndex(x=>x.startsWith(n));if(k<0)throw Error('Falta la columna '+n);return k};c={id:i('Step ID'),ciclo:i('Cycle ID'),tipo:i('Step Type'),t:i('Step Time'),V:i('Voltage'),I:i('Current'),Wh:i('Energy'),Ah:i('Capacity'),T:i('T1')};continue}
    if(f[c.tipo]!=='CC DChg'){d=null;continue}const id=f[c.ciclo]+'/'+f[c.id],t=segundos(f[c.t]),V=f[c.V],A=Math.abs(f[c.I]);if(![t,V,A].every(Number.isFinite))throw Error('Lectura no válida en la descarga '+id)
    if(!d||d.id!==id){d={id,muestras:0,Wh:0,Ah:0,huecoMaximo_s:0,ant:null,Is:[],Tmax:-1e9,Tmin:1e9};o.push(d)}
    if(d.ant){const [t0,V0,A0]=d.ant,dt=t-t0;if(dt<0)throw Error('El tiempo retrocede en la descarga '+id);d.Wh+=(V*A+V0*A0)/2*dt/3600;d.Ah+=(A+A0)/2*dt/3600;d.huecoMaximo_s=Math.max(d.huecoMaximo_s,dt)}
    d.ant=[t,V,A];d.Is.push(A);d.muestras++;d.fin_V=V;d.horas=t/3600;d.aparato_Wh=Math.abs(f[c.Wh]);d.aparato_Ah=Math.abs(f[c.Ah]);const T=f[c.T];if(Number.isFinite(T)){d.Tmax=Math.max(d.Tmax,T);d.Tmin=Math.min(d.Tmin,T)}
  }
  return o.map(({ant,Is,...d})=>({...d,corriente_A:Is.sort((a,b)=>a-b)[Is.length>>1],difiere:Math.abs(d.Wh/d.aparato_Wh-1),porTension:d.fin_V<=FIN_V+.01}))
}
function juzgar(l){
  const busca=(q,T,canal,A)=>{const x=l.filter(d=>d.q===q&&d.T===T&&d.canal===canal&&Math.abs(d.corriente_A/A-1)<.02);return x.length===1&&x[0].difiere<=.01&&x[0].porTension?x[0]:null}
  const perdida=(q,T,vel,i,cruz)=>{const c=CANAL[q],a=busca(q,T,c.frio[i],I[q][vel]),b=busca(q,25,c[25][cruz?1-i:i],I[q][vel]);return a&&b?1-a.Wh/b.Wh:null}
  const uno=cruz=>{const P=(q,T,v)=>[0,1].map(i=>perdida(q,T,v,i,cruz)),hay=(...x)=>x.flat().every(v=>v!==null),m=x=>(x[0]+x[1])/2,a=P('LFP',0,'lento'),b=P('LFP',0,'uno'),n=P('NMC',0,'lento'),f=P('LFP',-10,'lento'),r=P('LFP',0,'rapido');return {LFP_0:{lento:a,uno:b,rapido:r},LFP_10bajo:{lento:f,uno:P('LFP',-10,'uno')},NMC_0:{lento:n,uno:P('NMC',0,'uno')},NMC_10bajo:{lento:P('NMC',-10,'lento'),uno:P('NMC',-10,'uno')},
    J1:hay(a,b)?a.every((x,i)=>x<b[i]):null,J2:hay(a)?m(a)<=.15:null,J3:hay(a,n)?Math.min(...a)>Math.max(...n):null,J4:hay(a,f)?m(a)>0?m(f)>=1.5*m(a):null:null,J5:hay(r)?m(r)>=.11&&m(r)<=.31:null}}
  const d=uno(false),x=uno(true),J={};for(const k of ['J1','J2','J3','J4','J5'])J[k]=d[k]===x[k]?d[k]:null;return {perdidas:{LFP_0:d.LFP_0,LFP_10bajo:d.LFP_10bajo,NMC_0:d.NMC_0,NMC_10bajo:d.NMC_10bajo},cruzadas:{LFP_0:x.LFP_0,NMC_0:x.NMC_0},...J,cambiaAlCruzar:Object.keys(J).filter(k=>d[k]!==x[k])}
}
if(require.main===module)(async()=>{
  const fs=require('node:fs'),path=require('node:path'),F=require('../datos/fuentes'),{abrir}=require('../datos/xlsx'),{createHash}=require('node:crypto'),ficha=F.leerFichas().find(x=>x.id==='frio-despacio'),red=new F.Red({hosts:['zenodo.org']}),z=ficha.archivos.find(a=>a.porTramos);if(!ficha.protocolo?.commit)throw Error('Falta registrar el protocolo')
  const dir=path.join(new F.Gestor({red}).cache,'fuentes',ficha.id),nombre=n=>'VZ1_043_021_CVUT_D_'+String(n).padStart(4,'0')+'_v1.xlsx',o=[],huellas={};let f,ix;fs.mkdirSync(dir,{recursive:true})
  for(const g of GRUPOS){
    const ns=Array.from({length:g.a-g.de+1},(_,i)=>nombre(g.de+i));if(ns.some(n=>!fs.existsSync(path.join(dir,n)))){f??=F.deRed(red,z,{avisar:console.error});ix??=await F.indiceZip(f);const es=ns.map(n=>ix.find(e=>e.nombre===n)),m=await F.bloque(f,es);for(const e of es)fs.writeFileSync(path.join(dir,e.nombre),await F.entradaZip(m,e))}
    for(const n of ns){const r=path.join(dir,n),x=await abrir(r);let canal;for await(const u of x.filas('unit',2))if(u[0]==='device')canal=u[3];const d=await descargas(x.filas('record'));if(d.length)huellas[n]=createHash('sha256').update(fs.readFileSync(r)).digest('hex');for(const y of d)o.push({q:g.q,T:g.T,canal,archivo:n,...y})}}
  const red5=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(5):v,d={fuente:'Knap y otros, Zenodo 17349276, CC BY 4.0',doi:'10.5281/zenodo.17349276',protocolo:{archivo:'investigacion/PROTOCOLO_G09.md, parte 9',commit:ficha.protocolo.commit},...juzgar(o),sha256:huellas,descargas:o};fs.writeFileSync(path.join(__dirname,'resumen.json'),JSON.stringify(d,red5,1)+'\n');const {descargas:_,sha256:__,...v}=d;console.log(JSON.stringify(v,red5,1));console.table(o.map(x=>({q:x.q,T:x.T,canal:x.canal,A:x.corriente_A.toFixed(2),Wh:x.Wh.toFixed(3),Ah:x.Ah.toFixed(3),dif:x.difiere.toFixed(4),fin:x.fin_V,Tmin:x.Tmin,Tmax:x.Tmax,n:x.muestras,hueco:x.huecoMaximo_s})))
})().catch(e=>{console.error(e);process.exit(1)})
module.exports={descargas,juzgar,segundos}
