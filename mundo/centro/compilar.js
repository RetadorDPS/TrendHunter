'use strict'
// Une fuentes y librería en un único HTML portátil. Sin red ni dependencias al compilar.
const fs=require('node:fs'),path=require('node:path')
const leer=n=>fs.readFileSync(path.join(__dirname,n),'utf8')
const enlaces=[['genesis-06.html','Experimentos 06',' data-v06'],['termica.html','Laboratorio térmico','']]
function construir({web=false,modulos=[]}={}){
  const e=enlaces.filter(([a])=>web?a==='genesis-06.html'||modulos.includes(a):a==='genesis-06.html')
    .map(([a,t,x])=>'<a href="'+(web?a:'Genesis-06.html')+'"'+(web?x:'')+'>'+t+'</a>').join('')
  const b=web&&modulos.includes('termica.html')?'<h2>Otros laboratorios</h2><div class="lista"><a class="ficha" href="termica.html"><b>Laboratorio térmico</b><span>¿Cuánto calor ahorra aislar un depósito? Campaña por reglas con hipótesis que se refutan. Sin validación externa.</span></a><a class="ficha" href="genesis-06.html"><b>Experimentos 06</b><span>Apagón doméstico, órbitas, energía y cuaderno de ensayos.</span></a></div>':''
  return leer('plantilla.html').replace('@@LABORATORIOS@@',()=>b).replace('@@CSS@@',()=>leer('estilo.css')).replace('@@ENLACES@@',()=>e)
    .replace('@@MEDICIONES@@',()=>JSON.stringify(JSON.parse(leer('mediciones.json'))))
    .replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script>\n'+leer(p)+'\n</script>')
}
if(require.main===module){
  const raiz=path.join(__dirname,'../..'),web=path.join(raiz,'publico')
  fs.writeFileSync(path.join(raiz,'Genesis-07.html'),construir());fs.mkdirSync(web,{recursive:true})
  // Módulo de la sesión B: se copia tal cual, sin editarlo.
  const termica=path.join(raiz,'termica/Genesis-termica-01.html'),modulos=fs.existsSync(termica)?['termica.html']:[]
  if(modulos.length)fs.copyFileSync(termica,path.join(web,'termica.html'))
  fs.writeFileSync(path.join(web,'index.html'),construir({web:true,modulos}));fs.copyFileSync(path.join(raiz,'Genesis-06.html'),path.join(web,'genesis-06.html'))
  console.log('Genesis-07.html y publico/')
}
module.exports=construir
