'use strict'
// Resume un sistema de Zenodo 12091223 según la adenda de PROTOCOLO_G09.md. No guarda los datos originales.
// Uso: node leer.js ID archivo.zip salida.json. Lo normal es usar ../datos/gestor.js.
// Además de lo que piden P1 a P3 guarda días, temperaturas y curvas por minuto, para futuras preguntas sin volver a bajar 21 GB.
const {spawn,execFileSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto')
const VERSION='lector-1.1',META=require('./metadatos.json'),HUECO_s=300,DIA=86400,MES={Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11}
// Mayor descarga neta dentro de una ventana. t en s, E y Q acumuladas (J y C, cargar suma), hueco[i]: falta algo justo antes de i.
function prueba(t,E,Q,hueco){
  if(t.length<2)return null;let pico=0,a=0,b=0,max=0
  for(let i=1;i<t.length;i++){if(E[i]>=E[pico])pico=i;const d=E[pico]-E[i];if(d>max){max=d;a=pico;b=i}}
  if(!(max>0))return null;let roto=false;for(let i=a+1;i<=b;i++)if(hueco[i])roto=true
  const E0=E[a];let i=a,j=b;while(E0-E[i]<.01*max)i++;for(j=i;E0-E[j]<.99*max;)j++
  let k=i;while(k<b&&t[k]-t[i]<3600)k++
  return {inicio:t[a],fin:t[b],energia_kWh:max/3.6e6,carga_Ah:(Q[a]-Q[b])/3600,roto,real_s:t[j]-t[i],potencia1h_W:t[k]>t[i]?(E[i]-E[k])/(t[k]-t[i]):null,corta:t[k]-t[i]<3600}
}
// Lee texto CSV por trozos y acumula. Todo lo que no entiende se cuenta, no se descarta en silencio.
class Lector{
  constructor(ventanas=[]){this.v=ventanas.map(t=>({t0:t,t:[],E:[],Q:[],h:[]}));this.E=0;this.Q=0;this.ult=null;this.real=null;this.resto='';this.malas=0;this.meses=[];this.fecha='';this.dia=0;this.desorden=0;this.pend=[]}
  mes(n){this.m={mes:n,filas:0,medidas:0,interpoladas:0,carga_J:0,descarga_J:0,carga_C:0,descarga_C:0,huecos:0,Vcarga:0,Vdescarga:0,nc:0,nd:0,P2:0,VI:0,Vmin:Infinity,Vmax:-Infinity,bat:[0,0,Infinity,-Infinity],sala:[0,0,Infinity,-Infinity],dias:[]};this.meses.push(this.m);this.resto='';this.cabecera=true}
  trozo(s){s=this.resto+s;let i=0,j;while((j=s.indexOf('\n',i))>=0){this.linea(s,i,j);i=j+1}this.resto=s.slice(i)}
  fin(){if(this.resto.trim())this.linea(this.resto,0,this.resto.length);this.resto=''}
  linea(s,a,b){
    if(this.cabecera){this.cabecera=false;const c=s.slice(a,b).trim();if(c!=='Time,P_in_W,V_in_V,I_in_A,T_Bat_in_C,T_Room_in_C,Interpolated')throw Error('Cabecera inesperada: '+c);return}
    const f=s.slice(a,a+11);if(f!==this.fecha){const [d,m,y]=f.split('-');this.dia=Date.UTC(+y,MES[m],+d)/1000;this.fecha=f}
    const n=k=>s.charCodeAt(a+k)-48,c=s.charCodeAt(a+20)===44;const t=c?this.dia+(n(12)*10+n(13))*3600+(n(15)*10+n(16))*60+n(18)*10+n(19):NaN
    const p1=a+21,p2=s.indexOf(',',p1),p3=s.indexOf(',',p2+1),p4=s.indexOf(',',p3+1),p5=s.lastIndexOf(',',b-1),P=+s.slice(p1,p2),V=+s.slice(p2+1,p3),I=+s.slice(p3+1,p4),x=s.charCodeAt(p5+1)-48
    const m=this.m;m.filas++
    if(!Number.isFinite(t)||p2===p1||!Number.isFinite(P)||!Number.isFinite(V)||!Number.isFinite(I)||x!==0&&x!==1){this.malas++;return}
    if(this.ult!==null&&t<=this.ult){this.desorden++;return}
    this.ult=t;if(x===1){m.interpoladas++;this.pend.push(t,P,I);if(this.pend.length>3*1200)this.pend.length=3*1200;return}
    m.medidas++;if(P>0){m.Vcarga+=V;m.nc++}else if(P<0){m.Vdescarga+=V;m.nd++}m.P2+=P*P;m.VI+=V*I*P;if(V<m.Vmin)m.Vmin=V;if(V>m.Vmax)m.Vmax=V
    if(this.d?.dia!==this.dia||this.d.m!==m){this.d={dia:this.dia,m,n:0,c:0,x:0,b:0,nb:0,s:0,ns:0};m.dias.push(this.d)}const d=this.d;d.n++
    const Tb=+s.slice(p4+1,s.indexOf(',',p4+1)),Ts=+s.slice(s.indexOf(',',p4+1)+1,p5);if(s.charCodeAt(p4+1)!==44&&Number.isFinite(Tb)){this.temp(m.bat,Tb);d.b+=Tb;d.nb++}if(s.charCodeAt(p5-1)!==44&&Number.isFinite(Ts)){this.temp(m.sala,Ts);d.s+=Ts;d.ns++}
    const falta=this.real!==null&&t-this.real>HUECO_s
    if(!falta)for(let k=0;k<this.pend.length;k+=3)this.suma(this.pend[k],this.pend[k+1],this.pend[k+2],false);else m.huecos++
    this.pend.length=0;this.suma(t,P,I,falta||this.real===null);this.real=t
  }
  temp(a,T){a[0]++;a[1]+=T;if(T<a[2])a[2]=T;if(T>a[3])a[3]=T}
  // Valor mantenido desde la muestra anterior. Sin integrar a través de un hueco.
  suma(t,P,I,hueco){
    const dt=hueco||this.ti===undefined?0:t-this.ti,m=this.m;this.ti=t
    if(dt>0){const e=P*dt,q=I*dt;this.E+=e;this.Q+=q;if(e>0)m.carga_J+=e;else m.descarga_J-=e;if(this.d){if(e>0)this.d.c+=e;else this.d.x-=e}if(q>0)m.carga_C+=q;else m.descarga_C-=q}
    for(const v of this.v)if(t>=v.t0&&t<v.t0+DIA){v.t.push(t);v.E.push(this.E);v.Q.push(this.Q);v.h.push(hueco)}
  }
}
async function sistema(id,zip,ventanas){
  const L=new Lector(ventanas),n=execFileSync('unzip',['-Z1',zip],{encoding:'utf8'}).split('\n').filter(x=>x.endsWith('.csv')).sort()
  for(const f of n){L.mes(path.basename(f).slice(0,7));const u=spawn('unzip',['-p',zip,f],{stdio:['ignore','pipe','inherit']});u.stdout.setEncoding('latin1');for await(const s of u.stdout)L.trozo(s);L.fin();await new Promise((r,x)=>u.exitCode===null?u.on('close',c=>c?x(Error('unzip '+c)):r()):u.exitCode?x(Error('unzip '+u.exitCode)):r())}
  const r=(x,d)=>Number.isFinite(x)?+x.toFixed(d):null,T=a=>a[0]?{n:a[0],media_C:r(a[1]/a[0],3),min_C:a[2],max_C:a[3]}:null,total=k=>L.meses.reduce((a,m)=>a+m[k],0)
  // Una muestra por minuto de la ventana de prueba: [segundos desde el inicio, Wh, mAh, hueco].
  const curva=v=>{const o=[];let u=-1,h=0;v.t.forEach((t,i)=>{h||=+v.h[i];const k=Math.floor((t-v.t0)/60);if(k!==u||i===v.t.length-1){o.push([t-v.t0,r((v.E[i]-v.E[0])/3600,2),r((v.Q[i]-v.Q[0])/3.6,1),h]);u=k;h=0}});return o}
  return {lector:VERSION,id,archivos:n.length,malas:L.malas,desorden:L.desorden,calidad:{meses:n.length,filas:total('filas'),medidas:total('medidas'),interpoladas:total('interpoladas'),ilegibles:L.malas,desordenadas:L.desorden,huecos:total('huecos')},
    dias:'[día UTC, segundos medidos, Wh cargados, Wh descargados, °C batería, °C sala]',meses:L.meses.map(({dias,bat,sala,Vmin,Vmax,...m})=>({...m,V:m.medidas?[Vmin,Vmax]:null,bateria:T(bat),sala:T(sala),dias:dias.map(d=>[new Date(d.dia*1000).getUTCDate(),d.n,r(d.c/3600,1),r(d.x/3600,1),r(d.nb?d.b/d.nb:NaN,2),r(d.ns?d.s/d.ns:NaN,2)])})),
    curva:'[s desde el inicio, Wh acumulados, mAh acumulados, hueco]',pruebas:L.v.map(v=>({desde:v.t0,muestras:v.t.length,...prueba(v.t,v.E,v.Q,v.h),curva:curva(v)}))}
}
if(require.main===module)(async()=>{const [id,zip,salida]=process.argv.slice(2),s=META.sistemas.find(x=>x.id===+id);if(!s||!salida)throw Error('Uso: node leer.js ID archivo.zip salida.json');const r=await sistema(+id,zip,s.pruebas_s);fs.writeFileSync(salida,JSON.stringify(r)+'\n')})().catch(e=>{console.error(e);process.exit(1)})
module.exports={VERSION,Lector,prueba,sistema}
