'use strict'
// Lector mínimo de hojas de cálculo .xlsx, con los límites de ZIP de fuentes.js. Solo valores: ni fórmulas, ni estilos, ni enlaces externos.
const {deDisco,indiceZip,entradaZip}=require('./fuentes'),sin=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&#(x?)([0-9a-f]+);/gi,(_,x,n)=>String.fromCodePoint(parseInt(n,x?16:10))).replace(/&amp;/g,'&')
const columna=r=>{let n=0;for(const c of r){const k=c.charCodeAt(0);if(k<65)break;n=n*26+k-64}return n-1},texto=x=>[...x.matchAll(/<t(?:\s[^>]*)?>([^<]*)<\/t>/g)].map(m=>sin(m[1])).join('')
async function abrir(ruta){
  const d=deDisco(ruta),l=await indiceZip(d),e=n=>l.find(x=>x.nombre===n),lee=async n=>{const x=e(n);if(!x)throw Error('Falta '+n+' en la hoja de cálculo');return (await entradaZip(d,x)).toString()},libro=await lee('xl/workbook.xml'),rel=new Map([...(await lee('xl/_rels/workbook.xml.rels')).matchAll(/<Relationship\s([^>]+)>/g)].map(m=>[/Id="([^"]+)"/.exec(m[1])[1],/Target="([^"]+)"/.exec(m[1])[1]]))
  const hojas=new Map([...libro.matchAll(/<sheet\s([^>]+)>/g)].map(m=>[sin(/name="([^"]+)"/.exec(m[1])[1]),'xl/'+rel.get(/r:id="([^"]+)"/.exec(m[1])[1]).replace(/^\/?xl\//,'')]));let c=null
  return {hojas:[...hojas.keys()],async *filas(nombre,max=Infinity){
    if(!hojas.has(nombre))throw Error('No hay hoja '+nombre);c??=e('xl/sharedStrings.xml')?[...(await lee('xl/sharedStrings.xml')).matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m=>texto(m[1])):[];const x=await lee(hojas.get(nombre));let n=0
    for(const f of x.matchAll(/<row\s([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)){if(n++>=max)return;const o=[];for(const m of (f[2]||'').matchAll(/<c\s([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)){const k=columna(/r="([A-Z]+)/.exec(m[1])[1]),t=/t="([^"]+)"/.exec(m[1])?.[1],v=/<v>([^<]*)<\/v>/.exec(m[2]||'')?.[1];o[k]=t==='inlineStr'?texto(m[2]):v===undefined?null:t==='s'?c[+v]:t==='str'?sin(v):Number(v)}yield Array.from(o,x=>x??null)}
  }}
}
module.exports={abrir}
