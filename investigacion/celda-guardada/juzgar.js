'use strict'
// Cuánta capacidad pierden celdas guardadas a distinta carga y temperatura. Criterios en PROTOCOLO_G09.md, parte 10.
// Uso: node juzgar.js → trae por tramos lo que falte y escribe resumen.json
const PLAN=[['25degC',30,'RPT_26022020','_RPT_18022022'],['25degC',50,'RPT_07032020','RPT_25022022','RPT_07042021'],['25degC',90,'RPT_07032020','RPT_21022022'],['25degC',95,'RPT_07032020','RPT_21022022'],['25degC',100,'RPT_26022020','RPT_26042021'],['45degC',50,'RPT_26022020','_RPT_18022022'],['45degC',95,'RPT_26022020','RPT_18022022']]
const CAMPOS=['Step','Status','ProgTime','Voltage','Current','AhAccu','WhAccu','Procedure'],ALTA=4.05,BAJA=2.51,UNIDADES={s:3600,min:60,h:1},fecha=c=>{const m=/(\d\d)(\d\d)(\d{4})$/.exec(c);return m[3]+'-'+m[2]+'-'+m[1]},mediana=x=>{const a=[...x].sort((p,q)=>p-q),n=a.length;return n%2?a[n>>1]:(a[n/2-1]+a[n/2])/2}
// Primera descarga completa. Devuelve null si no hay. El contador del aparato se comprueba integrando la corriente.
function capacidad(d){
  const n=d.Voltage.length;let a=0;for(let i=1;i<=n;i++){
    if(i<n&&d.Step[i]===d.Step[a]&&d.Procedure[i]===d.Procedure[a])continue;let k=[];for(let j=a;j<i;j++)if(d.Status[j].trim()==='DCH')k.push(j);a=i;if(k.length<100)continue
    const u=k.at(-1),vi=d.Voltage[k[0]],A=mediana(k.map(j=>Math.abs(d.Current[j])));if(vi<ALTA||d.Voltage[u]>BAJA||A<1.6||A>1.8)continue
    // La primera y la última fila de cada tramo llegan sin contador: se mide entre la primera y la última que lo tienen.
    const c=k.filter(j=>Number.isFinite(d.AhAccu[j]));if(c.length<k.length-4)continue;k=c;const z=k.at(-1)
    let q=0,w=0;for(let j=1;j<k.length;j++){const [x,y]=[k[j-1],k[j]],dt=d.ProgTime[y]-d.ProgTime[x];if(!(dt>=0))throw Error('El tiempo retrocede');q+=(Math.abs(d.Current[x])+Math.abs(d.Current[y]))/2*dt;w+=(Math.abs(d.Current[x]*d.Voltage[x])+Math.abs(d.Current[y]*d.Voltage[y]))/2*dt}
    const Ah=Math.abs(d.AhAccu[z]-d.AhAccu[k[0]]),[unidad,difiere,div]=Object.entries(UNIDADES).map(([t,v])=>[t,Math.abs(q/v/Ah-1),v]).sort((x,y)=>x[1]-y[1])[0];return {Ah,Wh:w/div,difiere,unidad,corriente_A:A,inicio_V:vi,muestras:k.length,programa:d.Procedure[u].trim()}
  }
  return null
}
function juzgar(e){
  const dias=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5),serie=(T,q,fin)=>{const p=PLAN.find(x=>x[0]===T&&x[1]===q),v=c=>e.filter(x=>x.T===T&&x.carga===q&&x.fecha===fecha(c)&&x.difiere<=.01),f=p[fin];const r=v(p[2]).flatMap(a=>{const b=v(f).find(x=>x.celda===a.celda);return b?[{celda:a.celda,Ah:[a.Ah,b.Ah],pierde:1-b.Ah/a.Ah}]:[]});return r.length<2?null:{T,carga:q,dias:dias(fecha(p[2]),fecha(f)),celdas:r,pierde:mediana(r.map(x=>x.pierde)),porAnio:mediana(r.map(x=>x.pierde))/dias(fecha(p[2]),fecha(f))*365.25}}
  const c={};for(const p of PLAN)c[parseInt(p[0])+'/'+p[1]]=serie(p[0],p[1],3);const corta=serie('25degC',50,4),m=x=>x.celdas.map(y=>y.pierde),mas=(a,b)=>a&&b?Math.min(...m(a))>Math.max(...m(b)):null,a=c['25/50'],l=c['25/95'],h=c['45/50']
  return {condiciones:c,corta50:corta,diferencia_95_50:a&&l?l.pierde-a.pierde:null,K1:mas(l,a),K2:mas(c['25/100'],corta),K3:a&&h&&a.pierde>0?h.pierde>=2*a.pierde:null,K4:l?l.porAnio<=.024:null,K5:a&&l?l.pierde-a.pierde<=.05:null}
}
if(require.main===module)(async()=>{
  const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),F=require('../datos/fuentes'),{leerMat}=require('../datos/mat5'),ficha=F.leerFichas().find(x=>x.id==='guardar-llena'),red=new F.Red({hosts:['zenodo.org']});if(!ficha.protocolo?.commit)throw Error('Falta registrar el protocolo')
  const dir=path.join(new F.Gestor({red}).cache,'fuentes',ficha.id),f=F.deRed(red,ficha.archivos[0],{avisar:console.error}),ij=path.join(dir,'indice.json');fs.mkdirSync(dir,{recursive:true});if(!fs.existsSync(ij))fs.writeFileSync(ij,JSON.stringify(await F.indiceZip(f)));const ix=JSON.parse(fs.readFileSync(ij)),o=[],sin=[]
  for(const [T,q,...cs] of PLAN)for(const c of cs){const es=ix.filter(e=>e.nombre.startsWith(T+'/Storage_'+q+'per_'+T+'/'+c+'/')&&e.nombre.endsWith('.mat')&&!(q===100&&!/Cell61[678]/.test(e.nombre)));if(!es.length)throw Error('No están: '+T+' '+q+' '+c);const r=e=>path.join(dir,e.nombre.replace(/\//g,'+')),faltan=es.filter(e=>!fs.existsSync(r(e)));if(faltan.length){const b=await F.bloque(f,faltan);for(const e of faltan)fs.writeFileSync(r(e),await F.entradaZip(b,e))}
    for(const e of es){const b=fs.readFileSync(r(e)),k=capacidad(leerMat(b,CAMPOS).data),x={T,carga:q,celda:+/Cell(\d+)/.exec(e.nombre)[1],fecha:fecha(c),archivo:e.nombre,sha256:createHash('sha256').update(b).digest('hex')};k?o.push({...x,...k}):sin.push(x)}}
  const red5=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(5):v,d={fuente:'Kuzhiyil y otros, WMG, Zenodo 14577286, CC BY 4.0',doi:'10.5281/zenodo.14577286',protocolo:{archivo:'investigacion/PROTOCOLO_G09.md, parte 10',commit:ficha.protocolo.commit},...juzgar(o),sinDescarga:sin,ensayos:o};fs.writeFileSync(path.join(__dirname,'resumen.json'),JSON.stringify(d,red5,1)+'\n')
  console.table(Object.entries(d.condiciones).concat([['corta 50',d.corta50]]).map(([k,x])=>x?{k,dias:x.dias,pierde:x.celdas.map(y=>(100*y.pierde).toFixed(2)).join(' '),porAnio:(100*x.porAnio).toFixed(2)}:{k}));console.log({K1:d.K1,K2:d.K2,K3:d.K3,K4:d.K4,K5:d.K5,dif:d.diferencia_95_50,sin:sin.map(x=>x.archivo),peor:Math.max(...o.map(x=>x.difiere)),unidades:[...new Set(o.map(x=>x.unidad))],Ah0:o.slice(0,3).map(x=>x.Ah),n:o.length,leido:f.usados});ficha.leido_B=(ficha.leido_B||0)+f.usados;ficha.estado='evaluado';ficha.detalle=o.length+' ensayos sueltos de 2.340, leídos por tramos y comprobados con el CRC del ZIP. El archivo completo no se bajó';F.guardarFicha(ficha)
})().catch(e=>{console.error(e);process.exit(1)})
module.exports={capacidad,juzgar,PLAN,fecha}
