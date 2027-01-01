'use strict'
// El HTML publicado debe salir de las fuentes, ser autónomo y conservar la versión 06.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),construir=require('./compilar')
const raiz=path.join(__dirname,'../..'),leer=n=>fs.readFileSync(path.join(raiz,n),'utf8')
const a=construir(),termica=fs.existsSync(path.join(raiz,'publico/termica.html'))?['termica.html']:[],b=construir({web:true,modulos:termica})
assert.equal(leer('Genesis-07.html'),a,'Recompilar Genesis-07.html');assert.equal(leer('publico/index.html'),b,'Recompilar publico/index.html')
if(termica.length)assert.equal(leer('publico/termica.html'),leer('termica/Genesis-termica-01.html'),'Térmica distinta de la entregada por B')
assert.equal(leer('publico/genesis-06.html'),leer('Genesis-06.html'))
for(const h of [a,b]){
  assert(!h.includes('@@'));assert(!/<(script|img|link|iframe)[^>]+(src|href)=/.test(h.replace(/<script>[\s\S]*?<\/script>/g,'')))
  for(const [,js] of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(js)
  const ids=[...h.replace(/<script>[\s\S]*?<\/script>/g,'').matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Identificador repetido')
  for(const [,id] of fs.readFileSync(path.join(__dirname,'centro.js'),'utf8').matchAll(/\$\('([^']+)'\)/g))assert(ids.includes(id),'Falta #'+id)
}
const propias=fs.readdirSync(__dirname).filter(f=>/\.(js|css|html)$/.test(f)&&!['navegador.js','test.js'].includes(f)).map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('')
assert(!/https?:\/\/|fetch\(|XMLHttpRequest|sendBeacon/.test(propias),'El centro no debe usar red')
{const M=require('../../fisica/montaje'),n=+fs.readFileSync(path.join(__dirname,'centro.js'),'utf8').match(/semilla=(\d+)/)[1]
  assert.equal(M.planificar({semilla:n}).tareas.filter(t=>t.ok===false).length,2,'La semilla inicial debe mostrar dos rechazos')}
console.log('OK · Genesis-07 reproducible desde fuentes, sin red externa, identificadores y sintaxis, 06 intacta')
