'use strict'
// Ensayo de la lógica empaquetada con controles y lienzo simulados, sin navegador.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const html=fs.readFileSync(require('node:path').join(__dirname,'../Genesis-03.html'),'utf8')
const documentos=[...html.matchAll(/(?:srcdoc|data-html)="([^"]*)"/g)].map(m=>m[1].replaceAll('&quot;','"').replaceAll('&amp;','&'))
assert.equal(documentos.length,2)
const nodos={}
const contexto={scale(){},fillText(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}}
function obtener(id){
  return nodos[id]??={value:'',get valueAsNumber(){return Number(this.value)},clientWidth:360,clientHeight:230,
    getContext:()=>contexto,replaceChildren(){},insertRow:()=>({insertCell:()=>({})})}
}
const sand=vm.createContext({window:{},document:{getElementById:obtener,querySelector:obtener}})
for(const [,js] of documentos[0].matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(js,sand)
assert.equal(nodos.first.textContent,'Hora 35')
nodos.apply.onclick()
assert.equal(nodos.first.textContent,'Ninguno')
nodos.potencia.value=0
nodos.form.onsubmit({preventDefault(){}})
assert.equal(nodos.minimum.textContent,'Sin solución')
nodos.reset.onclick()
assert.equal(nodos.first.textContent,'Hora 35')
assert(documentos[1].includes('function vuelo('))
for(const [,js] of documentos[1].matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(js)
console.log('OK · ambos documentos integrados y controles simulados')
