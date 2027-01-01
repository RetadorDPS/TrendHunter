'use strict'
// Energía de un par LFP a 0 y 25 °C. Criterios en PROTOCOLO_G09.md, parte 8. Uso: node juzgar.js → baja solo las entradas elegidas y escribe resumen.json
const COL=['Time [s]','Battery voltage [V]','Cell 1 voltage [V]','Cell 2 voltage [V]','Current [A]','Charge [Ah]','Power [W]','Energy [Wh]','Cell temperature [°C]']
// Integra un CSV entero. Signo: positivo al descargar. Trapecios, sin tocar ninguna muestra.
function leer(texto){
  const l=texto.replace(/^\uFEFF/,'').trimEnd().split(/\r?\n/),h=l[0].split(',').map(x=>x.trim().replace(/^"|"$/g,''));if(h.length!==COL.length||COL.some((c,i)=>h[i]!==c))throw Error('Columnas inesperadas: '+l[0].slice(0,120))
  let t0=null,a=null,Wh=0,Ah=0,hueco=0,Tmin=1e9,Tmax=-1e9,sT=0,dt=0,activo=0,ult
  for(let i=1;i<l.length;i++){const f=l[i].split(',').map(Number);if(f.length!==9||f.some(x=>!Number.isFinite(x)))throw Error('Fila '+i+' ilegible');const [t,V,,,I,,,,T]=f;if(a){const d=t-a[0];if(d<0)throw Error('El tiempo retrocede en la fila '+i);hueco=Math.max(hueco,d);Wh+=(V*I+a[1]*a[2])/2*d/3600;Ah+=(I+a[2])/2*d/3600;if(Math.abs(I)>.05){activo+=d;sT+=T*d}dt+=d}else t0=t;if(Math.abs(I)>.05){Tmin=Math.min(Tmin,T);Tmax=Math.max(Tmax,T)}a=[t,V,I];ult=f}
  const aparato_Wh=ult[7],aparato_Ah=ult[5];return {muestras:l.length-1,horas:dt/3600,horasConCorriente:activo/3600,huecoMaximo_s:hueco,Wh,Ah,aparato_Wh,aparato_Ah,difiere:Math.abs(Wh/aparato_Wh-1),celda_C:activo?{media:sT/activo,min:Tmin,max:Tmax}:null,tension_V:Ah?Wh/Ah:null}
}
const media=l=>l.reduce((a,b)=>a+b)/l.length,reparto=l=>(Math.max(...l)-Math.min(...l))/media(l)
function juzgar(archivos){
  const ok=x=>x&&x.difiere<=.01,de=(T,tipo)=>archivos.filter(x=>x.T_C===T&&x.tipo===tipo),par=T=>{
    const ref=de(T,'referencia')[0],d=de(T,'descarga');if(!ok(ref)||d.length!==3||!d.every(ok))return {motivo:'Falta un archivo o su energía no cuadra con el aparato'}
    const c=d.map(x=>{const y=['carga','carga-final'].map(k=>de(T,k).find(z=>z.ciclo===x.ciclo));return y[0]&&y[1]&&ok(y[0])?-x.Wh/(y[0].Wh+y[1].aparato_Wh):null});return {referencia_Wh:ref.Wh,referencia_Ah:ref.Ah,descargas_Wh:d.map(x=>x.Wh),descargas_Ah:d.map(x=>x.Ah),R_Wh:media(d.map(x=>x.Wh))/ref.Wh,R_Ah:media(d.map(x=>x.Ah))/ref.Ah,reparto:reparto(d.map(x=>x.Wh)),eficiencias:c,eficiencia:c.every(x=>x!==null)?media(c):null,celda_C:media(d.map(x=>x.celda_C.media))}
  },f=par(0),t=par(25);if(f.motivo||t.motivo)return {frio:f,templado:t,F1:null,F2:null,F3:null,F4:null,F5:null}
  const E=1-f.R_Wh/t.R_Wh,Q=1-f.R_Ah/t.R_Ah,ef=f.eficiencia===null||t.eficiencia===null?null:t.eficiencia-f.eficiencia,F5=f.reparto<=.03&&t.reparto<=.03,v=x=>F5?x:null;return {frio:f,templado:t,pierdeEnergia:E,pierdeCarga:Q,sinReferencia:1-media(f.descargas_Wh)/media(t.descargas_Wh),bajaEficiencia:ef,F1:v(E>=.05),F2:v(E<=.25),F3:v(E>0?Q<E/2:null),F4:v(ef===null?null:ef>=.05),F5}
}
// Parte 8 b: todas las descargas entre dos referencias. La dispersión entra en el criterio G1.
const mediana=l=>{const a=[...l].sort((x,y)=>x-y),n=a.length>>1;return a.length%2?a[n]:(a[n-1]+a[n])/2}
function juzgarB(archivos){
  const par=(T,n)=>{const r=archivos.filter(x=>x.T_C===T&&x.tipo==='referencia'),d=archivos.filter(x=>x.T_C===T&&x.tipo==='descarga');if(r.length!==2||d.length!==n||![...r,...d].every(x=>x.difiere<=.01))return null;const e=media(r.map(x=>x.Wh)),q=media(r.map(x=>x.Ah));return {referencias_Wh:r.map(x=>x.Wh),R_Wh:d.map(x=>x.Wh/e),R_Ah:d.map(x=>x.Ah/q),mediana_Wh:mediana(d.map(x=>x.Wh/e)),mediana_Ah:mediana(d.map(x=>x.Ah/q)),celda_C:media(d.map(x=>x.celda_C.media))}},f=par(0,7),t=par(25,10);if(!f||!t)return {frio:f,templado:t,G1:null,G2:null,G3:null,G4:null}
  const E=1-f.mediana_Wh/t.mediana_Wh,Q=1-f.mediana_Ah/t.mediana_Ah;return {frio:f,templado:t,pierdeEnergia:E,pierdeCarga:Q,G1:Math.max(...f.R_Wh)<Math.min(...t.R_Wh),G2:E>=.15&&E<=.3,G3:E>0?Q<E/2:null,G4:E>.1}
}
if(require.main===module)(async()=>{
  const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),F=require('../datos/fuentes'),B=process.argv.includes('--b'),sel=require(B?'./seleccion-b.json':'./seleccion.json'),ficha=F.leerFichas().find(x=>x.id===sel.ficha),red=new F.Red({hosts:F.REPOS.zenodo.hosts}),avisar=t=>console.error(new Date().toISOString().slice(11,19)+' '+t);if(!ficha.protocolo?.commit)throw Error('Falta registrar el protocolo')
  const dir=path.join(new F.Gestor({red}).cache,'fuentes',ficha.id,'entradas');fs.mkdirSync(dir,{recursive:true});const fu={},ix={},o=[];for(const s of sel.archivos){
    const r=path.join(dir,s.sha256+'.csv');let b=fs.existsSync(r)?fs.readFileSync(r):null;if(!b){const z=s.zip;fu[z]??=F.deRed(red,ficha.archivos.find(x=>x.nombre===z),{avisar});ix[z]??=await F.indiceZip(fu[z]);b=await F.entradaZip(fu[z],ix[z].find(x=>x.nombre===s.archivo));if(createHash('sha256').update(b).digest('hex')!==s.sha256)throw Error('Huella distinta: '+s.archivo);fs.writeFileSync(r,b);avisar(s.archivo+' '+(b.length/1e6).toFixed(1)+' MB, huella correcta')}
    o.push({...s,bytes:b.length,...leer(b.toString())})}
  const leido=Object.values(fu).reduce((n,x)=>n+x.usados,0);if(leido){ficha.leido_B=(ficha.leido_B||0)+leido;F.guardarFicha(ficha)}const red4=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(6):v,d={fuente:sel.fuente,doi:sel.doi,protocolo:B?{archivo:'investigacion/PROTOCOLO_G09.md, parte 8 b',commit:'4b5c55a'}:ficha.protocolo,...(B?juzgarB(o):{...juzgar(o),doce:(({Wh,Ah,celda_C,difiere})=>({Wh,Ah,celda_C,difiere}))(o.find(x=>x.T_C===12))}),archivos:o};fs.writeFileSync(path.join(__dirname,B?'resumen-b.json':'resumen.json'),JSON.stringify(d,red4,1)+'\n');const {archivos,...v}=d;console.log(JSON.stringify(v,red4,1));console.table(o.map(x=>({T:x.T_C,c:x.ciclo,tipo:x.tipo,Wh:x.Wh.toFixed(3),Ah:x.Ah.toFixed(3),dif:x.difiere.toFixed(4),h:x.horas.toFixed(2),celda:x.celda_C?.media.toFixed(1),hueco:x.huecoMaximo_s.toFixed(1)})))
})().catch(e=>{console.error(e.message);process.exit(1)})
module.exports={COL,leer,juzgar,juzgarB}
