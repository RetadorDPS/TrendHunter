'use strict'
// Adaptador de transporte de B3, adenda 7. No altera mediciones ni el juez.
// Los originales quedan fuera del repositorio. Salida: medianas y sumas a 10 min,
// exactamente el producto del lector de B; no se guardan las muestras originales.
const fs=require('node:fs'),path=require('node:path'),readline=require('node:readline')
const {createHash}=require('node:crypto')
const {leer,VERSION}=require('../../termo-150/leer')
const E=require('../../termo-150/ensayos.json')
const DAY=86400
function reloj(s){
  if(/^\d\d\/\d\d\/\d{4} \d\d:\d\d$/.test(s)||/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(s))return {text:s,formato:'fecha-original'}
  let m=/^(\d{4})\/(\d\d)\/(\d\d) (\d\d):(\d\d)$/.exec(s)
  if(m)return {text:m[1]+'-'+m[2]+'-'+m[3]+'T'+m[4]+':'+m[5]+':00',formato:'fecha-aaaa-mm-dd-minuto'}
  m=/^(\d\d):(\d\d):(\d\d)(?: (AM|PM))?$/.exec(s)
  if(!m)throw Error('Fecha sin regla registrada: '+s)
  let h=+m[1],mi=+m[2],se=+m[3]
  if(mi>=60||se>=60||(m[4]?(h<1||h>12):h>=24))throw Error('Hora inválida: '+s)
  if(m[4])h=h%12+(m[4]==='PM'?12:0)
  return {seg:h*3600+mi*60+se,formato:m[4]?'hora-12h':'hora-24h'}
}
async function* normalizar(iter,log){
  let n=0,ancho=0,prev=null,dias=0
  for await(const l of iter){
    if(!l.trim())continue
    const f=l.split(',')
    if(n===0){ancho=f.length;yield l;n++;continue}
    if(f.length!==ancho)throw Error('Fila de ancho inesperado '+n)
    if(n===1&&f[0]==='YYYY-MM-DDTHH:mm:ss'&&f.slice(1).every(x=>x.trim()&&!/^-?\d+(\.\d+)?$/.test(x.trim()))){log.filasUnidad++;n++;continue}
    const t=reloj(f[0]);log.formatos[t.formato]=(log.formatos[t.formato]||0)+1
    if(t.seg!==undefined){
      if(prev!==null&&t.seg<prev){if(prev-t.seg>DAY/2){dias++;log.rollovers++}else throw Error('Hora sin fecha retrocede: '+f[0])}
      prev=t.seg
      // Ancla sintética: solo importa tiempo relativo, NO representa la fecha medida.
      f[0]=new Date(Date.UTC(2000,0,1)+(dias*DAY+t.seg)*1000).toISOString().slice(0,19)
    }else f[0]=t.text
    n++;yield f.join(',')
  }
}
function hash(f){return new Promise((ok,mal)=>{const h=createHash('sha256');fs.createReadStream(f).on('data',x=>h.update(x)).on('error',mal).on('end',()=>ok(h.digest('hex')))})}
function nuevoLog(){return {formatos:{},rollovers:0,filasUnidad:0}}
async function preparar(dir,out){
  fs.mkdirSync(out,{recursive:true})
  for(const [i,e] of E.archivos.entries()){
    const f=path.join(dir,e.nombre)
    if(fs.statSync(f).size!==e.bytes||await hash(f)!==e.sha256)throw Error('Tamaño o huella no coincide: '+e.nombre)
    const log=nuevoLog(),l=await leer(normalizar(readline.createInterface({input:fs.createReadStream(f),crlfDelay:Infinity}),log))
    const {serie,...calidad}=l
    // J.preparar y ensayo requieren únicamente estos cuatro campos; los otros
    // buses no participan en el juicio H1-H4. No se redondean los números.
    const compacta=serie.map(x=>({t_s:x.t_s,b0:x.b0,amb:x.amb,Wh:x.Wh}))
    const d={formato:'genesis.termo-calentar-mediana/v1',fuente:E.fuente,doi:E.doi,origen:e,lector:VERSION,normalizacion:log,lectura:{...calidad,serie:compacta}}
    fs.writeFileSync(path.join(out,'ensayo-'+(i+1)+'.json'),JSON.stringify(d)+'\n')
  }
}
if(require.main===module)preparar(process.argv[2],process.argv[3]).catch(e=>{console.error(e.message);process.exit(1)})
module.exports={reloj,normalizar,nuevoLog,preparar}
