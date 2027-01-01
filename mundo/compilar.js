'use strict'
const fs=require('node:fs'),path=require('node:path')
const leer=n=>fs.readFileSync(path.join(__dirname,n),'utf8')
function construir(){
  const anterior=leer('../Genesis-04.html')
    .replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  return leer('plantilla.html')
    .replace('@@CSS@@',()=>leer('estilo.css'))
    .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,p)=>'<script>\n'+leer(p)+'\n</script>')
    .replace('@@ANTERIOR@@',()=>anterior)
}
if(require.main===module)fs.writeFileSync(path.join(__dirname,'../Genesis-06.html'),construir())
module.exports=construir
