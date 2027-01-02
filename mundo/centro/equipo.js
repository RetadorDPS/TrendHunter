'use strict'
// Fichas del equipo y perfil de quien visita, en el mismo cajón que los experimentos. No decide nada: lee el contrato de B y lo cuenta.
const Equipo=(()=>{
  const $=id=>document.getElementById(id),I=Identidades,CLAVE='genesis.perfil.v1',SITIO='genesis.sitio.v1',raiz=$('ensayo')
  const el=(t,a={},...h)=>{const e=document.createElement(t);for(const k in a)if(a[k]!==undefined&&a[k]!==false)k.startsWith('on')?e[k]=a[k]:e.setAttribute(k,a[k]===true?'':a[k]);e.append(...h.filter(x=>x!==null&&x!==undefined));return e}
  const leer=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},escribir=(k,x)=>{try{localStorage.setItem(k,JSON.stringify(x));return true}catch{return false}}
  let escena=null,hoja=null,que=null,quien=null,hojaDe=null,perfil=I.perfil(leer(CLAVE)),guardado=true,firma=''
  const abierto=()=>!!hoja?.isConnected
  const insignia=p=>el('span',{class:'insignia','aria-hidden':'true',style:'background:'+I.ROPA[p.aspecto.ropa]+(p.aspecto.ropa==='blanco'?';color:#14394b':'')},p.id[0])
  function poner(tipo,...n){
    if(Experimentos.abierto)Experimentos.salir(true);que=tipo;hoja=el('div',{class:'equipo'},...n.filter(Boolean));raiz.replaceChildren(hoja);raiz.hidden=false;document.body.classList.add('ensayo');if(Interfaz.estado==='explorar')Interfaz.modo('experimento');raiz.parentElement.scrollTop=0
  }
  const cabeza=(atras,f)=>el('div',{class:'cabezaE'},atras?el('button',{onclick:f},'‹ '+atras):el('span'),el('button',{id:'salirEquipo',onclick:salir},'Volver al mundo'))
  const pie=(...b)=>el('div',{class:'pieE'},...b),estadoDe=id=>I.situacion(id,escena.campus(),escena.detalle)
  function lista(){
    quien=null;firma='';const tec=escena.tecnicos()
    poner('lista',cabeza(),el('h1',{},'Equipo científico'),el('p',{class:'fino'},'Siguen reglas escritas. No son una IA ni personas. Aquí ves qué hace cada puesto ahora mismo.'),
      el('button',{class:'principal',id:'verCuaderno',onclick:cuaderno},'Ver en qué trabajan'),
      el('div',{class:'lista'},...I.LISTA.map(p=>{const s=estadoDe(p.id);return el('button',{class:'ficha persona','data-persona':p.id,onclick:()=>ficha(p.id)},insignia(p),el('span',{class:'quien'},el('b',{},p.id+' · '+p.funcion),el('span',{},p.lugar+'. '+s.estado+'.')))})),
      el('details',{id:'tecnicos'},el('summary',{},'Técnicos de la nave'),el('p',{class:'fino'},'Llevan casco y chaleco. Montan el cohete según el planificador.'),el('dl',{},...tec.flatMap(t=>[el('dt',{},t.nombre),el('dd',{},t.tarea)]))))
  }
  function ficha(id){
    const p=I.una(id);if(!p)throw Error('Persona desconocida');quien=id;const hizo=C.indice(RONDA.campus).hechas.filter(t=>t.responsable===id),vivo=el('div',{id:'situacion','aria-live':'polite'})
    poner('ficha',cabeza('Equipo',lista),el('div',{class:'persona'},insignia(p),el('div',{},el('h1',{},p.id),el('p',{class:'fino'},p.funcion+' · '+p.lugar))),el('p',{},p.hace),vivo,
      hizo.length?el('div',{},el('h2',{},'Lo que propuso en la ronda del refugio'),el('p',{class:'fino'},'Terminada el '+fechaR+'. No es actividad en directo.'),el('div',{class:'lista'},...hizo.map(filaDe))):null,
      p.temas.length?el('div',{},el('h2',{},'Preguntas de su tema'),el('div',{class:'lista'},...p.temas.map(t=>el('button',{'data-tema':t,onclick:()=>Experimentos.abrir(t)},Catalogo.una(t).pregunta)))):null,
      el('p',{class:'fino'},'Personaje de GÉNESIS que sigue reglas. El nombre es un homenaje: no representa a nadie real.'),
      pie(el('button',{id:'irPersona',onclick:()=>escena.acercarse(id)},'Ir a su puesto'),el('button',{class:'principal',id:'susDatos',onclick:()=>escena.sala(p.sala)},p.boton)))
    firma='';refrescar()
  }
  // --- Cuaderno: el índice de investigaciones y la hoja de cada una. Se rehace solo cuando la memoria avanza.
  // La ronda del hábitat la hizo el mismo equipo en la consola de la sesión B. Está terminada: se lee, no se reanuda.
  const RONDA=RONDA_EQUIPO,deRonda=id=>Object.hasOwn(RONDA.detalles,id),fechaR=new Date(RONDA.campus.en).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
  let aviso='';const C=Cuaderno,hora=x=>new Date(x).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})
  async function ordenar(o){aviso='Un momento…';firma='';refrescar();let r;try{r=await escena.ordenar(o)}catch(e){r={ok:false,mensaje:e.message}}aviso=r?.ok?'':(r?.mensaje||'No se ha podido.');firma='';refrescar()}
  const filaDe=t=>el('button',{class:'ficha tarea','data-tarea':t.id,'data-estado':t.estado,onclick:()=>hojaEn(t.id)},el('b',{},t.titulo),el('span',{},(t.intento?'Intento '+t.intento+' · ':'')+t.rotulo+' · '+t.responsable+' · '+t.hechos+(t.hechos===1?' prueba':' pruebas')+(t.fallos?' · '+t.fallos+(t.fallos===1?' fallo':' fallos'):'')))
  const grupo=(titulo,l,n=8)=>l.length?el('div',{},el('h2',{},titulo),el('div',{class:'lista'},...l.slice(0,n).map(filaDe)),l.length>n?el('details',{'data-abre':titulo},el('summary',{},'Ver '+(l.length-n)+' más'),el('div',{class:'lista'},...l.slice(n).map(filaDe))):null):null
  function mandosRonda(c){const o=C.ordenes(c);return el('div',{class:'mandosC'},o.investigar?el('button',{class:'principal',id:'rondaCorta',onclick:()=>ordenar({tipo:'investigar',limite:3})},'Investigar 3 preguntas'):null,o.investigar?el('button',{id:'rondaLarga',onclick:()=>ordenar({tipo:'investigar',limite:12})},'12 preguntas'):null,o.pausar?el('button',{id:'pausarEquipo',onclick:()=>ordenar({tipo:'pausar'})},'Pausar el trabajo'):null,o.reanudar?el('button',{class:'principal',id:'reanudarEquipo',onclick:()=>ordenar({tipo:'reanudar'})},'Seguir donde estaba'):null)}
  function cuaderno(){quien=hojaDe=null;aviso='';poner('cuaderno',cabeza('Equipo',lista),el('h1',{},'Cuaderno del equipo'),el('p',{class:'fino'},'Cada pregunta se apunta antes de calcular. Se guardan también los fallos. Son reglas escritas, no una IA.'),el('div',{id:'vivoC'}));firma='';refrescar()}
  function hojaEn(id){quien=null;aviso='';hojaDe=id;poner('hoja',cabeza('Cuaderno',cuaderno),el('div',{id:'vivoC'}));firma='';refrescar()}
  // Pone al día lo que hay sin cambiar los botones que siguen: si se rehicieran, se perdería el toque que cae justo entonces.
  const clave=n=>n.nodeType===1?[n.tagName,n.id,n.dataset.tarea,n.dataset.abre].join('|'):'texto'
  function igualar(o,n){
    if(o.tagName==='DETAILS'&&n.open&&o.firstChild.textContent!==n.firstChild.textContent)o.open=true
    for(const a of [...o.attributes])if(a.name!=='open'&&!n.hasAttribute(a.name))o.removeAttribute(a.name);for(const a of n.attributes)if(a.name!=='open'&&o.getAttribute(a.name)!==a.value)o.setAttribute(a.name,a.value);o.onclick=n.onclick
    const quedan=[...o.childNodes],l=[...n.childNodes].map(x=>{const k=clave(x),i=quedan.findIndex(y=>clave(y)===k);if(i<0)return x;const y=quedan.splice(i,1)[0];if(y.nodeType===1)igualar(y,x);else if(y.data!==x.data)y.data=x.data;return y})
    for(const x of quedan)x.remove();let p=o.firstChild;for(const x of l)if(x===p)p=p.nextSibling;else o.insertBefore(x,p)
  }
  function pintarCuaderno(){
    const c=escena.campus(),f=(c?c.secuencia+'|'+c.estado+'|'+c.motivo:'nada')+'|'+hojaDe+'|'+aviso;if(f===firma)return;firma=f
    const caja=$('vivoC'),foco=caja.contains(document.activeElement)?document.activeElement.id||document.activeElement.dataset.tarea:null,nota=aviso?el('p',{class:'aviso',role:'status',id:'avisoC'},aviso):null
    const n=!c?[el('p',{class:'aviso mal'},el('b',{},'Sin memoria'),'Este navegador no deja guardar el trabajo del equipo.')]:que==='cuaderno'?indice(c,nota):unaHoja(c,nota)
    igualar(caja,el('div',{id:'vivoC'},...n.filter(Boolean)))
    if(foco&&!caja.contains(document.activeElement))(caja.querySelector('#'+CSS.escape(foco))||caja.querySelector('[data-tarea="'+CSS.escape(foco)+'"]'))?.focus({preventScroll:true})
  }
  function indice(c,nota){
    const i=C.indice(c),k=i.cuenta
    return [el('p',{class:'aviso'+(i.estado==='investigando'?' bien':''),id:'estadoC'},el('b',{},i.rotulo),i.estado==='investigando'?'Trabaja una persona cada vez. Sigue aunque cierres este panel, pero no si cierras la página.':i.motivo||'Nadie investiga ahora.'),mandosRonda(c),nota,
      i.total?el('p',{class:'fino',id:'cuentaC'},i.total+(i.total===1?' pregunta':' preguntas')+': '+(k.completa||0)+' terminadas, '+((k.inconclusa||0)+(k.cancelada||0)+(k.error||0))+' sin respuesta y '+((k.pendiente||0)+(k.activa||0))+' por acabar. Fallos guardados: '+i.fallos+'.'):el('p',{},'Todavía no hay ninguna pregunta en este navegador.'),
      grupo('Ahora mismo',i.marcha),grupo('Esperan su turno',i.espera,4),grupo('Terminadas',i.hechas),rondaHecha()]
  }
  const rondaHecha=()=>{const i=C.indice(RONDA.campus);return el('div',{id:'rondaHecha'},el('h2',{},'Ronda del refugio, ya terminada'),el('p',{class:'fino'},'Las hizo el mismo equipo el '+fechaR+', fuera de esta página. No es actividad en directo.'),el('div',{class:'lista'},...i.hechas.slice().reverse().map(filaDe)))}
  function unaHoja(c,nota){
    const vieja=deRonda(hojaDe);if(vieja)c=RONDA.campus;const h=C.hoja(c,vieja?RONDA.detalles[hojaDe]:escena.detalle(hojaDe));if(!h)return [el('h1',{},'Hoja no encontrada'),el('p',{},'Esa investigación no está en la memoria de este navegador.')]
    const par=(...x)=>x.filter(([,v])=>v).flatMap(([a,b])=>[el('dt',{},a),el('dd',{},b)]),salto=(t,x)=>el('button',{class:'ficha','data-tarea':x.id,onclick:()=>hojaEn(x.id)},el('span',{},t),el('b',{},x.titulo))
    return [el('h1',{class:'menor2'},h.pregunta),el('p',{class:'aviso'+(h.estado==='activa'&&c.estado==='investigando'?' bien':''),id:'estadoH'},el('b',{},h.rotulo),h.fin&&h.balance||h.informe||(h.ultima?h.ultima.rol+': '+h.ultima.texto:h.porque)),
      vieja?el('p',{class:'fino',id:'deRonda'},'Ronda terminada el '+fechaR+', fuera de esta página. No es actividad en directo.'):null,el('div',{class:'mandosC'},!h.fin&&c.estado==='investigando'?el('button',{id:'pausarEquipo',onclick:()=>ordenar({tipo:'pausar'})},'Pausar el trabajo'):null,c.estado==='pausada'?el('button',{class:'principal',id:'reanudarEquipo',onclick:()=>ordenar({tipo:'reanudar'})},'Seguir donde estaba'):null,h.fin?null:el('button',{id:'detener',onclick:()=>ordenar({tipo:'cancelar',runId:h.id})},'Detener esta pregunta')),nota,
      el('h2',{},h.hipotesis.length===1?'Lo que se apostó antes de calcular':'Lo que se apostó antes de calcular ('+h.hipotesis.length+')'),el('div',{class:'lista',id:'hipotesis'},...h.hipotesis.map(x=>el('div',{class:'ficha'},el('b',{},x.texto),x.regla?el('span',{class:'linea'},'Se cumple si · '+x.regla):null,el('span',{class:'linea veredicto'+(x.bien===true?' si':x.bien===false?' no':'')},(x.bien===true?'✓ ':x.bien===false?'✗ ':'· ')+x.rotulo+(x.fragil&&x.bien?', pero no con todos los supuestos':'')+(x.obtenido?'. '+x.obtenido:'')+'.'),x.duda?el('span',{class:'linea'},x.duda):null,x.motivo?el('span',{class:'linea'},x.motivo):null))),
      el('h2',{},'Cuánto fiarse'),el('p',{id:'evidenciaH'},el('b',{},h.evidencia[0]+'. '),h.evidencia[1]),h.incertidumbre?el('p',{class:'fino'},h.incertidumbre):null,
      el('h2',{},'Qué viene ahora'),el('p',{id:'proximaH'},h.proxima),h.hijas.length||h.madre?el('div',{class:'lista'},...h.hijas.map(x=>salto('Salió de aquí',x)),h.madre?salto('Viene de',h.madre):null):null,
      el('details',{'data-abre':'fallos',open:h.fallos.length>0},el('summary',{},'Fallos guardados: '+h.fallos.length),...(h.fallos.length?h.fallos.map(x=>el('p',{class:'fino'},x)):[el('p',{class:'fino'},'Ninguna prueba ha fallado.')])),
      h.decisiones.length?el('details',{'data-abre':'decisiones'},el('summary',{},'Quién decidió qué: '+h.decisiones.length),el('ol',{class:'decisiones'},...h.decisiones.map(x=>el('li',{},el('b',{},x.rol+'. '),x.texto)))):null,
      h.pruebas.length?el('details',{'data-abre':'pruebas'},el('summary',{},'Pruebas: '+h.pruebas.length+' de '+h.limite+' como mucho'),el('ol',{class:'decisiones'},...h.pruebas.map(x=>el('li',{},x.titulo+(x.bien?'':'. Falló')+(x.nota?'. '+x.nota:''))))):null,
      el('details',{'data-abre':'datos'},el('summary',{},'Datos para repetirla'),el('dl',{},...par(['Propuesta por',h.responsable],['Por qué',h.porque],['Dónde',h.sala],['Modelo',h.modelo],['Condiciones',h.condiciones],['Resumen guardado',h.informe],['Apuntada',h.registrada&&hora(h.registrada)],['Identificador',h.id])))]
  }
  // La ficha abierta sigue el trabajo real mientras cambia.
  function refrescar(){
    if(!abierto())return;if(que==='cuaderno'||que==='hoja')return pintarCuaderno();if(que!=='ficha')return;const s=estadoDe(quien),f=JSON.stringify(s);if(f===firma)return;firma=f;const k=s.cuenta
    $('situacion').replaceChildren(...[el('p',{class:'aviso'+(s.trabaja?' bien':'')},el('b',{},s.estado),s.texto),
      s.encargo?el('div',{},el('h2',{},'Encargo en curso'),el('p',{},s.encargo.pregunta),el('p',{class:'fino'},'Ensayo '+s.encargo.hechos+' de '+s.encargo.limite+' · '+s.encargo.sala),el('button',{id:'suHoja',onclick:()=>hojaEn(s.encargo.id)},'Abrir su hoja')):null,
      s.ultima?el('div',{},el('h2',{},'Última decisión guardada'),el('p',{},s.ultima.texto),el('p',{class:'fino'},new Date(s.ultima.en).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})+(s.ultima.pregunta?' · '+s.ultima.pregunta:''))):null,
      k?el('p',{class:'fino'},k.total?'Propuso '+k.total+(k.total===1?' investigación':' investigaciones')+': '+k.completa+' con respuesta, '+(k.inconclusa+k.cancelada+k.error)+' sin ella y '+(k.pendiente+k.activa)+' por acabar.':'Todavía no ha propuesto ninguna investigación en este navegador.'):null].filter(Boolean))
  }
  // --- Biblioteca: el registro de conocimiento de B. Solo se enseña lo que trae, con cuánto fiarse de cada dato.
  const MOTOR={'investigacion/orbita/referencia.py':'sombra-en-orbita','investigacion/central/modelo.js':['acercarse-al-sol','bateria-que-dura'],'investigacion/solar/modelo.js':'colector-solar','investigacion/habitat/modelo.js':'refugio-aislado','investigacion/aire/modelo.js':'cuarto-cerrado','investigacion/reserva.js':'apagon-reserva'},VISTO={leido:'Fuente leída por el equipo',extracto:'Visto en un resumen; falta leer la fuente entera',definicion:'Definición o valor de convenio',propio:'Cuenta hecha por Génesis'}
  const unidadDe=f=>f.unidad==='1'||typeof f.valor==='string'&&/[a-z%]/i.test(f.valor)&&!/^(S =|(más )?de )/.test(f.valor)?'':' '+f.unidad,valorDe=f=>(typeof f.valor==='number'?f.valor>=1e12?f.valor.toExponential(3).replace('.',',').replace('e+',' × 10^'):f.valor.toLocaleString('es-ES'):/e-\d+$/.test(f.valor)?f.valor.replace('.',',').replace('e-',' × 10^−'):f.valor)+unidadDe(f)
  const potencia=t=>t.split(/\^(−?\d+)/).map((x,i)=>i%2?el('sup',{},x):x)
  function biblioteca(){
    quien=null;const B=ConocimientoGenesis,R=CONOCIMIENTO_GENESIS,areas=[...new Set(R.fichas.map(f=>f.area))],texto=el('input',{type:'search',name:'dato',placeholder:'Sol, agua, calor…',autocomplete:'off','aria-label':'Buscar un dato'}),area=el('select',{name:'area'},el('option',{value:''},'Todas las áreas'),...areas.map(a=>el('option',{value:a},a[0].toUpperCase()+a.slice(1)))),n=el('p',{class:'fino','aria-live':'polite',id:'cuantosDatos'}),caja=el('div',{class:'lista',id:'datosB'})
    const dibuja=()=>{const l=B.buscar(R,texto.value).filter(f=>!area.value||f.area===area.value);n.textContent=l.length?l.length+(l.length===1?' dato':' datos'):'No hay ningún dato con eso. No lo inventamos.';caja.replaceChildren(...l.map(f=>{const q=[...new Set(f.motores.flatMap(m=>MOTOR[m]).filter(Boolean))];return el('details',{class:'ficha dato','data-dato':f.id},el('summary',{},el('b',{},f.titulo),el('span',{class:'valor'},...potencia(valorDe(f))),el('span',{class:'linea'},f.clase[0].toUpperCase()+f.clase.slice(1)+' · '+f.area)),
      el('dl',{},el('dt',{},'Cuánto fiarse'),el('dd',{},VISTO[f.visto]+'. Margen: '+f.incertidumbre+'.'),el('dt',{},'Vale para'),el('dd',{},f.dominio),el('dt',{},'Fuente'),el('dd',{},f.url?el('a',{href:f.url,target:'_blank',rel:'noopener noreferrer'},f.fuente):f.fuente)),...q.map(id=>el('button',{'data-usa':id,onclick:()=>Experimentos.abrir(id)},'Probarlo: '+Catalogo.una(id).pregunta)))}))}
    texto.oninput=dibuja;area.onchange=dibuja;poner('biblioteca',cabeza(),el('h1',{},'Biblioteca'),el('p',{class:'fino'},'Los datos que usan los experimentos, con su fuente. Toca uno para saber cuánto fiarte.'),texto,area,n,caja);dibuja()
  }
  // --- Perfil.
  const rotular=()=>{$('verPerfil').textContent='Mi perfil: '+perfil.nombre}
  const cambiar=x=>{perfil=I.perfil({...perfil,...x});guardado=escribir(CLAVE,perfil);rotular();escena.vestir(perfil)}
  function miPerfil(){
    escena.posar();quien=null;const sel=(k,t,l)=>{const s=el('select',{name:k,onchange:()=>{cambiar({[k]:k==='piel'?+s.value:s.value});tinte.hidden=perfil.pelo==='casco'}},...Object.entries(l).map(([v,n])=>el('option',{value:v},n)));s.value=String(perfil[k]);return el('label',{},t,s)}
    const mayus=o=>Object.fromEntries(Object.keys(o).map(k=>[k,k[0].toUpperCase()+k.slice(1)])),nombre=el('input',{type:'text',name:'nombre',maxlength:24,autocomplete:'off',oninput:()=>{if(nombre.value.trim())cambiar({nombre:nombre.value})},onblur:()=>{nombre.value=perfil.nombre}}),tinte=sel('tinte','Color del pelo',mayus(I.TINTE));nombre.value=perfil.nombre;tinte.hidden=perfil.pelo==='casco'
    poner('perfil',cabeza(),el('h1',{},'Mi perfil'),el('p',{class:'fino'},'Así te ves al recorrer el centro. Se guarda solo en este navegador, sin foto ni cuenta.'),el('label',{},'Nombre',nombre),sel('pelo','Cabeza',I.PELO),tinte,sel('prenda','Ropa',I.PRENDA),sel('ropa','Color de la ropa',mayus(I.ROPA)),sel('piel','Tono de piel',Object.fromEntries(I.PIEL.map((_,i)=>[i,'Tono '+(i+1)]))),
      guardado?null:el('p',{class:'aviso'},'Este navegador no deja guardar el perfil.'),pie(el('button',{id:'perfilInicial',onclick:()=>{cambiar(I.INICIAL);miPerfil()}},'Como al principio'),el('button',{class:'principal',id:'perfilListo',onclick:salir},'Listo')))
  }
  function cerrar(){if(!abierto()){hoja=null;return false}const era=que;hoja=null;que=quien=hojaDe=null;raiz.replaceChildren();if(!Experimentos.abierto){raiz.hidden=true;document.body.classList.remove('ensayo')}if(era==='perfil')escena.dejarPose();return true}
  function salir(){const era=que;cerrar();if(era==='perfil')escena.volverPose();$('bPanel').focus()}
  // --- Último sitio a pie.
  const recordar=p=>escribir(SITIO,{x:+p.x.toFixed(2),y:+p.y.toFixed(2),z:+p.z.toFixed(2),yaw:+p.yaw.toFixed(3)}),ultimoSitio=()=>{const s=I.sitio(leer(SITIO));return s&&Paseo.libre(s.x,s.z,s.y)?s:null}
  return {montar(e){escena=e;rotular();escena.vestir(perfil);$('verEquipo').onclick=lista;$('verTrabajo').onclick=cuaderno;$('verBiblioteca').onclick=biblioteca;$('verPerfil').onclick=miPerfil},lista,ficha,cuaderno,biblioteca,hoja:hojaEn,miPerfil,cerrar,refrescar,recordar,ultimoSitio,CLAVE,SITIO,get perfil(){return perfil},get abierto(){return abierto()?que:null}}
})()
