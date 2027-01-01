'use strict'
// Adenda 7 de PROTOCOLO_B3.md: electricidad de calentar y mantener, prevista con la fuga y la capacidad del enfriamiento.
// Uso: node calentar.js carpeta → calentar.json. Necesita los cinco ensayos de ensayos.json.
const J=require('./juzgar'),{archivo}=require('./leer'),E=require('./ensayos.json'),R=require('./resumen.json'),UA=R.fuga.primerTercio_W_K,C=R.C_J_K
function ensayo(r,{ambiente_C,consigna_C}){
  const {s}=J.preparar(r,J.pesos());s.forEach((x,i)=>x.Wh=r.serie[i].Wh);const o={ambiente_C,consigna_C},on=i=>s[i].Wh>0,a=s.findIndex((_,i)=>on(i));if(a<0)return {...o,motivo:'El calentador no se encendió'}
  let b=a;while(b+1<s.length&&on(b+1))b++ // último tramo del primer calentamiento
  const encendidos=[];for(let i=b+1;i<s.length;i++)if(on(i)&&!on(i-1))encendidos.push(i);let z=s.length-1;while(z>b&&!on(z))z--
  const roto=(i,j)=>{for(let k=i;k<=j;k++)if(s[k].T===null||s[k].Wh===null)return true;return false}
  // Energía entre dos instantes: los extremos son el centro de tramos sin gasto, el anterior al encender y el siguiente a apagar.
  const entre=(i,j)=>{let I=0,Wh=0;for(let k=i;k<=j;k++){if(k>i)I+=((s[k].T-s[k].amb)+(s[k-1].T-s[k-1].amb))/2*(s[k].t-s[k-1].t);Wh+=s[k].Wh}const dt=s[j].t-s[i].t,almacena=C*(s[j].T-s[i].T);return {horas:dt/3600,medida_Wh:Wh,prevista_Wh:(almacena+UA*I)/3600,T_C:[s[i].T,s[j].T],fugaDeducida_W_K:(Wh*3600-almacena)/I,sobreAmbiente_K:I/dt}}
  const i0=a-1,i1=b+1;if(i0<0||i1>=s.length||roto(i0,i1))o.calentar={motivo:'Faltan lecturas o el inicio del calentamiento'};else{const x=entre(i0,i1);o.calentar={...x,error:x.prevista_Wh/x.medida_Wh-1}}
  const f=z+1;if(encendidos.length<3||f>=s.length||s[f].t-s[i1]?.t<6*3600)o.mantener={motivo:'Menos de 3 encendidos o de 6 h',encendidos:encendidos.length};else if(roto(i1,f))o.mantener={motivo:'Faltan lecturas'};else{const x=entre(i1,f);o.mantener={...x,encendidos:encendidos.length,error:x.prevista_Wh/x.medida_Wh-1,medida_kWh_dia:x.medida_Wh/x.horas*24/1000,soloConsigna_kWh_dia:UA*(consigna_C-ambiente_C)*24/1000}}
  return o
}
function juzgar(l){
  const h=l.filter(x=>x.calentar?.error!==undefined),m=l.filter(x=>x.mantener?.error!==undefined),si=(l,f)=>l.length?l.every(f):null,f=m.map(x=>x.mantener.fugaDeducida_W_K),amb=new Set(m.map(x=>x.ambiente_C)),s=m.filter(x=>x.consigna_C===60),e4=s.map(x=>x.mantener.soloConsigna_kWh_dia/x.mantener.medida_kWh_dia-1)
  return {H1:{n:h.length,errores:h.map(x=>x.calentar.error),cumple:si(h,x=>Math.abs(x.calentar.error)<=.05)},H2:{n:m.length,errores:m.map(x=>x.mantener.error),cumple:si(m,x=>Math.abs(x.mantener.error)<=.1)},H3:{fugas_W_K:f,cumple:amb.size<3?null:Math.max(...f)/Math.min(...f)-1<.1},H4:{n:s.length,errores:e4,cumple:si(e4,x=>Math.abs(x)<=.15)}}
}
if(require.main===module)(async()=>{
  const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),l=[];for(const e of E.archivos){const f=path.join(process.argv[2]||'.',e.nombre);if(!fs.existsSync(f))throw Error('Falta '+e.nombre+'. No se juzga hasta tener los cinco.');if(createHash('sha256').update(fs.readFileSync(f)).digest('hex')!==e.sha256)throw Error('Huella distinta: '+e.nombre)}
  for(const e of E.archivos){const r=await archivo(path.join(process.argv[2],e.nombre)),{serie,...calidad}=r;l.push({nombre:e.nombre,calidad,...ensayo(r,e)})}
  const red=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(5):v,d={fuente:E.fuente,doi:E.doi,fuga_W_K:UA,C_J_K:C,ensayos:l,...juzgar(l)};fs.writeFileSync(path.join(__dirname,'calentar.json'),JSON.stringify(d,red,1)+'\n');console.log(JSON.stringify(d,red,1))
})().catch(e=>{console.error(e.message);process.exit(1)})
module.exports={ensayo,juzgar,UA,C}
