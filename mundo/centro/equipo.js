'use strict'
// Fichas del equipo y perfil de quien visita, en el mismo cajón que los experimentos. No decide nada: lee el contrato de B y lo cuenta.
const Equipo=(()=>{
  const $=id=>document.getElementById(id),I=Identidades,CLAVE='genesis.perfil.v1',SITIO='genesis.sitio.v1',raiz=$('ensayo')
  const el=(t,a={},...h)=>{const e=document.createElement(t);for(const k in a)if(a[k]!==undefined&&a[k]!==false)k.startsWith('on')?e[k]=a[k]:e.setAttribute(k,a[k]===true?'':a[k]);e.append(...h.filter(x=>x!==null&&x!==undefined));return e}
  const leer=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},escribir=(k,x)=>{try{localStorage.setItem(k,JSON.stringify(x));return true}catch{return false}}
  let escena=null,hoja=null,que=null,quien=null,perfil=I.perfil(leer(CLAVE)),guardado=true,firma=''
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
      el('div',{class:'lista'},...I.LISTA.map(p=>{const s=estadoDe(p.id);return el('button',{class:'ficha persona','data-persona':p.id,onclick:()=>ficha(p.id)},insignia(p),el('span',{class:'quien'},el('b',{},p.id+' · '+p.funcion),el('span',{},p.lugar+'. '+s.estado+'.')))})),
      el('details',{id:'tecnicos'},el('summary',{},'Técnicos de la nave'),el('p',{class:'fino'},'Llevan casco y chaleco. Montan el cohete según el planificador.'),el('dl',{},...tec.flatMap(t=>[el('dt',{},t.nombre),el('dd',{},t.tarea)]))))
  }
  function ficha(id){
    const p=I.una(id);if(!p)throw Error('Persona desconocida');quien=id;const vivo=el('div',{id:'situacion','aria-live':'polite'})
    poner('ficha',cabeza('Equipo',lista),el('div',{class:'persona'},insignia(p),el('div',{},el('h1',{},p.id),el('p',{class:'fino'},p.funcion+' · '+p.lugar))),el('p',{},p.hace),vivo,
      p.temas.length?el('div',{},el('h2',{},'Preguntas de su tema'),el('div',{class:'lista'},...p.temas.map(t=>el('button',{'data-tema':t,onclick:()=>Experimentos.abrir(t)},Catalogo.una(t).pregunta)))):null,
      el('p',{class:'fino'},'Personaje de GÉNESIS que sigue reglas. El nombre es un homenaje: no representa a nadie real.'),
      pie(el('button',{id:'irPersona',onclick:()=>escena.acercarse(id)},'Ir a su puesto'),el('button',{class:'principal',id:'susDatos',onclick:()=>escena.sala(p.sala)},p.boton)))
    firma='';refrescar()
  }
  // La ficha abierta sigue el trabajo real mientras cambia.
  function refrescar(){
    if(!abierto()||que!=='ficha')return;const s=estadoDe(quien),f=JSON.stringify(s);if(f===firma)return;firma=f;const k=s.cuenta
    $('situacion').replaceChildren(...[el('p',{class:'aviso'+(s.trabaja?' bien':'')},el('b',{},s.estado),s.texto),
      s.encargo?el('div',{},el('h2',{},'Encargo en curso'),el('p',{},s.encargo.pregunta),el('p',{class:'fino'},'Ensayo '+s.encargo.hechos+' de '+s.encargo.limite+' · '+s.encargo.sala)):null,
      s.ultima?el('div',{},el('h2',{},'Última decisión guardada'),el('p',{},s.ultima.texto),el('p',{class:'fino'},new Date(s.ultima.en).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})+(s.ultima.pregunta?' · '+s.ultima.pregunta:''))):null,
      k?el('p',{class:'fino'},k.total?'Propuso '+k.total+(k.total===1?' investigación':' investigaciones')+': '+k.completa+' con respuesta, '+(k.inconclusa+k.cancelada+k.error)+' sin ella y '+(k.pendiente+k.activa)+' por acabar.':'Todavía no ha propuesto ninguna investigación en este navegador.'):null].filter(Boolean))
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
  function cerrar(){if(!abierto()){hoja=null;return false}const era=que;hoja=null;que=quien=null;raiz.replaceChildren();if(!Experimentos.abierto){raiz.hidden=true;document.body.classList.remove('ensayo')}if(era==='perfil')escena.dejarPose();return true}
  function salir(){const era=que;cerrar();if(era==='perfil')escena.volverPose();$('bPanel').focus()}
  // --- Último sitio a pie.
  const recordar=p=>escribir(SITIO,{x:+p.x.toFixed(2),y:+p.y.toFixed(2),z:+p.z.toFixed(2),yaw:+p.yaw.toFixed(3)}),ultimoSitio=()=>{const s=I.sitio(leer(SITIO));return s&&Paseo.libre(s.x,s.z,s.y)?s:null}
  return {montar(e){escena=e;rotular();escena.vestir(perfil);$('verEquipo').onclick=lista;$('verPerfil').onclick=miPerfil},lista,ficha,miPerfil,cerrar,refrescar,recordar,ultimoSitio,CLAVE,SITIO,get perfil(){return perfil},get abierto(){return abierto()?que:null}}
})()
