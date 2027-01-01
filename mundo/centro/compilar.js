'use strict'
// Une fuentes y librería en un único HTML portátil. Sin red ni dependencias al compilar.
const fs=require('node:fs'),path=require('node:path')
const leer=n=>fs.readFileSync(path.join(__dirname,n),'utf8')
// Módulos de la sesión B. Se copian tal cual, sin editarlos. La página solo enlaza los que existen.
const modulos=[
  {archivo:'termica.html',origen:'termica/Genesis-termica-02.html',nombre:'Térmica',titulo:'Laboratorio térmico',
    texto:'¿Cuánto calor ahorra aislar un depósito? Campaña por reglas con hipótesis que se refutan. Contraste parcial con un depósito real, no validado.'},
  {archivo:'investigacion.html',origen:'investigacion/Genesis-investigacion-02.html',nombre:'Investigación',titulo:'Centro de investigación',
    texto:'Memoria, agenda y revisión por reglas que intentan tumbar cada conclusión. Sin IA conectada. Contraste parcial con un depósito real, no validado.'},
  {archivo:'genesis-06.html',origen:'Genesis-06.html',nombre:'Experimentos 06',titulo:'Experimentos 06',
    texto:'Apagón doméstico, órbitas, energía y cuaderno de ensayos.',dato:' data-v06'}
]
const raiz=path.join(__dirname,'../..'),presentes=()=>modulos.filter(m=>fs.existsSync(path.join(raiz,m.origen)))
function construir({web=false}={}){
  const lista=web?presentes():modulos.slice(-1),href=m=>web?m.archivo:m.origen
  const enlaces=lista.map(m=>'<a href="'+href(m)+'"'+(web&&m.dato||'')+'>'+m.nombre+'</a>').join('')
  const fichas=lista.map(m=>'<a class="ficha" href="'+href(m)+'"><b>'+m.titulo+'</b><span>'+m.texto+'</span></a>').join('')
  return leer('plantilla.html').replace('@@CSS@@',()=>leer('estilo.css')).replace('@@ENLACES@@',()=>enlaces).replace('@@LABORATORIOS@@',()=>fichas)
    .replace('@@MEDICIONES@@',()=>JSON.stringify(JSON.parse(leer('mediciones.json'))))
    .replace(/<script src="([^"]+)"><\/script>/g,(_,p)=>'<script>\n'+leer(p)+'\n</script>')
}
if(require.main===module){
  const web=path.join(raiz,'publico');fs.mkdirSync(web,{recursive:true})
  fs.writeFileSync(path.join(raiz,'Genesis-07.html'),construir());fs.writeFileSync(path.join(web,'index.html'),construir({web:true}))
  for(const m of presentes())fs.copyFileSync(path.join(raiz,m.origen),path.join(web,m.archivo))
  console.log('Genesis-07.html y publico/: '+presentes().map(m=>m.archivo).join(', '))
}
module.exports=Object.assign(construir,{presentes})
