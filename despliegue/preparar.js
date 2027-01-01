'use strict'
// Genera los dos ficheros que recibe Vercel. El sitio se arma desde un commit público concreto y solo
// si cada archivo coincide con su SHA-256. No se sube el repositorio, ni SQLite, ni secretos.
// Uso: node despliegue/preparar.js <commit>
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto'),{execFileSync}=require('node:child_process')
const raiz=path.join(__dirname,'..'),commit=process.argv[2]
if(!/^[0-9a-f]{40}$/.test(commit||''))throw Error('Indica el commit completo')
const archivos=Object.fromEntries(fs.readdirSync(path.join(raiz,'publico')).filter(f=>/^[a-z0-9-]+\.html$/.test(f)).sort().map(f=>{
  const datos=execFileSync('git',['show',commit+':publico/'+f],{cwd:raiz,maxBuffer:1<<26});return [f,createHash('sha256').update(datos).digest('hex')]}))
const construir=`import {mkdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const commit='${commit}'
const archivos=${JSON.stringify(archivos,null,1)}
await mkdir('salida',{recursive:true})
for(const [f,h] of Object.entries(archivos)){
  const r=await fetch('https://raw.githubusercontent.com/RetadorDPS/TrendHunter/'+commit+'/publico/'+f)
  if(!r.ok)throw Error(f+' '+r.status)
  const d=Buffer.from(await r.arrayBuffer())
  if(createHash('sha256').update(d).digest('hex')!==h)throw Error('Hash distinto en '+f)
  await writeFile('salida/'+f,d)
}
await writeFile('salida/version.json',JSON.stringify({commit,archivos}))
console.log('Sitio verificado',commit)
`
const vercel={framework:null,installCommand:'echo sin dependencias',buildCommand:'node construir.mjs',outputDirectory:'salida'}
console.log(JSON.stringify({'construir.mjs':construir,'vercel.json':JSON.stringify(vercel)},null,1))
