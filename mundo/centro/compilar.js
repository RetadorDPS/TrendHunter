'use strict'
// Une fuentes y librería en un único HTML portátil. Sin red ni dependencias al compilar.
const fs=require('node:fs'),path=require('node:path')
const leer=n=>fs.readFileSync(path.join(__dirname,n),'utf8')
const enlaces=[['genesis-06.html','Experimentos 06',' data-v06'],['termica.html','Térmica','']]
function construir({web=false,modulos=[]}={}){
  const e=enlaces.filter(([a])=>web?a==='genesis-06.html'||modulos.includes(a):a==='genesis-06.html')
    .map(([a,t,x])=>'<a href="'+(web?a:'Genesis-06.html')+'"'+(web?x:'')+'>'+t+'</a>').join('')
  return leer('plantilla.html').replace('@@CSS@@',()=>leer('estilo.css')).replace('@@ENLACES@@',()=>e)
    .replace('@@MEDICIONES@@',()=>JSON.stringify(JSON.parse(leer('mediciones.json'))))
    .replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script>\n'+leer(p)+'\n</script>')
}
if(require.main===module){
  const raiz=path.join(__dirname,'../..'),web=path.join(raiz,'publico')
  fs.writeFileSync(path.join(raiz,'Genesis-07.html'),construir());fs.mkdirSync(web,{recursive:true})
  const termica=path.join(raiz,'termica/index.html'),modulos=fs.existsSync(path.join(web,'termica.html'))?['termica.html']:[]
  fs.writeFileSync(path.join(web,'index.html'),construir({web:true,modulos}));fs.copyFileSync(path.join(raiz,'Genesis-06.html'),path.join(web,'genesis-06.html'))
  void termica;console.log('Genesis-07.html y publico/')
}
module.exports=construir
