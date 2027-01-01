'use strict'
// El HTML publicado debe salir de las fuentes, ser autónomo y conservar la versión 06.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),construir=require('./compilar')
const raiz=path.join(__dirname,'../..'),leer=n=>fs.readFileSync(path.join(raiz,n),'utf8')
const a=construir(),b=construir({web:true})
assert.equal(leer('Genesis-07.html'),a,'Recompilar Genesis-07.html');assert.equal(leer('publico/index.html'),b,'Recompilar publico/index.html')
for(const m of construir.presentes())assert.equal(leer('publico/'+m.archivo),leer(m.origen),m.archivo+' distinto del original')
assert.equal(leer('publico/genesis-06.html'),leer('Genesis-06.html'))
for(const h of [a,b]){
  assert(!h.includes('@@'));assert(!/<(script|img|link|iframe)[^>]+(src|href)=/.test(h.replace(/<script>[\s\S]*?<\/script>/g,'')))
  for(const [,js] of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(js)
  const ids=[...h.replace(/<script>[\s\S]*?<\/script>/g,'').matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Identificador repetido')
  for(const [,id] of fs.readFileSync(path.join(__dirname,'centro.js'),'utf8').matchAll(/\$\('([^']+)'\)/g))assert(ids.includes(id),'Falta #'+id)
}
const propias=fs.readdirSync(__dirname).filter(f=>/\.(js|css|html)$/.test(f)&&!['navegador.js','sitio.js','test.js'].includes(f)).map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('')
assert(!/https?:\/\/|fetch\(|XMLHttpRequest|sendBeacon/.test(propias),'El centro no debe usar red')
{const M=require('../../fisica/montaje'),n=+fs.readFileSync(path.join(__dirname,'centro.js'),'utf8').match(/semilla=(\d+)/)[1]
  assert.equal(M.planificar({semilla:n}).tareas.filter(t=>t.ok===false).length,2,'La semilla inicial debe mostrar dos rechazos')}
{ // Recorrido a pie: nadie atraviesa nada y los accesos están abiertos.
  const P=require('./paseo'),M=require('../../fisica/montaje');let s=7;const az=()=>(s=s*48271%2147483647)/2147483647
  const cruzar=(p,ruta)=>{for(const [x,z] of ruta){for(let i=0;i<900&&Math.hypot(p.x-x,p.z-z)>.15;i++){const d=Math.hypot(x-p.x,z-p.z),v=Math.min(.1,d);P.mover(p,(x-p.x)/d*v,(z-p.z)/d*v)}assert(Math.hypot(p.x-x,p.z-z)<.2,'Sin paso hacia '+x+','+z+' desde '+p.x.toFixed(1)+','+p.z.toFixed(1))}return p}
  for(const k in P.entradas){const [x,z]=P.entradas[k];assert(P.libre(x,z,0),k);const p={x,z,y:0};for(let i=0;i<20000;i++){const a=az()*6.283,v=az()*.6;P.mover(p,Math.cos(a)*v,Math.sin(a)*v);assert(P.libre(p.x,p.z,p.y),k+' atraviesa en '+p.x+','+p.z)}}
  cruzar({x:3,z:20,y:0},[[3,8],[-12,8],[-30,8],[-34.9,0],[-34.9,-8],[-20,-8.2],[-20,-11.5]])
  const alto=cruzar({x:326,z:-8,y:0},[[326,-30],[312,-50],[314,-70],[321.4,-70],[325.8,-70]]);assert(Math.abs(alto.y-2.1)<1e-9,'Escalera '+alto.y)
  const golpe={x:0,z:20,y:0};P.mover(golpe,-20,0);P.mover(golpe,0,-30);assert(golpe.z>13.5,'Atraviesa la fachada');assert.equal(P.dentro(0,0),1);assert.equal(P.dentro(0,40),0)
  assert.equal(M.CARRIL_ROBOT,-9.4);M.piezas.forEach((p,i)=>assert(!P.libre(...p.ranura,0),'Pieza '+i+' sin colisión'))
}
console.log('OK · Genesis-07 reproducible desde fuentes, sin red externa, identificadores y sintaxis, recorrido a pie con colisiones, 06 intacta')
