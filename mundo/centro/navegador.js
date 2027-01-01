'use strict'
// Prueba en Chromium real. Requiere Playwright instalado. Uso: node mundo/centro/navegador.js [carpeta de capturas]
const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url')
const A=require('../../fisica/ascenso'),salida=process.argv[2]
;(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
  const url=pathToFileURL(path.join(__dirname,'../../Genesis-07.html')).href
  const abrir=async(o)=>{const p=await b.newPage(o),e=[];p.on('pageerror',x=>e.push(x.message));p.on('console',m=>m.type()==='error'&&e.push(m.text()));p.on('request',r=>/^https?:/.test(r.url())&&e.push('red '+r.url()))
    await p.goto(url+'?calidad=ligera');await p.waitForFunction(()=>window.GENESIS&&document.getElementById('espera').hidden,null,{timeout:60000});return [p,e]}
  const foto=(p,n)=>salida&&p.screenshot({path:path.join(salida,n+'.png')}),marco=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,130)))))
  const escritorio=async()=>{
    const [p,e]=await abrir({viewport:{width:1100,height:700}})
    // Montaje: la escena dibuja lo que dice el planificador y avanza sola.
    const t0=await p.evaluate(()=>GENESIS.lectura().tM);await p.waitForTimeout(700);assert(await p.evaluate(()=>GENESIS.lectura().tM)>t0,'El montaje no avanza')
    const fin=await p.evaluate(()=>{const d=GENESIS.plan().duracion;GENESIS.montaje(d);return d});await marco(p);assert(fin>0)
    assert.equal(await p.locator('#piezas .hecha').count(),7);assert(await p.locator('#alVuelo').isVisible());await foto(p,'montaje-final')
    // Cada desenlace del panel coincide con una ejecución independiente en Node.
    await p.click('[data-ir=vuelo]')
    for(const [caso,param,titulo] of [['nominal',{},'Órbita alcanzada'],['exceso',{carga:2000},'No alcanza la órbita'],['fallo',{fallo:120},'No alcanza la órbita'],['flojo',{empuje:.7},'Sin despegue'],['ref0',null,'Apogeo alcanzado'],['ref2',null,'Sin despegue']]){
      await p.click('[data-caso='+caso+']');const r=param?A.volar(param):A.referencia(caso==='ref0'?0:2)
      for(const f of [.12,.4,.8]){
        const t=r.t*f;await p.evaluate(t=>GENESIS.vuelo(t),t);await marco(p)
        const l=await p.evaluate(()=>GENESIS.lectura());assert(Math.abs(l.altura-A.en(r.serie,t).h)<.01,caso+' altura '+l.altura+' frente a '+A.en(r.serie,t).h)
      }
      await p.evaluate(t=>GENESIS.vuelo(t),r.t);await marco(p);assert.equal(await p.locator('#resultado b').textContent(),titulo,caso)
    }
    // Cambiar un parámetro recalcula y el botón de búsqueda da un límite coherente.
    await p.click('[data-caso=nominal]');await p.click('#buscar');const m=(await p.locator('#busqueda').textContent()).replace(/\./g,'').match(/(\d+) kg llegan y (\d+)/)
    assert(m,'Búsqueda sin resultado');assert.equal(A.volar({carga:+m[1]}).estado,'Órbita');assert.equal(A.volar({carga:+m[2]}).estado,'Suborbital')
    await p.locator('#carga').fill('2500');await p.waitForTimeout(450);assert.equal(await p.evaluate(()=>GENESIS.registro().estado),'Suborbital')
    await p.click('text=Tierra completa');await marco(p);await foto(p,'tierra');await p.click('[data-ir=campus]');await marco(p);await p.click('[data-ir=medidas]');await marco(p);assert(await p.locator('#comparacion tr').count()>=4);await foto(p,'medidas')
    assert.deepEqual(e,[]);return m.slice(1).join('–')
  }
  const movil=async()=>{
    const [p,e]=await abrir({viewport:{width:390,height:780},isMobile:true,hasTouch:true})
    const ancho=await p.evaluate(()=>document.documentElement.scrollWidth);assert(ancho<=390,'Desborde horizontal '+ancho)
    await p.tap('[data-ir=vuelo]');await p.tap('#play');const t=await p.evaluate(()=>GENESIS.lectura().tV);await p.waitForTimeout(600);assert(await p.evaluate(()=>GENESIS.lectura().tV)>t,'No reproduce')
    const c=await p.context().newCDPSession(p),g=(type,x)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x}),antes=await p.evaluate(()=>GENESIS.camara())
    await g('touchStart',[{x:190,y:250}]);for(let i=1;i<6;i++)await g('touchMove',[{x:190+i*18,y:250}]);await g('touchEnd',[]);await marco(p)
    const luego=await p.evaluate(()=>GENESIS.camara());assert(Math.hypot(...luego.map((v,i)=>v-antes[i]))>1,'El gesto no mueve la cámara');await foto(p,'movil');assert.deepEqual(e,[])
  }
  const [limite]=await Promise.all([escritorio(),movil()]);await b.close()
  console.log('OK · Chromium: montaje, seis vuelos contrastados con Node, búsqueda de carga ('+limite+' kg), cámaras, móvil emulado y gesto táctil')
})().catch(e=>{console.error(e);process.exit(1)})
