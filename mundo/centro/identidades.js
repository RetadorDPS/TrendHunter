'use strict'
// Quién es quién. Personajes originales de GÉNESIS: los nombres son homenajes y no representan a personas reales. Datos puros, comprobables sin pantalla.
// El estado de trabajo nunca se escribe aquí: sale de genesis.campus/v1 (sesión B). Sin encargo, se dice.
const Identidades=(()=>{
  const PIEL=['#f0c9a8','#dba67f','#b97d57','#8d5a3b','#5c3a27'],TINTE={negro:'#1d1917',castaño:'#4a3022',rubio:'#b98d4f',rojizo:'#8a3f22',canoso:'#b4b8ba'}
  const PELO={corto:'Pelo corto',recogido:'Pelo recogido',largo:'Pelo largo',rizado:'Pelo rizado',rapado:'Pelo rapado',casco:'Casco'},PRENDA={chaqueta:'Chaqueta',bata:'Bata',chaleco:'Chaleco de visita'}
  const ROPA={azul:'#27405c',verde:'#2f5a4a',granate:'#7a3f52',gris:'#5b6570',violeta:'#5a4a78',blanco:'#eef1f2'}
  // contrato: el coordinador de B le reparte trabajo. Son los nueve: Kepler y Faraday, desde equipo-espacio-1.1.
  const LISTA=[
    {id:'Atlas',funcion:'Dirección',lugar:'Centro de control',hace:'Decide qué pregunta va antes y cuándo se para.',temas:[],sala:'investigacion',boton:'Ver la agenda del equipo',contrato:true,aspecto:{pelo:'corto',tinte:'canoso',piel:1,prenda:'chaqueta',ropa:'azul',alto:1.03}},
    {id:'Newton',funcion:'Física',lugar:'Laboratorio térmico',hace:'Calcula cómo se enfría el agua y qué aislante compensa.',temas:['termo-real','termo-caliente'],sala:'termica',boton:'Abrir el cuaderno de ensayos',contrato:true,aspecto:{pelo:'corto',tinte:'negro',piel:3,prenda:'bata',ropa:'blanco',alto:1}},
    {id:'Euler',funcion:'Cálculo',lugar:'Sala de cálculo',hace:'Repite los cálculos con miles de combinaciones para ver cuánto pueden fallar.',temas:['vuelo'],sala:'investigacion',boton:'Ver sus cálculos',contrato:true,aspecto:{pelo:'rapado',tinte:'negro',piel:4,prenda:'chaqueta',ropa:'violeta',gafas:true,alto:1.02}},
    {id:'Sócrates',funcion:'Revisión',lugar:'Sala de revisión',hace:'Busca dónde falla cada resultado antes de darlo por bueno.',temas:['aula','corte-real'],sala:'investigacion',boton:'Ver las revisiones',contrato:true,aspecto:{pelo:'largo',tinte:'canoso',piel:2,prenda:'chaqueta',ropa:'gris',alto:.98}},
    {id:'Minerva',funcion:'Archivo',lugar:'Biblioteca',hace:'Guarda cada investigación, también las que fallan, y evita repetirlas.',temas:['estante'],sala:'investigacion',boton:'Abrir el archivo científico',contrato:true,aspecto:{pelo:'recogido',tinte:'rojizo',piel:0,prenda:'chaqueta',ropa:'verde',gafas:true,alto:.95}},
    {id:'Vega',funcion:'Ingeniería',lugar:'Nave de integración',hace:'Estudia cómo construir y mover lo que se ha calculado.',temas:['montaje','viento'],sala:'investigacion',boton:'Ver la agenda del equipo',contrato:true,aspecto:{pelo:'casco',tinte:'castaño',piel:2,prenda:'chaqueta',ropa:'azul',alto:.97}},
    {id:'Curie',funcion:'Materiales',lugar:'Plataforma de ensayos',hace:'Estudia qué materiales aguantan y cuáles aíslan.',temas:['bateria-vieja','bateria-frio'],sala:'investigacion',boton:'Ver la agenda del equipo',contrato:true,aspecto:{pelo:'casco',tinte:'rubio',piel:1,prenda:'bata',ropa:'blanco',alto:.96}},
    {id:'Kepler',funcion:'Astronomía',lugar:'Observatorio',hace:'Busca órbitas que no pasen por la sombra de la Tierra.',temas:['noche','sombra-en-orbita'],sala:'observatorio',boton:'Ver el cielo de esta noche',contrato:true,puesto:[-100.75,70.9,-.9],aspecto:{pelo:'rizado',tinte:'castaño',piel:2,prenda:'chaqueta',ropa:'verde',alto:1.04}},
    {id:'Faraday',funcion:'Energía',lugar:'Centro de energía',hace:'Estudia cuánta batería hace falta y cuánto aguanta.',temas:['bateria-que-dura','corte-real','casas-reales','apagon-reserva'],sala:'reserva',boton:'Abrir la mesa de la batería',contrato:true,puesto:[-104.6,17.3,.5],aspecto:{pelo:'recogido',tinte:'negro',piel:3,prenda:'chaqueta',ropa:'granate',alto:1}}
  ]
  const una=id=>LISTA.find(p=>p.id===id)||null,ESTADO={espera:'En espera',trabajando:'Trabajando',revisando:'Revisando',fallo:'Anota un fallo'}
  // Lo que se puede decir de alguien ahora mismo. «detalle» busca las decisiones guardadas de un encargo.
  function situacion(id,campus,detalle=()=>null){
    const p=una(id);if(!p)throw Error('Persona desconocida')
    if(!p.contrato&&!campus?.trabajadores?.some(w=>w.nombre===id))return {estado:'Sin encargo',texto:'En esta página, el coordinador todavía no reparte trabajo de '+p.funcion.toLowerCase()+'. Está en su puesto, pero no investiga.',encargo:null,ultima:null,cuenta:null}
    if(!campus)return {estado:'Sin datos',texto:'La memoria científica no está disponible en este navegador.',encargo:null,ultima:null,cuenta:null}
    const w=campus.trabajadores.find(w=>w.nombre===id),t=w?.encargo?campus.tareas.find(t=>t.id===w.encargo):null,suyas=campus.tareas.filter(t=>t.responsable===id),cuenta={total:suyas.length,completa:0,inconclusa:0,cancelada:0,error:0,pendiente:0,activa:0};for(const s of suyas)cuenta[s.estado]++
    let ultima=null;for(const q of campus.tareas.slice(-12).reverse()){const d=detalle(q.id)?.campana?.decisiones?.filter(d=>d.rol===id).at(-1);if(d&&(!ultima||d.en>ultima.en))ultima={en:d.en,texto:d.texto,pregunta:q.titulo}}
    return {estado:ESTADO[w?.estado]||'En espera',trabaja:!!w&&w.estado!=='espera',texto:w?.tarea||(campus.estado==='investigando'?'Otra persona del equipo tiene el turno.':'El equipo está parado. Nadie investiga ahora.'),encargo:t?{id:t.id,pregunta:t.titulo,hechos:t.progreso.hechos,limite:t.progreso.limite,sala:t.sala}:null,ultima,cuenta}
  }
  // Perfil de quien visita. Sin foto, sin cuenta y sin biografía: un nombre y un aspecto, guardados en el navegador.
  const INICIAL=Object.freeze({nombre:'Daniel',pelo:'casco',tinte:'castaño',piel:1,prenda:'chaqueta',ropa:'gris'})
  function perfil(x){
    const r={...INICIAL};if(!x||typeof x!=='object')return r
    if(typeof x.nombre==='string'){const n=x.nombre.replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,24);if(n)r.nombre=n}
    for(const [k,l] of [['pelo',PELO],['tinte',TINTE],['prenda',PRENDA],['ropa',ROPA]])if(typeof x[k]==='string'&&Object.hasOwn(l,x[k]))r[k]=x[k];if(Number.isInteger(x.piel)&&PIEL[x.piel])r.piel=x.piel;return r
  }
  const sitio=x=>x&&['x','y','z','yaw'].every(k=>Number.isFinite(x[k]))?{x:x.x,y:x.y,z:x.z,yaw:x.yaw}:null
  return {LISTA,PIEL,TINTE,PELO,PRENDA,ROPA,ESTADO,INICIAL,una,situacion,perfil,sitio}
})()
if(typeof module!=='undefined')module.exports=Identidades
