'use strict'
// Una casa medida: de lecturas cada 5 minutos a horas, y cortes de 72 h con el motor de reserva de Génesis, sin cambiarlo.
// Criterios en PROTOCOLO_G09.md, parte 11.
const Reserva=require('../reserva'),INICIO=Date.UTC(2018,0,1)/1000-10*3600,HORAS=8760,CORTE=72,COL=['load power','solar power','battery power','battery SoC','solar capacity','battery capacity','battery peak']
const mediana=x=>{const a=[...x].sort((p,q)=>p-q),n=a.length;return n?n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2:null},media=x=>x.reduce((a,b)=>a+b,0)/x.length
function leer(texto){
  const l=texto.split('\n'),h=l[0].split(','),i=COL.map(c=>{const k=h.findIndex(x=>x.trim().startsWith(c));if(k<0)throw Error('Falta la columna '+c);return k}),n=new Uint16Array(HORAS),g=new Float64Array(HORAS),c=new Float64Array(HORAS),b=new Float64Array(HORAS).fill(NaN),cap=new Set,pot=new Set;let filas=0,malas=0,neg=0,fuera=0,repetidas=0,ant=-1,solPos=0,solNeg=0
  for(let k=1;k<l.length;k++){if(!l[k].trim())continue;const v=l[k].split(','),t=+v[0];filas++;if(!Number.isFinite(t))throw Error('Fecha ilegible en la fila '+k);if(t<=ant){repetidas++;continue}ant=t
    const x=i.slice(0,4).map(j=>v[j]?.trim()===''?NaN:+v[j]),C=+v[i[5]],P=+v[i[6]];if(Number.isFinite(C))cap.add(C);if(Number.isFinite(P))pot.add(P);if(![x[0],x[1],x[3]].every(Number.isFinite)){malas++;continue}
    if(x[0]<0)neg++;if(C>0&&(x[3]<-.05*C||x[3]>1.05*C))fuera++;const u=Math.floor((t-INICIO)/3600);if(u<0||u>=HORAS)continue;if(!n[u])b[u]=x[3];n[u]++;c[u]+=Math.max(0,x[0]);g[u]+=Math.max(0,-x[1]);if(x[1]>0)solPos+=x[1];else solNeg-=x[1]}
  const horas=[];for(let u=0;u<HORAS;u++)horas.push(n[u]>=10?[g[u]/n[u],c[u]/n[u]]:null)
  const utiles=filas-malas||1,cubre=horas.filter(Boolean).length/HORAS,capacidad=Math.max(...cap,0),potencia=Math.max(...pot,0),motivos=[];if(cubre<.95)motivos.push('faltan horas');if(!(capacidad>0)||!(potencia>0))motivos.push('batería sin tamaño o potencia');if(neg/utiles>.01)motivos.push('consumo negativo');if(!(solNeg>0)||solPos>.01*solNeg)motivos.push('sol sin el signo esperado');if(fuera/utiles>.01)motivos.push('energía guardada imposible')
  return {horas,guardada:b,capacidad,potencia,tamanos:cap.size,calidad:{filas,malas,repetidas,cubre,negativas:neg/utiles,fuera:fuera/utiles},motivos}
}
// La generación es negativa en el archivo.
function evaluar(casa){
  const o={A:[],B:[],C:[],primeraA:[],inicio:[],mes:[]},K=casa.capacidad;let sinDatos=0
  for(let d=0;d*24+CORTE<HORAS;d++){const u=d*24+7*d%24;if(u+CORTE>HORAS)break;const h=casa.horas.slice(u,u+CORTE),q=casa.guardada[u];if(h.some(x=>!x)||!Number.isFinite(q)){sinDatos++;continue}
    const ini=Math.min(100,Math.max(0,100*q/K)),c=(inicial,umbral)=>Reserva.corte({...Reserva.BASE,capacidad:K,potencia:casa.potencia,inicial,umbral},h),a=c(ini,0),b=c(ini,30),r=c(Math.max(30,ini),30),t=x=>x.primeraImprescindible??CORTE
    o.A.push(t(a));o.B.push(t(b));o.C.push(t(r));o.primeraA.push(a.primera??CORTE);o.inicio.push(ini);o.mes.push(new Date(Date.UTC(2018,0,1)+u*36e5).getUTCMonth()+1)}
  if(!o.A.length)return null;const sel=m=>o.B.filter((_,i)=>m.includes(o.mes[i])),inv=sel([6,7,8]),ver=sel([1,2,12]),e=casa.horas.filter(Boolean)
  return {cortes:o.A.length,sinDatos,medianaHastaFalta:mediana(o.primeraA),A:media(o.A),B:media(o.B),C:media(o.C),invierno:inv.length?media(inv):null,verano:ver.length?media(ver):null,inicioMediano:mediana(o.inicio),inicioBajo30:o.inicio.filter(x=>x<30).length/o.inicio.length,aguantan24:o.C.filter(x=>x>=24).length/o.C.length,consumoDia_kWh:24*media(e.map(x=>x[1])),solDia_kWh:24*media(e.map(x=>x[0]))}
}
function juzgar(l){
  const v=l.filter(x=>!x.motivos.length&&x.r).map(x=>x.r),s=v.length>=60,p=f=>v.filter(f).length/v.length,m=f=>mediana(v.map(f)),V1=m(x=>x.medianaHastaFalta),V2=p(x=>x.B>x.A),V3=m(x=>x.B/x.A-1),V4=m(x=>x.C-x.B),V5=p(x=>x.invierno<x.verano)
  return {casas:l.length,juzgadas:v.length,medidas:{V1,V2,V3,V4,V5},medianas:{A:m(x=>x.A),B:m(x=>x.B),C:m(x=>x.C),inicio:m(x=>x.inicioMediano),inicioBajo30:m(x=>x.inicioBajo30),aguantan24:m(x=>x.aguantan24),consumoDia_kWh:m(x=>x.consumoDia_kWh),solDia_kWh:m(x=>x.solDia_kWh)},V1:s?V1<24:null,V2:s?V2>=.9:null,V3:s?V3>=.26&&V3<=.78:null,V4:s?V4>=3:null,V5:s?V5>=.9:null}
}
module.exports={leer,evaluar,juzgar,CORTE,HORAS,INICIO}
