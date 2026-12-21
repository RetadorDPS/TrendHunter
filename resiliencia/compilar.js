'use strict'
const fs=require('node:fs'),path=require('node:path')
const {completo}=require('./investigar')
const leer=src=>fs.readFileSync(path.join(__dirname,src),'utf8')
function insertarJS(html,dir){
  return html.replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>\n'+leer(dir+src)+'\n</script>')
}
function incrustar(dir){
  const html=insertarJS(leer(dir+'index.html'),dir)
  return html.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
}
function generar(){
  const demo=completo()
  delete demo.p.datos
  return insertarJS(leer('plantilla.html'),'')
    .replace('@@TMY@@',()=>leer('tmy.json').trim())
    .replace('@@DEMO@@',()=>JSON.stringify(demo))
    .replace('@@ENERGIA@@',()=>incrustar('../energia/'))
    .replace('@@VUELO@@',()=>incrustar('../estacion/'))
}
if(require.main===module)fs.writeFileSync(path.join(__dirname,'../Genesis-04.html'),generar())
module.exports=generar
