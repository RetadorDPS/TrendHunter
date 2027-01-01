'use strict'
// Servicio científico único del mundo. Lee, recibe órdenes y avisa. No dibuja ni conoce la escena.
const ServicioCiencia=(()=>{
  const nodo=typeof module==='object',M=nodo?require('../../termica/modelo'):Termica,C=nodo?require('../../termica/campana'):CampanaTermica,Me=nodo?require('../memoria'):Memoria,Co=nodo?require('../coordinador'):Coordinador,
    L=nodo?require('../laboratorios'):Laboratorios,In=nodo?require('../investigadores'):Investigadores,Ct=nodo?require('../contrato'):Contrato,Lu=nodo?require('./lugares'):LugaresCiencia,Al=nodo?require('./almacen'):AlmacenCiencia,Hi=nodo?require('./hilo'):HiloCiencia
  const FORMATO='genesis.ciencia',CONTRATO='v1',copia=x=>JSON.parse(JSON.stringify(x)),limitar=(x,a,b)=>Math.max(a,Math.min(b,x))
  const ORDENES={ensayar:['entrada','comandoId'],investigar:['limite'],pausar:[],reanudar:[],cancelar:['runId'],repetir:['runId'],traerCuaderno:['entradas'],importar:['copia']}
  const LISTA=50,PROCEDENCIA={borrador:'vista previa calculada con el modelo, sin guardar',ensayo:'ensayo guardado en la memoria'}

  /* ---------- lectura de un depósito ---------- */
  function preparar(id,papel,parametros,runId){
    const s=M.simular(parametros,{runId:runId+'-'+papel}),d=s.derivados,e=parametros.e_m;let q=0,w=0;const q0=[0],w0=[0];for(const x of s.serie){q0.push(q+=x.losses_J);w0.push(w+=x.delivered_J)}
    return {id,papel,runId,parametros:s.parametros,dimensiones:{diametro_m:d.diametro_m,altura_m:d.altura_m,aislamiento_m:e,diametroExterior_m:d.diametro_m+2*e,alturaExterior_m:d.altura_m+2*e},
      UA_W_K:d.UA_W_K,masa_kg:d.masa_kg,uniforme:d.uniforme,metricas:s.metricas,control:s.control,telemetria:s.serie,q0,w0}
  }
  // Dentro de un intervalo de la serie la temperatura se interpola en línea recta. Los extremos son los calculados.
  function leer(x,t_s){
    const s=x.telemetria,ult=s.at(-1),t=limitar(t_s,0,ult.tStart_s+ult.dt_s),i=Math.min(s.length-1,Math.floor(t/s[0].dt_s)),k=s[i],f=limitar((t-k.tStart_s)/k.dt_s,0,1),T=k.temperatureStart_K+f*(k.temperature_K-k.temperatureStart_K)
    const corte=t>=x.parametros.corteInicio_s&&t<x.parametros.corteFin_s&&x.parametros.potencia_W>0
    return {t_s:t,temperatura_K:T,temperatura_C:T-M.KELVIN,perdida_W:x.UA_W_K*(T-x.parametros.Tamb_K),recibida_W:M.recibida(x.parametros,t),perdida_J:x.q0[i]+f*k.losses_J,recibida_J:x.w0[i]+f*k.delivered_J,corte,bajoMinimo:T<x.parametros.Tmin_K}
  }

  async function crear({almacen,hilo,borrador,ritmo_ms=250,ahora=()=>Date.now(),oculta=()=>typeof document!=='undefined'&&document.hidden}={}){
    almacen??=Al.navegador();borrador??=Al.borrador();hilo??=Hi.directo()
    let m=Me.vacia(),vivo=true,dueno=false,averia='',timer=null,turno=Promise.resolve(),ultimoPaso=null,ocupado=false
    const oyentes=new Set(),vistos=new Map(),remoto=!!almacen.remoto
    const avisar=(tipo,x={})=>{const a={tipo,secuencia:m.seq,sucesos:[],runId:null,...x};for(const f of [...oyentes])try{f(a)}catch(e){console.error('Oyente de ciencia:',e)}}
    const cola=f=>{const r=turno.then(f);turno=r.catch(()=>{});return r}
    // El hilo recibe los mensajes en orden, así que no hace falta esperarlo. Si no los aplicó, el paso siguiente lo detecta por la secuencia.
    const reflejar=ev=>{hilo.pedir('aplicar',ev).catch(()=>{})}
    async function agregar(b){
      if(!b.length)return
      const ev=Me.sellar(m,b,new Date(ahora()).toISOString());await almacen.agregar(ev);Me.aplicar(m,ev,false);reflejar(ev);anunciar(ev)
    }
    const anunciar=ev=>avisar('memoria',{sucesos:[...new Set(ev.map(e=>e.tipo))],runId:ev.find(e=>e.datos.id)?.datos.id??null})
    // Otra pestaña o el servidor han avanzado: se añade lo que falta, comprobando la cadena.
    async function ponerse(){const ev=await almacen.leer(m.seq);if(ev.length){Me.aplicar(m,ev);reflejar(ev);anunciar(ev)}return ev.length}
    async function mandar(o){if(remoto){await almacen.orden(o);await ponerse()}else await agregar(Co.orden(m,o))}

    /* ---------- trabajo ---------- */
    function programar(ms){clearTimeout(timer);if(vivo)timer=setTimeout(latir,ms)}
    async function latir(){
      if(!vivo||averia&&dueno)return
      let espera=ritmo_ms
      try{await cola(async()=>{
        if(!vivo)return
        if(!dueno){await ponerse();if(averia){averia='';avisar('estado')}espera=remoto?700:2000;return}
        if(m.estado!=='investigando'){espera=null;return}
        ocupado=true;const r=await hilo.pedir('paso');ocupado=false
        if(!vivo)return
        if(r.seq!==m.seq)throw Error('El hilo de cálculo no iba al día')
        await agregar(r.borradores);ultimoPaso=ahora()
        // Un encargo que llegó mientras el equipo investigaba por su cuenta no se queda sin hacer.
        if(m.estado!=='investigando'&&m.estado!=='pausada'&&Co.pendientes(m).some(Co.encargado))await agregar(Co.orden(m,{accion:'investigar',limite:1,solo:'encargos'}))
      })}catch(e){
        ocupado=false;if(!vivo)return
        if(dueno){averia='No se guardó el último paso y el equipo se ha parado. '+e.message;avisar('estado');return}
        if(!averia){averia=remoto?'Sin conexión con el servidor local. Se volverá a intentar.':'No se puede seguir la memoria de la otra pestaña. '+e.message;avisar('estado')}espera=3000
      }
      if(espera!==null)programar(espera)
    }

    /* ---------- órdenes ---------- */
    const responder=(ok,codigo,motivo,runId=null,extra={})=>({ok,codigo,motivo,runId,estado:runId&&m.trabajos[runId]?.estado||m.estado,secuencia:m.seq,...extra})
    function enviar(o){
      const mal=t=>Promise.resolve(responder(false,'orden_invalida',t))
      if(!o||typeof o!=='object'||!Object.hasOwn(ORDENES,o.tipo))return mal('Orden desconocida.')
      const sobra=Object.keys(o).find(k=>k!=='tipo'&&!ORDENES[o.tipo].includes(k));if(sobra)return mal('Campo no admitido: '+String(sobra).slice(0,40)+'.')
      if(o.runId!==undefined&&!(typeof o.runId==='string'&&/^I-[0-9a-f]{12}$/.test(o.runId)))return mal('Identificador de ensayo no válido.')
      if(o.comandoId!==undefined&&!(typeof o.comandoId==='string'&&/^[\w-]{1,64}$/.test(o.comandoId)))return mal('comandoId no válido.')
      if(o.comandoId&&vistos.has(o.comandoId))return vistos.get(o.comandoId)
      let dato;try{dato=copia(o)}catch{return mal('La orden no es un dato simple.')}
      if(dato.tipo==='ensayar')dato.entrada??=entradaBorrador()
      const p=cola(()=>atender(dato)).catch(e=>responder(false,'rechazada',String(e.message).slice(0,300)))
      if(o.comandoId){vistos.set(o.comandoId,p);if(vistos.size>200)vistos.delete(vistos.keys().next().value)}
      return p
    }
    async function atender(o){
      if(!vivo)return responder(false,'cerrado','El servicio está cerrado.')
      if(o.tipo==='repetir'){if(!m.trabajos[o.runId]?.campana)return responder(false,'no_existe','Ese ensayo no tiene resultados.');const v=await hilo.pedir('verificar',o.runId);return responder(v.ok,v.ok?'reproducido':'no_reproducido',v.ok?'Reproducido: '+v.ensayos+' ensayos repetidos con el mismo resultado.':'No se reproduce. '+v.motivo+'.',o.runId,{reproducido:v.ok,ensayos:v.ensayos})}
      if(averia)return responder(false,'averia',averia)
      if(!dueno&&!remoto)return responder(false,'otra_pestana','El equipo ya trabaja en otra pestaña de GÉNESIS. Aquí puedes mirar; para dar órdenes, usa esa o ciérrala.')
      const seguir=r=>{programar(0);return r}
      if(o.tipo==='ensayar'){
        const e=L.pedir('termico').normalizar(o.entrada||{}),id='I-'+L.clave('termico',e).slice(0,12),antes=m.trabajos[id]
        if(antes&&['completa','inconclusa'].includes(antes.estado)){observar({runId:id});return responder(true,'ya_hecho','Ese mismo ensayo ya está en la memoria. Aquí tienes su resultado.',id,{repetido:true})}
        if(!antes)await mandar({accion:'encargar',lab:'termico',entrada:e,origen:'Dirección'})
        else if(['cancelada','error'].includes(antes.estado)||antes.estado==='pendiente'&&!Co.encargado(antes))await mandar({accion:'reabrir',id})
        if(!m.trabajos[id])throw Error('El encargo no se registró')
        return arrancar(id)
      }
      async function arrancar(id){
        const libre=!['investigando','pausada'].includes(m.estado)
        if(libre)await mandar({accion:'investigar',limite:1,solo:'encargos'})
        observar({runId:id});const a=Co.activo(m),t=m.estado==='pausada'?'El equipo está en pausa. Se hará al reanudar.':!libre&&a&&a.id!==id?'En cola, detrás del encargo en curso.':'En marcha.'
        return seguir(responder(true,a&&a.id!==id||m.estado==='pausada'?'en_cola':'en_marcha',t,id))
      }
      if(o.tipo==='investigar'){await mandar({accion:'investigar',limite:o.limite});return seguir(responder(true,'en_marcha','El equipo investiga.'))}
      if(o.tipo==='pausar'||o.tipo==='reanudar'){await mandar({accion:o.tipo});return seguir(responder(true,o.tipo==='pausar'?'en_pausa':'en_marcha',o.tipo==='pausar'?'En pausa. Lo hecho está guardado.':'El equipo sigue donde lo dejó.'))}
      if(o.tipo==='cancelar'){await mandar({accion:'cancelar',id:o.runId});return seguir(responder(true,'descartado','Descartado. Lo que llegó a calcularse se conserva.',o.runId))}
      if(o.tipo==='traerCuaderno'){
        if(!Array.isArray(o.entradas)||o.entradas.length>500)throw Error('El cuaderno no es una lista de campañas.')
        const antes=Object.keys(m.trabajos).length;let no=0;for(const c of o.entradas.filter(x=>['completa','inconclusa'].includes(x?.estado)).reverse())try{const n=m.rechazos.length;await mandar({accion:'importar',campana:c});no+=m.rechazos.length-n}catch{no++}
        const si=Object.keys(m.trabajos).length-antes;return responder(true,'traido',si+(si===1?' campaña añadida':' campañas añadidas')+' y '+no+' no aceptadas, por repetidas o por no reproducirse.',null,{anadidas:si,rechazadas:no})
      }
      if(o.tipo==='importar'){
        if(remoto)throw Error('La copia se carga en el propio servidor.')
        const x=o.copia;if(x?.formato!=='genesis.memoria'||!Array.isArray(x.eventos))throw Error('No es una copia de esta memoria.')
        const mal=await hilo.pedir('cadena',x.eventos);if(mal)throw Error('La copia está alterada. '+mal)
        if(x.eventos.length<m.seq||m.seq&&x.eventos[m.seq-1].hash!==m.cabeza)throw Error('La copia no continúa lo que ya hay aquí. No se ha cambiado nada.')
        const ev=x.eventos.slice(m.seq);if(ev.length){await almacen.agregar(ev);Me.aplicar(m,ev,false);reflejar(ev);anunciar(ev)}
        return seguir(responder(true,'importada',ev.length+' anotaciones recuperadas.',null,{anadidas:ev.length}))
      }
    }

    /* ---------- borrador ---------- */
    const inicial=()=>{const p=C.PLANTILLAS.aislamiento;return {plantilla:'aislamiento',pregunta:p.pregunta,base:{...M.BASE},hipotesis:p.crear(M.BASE)}}
    let bor=inicial()
    try{const b=borrador.leer();if(b){const e=L.pedir('termico').normalizar(b);bor={plantilla:Object.hasOwn(C.PLANTILLAS,b.plantilla)?b.plantilla:null,pregunta:e.pregunta,base:e.base,hipotesis:e.hipotesis}}}catch{}
    const entradaBorrador=()=>copia({pregunta:bor.pregunta,base:bor.base,hipotesis:bor.hipotesis})
    // Valida antes de aceptar. Un valor imposible se rechaza y el borrador queda como estaba.
    function editar(x){
      try{
        const n={...bor}
        if(x.desde!==undefined){const t=m.trabajos[x.desde],e=x.propuesta?t?.campana?.propuesta:t?.entrada;if(t?.lab!=='termico'||!e?.hipotesis)throw Error('Ese ensayo no se puede copiar');Object.assign(n,{plantilla:null,pregunta:e.pregunta,base:{...e.base},hipotesis:copia(e.hipotesis)})}
        if(x.plantilla!==undefined){const p=Object.hasOwn(C.PLANTILLAS,x.plantilla)&&C.PLANTILLAS[x.plantilla];if(!p)throw Error('Pregunta desconocida');n.plantilla=x.plantilla;n.pregunta=p.pregunta;n.base={...n.base,...(p.base||{potencia_W:0,corteInicio_s:0,corteFin_s:0,disponible_W:1e6})};if(!n.base.e_m)n.base.e_m=.05;n.hipotesis=p.crear(n.base)}
        if(x.base){n.base=M.validar({...n.base,...x.base});if(n.plantilla)n.hipotesis=C.PLANTILLAS[n.plantilla].crear(n.base)}
        if(x.hipotesis){n.hipotesis=copia(x.hipotesis);n.plantilla=null;if(x.pregunta===undefined)n.pregunta='¿Se cumple lo que yo creo?'}
        if(x.pregunta!==undefined)n.pregunta=String(x.pregunta)
        const e=L.pedir('termico').normalizar(n);bor={plantilla:n.plantilla,pregunta:e.pregunta,base:e.base,hipotesis:e.hipotesis}
      }catch(e){return responder(false,'valor_no_admitido',e.message)}
      borrador.escribir(bor);obs={...obs,runId:null,h:Math.min(obs.h,bor.hipotesis.length-1)};pares=null;ajustar();avisar('borrador');return responder(true,'borrador','')
    }

    /* ---------- observación ---------- */
    let obs={runId:null,h:0,t_s:0},marcha=null,pares=null
    const fuente=()=>{const t=obs.runId&&m.trabajos[obs.runId];return t?t.campana&&t.lab==='termico'?t.campana:t.entrada:bor}
    const mirada=()=>{const f=fuente();return f.hipotesis.length?f.hipotesis[Math.min(obs.h,f.hipotesis.length-1)]:f.hipotesis}
    function equipos(runId=obs.runId,h=obs.h){
      const t=runId&&m.trabajos[runId];if(runId&&!t)throw Error('Ensayo desconocido')
      const f=t?t.entrada:bor,hs=Array.isArray(f.hipotesis)?f.hipotesis:[f.hipotesis],k=hs[limitar(h,0,hs.length-1)],id=runId||'borrador'
      return [preparar('equipo.deposito-referencia','referencia',{...f.base,...k.ref},id),preparar('equipo.deposito-prueba','prueba',{...f.base,...k.prueba},id)]
    }
    // Si una hipótesis pide algo imposible, no se inventa un depósito: se dice por qué no hay lectura.
    function parActual(){const k=obs.runId+'|'+obs.h;if(pares?.k!==k||!pares.e&&!pares.motivo)try{pares={k,e:equipos()}}catch(e){pares={k,e:null,motivo:e.message}}return pares}
    const duracion=()=>fuente().base.duracion_s
    const instante=()=>marcha?limitar(marcha.t0+(ahora()-marcha.ms)/1000*marcha.v,0,duracion()):obs.t_s
    function ajustar(){obs.t_s=limitar(instante(),0,duracion());if(marcha)marcha={...marcha,t0:obs.t_s,ms:ahora()}}
    function observar({runId=obs.runId,h,t_s}={}){
      if(runId!==null&&!m.trabajos[runId])return responder(false,'no_existe','Ese ensayo no está en la memoria.')
      const nuevo=runId!==obs.runId;ajustar();obs={...obs,runId};const f=fuente(),n=Array.isArray(f.hipotesis)?f.hipotesis.length:1;obs.h=Number.isInteger(h)?limitar(h,0,n-1):nuevo?0:Math.min(obs.h,n-1)
      if(Number.isFinite(t_s)){obs.t_s=limitar(t_s,0,duracion());if(marcha)marcha={...marcha,t0:obs.t_s,ms:ahora()}}else obs.t_s=Math.min(obs.t_s,duracion())
      avisar('observacion',{runId});return responder(true,'observando','',runId)
    }
    function reproducir(activo=true,velocidad){
      ajustar();const d=duracion();if(!activo)marcha=null
      else{const v=Number.isFinite(velocidad)&&velocidad>0?Math.min(velocidad,86400):d/12;if(obs.t_s>=d)obs.t_s=0;marcha={t0:obs.t_s,ms:ahora(),v}}
      avisar('observacion',{runId:obs.runId});return responder(true,activo?'reproduciendo':'parado','',obs.runId)
    }
    function observacion(){
      const t=instante(),d=duracion(),p=parActual(),h=mirada(),c=obs.runId?m.trabajos[obs.runId]:null;if(marcha&&t>=d){obs.t_s=d;marcha=null}
      return {procedencia:c?'ensayo':'borrador',nota:PROCEDENCIA[c?'ensayo':'borrador'],runId:obs.runId,estado:c?.estado||null,h:obs.h,hipotesis:h?.texto||'',t_s:t,duracion_s:d,reproduciendo:!!marcha,velocidad:marcha?.v||0,
        reloj:'instante físico del ensayo, distinto del reloj del campus',motivo:p.motivo||'',equipos:p.e?p.e.map(x=>({id:x.id,papel:x.papel,dimensiones:x.dimensiones,parametros:x.parametros,UA_W_K:x.UA_W_K,lectura:leer(x,t)})):[]}
    }

    /* ---------- consultas ---------- */
    let foto=null
    function instantanea(){
      const llave=m.seq+'|'+averia+'|'+dueno+'|'+oculta();if(foto?.llave===llave)return foto.x
      const c=Ct.campus({...m,trabajos:Co.activo(m)?{[Co.activo(m).id]:{...Co.activo(m),padre:null}}:{}},new Date(ahora()).toISOString()),a=Co.activo(m),lab=a&&Lu.laboratorios[a.lab]
      const x={formato:FORMATO,contrato:CONTRATO,secuencia:m.seq,huella:m.cabeza,en:c.en,estado:m.estado,motivo:m.motivo,averia,reloj:c.reloj,
        ejecucion:{lugar:almacen.tipo,guarda:almacen.guarda(),hilo:hilo.tipo,escribe:dueno||remoto,enSegundoPlano:!!oculta(),ultimoPaso:ultimoPaso?new Date(ultimoPaso).toISOString():null,ritmo_ms,
          aviso:remoto?'Sigue trabajando aunque cierres el navegador, mientras este equipo y el servidor estén encendidos.':!dueno?'Otra pestaña lleva el trabajo. Aquí solo se mira.':!almacen.guarda()?'Este navegador no permite guardar: exporta una copia antes de cerrar.':'Trabaja mientras GÉNESIS esté abierto. En segundo plano el navegador puede frenarlo o suspenderlo; al volver continúa sin repetir nada.'},
        ronda:m.ronda?{num:m.ronda.num,limite:m.ronda.limite,hechas:Math.min(Co.hechos(m),m.ronda.limite),soloEncargos:m.ronda.solo==='encargos'}:null,
        activo:a?{runId:a.id,lab:a.lab,lugar:lab.lugar,equipo:lab.equipo,titulo:c.tareas[0].titulo,motivo:a.motivo,propuesto:a.rol,progreso:c.tareas[0].progreso,ultimo:a.campana?.decisiones.at(-1)||null}:null,
        agentes:c.trabajadores.map(w=>{const g=Lu.agentes[w.nombre],on=w.estado!=='espera';return {id:g.id,nombre:w.nombre,funcion:w.funcion,agente:w.agente,estado:w.estado,lugar:on&&lab?lab.lugar:g.lugar,lugarBase:g.lugar,tarea:w.tarea,runId:w.encargo}}),
        totales:{encargos:Object.keys(m.trabajos).length,pendientes:Co.pendientes(m).length,conclusiones:Object.keys(m.conocimiento).length,rechazos:m.rechazos.length,errores:m.errores}}
      foto={llave,x};return x
    }
    const breve=t=>({runId:t.id,lab:t.lab,lugar:Lu.laboratorios[t.lab].lugar,estado:t.estado,titulo:t.campana?.pregunta||t.entrada.pregunta||t.entrada.hipotesis?.texto||'',condiciones:In.describirBase(t.entrada.base),propuesto:t.rol,en:t.ultimo||t.propuesto,
      ensayos:t.campana?.ensayos.length||0,fallos:(t.campana?.ensayos.filter(e=>e.estado==='fallido').length||0)+t.errores.length,veredictos:(t.campana?.veredictos||[]).map(v=>v.estado),informe:t.campana?.informe||null})
    const FILTROS={refutadas:t=>t.campana?.veredictos.some(v=>['refutada','descartada'].includes(v.estado)),fallos:t=>['error','cancelada','inconclusa'].includes(t.estado)||t.errores.length>0||!!t.campana?.ensayos.some(e=>e.estado==='fallido')}
    function resultados({desde=0,limite=20,lab,estado,texto}={}){
      const q=texto?String(texto).toLocaleLowerCase('es'):'',l=Object.values(m.trabajos).reverse().filter(t=>(!lab||t.lab===lab)&&(!estado||(FILTROS[estado]?FILTROS[estado](t):t.estado===estado))&&(!q||(t.campana?.pregunta||t.entrada.pregunta||'').toLocaleLowerCase('es').includes(q)))
      const a=Math.max(0,Math.floor(+desde)||0),n=limitar(Math.floor(+limite)||20,1,LISTA);return {total:l.length,desde:a,elementos:l.slice(a,a+n).map(breve),siguiente:a+n<l.length?a+n:null,secuencia:m.seq}
    }
    const detalle=id=>Object.hasOwn(m.trabajos,id)?copia({...breve(m.trabajos[id]),motivo:m.trabajos[id].motivo,padre:m.trabajos[id].padre,entrada:m.trabajos[id].entrada,errores:m.trabajos[id].errores,campana:m.trabajos[id].campana}):null
    // La campaña que debe verse en la sala, con el esquema 1 del cuaderno antiguo: la que se ejecuta, la elegida o la última.
    function cuaderno(){
      const a=Co.activo(m),ter=t=>t?.lab==='termico'&&t.campana,l=Object.values(m.trabajos).filter(ter),t=ter(a)?a:ter(m.trabajos[obs.runId])?m.trabajos[obs.runId]:l.sort((x,y)=>x.ultimo<y.ultimo?1:-1)[0]
      return t?[copia({...t.campana,estado:t.estado==='activa'&&t!==a?'pausada':t.estado==='activa'&&m.estado!=='investigando'?'pausada':t.estado})]:[]
    }
    const conclusiones=()=>({generalizaciones:copia(In.generalizaciones(m)),necesidades:copia(Object.values(m.necesidades).sort((a,b)=>b.trabajos.length-a.trabajos.length))})
    const exportar=async()=>({formato:'genesis.memoria',version:1,eventos:await almacen.leer(0)})
    const exportarEnsayo=id=>{const d=detalle(id);return d&&{formato:'genesis.ciencia.ensayo',version:1,secuencia:m.seq,huella:m.cabeza,...d,equipos:d.lab==='termico'?d.entrada.hipotesis.map((_,h)=>equipos(id,h).map(({q0,w0,...e})=>e)):[]}}

    /* ---------- arranque ---------- */
    async function arranque(){
      dueno=await almacen.tomar(()=>cola(async()=>{if(!vivo)return;await ponerse();dueno=true;avisar('estado')}).then(()=>programar(0)).catch(()=>{}))
      const ev=await almacen.leer(0),mal=await hilo.pedir('cargar',ev)
      if(mal)averia='La memoria guardada no supera la comprobación y no se va a tocar. '+mal+' Puedes exportarla para revisarla.';else Me.aplicar(m,ev,false)
    }
    try{await arranque()}catch(e){if(!remoto)throw e;averia='Sin conexión con el servidor local. Se volverá a intentar.'}
    programar(0)
    return {instantanea,observacion,equipos:(id,h)=>equipos(id,h).map(({q0,w0,...e})=>e),campus:()=>Ct.campus(m,new Date(ahora()).toISOString()),resultados,detalle,cuaderno,conclusiones,borrador:()=>copia(bor),exportar,exportarEnsayo,
      enviar,editar,observar,reproducir,suscribir(f){oyentes.add(f);return ()=>oyentes.delete(f)},oyentes:()=>oyentes.size,ocupado:()=>ocupado,
      ritmo(ms){ritmo_ms=limitar(+ms||0,0,5000);foto=null;return ritmo_ms},cerrar(){vivo=false;clearTimeout(timer);oyentes.clear();hilo.cerrar();almacen.cerrar()}}
  }
  return {FORMATO,CONTRATO,ORDENES,crear,leer,preparar}
})()
if(typeof module==='object')module.exports=ServicioCiencia
