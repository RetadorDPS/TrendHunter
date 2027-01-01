'use strict'
;(async()=>{
const Me=Memoria,Co=Coordinador,In=Investigadores,L=Laboratorios,$=id=>document.getElementById(id),servidor=document.documentElement.dataset.servidor==='1'
const el=(tag,cls,...h)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...h.filter(x=>x!==null&&x!==undefined));return e}
const num=(x,d=1)=>x.toLocaleString('es-ES',{maximumFractionDigits:d}),aviso=t=>$('aviso').textContent=t||''
let m=Me.vacia(),eventos=[],visibles=12,soyDueno=servidor

/* ---------- dónde se guarda ---------- */
function navegador(){
  let db=null
  const abrir=()=>new Promise((ok,no)=>{const r=indexedDB.open('genesis-investigacion',1);r.onupgradeneeded=()=>r.result.createObjectStore('eventos',{keyPath:'seq'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
  return {
    async leer(){try{db=await abrir()}catch{db=null;return []}return new Promise((ok,no)=>{const r=db.transaction('eventos').objectStore('eventos').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})},
    // «add» falla si el número ya existe: otra pestaña no puede duplicar ni pisar un paso.
    agregar(ev){if(!db)return Promise.resolve();return new Promise((ok,no)=>{const t=db.transaction('eventos','readwrite',{durability:'strict'});for(const e of ev)t.objectStore('eventos').add(e);t.oncomplete=ok;t.onabort=t.onerror=()=>no(t.error||Error('No se pudo guardar'))})},
    guarda:()=>!!db}
}
const almacen=servidor?null:navegador()
async function agregar(borradores){const ev=Me.sellar(m,borradores);await almacen.agregar(ev);Me.aplicar(m,ev,false);eventos.push(...ev)}
async function mandar(o){
  aviso('')
  try{
    if(servidor){const r=await fetch('/orden',{method:'POST',headers:{'X-Genesis':'1','Content-Type':'application/json'},body:JSON.stringify(o)}),x=await r.json();if(!r.ok)throw Error(x.error);await sincronizar()}
    else{if(!soyDueno)throw Error('El equipo ya trabaja en otra pestaña. Usa esa o ciérrala.');await cola(async()=>agregar(Co.orden(m,o)))}
    pintar();return true
  }catch(e){aviso(e.message);return false}
}
let turno=Promise.resolve();const cola=f=>turno=turno.catch(()=>{}).then(f)
async function sincronizar(){for(;;){const r=await fetch('/eventos?desde='+m.seq);if(!r.ok)throw Error('El servidor local no responde');const ev=await r.json();if(!ev.length)return;Me.aplicar(m,ev);eventos.push(...ev)}}

/* ---------- trabajo ---------- */
async function bucle(){
  try{
    if(servidor)await sincronizar()
    else if(soyDueno&&m.estado==='investigando')await cola(async()=>{const b=Co.paso(m);if(b.length)await agregar(b)})
    pintar()
  }catch(e){aviso(servidor?'Sin conexión con el servidor local. Se volverá a intentar.':'No se guardó el último paso y se ha parado. '+e.message);if(!servidor)return}
  setTimeout(bucle,servidor?900:m.estado==='investigando'?30:400)
}

/* ---------- pantalla ---------- */
const NOMBRES={parada:'En espera',investigando:'Investigando',pausada:'En pausa',agotada:'Sin más preguntas que calcular'}
const CHIP={completa:['Terminada','ok'],inconclusa:['Inconclusa','duda'],cancelada:['Descartada','no'],error:['Error','no'],pendiente:['Pendiente',''],activa:['En marcha','duda'],pausada:['En pausa','duda']}
let pintado=-1,filtroPintado=''
function pintar(){
  const a=Co.activo(m),c=a?.campana,llave=m.seq+'|'+m.estado+'|'+soyDueno
  if(llave===pintado&&filtroPintado===$('filtro').value+visibles)return
  const nuevoFin=pintado===-1||filtroPintado!==$('filtro').value+visibles||eventos.slice(-8).some(e=>e.tipo!=='avance')
  pintado=llave
  $('estado').textContent=NOMBRES[m.estado]+(m.estado==='investigando'?' · '+Math.min(Co.hechos(m),m.ronda.limite)+' de '+m.ronda.limite:'');$('motivo').textContent=m.motivo
  const puede=['parada','agotada'].includes(m.estado);$('empezar').hidden=$('etLimite').hidden=!puede;$('empezar').textContent=m.ronda?'Seguir investigando':'Empezar a investigar'
  $('pausa').hidden=puede;$('pausa').textContent=m.estado==='pausada'?'Reanudar':'Pausar'
  $('ahora').hidden=!a
  if(a){$('titulo').textContent=c?.pregunta||'';$('porque').textContent=a.rol+' lo propuso. '+a.motivo;$('avance').max=c?.presupuesto||12;$('avance').value=c?.ensayos.length||0;const d=c?.decisiones.at(-1);$('ultima').textContent=d?d.rol+': '+d.texto:''}
  $('equipo').replaceChildren(...Contrato.campus(m).trabajadores.map(w=>el('div',w.estado==='espera'?'':'activo',el('b','',w.nombre),el('span','',w.funcion),el('span','',{espera:'En espera',trabajando:'Trabajando',revisando:'Revisando',fallo:'Anota un fallo'}[w.estado]))))
  if(nuevoFin)pintarResultados()
  $('memoria').textContent=eventos.length.toLocaleString('es-ES')+' anotaciones encadenadas, '+Object.keys(m.trabajos).length+' investigaciones y '+Object.keys(m.conocimiento).length+' conclusiones. '+(m.rechazos.length?m.rechazos.length+' encargos rechazados, también anotados. ':'')+
    (servidor?'Se guardan en este equipo.':almacen.guarda()?'Se guardan en este navegador.':'Este navegador no permite guardar: exporta una copia antes de cerrar.')
}
function pintarResultados(){
  filtroPintado=$('filtro').value+visibles
  const g=In.generalizaciones(m)
  $('general').replaceChildren(...(g.length?g.map(f=>{
    const n=f.si.length,t=n+f.no.length,menos=f.no.length&&n?(f.no.length<=n?f.no:f.si):[]
    const li=el('li','',el('strong','',f.enunciado),el('div','cuenta',...f.si.map(()=>el('i','s','✓')),...f.no.map(()=>el('i','n','✕'))),
      el('p','',n===t?'Se cumple en los '+t+' depósitos probados.':!n?'Falla en los '+t+' depósitos probados.':'Se cumple en '+n+' de '+t+'.'))
    if(f.examinadas)li.append(el('p','',f.resisten===f.examinadas?'Resiste al variar todos los supuestos a la vez en '+f.examinadas+' de '+f.examinadas+' casos examinados.':'Cuidado: al variar todos los supuestos a la vez solo resiste en '+f.resisten+' de '+f.examinadas+'. En el peor caso se cumple en el '+num(100*f.peor.fraccion)+' % de las combinaciones.'))
    li.querySelector('.cuenta').setAttribute('aria-hidden','true')
    for(const k of menos)li.append(el('p','',(f.no.length<=n?'Falla con ':'Solo se cumple con ')+k.condiciones+': '+num(k.valor)+' '+k.unidad+'.'))
    return li}):[el('li','',el('p','','Todavía no hay conclusiones repetidas en varios depósitos.'))]))
  const ne=Object.values(m.necesidades).sort((a,b)=>b.trabajos.length-a.trabajos.length)
  $('medir').replaceChildren(...(ne.length?ne.map(n=>el('li','',el('strong','',n.nombre),el('p','',n.trabajos.length+(n.trabajos.length===1?' conclusión depende':' conclusiones dependen')+' sobre todo de este dato. Conviene medir '+n.medir+'.'))):[el('li','',el('p','','Nada por ahora.'))]))
  const f=$('filtro').value,todas=Object.values(m.trabajos).reverse().filter(t=>f==='todas'||(f==='refutadas'&&t.campana?.veredictos.some(v=>['refutada','descartada'].includes(v.estado)))||
    (f==='fallos'&&(['error','cancelada','inconclusa'].includes(t.estado)||t.errores.length||t.campana?.ensayos.some(e=>e.estado==='fallido')))||(f==='dudas'&&t.lab==='incertidumbre')||(f==='pendientes'&&t.estado==='pendiente'))
  const abiertas=new Set([...document.querySelectorAll('#lista details[open]')].map(d=>d.dataset.id))
  $('cuantas').textContent=todas.length+(todas.length===1?' investigación.':' investigaciones.');$('mas').hidden=todas.length<=visibles
  $('lista').replaceChildren(...todas.slice(0,visibles).map(t=>{
    const c=t.campana,d=el('details','',el('summary','',el('span','chip '+CHIP[t.estado][1],CHIP[t.estado][0]),el('span','',c?.pregunta||t.entrada.pregunta||t.entrada.hipotesis?.texto||t.id),el('span','fino',In.describirBase(t.entrada.base))));d.dataset.id=t.id
    const llenar=()=>{if(d.childElementCount>1)return
      d.append(el('p','',t.rol+' la propuso. '+t.motivo),el('p','fino','Condiciones: '+In.describirBase(t.entrada.base)+'.'))
      if(c){d.append(el('p','',c.informe||'Sin terminar.'));if(t.lab==='termico'&&c.veredictos.length)d.append(el('ul','',...c.veredictos.map(v=>el('li','',el('span','chip '+({respaldada:'ok',refutada:'no'}[v.estado]||'duda'),v.estado+(v.solidez==='frágil'?', frágil':'')),' '+c.hipotesis[v.h].texto+(v.valor!==null?' Resultado: '+num(v.valor)+'.':' '+v.motivo)))))
        d.append(el('ol','',...c.decisiones.map(x=>el('li','',el('b','',x.rol+' · '),x.texto))))}
      for(const e of t.errores)d.append(el('p','','Error conservado: '+e.mensaje))}
    d.ontoggle=()=>d.open&&llenar();if(abiertas.has(t.id)){d.open=true;llenar()}return d}))
}
$('filtro').onchange=()=>{visibles=12;pintar();pintarResultados()};$('mas').onclick=()=>{visibles+=24;pintarResultados()}
$('empezar').onclick=()=>mandar({accion:'investigar',limite:+$('limite').value})
$('pausa').onclick=()=>mandar({accion:m.estado==='pausada'?'reanudar':'pausar'})
$('cancelar').onclick=()=>{const a=Co.activo(m);if(a)mandar({accion:'cancelar',id:a.id})}
$('comprobar').onclick=async()=>{
  const b=$('comprobar');b.disabled=true
  try{
    const r=Me.reconstruir(structuredClone(eventos)),ts=Object.values(r.trabajos).filter(t=>t.campana&&['completa','inconclusa'].includes(t.estado)),malos=[]
    for(const [i,t] of ts.entries()){$('resultado').textContent='La cadena está íntegra. Repitiendo cálculos: '+(i+1)+' de '+ts.length+'…';await new Promise(ok=>setTimeout(ok));const v=L.pedir(t.lab).verificar(t.campana);if(!v.ok)malos.push(t.id+': '+v.motivo)}
    $('resultado').textContent=malos.length?'La cadena está íntegra, pero '+malos.length+' investigaciones no se reproducen. '+malos[0]:'Todo correcto: '+eventos.length.toLocaleString('es-ES')+' anotaciones íntegras y '+ts.length+' investigaciones repetidas con el mismo resultado.'
  }catch(e){$('resultado').textContent='La memoria está alterada. '+e.message}
  b.disabled=false
}
$('exportar').onclick=()=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({formato:'genesis.memoria',version:1,eventos})],{type:'application/json'}));a.download='genesis-memoria-'+m.seq+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('importar').onclick=()=>$('archivo').click()
$('archivo').onchange=async()=>{
  const f=$('archivo').files[0];$('archivo').value='';if(!f)return
  try{
    if(f.size>6e7)throw Error('El archivo supera 60 MB.')
    const x=JSON.parse(await f.text());if(x.formato!=='genesis.memoria'||!Array.isArray(x.eventos))throw Error('No es una copia de esta memoria.')
    Me.reconstruir(x.eventos)
    await cola(async()=>{
      if(!soyDueno)throw Error('La memoria está abierta en otra pestaña.')
      if(m.seq&&x.eventos[m.seq-1]?.hash!==m.cabeza)throw Error('La copia no continúa lo que ya hay aquí. No se ha cambiado nada.')
      const nuevos=x.eventos.slice(m.seq);await almacen.agregar(nuevos);Me.aplicar(m,nuevos);eventos.push(...nuevos);$('resultado').textContent=nuevos.length+' anotaciones recuperadas.'
    });pintado=-1;pintar()
  }catch(e){$('resultado').textContent='No se cargó la copia. '+e.message}
}
$('traer').onclick=async()=>{
  let c=[];try{c=JSON.parse(localStorage.getItem('genesis.termica.v1')||'[]')}catch{}
  c=c.filter(x=>['completa','inconclusa'].includes(x.estado));if(!c.length)return void($('resultado').textContent='No hay campañas terminadas del laboratorio térmico en este navegador.')
  const antes=Object.keys(m.trabajos).length,r=m.rechazos.length;for(const x of c.reverse())await mandar({accion:'importar',campana:x})
  $('resultado').textContent=Object.keys(m.trabajos).length-antes+' campañas añadidas y '+(m.rechazos.length-r)+' no aceptadas, por repetidas o por no reproducirse.'
}
{const v=EvidenciaTermica.evaluar(Incertidumbre.RANGOS),d=EvidenciaTermica.MEDIDO
  $('real').textContent='El depósito ideal del modelo perdía '+num(v.ideal,2)+' W/K; uno real parecido, '+num(v.medida,2)+'. Faltaban '+num(v.falta)+' W/K, que el equipo atribuye a tuberías y soportes: el primer dato que había pedido medir. Ahora también investiga con esa fuga.'
  $('realFuente').textContent=d.descripcion+' '+d.fuente+'. Contraste parcial, no una validación.'}
$('donde').textContent=servidor?'servidor local':'en este navegador'
$('limites').textContent=servidor?'Sigue trabajando aunque cierres el navegador, mientras este equipo y el servidor estén encendidos.':'Trabaja mientras esta página esté abierta. Si la cierras, al volver continúa donde estaba, sin repetir nada. Borrar los datos del navegador borra la memoria: exporta una copia de vez en cuando.'
if(servidor)$('importar').hidden=$('traer').hidden=true
try{
  if(!servidor){
    if(navigator.locks)await new Promise(ok=>navigator.locks.request('genesis-investigacion',{ifAvailable:true},l=>{soyDueno=!!l;ok();return l?new Promise(()=>{}):undefined}))
    else soyDueno=true
    eventos=await almacen.leer();m=Me.reconstruir(eventos)
    if(!soyDueno)aviso('El equipo ya trabaja en otra pestaña. Aquí solo ves la memoria guardada al abrir.')
  }
}catch(e){soyDueno=false;m=Me.vacia();aviso('La memoria guardada no supera la comprobación y no se va a tocar. '+e.message+' Puedes exportarla para revisarla.')}
pintar();bucle()
})()
