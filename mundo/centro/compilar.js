'use strict'
// Une fuentes y librería en un único HTML portátil. Sin red ni dependencias al compilar.
const fs=require('node:fs'),path=require('node:path')
const leer=n=>fs.readFileSync(path.join(__dirname,n),'utf8')
// Módulos de la sesión B, copiados tal cual. Se usan dentro del mundo y siguen como archivo independiente.
const modulos=[
  {clave:'termica',archivo:'termica.html',origen:'termica/Genesis-termica-02.html',titulo:'Laboratorio térmico suelto',texto:'El mismo módulo que se abre en el campus, sin la escena.'},
  {clave:'investigacion',archivo:'investigacion.html',origen:'investigacion/Genesis-investigacion-02.html',titulo:'Centro de investigación suelto',texto:'El mismo módulo que se abre en el centro de control, sin la escena.'},
  {archivo:'genesis-07.html',origen:'Genesis-07.html',titulo:'Versión 07',texto:'Centro aeroespacial antes de unificar los laboratorios.'},
  {archivo:'genesis-06.html',origen:'Genesis-06.html',titulo:'Experimentos 06',texto:'Apagón doméstico, órbitas, energía y cuaderno de ensayos.',dato:' data-v06'}
]
const raiz=path.join(__dirname,'../..'),json=x=>JSON.stringify(x).replace(/</g,'\\u003c')
function construir({web=false}={}){
  const fichas=modulos.map(m=>'<a class="ficha" href="'+(web?m.archivo:m.origen)+'"'+(web&&m.dato||'')+'><b>'+m.titulo+'</b><span>'+m.texto+'</span></a>').join('')
  const dentro=Object.fromEntries(modulos.filter(m=>m.clave).map(m=>[m.clave,fs.readFileSync(path.join(raiz,m.origen),'utf8')]))
  return leer('plantilla.html').replace('@@CSS@@',()=>leer('estilo.css')).replace('@@ARCHIVO@@',()=>fichas)
    .replace('@@MEDICIONES@@',()=>json(JSON.parse(leer('mediciones.json')))).replace('@@MODULOS@@',()=>json(dentro))
    .replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script>\n'+leer(p)+'\n</script>')
}
if(require.main===module){
  const web=path.join(raiz,'publico');fs.mkdirSync(web,{recursive:true})
  fs.writeFileSync(path.join(raiz,'Genesis-08.html'),construir());fs.writeFileSync(path.join(web,'index.html'),construir({web:true}))
  for(const m of modulos)fs.copyFileSync(path.join(raiz,m.origen),path.join(web,m.archivo))
  console.log('Genesis-08.html y publico/: '+modulos.map(m=>m.archivo).join(', '))
}
module.exports=Object.assign(construir,{modulos})
