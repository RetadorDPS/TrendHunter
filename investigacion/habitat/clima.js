'use strict'
// Sol y temperatura exterior, hora a hora, de NASA POWER v10 (CC BY 4.0), leídos por tramos de su almacén público.
// Uso: node clima.js traer → baja a la caché lo que falte. Los originales no van a Git; `clima.json` guarda origen y huellas.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),{createHash}=require('node:crypto'),F=require('../datos/fuentes')
const HOST='nasa-power.s3.amazonaws.com',J0=Date.UTC(2001,0,1),HORAS=Math.round((Date.UTC(2024,0,1)-J0)/36e5)
const SYN={raiz:'syn1deg/temporal/power_syn1deg_hourly_temporal_utc.zarr',lat0:-89.5,lon0:-179.5,dlat:1,dlon:1,trozo:[96000,4,4],t0:Date.UTC(2000,11,31)}
const MER={raiz:'merra2/temporal/power_merra2_hourly_temporal_utc.zarr',lat0:-90,lon0:-180,dlat:.5,dlon:.625,trozo:[70128,5,5],t0:Date.UTC(1980,11,31)}
const VARIABLES={ghi:['ALLSKY_SFC_SW_DWN',SYN,0,1500],dni:['ALLSKY_SFC_SW_DNI',SYN,0,1500],dif:['ALLSKY_SFC_SW_DIFF',SYN,0,1500],temp:['T2M',MER,-90,60]}
const SITIOS=Object.freeze({utah:['Desierto de Utah',38.41,-110.79],cantabria:['Cantabria',43.27,-3.6],colonia:['Colonia',50.85,7.12],
  madrid:['Madrid',40.42,-3.7],sevilla:['Sevilla',37.39,-5.99],barcelona:['Barcelona',41.39,2.17],bilbao:['Bilbao',43.26,-2.93],paris:['París',48.86,2.35],londres:['Londres',51.51,-.13],berlin:['Berlín',52.52,13.4],italia:['Norte de Italia',45,8]})
// Contenedor Blosc 1 con zstd por dentro y octetos o bits barajados.
function blosc(b){
  const f=b[2],ts=b[3],n=b.readUInt32LE(4),bl=b.readUInt32LE(8),o=Buffer.alloc(n);if(b.readUInt32LE(12)!==b.length)throw Error('Trozo incompleto')
  if(f&2)return Buffer.from(b.subarray(16,16+n));if(f>>5!==4)throw Error('Compresor no previsto: '+(f>>5))
  for(let k=0,N=Math.ceil(n/bl);k<N;k++){const L=Math.min(bl,n-k*bl);let p=b.readUInt32LE(16+4*k),partes=[],tot=0
    while(tot<L){const c=b.readUInt32LE(p);p+=4;const resto=L-tot,igual=c===resto||(!(f&16)&&L===bl&&c===bl/ts),x=igual?b.subarray(p,p+c):zlib.zstdDecompressSync(b.subarray(p,p+c));p+=c;tot+=x.length;partes.push(x)}
    if(tot!==L)throw Error('Bloque de tamaño inesperado');const e=Buffer.concat(partes),s=o.subarray(k*bl,k*bl+L),m=Math.floor(L/ts)
    if(f&1){for(let j=0;j<ts;j++)for(let i=0;i<m;i++)s[i*ts+j]=e[j*m+i];e.copy(s,m*ts,m*ts)}
    else if(f&4){const q=m-m%8;for(let j=0;j<ts;j++)for(let t=0;t<8;t++){const fila=(j*8+t)*q/8;for(let i=0;i<q;i++)if(e[fila+(i>>3)]>>(i&7)&1)s[i*ts+j]|=1<<t}e.copy(s,q*ts,q*ts)}
    else e.copy(s)}
  return o}
const celda=(z,lat,lon)=>[Math.round((lat-z.lat0)/z.dlat),Math.round((lon-z.lon0)/z.dlon)]
// → trozos necesarios de una variable y cómo sacar la serie de la celda.
function plan(v,k){const [nombre,z]=VARIABLES[v],[,lat,lon]=SITIOS[k],[i,j]=celda(z,lat,lon),[T,A,B]=z.trozo,a=Math.round((J0-z.t0)/36e5),l=[];for(let t=Math.floor(a/T);t<=Math.floor((a+HORAS-1)/T);t++)l.push({t,clave:z.raiz+'/'+nombre+'/'+[t,Math.floor(i/A),Math.floor(j/B)].join('.')});return {l,T,a,dentro:(i%A)*B+j%B,celda:A*B,centro:[z.lat0+i*z.dlat,z.lon0+j*z.dlon]}}
function serie(v,k,trozo){const p=plan(v,k),[,,min,max]=VARIABLES[v],o=new Float32Array(HORAS).fill(NaN);for(const {t,clave} of p.l){const d=blosc(trozo(clave)),n=d.length/4/p.celda;for(let h=0;h<n;h++){const q=t*p.T+h-p.a;if(q<0||q>=HORAS)continue;const x=d.readFloatLE(4*(h*p.celda+p.dentro))/100+1000;if(Number.isFinite(x)&&x>=min-.02&&x<=max)o[q]=v==='temp'?x:Math.max(0,x)}}return o}
const dir=()=>path.join(new F.Gestor().cache,'fuentes','nasa-power'),ruta=c=>path.join(dir(),c.replace(/[^\w.]/g,'_'))
// El almacén da valores desplazados y escalados: x = guardado/100 + 1000.
async function traer(sitios=Object.keys(SITIOS),di=()=>{}){const red=new F.Red({hosts:[HOST]}),M=path.join(__dirname,'clima.json'),man=fs.existsSync(M)?JSON.parse(fs.readFileSync(M)):{fuente:'NASA POWER v10: sol de CERES SYN1deg, temperatura de MERRA-2',licencia:'CC BY 4.0',url:'https://power.larc.nasa.gov',almacen:'https://'+HOST,trozos:{}};fs.mkdirSync(dir(),{recursive:true})
  const cola=[...new Set(sitios.flatMap(k=>Object.keys(VARIABLES).flatMap(v=>plan(v,k).l.map(x=>x.clave))))];let bytes=0
  await Promise.all([0,1,2].map(async()=>{for(let c;c=cola.shift();){const r=ruta(c);let b;if(fs.existsSync(r))b=fs.readFileSync(r);else{b=(await red.cuerpo('https://'+HOST+'/'+c,{},2e7)).datos;blosc(b);fs.writeFileSync(r+'.parte',b);fs.renameSync(r+'.parte',r);bytes+=b.length;di(c)}const s=createHash('sha256').update(b).digest('hex');if(man.trozos[c]&&man.trozos[c].sha256!==s)throw Error('La huella ha cambiado: '+c);man.trozos[c]={bytes:b.length,sha256:s}}}))
  man.trozos=Object.fromEntries(Object.entries(man.trozos).sort());fs.writeFileSync(M,JSON.stringify(man,null,1)+'\n');return {trozos:Object.keys(man.trozos).length,bajados:bytes}}
function leer(k){const man=JSON.parse(fs.readFileSync(path.join(__dirname,'clima.json'))).trozos,visto=new Map,t=c=>{if(!visto.has(c)){const b=fs.readFileSync(ruta(c));if(createHash('sha256').update(b).digest('hex')!==man[c]?.sha256)throw Error('Huella distinta: '+c);visto.set(c,b)}return visto.get(c)};return Object.fromEntries(Object.keys(VARIABLES).map(v=>[v,serie(v,k,t)]))}
const indice=(a,m,d,h=0)=>Math.round((Date.UTC(a,m,d,h)-J0)/36e5)
if(require.main===module)traer(undefined,c=>console.log(c.split('/').slice(-2).join(' '))).then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error(e.message);process.exit(1)})
module.exports={SITIOS,VARIABLES,HORAS,J0,blosc,plan,serie,traer,leer,indice}
