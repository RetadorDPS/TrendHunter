'use strict'
;(()=>{
const R=Resiliencia,O=Origen
const $=id=>document.getElementById(id)
const txt=(id,v)=>$(id).textContent=v
const fmt=(x,n=2)=>x.toLocaleString('es-ES',{maximumFractionDigits:n,useGrouping:true})
function option(n,v,t){
  const op=document.createElement('option');op.value=v;op.textContent=t;n.append(op)
}
const host=document.documentElement.dataset.servidor==='1'
const muestra={id:'demo',fecha:'',c:ejemploPrevio}
muestra.c.p.datos=perfilTMY
const llave='genesis-resiliencia-v1'
if(host){txt('vuelo','Vuelo 3D ↗');$('vuelo').title='Abrir estación con SQLite en otra pestaña'}
let guardado=true,lista=[],actual=muestra,indice=0,seleccion='base',archivoCSV='',bloqueado=false,ultimo=null
const abierto=estado=>['activa','pausada'].includes(estado)
const estadoLocal=()=>lista.map(({id,fecha,c})=>({id,fecha,estado:c.estado}))
function modo(){
  txt('modo',host?'Servidor local con SQLite. Puedes cerrar la pantalla mientras el proceso siga activo.':
    guardado?'Modo portátil. Deja una sola pestaña abierta durante el cálculo. Se conservan las cinco campañas más recientes en este navegador. Exporta el informe para guardar una copia.':
    'Solo memoria. No hay almacenamiento disponible. Exporta el informe antes de salir.')
}
function guardar(){
  lista=lista.slice(0,5)
  try{localStorage.setItem(llave,JSON.stringify(lista))}catch{guardado=false}
  modo()
}
function historial(datos){
  ultimo=datos[0]||null
  const select=$('history');select.replaceChildren()
  for(const a of datos)option(select,a.id,new Date(a.fecha).toLocaleString('es-ES')+' · '+a.estado)
  option(select,'demo','Ejemplo precalculado · PVGIS')
  select.value=actual.id
}
function mostrarResumen(c){
  txt('n',fmt(c.protocolo.admisibles))
  const b=c.prueba.base,sol=c.prueba[c.elegida]
  txt('split',fmt(c.diseno.base.inicios)+' de diseño y '+fmt(b.inicios)+' reservados')
  txt('fail',fmt(b.fallos)+' / '+fmt(b.inicios))
  txt('ratio',fmt(b.fallos/b.inicios*100,1)+' % con la batería de '+fmt(c.p.capacidad,4)+' kWh')
  txt('minimum',c.minimo===null?'Sin resolver':fmt(c.minimo)+' kWh')
  txt('support',c.limite??(fmt(c.prueba.minimo.fallos)+' fallos en prueba con esta capacidad'))
  txt('elegida',R.nombre[c.elegida]+' fue la opción elegida antes de abrir la prueba. '+c.transferencia+'.')
  const tbody=$('compare');tbody.replaceChildren()
  for(const k of Object.keys(c.prueba)){
    const r=c.prueba[k],tr=tbody.insertRow()
    if(k===c.elegida)tr.className='electa'
    for(const v of [R.nombre[k],fmt(c.diseno[k].fallos),fmt(r.fallos),fmt(r.media,3)])tr.insertCell().textContent=v
  }
  const a=c.prueba.bateria,g=c.prueba.generacion
  const distinto=(a.fallos-g.fallos)*(a.media-g.media)<0
  txt('trade',distinto?'En la prueba, '+(a.fallos<g.fallos?'más batería':'más generación')+' evitó más fallos. '+(a.media<g.media?'Más batería':'Más generación')+' redujo más el déficit medio.':
    'La propuesta seleccionada dejó '+fmt(sol.media,3)+' kWh sin cubrir por corte en la prueba.')
  txt('verdict',c.veredicto)
  const peor=b.peor??c.diseno.base.peor
  txt('contra',peor?'Caso de '+(b.peor?'prueba':'diseño')+' con mayor déficit en la base. Inicio en '+O.instante(c.p,peor.inicio)+'. Faltaron '+fmt(peor.deficit)+' kWh durante '+peor.horasFallo+' horas.':'La serie no refutó el caso base. Sigue pendiente contrastarlo con observaciones independientes.')
  $('flag').hidden=!c.alertas.length
  if(c.alertas.length){
    const t=c.alertas.reduce((a,b)=>a.horas>=b.horas?a:b)
    txt('finding',t.horas+' h seguidas con '+(c.p.tipo==='csv'?'generación':'irradiancia')+' cero')
    const s=c.sensibilidad
    txt('sensitivity','Tramo más largo desde '+O.instante(c.p,t.desde)+'. Causa desconocida. Análisis posterior al excluir '+fmt(s.excluidosDiseno)+' inicios de diseño afectados. '+(s.limite||'Mínimo de '+fmt(s.minimo)+' kWh. '+(s.prueba.inicios?fmt(s.prueba.fallos)+' fallos en '+fmt(s.prueba.inicios)+' pruebas restantes.':'No quedaron pruebas.')))
  }
  txt('next','Siguiente contraste · '+c.siguiente)
  $('caso').replaceChildren()
  for(const k of Object.keys(c.prueba))option($('caso'),k,R.nombre[k])
  seleccion='base'
  elegirGrupo()
}
function grupos(){
  const c=actual.c
  return [false,true].flatMap(prueba=>(prueba?c.prueba:c.diseno)[seleccion].grupos).sort((a,b)=>a.desde-b.desde)
}
function elegirGrupo(i){
  const c=actual.c,g=grupos()
  const peor=c.prueba[seleccion].peor||c.diseno[seleccion].peor
  indice=i??(peor?g.findIndex(b=>b.desde<=peor.inicio&&peor.inicio<b.hasta):0)
  const mat=$('matrix');mat.replaceChildren()
  mat.className=g.length===2?'little':''
  g.forEach((b,j)=>{
    const btn=document.createElement('button'),v=document.createElement('b'),bar=document.createElement('i'),fill=document.createElement('span')
    const ratio=100*b.fallos/b.inicios
    btn.textContent=b.nombre
    v.textContent=fmt(ratio,1)+' %'
    fill.style.width=ratio+'%'
    bar.append(fill);btn.append(v,bar)
    btn.className=b.prueba?'test':''
    btn.setAttribute('aria-pressed',String(j===indice))
    btn.setAttribute('aria-label',b.nombre+' '+(b.prueba?'prueba':'diseño')+' '+b.fallos+' fallos de '+b.inicios)
    btn.onclick=()=>elegirGrupo(j)
    mat.append(btn)
  })
  const b=g[indice],slider=$('inicio')
  slider.min=b.desde;slider.max=b.hasta-c.p.duracion
  slider.value=peor&&peor.inicio>=b.desde&&peor.inicio<b.hasta?peor.inicio:b.desde
  trazar()
}
function trazar(){
  if(actual.c.estado!=='completa'||$('lab').hidden)return
  const c=actual.c,b=grupos()[indice],i=+$('inicio').value
  const r=R.reproducir(c,seleccion,b.prueba,i)
  const cap=(b.prueba?c.prueba:c.diseno)[seleccion].capacidad
  txt('when',O.instante(c.p,i)+' · '+(b.prueba?'Prueba':'Diseño')+' · '+fmt(b.fallos)+' / '+fmt(b.inicios)+' inicios fallidos en el bloque')
  txt('balance',(r.primera===null?'Sin fallos':'Primer déficit en la hora +'+r.primera+' · '+fmt(r.deficit,3)+' kWh sin cubrir')+' · Batería de '+fmt(cap,4)+' kWh · Saldo final de '+fmt(r.final,3)+' kWh · Pérdidas de '+fmt(r.perdidas,3)+' kWh.')
  const lienzo=$('trace'),ancho=lienzo.clientWidth,alto=lienzo.clientHeight
  const x=lienzo.getContext('2d')
  lienzo.width=ancho*2;lienzo.height=alto*2;x.scale(2,2)
  const n=r.serie.length,top=Math.max(1,cap)
  const X=j=>56+j*(ancho-82)/n,Y=y=>alto-39-y*(alto-55)/top
  x.font='11px monospace'
  for(let j=0;j<=4;j++){
    const v=j*top/4
    x.fillStyle='#aec6d1';x.fillText(fmt(v,1),2,Y(v)+4,50)
    x.fillStyle='#294451';x.fillRect(56,Y(v),ancho-82,1)
  }
  x.fillStyle='#ff9284'
  for(const h of r.serie)if(h.falta>1e-8)x.fillRect(X(h.hora),alto-31,X(1)-X(0),7)
  x.fillStyle='#aec6d1';x.textAlign='center'
  for(let j=0;j<=Math.min(4,n);j++){
    const t=Math.round(n*j/Math.min(4,n));x.fillText('+'+t+' h',X(t),alto-5)
  }
  x.beginPath();x.moveTo(X(0),Y(r.inicio))
  for(const h of r.serie)x.lineTo(X(h.hora+1),Y(h.bateria))
  x.lineWidth=2.5;x.strokeStyle='#8ce5ce';x.stroke()
  const atrib=c.p.tipo==='csv'?'Serie del usuario':O.autor
  archivoCSV=['hora_absoluta,hora_relativa,generacion_kWh,demanda_kWh,bateria_final_kWh,deficit_kWh,perdidas_kWh,excedente_kWh,origen',
    ...r.serie.map(h=>[i+h.hora,h.hora,h.g,h.d,h.bateria,h.falta,h.perdida,h.sobrante,'"'+atrib+'"'].join(','))].join('\n')
}
function render(){
  const c=actual.c,p=c.p
  const completa=c.estado==='completa',abierta=abierto(c.estado)
  const demo=actual.id==='demo'
  const pendiente=ultimo&&abierto(ultimo.estado)
  txt('titulo','¿Resiste '+p.duracion+' horas sin red?')
  txt('meta',(p.tipo==='csv'?'Serie importada · '+p.horas.length+' h':'Año típico · '+p.datos.lat+'°, '+p.datos.lon+'° · '+fmt(p.area)+' m² al '+fmt(p.rendimiento)+' %')+' · '+fmt(p.capacidad,4)+' kWh · '+fmt(p.potencia)+' kW · '+fmt(p.inicial)+' % inicial · '+fmt(p.eficiencia)+' % por sentido')
  txt('credito',p.tipo==='csv'?p.fuente:O.autor+' Demanda sintética.')
  txt('estado',(demo?'EJEMPLO PRECALCULADO':c.estado.toUpperCase())+' · '+fmt(c.ventanas)+' CORTES SIMULADOS')
  $('working').hidden=!abierta
  txt('event',c.diario.at(-1).texto)
  $('results').hidden=!completa
  $('toggle').hidden=$('stop').hidden=!abierta
  txt('toggle',c.estado==='pausada'?'Reanudar':'Pausar')
  $('run').disabled=$('start').disabled=!!pendiente
  $('history').disabled=!!pendiente&&abierta
  $('json').disabled=!completa
  txt('criterio',[c.protocolo.hipotesis,c.protocolo.particion,c.protocolo.criterio,c.protocolo.minimo,'Inicios excluidos al cruzar fronteras entre bloques — '+c.protocolo.excluidos+'.'].join(' '))
  txt('supply',p.tipo==='csv'?'Generación y demanda entregadas por el usuario. Procedencia sin validar.':
    'Se aproxima la energía horaria con G(h) × área × rendimiento / 1000. Demanda de '+fmt(p.dia)+' kW de 08 a 20 UTC y '+fmt(p.noche)+' kW el resto. Los meses pueden proceder de años diferentes.')
  txt('ref',p.fuente)
  txt('resumen',c.barridos+' barridos de ventanas. '+(c.motivo||'Campaña en curso.')+' '+c.protocolo.evidencia)
  $('timeline').replaceChildren()
  for(const evento of c.diario){
    const li=document.createElement('li'),b=document.createElement('b')
    b.textContent=evento.rol+' · ';li.append(b,evento.texto);$('timeline').append(li)
  }
  if(completa)mostrarResumen(c)
  prepararMediciones(c,completa)
  modo()
}
function mostrarFormulario(p){
  $('tipo').value=p.tipo
  for(const k of Object.keys(R.prefijado).filter(k=>k!=='tipo'))$(k).value=p[k]??R.prefijado[k]
  $('file').value=''
  $('fuente').value=p.tipo==='csv'?p.fuente:''
  tipo()
}
function tipo(){
  const t=$('tipo').value
  $('carga').hidden=t==='referencia';$('solar').hidden=t==='csv'
  $('labelOrigen').hidden=t!=='csv'
  for(const k of ['area','rendimiento','dia','noche'])$(k).disabled=t==='csv'
  txt('ayuda',t==='csv'?'Cabecera hora,generacion_kWh,demanda_kWh · puntos decimales · filas consecutivas desde 0. Último tercio reservado.':
    'Descarga la opción TMY en CSV desde PVGIS. Se necesitan 8760 filas con G(h) en W/m². El consumo es ilustrativo.')
}
async function datos(){
  const p={tipo:$('tipo').value}
  for(const k of Object.keys(R.prefijado).filter(k=>k!=='tipo'))p[k]=$(k).valueAsNumber
  if(p.tipo!=='referencia'){
    const archivo=$('file').files[0]
    O.exigir(archivo&&archivo.size<=2000000,'Selecciona un CSV de hasta 2 MB.')
    const s=await archivo.text()
    if(p.tipo==='csv'){p.horas=leerCSV(s);p.fuente=$('fuente').value}
    else p.datos=O.leerTMY(s)
  }
  return R.normalizar(p)
}
function exportar(nombre,data,tipo){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([data],{type:tipo}));a.download=nombre;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
let programado
function programar(){
  clearTimeout(programado)
  if(actual.c.estado==='activa')programado=setTimeout(()=>operar('paso'),host?750:170)
}
async function operar(accion,id,entrada){
  if(bloqueado){if(accion!=='paso')setTimeout(()=>operar(accion,id,entrada),80);return}
  bloqueado=true
  try{
    txt('alerta','')
    if(host){
      const lee=accion==='leer'||accion==='paso'
      const url='/resiliencia'+(id&&id!=='demo'?'/'+id:'')
      const res=await fetch(url,lee?{}:{method:'POST',headers:{'X-Genesis':'1','Content-Type':'application/json'},
        body:JSON.stringify({accion,id:actual.id,entrada})})
      const r=await res.json()
      if(!res.ok)throw Error(r.error||'El servidor rechazó la operación.')
      actual=id==='demo'&&!abierto(r.historial[0]?.estado)?muestra:r.actual||muestra
      historial(r.historial)
    }else{
      if(accion==='leer'){
        if(!id&&guardado){
          try{lista=JSON.parse(localStorage.getItem(llave)||'[]')}
          catch{guardado=false}
        }
        actual=id==='demo'?muestra:(id?lista.find(v=>v.id===id):lista[0])||muestra
      }else if(accion==='nueva'){
        O.exigir(!abierto(lista[0]?.c.estado),'Termina la campaña abierta antes de iniciar otra.')
        actual={id:String(Date.now()),fecha:new Date().toISOString(),c:R.nueva(entrada)}
        lista.unshift(actual)
      }else if(accion==='paso')R.paso(actual.c)
      else if(accion==='pausar'&&actual.c.estado==='activa')actual.c.estado='pausada'
      else if(accion==='reanudar'&&actual.c.estado==='pausada')actual.c.estado='activa'
      else if(accion==='detener'&&abierto(actual.c.estado)){
        actual.c.estado='detenida';actual.c.motivo='Detenida por el usuario'
      }
      if(accion!=='leer')guardar()
      historial(estadoLocal())
    }
    if(accion==='nueva')$('settings').open=false
    if(accion==='leer'&&!id)mostrarFormulario(actual.c.p)
    render();programar()
  }catch(e){txt('alerta',e.message+' Usa Actualizar para recuperar el estado.')}
  finally{bloqueado=false}
}
$('history').onchange=()=>operar('leer',$('history').value)
$('refresh').onclick=()=>operar('leer')
$('toggle').onclick=()=>operar(actual.c.estado==='activa'?'pausar':'reanudar')
$('stop').onclick=()=>operar('detener')
$('run').onclick=()=>operar('nueva',null,actual.c.p)
$('config').onclick=()=>{
  mostrarFormulario(actual.c.p);$('settings').open=true
  $('settings').scrollIntoView({block:'start'})
}
$('tipo').onchange=tipo
$('example').onclick=()=>mostrarFormulario(R.prefijado)
$('inputs').onsubmit=async e=>{
  e.preventDefault()
  try{await operar('nueva',null,await datos())}catch(err){txt('alerta',err.message)}
}
$('json').onclick=()=>exportar('genesis-'+actual.id+'.json',JSON.stringify(actual.c),'application/json')
$('hourly').onclick=()=>exportar('corte-'+seleccion+'-'+$('inicio').value+'.csv',archivoCSV,'text/csv')
$('template').onclick=()=>exportar('plantilla-216h.csv','hora,generacion_kWh,demanda_kWh\n'+Array.from({length:216},(_,i)=>[i,i%24>=8&&i%24<18?2:0,1].join(',')).join('\n'),'text/csv')
$('caso').onchange=()=>{seleccion=$('caso').value;elegirGrupo()}
$('inicio').oninput=trazar
window.addEventListener('resize',trazar)
for(const id of ['centro','energia','vuelo']){
  $(id).onclick=()=>{
    if(host&&id==='vuelo'){window.open('/','_blank','noopener');return}
    for(const k of ['centro','energia','vuelo'])$(k).setAttribute('aria-pressed',String(k===id))
    $('lab').hidden=id!=='centro'
    $('panelEnergia').hidden=id!=='energia'
    $('panelVuelo').hidden=id!=='vuelo'
    if(id==='centro'){trazar();return}
    const frame=$(id==='energia'?'panelEnergia':'panelVuelo')
    if(frame.dataset.html){
      frame.srcdoc=frame.dataset.html;delete frame.dataset.html
    }else frame.contentWindow.dispatchEvent(new Event('resize'))
  }
}
let plan=null,contraste=null
function limpiar(){
  plan=null;contraste=null
  $('leerMedidas').hidden=$('cancelar').hidden=$('saveMedidas').hidden=true
  $('tolerancia').disabled=$('fijar').disabled=$('comparar').disabled=false
  for(const k of ['observado','instrumento','tolerancia'])$(k).value=''
  txt('errorMedido','');txt('resultadoMedido','')
}
function prepararMediciones(c,completa){
  limpiar()
  const activo=completa&&c.p.tipo==='csv'
  $('datosMedidos').hidden=!activo
  if(!activo){
    txt('explicar','Selecciona Cambiar datos, elige Mi CSV de generación y demanda y completa la campaña. Podrás contrastar la predicción con un segundo archivo de saldos observados.')
  }else{
    const b=c.prueba.base.grupos[0]
    txt('explicar','Se compararán las horas '+b.desde+' a '+(b.hasta-1)+', ambas incluidas. Carga al iniciar la hora '+b.desde+' — '+fmt(c.p.inicial,4)+' %.')
  }
}
$('cancelar').onclick=limpiar
$('fijar').onclick=()=>{
  try{
    plan=Contraste.fijar(actual.c.p,$('tolerancia').valueAsNumber)
    $('tolerancia').disabled=$('fijar').disabled=true
    $('leerMedidas').hidden=$('cancelar').hidden=false
    txt('errorMedido','')
    exportar('prediccion-'+actual.id+'.json',JSON.stringify(plan),'application/json')
  }catch(e){txt('errorMedido',e.message)}
}
$('comparar').onclick=async()=>{
  const antes=plan,f=$('observado').files[0],origen=$('instrumento').value
  try{
    O.exigir(f&&f.size<=1000000,'Selecciona un CSV de hasta 1 MB.')
    const texto=await f.text()
    if(antes!==plan)return
    const r=Contraste.comparar(plan,Contraste.leer(texto,plan),origen)
    contraste=r
    txt('resultadoMedido',r.resultado+' · '+r.fuera+' de '+r.n+' horas fuera de tolerancia. '+
      (r.primera===null?'':'Primera discrepancia en la hora '+r.primera+'. ')+
      'Máximo '+fmt(r.maximo,6)+' kWh en la hora '+r.peor+'. Error medio absoluto '+fmt(r.mae,6)+' kWh. '+r.alcance)
    $('comparar').disabled=true
    $('saveMedidas').hidden=false
    txt('errorMedido','')
  }catch(e){txt('errorMedido',e.message)}
}
$('saveMedidas').onclick=()=>exportar('contraste-'+actual.id+'.json',JSON.stringify(contraste),'application/json')
mostrarFormulario(R.prefijado)
operar('leer')
})()
