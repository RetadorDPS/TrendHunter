'use strict'
const fs=require('node:fs')
const {join}=require('node:path')
const leer=nombre=>fs.readFileSync(join(__dirname,nombre),'utf8')
function integrar(ruta){
  return leer(ruta+'index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>\n'+leer(ruta+src)+'\n</script>')
}
const energia=integrar('')
const vuelo=integrar('../estacion/')
const escapar=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;')
const app=`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>GÉNESIS · Laboratorios</title>
<style>body{margin:0;background:#08151e;color:white;font:16px system-ui}nav{height:56px;display:flex;gap:8px;align-items:center;justify-content:center;border-bottom:1px solid #264657}button{background:#142f40;border:0;border-radius:8px;padding:12px;color:white;font:inherit;cursor:pointer}button[aria-pressed=true]{color:#082732;background:#96efd4}iframe{width:100%;height:calc(100vh - 57px);height:calc(100dvh - 57px);border:0;display:block}iframe[hidden]{display:none}</style>
<nav><button aria-pressed="true">Energía</button><button aria-pressed="false">Vuelo 3D</button></nav>
<iframe title="Energía" srcdoc="${escapar(energia)}"></iframe>
<iframe hidden title="Vuelo 3D" data-html="${escapar(vuelo)}"></iframe>
<script>
const framesLab=document.querySelectorAll('iframe'), botones=document.querySelectorAll('button')
botones.forEach((b,i)=>b.onclick=()=>{
  framesLab.forEach((frame,j)=>{
    frame.hidden=i!==j
    botones[j].setAttribute('aria-pressed',String(i===j))
    if(i===j&&frame.dataset.html){frame.srcdoc=frame.dataset.html;delete frame.dataset.html}
    else if(i===j)frame.contentWindow.dispatchEvent(new Event('resize'))
  })
})
</script></html>`
fs.writeFileSync(join(__dirname,'../Genesis-03.html'),app)
