'use strict'
// Comprobación opcional con Chromium y playwright: navegador solo, y servidor local.
const {chromium,devices}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{spawn}=require('node:child_process')
const url='file://'+path.join(__dirname,'Genesis-investigacion-02.html'),dir=process.argv[2]||require('node:os').tmpdir(),fallos=[]
const abrir=async(x,u,n)=>{const p=await x.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>fallos.push(n+': '+e.message));p.on('console',q=>q.type()==='error'&&fallos.push(n+': '+q.text()));await p.goto(u);return p}
async function estatico(b){
  const x=await b.newContext({...devices['Pixel 7'],acceptDownloads:true});let p=await abrir(x,url,'movil')
  await p.selectOption('#limite','6');await p.click('#empezar');await p.waitForFunction(()=>/· [2-9] de 6/.test(document.querySelector('#estado').textContent))
  // corte a mitad y vuelta: continúa sin repetir
  const antes=await p.locator('#memoria').innerText();await p.close();p=await abrir(x,url,'movil2')
  await p.waitForFunction(()=>/En espera|Sin más/.test(document.querySelector('#estado').textContent));assert.notEqual(await p.locator('#memoria').innerText(),antes)
  const q=await abrir(x,url,'otra');assert.match(await q.locator('#aviso').innerText(),/otra pestaña/);await q.close()
  await p.click('#comprobar');await p.waitForFunction(()=>/Todo correcto|alterada|no se reprod/.test(document.querySelector('#resultado').textContent));assert.match(await p.locator('#resultado').innerText(),/Todo correcto/)
  await p.click('#empezar');await p.waitForSelector('#ahora:not([hidden])');await p.click('#pausa');await p.waitForFunction(()=>document.querySelector('#estado').textContent==='En pausa')
  if(await p.locator('#cancelar').isVisible())await p.click('#cancelar');await p.click('#pausa');await p.waitForFunction(()=>/En espera|Sin más/.test(document.querySelector('#estado').textContent))
  const [d]=await Promise.all([p.waitForEvent('download'),p.click('#exportar')]),copia=path.join(dir,'memoria.json');await d.saveAs(copia)
  await p.click('#lista summary >> nth=0');assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'desborda')
  await p.screenshot({path:path.join(dir,'inv-movil.png'),fullPage:true});await x.close()
  // otro equipo: la copia alterada se rechaza, la buena se recupera
  const y=await b.newContext({viewport:{width:1200,height:900},deviceScaleFactor:2});p=await abrir(y,url,'copia');const mala=path.join(dir,'mala.json'),j=JSON.parse(fs.readFileSync(copia));j.eventos[5].en='2020';fs.writeFileSync(mala,JSON.stringify(j))
  await p.setInputFiles('#archivo',mala);await p.waitForFunction(()=>document.querySelector('#resultado').textContent);assert.match(await p.locator('#resultado').innerText(),/No se cargó/)
  await p.setInputFiles('#archivo',copia);await p.waitForFunction(()=>/recuperadas/.test(document.querySelector('#resultado').textContent));await p.screenshot({path:path.join(dir,'inv-escritorio.png'),fullPage:true});await y.close()
}
async function local(b){
  const port=30000+Math.floor(Math.random()*9000),casa=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'inv-')),h=spawn(process.execPath,[path.join(__dirname,'servidor.js')],{env:{...process.env,PORT:port,GENESIS_HOME:casa,GENESIS_INTERVAL:20},stdio:['ignore','pipe','ignore']})
  try{await new Promise(ok=>h.stdout.once('data',ok));const x=await b.newContext(),p=await abrir(x,'http://127.0.0.1:'+port+'/','servidor');await p.selectOption('#limite','6');await p.click('#empezar');await p.waitForFunction(()=>/En espera/.test(document.querySelector('#estado').textContent)&&/[1-9]/.test(document.querySelector('#cuantas').textContent));assert.match(await p.locator('#cuantas').innerText(),/[6-9]|\d\d/);await x.close()}finally{h.kill()}
}
;(async()=>{const b=await chromium.launch();try{await Promise.all([estatico(b),local(b)])}finally{await b.close()}assert.deepEqual(fallos,[]);console.log('OK · Chromium: autonomía, cierre y vuelta, segunda pestaña, comprobación, pausa, descarte, copia alterada, recuperación y servidor local')})().catch(e=>{console.error(String(e.stack).slice(0,1200),fallos);process.exit(1)})
