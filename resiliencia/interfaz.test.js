'use strict'
// Controles simulados para el archivo realmente distribuido. No comprueba píxeles.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const assert=require('node:assert/strict')
const html=fs.readFileSync(path.join(__dirname,'../Genesis-04.html'),'utf8')
assert.equal(html,require('./compilar')(),'Vuelve a compilar el HTML')
assert(!html.includes('@@'))
const nodos={}
const lienzo={scale(){},fillText(){},fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}}
function crear(){
  return {children:[],dataset:{},hidden:false,style:{},value:'',files:[],clientWidth:320,clientHeight:210,
    get valueAsNumber(){return Number(this.value)},
    click(){},getContext:()=>lienzo,scrollIntoView(){},setAttribute(){},
    append(...a){this.children.push(...a)},replaceChildren(){this.children=[]},
    insertRow(){const n=crear();this.append(n);return n},
    insertCell(){const n=crear();this.append(n);return n}}
}
for(const [,id] of html.matchAll(/\sid="([A-Za-z0-9]+)"/g)){
  assert(!nodos[id],'ID repetido '+id);nodos[id]=crear()
}
let guardado='',timer
const descargas=[]
const env=vm.createContext({Blob,URL:{createObjectURL:blob=>{descargas.push(blob);return 'blob:test'},revokeObjectURL(){}},document:{documentElement:{dataset:{}},getElementById:id=>nodos[id],createElement:crear},
  window:{addEventListener(){}},localStorage:{getItem:()=>guardado,setItem:(key,v)=>guardado=v},
  setTimeout:fn=>{timer=fn},clearTimeout:()=>timer=null})
const embebidos=[...html.matchAll(/data-html="([^"]*)"/g)]
assert.equal(embebidos.length,2)
for(const [i,[,str]] of embebidos.entries()){
  const data=str.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&')
  nodos[i?'panelVuelo':'panelEnergia'].dataset.html=data
  for(const [,js] of data.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(js)
}
for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(js,env)
async function test(){
  assert(!nodos.alerta.textContent,nodos.alerta.textContent)
  assert.equal(nodos.minimum.textContent,'72 kWh')
  assert.match(nodos.sensitivity.textContent,/71 fallos/)
  assert.equal(nodos.matrix.children.length,12)
  nodos.matrix.children[2].onclick()
  assert.match(nodos.when.textContent,/mar/)
  nodos.caso.value='minimo';nodos.caso.onchange()
  assert.match(nodos.balance.textContent,/Sin fallos/)
  nodos.energia.onclick();assert.match(nodos.panelEnergia.srcdoc,/function simularBalance/)
  nodos.vuelo.onclick();assert.match(nodos.panelVuelo.srcdoc,/function vuelo/)
  nodos.centro.onclick()
  nodos.config.onclick()
  nodos.tipo.value='csv';nodos.tipo.onchange()
  nodos.duracion.value=2
  nodos.fuente.value='Serie de prueba'
  const csv='hora,generacion_kWh,demanda_kWh\n'+Array.from({length:12},(_,i)=>i+',0,1').join('\n')
  nodos.file.files=[{size:csv.length,text:async()=>csv}]
  await nodos.inputs.onsubmit({preventDefault(){}})
  await nodos.toggle.onclick()
  assert.equal(JSON.parse(guardado)[0].c.estado,'pausada')
  await nodos.toggle.onclick()
  for(let i=0;timer&&i<32;i++)await timer()
  assert(!nodos.alerta.textContent,nodos.alerta.textContent)
  assert.equal(JSON.parse(guardado)[0].c.estado,'completa')
  assert.equal(nodos.matrix.children.length,2)
  assert.match(nodos.minimum.textContent,/2,4 kWh/)
  nodos.tolerancia.value=.05
  nodos.fijar.onclick()
  assert(nodos.tolerancia.disabled)
  assert.equal(JSON.parse(await descargas[0].text()).desde,8)
  nodos.instrumento.value='Sintético'
  nodos.observado.files=[{size:70,text:async()=>'hora,bateria_final_kWh\n8,1\n9,2\n10,3\n11,4'}]
  await nodos.comparar.onclick()
  assert.match(nodos.resultadoMedido.textContent,/Primera discrepancia en la hora 8/)
  nodos.saveMedidas.onclick()
  assert.equal(require('./verificar').verificar(JSON.parse(await descargas[1].text())).fuera,4)
  console.log('OK · control de HTML autocontenido, navegación, CSV, pausa, historial y reproducción simulados')
}
test().catch(e=>{console.error(e);process.exitCode=1})
