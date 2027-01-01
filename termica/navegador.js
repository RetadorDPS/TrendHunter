'use strict'
// Comprobación opcional en un navegador real. Necesita playwright; no forma parte de las pruebas sin dependencias.
const {chromium,devices}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const url='file://'+path.join(__dirname,'Genesis-termica-02.html'),dir=process.argv[2]||require('node:os').tmpdir()
;(async()=>{
  const b=await chromium.launch(),fallos=[]
  await Promise.all([['movil',devices['Pixel 7']],['escritorio',{viewport:{width:1280,height:900},deviceScaleFactor:2}]].map(async([nombre,op])=>{
    const x=await b.newContext({...op,acceptDownloads:true}),p=await x.newPage();p.setDefaultTimeout(8000)
    p.on('pageerror',e=>fallos.push(nombre+': '+e.message));p.on('console',m=>m.type()==='error'&&fallos.push(nombre+': '+m.text()))
    await p.goto(url)
    const ancho=async q=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),nombre+' desborda en '+q)
    await ancho('inicio')
    const antes=await p.locator('#tabla').innerText()
    await p.locator('#e_m').fill('100');await p.locator('#e_m').press('Tab')
    assert.notEqual(await p.locator('#tabla').innerText(),antes,'cambiar un parámetro cambia el resultado')
    await p.locator('#T0_K').fill('500');await p.locator('#T0_K').press('Tab')
    assert.match(await p.locator('#error').innerText(),/No se aplicó/)
    assert.equal(await p.locator('#T0_K').inputValue(),'60')
    await p.locator('#e_m').fill('50');await p.locator('#e_m').press('Tab')
    await p.click('text=Materiales y cálculo');await p.click('#fugaReal');assert.equal(await p.locator('#puentes_W_K').inputValue(),'1.1');assert.match(await p.locator('#realidad').innerText(),/43 %/);await p.fill('#puentes_W_K','0');await p.locator('#puentes_W_K').press('Tab')
    // interrupción real: recargar a mitad y reanudar sin duplicar
    await p.click('#iniciar');await p.waitForFunction(()=>document.querySelectorAll('#tiras button').length>=3)
    await p.reload();assert.match(await p.locator('#error').innerText(),/interrumpida/)
    await p.click('text=Abrir para reanudar');const n=await p.locator('#tiras button').count();assert.ok(n>=3&&n<12)
    await p.click('#pausa');await p.waitForFunction(()=>document.querySelector('#estado').textContent==='Terminada')
    assert.equal(await p.locator('#tiras button').count(),12);assert.equal(await p.locator('#cuaderno .card').count(),1)
    await p.click('#verificar');assert.match(await p.locator('#comprobacion').innerText(),/Reproducido: 12/)
    const [d]=await Promise.all([p.waitForEvent('download'),p.click('#exportar')]);await d.saveAs(path.join(dir,nombre+'.json'))
    await p.screenshot({path:path.join(dir,nombre+'-campana.png'),fullPage:true});await ancho('campaña')
    await p.click('#reproducir');await p.waitForTimeout(600);await p.click('#reproducir')
    // hipótesis propia que no tiene resultado posible: queda registrada como no evaluable
    await p.click('#propia summary');await p.selectOption('#hVar','Tamb_K');await p.fill('#hRef','60');await p.fill('#hPrueba','20');await p.fill('#hUmbral','10');await p.click('#formHip button')
    await p.click('#iniciar');await p.waitForFunction(()=>document.querySelector('#estado').textContent==='Terminada')
    assert.match(await p.locator('#comparacion').innerText(),/Sin evaluar/)
    // detener conserva lo hecho
    await p.click('#plantillas button >> nth=2');await p.click('#iniciar');await p.waitForFunction(()=>document.querySelectorAll('#tiras button').length>=2);await p.click('#parar')
    assert.equal(await p.locator('#estado').innerText(),'Detenida');assert.equal(await p.locator('#cuaderno .card').count(),3)
    // contraste con una serie declarada por el usuario
    const csv=path.join(dir,nombre+'.csv');fs.writeFileSync(csv,'tiempo_s,temperatura_C\n0,60\n3600,50\n7200,40\n')
    await p.click('text=Cargar mi serie');await p.setInputFiles('#mArchivo',csv);await p.fill('#mFuente','Serie inventada para probar el importador');await p.click('#formMed button')
    await p.waitForFunction(()=>document.querySelector('#mResultado').textContent);assert.match(await p.locator('#mResultado').innerText(),/Discrepa/)
    if(nombre==='movil'){
      await p.click('#plantillas button >> nth=0');await p.click('#sola')
      await p.waitForFunction(()=>/Campaña 4/.test(document.querySelector('#progreso').textContent)&&document.querySelector('#estado').textContent==='Terminada',null,{timeout:60000})
      assert.match(await p.locator('#informe').innerText(),/queda entre 115,6 y 118,8 mm/)
    }
    await p.screenshot({path:path.join(dir,nombre+'-final.png'),fullPage:true});await ancho('final');await x.close()
  }))
  await b.close();assert.deepEqual(fallos,[]);console.log('OK · Chromium en móvil emulado y escritorio: parámetros, interrupción, reanudación, parada, hipótesis propia, exportación, contraste y cadena autónoma')
})().catch(e=>{console.error(String(e.stack).slice(0,1500));process.exit(1)})
