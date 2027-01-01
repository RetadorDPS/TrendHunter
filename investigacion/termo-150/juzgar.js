'use strict'
// W1 a W4 de PROTOCOLO_B3.md, adendas 4 y 5. Uso: node juzgar.js Exp3_2-CoolDown_Init50_Amb20.csv → resumen.json
const M=require('../../termica/modelo'),F=require('../../termica/fuga'),{archivo}=require('./leer'),K0=M.KELVIN,V=.15,D=.45,SHA='e34c3cae13cd4acb5ab3d86e0af8e396ab74a86c903aa79e02144561faf5af57'
// Área de círculo de diámetro 1 entre dos alturas medidas desde arriba.
const seg=y=>{const a=Math.acos(1-2*Math.min(1,Math.max(0,y)));return (a-Math.sin(a)*Math.cos(a))/4}
function pesos(modo='franjas'){const b=modo==='franjas'?Array.from({length:10},(_,i)=>i/9):[0,...Array.from({length:8},(_,i)=>(i+.5)/8),1],w=b.slice(1).map((y,i)=>seg(y)-seg(b[i])),s=w.reduce((a,x)=>a+x);return w.map(x=>x/s)}
const media=(b,w)=>b&&b.every(v=>v!==null)?b.reduce((a,v,i)=>a+v*w[i],0):null
function preparar(r,w){
  const s=r.serie.map(x=>({t:x.t_s,T:media(x.b0,w),amb:x.amb,b0:x.b0}));let huecosAmbiente=0
  s.forEach((x,i)=>{if(x.amb===null){huecosAmbiente++;let a=i,b=i;while(a>=0&&s[a].amb===null)a--;while(b<s.length&&s[b].amb===null)b++;const p=s[a]??s[b],q=s[b]??s[a];x.rell=p===q?p.amb:p.amb+(q.amb-p.amb)*(x.t-p.t)/(q.t-p.t)}});for(const x of s)x.amb??=x.rell;return {s,huecosAmbiente}
}
// Fuga relativa (1/s) entre dos tramos válidos. Exige que no falte ninguno en medio.
function medir(s,i,j){let I=0;for(let k=i;k<=j;k++){if(s[k].T===null)throw Error('Falta una lectura dentro del tramo de medida');if(k>i)I+=((s[k].T-s[k].amb)+(s[k-1].T-s[k-1].amb))/2*(s[k].t-s[k-1].t)}return (s[i].T-s[j].T)/I}
function predecir(s,i,k){let T=s[i].T;const o=[{t:s[i].t,T}];for(let n=i+1;n<s.length;n++){const a=(s[n].amb+s[n-1].amb)/2,dt=s[n].t-s[n-1].t;T=a+(T-a)*Math.exp(-k*dt);o.push({t:s[n].t,T})}return o}
function juzgar(r,{modo='franjas',diametro=D}={}){
  const {s,huecosAmbiente}=preparar(r,pesos(modo)),fin=s.length-1,i1=Math.round(fin/3),i2=Math.round(2*fin/3);let a=0,z=fin;while(s[a].T===null)a++;while(s[z].T===null)z--
  const k1=medir(s,a,i1),k3=medir(s,i2,z),p=predecir(s,i1,k1),recta=(s[a].T-s[i1].T)/(s[i1].t-s[a].t),err=s.slice(i1+1).map((x,n)=>x.T===null?null:{t_h:x.t/3600,modelo:p[n+1].T-x.T,recta:s[i1].T-recta*(x.t-s[i1].t)-x.T}).filter(Boolean),peor=k=>err.reduce((m,x)=>Math.abs(x[k])>Math.abs(m[k])?x:m)
  const capas=s.filter(x=>x.b0&&x.b0[0]!==null&&x.b0[8]!==null).map(x=>({t_h:x.t/3600,d:x.b0[0]-x.b0[8]})),w3=capas.reduce((m,x)=>Math.abs(x.d)>Math.abs(m.d)?x:m)
  const medioAmb=(i,j)=>{let n=0;for(let k=i;k<=j;k++)n+=s[k].amb;return n/(j-i+1)},Ta=medioAmb(a,i1),C=M.agua(s[a].T+K0).rho*V*M.agua((s[a].T+Ta)/2+K0).cp,UA=k1*C
  const fuga=d=>{const x=F.estimar({volumen_m3:V,diametro_m:d,inicio_K:s[a].b0[0]+K0,fin_K:s[i1].b0[0]+K0,Tamb_K:Ta+K0,duracion_s:s[i1].t-s[a].t,sonda:'arriba'});return {diametro_m:d,central_W_K:x.fuga_W_K,rango_W_K:x.rango_W_K,contiene:UA>=x.rango_W_K[0]&&UA<=x.rango_W_K[1]}},f=fuga(diametro),W=peor('modelo')
  return {corte_h:[s[a].t/3600,s[i1].t/3600,s[i2].t/3600,s[z].t/3600],C_J_K:C,fuga:{primerTercio_W_K:UA,ultimoTercio_W_K:k3*C,tau_h:1/k1/3600},temperaturas:{inicio_C:s[a].T,finPrimerTercio_C:s[i1].T,final_C:s[z].T,ambiente_C:[Ta,medioAmb(i2,z)]},huecosAmbiente,tramosJuzgados:err.length,tramosSinAgua:s.filter(x=>x.T===null).length,
    W1:{errorMaximo_K:W.modelo,a_las_h:W.t_h,errorFinal_K:err.at(-1).modelo,controlRecta_K:peor('recta').recta,cumple:Math.abs(W.modelo)<=1.5},W2:{cambio:k3/k1-1,cumple:Math.abs(k3/k1-1)<.1},W3:{diferenciaMaxima_K:w3.d,a_las_h:w3.t_h,inicial_K:capas[0].d,final_K:capas.at(-1).d,cumple:Math.abs(w3.d)<=3},W4:{fuga_W_K:UA,...f,otros:[.4,.5].map(fuga),cumple:f.contiene}}
}
// Comprobación de representatividad: el bus 0 frente a los otros dos a la misma altura o en su conjunto.
function otros(r){const w=pesos(),l=r.serie.filter(x=>x.b0&&media(x.b0,w)!==null),m=l.filter(x=>media(x.b1,w)!==null).map(x=>media(x.b1,w)-media(x.b0,w)),b7=l.filter(x=>x.b7.every(v=>v!==null)).map(x=>Math.max(...x.b7)-Math.min(...x.b7)),q=l=>l.length?{tramos:l.length,min:Math.min(...l),max:Math.max(...l),media:l.reduce((a,b)=>a+b)/l.length}:null;return {bus1MenosBus0_K:q(m),repartoBus7_K:q(b7)}}
if(require.main===module)(async()=>{
  const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),f=process.argv[2],h=createHash('sha256').update(fs.readFileSync(f)).digest('hex');if(h!==SHA)throw Error('No es el archivo registrado')
  const r=await archivo(f),j=juzgar(r),{serie,...cal}=r,red=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(6):v,w=pesos(),horaria=serie.filter((_,i)=>i%6===0).map(x=>[x.t_s/3600,media(x.b0,w),x.b0?.[0]??null,x.b0?.[8]??null,x.amb])
  const d={fuente:'van Schalkwyk, Engelbrecht y Booysen, Mendeley Data ddmv4w434g v1, CC BY 4.0',doi:'10.17632/ddmv4w434g.1',sha256:h,calidad:cal,...j,sensibilidad:{sondasEnLaPared:(({W1,W2,W4})=>({W1,W2,W4}))(juzgar(r,{modo:'pared'}))},representatividad:otros(r),columnas:'[h, media °C, arriba °C, abajo °C, ambiente °C]',horaria}
  fs.writeFileSync(path.join(__dirname,'resumen.json'),JSON.stringify(d,red)+'\n');const {horaria:_,...v}=d;console.log(JSON.stringify(v,red,1))
})().catch(e=>{console.error(e.message);process.exit(1)})
module.exports={pesos,preparar,medir,predecir,juzgar,otros}
