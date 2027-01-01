'use strict'
// Aplica para-A.patch sobre una copia temporal del mundo de A, lo compila y lo usa como una persona. No toca los archivos de A.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{execFileSync}=require('node:child_process'),{pathToFileURL}=require('node:url')
const raiz=path.join(__dirname,'../..'),salida=process.argv[2],M=require('../../termica/modelo'),C=require('../../termica/campana')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'genesis-integracion-'))
function preparar(){
  for(const x of ['mundo','fisica','termica','investigacion','motor.js','Genesis-07.html','Genesis-06.html'])fs.cpSync(path.join(raiz,x),path.join(tmp,x),{recursive:true})
  const ya=fs.readFileSync(path.join(tmp,'mundo/centro/salas.js'),'utf8').includes('CienciaGenesis')
  if(!ya)execFileSync('git',['apply',path.join(__dirname,'para-A.patch')],{cwd:tmp,env:{...process.env,GIT_CEILING_DIRECTORIES:path.dirname(tmp)}})
  execFileSync(process.execPath,['mundo/centro/compilar.js'],{cwd:tmp});return ya
}
async function usar(b,nombre,op){
  const fallos=[],p=await b.newPage(op);p.setDefaultTimeout(40000);p.on('pageerror',e=>fallos.push(e.message));p.on('console',m=>['error','warning'].includes(m.type())&&/Ciencia|Oyente|Error/.test(m.text())&&fallos.push(m.text()));p.on('request',r=>/^https?:/.test(r.url())&&fallos.push('red '+r.url()))
  const foto=n=>salida&&p.screenshot({path:path.join(salida,'integracion-'+nombre+'-'+n+'.png')}),entrar=async()=>{await p.goto(pathToFileURL(path.join(tmp,'Genesis-08.html'))+'?calidad=ligera');await p.waitForFunction(()=>window.GENESIS&&document.getElementById('espera').hidden&&Salas.ciencia)}
  await entrar();await p.evaluate(()=>GENESIS.andar('Laboratorio térmico'));await p.waitForFunction(()=>GENESIS.laboratorio().corridas);assert.ok(await p.evaluate(()=>GENESIS.laboratorio().ejemplo))
  await p.evaluate(()=>GENESIS.pie({x:97.4,z:53.9,yaw:0,pitch:0}));await p.waitForSelector('#usar:visible');const antes=await p.evaluate(()=>GENESIS.pie());await p.locator('#usar').click();await p.locator('#marcoPanel #ejecutar').waitFor()
  assert.equal(await p.locator('#marcoPanel iframe').count(),0);await p.locator('#marcoPanel input[aria-label="Volumen (L)"][type=number]').fill('150');await p.keyboard.press('Tab');await p.locator('#marcoPanel #ejecutar').click()
  await p.waitForFunction(()=>GENESIS.laboratorio().estado==='activa');await foto('panel');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#marcoPanel>div').scrollWidth<=innerWidth),'desborda')
  // Volver a mitad: misma posición, el trabajo sigue y mueve los depósitos.
  await p.locator('#cerrarPanel').click();const q=await p.evaluate(()=>GENESIS.pie());for(const k of ['x','z','yaw','pitch'])assert.equal(q[k],antes[k]);assert.equal(await p.locator('#marcoPanel>div').count(),0);assert.ok(await p.evaluate(()=>GENESIS.laboratorio().hechos<12))
  await p.waitForFunction(()=>GENESIS.laboratorio().estado==='completa');const c=(await p.evaluate(()=>Salas.cuaderno()))[0]
  for(let i=0;i<3;i++){const l=await p.evaluate(()=>GENESIS.laboratorio()),h=c.hipotesis[l.h],r=[h.ref,h.prueba].map(o=>M.simular({...c.base,...o}));assert.equal(l.id,c.id);assert.equal(l.coincide,true);assert.equal(l.veredicto,c.veredictos[l.h].estado);assert.ok(Math.abs(C.METRICAS[h.metrica].calcular(...r)-l.valor)<1e-9);r.forEach((x,k)=>assert.ok(Math.abs(l.medidas[k].radio-x.derivados.diametro_m/2)<1e-9));await p.evaluate(()=>GENESIS.siguiente())}
  // Entrar, salir y cambiar de sala no deja restos ni crea ensayos.
  await p.evaluate(()=>{for(let i=0;i<20;i++){GENESIS.abrir(i%2?'termica':'investigacion');GENESIS.cerrar()}});await p.waitForTimeout(100);assert.equal(await p.locator('#marcoPanel>div').count(),0);assert.equal(await p.evaluate(()=>Salas.ciencia.instantanea().totales.encargos),1);const oy=await p.evaluate(()=>Salas.ciencia.oyentes());assert.equal(oy,0)
  await p.evaluate(()=>GENESIS.abrir('investigacion'));await p.locator('#marcoPanel #limite').selectOption('6');await p.locator('#marcoPanel #empezar').click();await p.waitForFunction(()=>Salas.ciencia.instantanea().activo?.progreso.hechos>1);await foto('equipo');await p.locator('#marcoPanel #empezar, #marcoPanel button').first().focus();await p.keyboard.press('Escape');assert.ok(await p.locator('#panel').isHidden())
  // Recargar a mitad: la memoria continúa.
  const s=await p.evaluate(()=>Salas.ciencia.instantanea().secuencia);await entrar();await p.waitForFunction(s=>Salas.ciencia.instantanea().secuencia>s,s);assert.ok(await p.evaluate(()=>CienciaGenesis.validarCampus(Salas.campus())));assert.deepEqual(fallos,[]);await p.close()
}
;(async()=>{
  const ya=preparar(),b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']})
  try{await Promise.all([usar(b,'escritorio',{viewport:{width:1100,height:700},deviceScaleFactor:1}),b.newContext({viewport:{width:390,height:780},isMobile:true,hasTouch:true}).then(x=>usar({newPage:()=>x.newPage()},'movil'))])}finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
  console.log('OK · '+(ya?'mundo de A con los paneles':'para-A.patch sobre el mundo de A')+': sala y panel muestran el mismo ensayo, vuelta a la misma posición, sin marcos ni restos, recarga a mitad')
})().catch(e=>{console.error(e);process.exit(1)})
