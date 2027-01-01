'use strict'
// Prueba en Chromium real. Requiere Playwright instalado. Uso: node mundo/centro/navegador.js [carpeta de capturas, o «» para ninguna] [partes separadas por comas]
const assert=require('node:assert/strict'),path=require('node:path'),{chromium}=require('playwright'),{pathToFileURL}=require('node:url')
const A=require('../../fisica/ascenso'),G=require('../../fisica/geo'),salida=process.argv[2]
;(async()=>{
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
  const url=pathToFileURL(path.join(__dirname,'../../Genesis-08.html')).href
  const abrir=async(o)=>{const p=await b.newPage(o),e=[];p.on('pageerror',x=>e.push(x.message));p.on('console',m=>m.type()==='error'&&e.push(m.text()));p.on('request',r=>/^https?:/.test(r.url())&&e.push('red '+r.url()))
    await p.goto(url+'?calidad=ligera');await p.waitForFunction(()=>window.GENESIS&&document.getElementById('espera').hidden,null,{timeout:60000})
    // Los destinos están en el menú único y las cámaras en su botón: se pulsan igual que lo haría una persona.
    p.ve=async s=>{await p.click('#bMenu');await p.click('#menu '+s)};p.cam=async t=>{if(await p.locator('#camaras').isHidden())await p.click('#bCamara');await p.click('#camaras button:text-is("'+t+'")')};return [p,e]}
  const foto=(p,n)=>salida&&p.screenshot({path:path.join(salida,n+'.png')}),marco=p=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,130)))))
  const escritorio=async()=>{
    const [p,e]=await abrir({viewport:{width:1100,height:700}})
    // Montaje: la escena dibuja lo que dice el planificador y avanza sola.
    const t0=await p.evaluate(()=>GENESIS.lectura().tM);await p.waitForTimeout(700);assert(await p.evaluate(()=>GENESIS.lectura().tM)>t0,'El montaje no avanza')
    const fin=await p.evaluate(()=>{const d=GENESIS.plan().duracion;GENESIS.montaje(d);return d});await marco(p);assert(fin>0)
    assert.equal(await p.locator('#piezas .hecha').count(),7);assert(await p.locator('#alVuelo').isVisible());await foto(p,'montaje-final')
    // Cada desenlace del panel coincide con una ejecución independiente en Node.
    await p.ve('[data-ir=vuelo]')
    for(const [caso,param,titulo] of [['nominal',{},'Órbita alcanzada'],['exceso',{carga:2000},'No alcanza la órbita'],['fallo',{fallo:120},'No alcanza la órbita'],['flojo',{empuje:.7},'Sin despegue'],['ref0',null,'Apogeo alcanzado'],['ref2',null,'Sin despegue']]){
      await p.click('[data-caso='+caso+']');const r=param?A.volar(param):A.referencia(caso==='ref0'?0:2)
      for(const f of [.12,.4,.8]){
        const t=r.t*f;await p.evaluate(t=>GENESIS.vuelo(t),t);await marco(p)
        const l=await p.evaluate(()=>GENESIS.lectura());assert(Math.abs(l.altura-A.en(r.serie,t).h)<.01,caso+' altura '+l.altura+' frente a '+A.en(r.serie,t).h)
      }
      await p.evaluate(t=>GENESIS.vuelo(t),r.t);await marco(p);assert.equal(await p.locator('#resultado b').textContent(),titulo,caso)
    }
    // Cambiar un parámetro recalcula y el botón de búsqueda da un límite coherente.
    await p.click('[data-caso=nominal]');await p.click('#ajustes summary');await p.click('#buscar');const m=(await p.locator('#busqueda').textContent()).replace(/\./g,'').match(/(\d+) kg llegan y (\d+)/)
    assert(m,'Búsqueda sin resultado');assert.equal(A.volar({carga:+m[1]}).estado,'Órbita');assert.equal(A.volar({carga:+m[2]}).estado,'Suborbital')
    await p.locator('#carga').fill('2500');await p.waitForTimeout(450);assert.equal(await p.evaluate(()=>GENESIS.registro().estado),'Suborbital')
    await p.cam('Tierra completa');await marco(p);await foto(p,'tierra');await p.ve('[data-ir=campus]');await marco(p);await p.ve('[data-ir=medidas]');await marco(p);assert(await p.locator('#comparacion tr').count()>=4);await foto(p,'medidas')
    assert.deepEqual(e,[]);await p.close();return m.slice(1).join('–')
  }
  // La luz que dibuja la escena coincide con el cálculo independiente en Node, de día, de noche y en otros lugares.
  const sol=async()=>{
    const [p,e]=await abrir({viewport:{width:1100,height:700}});await p.ve('[data-ir=campus]');let peor=0
    const m0=await p.evaluate(()=>GENESIS.sol().ms);await p.waitForFunction(m=>GENESIS.sol().ms>m+60000,m0,{timeout:10000})
    for(const [lat,lon,ms] of [[5.2,-52.8,Date.UTC(2027,0,1,13)],[5.2,-52.8,Date.UTC(2027,0,2,2)],[69.65,18.96,Date.UTC(2027,5,21,23)],[-90,0,Date.UTC(2027,11,31,23,59)],[40.4,-3.7,Date.UTC(2028,1,29,7)]]){
      await p.evaluate(a=>GENESIS.hora(...a),[ms,lat,lon]);await marco(p);const s=await p.evaluate(()=>GENESIS.sol()),r=G.aCampus(G.sol(ms,G.sitio(lat,lon)).enu);peor=Math.max(peor,...r.map((v,i)=>Math.abs(v-s.luz[i])))}
    assert(peor<1e-5,'Luz distinta del cálculo '+peor);await p.evaluate(()=>GENESIS.hora(Date.UTC(2027,0,2,1),5.2,-52.8));await marco(p);assert.equal(await p.locator('#cPotencia').textContent(),'0 kW');await foto(p,'noche')
    await p.selectOption('#lugar','4');await p.fill('#fecha','2027-12-22');await p.dispatchEvent('#fecha','change');assert.match(await p.locator('#resumenDia').textContent(),/Noche polar/)
    await p.selectOption('#lugar','propio');await p.fill('#lat','95');await p.dispatchEvent('#lat','change');assert.equal(await p.evaluate(()=>GENESIS.sol().sitio.lat),69.65,'Latitud imposible aceptada')
    // En vuelo, el Sol gira con el ángulo recorrido.
    await p.evaluate(()=>GENESIS.hora(Date.UTC(2027,0,1,13),5.2,-52.8));await p.ve('[data-ir=vuelo]');const r=A.volar();await p.evaluate(()=>GENESIS.vuelo(3000));await marco(p)
    const s=await p.evaluate(()=>GENESIS.sol()),d=G.aCampus(G.sol(s.ms,G.sitio(5.2,-52.8)).enu),a=A.en(r.serie,3000).s/A.R;assert(Math.abs(s.vuelo[1]-(d[0]*Math.sin(a)+d[1]*Math.cos(a)))<1e-4);assert.deepEqual(e,[]);await p.close()
  }
  // Paseo: teclado, pared, ficha de la máquina cercana igual al planificador, y salida limpia.
  const paseo=async()=>{
    const [p,e]=await abrir({viewport:{width:900,height:600}});await p.cam('A pie');const a=await p.evaluate(()=>GENESIS.pie());assert.equal(a.z,20)
    await p.keyboard.down('KeyW');await p.waitForFunction(z=>GENESIS.pie().z<z-1,a.z,{timeout:15000});await p.keyboard.up('KeyW');await marco(p)
    await p.evaluate(()=>GENESIS.pie({x:-20,z:12.4,yaw:Math.PI}));await p.keyboard.down('ArrowUp');await p.waitForTimeout(900);await p.keyboard.up('ArrowUp');assert((await p.evaluate(()=>GENESIS.pie().z))<12.8,'Atraviesa la fachada')
    const r=await p.evaluate(()=>{const e=GENESIS.estado();GENESIS.pie({x:e.robot.x-2.2,z:-10.8,yaw:-1.9});return e.robot.activo});await p.waitForFunction(()=>document.querySelector('#cerca b')?.textContent==='Robot de soldadura',null,{timeout:10000});assert.equal(!(await p.locator('#cerca span').textContent()).includes('En espera'),r)
    await foto(p,'paseo');await p.cam('Ver desde fuera');assert.equal(await p.evaluate(()=>GENESIS.pie()),null);assert(await p.locator('#cerca').isHidden());await p.ve('[data-ir=vuelo]');await marco(p);assert.deepEqual(e,[]);await p.close()
  }
  // Un solo mundo: el ensayo se lanza desde la sala, sigue al volver y es el mismo que mueve los depósitos.
  const M=require('../../termica/modelo'),C=require('../../termica/campana'),Me=require('../../investigacion/memoria'),K=require('../../investigacion/contrato'),L='#marcoPanel '
  const lista=p=>p.waitForFunction(()=>Salas.ciencia,null,{timeout:20000}),memoria=p=>p.evaluate(async()=>(await Salas.ciencia.exportar()).eventos)
  const laboratorio=async()=>{
    const [p,e]=await abrir({viewport:{width:1100,height:700}});await lista(p)
    await p.ve('#sitios button:text-is("Laboratorio térmico")');await p.waitForFunction(()=>GENESIS.laboratorio().corridas);const v=await p.evaluate(()=>GENESIS.laboratorio());assert(v.ejemplo&&v.id===null)
    v.corridas.forEach((r,i)=>{const d=M.derivar(r.parametros);assert(Math.abs(v.medidas[i].radio-d.diametro_m/2)<1e-9);assert(Math.abs(v.medidas[i].altura-d.altura_m)<1e-9)});await foto(p,'laboratorio')
    await p.evaluate(()=>GENESIS.pie({x:97.4,z:53.9,yaw:0,pitch:0}));await p.waitForSelector('#usar:visible');const antes=await p.evaluate(()=>GENESIS.pie());await p.keyboard.press('KeyE');await p.locator(L+'#ejecutar').waitFor()
    // Cambiar el volumen en el panel cambia el depósito de la sala antes de ensayar.
    await p.locator(L+'input[aria-label="Volumen (L)"][type=number]').fill('150');await p.keyboard.press('Tab');await p.waitForFunction(()=>GENESIS.laboratorio().corridas[0].parametros.volumen_m3===.15,null,{timeout:10000});assert(await p.evaluate(()=>GENESIS.laboratorio().ejemplo))
    await p.locator(L+'#ejecutar').click();await p.waitForFunction(()=>GENESIS.laboratorio().estado==='activa',null,{timeout:10000});await foto(p,'panel');await p.click('#cerrarPanel');assert(await p.locator('#panel').isHidden())
    const q=await p.evaluate(()=>GENESIS.pie());for(const k of ['x','z','yaw','pitch'])assert.equal(q[k],antes[k],'Volver cambia '+k)
    const n0=await p.evaluate(()=>GENESIS.laboratorio().hechos);assert(n0<12);await p.waitForFunction(()=>GENESIS.laboratorio().estado==='completa',null,{timeout:40000});const c=(await p.evaluate(()=>Salas.cuaderno()))[0];assert(c.ensayos.length>n0)
    // La sala enseña la misma campaña y los mismos números que un cálculo independiente en Node.
    for(let i=0;i<3;i++){const l=await p.evaluate(()=>GENESIS.laboratorio()),h=c.hipotesis[l.h],r=[h.ref,h.prueba].map(o=>M.simular({...c.base,...o}));assert.equal(l.id,c.id);assert.equal(l.coincide,true);assert.equal(l.veredicto,c.veredictos[l.h].estado)
      assert(Math.abs(C.METRICAS[h.metrica].calcular(...r)-l.valor)<1e-9);r.forEach((x,k)=>{assert(Math.abs(l.corridas[k].metricas.T_final_K-x.metricas.T_final_K)<1e-9);assert(Math.abs(l.medidas[k].radio-x.derivados.diametro_m/2)<1e-9)});await p.evaluate(()=>GENESIS.siguiente())}
    // Entrar y salir muchas veces, incluso antes de que termine de abrirse, no deja paneles, oyentes ni ensayos.
    for(let i=0;i<20;i++)await p.evaluate(i=>{GENESIS.abrir(i%2?'termica':'investigacion');if(i%3)GENESIS.cerrar()},i);await p.evaluate(()=>GENESIS.cerrar());await marco(p)
    assert.equal(await p.locator('#marcoPanel>div').count(),0);assert.equal(await p.evaluate(()=>Salas.ciencia.oyentes()),0);assert.equal(await p.evaluate(()=>Salas.ciencia.instantanea().totales.encargos),1);await foto(p,'laboratorio-campana');assert.deepEqual(e,[]);await p.close()
  }
  // El equipo trabaja mientras se recorre el campus. Cada cosa que se mueve se contrasta con la memoria reconstruida en Node.
  const ciencia=async()=>{
    const [p,e]=await abrir({viewport:{width:1100,height:700}});await lista(p);await p.ve('[data-abrir=investigacion]');await p.locator(L+'#limite').selectOption('6');await p.locator(L+'#empezar').click();await p.waitForFunction(()=>Salas.ciencia.instantanea().estado==='investigando');await p.keyboard.press('Escape');assert(await p.locator('#panel').isHidden())
    await p.waitForFunction(()=>Object.values(GENESIS.sede().acciones).some(a=>a!=='esperar'),null,{timeout:20000});await p.evaluate(()=>GENESIS.pie({x:60.4,z:97.2,yaw:.1,pitch:0}));await marco(p);await foto(p,'sede')
    // Recargar a mitad: continúa sola, sin perder ni repetir estudios.
    await p.waitForFunction(()=>Salas.ciencia.instantanea().secuencia>14,null,{timeout:30000});const s0=await p.evaluate(()=>Salas.ciencia.instantanea().secuencia);await p.reload();await p.waitForFunction(()=>window.GENESIS&&document.getElementById('espera').hidden,null,{timeout:60000});await p.ve('[data-ir=campus]');await p.evaluate(()=>GENESIS.andar('Centro de control'))
    await p.waitForFunction(()=>{const c=GENESIS.sede().campus;return c&&c.estado==='parada'&&c.tareas.filter(t=>t.estado!=='pendiente').length===6},null,{timeout:70000})
    const s=await p.evaluate(()=>GENESIS.sede()),ev=await memoria(p),k=K.campus(Me.reconstruir(ev));assert(ev.length>s0);assert.equal(s.campus.huella,k.huella);assert.deepEqual(s.campus.tareas,k.tareas);assert.equal(s.libros,6);assert.equal(s.resumen.total,6);await p.waitForFunction(()=>Object.values(GENESIS.sede().acciones).every(a=>a==='esperar'))
    await p.evaluate(()=>GENESIS.pie({x:48.6,z:94,yaw:.25,pitch:.02}));await marco(p);await foto(p,'biblioteca');assert.deepEqual(e,[]);await p.close()
  }
  // Centro de energía: los bancos obedecen al motor de la 06 y el cuaderno es el mismo.
  const energia=async()=>{
    const Ap=require('../apagon'),[p,e]=await abrir({viewport:{width:1100,height:700}});await p.ve('#sitios button:text-is("Centro de energía")');await p.waitForFunction(()=>GENESIS.energia().lecturas[1])
    const igual=async r=>{for(let i=0;i<4;i++){const s=await p.evaluate(()=>GENESIS.energia());assert.deepEqual(s.lecturas[0],Ap.instante(r.entrada,r.control,s.minuto));await p.waitForTimeout(400)}}
    await igual(Ap.investigar(Ap.ejemplo));await p.evaluate(()=>GENESIS.pie({x:-102.9,z:15,yaw:-1.57,pitch:0}));await p.waitForFunction(()=>document.querySelector('#cerca b')?.textContent==='Mesa de ensayo');await p.keyboard.press('KeyE')
    const q=await p.evaluate(()=>GENESIS.pie());await p.fill('#panel [name=bateria]','320');await p.click('#probarEnergia');const r=Ap.investigar({...Ap.ejemplo,bateria:320});assert.deepEqual(await p.evaluate(()=>GENESIS.energia().informe),JSON.parse(JSON.stringify(r)))
    await p.fill('#panel [name=horas]','0');await p.evaluate(()=>document.querySelector('#panel form').requestSubmit());assert.match(await p.locator('#panel [role=alert]').textContent(),/Duración del corte/);assert.equal(await p.evaluate(()=>GENESIS.energia().informe.entrada.horas),8)
    await p.click('#guardarEnergia');await foto(p,'energia-panel');await p.keyboard.press('Escape');const z=await p.evaluate(()=>GENESIS.pie());assert.deepEqual([z.x,z.z,z.yaw],[q.x,q.z,q.yaw]);await marco(p);await igual(r)
    const t=await p.evaluate(()=>GENESIS.energia().titulos[1]);await p.evaluate(()=>GENESIS.siguienteEnergia());assert.notEqual(await p.evaluate(()=>GENESIS.energia().titulos[1]),t);await p.evaluate(()=>GENESIS.andar('Centro de energía'));await marco(p);await foto(p,'energia')
    // La versión 06, sin tocarla, lee el mismo ensayo.
    const guardado=await p.evaluate(()=>JSON.parse(localStorage.getItem('genesis.apagones.06')));assert.equal(guardado.length,1);Ap.replicar(guardado[0].informe);await p.goto(pathToFileURL(path.join(__dirname,'../../Genesis-06.html')).href);await p.waitForFunction(()=>document.getElementById('historial').options.length===1);assert.deepEqual(e,[]);await p.close()
  }
  // Electricidad y agua caliente: lo dibujado sigue la serie de B y cada interruptor cambia su equipo.
  const acople=async()=>{
    const I=require('./instalacion');globalThis.CasosGenesis=require('../../investigacion/mundo/casos');globalThis.AcopleGenesis=require('node:vm').runInNewContext(require('node:fs').readFileSync(path.join(__dirname,'../../investigacion/mundo/electricidad-calor.js'),'utf8')+';AcopleGenesis',{console,TextEncoder})
    const [p,e]=await abrir({viewport:{width:1100,height:700}}),sigue=async()=>{const s=await p.evaluate(()=>GENESIS.instalacion());I.elegir(s.caso);const l=I.lectura(I.correr(s.cambios),s.t);assert.deepEqual(s.lectura,JSON.parse(JSON.stringify(l)));const E=s.estado,C=24.1*3.6e6/5;assert(Math.abs(E.llenos-l.bateria_J/C)<.01);assert.equal(E.modulos,s.cambios.bateria?6:5);assert.equal(E.funda,s.cambios.aislante?1:0);assert.deepEqual(E.pulsos,{sol:l.sol_W>1,descarga:l.descarga_W>1,calor:l.calor_W>1,casa:l.casa_W-l.falta_W>1});return s}
    await p.evaluate(()=>GENESIS.ir('campus'));await p.ve('#sitios button:has-text("Electricidad y agua caliente")');await p.waitForFunction(()=>GENESIS.instalacion().t>0);await foto(p,'instalacion');for(let i=0;i<5;i++){await sigue();await p.waitForTimeout(700)}
    for(const [k,x] of [['bateria',89.8],['aislante',86.98]]){await p.evaluate(x=>GENESIS.pie({x,z:59.6,yaw:Math.PI,pitch:0}),x);await p.waitForFunction(()=>/Probar el cambio/.test(document.getElementById('usar').textContent));await p.keyboard.press('KeyE');await p.waitForFunction(k=>GENESIS.instalacion().cambios[k],k);await marco(p);await sigue()}
    await p.evaluate(()=>GENESIS.abrir('instalacion'));await p.uncheck('#panel [name=aislante]');assert.match(await p.locator('#panel table').textContent(),/34,5 kWh/);await p.selectOption('#panel [name=caso]','febrero');await p.check('#panel [name=horario]');assert.match(await p.locator('#panel').textContent(),/ya no carga la batería/);await foto(p,'instalacion-panel');await p.click('#cerrarPanel');await marco(p);assert.equal((await sigue()).cambios.aislante,false);
    // Termo real (B-B3-03): lectura igual a la serie, tres franjas distintas y el panel mueve la pantalla.
    await p.evaluate(()=>GENESIS.andar('Un termo de verdad'));await p.waitForFunction(()=>/Ver las medidas/.test(document.getElementById('usar').textContent));await p.waitForFunction(()=>GENESIS.termo().h>1);{const a=await p.evaluate(()=>{const t=GENESIS.termo(),s=TermoGenesis.serie.reduce((m,x)=>Math.abs(x[0]-t.h)<Math.abs(m[0]-t.h)?x:m);return {t,s}});assert(Math.abs(a.t.media-a.s[1])<.6);assert.equal(new Set(a.t.colores).size,3);assert.equal(Math.round(a.t.horas),64)}await foto(p,'termo-real');await p.keyboard.press('KeyE');await p.locator('#panel input[type=range]').fill('12');await p.waitForFunction(()=>{const t=GENESIS.termo();return Math.round(t.horas)===12&&!t.registrada});await p.getByText('Volver a las 64 h registradas').click();await p.waitForFunction(()=>GENESIS.termo().registrada);await foto(p,'termo-panel');await p.click('#cerrarPanel')
    // Medir la fuga (B-G08-04): de las lecturas al borrador y a los depósitos de la sala.
    await p.evaluate(()=>GENESIS.pie({x:94,z:59.8,yaw:Math.PI,pitch:-.1}));await p.waitForFunction(()=>document.getElementById('usar').textContent.startsWith('Meter mis lecturas'));await foto(p,'fuga-puesto');await p.keyboard.press('KeyE');await p.click('#panel #ejemplo');assert.match(await p.locator('#panel #rango').innerText(),/Entre 1,8 y 3,6/);await foto(p,'fuga');await p.click('#panel #usar');await p.waitForFunction(()=>document.getElementById('tituloPanel').textContent==='Laboratorio térmico');await p.click('#cerrarPanel');await p.waitForFunction(()=>Math.abs(GENESIS.laboratorio().corridas?.[0].parametros.volumen_m3-.1525)<1e-9);assert.deepEqual(e,[]);await p.close()
  }
  // Espacio: posiciones de Astros, sombra del eclipse donde dice el cálculo y Luna del campus en su sitio.
  const espacio=async()=>{
    const As=require('../../fisica/astros'),Ge=require('../../fisica/geo'),S=As.crear(),[p,e]=await abrir({viewport:{width:1100,height:700}}),quieto=async()=>{await p.waitForFunction(()=>!GENESIS.espacio().viaje,null,{timeout:30000});await marco(p)},cerca=(a,b,x)=>a.forEach((v,i)=>assert(Math.abs(v-b[i])<=x,a+' | '+b))
    // Desde el observatorio del campus, a pie.
    await p.evaluate(()=>{GENESIS.andar('Energía y observatorio');GENESIS.pie({x:-96,z:84,yaw:0,pitch:0})});await p.waitForFunction(()=>/Mirar al espacio/.test(document.getElementById('usar').textContent));const ms=Date.UTC(2027,0,25,1);await p.evaluate(ms=>GENESIS.hora(ms,5.2,-52.8),ms);await marco(p)
    {const s=await p.evaluate(()=>GENESIS.espacio()),c=As.cielo(S,'luna',ms,Ge.sitio(5.2,-52.8),Ge),a=c.altura*Math.PI/180,z=c.azimut*Math.PI/180;cerca(s.lunaCampus,[Math.cos(a)*Math.sin(z),Math.sin(a),-Math.cos(a)*Math.cos(z)],1e-5);await p.evaluate(z=>GENESIS.pie({x:130,z:60,yaw:-z,pitch:.2}),z);await p.waitForTimeout(500);await foto(p,'luna-campus');await p.evaluate(()=>GENESIS.pie({x:-96,z:84,yaw:0,pitch:0}));await p.waitForFunction(()=>/Mirar al espacio/.test(document.getElementById('usar').textContent))}
    await p.keyboard.press('KeyE');await quieto();let s=await p.evaluate(()=>GENESIS.espacio());assert.equal(s.ms,ms);const l=S.desdeTierra('luna',ms);cerca(s.luna2,[l[0]/1000,l[2]/1000,-l[1]/1000],1e-6);assert(Math.hypot(...s.camara)>900);await foto(p,'espacio')
    // Máximo del 2 de agosto de 2027: la mancha está en el punto calculado y solo allí.
    const E=As.eclipses(S),i=E.findIndex(e=>e.tipo==='sol'&&e.ms>Date.UTC(2027,6,1)),q=E[i];await p.evaluate(i=>{GENESIS.verEclipse(i);document.getElementById('play').click();document.getElementById('eConstel').click()},i);await p.evaluate(ms=>GENESIS.hora(ms),q.ms);await quieto()
    const luz=async(a,b)=>{const [x,y]=await p.evaluate(([a,b])=>GENESIS.proyectar(a,b),[a,b]),r=await p.locator('#lienzo').boundingBox(),d=await p.screenshot({clip:{x:r.x+(x+1)/2*r.width-2,y:r.y+(1-y)/2*r.height-2,width:4,height:4}});return p.evaluate(async b=>{const i=await createImageBitmap(await(await fetch('data:image/png;base64,'+b)).blob()),c=new OffscreenCanvas(4,4).getContext('2d');c.drawImage(i,0,0);const v=c.getImageData(0,0,4,4).data;let s=0;for(let k=0;k<64;k+=4)s+=v[k]+v[k+1]+v[k+2];return s/48},d.toString('base64'))}
    await foto(p,'eclipse');const sombra=await luz(q.lugar.lat,q.lugar.lon),fuera=await luz(8,0),norte=await luz(50,20);assert(sombra<25&&fuera>90&&norte>40,[sombra,fuera,norte].join());await p.evaluate(ms=>GENESIS.hora(ms+864e5),q.ms);await marco(p);assert(await luz(q.lugar.lat,q.lugar.lon)>90)
    for(const v of ['Luna','Sistema solar','Tierra']){await p.cam(v);await quieto()}assert.equal((await p.evaluate(()=>GENESIS.espacio())).foco,'tierra');assert.equal(await p.locator('#eEclipses button').count(),E.length)
    await p.evaluate(()=>GENESIS.hora(Date.UTC(2040,0,1)));await p.click('#eVolver');await marco(p);assert(await p.locator('#rotulos span:visible').count()===0);await p.ve('[data-ir=espacio]');await marco(p);assert((await p.evaluate(()=>GENESIS.espacio())).ms<Date.UTC(2029,0,1));assert.deepEqual(e,[]);await p.close()
  }
  // Traslado: la escena sigue al cálculo, el viento detiene la maniobra y el vehículo es uno solo de la nave a la plataforma.
  const traslado=async()=>{
    const Tr=require('../../fisica/traslado'),P=Tr.planificar(),[p,e]=await abrir({viewport:{width:1100,height:700}}),en=async t=>{await p.evaluate(t=>GENESIS.traslado(t),t);await marco(p);return p.evaluate(()=>GENESIS.traslado())},cerca=(a,b)=>a.forEach((v,i)=>assert(Math.abs(v-b[i])<1e-6,a+' | '+b))
    await p.evaluate(()=>{GENESIS.montaje(GENESIS.plan().duracion)});await p.waitForSelector('#alVuelo:visible');await p.click('#alVuelo')
    for(const t of [10,P.cargado[0]+30,700,1300,P.cargado[1]+5,P.duracion]){const r=await en(t),q=Tr.estado(P,t);cerca(r.dibujo.carro,[q.x,q.suelo,q.z]);assert(Math.abs(r.dibujo.marco-q.rel-Tr.CARRO.brazo)<1e-6);if(t<P.cargado[0])assert.equal(r.nave,null);else cerca(r.nave,q.vehiculo);assert.equal(r.motores,false);if(t===700||t===1300)await foto(p,'traslado-'+t)}
    await p.click('#tReiniciar');await en(P.etapas.find(k=>k.id==='salir').inicio+25);await p.locator('#racha').fill('40');await p.uncheck('#tCierres');await p.click('#play');await p.waitForFunction(()=>GENESIS.traslado().parado,null,{timeout:30000});assert.match(await p.locator('#tEstado').textContent(),/Parado por el viento.*Con los cierres puestos sí podría/);let a=(await p.evaluate(()=>GENESIS.traslado())).t;await p.waitForTimeout(600);assert.equal((await p.evaluate(()=>GENESIS.traslado())).t,a)
    await p.check('#tCierres');await p.waitForFunction(a=>GENESIS.traslado().t>a+5,a,{timeout:30000});await en(P.duracion);await p.ve('[data-ir=campus]');await marco(p);cerca((await p.evaluate(()=>GENESIS.traslado())).nave,[330,3.2,-70]);await p.ve('[data-ir=traslado]');await p.click('#tLanzar');await marco(p);assert.equal((await p.evaluate(()=>GENESIS.lectura())).vista,'vuelo');assert.deepEqual(e,[]);await p.close()
  }
  // Apagón con reserva y baterías reales, dentro del centro de energía.
  const apagon=async()=>{
    const [p,e]=await abrir({viewport:{width:1100,height:700}});await p.evaluate(()=>GENESIS.andar('Apagón con reserva'));await p.waitForFunction(()=>GENESIS.reserva().hora>3,null,{timeout:30000});await foto(p,'reserva')
    await p.evaluate(()=>GENESIS.pie({x:-114.6,z:16.9}));await p.waitForFunction(()=>/Cambiar la reserva/.test(document.getElementById('usar').textContent));await p.keyboard.press('KeyE');await marco(p);assert.equal((await p.evaluate(()=>GENESIS.reserva())).datos.umbral,50)
    await p.evaluate(()=>GENESIS.abrir('reserva'));await p.locator('#panel [name=umbral]').fill('30');const t=await p.locator('#panel').textContent();assert(/A las 64 h/.test(t)&&/22 h más a lo imprescindible/.test(t));await p.selectOption('#panel [name=casoReserva]','julio');assert.match(await p.locator('#panel').textContent(),/Con este sol no falta nada/);assert.equal((await p.evaluate(()=>GENESIS.reserva())).datos.caso,'julio');await p.keyboard.press('Escape')
    await p.evaluate(()=>GENESIS.abrir('baterias'));await p.locator('#panel .chip').first().waitFor({timeout:8000});assert.deepEqual((await p.locator('#panel .chip').allTextContents()).slice(0,3).map(x=>x.replace(/^\W+/,'')),['Se cumple','No se cumple','No se cumple'],'El resultado de las baterías reales debe verse como salió');await p.setViewportSize({width:390,height:844});await p.evaluate(()=>GENESIS.abrir('reserva'));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.getElementById('marcoPanel').scrollWidth<=document.getElementById('marcoPanel').clientWidth+1));await foto(p,'reserva-movil');assert.deepEqual(e,[]);await p.close()
  }
  // Banco de flexión: lo dibujado mide lo calculado, y una predicción registrada se comprueba después.
  const flexion=async()=>{
    const [p,e]=await abrir({viewport:{width:1100,height:700}}),E=require('../../fisica/estante'),mira=async()=>{await marco(p);const s=await(await p.waitForFunction(()=>{const f=GENESIS.flexion();return f.carga===1&&f},null,{timeout:60000})).jsonValue(),r=E.predecir(s.datos.medida,s.datos.nueva,s.datos);assert(Math.abs(s.medida.hundido-s.datos.hundimiento_m)<2e-5,JSON.stringify(s));assert(Math.abs(s.nueva.hundido-r.central_m)<2e-5,JSON.stringify(s));assert(Math.abs(s.nueva.largo-s.datos.nueva.vano_m*1.08)<1e-6);return s}
    await p.evaluate(()=>GENESIS.andar('Banco de flexión'));await p.waitForFunction(()=>/Probar con mi tabla/.test(document.getElementById('usar').textContent));await mira();await foto(p,'flexion');await p.keyboard.press('KeyE');await p.fill('#panel [name=vano2]','120');await p.selectOption('#panel [name=modo2]','repartido');await p.fill('#panel [name=baja]','0.2');assert(await p.locator('#panel button:text-is("Registrar antes de cargar")').isDisabled());assert.match(await p.locator('#panel [role=alert]').textContent(),/más peso/);await p.fill('#panel [name=baja]','5');const s=await mira();assert.equal(s.datos.nueva.vano_m,1.2)
    await p.click('#panel button:text-is("Registrar antes de cargar")');await p.fill('#panel table input','900');await p.click('#panel button:text-is("Comprobar")');assert.match(await p.locator('#panel table').textContent(),/Falla/);await p.click('#panel button:text-is("Registrar antes de cargar")');await p.fill('#panel table input',(s.resultado.central_m*1000).toFixed(1));await p.click('#panel button:text-is("Comprobar")');assert.match(await p.locator('#panel').textContent(),/Comprobadas: 2. Aciertan 1/);await foto(p,'flexion-panel')
    await p.reload();await p.waitForFunction(()=>window.GENESIS);await p.evaluate(()=>{GENESIS.andar('Banco de flexión');GENESIS.abrir('estante')});assert.match(await p.locator('#panel').textContent(),/Comprobadas: 2/);await p.setViewportSize({width:390,height:844});await marco(p);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await foto(p,'flexion-movil');assert.deepEqual(e,[]);await p.close()
  }
  // Observatorio: el tubo apunta a donde dice el cálculo, y la ubicación del dispositivo cambia la noche.
  const observatorio=async()=>{
    const As=require('../../fisica/astros'),Ge=require('../../fisica/geo'),S=As.crear(),ms=Date.UTC(2027,0,20,1),[p,e]=await abrir({viewport:{width:1100,height:700},geolocation:{latitude:40.4168,longitude:-3.7038},permissions:['geolocation']})
    await p.evaluate(ms=>{GENESIS.hora(ms,5.2,-52.8);GENESIS.andar('Observatorio')},ms);for(const k of ['jupiter','luna']){await p.evaluate(k=>GENESIS.observatorio(k),k);const c=As.cielo(S,k,ms,Ge.sitio(5.2,-52.8),Ge),a=c.altura*Math.PI/180,z=c.azimut*Math.PI/180,v=[Math.cos(a)*Math.sin(z),Math.sin(a),-Math.cos(a)*Math.cos(z)];await p.waitForFunction(v=>{const o=GENESIS.observatorio();return o.ahora&&o.apunta.reduce((s,x,i)=>s+x*v[i],0)>.99999},v,{timeout:60000})}await foto(p,'observatorio')
    await p.evaluate(()=>GENESIS.pie({x:-96,z:69.4,yaw:Math.PI,pitch:0}));await p.waitForFunction(()=>/Apuntar al siguiente/.test(document.getElementById('usar').textContent));await p.keyboard.press('KeyE');assert.equal((await p.evaluate(()=>GENESIS.observatorio())).objeto,'mercurio')
    await p.evaluate(()=>GENESIS.abrir('observatorio'));await p.click('#panel button:text-is("Usar mi ubicación")');await p.waitForFunction(()=>document.querySelector('#panel [name=latNoche]').value==='40.4');const s=await p.evaluate(()=>GENESIS.sol());assert.deepEqual([s.sitio.lat,s.sitio.lon],[40.4,-3.7]);await p.click('#panel button:text-is("Marte")');assert.match(await p.locator('#panel').textContent(),/Marte se ve de \d\d:\d\d a/);assert.equal(await p.locator('#panel table tr').count(),7)
    await p.setViewportSize({width:390,height:844});await marco(p);assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await foto(p,'observatorio-movil');assert.deepEqual(e,[]);await p.close()
  }
  const movil=async()=>{
    const [p,e]=await abrir({viewport:{width:390,height:780},isMobile:true,hasTouch:true})
    const ancho=await p.evaluate(()=>document.documentElement.scrollWidth);assert(ancho<=390,'Desborde horizontal '+ancho)
    await p.ve('[data-ir=vuelo]');await p.tap('#play');const t=await p.evaluate(()=>GENESIS.lectura().tV);await p.waitForTimeout(600);assert(await p.evaluate(()=>GENESIS.lectura().tV)>t,'No reproduce')
    const c=await p.context().newCDPSession(p),g=(type,x)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x}),antes=await p.evaluate(()=>GENESIS.camara())
    await g('touchStart',[{x:190,y:250}]);for(let i=1;i<6;i++)await g('touchMove',[{x:190+i*18,y:250}]);await g('touchEnd',[]);await marco(p)
    const luego=await p.evaluate(()=>GENESIS.camara());assert(Math.hypot(...luego.map((v,i)=>v-antes[i]))>1,'El gesto no mueve la cámara');await foto(p,'movil');
    await p.ve('[data-ir=campus]');await p.cam('A pie');const q=await p.locator('#palanca').boundingBox(),z=(await p.evaluate(()=>GENESIS.pie())).z,X=q.x+q.width/2,Y=q.y+q.height/2;await g('touchStart',[{x:X,y:Y}]);await g('touchMove',[{x:X,y:Y-45}]);await p.waitForFunction(z=>GENESIS.pie().z<z-.5,z,{timeout:15000});await g('touchEnd',[]);assert.deepEqual(e,[]);await p.close()
  }
  // Inmersión y control: nada se pisa en ningún tamaño, todo se alcanza con el dedo y el estado sobrevive al giro.
  const TAMANOS={telefono:[[844,390],[915,412],[390,780],[360,800],[412,915]],mesa:[[1280,720],[1920,1080]]}
  const criticos=p=>p.evaluate(()=>{
    const ver=n=>{const r=n.getBoundingClientRect(),s=getComputedStyle(n);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&s.display!=='none'?[n.id||n.className,r.left,r.top,r.right,r.bottom]:null}
    const l=['#bMenu','#bCamara','#bPanel','#bPantalla','#tiempo','#cerca','#palanca','#cajon','#alerta','.lectura'].flatMap(s=>[...document.querySelectorAll(s)].map(ver)).filter(Boolean),mal=[]
    l.forEach((a,i)=>{if(a[1]<-.5||a[2]<-.5||a[3]>innerWidth+.5||a[4]>innerHeight+.5)mal.push(a[0]+' se sale');l.slice(i+1).forEach(b=>{if(Math.min(a[3],b[3])-Math.max(a[1],b[1])>.5&&Math.min(a[4],b[4])-Math.max(a[2],b[2])>.5)mal.push(a[0]+' pisa '+b[0])})})
    for(const b of document.querySelectorAll('#barra button,#tiempo button,.pestanas button,#cerca button')){const v=ver(b);if(v&&(v[4]-v[2]<43.5||v[3]-v[1]<43.5))mal.push((b.id||b.textContent)+' pequeño')}
    for(const x of document.querySelectorAll('.lectura,.lectura b,.lectura small,#barra button,.pestanas'))if(ver(x)&&x.scrollWidth>x.clientWidth+1)mal.push((x.id||x.textContent)+' se corta')
    for(const x of document.querySelectorAll('.lectura>div')){const v=ver(x),l=ver(x.parentNode);if(v&&(v[3]>l[3]+.5||v[1]<l[1]-.5))mal.push(x.textContent+' fuera del tablero')}
    {const c=document.getElementById('cajon'),b=document.getElementById('cerrarCajon').getBoundingClientRect();if(!c.hidden&&(c.scrollWidth>c.clientWidth||b.right>innerWidth-2))mal.push('cajón desborda')}
    if(document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight)mal.push('la página se desplaza')
    const e=document.getElementById('escena').getBoundingClientRect(),c=document.getElementById('cajon');return {mal,escena:e.width*e.height/innerWidth/innerHeight,cajon:c.hidden?0:c.offsetWidth/innerWidth,baja:c.hidden||c.scrollHeight<=c.clientHeight||getComputedStyle(c).overflowY==='auto'}})
  const huecos=async grupo=>{
    const movil=grupo==='telefono',[p,e]=await abrir({viewport:{width:844,height:390},isMobile:movil,hasTouch:movil}),fallos=[]
    for(const [w,h] of TAMANOS[grupo]){await p.setViewportSize({width:w,height:h})
      for(const vista of ['taller','vuelo','campus','espacio','pie'])for(const m of ['explorar','experimento','datos']){
        await p.evaluate(([v,m])=>{if(v==='pie'){GENESIS.andar('Integración de vehículos');GENESIS.pie({x:-20,z:-8.2,yaw:0})}else GENESIS.ir(v);Interfaz.modo(m);Interfaz.consejo('')},[vista,m]);await marco(p);const r=await criticos(p),n=[w+'×'+h,vista,m].join(' ')
        fallos.push(...r.mal.map(x=>n+': '+x));if(!r.baja)fallos.push(n+': cajón sin desplazamiento');if(m==='explorar'&&r.escena<.999)fallos.push(n+': la escena no ocupa todo');if(m!=='explorar'&&movil&&w>h&&(r.cajon<.25||r.cajon>.35))fallos.push(n+': cajón '+r.cajon)}}
    assert.deepEqual(fallos,[]);assert.deepEqual(e,[]);await p.close()
  }
  // Ver el cohete y sus datos a la vez, del ascenso al final y con fallo. Las cifras son las del motor, calculadas aquí aparte.
  const tablas=p=>()=>p.evaluate(()=>Object.fromEntries([...document.querySelectorAll('.lectura>div')].filter(d=>d.getBoundingClientRect().width>1).map(d=>[d.children[0].textContent,d.children[1].textContent])))
  const tablero=async()=>{
    const [p,e]=await abrir({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),n=(v,d=0)=>v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}),lee=tablas(p)
    for(const [caso,param,t] of [['nominal',{},90],['fallo',{fallo:120},90],['flojo',{empuje:.7},4]]){
      const r=A.volar(param);await p.evaluate(()=>{GENESIS.ir('vuelo');Interfaz.modo('experimento')});await p.tap('[data-caso='+caso+']')
      for(const [w,h] of [[844,390],[915,412],[390,780],[360,800],[1280,720]]){await p.setViewportSize({width:w,height:h});await p.tap('#bPantalla');await p.waitForFunction(()=>Interfaz.dentro()&&Interfaz.estado==='explorar');for(const s of [t,r.t]){
        await p.evaluate(t=>GENESIS.vuelo(t),s);await marco(p);const q=A.en(r.serie,s),l=await lee(),f=[w+'×'+h,caso,s.toFixed(0)].join(' ');assert.equal(l.Aceleración,n(q.a/A.G0,2)+' g',f);assert.equal(l.Velocidad,q.v<3000?n(q.v)+' m/s':n(q.v/1000,2)+' km/s',f);assert(l.Altitud&&l.Fase&&/^T\+/.test(l.Tiempo),f+JSON.stringify(l))
        if(s===r.t&&caso!=='nominal')assert.match(await p.locator('#alerta').innerText(),/No alcanza la órbita|Sin despegue/,f);const m=await criticos(p);assert.deepEqual(m.mal,[],f);assert(m.escena>.999);assert(await p.locator('#tiempo').isVisible());if(caso==='fallo'&&w!==915)await foto(p,'vuelo-'+w+(s===t?'-sube':'-fin'))}
        await p.tap('#bPantalla');await p.waitForFunction(()=>!Interfaz.dentro()&&Interfaz.estado==='experimento')}
      await p.setViewportSize({width:844,height:390});await p.tap('#bPantalla');await p.waitForFunction(()=>Interfaz.dentro()&&Interfaz.estado==='explorar');await p.evaluate(t=>GENESIS.vuelo(t),t);await marco(p);const a=await lee();await p.tap('#bPanel');await marco(p);assert.equal((await lee()).Altitud,a.Altitud);await p.tap('#cerrarCajon');await marco(p);assert.deepEqual(await lee(),a);await p.evaluate(()=>GENESIS.correr());await p.waitForFunction(x=>document.getElementById('relojV').textContent!==x,a.Tiempo)
      await p.tap('#bPantalla');await p.waitForFunction(()=>!Interfaz.dentro()&&Interfaz.estado==='experimento');assert(await p.evaluate(t=>GENESIS.lectura().tV>t,t),'Al salir se pierde el instante')
    }
    assert.deepEqual(e,[]);await p.close()
  }
  const equipos=async()=>{
    const [p,e]=await abrir({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),lee=tablas(p)
    // Lo mismo en un laboratorio: el termo real, con medido y calculado, y la casa con batería.
    await p.evaluate(()=>GENESIS.andar('Un termo de verdad'));await p.waitForFunction(()=>GENESIS.termo().modelo!==null&&document.querySelector('#hudPie small')?.textContent==='Tiempo del ensayo',null,{timeout:40000});const u=await p.evaluate(()=>{const t=GENESIS.termo(),s=TermoGenesis.serie.reduce((m,x)=>Math.abs(x[0]-t.h)<Math.abs(m[0]-t.h)?x:m);return {h:t.h,medida:s[1],media:t.media,modelo:t.modelo,error:t.error}});assert(Math.abs(u.media-u.medida)<.6);assert(Math.abs(u.error-(u.modelo-u.media))<1e-9);const l=await lee();for(const k of ['Medido','Calculado','Diferencia','Sala'])assert.match(l[k],/°C$/,k);await p.waitForFunction(h=>document.querySelector('#hudPie b').textContent!==h,l['Tiempo del ensayo']);await foto(p,'termo-tablero')
    const PRIMERO={'Electricidad y agua caliente':'Pide la casa','Laboratorio térmico':'De prueba','Apagón con reserva':'Lo imprescindible','Centro de energía':'Plan propuesto',Observatorio:'Objeto','Banco de flexión':'Tu tabla','Centro de control':'Equipo'}
    for(const k of ['Electricidad y agua caliente','Laboratorio térmico','Apagón con reserva','Centro de energía','Observatorio','Banco de flexión','Centro de control'])for(const [w,h] of [[844,390],[360,800]]){await p.setViewportSize({width:w,height:h});await p.evaluate(k=>GENESIS.andar(k),k);await p.waitForTimeout(700);await marco(p);const x=Object.entries(await lee());assert(x.some(a=>a[0]===PRIMERO[k]),k+' enseña '+x);assert(x.length>=2&&x.every(a=>a[1]&&!/NaN|undefined|null/.test(a[1])),k+JSON.stringify(x));assert.deepEqual(await p.evaluate(a=>a.filter(k=>!Interfaz.EXPLICA[k]),x.map(a=>a[0])),[],k);assert.deepEqual((await criticos(p)).mal,[],k+' '+w)}
    const sin=await p.evaluate(()=>{const s=new Set();for(const d of document.querySelectorAll('.lectura small'))if(!Interfaz.EXPLICA[d.textContent]&&d.id!=='piezaAhora')s.add(d.textContent);return [...s]});assert.deepEqual(sin,[],'Dato sin explicación');assert.deepEqual(e,[]);await p.close()
  }
  const inmersion=async()=>{
    const [p,e]=await abrir({viewport:{width:390,height:780},isMobile:true,hasTouch:true}),pie=()=>p.evaluate(()=>GENESIS.pie()),dedos=()=>p.evaluate(()=>GENESIS.dedos())
    const c=await p.context().newCDPSession(p),g=(type,...x)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x.map(([id,x,y])=>({id,x,y}))})
    // Pantalla completa de verdad con un toque, y salida con el mismo botón.
    await p.tap('#bPantalla');await p.waitForFunction(()=>document.fullscreenElement&&Interfaz.dentro());await foto(p,'completa');await p.tap('#bPantalla');await p.waitForFunction(()=>!document.fullscreenElement&&!Interfaz.dentro())
    // Tres toques hasta una pregunta, y el menú se cierra solo.
    await p.tap('#bMenu');await foto(p,'menu');await p.tap('#menu [data-abrir=termo]');assert(await p.locator('#panel').isVisible());assert(await p.locator('#menu').isHidden());await p.tap('#cerrarPanel')
    // Dos dedos a la vez: el izquierdo anda y el derecho mira. Girar el teléfono a mitad suelta los dos y no mueve a nadie.
    await p.evaluate(()=>{GENESIS.andar('Integración de vehículos');GENESIS.pie({x:3,z:22,yaw:0,pitch:0})});await p.setViewportSize({width:844,height:390});await p.waitForTimeout(400);const a=await pie();assert(Math.hypot(a.x-3,a.z-22)<1e-6,'El giro mueve a la persona')
    await g('touchStart',[1,150,260]);await g('touchStart',[1,150,260],[2,600,200]);assert.deepEqual(await dedos(),{anda:true,miran:1});for(let i=1;i<7;i++)await g('touchMove',[1,150,260-i*7],[2,600+i*12,200]);await p.waitForFunction(()=>GENESIS.pie().z<21&&GENESIS.pie().yaw>.25,null,{timeout:20000});await foto(p,'dos-dedos')
    await p.setViewportSize({width:390,height:780});await p.waitForFunction(()=>{const d=GENESIS.dedos();return !d.anda&&!d.miran});await p.waitForFunction(()=>{const q=GENESIS.pie();return Math.hypot(q.vl,q.vf)<1e-4},null,{timeout:20000});const v=await pie();await p.waitForTimeout(500);const q=await pie();assert(Math.hypot(v.x-q.x,v.z-q.z)<1e-3,'Sigue andando tras girar');await g('touchEnd')
    // Cancelación del sistema y apertura de un panel: nada queda pulsado.
    await g('touchStart',[3,100,500]);assert((await dedos()).anda);await g('touchCancel');assert.deepEqual(await dedos(),{anda:false,miran:0});await g('touchStart',[4,100,500]);await p.evaluate(()=>Interfaz.modo('datos'));assert(!(await dedos()).anda);await g('touchEnd');await p.evaluate(()=>Interfaz.modo('explorar'))
    // Un temblor dentro de la zona muerta no anda.
    await p.waitForFunction(()=>{const q=GENESIS.pie();return Math.hypot(q.vl,q.vf)<1e-4},null,{timeout:20000});const m=await pie();await g('touchStart',[5,120,500]);await g('touchMove',[5,123,498]);await p.waitForTimeout(600);const m2=await pie();assert(Math.hypot(m.x-m2.x,m.z-m2.z)<1e-3);await g('touchEnd')
    // Tercera persona: la cámara queda detrás y nunca al otro lado de la pared. Se recuerda al volver.
    await p.evaluate(()=>GENESIS.pie({x:20,z:24,yaw:0,pitch:0}));await p.tap('#bCamara');await p.tap('#camaras button:text-is("Desde atrás")');await p.waitForFunction(()=>GENESIS.pie().atras>2.5,null,{timeout:20000});await foto(p,'tercera');let k=(await pie()).camara;assert(k[2]>26.3&&Math.abs(k[0]-20)<.1,'Tercera persona: '+k+' '+JSON.stringify(await pie()))
    await p.evaluate(()=>GENESIS.pie({x:-20,z:12.8,yaw:0,pitch:0}));await p.waitForFunction(()=>GENESIS.pie().atras<1.2,null,{timeout:20000});k=(await pie()).camara;assert(k[2]<13.8,'La cámara sale de la nave: '+k)
    // Progreso, sitio y preferencia intactos tras rotar y al recargar. El menú devuelve al mismo lugar.
    const tM=await p.evaluate(()=>GENESIS.lectura().tM);await p.setViewportSize({width:844,height:390});await marco(p);assert(await p.evaluate(()=>GENESIS.lectura().tM)>=tM);const z=await pie();await p.tap('#bMenu');await p.tap('#cerrarMenu');assert.deepEqual([(await pie()).x,(await pie()).z],[z.x,z.z]);assert.equal(await p.evaluate(()=>document.activeElement.id),'bMenu')
    await p.tap('#bMenu');await p.locator('#sensibilidad').fill('1.5');await p.check('#invertir');await p.reload();await p.waitForFunction(()=>window.GENESIS);assert.deepEqual(await p.evaluate(()=>[Interfaz.prefs.sensibilidad,Interfaz.prefs.invertir,Interfaz.prefs.persona]),[1.5,true,3]);assert.deepEqual(e,[]);await p.close()
    // Sin pantalla completa en el navegador: modo inmersivo propio, explicado y con salida.
    const x=await b.newPage({viewport:{width:390,height:780},isMobile:true,hasTouch:true});await x.addInitScript(()=>{delete Element.prototype.requestFullscreen;delete Element.prototype.webkitRequestFullscreen});await x.goto(url+'?calidad=ligera');await x.waitForFunction(()=>window.GENESIS&&document.getElementById('espera').hidden,null,{timeout:60000});await x.tap('#bPantalla');assert.match(await x.locator('#consejo').textContent(),/no deja ocultar sus barras.*Gira el teléfono/);assert(await x.evaluate(()=>Interfaz.dentro()&&!document.fullscreenElement));await foto(x,'inmersivo');await x.tap('#bPantalla');assert(!await x.evaluate(()=>Interfaz.dentro()));await x.close()
  }
  // Dos a la vez como máximo: sin GPU, más páginas 3D simultáneas agotan los tiempos por carga y no por fallos.
  let limite='';const cola=[['ciencia',ciencia],['energia',energia],['acople',acople],['espacio',espacio],['traslado',traslado],['apagon',apagon],['observatorio',observatorio],['flexion',flexion],['laboratorio',laboratorio],['escritorio',async()=>limite=await escritorio()],['sol',sol],['paseo',paseo],['movil',movil],['inmersion',inmersion],['tablero',tablero],['equipos',equipos],['telefono',()=>huecos('telefono')],['mesa',()=>huecos('mesa')]].filter(([n])=>!process.argv[3]||process.argv[3].split(',').includes(n)),hechas=cola.map(x=>x[0]).join(', ')
  await Promise.all([0,1].map(async()=>{while(cola.length){const [n,f]=cola.shift(),t=Date.now();try{await f()}catch(x){x.message=n+': '+x.message;throw x}console.log('  '+n+' '+((Date.now()-t)/1000).toFixed(0)+' s')}}));await b.close()
  if(process.argv[3])return console.log('OK parcial · '+hechas)
  console.log('OK · Chromium: montaje, seis vuelos contrastados con Node, búsqueda de carga ('+limite+' kg), cámaras, Sol en cinco fechas y lugares, recorrido a pie, ensayo térmico y equipo de investigación dentro del mundo sin marcos, recarga a mitad, bancos de energía y cuaderno de la 06, instalación acoplada, espacio y eclipse, traslado, apagón con reserva, observatorio, banco de flexión, móvil emulado, gesto táctil, pantalla completa con salida, dos dedos a la vez, giro del teléfono y siete tamaños sin solapes')
})().catch(e=>{console.error(e);process.exit(1)})
