'use strict'
// Lo que rodea a la escena: menú único, cajón de datos, pantalla completa y preferencias. No toca ningún cálculo.
const Interfaz=(()=>{
  const $=id=>document.getElementById(id),CLAVE='genesis.preferencias.v1',INICIAL={sensibilidad:1,invertir:false,persona:1,quieto:null,calidad:'auto'},sistema=matchMedia('(prefers-reduced-motion:reduce)')
  const prefs={...INICIAL};try{const g=JSON.parse(localStorage.getItem(CLAVE)||'{}');if(g.sensibilidad>=.4&&g.sensibilidad<=2)prefs.sensibilidad=g.sensibilidad;prefs.invertir=g.invertir===true;if(['auto','alta','media','ligera'].includes(g.calidad))prefs.calidad=g.calidad;prefs.persona=g.persona===3?3:1;if(typeof g.quieto==='boolean')prefs.quieto=g.quieto}catch{}
  const guardar=()=>{try{localStorage.setItem(CLAVE,JSON.stringify(prefs))}catch{}},quieto=()=>prefs.quieto??sistema.matches
  const cuerpo=document.body,avisar=new Set();let ultima='experimento',antes=null,foco=null,reloj
  const EXPLICA={Tiempo:'Tiempo de vuelo desde el encendido, en minutos y segundos.',Fase:'Lo que hace el cohete ahora, según el cálculo.',Altitud:'Altura sobre el suelo.',Velocidad:'Rapidez en este instante.',Aceleración:'Cuánto empuja al cohete. 1 g es el peso normal.',Distancia:'Camino recorrido sobre la Tierra desde la plataforma.',Ritmo:'Cuántas veces más deprisa que el tiempo real.',Montaje:'Tiempo de trabajo simulado.','Piezas aprobadas':'Piezas que han pasado la inspección.',Traslado:'Tiempo desde que empieza la maniobra.',Maniobra:'Paso actual del traslado.',Viento:'Racha supuesta. Decide si el cohete puede viajar.','Recorrido cargado':'Metros andados con el cohete encima.',UTC:'Hora universal, igual en todo el mundo.',Azimut:'Dirección del Sol desde el norte, hacia el este.','Ancho de la vista':'Distancia que abarca la pantalla a la altura de lo enfocado.',Referencia:'Agua del depósito de referencia, simulada.',Tarea:'Lo último que ha empezado el equipo de montaje.','Hora solar local':'El Sol está en lo más alto a las 12:00.','Altura del Sol':'Ángulo sobre el horizonte. Negativo es de noche.','Solar estimado':'Electricidad que darían las placas del campus con cielo despejado.','Fecha UTC':'Hora universal, igual en todo el mundo.','Distancia a la Luna':'Entre los centros de la Tierra y la Luna.','Distancia al Sol':'Entre los centros de la Tierra y el Sol.',Medido:'Media de los termómetros del termo real.',Calculado:'Lo que predice el modelo con la fuga medida al principio.',Diferencia:'Calculado menos medido. Positivo: el modelo se pasa.','Tiempo del ensayo':'Horas desde el comienzo.',Sala:'Temperatura medida alrededor del termo.','Sin aislar':'Agua del depósito de referencia, simulada.','De prueba':'Agua del depósito de prueba, simulada.','Pierde la prueba':'Calor que se escapa ahora del depósito de prueba.',Batería:'Energía que queda guardada.','Hora del ensayo':'Hora dentro del caso simulado.','Lo imprescindible':'Parte de la demanda imprescindible que se está atendiendo.','El resto':'Parte del resto de la demanda que se está atendiendo.',Sol:'Electricidad que dan las placas ahora.','Pide la casa':'Electricidad que la casa necesita ahora.',Falta:'Lo que la casa pide y nadie puede darle.',Agua:'Temperatura del agua caliente, simulada.','Plan propuesto':'Energía que queda con el plan, simulada.','Sin plan':'Energía que queda si todo sigue encendido.',Objeto:'A lo que apunta el telescopio.',Altura:'Ángulo sobre el horizonte.',Dirección:'Hacia dónde mira el telescopio.',Cielo:'Según la altura del Sol.','Tu tabla':'Hundimiento de la tabla medida.','La otra se hundirá':'Intervalo previsto para la segunda tabla.',Equipo:'Programas que siguen reglas. No son personas ni una IA.','Tareas hechas':'Guardadas en la memoria de este navegador.',Corte:'Duración del apagón que se ensaya.'}
  const suelta=()=>avisar.forEach(f=>f())
  function consejo(t,ms=7000){const c=$('consejo');clearTimeout(reloj);c.textContent=t;c.hidden=!t;if(t)reloj=setTimeout(()=>c.hidden=true,ms)}
  // Explorar: solo escena. Experimento: mandos y resultado. Datos: gráficas, tablas, supuestos.
  function modo(m){
    if(!['explorar','experimento','datos'].includes(m))throw Error('Modo desconocido');cuerpo.dataset.modo=m;if(m!=='explorar')ultima=m;$('cajon').hidden=m==='explorar';$('bPanel').setAttribute('aria-expanded',m!=='explorar')
    for(const b of document.querySelectorAll('[data-capa-de]'))b.setAttribute('aria-selected',b.dataset.capaDe===m);$('cajon').scrollTop=0;suelta()
  }
  function camaras(ver){$('camaras').hidden=!ver;$('bCamara').setAttribute('aria-expanded',ver)}
  function menu(ver){
    if(ver===!$('menu').hidden)return;camaras(false);if(ver)foco=document.activeElement;$('menu').hidden=!ver;$('escena').inert=$('cajon').inert=ver;$('bMenu').setAttribute('aria-expanded',ver);suelta();if(ver){$('menu').scrollTop=0;$('cerrarMenu').focus()}else foco?.focus?.()
  }
  // Pantalla completa solo por gesto. Si el navegador no la da, modo inmersivo de la propia página, y se dice.
  const real=()=>document.fullscreenElement||document.webkitFullscreenElement,dentro=()=>!!real()||cuerpo.classList.contains('inmersivo'),vertical=()=>innerHeight>innerWidth
  function rotular(){const d=dentro();$('bPantalla').querySelector('b').textContent=d?'Salir':'Pantalla completa';$('bPantalla').querySelector('i').textContent=d?'Salir':'Pantalla';$('bPantalla').setAttribute('aria-label',d?'Salir de pantalla completa':'Pantalla completa');$('bPantalla').setAttribute('aria-pressed',d);suelta()}
  const volver=()=>{if(antes){modo(antes);antes=null}rotular()}
  async function pantalla(){
    if(dentro()){cuerpo.classList.remove('inmersivo');if(real())try{await(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch{}volver();return 'fuera'}
    const e=document.documentElement,pide=e.requestFullscreen||e.webkitRequestFullscreen;antes=cuerpo.dataset.modo;modo('explorar');camaras(false)
    try{if(!pide)throw Error('sin pantalla completa');await pide.call(e,{navigationUI:'hide'});if(!real())throw Error('rechazada')}
    catch{cuerpo.classList.add('inmersivo');rotular();consejo('Este navegador no deja ocultar sus barras.'+(vertical()?' Gira el teléfono para ver más.':''));return 'inmersivo'}
    rotular();let girada=false;try{await screen.orientation.lock('landscape');girada=true}catch{}
    if(!girada&&vertical())consejo('Gira el teléfono para ver más.');return 'completa'
  }
  for(const t of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(t,()=>{if(!real()){try{screen.orientation.unlock()}catch{}if(!dentro())volver()}rotular()})
  for(const t of ['resize','orientationchange'])addEventListener(t,suelta)
  $('bPantalla').onclick=pantalla;$('bMenu').onclick=()=>menu(true);$('cerrarMenu').onclick=()=>menu(false);$('bCamara').onclick=()=>camaras($('camaras').hidden);$('bPanel').onclick=()=>modo(cuerpo.dataset.modo==='explorar'?ultima:'explorar');$('cerrarCajon').onclick=()=>{modo('explorar');$('bPanel').focus()}
  for(const b of document.querySelectorAll('[data-capa-de]'))b.onclick=()=>modo(b.dataset.capaDe)
  $('menu').addEventListener('click',e=>{if(e.target.closest('[data-ir],[data-abrir],[data-ensayo],#catalogo,#verBiblioteca,#verTrabajo,#verEquipo,#verPerfil,[data-lugar],#sitios button'))menu(false)},true);$('camaras').addEventListener('click',()=>camaras(false));$('lienzo').addEventListener('pointerdown',()=>camaras(false))
  addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('menu').hidden)menu(false);else if(!$('camaras').hidden)camaras(false)}})
  // Ajustes.
  $('sensibilidad').value=prefs.sensibilidad;$('invertir').checked=prefs.invertir;$('reducir').checked=quieto();const marca=()=>{$('oSensibilidad').textContent='×'+prefs.sensibilidad.toLocaleString('es-ES');cuerpo.classList.toggle('quieto',quieto())}
  $('sensibilidad').oninput=e=>{prefs.sensibilidad=+e.target.value;marca();guardar()};$('invertir').onchange=e=>{prefs.invertir=e.target.checked;guardar()};$('reducir').onchange=e=>{prefs.quieto=e.target.checked;marca();guardar()};marca()
  // Todas las lecturas de la vista, también las que la escena no enseña.
  function lecturas(vista){
    const d=$('ahoraMismo'),l=document.querySelector('#hud'+(cuerpo.classList.contains('ensayando')?'Ensayo':cuerpo.classList.contains('pie')?'Pie':vista[0].toUpperCase()+vista.slice(1))),n=l?[...l.children]:[];if(d.children.length!==n.length)d.replaceChildren(...n.map(()=>{const f=document.createElement('div');f.append(document.createElement('dt'),document.createElement('dd'));return f}))
    n.forEach((x,i)=>{const [a,b]=d.children[i].children,s=x.querySelector('small').textContent,v=x.querySelector('b').textContent;if(a.textContent!==s)a.textContent=s;if(b.textContent!==v)b.textContent=v})
  }
  // Tablero de quien va a pie: cambia con lo que tiene delante. Cada dato llega como [nombre, valor, señal].
  function tablero(datos,donde='hudPie'){
    const h=$(donde);while(h.children.length>datos.length)h.lastChild.remove();while(h.children.length<datos.length){const d=document.createElement('div');d.append(document.createElement('small'),document.createElement('b'));h.append(d)}
    datos.forEach(([t,v,c=''],i)=>{const d=h.children[i],[a,b]=d.children;if(a.textContent!==t)a.textContent=t;if(b.textContent!==v)b.textContent=v;if(b.className!==c)b.className=c;const k=c==='texto'?'ancho':'';if(d.className!==k)d.className=k})
  }
  // Fallos y paradas: siempre a la vista, con o sin panel.
  function alerta(t,bien){const a=$('alerta');if(a.textContent!==t)a.firstElementChild.textContent=t;a.hidden=!t;a.className=bien?'bien':''}
  $('hud').addEventListener('click',e=>{const t=e.target.closest('.lectura>div')?.querySelector('small').textContent;if(t)consejo(t+'. '+(EXPLICA[t]||'Pieza y tarea en curso.'),5000)})
  rotular()
  return {tablero,alerta,EXPLICA,prefs,guardar,quieto,modo,menu,camaras,pantalla,consejo,lecturas,dentro,alSoltar:f=>avisar.add(f),get estado(){return cuerpo.dataset.modo}}
})()
