'use strict'
// Enfriamiento de un termo horizontal de 150 L. Mendeley Data ddmv4w434g. Reglas en PROTOCOLO_B3.md, adenda 5.
const fs=require('node:fs'),readline=require('node:readline'),VERSION='termo-1.0',NUM=/^-?\d+(\.\d+)?$/,DIA=86400,TRAMO_s=600
const numero=s=>{s=s.trim();if(!NUM.test(s))return null;const v=+s;return v>-50&&v<85?v:null}
function tiempo(s){let m=/^(\d\d)\/(\d\d)\/(\d{4}) (\d\d):(\d\d)$/.exec(s);if(m)return Date.UTC(+m[3],m[2]-1,+m[1],+m[4],+m[5])/1000;m=/^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)/.exec(s);if(m)return Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5],+m[6])/1000;throw Error('Fecha ilegible: '+s)}
const mediana=l=>{if(!l.length)return null;l.sort((a,b)=>a-b);const n=l.length>>1;return l.length%2?l[n]:(l[n-1]+l[n])/2}
// Filas → medianas de 10 min. Cada columna se agrupa por separado; con menos de la mitad de lecturas válidas el tramo queda vacío.
async function leer(lineas){
  let h=null,ant=null,t0=null,ult=null,n=0,malas=0,saltos=0,agua_mL=0,eventos=0,energia=0;const tramos=[],c={}
  for await(const l of lineas){
    if(!h){h=l.replace(/^\uFEFF/,'').trim().split(',');const i=k=>{const j=h.indexOf(k);if(j<0)throw Error('Falta la columna '+k);return j};c.amb=[i('ChamberTemp1'),i('ChamberTemp2')];c.agua=i('WaterConsumed');c.calor=i('PowerConsumed');c.cal=i('GeyserHeatingFlag');for(const b of [0,1,7])c['b'+b]=Array.from({length:b===7?8:9},(_,k)=>i('B'+b+'-T'+k));continue}
    if(!l.trim())continue;const f=l.split(',');if(f.length!==h.length)throw Error('Fila '+n+' con '+f.length+' columnas');let t=tiempo(f[0])
    // Salto de un día en una sola fila: se compara con la última hora buena.
    if(ult!==null&&Math.abs(t-ult)>DIA/2){saltos++;t-=Math.round((t-ult)/DIA)*DIA}if(ult!==null&&t<ult-60)throw Error('El tiempo retrocede en la fila '+n)
    t0??=t;ult=Math.max(t,ult??t);n++;const a=numero(f[c.agua]);if(a>0){agua_mL+=a;eventos++}if(numero(f[c.calor])>0||numero(f[c.cal])>0)energia++
    const k=Math.floor((t-t0)/TRAMO_s),x=tramos[k]??={n:0,v:{},Wh:0,sinWh:0};x.n++;const w=numero(f[c.calor]);if(w===null||w<0)x.sinWh++;else x.Wh+=w;for(const [g,cols] of [['amb',c.amb],['b0',c.b0],['b1',c.b1],['b7',c.b7]])cols.forEach((j,q)=>{const v=numero(f[j]),l=(x.v[g]??=cols.map(()=>[]))[q];if(v===null)malas++;else l.push(v)})
  }
  const serie=[],tipico=mediana(tramos.filter(Boolean).map(x=>x.n));for(let k=0;k<tramos.length;k++){const x=tramos[k];if(!x||x.n<tipico/2){serie.push({t_s:(k+.5)*TRAMO_s,b0:null,amb:null,Wh:null});continue}const m=g=>x.v[g].map(l=>l.length>=x.n/2?mediana(l):null),amb=m('amb').filter(v=>v!==null);serie.push({t_s:(k+.5)*TRAMO_s,Wh:x.sinWh>x.n/10?null:x.Wh,amb:amb.length?amb.reduce((a,b)=>a+b)/amb.length:null,b0:m('b0'),b1:m('b1'),b7:m('b7')})}
  return {version:VERSION,filas:n,lecturasInvalidas:malas,saltosDeFecha:saltos,duracion_h:(ult-t0)/3600,agua_mL,eventosAgua:eventos,filasConCalentador:energia,serie}
}
const archivo=r=>leer(readline.createInterface({input:fs.createReadStream(r),crlfDelay:Infinity}))
module.exports={VERSION,TRAMO_s,numero,tiempo,leer,archivo}
