'use strict'
// Prueba en Chromium real. Requiere Playwright instalado. Uso: node mundo/centro/navegador.js [carpeta de capturas]
const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url')
const A=require('../../fisica/ascenso'),G=require('../../fisica/geo'),salida=process.argv[2]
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
  // La luz que dibuja la escena coincide con el cálculo independiente en Node, de día, de noche y en otros lugares.
  const sol=async()=>{
    const [p,e]=await abrir({viewport:{width:1100,height:700}});await p.click('[data-ir=campus]');let peor=0
    const m0=await p.evaluate(()=>GENESIS.sol().ms);await p.waitForFunction(m=>GENESIS.sol().ms>m+60000,m0,{timeout:10000})
    for(const [lat,lon,ms] of [[5.2,-52.8,Date.UTC(2027,0,1,13)],[5.2,-52.8,Date.UTC(2027,0,2,2)],[69.65,18.96,Date.UTC(2027,5,21,23)],[-90,0,Date.UTC(2027,11,31,23,59)],[40.4,-3.7,Date.UTC(2028,1,29,7)]]){
      await p.evaluate(a=>GENESIS.hora(...a),[ms,lat,lon]);await marco(p);const s=await p.evaluate(()=>GENESIS.sol()),r=G.aCampus(G.sol(ms,G.sitio(lat,lon)).enu);peor=Math.max(peor,...r.map((v,i)=>Math.abs(v-s.luz[i])))}
    assert(peor<1e-5,'Luz distinta del cálculo '+peor);await p.evaluate(()=>GENESIS.hora(Date.UTC(2027,0,2,1),5.2,-52.8));await marco(p);assert.equal(await p.locator('#cPotencia').textContent(),'0 kW');await foto(p,'noche')
    await p.selectOption('#lugar','4');await p.fill('#fecha','2027-12-22');await p.dispatchEvent('#fecha','change');assert.match(await p.locator('#resumenDia').textContent(),/Noche polar/)
    await p.selectOption('#lugar','propio');await p.fill('#lat','95');await p.dispatchEvent('#lat','change');assert.equal(await p.evaluate(()=>GENESIS.sol().sitio.lat),69.65,'Latitud imposible aceptada')
    // En vuelo, el Sol gira con el ángulo recorrido.
    await p.evaluate(()=>GENESIS.hora(Date.UTC(2027,0,1,13),5.2,-52.8));await p.click('[data-ir=vuelo]');const r=A.volar();await p.evaluate(()=>GENESIS.vuelo(3000));await marco(p)
    const s=await p.evaluate(()=>GENESIS.sol()),d=G.aCampus(G.sol(s.ms,G.sitio(5.2,-52.8)).enu),a=A.en(r.serie,3000).s/A.R;assert(Math.abs(s.vuelo[1]-(d[0]*Math.sin(a)+d[1]*Math.cos(a)))<1e-4);assert.deepEqual(e,[])
  }
  // Paseo: teclado, pared, ficha de la máquina cercana igual al planificador, y salida limpia.
  const paseo=async()=>{
    const [p,e]=await abrir({viewport:{width:900,height:600}});await p.click('#camaras >> text=A pie');const a=await p.evaluate(()=>GENESIS.pie());assert.equal(a.z,20)
    await p.keyboard.down('KeyW');await p.waitForFunction(z=>GENESIS.pie().z<z-1,a.z,{timeout:15000});await p.keyboard.up('KeyW');await marco(p)
    await p.evaluate(()=>GENESIS.pie({x:-20,z:12.4,yaw:Math.PI}));await p.keyboard.down('ArrowUp');await p.waitForTimeout(900);await p.keyboard.up('ArrowUp');assert((await p.evaluate(()=>GENESIS.pie().z))<12.8,'Atraviesa la fachada')
    const r=await p.evaluate(()=>{const e=GENESIS.estado();GENESIS.pie({x:e.robot.x-2.2,z:-10.8,yaw:-1.9});return e.robot.activo});await p.waitForFunction(()=>document.querySelector('#cerca b')?.textContent==='Robot de soldadura',null,{timeout:10000});assert.equal(!(await p.locator('#cerca span').textContent()).includes('En espera'),r)
    await foto(p,'paseo');await p.click('#andar');assert.equal(await p.evaluate(()=>GENESIS.pie()),null);assert(await p.locator('#cerca').isHidden());await p.click('[data-ir=vuelo]');await marco(p);assert.deepEqual(e,[])
  }
  const movil=async()=>{
    const [p,e]=await abrir({viewport:{width:390,height:780},isMobile:true,hasTouch:true})
    const ancho=await p.evaluate(()=>document.documentElement.scrollWidth);assert(ancho<=390,'Desborde horizontal '+ancho)
    await p.tap('[data-ir=vuelo]');await p.tap('#play');const t=await p.evaluate(()=>GENESIS.lectura().tV);await p.waitForTimeout(600);assert(await p.evaluate(()=>GENESIS.lectura().tV)>t,'No reproduce')
    const c=await p.context().newCDPSession(p),g=(type,x)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x}),antes=await p.evaluate(()=>GENESIS.camara())
    await g('touchStart',[{x:190,y:250}]);for(let i=1;i<6;i++)await g('touchMove',[{x:190+i*18,y:250}]);await g('touchEnd',[]);await marco(p)
    const luego=await p.evaluate(()=>GENESIS.camara());assert(Math.hypot(...luego.map((v,i)=>v-antes[i]))>1,'El gesto no mueve la cámara');await foto(p,'movil');
    await p.tap('[data-ir=campus]');await p.tap('#andar');const q=await p.locator('#palanca').boundingBox(),z=(await p.evaluate(()=>GENESIS.pie())).z,X=q.x+q.width/2,Y=q.y+q.height/2;await g('touchStart',[{x:X,y:Y}]);await g('touchMove',[{x:X,y:Y-45}]);await p.waitForFunction(z=>GENESIS.pie().z<z-.5,z,{timeout:15000});await g('touchEnd',[]);assert.deepEqual(e,[])
  }
  const [limite]=await Promise.all([escritorio(),movil(),Promise.resolve(sol()).then(paseo)]);await b.close()
  console.log('OK · Chromium: montaje, seis vuelos contrastados con Node, búsqueda de carga ('+limite+' kg), cámaras, Sol en cinco fechas y lugares, recorrido a pie, móvil emulado y gesto táctil')
})().catch(e=>{console.error(e);process.exit(1)})
