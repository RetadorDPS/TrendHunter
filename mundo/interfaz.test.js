'use strict'
// Simula DOM y entradas sobre el archivo distribuido. Node 24, sin paquetes.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const assert=require('node:assert/strict')
const Campus=require('./campus'), verificar=require('./verificar')
const app=fs.readFileSync(path.join(__dirname,'../Genesis-06.html'),'utf8')
assert.equal(app,require('./compilar')(),'Vuelve a compilar el HTML 06')
assert(!app.includes('@@') && !app.includes('<script src='))
const centro=/data-contenido="([^"]*)"/.exec(app)[1]
const previo=centro.replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&quot;','"').replaceAll('&amp;','&')
assert.equal(previo,fs.readFileSync(path.join(__dirname,'../Genesis-04.html'),'utf8'))
const entorno=Campus.construir()
for(const lado of [-1,1]){
  const p={...Campus.destinos.plaza}
  Campus.mover(p,entorno,0,6)
  Campus.mover(p,entorno,7*lado,0)
  Campus.mover(p,entorno,0,19)
  assert.equal(Campus.zona(p),lado===1?'observatorio':'energia')
  assert(p.z>6 && p.z<6.88,'Debe detenerse ante la mesa')
  Campus.mover(p,entorno,0,-12)
  assert.equal(Campus.zona(p),'plaza')
  Campus.mover(p,entorno,lado*2,0)
  Campus.mover(p,entorno,0,50)
  assert(p.z<0,'No atraviesa muros')
}
const datos=new Map()
const descargas=[]
function ensayo(bloquear=false,servidor=false){
  const nodos={},teclas={}
  const contexto={
    createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
    createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}}),
    measureText:t=>({width:t.length*6}),fillText(){},fillRect(){},putImageData(){},
    closePath(){},moveTo(){},lineTo(){},arc(){},beginPath(){},drawImage(){},stroke(){},fill(){},roundRect(){},setTransform(){}
  }
  function elemento(){
    return {children:[],dataset:{},hidden:false,style:{},value:'',clientWidth:320,clientHeight:204,
      firstElementChild:{style:{}},get valueAsNumber(){return Number(this.value)},
      getBoundingClientRect:()=>({left:0,top:0,width:96,height:96}),setPointerCapture(){},focus(){},
      getContext:()=>contexto,click(){this.onclick?.()},setAttribute(k,v){this[k]=v},
      append(...n){this.children.push(...n)},replaceChildren(){this.children=[]},
      insertRow(){const n=elemento();this.append(n);return n},
      insertCell(){return this.insertRow()}}
  }
  for(const [,tipo,attrs,id,resto] of app.matchAll(/<([a-z]+)([^<>]*?)\sid="([A-Za-z0-9]+)"([^<>]*)>/g)){
    assert(!nodos[id])
    const nodo=nodos[id]=elemento()
    nodo.value=/value="([^"]+)"/.exec(attrs+resto)?.[1]||''
    nodo.hidden=(attrs+resto).includes('hidden')
    nodo.tagName=tipo.toUpperCase()
  }
  nodos.anterior.dataset.contenido=previo
  nodos.velocidad.value='300'
  let reloj=0,frame=null
  const w={devicePixelRatio:1,addEventListener:(k,fn)=>teclas[k]=fn,scrollTo(){}}
  const env=vm.createContext({window:w,document:{getElementById:id=>nodos[id],addEventListener(){},
    documentElement:{dataset:servidor?{servidor:'1'}:{}},createElement:elemento},
    localStorage:{getItem:k=>{if(bloquear)throw Error('Bloqueado');return datos.get(k)},setItem:(k,v)=>datos.set(k,v)},
    Blob,URL:{createObjectURL:v=>{descargas.push(v);return 'blob:simulado'},revokeObjectURL(){}},
    performance:{now:()=>reloj},requestAnimationFrame:fn=>{frame=fn},setTimeout:()=>{}})
  const avanzar=()=>{const fn=frame;frame=null;reloj+=50;fn?.(reloj)}
  for(const [,script] of app.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,env)
  avanzar()
  return {n:nodos,avanzar,teclas}
}
async function prueba(){
  const {n,avanzar,teclas}=ensayo()
  assert.equal(n.lugar.textContent,'Plaza central')
  n.palanca.onpointerdown({pointerId:5,clientX:48,clientY:8})
  avanzar();n.palanca.onpointerup({pointerId:5})
  n.consultar.click()
  assert.match(n.rol.textContent,/MINERVA/)
  n.saltar.click()
  assert.equal(n.reloj.textContent,'00:42:00')
  assert.equal(n.estado1.textContent,'Corte')
  assert.equal(n.estado0.textContent,'Sol')
  n.irCampus.click();n.destino.value='energia';n.destino.onchange();avanzar()
  assert.match(n.lugar.textContent,/energía/)
  n.consultar.click();assert.match(n.lectura.textContent,/744,08 Wh/)
  n.cerrar.click()
  n.destino.value='observatorio';n.destino.onchange();avanzar()
  teclas.keydown({key:'e',target:n.vista})
  assert(!n.regla.hidden)
  n.escala.click()
  assert(n.regla.hidden)
  n.play.click();avanzar()
  assert.equal(n.reloj.textContent,'00:42:15')
  n.tiempo.value=0;n.tiempo.oninput()
  n.altura.value=1;n.formulario.oninput()
  assert(n.estudiar.disabled)
  n.inicial.click()
  assert(!n.estudiar.disabled)
  n.formulario.onsubmit({preventDefault(){}})
  assert.equal(n.pruebas.children.length,3)
  assert.match(n.veredicto.textContent,/REFUTADA/)
  n.exportar.click()
  assert.equal(verificar(JSON.parse(await descargas[0].text())),3)
  n.usar.click()
  assert.equal(n.capacidad.value,750)
  assert(n.fallo.disabled)
  n.formulario.onsubmit({preventDefault(){}})
  assert.match(n.veredicto.textContent,/COMPATIBLE/)
  n.irCentro.click()
  assert.equal(n.anterior.srcdoc,previo)
  const {n:r}=ensayo(false,true)
  assert.equal(r.historial.children.length,2)
  r.irCentro.click();assert.match(r.anterior.srcdoc,/data-servidor="1"/)
  const {n:z}=ensayo(true)
  z.entradaJSON.files=[descargas[0]]
  await z.entradaJSON.onchange()
  assert.match(z.estadoJSON.textContent,/correcta/)
  const alterado=JSON.parse(await descargas[0].text())
  alterado.min.panel=1
  z.entradaJSON.files=[new Blob([JSON.stringify(alterado)])]
  await z.entradaJSON.onchange()
  assert.match(z.estadoJSON.textContent,/no coincide/)
  assert.equal(z.historial.children.length,1)
  z.formulario.onsubmit({preventDefault(){}})
  assert.match(z.memoria.textContent,/temporal/)
  const {n:h,avanzar:paso}=ensayo()
  h.accion.click()
  assert(!h.casa.hidden&&h.campus.hidden)
  assert.match(h.respuesta.textContent,/7 h 30 min/)
  h.verCorte.click()
  assert.equal(h.estadoLuz.className,'apagado')
  h.siguiente.click()
  assert.equal(h.estadoLuz.className,'encendido')
  assert.equal(h.estadoFan.className,'apagado')
  assert.match(h.causa.textContent,/30 Wh/)
  h.estres.click()
  assert.match(h.causa.textContent,/6 h 13 min/)
  h.visitar.click();paso()
  assert.equal(h.lugar.textContent,'Banco de apagones')
  h.accion.click()
  h.bateria.value=0;h.aparatos.oninput();h.aparatos.onsubmit({preventDefault(){}})
  assert(h.guardarCasa.disabled)
  h.ejemplo.click()
  h.observado.value=400;h.observado.oninput();h.guardarCasa.click()
  assert(!h.fichaCasa.hidden&&h.informe.hidden)
  assert.match(h.notaMedida.textContent,/12,5/)
  h.exportarCasa.click()
  const f=descargas.at(-1)
  assert.equal(verificar(JSON.parse(await f.text())),20)
  const {n:b}=ensayo()
  assert.equal(b.historial.children.length,3)
  b.entradaJSON.files=[f];await b.entradaJSON.onchange()
  assert.match(b.estadoJSON.textContent,/correcta/)
  assert.equal(b.historial.children.length,4)
  b.repetirCasa.click()
  assert.equal(b.observado.value,400)
  b.irOrbita.click()
  assert.match(b.explicaOrbita.textContent,/42 min.*44,64 min.*2,64 min/)
  console.log('OK · reloj doméstico, plan, estrés, mesa, contraste, cuaderno mixto e importación')
  console.log('OK · edificio, colisión, visor, monitores, corte, campañas, exportación y Centro 04 en HTML simulado')
}
prueba().catch(e=>{console.error(e);process.exitCode=1})
