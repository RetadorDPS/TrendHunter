'use strict'
;(()=>{
  const $=id=>document.getElementById(id)
  const num=(v,d=0)=>v.toLocaleString('es-ES',{maximumFractionDigits:d})
  const texto=(id,t)=>{$(id).textContent=t}
  const poner=(id,t,tono)=>{texto(id,t);$(id).className=tono}
  const {limitar}=Camara
  const reloj=t=>[Math.floor(t/3600),Math.floor(t/60)%60,Math.floor(t)%60].map(n=>String(n).padStart(2,'0')).join(':')
  const mundo=Campus.construir(), persona={...Campus.destinos.plaza}
  const render=Camara.crear($('vista')), visor=Visor.crear($('espacio'))
  const campos=Object.keys(Orbital.base)
  let vista='campus',teclas=new Set(),mando=[0,0],arrastre,joystick,pendiente=false
  let casos,instantes,t=0,duracion=0,fallo,corre=false,regla=false,marca=0,refresco=0
  let activo,archivo=[],persistente=true
  const llave='genesis.orbitas.05'
  function leer(){
    const p={}
    for(const k of campos)p[k]=$(k).valueAsNumber
    return Orbital.validar(p)
  }
  function cargar(p){
    for(const k of campos)$(k).value=p[k]
    calcular()
  }
  function parar(){
    corre=false
    texto('play','▶ Reproducir')
  }
  function estado(){
    instantes=casos.map(c=>{
      const q=Orbital.instante(c,t)
      return {...q,fraccion:c.p.capacidad?q.carga/c.p.capacidad:0,fin:t>=c.o.periodo*c.p.vueltas}
    })
  }
  function reproducir(){
    estado()
    visor(casos,instantes,regla)
    texto('reloj',reloj(t))
    $('tiempo').value=duracion?Math.round(t/duracion*10000):0
    $('tiempo').setAttribute('aria-valuetext',reloj(t))
    for(const [i,s] of casos.entries()){
      const q=instantes[i]
      poner('estado'+i,q.fin?'Fin':q.corte?'Corte':q.luz?'Sol':'Sombra',q.fin?'':q.corte?'fallo':q.luz?'aviso':'ok')
      texto('carga'+i,num(q.carga,1)+' Wh')
      $('barra'+i).max=Math.max(1,s.p.capacidad)
      $('barra'+i).value=q.carga
      texto('datos'+i,'Vuelta '+q.vuelta+' de '+s.p.vueltas+'\n'+num(s.o.periodo/60,1)+' min por vuelta\n'+num(s.o.sombra/60,1)+' min en sombra\n'+num(s.o.velocidad/1000,2)+' km/s · '+num(s.o.gravedad,2)+' m/s²')
      poner('saldo'+i,s.primera===null?s.estable?'Ciclo sostenible':'Pierde autonomía':'Primer fallo · '+reloj(s.primera),s.primera!==null?'fallo':s.estable?'ok':'aviso')
    }
  }
  function calcular(){
    parar()
    try{
      const p=leer()
      casos=['Tierra','Luna'].map(n=>Orbital.simular(n,p))
      t=0
      duracion=Math.max(...casos.map(s=>s.p.vueltas*s.o.periodo))
      fallo=Math.min(...casos.map(s=>s.primera??Infinity))
      $('fallo').disabled=!Number.isFinite(fallo)
      $('estudiar').disabled=false
      texto('error','')
      texto('plan','Se comparan '+p.vueltas+' vueltas por astro y se repite el ensayo con un 10 % menos de generación. La batería arranca llena. Modelo ideal sin validación experimental.')
      reproducir()
    }catch(e){
      texto('error',e.message+'. Se conserva la última simulación válida.')
      $('estudiar').disabled=true
    }
  }
  function escala(nueva){
    regla=nueva
    if(regla)parar()
    $('regla').hidden=!regla
    $('reproductor').hidden=$('tarjetas').hidden=regla
    texto('escala',regla?'Volver a las órbitas':'Ver distancia real')
    $('espacio').setAttribute('aria-label',regla?'Tierra y Luna a escala lineal. Distancia media de 384.400 km. Luz en un sentido, 1,282 segundos.':'Posiciones simuladas en dos órbitas a igual escala, en vistas independientes.')
    reproducir()
  }
  $('escala').onclick=()=>escala(!regla)
  $('fallo').onclick=()=>{
    if(!Number.isFinite(fallo))return
    parar();t=fallo;reproducir()
  }
  $('tiempo').oninput=()=>{parar();t=duracion*$('tiempo').valueAsNumber/10000;reproducir()}
  $('play').onclick=()=>{
    if(corre){parar();return}
    if(t>=duracion)t=0
    corre=true;texto('play','Ⅱ Pausar');marca=performance.now();pedir()
  }
  $('formulario').oninput=calcular
  $('inicial').onclick=()=>{cargar(Orbital.base);escala(false)}

  function dibujar(){
    const cv=$('vista')
    if(!cv.clientWidth||!cv.clientHeight)return
    const ratio=Math.min(window.devicePixelRatio||1,Math.sqrt(640000/(cv.clientWidth*cv.clientHeight)),1280/cv.clientWidth)
    const w=Math.round(cv.clientWidth*ratio),h=Math.round(cv.clientHeight*ratio)
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    render(mundo,persona,instantes)
    const zona=Campus.zona(persona)
    texto('lugar',Campus.destinos[zona].nombre)
    texto('consultar','Consultar a '+(zona==='plaza'?'Minerva':zona==='observatorio'?'Kepler':'Faraday'))
    texto('accion',({energia:'Ajustar energía',observatorio:'Ver distancias',campo:'Probar paneles',plaza:'Abrir órbitas'})[zona]+' →')
    texto('pista',zona==='plaza'?'Arrastra para mirar':zona==='campo'?'Ensayo orbital':'Reloj · '+reloj(t))
  }
  function pedir(){
    if(!pendiente){pendiente=true;requestAnimationFrame(ciclo)}
  }
  function ciclo(ahora){
    pendiente=false
    const dt=limitar((ahora-marca)/1000,0,.1)
    marca=ahora
    if(vista==='orbita'&&corre){
      t=Math.min(duracion,t+dt*Number($('velocidad').value))
      if(t>=duracion)parar()
      if(!corre||ahora-refresco>40){reproducir();refresco=ahora}
      if(corre)pedir()
    }
    if(vista!=='campus')return
    const key=k=>Number(teclas.has(k))
    const dx=mando[0]+key('d')-key('a'),dz=mando[1]+key('w')-key('s')+key('arrowup')-key('arrowdown')
    const giro=key('arrowright')-key('arrowleft')
    persona.giro+=giro*dt*1.65
    if(dx||dz){
      const paso=dt*(key('shift')?6:3.4)/Math.max(1,Math.hypot(dx,dz))
      Campus.mover(persona,mundo,dx*paso,dz*paso)
    }
    dibujar()
    if(dx||dz||giro)pedir()
  }
  function soltar(){
    teclas.clear();mando=[0,0];arrastre=null;joystick=null
    $('palanca').firstElementChild.style.transform=''
  }
  function ayuda(ver,consulta=false){
    soltar();$('consejos').hidden=!ver;$('ayuda').setAttribute('aria-expanded',String(ver))
    $('equipo').hidden=!consulta
    $('instrucciones').hidden=consulta
    if(ver)$('consejos').scrollTop=0
  }
  $('consultar').onclick=()=>{
    const zona=Campus.zona(persona),p=casos[0].p
    texto('rol',$('consultar').textContent.slice(12).toUpperCase()+' · ROL PROGRAMADO')
    if(zona==='observatorio'){
      texto('consulta','Dos órbitas a '+p.altura+' km')
      texto('lectura',casos.map(s=>s.o.nombre+' · '+num(s.o.velocidad/1000,3)+' km/s y '+num(s.o.sombra/60,2)+' min de sombra por vuelta.').join(' '))
      texto('detalle','El radio orbital se mide desde el centro. A igual altura, cada astro imprime una velocidad distinta. Cambia el ángulo solar para probar cómo varía la sombra.')
    }else if(zona==='plaza'){
      texto('consulta','Misión de autonomía')
      texto('lectura','La pregunta es si una misma batería de '+p.capacidad+' Wh basta para los dos laboratorios. Entra por la izquierda para revisar las reservas o por la derecha para comparar distancias.')
      texto('detalle',archivo.length?'Campañas en el cuaderno local · '+archivo.length:'Pulsa «Investigar y guardar» en Órbitas para registrar tu primera campaña.')
    }else{
      texto('consulta',zona==='energia'?'Reserva para un eclipse':'Recarga entre eclipses')
      const bateria=zona==='energia'
      texto('lectura',casos.map(s=>s.o.nombre+' · '+num(bateria?s.bateriaMin:s.panelMin,2)+(bateria?' Wh necesarios.':' W necesarios al sol.')).join(' '))
      texto('detalle',bateria?'Reserva configurada de '+p.capacidad+' Wh. Si falta energía de recarga, una batería mayor solo aplaza el fallo.':'Los paneles del campus son ilustrativos. La simulación utiliza '+p.panel+' W orbitales al sol. Prueba reducir esa potencia un 10 %.')
    }
    $('saltar').hidden=!Number.isFinite(fallo)
    ayuda(true,true)
  }
  $('saltar').onclick=()=>{navegar('orbita');escala(false);$('fallo').click()}
  $('ayuda').onclick=()=>ayuda($('consejos').hidden)
  $('cerrar').onclick=()=>ayuda(false)
  const stick=$('palanca')
  function moverMando(e){
    const r=stick.getBoundingClientRect()
    const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
    const f=Math.max(.31*r.width,Math.hypot(x,y))
    mando=[x/f,-y/f]
    stick.firstElementChild.style.transform='translate('+x/f*r.width*.29+'px,'+y/f*r.height*.29+'px)'
    pedir()
  }
  stick.onpointerdown=e=>{
    if(joystick!=null||!$('consejos').hidden)return
    joystick=e.pointerId;stick.setPointerCapture(joystick);moverMando(e)
  }
  stick.onpointermove=e=>{if(joystick===e.pointerId)moverMando(e)}
  stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{
    if(joystick===e.pointerId){joystick=null;mando=[0,0];stick.firstElementChild.style.transform=''}
  }
  const cv=$('vista')
  cv.onpointerdown=e=>{
    if(arrastre||!$('consejos').hidden)return
    cv.setPointerCapture(e.pointerId)
    arrastre={id:e.pointerId,x:e.clientX,y:e.clientY}
  }
  cv.onpointermove=e=>{
    if(e.pointerId!==arrastre?.id)return
    persona.giro-=(e.clientX-arrastre.x)*.005
    persona.inclina=limitar(persona.inclina+(e.clientY-arrastre.y)*.004,-.85,.88)
    arrastre.x=e.clientX;arrastre.y=e.clientY;pedir()
  }
  cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(arrastre?.id===e.pointerId)arrastre=null}
  window.addEventListener('keydown',e=>{
    if(vista!=='campus'||e.ctrlKey||e.altKey||e.metaKey)return
    const k=e.key.toLowerCase()
    if(k==='escape')ayuda(false)
    if(!$('consejos').hidden||e.target.tagName==='SELECT')return
    if(k==='e'&&!e.repeat)$('accion').click()
    if(['w','a','s','d','arrowup','arrowdown','arrowright','arrowleft','shift'].includes(k)){
      e.preventDefault();teclas.add(k);pedir()
    }
  })
  window.addEventListener('keyup',e=>teclas.delete(e.key.toLowerCase()))
  window.addEventListener('blur',soltar)
  document.addEventListener('visibilitychange',()=>{if(document.hidden){parar();soltar()}})
  window.addEventListener('resize',()=>{if(vista==='campus')pedir();if(vista==='orbita')reproducir()})
  $('destino').onchange=()=>{
    const destino=Campus.destinos[$('destino').value]
    if(destino){ayuda(false);Object.assign(persona,destino);pedir()}
    $('destino').value='';cv.focus({preventScroll:true})
  }
  $('accion').onclick=()=>{
    const zona=Campus.zona(persona)
    navegar('orbita');escala(zona==='observatorio')
    if(zona==='energia'||zona==='campo')$(zona==='energia'?'capacidad':'panel').focus()
  }

  function historial(){
    const sel=$('historial')
    sel.replaceChildren()
    const registros=archivo.length>0
    sel.hidden=$('informe').hidden=!registros
    $('vacio').hidden=registros
    texto('memoria',persistente?'Hasta 24 campañas en este navegador. Exporta las que quieras conservar.':'Solo memoria temporal. Exporta antes de cerrar.')
    archivo.forEach((dato,i)=>{
      const opcion=document.createElement('option')
      opcion.value=String(i)
      opcion.textContent=new Date(dato.fecha).toLocaleString('es-ES')+' · '+dato.informe.entrada.altura+' km · '+dato.informe.entrada.capacidad+' Wh'
      sel.append(opcion)
    })
    if(registros)ver(0)
  }
  function ver(i){
    const r=archivo[i].informe,p=r.entrada,a=r.pruebas[0]
    activo=r
    poner('veredicto',a.supera?'COMPATIBLE CON EL MODELO':'HIPÓTESIS REFUTADA EN EL MODELO',a.supera?'ok':'fallo')
    texto('hipotesis',r.hipotesis)
    texto('entrada',p.altura+' km · β '+p.beta+'° · '+p.demanda+' W de demanda · '+p.eficiencia+' % por sentido · '+r.version)
    const afectado=a.casos.filter(c=>c.primera!==null).sort((x,y)=>x.primera-y.primera)[0]
    texto('razon',afectado?'Primer corte en la órbita de '+afectado.o.nombre+' a las '+reloj(afectado.primera)+' desde el inicio.':
      a.supera?'La reserva y la recarga cubren los dos ciclos.':'Sin cortes en la ventana elegida, aunque el equipo pierde carga de una vuelta a otra.')
    $('pruebas').replaceChildren()
    for(const prueba of r.pruebas){
      const row=$('pruebas').insertRow(),boton=document.createElement('button')
      boton.className='texto';boton.textContent=prueba.etapa+' ↗'
      boton.onclick=()=>probar(prueba.config)
      row.insertCell().append(boton)
      const mostrarWh=x=>x>1e-8 && x<.05?'<0,1 Wh':num(x,1)+' Wh'
      for(const v of [prueba.config.capacidad+' Wh',prueba.config.panel+' W',...prueba.casos.map(c=>mostrarWh(c.deficit))])row.insertCell().textContent=v
      const res=row.insertCell()
      res.textContent=prueba.supera?'Sí':'No';res.className=prueba.supera?'ok':'fallo'
    }
    const informe=$('cuaderno')
    informe.replaceChildren()
    function anotar(nombre,detalle){
      const linea=document.createElement('p'),b=document.createElement('b')
      b.textContent=nombre+' · ';linea.append(b,detalle);informe.append(linea)
    }
    anotar('Kepler',a.casos.map(c=>c.o.nombre+' requiere '+num(c.o.sombra/60,2)+' min de autonomía por vuelta').join('. ')+'.')
    anotar('Faraday','Mínimo común con recarga completa en pasos de 10 Wh y 10 W. Se necesitan '+r.min.capacidad+' Wh y '+r.min.panel+' W al sol.')
    anotar('Sócrates','Con un 10 % menos de generación, '+(r.pruebas.find(c=>c.etapa==='Paneles −10 %').supera?'el primer diseño viable sigue cubriendo cada ciclo.':'el primer diseño viable pierde autonomía. Se aumentó la potencia y se repitió la prueba.'))
    anotar('Minerva','Propuesta final de '+r.propuesta.capacidad+' Wh y '+r.propuesta.panel+' W. Se conservan los ensayos fallidos. La simulación necesita validación externa.')
  }
  function probar(p){
    cargar(p);navegar('orbita');escala(false)
  }
  function guardar(informe){
    archivo.unshift({fecha:new Date().toISOString(),informe})
    archivo=archivo.slice(0,24)
    try{if(persistente)localStorage.setItem(llave,JSON.stringify(archivo))}catch{persistente=false}
    historial();navegar('registro')
  }
  $('formulario').onsubmit=e=>{
    e.preventDefault()
    texto('estadoJSON','')
    guardar(Orbital.investigar(leer()))
  }
  $('importar').onclick=()=>$('entradaJSON').click()
  $('entradaJSON').onchange=async()=>{
    const input=$('entradaJSON'),f=input.files[0]
    if(!f)return
    try {
      if(f.size>150000)throw Error('El archivo supera 150 kB')
      guardar(Orbital.replicar(JSON.parse(await f.text())))
      poner('estadoJSON','Réplica correcta. Comprueba los cálculos, sin certificar la autoría.','ok')
    }catch(e){poner('estadoJSON',e instanceof SyntaxError?'JSON ilegible':e.message,'fallo')}
    finally{input.value=''}
  }
  $('empezar').onclick=()=>navegar('orbita')
  $('historial').onchange=()=>ver(+$('historial').value)
  $('usar').onclick=()=>probar(activo.propuesta)
  $('exportar').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(activo,null,2)],{type:'application/json'}))
    link.download='genesis-orbitas-'+Date.now()+'.json'
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  }
  const menus={campus:'irCampus',orbita:'irOrbita',registro:'irRegistro',anterior:'irCentro'}
  function navegar(n){
    parar();ayuda(false);vista=n
    for(const [k,id] of Object.entries(menus)){
      $(k).hidden=k!==n
      $(id).setAttribute('aria-pressed',String(k===n))
    }
    window.scrollTo(0,0)
    if(n==='campus')pedir()
    if(n==='orbita')reproducir()
    if(n==='anterior'){
      const frame=$('anterior')
      if(frame.dataset.contenido){
        const html=frame.dataset.contenido
        frame.srcdoc=document.documentElement.dataset.servidor==='1'?html.replace('<html lang="es">','<html lang="es" data-servidor="1">'):html
        delete frame.dataset.contenido
      } else frame.contentWindow.dispatchEvent(new Event('resize'))
    }
  }
  for(const [id,boton] of Object.entries(menus))$(boton).onclick=()=>navegar(id)
  try {
    const lista=JSON.parse(localStorage.getItem(llave)||'[]')
    if(!Array.isArray(lista))throw Error('Archivo ilegible')
    for (const d of lista.slice(0,24)) {
      try{
        if(!Number.isFinite(Date.parse(d.fecha)))throw Error('Fecha incorrecta')
        archivo.push({fecha:d.fecha,informe:Orbital.replicar(d.informe)})
      }catch{persistente=false}
    }
  } catch{persistente=false}
  historial();calcular();pedir()
})()
