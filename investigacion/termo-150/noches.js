'use strict'
// Adenda 6 de PROTOCOLO_B3.md: cuánto hay que esperar para medir la fuga con un solo termómetro. Uso: node noches.js archivo.csv
const M=require('../../termica/modelo'),F=require('../../termica/fuga'),J=require('./juzgar'),{archivo}=require('./leer'),K0=M.KELVIN
const mediana=l=>{const a=[...l].sort((x,y)=>x-y),n=a.length>>1;return a.length?(a.length%2?a[n]:(a[n-1]+a[n])/2):null}
function ventanas(r){
  const j=J.juzgar(r),UA=j.fuga.primerTercio_W_K,{s}=J.preparar(r,J.pesos()),a=s.findIndex(x=>x.T!==null),o=[]
  for(const dura of [8,12,24])for(let h=0;h+dura<=120;h+=6){
    const p=a+h*6,q=p+dura*6,x={dura,inicia_h:h};o.push(x);if(!s[p]?.b0||!s[q]?.b0||s[p].T===null||s[q].T===null){x.sinDato=true;continue}
    let amb=0;for(let k=p;k<=q;k++)amb+=s[k].amb;amb/=q-p+1;Object.assign(x,{agua_C:s[p].b0[0],baja_C:s[p].b0[0]-s[q].b0[0]})
    try{const e=F.estimar({volumen_m3:.15,diametro_m:.45,inicio_K:s[p].b0[0]+K0,fin_K:s[q].b0[0]+K0,Tamb_K:amb+K0,duracion_s:dura*3600,sonda:'arriba'});Object.assign(x,{central:e.fuga_W_K,rango:e.rango_W_K,error:e.fuga_W_K/UA-1,contiene:UA>=e.rango_W_K[0]&&UA<=e.rango_W_K[1]})}catch(e){x.rechazo=e.message}
  }
  const de=d=>o.filter(x=>x.dura===d&&x.central),err=d=>mediana(de(d).map(x=>Math.abs(x.error))),doce=de(12),pronto=mediana(doce.filter(x=>x.inicia_h<12).map(x=>x.central)),tarde=mediana(doce.filter(x=>x.inicia_h>=12).map(x=>x.central))
  return {fuga_W_K:UA,ventanas:o,resumen:Object.fromEntries([8,12,24].map(d=>[d,{aceptadas:de(d).length,rechazadas:o.filter(x=>x.dura===d&&x.rechazo).length,sinDato:o.filter(x=>x.dura===d&&x.sinDato).length,contienen:de(d).filter(x=>x.contiene).length,errorMediano:err(d)}])),primeras12h:pronto,despues:tarde,
    veredictos:{N1:doce.filter(x=>x.contiene).length>=.9*doce.length,N2:err(12)<=.15,N3:err(24)<err(8),N4:pronto>tarde}}
}
if(require.main===module)archivo(process.argv[2]).then(r=>{const d=ventanas(r),red=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(4):v;require('node:fs').writeFileSync(require('node:path').join(__dirname,'noches.json'),JSON.stringify(d,red)+'\n');console.table(d.ventanas.map(x=>({d:x.dura,h:x.inicia_h,agua:x.agua_C,baja:x.baja_C?.toFixed(2),central:x.central?.toFixed(2),rango:x.rango?.map(v=>v.toFixed(2)).join('–'),ok:x.contiene,no:x.rechazo?.slice(0,30)})));console.log(JSON.stringify({...d,ventanas:undefined},red,1))})
module.exports={ventanas}
