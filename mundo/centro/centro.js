'use strict'
;(()=>{
  const $=id=>document.getElementById(id),T=THREE,A=Ascenso,M=Montaje,{limitar,suave}=Nucleo
  const num=(v,d=0)=>v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d})
  const poner=(id,t)=>{const n=$(id);if(n.textContent!==t)n.textContent=t}
  const nodo=(tag,texto,clase)=>{const n=document.createElement(tag);if(texto!==undefined)n.textContent=texto;if(clase)n.className=clase;return n}
  const inicioCarga=performance.now(),params=new URLSearchParams(location.search)
  const fallar=m=>{$('espera').hidden=false;$('espera').replaceChildren(nodo('p',m))}
  let render
  try{render=new T.WebGLRenderer({canvas:$('lienzo'),antialias:true,powerPreference:'high-performance'})}
  catch{fallar('Este navegador no puede mostrar la escena 3D (WebGL 2). La versión 06 funciona sin aceleración gráfica.');return}
  render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=.96;render.shadowMap.enabled=true;render.shadowMap.type=T.PCFShadowMap;render.autoClear=false;render.shadowMap.autoUpdate=false // Las sombras se rehacen una de cada dos imágenes.
  const escena=new T.Scene(),camara=new T.PerspectiveCamera(42,1,.3,60000),mundo=new T.Group();escena.add(mundo)
  {const p=new T.PMREMGenerator(render);escena.environment=p.fromScene(new T.RoomEnvironment(),.04).texture;escena.environmentIntensity=.34;p.dispose()}
  escena.fog=new T.Fog('#a9c6d2',700,15000)
  const cielo=new T.HemisphereLight('#cfe6f5','#8d927c',.85),sol=new T.DirectionalLight('#fff0d8',2.9);sol.castShadow=true;sol.shadow.bias=-.0004;sol.shadow.normalBias=.05;escena.add(cielo,sol,sol.target)
  // --- Reloj civil simulado y Sol. Independientes del reloj de montaje, del de vuelo y del ritmo de dibujo.
  const lugares=[['Costa ecuatorial (5,2° N, 52,8° O)',5.2,-52.8],['Madrid (40,4° N, 3,7° O)',40.4,-3.7],['Ecuador (0°, 0°)',0,0],['Sídney (33,9° S, 151,2° E)',-33.87,151.21],['Tromsø (69,7° N, 19,0° E)',69.65,18.96],['Polo Sur (90° S)',-90,0]]
  let sitio=Geo.sitio(5.2,-52.8),diaSol,ritmoS=300,correS=true;const civil=Geo.reloj(Date.UTC(2027,0,1,13),ritmoS),dirSol=new T.Vector3(),dirV=new T.Vector3()
  const fondo=Cielo.crear(),solar=SolCampus.crear(),taller=Taller.crear(),recinto=Recinto.crear(),lab=Laboratorio.crear(),sede=Sede.crear(),energia=Energia.crear(),instalacion=Instalacion.crear(),termo=TermoReal.crear(),flexion=Flexion.crear(),reserva=Reserva.crear(),porte=Porte.crear(),cuarto=Cuarto.crear(),refugio=Refugio.crear(),tras=Traslado.planificar();recinto.grupo.add(flexion.grupo,termo.grupo,lab.grupo,sede.grupo,energia.grupo,instalacion.grupo,reserva.grupo,refugio.grupo);mundo.add(cuarto.grupo,taller.grupo,recinto.grupo,solar.grupo,porte.grupo)
  const espacio=Espacio.crear($('rotulos'),fondo.tierra.material.map,fondo.velo.material.map),astro=Espacio.cieloCampus(fondo,espacio.S);espacio.ocultar()
  const observa=Observatorio.crear(espacio.S);recinto.grupo.add(observa.grupo)
  Catalogo.usarCielo(espacio.S)
  Salas.noche={leer:()=>({ms:civil.ms,sitio,noche:observa.calcular(civil.ms,sitio)}),mover:(a,b)=>{mover(a,b);$('lugar').value='propio';$('propio').hidden=false;$('lat').value=a;$('lon').value=b},hoy:()=>$('ahora').onclick()}
  const vuelo=Vuelo.crear(mundo,recinto.PAD,recinto.MESA);escena.add(vuelo.nave)
  const mandos=new T.OrbitControls(camara,$('lienzo'));mandos.enableDamping=true;mandos.dampingFactor=.09;mandos.zoomSpeed=.8
  // --- Estado de la misión: una misma configuración para montar y volar.
  let vista='taller',plan,tM=0,correM=true,reg,tV=0,correV=false,modo='seguir',caso='nominal',ritmoM='auto',ritmoV='auto'
  const mision={...A.nominal};let semilla=8
  let tT=0,correT=false,ritmoT='auto',racha=30,cierres=true,parado=false
  const montado=()=>tM>=plan.duracion,porteAhora=()=>Traslado.estado(tras,vista==='vuelo'?tras.duracion:montado()?tT:0)
  const H=3600,hm=t=>Math.floor(t/H)+' h '+String(Math.floor(t%H/60)).padStart(2,'0')+' min'
  const reloj=t=>{const h=Math.floor(t/3600),m=Math.floor(t/60)%60,s=Math.floor(t%60);return 'T+'+(h?h+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
  const metros=h=>h<10000?num(h,h<100&&reg?.modelo==='vertical'?1:0)+' m':num(h/1000,h<1e5?1:0)+' km'
  function planificar(){const listoYa=plan&&montado();plan=M.planificar({semilla,carga:mision.carga,empuje:mision.empuje});tM=listoYa?plan.duracion:Math.min(tM,plan.duracion);registroM();taller.reiniciar()}
  // --- Cámaras.
  const puntos={
    taller:{General:[[17,12,45],[-5.5,12.5,-1]],Grúa:[[9.5,29,17],[-3,26,0]],Robot:null,Plataforma:null,Suelo:[[-15,2.1,10.5],[-3,6,-1]]},
    traslado:{Seguir:null,Transportador:null,'Salida de la nave':[[30,9,62],[0,13,16]],Carretera:[[190,7,66],[170,11,38]],Plataforma:[[352,13,-22],[330,13,-66]]},
    campus:{'Sol y sombras':[[-95,120,330],[70,38,0]],'Vista general':[[-70,62,175],[70,8,-5]],'Nave de integración':[[62,19,72],[-2,16,0]],'Plataforma de ensayos':[[262,17,18],[332,17,-72]],'Centro de control':[[20,16,140],[62,6,90]],'Laboratorio térmico':[[113,13,86],[92,2,57]],'Centro de energía':[[-92,11,44],[-109,2,13]],'Energía y observatorio':[[-168,26,40],[-104,2,-10]]}
  }
  let ens=null,moviendo=false // Ensayo en curso y aviso de que es él quien cambia de vista.
  let pie=null,sigue=null,camActual={taller:'General',traslado:'Seguir',campus:'Sol y sombras',espacio:'Tierra y Luna'}
  function mirar(p,t){mandos.minDistance=.1;mandos.maxDistance=1e6;mandos.maxPolarAngle=3.1;camara.position.set(...p);mandos.target.set(...t);mandos.update()}
  // --- A pie: la cámara es una persona de 1,66 m de mirada con colisiones.
  const leerMandos=Paseo.mandos($('lienzo'),$('palanca'),()=>!!pie&&!Salas.abierta,Interfaz.prefs);Interfaz.alSoltar(()=>leerMandos.limpiar())
  let yo=Personal.crear([{rol:'visita'}]);yo.grupo.visible=false;mundo.add(yo.grupo)
  function vestir(p){const q=yo.lista[0];yo.tirar();yo=Personal.crear([{rol:'visita',aspecto:{...p,alto:1}}]);Object.assign(yo.lista[0],{x:q.x,y:q.y,z:q.z,giro:q.giro});yo.grupo.visible=false;mundo.add(yo.grupo)}
  // Perfil abierto: la persona se gira hacia quien mira. Al terminar, todo vuelve a como estaba.
  let pose=null
  function posar(){if(pose)return;const antes={vista,pie:!!pie,persona:Interfaz.prefs.persona,cam:[camara.position.toArray(),mandos.target.toArray()],lugar:camActual.campus};if(!pie)andar();pose=antes;document.body.classList.add('posando');Interfaz.consejo('');Interfaz.prefs.persona=3;pie.pitch=-.08;botones()}
  function dejarPose(){if(!pose)return null;const p=pose;pose=null;document.body.classList.remove('posando');Interfaz.prefs.persona=p.persona;if(pie)botones();return p}
  let previa=null;const volverPose=()=>{const p=previa;previa=null;if(!p||p.pie)return;ir(p.vista);if(p.vista==='campus'||p.vista==='taller'){mirar(...p.cam);camActual.campus=p.lugar;botones()}}
  // Se coloca a pie junto a alguien, en el primer hueco libre y con la vista despejada.
  const personaDe=id=>id==='Newton'?lab.gente.lista[0]:sede.persona(id)
  function acercarse(id){
    const p=personaDe(id);andar({Newton:'Laboratorio térmico',Vega:'Nave de integración',Curie:'Plataforma de ensayos',Kepler:'Observatorio',Faraday:'Centro de energía'}[id]||'Centro de control')
    for(let i=0;i<24;i++){const a=p.giro+(i%2?1:-1)*Math.ceil(i/2)*.262,f=[Math.sin(a),Math.cos(a)];let bien=true;for(let d=.75;d<=2.05&&bien;d+=.1)bien=Paseo.libre(p.x-f[0]*d,p.z-f[1]*d,p.y);if(bien){Object.assign(pie,{x:p.x-f[0]*1.95,z:p.z-f[1]*1.95,y:p.y,ojo:p.y,yaw:a+Math.PI,pitch:-.12});break}}
    luces()
  }
  // Ángulo vertical a pie: en horizontal se limita para no deformar los bordes.
  const anguloPie=()=>camara.aspect<1?72:Math.min(62,2*Math.atan(Math.tan(.8)/camara.aspect)*57.3)
  function andar(lugar='Nave de integración'){
    soltarEnsayo()
    const [x,z,yaw]=Paseo.entradas[lugar]||Paseo.entradas['Nave de integración'];if(vista!=='campus')ir('campus');sigue=null
    if(!pie){civil.ritmo(ritmoS=60);$('velocidad').value=60}pie={x,z,y:0,yaw,pitch:0,ojo:0,balanceo:0,vl:0,vf:0,atras:0,lejos:pie?.lejos||2.9,acerca:1,rumbo:yaw};leerMandos.limpiar();camActual.campus=lugar;mandos.enabled=false;if(!document.body.classList.contains('pie')){Interfaz.alerta('');if(matchMedia('(pointer:coarse)').matches){Interfaz.modo('explorar');Interfaz.consejo('Izquierda: andar. Derecha: mirar.',5000)}}document.body.classList.add('pie');camara.fov=anguloPie();camara.near=.08;camara.updateProjectionMatrix();marcaPie();botones();luces()
  }
  function dejarPie(){if(!pie)return;pie=null;yo.grupo.visible=false;leerMandos.limpiar();mandos.enabled=true;document.body.classList.remove('pie');$('cerca').hidden=true;camara.fov=42;camara.near=.3;camara.updateProjectionMatrix();marcaPie()}
  function marcaPie(){poner('andar',pie?'Volver a las cámaras':'Recorrer a pie');$('ayudaPie').hidden=!pie}
  $('andar').onclick=()=>{if(pie)encuadre(camActual.campus in puntos.campus?camActual.campus:'Vista general','campus');else andar()}
  const movilesPie=e=>{const c=taller.carro.position,t=recinto.camion.position,m=[...porte.discos(porteAhora()),[c.x,c.z,1.75],[t.x,t.z,2.2],[e.robot.x,M.CARRIL_ROBOT,.85],[0,0,e.plataforma.y<2.3?3.4:2.1]];for(const p of taller.gente.lista)if(p.y<1)m.push([p.x,p.z,.24]);for(const a of recinto.arboles)if(Math.abs(a[0]-pie.x)<3&&Math.abs(a[1]-pie.z)<3)m.push(a);return m}
  function pasear(dt,e){
    const o=leerMandos(dt),s0=Math.sin,c0=Math.cos;pie.yaw+=o.yaw+o.giro*dt*1.9;pie.pitch=limitar(pie.pitch+o.pitch,-1.35,1.45);if(pie.centra){pie.pitch*=Math.exp(-dt*9);if(Math.abs(pie.pitch)<.005)pie.centra=false}if(o.pitch)pie.centra=false
    const tercera=Interfaz.prefs.persona===3;if(o.zoom!==1){if(tercera)pie.lejos=limitar(pie.lejos/o.zoom,1.4,6);else pie.acerca=limitar(pie.acerca*o.zoom,1,3)}
    let a,b;[pie.vl,a]=Paseo.impulso(pie.vl,o.lado,dt);[pie.vf,b]=Paseo.impulso(pie.vf,o.frente,dt);const s=s0(pie.yaw),c=c0(pie.yaw),x=pie.x,z=pie.z;if(Math.hypot(a,b)>1e-6)Paseo.mover(pie,a*c-b*s,-a*s-b*c,movilesPie(e))
    const paso=Math.hypot(pie.x-x,pie.z-z);pie.balanceo+=paso;pie.ojo+=(pie.y-pie.ojo)*(1-Math.exp(-dt*13));const alto=pie.ojo+Paseo.OJOS,mece=Interfaz.quieto()||tercera?0:s0(pie.balanceo*4.2)*.022
    // Detrás de la persona, sin atravesar paredes: se acerca de golpe si hay un muro y se aleja despacio.
    const cp=c0(pie.pitch),d=[s*cp,-s0(pie.pitch),c*cp],quiere=tercera?Paseo.alcance(pie,alto,d,pie.lejos,movilesPie(e).filter(m=>Math.hypot(m[0]-pie.x,m[1]-pie.z)>m[2]+.45)):0;pie.atras=quiere<pie.atras&&tercera?quiere:pie.atras+(quiere-pie.atras)*(Interfaz.quieto()?1:1-Math.exp(-dt*6));if(pie.atras<.02)pie.atras=0
    camara.position.set(pie.x+d[0]*pie.atras,alto+mece+d[1]*pie.atras,pie.z+d[2]*pie.atras);camara.rotation.set(pie.pitch,pie.yaw,0,'YXZ');const g=tercera?anguloPie():anguloPie()/pie.acerca;if(Math.abs(camara.fov-g)>.01){camara.fov=g;camara.updateProjectionMatrix()}
    yo.grupo.visible=pie.atras>.7;if(yo.grupo.visible){const q=yo.lista[0];q.x=pie.x;q.y=pie.ojo;q.z=pie.z;if(paso>1e-4){q.accion='caminar';q.paso+=paso*4.3;yo.girar(q,Math.atan2(x-pie.x,z-pie.z),dt)}else{q.accion='esperar';if(pose)yo.girar(q,pie.yaw+Math.PI-.35,dt)}yo.dibujar(antes)}
  }
  // Ficha de lo más cercano que se mira. Solo lee el estado del planificador y del Sol.
  let accion=null;const usar=()=>{if(pie&&!Salas.abierta&&accion)accion()};$('usar').onclick=usar;addEventListener('keydown',e=>{if(e.code==='KeyE'&&!/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))usar()})
  function abrirSala(k){soltarEnsayo();if(!pie)andar({termica:'Laboratorio térmico',energia:'Centro de energía',reserva:'Apagón con reserva',baterias:'Centro de energía',observatorio:'Observatorio',fuga:'Laboratorio térmico',termo:'Un termo de verdad',estante:'Banco de flexión',instalacion:'Electricidad y agua caliente'}[k]||'Centro de control');Interfaz.menu(false);leerMandos.limpiar();Salas.abrir(k)}
  // --- Experimentos: la escena obedece al ensayo y, al salir, todo vuelve a donde estaba.
  const SITIOS={casa:[[-109.6,2.5,14.2],[-117.8,2.3,14.2]],termo:[[98.9,2.1,60.9],[98.75,1.85,56.4]],observatorio:[[-99.9,2.3,76.2],[-95.4,3.3,71.6]],refugio:[[Refugio.LUGAR[0]+2,2.1,Refugio.LUGAR[1]+13.8],[Refugio.LUGAR[0]+2,1.5,Refugio.LUGAR[1]]],cuarto:[[Cuarto.LUGAR[0]-1.3,3.3,Cuarto.LUGAR[1]+9],[Cuarto.LUGAR[0]-1.3,1.5,Cuarto.LUGAR[1]]]},propio=()=>!!ens&&!['taller','vuelo'].includes(ens.e.lugar)
  function prepararEnsayo(r){
    const e=r.escena,nuevo=ens?.e.lugar!==e.lugar,vistaDe={taller:'taller',traslado:'traslado',vuelo:'vuelo',colector:'espacio',orbita:'espacio'}[e.lugar]||'campus'
    if(!ens)ens={antes:{vista,pie:pie&&{...pie},cam:[camara.position.toArray(),mandos.target.toArray()],ms:civil.ms,sitio,correS,tM,tT,tV,semilla,correM,correT,camEspacio:camActual.espacio,racha,cierres,caso,mision:{...mision},ritmoM,ritmoV,astro:Observatorio.objeto}};ens.e=e
    Reserva.mostrar(null);TermoReal.mostrar(null);const P=SITIOS[e.lugar];ens.en=P?{x:P[0][0],z:P[0][2]}:null
    if(nuevo){moviendo=true;try{if(vista!==vistaDe||pie)ir(vistaDe)}finally{moviendo=false}if(P){const v=new T.Vector3(...P[0]),t=new T.Vector3(...P[1]),cupula=e.lugar==='observatorio',f=cupula?1:limitar(1.5/camara.aspect,1,e.lugar==='termo'?1.18:1.35);camara.fov=cupula?58:42;camara.updateProjectionMatrix();v.sub(t).multiplyScalar(f).add(t);sigue=null;mirar(v.toArray(),P[1]);correS=false}if(vista==='vuelo')cambiarModo('seguir')}
    if(e.lugar==='casa')Reserva.mostrar(ens.o={cortes:e.cortes,resultado:e.resultado,control:e.control,nombres:e.nombres,duran:e.duran,real:e.real,hora:0})
    if(e.lugar==='termo')TermoReal.mostrar(ens.o={horas:e.horas,gasto:e.gasto,avance:0})
    cuarto.mostrar(e.lugar==='cuarto'?ens.o={...e,hora:0}:null);refugio.mostrar(e.lugar==='refugio'?ens.o={...e,hora:0}:null)
    if(e.lugar==='cuarto'){const [a,b]=Cuarto.planta(e.metros),[x,z]=Cuarto.LUGAR,d=(b/2+(a/2+3.6)*1.7)*limitar(1.5/camara.aspect,1,1.5);SITIOS.cuarto=[[x-1.5,1.6+d*.24,z+d],[x-1.5,1.3,z]];ens.en={x:x-1.5,z:z+d};sigue=null;mirar(...SITIOS.cuarto)}
    if(e.lugar==='observatorio'){Observatorio.elegir(e.astro);sitio=Geo.sitio(e.lat,e.lon);fondo.sitio(sitio);ponerHora(e.desde)}
    if(e.lugar==='taller'){semilla=e.semilla;tM=0;planificar();tM=0;correM=false;ritmoM=e.ritmo;registroM()}
    if(e.lugar==='traslado'){cierres=e.cierres;$('tCierres').checked=cierres;racha=0;tT=tras.etapas.find(k=>k.id==='carretera').inicio+1;correT=parado=false}
    if(e.lugar==='vuelo'){Object.assign(mision,A.nominal,{carga:e.carga,empuje:e.empuje});simular('propio');tV=0;correV=false;ritmoV='auto';cambiarModo('seguir')}
    const fuera={colector:'Colector',orbita:'Órbita'}[e.lugar];if(e.lugar!=='colector')espacio.colector(null);if(e.lugar!=='orbita')espacio.estacion(null)
    if(fuera){const deOrbita=e.lugar==='orbita',otra=deOrbita&&espacio.casa.dato&&espacio.casa.dato.entrada.altura_km!==e.resultado.entrada.altura_km;correS=false;if(deOrbita){civil.poner(Estacion.inicio(e.resultado));espacio.estacion(e.resultado);espacio.casa.mover(0,e.capacidad?.(0)??null);espacio.aumento=1;$('eAmpliar').checked=false}else{civil.poner(ens.antes.ms);espacio.colector(e.resultado)}espacio.colocar(civil.ms)
      const ficha=Experimentos.estado.ficha,primera=nuevo||ens.ficha!==ficha;ens.ficha=ficha;if(primera||otra){const k=primera?fuera:camActual.espacio;viaje=null;apuntar(k);viaje=null;camara.position.copy(espacio.vista(k,camara.aspect))}else if(['colector','estacion'].includes(espacio.foco))espacio.enfocar(espacio.foco);textoEscala()}
    Interfaz.alerta('');Interfaz.consejo('');Interfaz.tablero([],'hudEnsayo');document.body.classList.add('ensayando');botones();luces();play();const id='#e='+Experimentos.estado.ficha;if(location.hash!==id)history.replaceState(null,'',id)
  }
  function ponerHora(ms){civil.poner(ms);diaSol=null;situarSol();luces()}
  function avanzarEnsayo(k){
    const e=ens?.e;if(!e)return;if(e.lugar==='casa')ens.o.hora=k*72;if(e.lugar==='termo')ens.o.avance=k;if(e.lugar==='cuarto')ens.o.hora=k*e.fin;if(e.lugar==='refugio')ens.o.hora=k*720;if(e.lugar==='observatorio')ponerHora(e.desde+(e.hasta-e.desde)*k);if(e.lugar==='colector'){civil.poner(ens.antes.ms+k*864e5);if(e.en)espacio.colector(Experimentos.estado.paso==='elegir'?e.resultado:e.en(k))}if(e.lugar==='orbita'){civil.poner(Estacion.inicio(e.resultado)+k*e.resultado.entrada.horas*36e5);espacio.casa.mover(k*e.resultado.entrada.horas,e.capacidad?.(k)??null)}
    if(e.lugar==='traslado'){racha=Math.round(k*e.racha);$('racha').value=racha}if(k>=1){if(e.lugar==='taller'&&tM<plan.duracion)tM=plan.duracion;if(e.lugar==='vuelo'&&tV<e.fin)tV=e.fin}if(propio())$('linea').value=Math.round(k*10000)
  }
  // Deja la escena como estaba. Sin «volver», quien llama ya va a otro sitio.
  function dejarEnsayo(volver){
    if(!ens)return;const a=ens.antes,l=ens.e.lugar;ens=null;camara.fov=42;camara.updateProjectionMatrix();document.body.classList.remove('ensayando');cuarto.mostrar(null);refugio.mostrar(null);espacio.colector(null);espacio.estacion(null);camActual.espacio=a.camEspacio;Reserva.mostrar(null);TermoReal.mostrar(null);Observatorio.elegir(a.astro);Interfaz.alerta('');ritmoM=a.ritmoM;ritmoV=a.ritmoV;racha=a.racha;cierres=a.cierres;$('racha').value=racha;$('tCierres').checked=cierres
    semilla=a.semilla;Object.assign(mision,a.mision);if(l==='vuelo')simular(a.caso);tM=0;planificar();tM=a.tM;tT=a.tT;if(l==='vuelo')tV=a.tV;correT=a.correT;correV=false;correM=a.correM;taller.reiniciar();registroM()
    sitio=a.sitio;fondo.sitio(sitio);correS=a.correS;ponerHora(a.ms);if(!volver)return
    moviendo=true;try{ir(a.vista);if(a.pie){andar();Object.assign(pie,a.pie);luces();if(Experimentos.abierto)Interfaz.modo('experimento')}else if(a.vista==='campus'||a.vista==='taller')mirar(...a.cam)}finally{moviendo=false}tT=a.tT;tM=a.tM;play()
  }
  function soltarEnsayo(){if(!moviendo&&typeof Equipo!=='undefined')Equipo.cerrar();if(moviendo||typeof Experimentos==='undefined'||!Experimentos.abierto)return;Experimentos.cerrar();dejarEnsayo(false)}
  // Lo esencial de lo que hay delante. Son las mismas lecturas que dibuja cada equipo.
  function delante(e){
    const z=Paseo.dentro(pie.x,pie.z),sala=z.f>.1?z.i||0:-1,d=p=>{const a=p[0]-pie.x,b=p[1]-pie.z,r=Math.hypot(a,b);return r/(.35+Math.max(0,(-a*Math.sin(pie.yaw)-b*Math.cos(pie.yaw))/Math.max(r,.01)))},C=v=>num(v,1)+' °C',pc=v=>num(v*100)+' %'
    if(sala===0&&d(Flexion.LUGAR)<9){const r=Flexion.resultado;return [['Tu tabla',num(Flexion.datos.hundimiento_m*1000,1)+' mm'],['La otra se hundirá','de '+num(r.min_m*1000,1)+' a '+num(r.max_m*1000,1)+' mm','texto']]}
    if(sala===1){
      const a=d(TermoReal.LUGAR),b=Math.min(...Object.values(Instalacion.PUESTOS).map(d)),c=Math.min(...Laboratorio.DEPOSITOS.map(d)),m=Math.min(a,b,c),k=lab.dato?.corridas,l=instalacion.lectura
      if(m===a){const t=termo.lectura;return [['Tiempo del ensayo',num(t.h,1)+' h'],['Medido',C(t.media)],['Calculado',t.modelo===null?'midiendo':C(t.modelo)],['Diferencia',t.modelo===null?'—':C(t.error)],['Sala',C(t.sala)]]}
      if(m===b&&l)return [['Batería',num(l.bateria_J/3.6e6,1)+' kWh',l.bateria_J<1?'mal':''],['Sol',num(l.sol_W/1000,2)+' kW'],['Pide la casa',num(l.casa_W/1000,2)+' kW'],['Falta',num(l.falta_W/1000,2)+' kW',l.falta_W>1?'mal':''],['Agua',C(l.T_C)]]
      if(k){const [r,p]=k.map(x=>Laboratorio.instante(x,lab.t));return [['Tiempo del ensayo',num(lab.t/3600,1)+' h'],[k[0].parametros.e_m?'Referencia':'Sin aislar',C(r.T_C)],['De prueba',C(p.T_C)],['Pierde la prueba',num(p.perdida_W)+' W']]}
    }
    if(sala===2){const r=sede.resumen;return [['Equipo',Sede.EQUIPO[r.estado]||'En espera','texto'],['Tareas hechas',String(r.total)]]}
    if(sala===3){
      const l=reserva.lectura,j=Math.min(...Energia.BANCOS.map(d)),q=energia.lecturas(),t=energia.pareja()
      if(l&&d(Reserva.LUGAR)<=j)return [['Hora del ensayo',num(reserva.hora)+' h'],['Batería',num(l.bateria,1)+' kWh',l.bateria<.05?'mal':''],['Lo imprescindible',pc(l.imprescindible),l.imprescindible<.999?'mal':''],['El resto',pc(l.resto),l.resto<.999?'mal':'']]
      if(q[0]&&q[1])return [['Tiempo del ensayo',num(energia.minuto/60,1)+' h'],...q.map((x,i)=>[i?'Plan propuesto':'Sin plan',x.util===null?'sin servicio':num(x.util)+' Wh',x.util===null||x.util<=0?'mal':'']),['Corte',num(Energia.informe.entrada.horas)+' h']]
    }
    if(sala===4){const a=observa.ahora;return a?[['Objeto',Noche.NOMBRE[Observatorio.objeto]],['Altura',num(a.altura,1)+'°',a.altura<0?'mal':''],['Dirección',Noche.rumbo(a.azimut)],['Cielo',a.sol>0?'De día':a.sol>-6?'Crepúsculo':'Oscuro']]:[['Objeto',Noche.NOMBRE[Observatorio.objeto]],['Cielo','sin cálculo']]}
    if(sala===0){const k=e.activas.at(-1);return [['Montaje',hm(tM)],['Tarea',k?k.nombre:e.terminado?'Montaje terminado':'Preparando','texto'],['Piezas aprobadas',e.piezas.filter(q=>q.inspeccion==='aprobada').length+' de '+M.piezas.length]]}
    return [['Hora solar local',$('cHora').textContent],['Altura del Sol',num(posSol.altura,1)+'°'],['Solar estimado',num(SolCampus.campo(posSol).potencia/1000)+' kW']]
  }
  function cercania(e){
    const faena=k=>k.nombre+' · '+(k.pieza===null?'vehículo completo':M.piezas[k.pieza].nombre)+' · '+num(Math.min(100,(tM-k.inicio)/(k.fin-k.inicio)*100))+' %',act=t=>e.activas.find(k=>k.tipo===t),s=Math.sin(pie.yaw),c=Math.cos(pie.yaw);let mejor=null
    const ver=(x,z,r,titulo,texto,boton,hacer)=>{const a=x-pie.x,b=z-pie.z,d=Math.hypot(a,b);if(d<r&&(-a*s-b*c)/Math.max(d,.01)>.55&&(!mejor||d<mejor[0]))mejor=[d,titulo,texto,boton,hacer]}
    const previa=e.activas.find(k=>['soldadura','limpieza','ensayo'].includes(k.tipo)),iz=act('izado'),tr=act('transporte')
    ver(e.robot.x,M.CARRIL_ROBOT,7,'Robot de soldadura',()=>e.robot.activo&&previa?faena(previa):'En espera');ver(e.carro.x,e.carro.z,5.5,'Carro de transporte',()=>tr?faena(tr):'En espera')
    ver(0,0,8,'Vehículo en montaje',()=>e.colocadas+' de '+M.piezas.length+' piezas colocadas. Grúa: '+(iz?faena(iz):'en espera'))
    taller.gente.lista.forEach((p,i)=>{if(p.y<1&&i<M.equipo.length){const k=e.activas.find(k=>k.personal.includes(i));ver(p.x,p.z,3.2,M.equipo[i].nombre,()=>k?faena(k):'Sin tarea asignada')}})
    ver(recinto.PAD[0],recinto.PAD[2],22,'Plataforma 1',()=>'Último ensayo calculado: '+reg.estado.toLowerCase()+'. Salida '+hora(new Date(civil.ms))+' UTC');if(!Paseo.dentro(pie.x,pie.z).f)ver(-116,limitar(pie.z,-60,-6),45,'Campo solar',()=>'Estimado '+num(SolCampus.campo(posSol).potencia/1000)+' kW con el Sol a '+num(posSol.altura)+'°')
    {const q=porteAhora();ver(q.x,q.z+2,9,'Transportador',()=>q.terminado?'Traslado terminado. Vehículo en la plataforma.':tT?q.nombre+'.':'En espera delante de la nave.','Ver el traslado',()=>ir('traslado'))}
    if(!Paseo.dentro(pie.x,pie.z).f)ver(-100,-4,15,'Baterías del campus',()=>'Comparadas con 21 baterías medidas en viviendas, fallan dos de las tres predicciones de Génesis. Las reales pierden capacidad con los años.','Ver el resultado',()=>abrirSala('baterias'))
    if(Paseo.dentro(pie.x,pie.z).i===2)ver(46.6,85.8,4.5,'Biblioteca',()=>CONOCIMIENTO_GENESIS.fichas.length+' datos con su fuente y cuánto fiarse.','Buscar un dato',()=>Equipo.biblioteca())
    ver(Refugio.LUGAR[0],Refugio.LUGAR[1]+3,13,'Refugio aislado',()=>'40 m² a escala y vacío. No hay ningún ensayo en marcha.','Hacer el experimento',()=>Experimentos.abrir('refugio-aislado'))
    ver(60,92,24,'Centro de control',()=>'Montaje: '+e.hechas+' de '+plan.tareas.length+' tareas hechas, '+e.rechazos+' rechazos','Ver en qué trabaja el equipo',()=>Equipo.cuaderno())
    for(const q of Identidades.LISTA){if(q.id==='Newton')continue;const p=personaDe(q.id);ver(p.x,p.z,q.contrato?4.4:2.4,q.id+' · '+q.funcion+', sigue reglas',()=>{const s=Identidades.situacion(q.id,sede.dato);return s.estado+'. '+s.texto},'Ver su trabajo',()=>Equipo.ficha(q.id))}
    if(Paseo.dentro(pie.x,pie.z).i===3){ver(...Reserva.PUESTOS.reserva,3.2,'Batería de la casa',()=>{const l=reserva.lectura,d=Reserva.datos;return (d.umbral?'Guarda el '+d.umbral+' % para lo imprescindible.':'Sin reserva.')+(l?' Quedan '+num(l.bateria,1)+' kWh.':'')},'Cambiar la reserva',()=>Reserva.siguiente('umbral',Reserva.UMBRALES));ver(Reserva.LUGAR[0]+1,Reserva.LUGAR[1],3.4,'Casa en un apagón de tres días',()=>Reserva.aviso(),'Hacer el experimento',()=>Experimentos.abrir('apagon-reserva'));energia.pareja().forEach((d,i)=>ver(...Energia.BANCOS[i],4.2,d.titulo,()=>{const l=energia.lecturas()[i];return l?Energia.desenlace(d.caso)+'. Ahora: '+(l.util===null?'sin servicio':num(l.util)+' Wh, '+num(l.potencia)+' W'):''},i?'Ver: '+energia.proximo().toLowerCase():'Cambiar los datos',i?()=>energia.siguiente():()=>abrirSala('energia')));ver(...Energia.MESA,3.2,'Mesa de ensayo',()=>'Batería, aparatos, duración del corte y cuaderno.','Cambiar los datos',()=>abrirSala('energia'))}
    if(Paseo.dentro(pie.x,pie.z).i===1){for(const [k,c] of Object.entries(Instalacion.CAMBIOS))ver(...Instalacion.PUESTOS[k],3.4,c.nombre,()=>Instalacion.cambios[k]?c.luego:c.ahora,Instalacion.cambios[k]?'Volver a como estaba':'Probar el cambio',()=>Instalacion.cambiar(k));ver(...Instalacion.PUESTOS.casa,3.4,'Casa de referencia',()=>{const l=instalacion.lectura;return l?'Necesita '+num(l.casa_W/1000,2)+' kW. '+(l.falta_W>1?'Le faltan '+num(l.falta_W/1000,2)+' kW.':'Tiene todo lo que pide.'):''},'Cambiar el sol y comparar',()=>abrirSala('instalacion'))}
    if(Paseo.dentro(pie.x,pie.z).i===1)ver(...Laboratorio.TERMOMETRO,3,'Medir la fuga de un depósito',()=>'Dos lecturas de un termómetro separadas unas horas bastan para saber cuánto calor pierde el tuyo.','Meter mis lecturas',()=>abrirSala('fuga'))
    if(Paseo.dentro(pie.x,pie.z).i===4&&Paseo.dentro(pie.x,pie.z).f>.1){const a=observa.ahora;ver(...Observatorio.CONSOLA,2.6,'Consola',()=>'Horas, direcciones y qué se ve esta noche desde tu sitio.','Elegir qué mirar',()=>Experimentos.abrir('noche'));ver(-96,72,5,'Telescopio · '+Noche.NOMBRE[Observatorio.objeto],()=>a?a.altura>0?'Apunta a '+num(a.altura)+'° de altura, hacia el '+Noche.rumbo(a.azimut)+'.':'Está bajo el horizonte. El tubo espera por donde saldrá o se ha puesto.':'Solo hay cálculo de 2025 a 2028.','Apuntar al siguiente',()=>Observatorio.siguiente());ver(...Observatorio.VISOR,4.5,'Pantalla del telescopio',()=>'Fase, tamaño y mejor hora calculados.','Mirar al espacio',()=>ir('espacio'))}
    else ver(-96,72,17,'Observatorio',()=>{const l=astro.luna();return l?'Luna '+l.nombre.toLowerCase().replace('luna ','')+', '+(l.altura>0?'a '+num(l.altura)+'° de altura.':'bajo el horizonte.'):'Tierra, Luna y Sol calculados.'},'Mirar al espacio',()=>ir('espacio'))
    if(Paseo.dentro(pie.x,pie.z).i===1)ver(...TermoReal.LUGAR,3.4,'Un termo de verdad',()=>{const l=termo.lectura;return 'Medido: '+num(l.arriba,1)+' °C arriba y '+num(l.abajo,1)+' °C abajo.'+(l.modelo===null?' Se está midiendo la fuga.':' El modelo yerra '+num(Math.abs(l.error),1)+' °C en la media.')},'Hacer el experimento',()=>Experimentos.abrir('termo-real'))
    ver(...Flexion.LUGAR,4,'Banco de flexión',()=>{const r=Flexion.resultado,d=Flexion.datos;return (Flexion.ejemplo?'Ejemplo. ':'')+'La tabla medida se hunde '+num(d.hundimiento_m*1000,1)+' mm. La otra, entre '+num(r.min_m*1000,1)+' y '+num(r.max_m*1000,1)+' mm.'},'Probar con mi tabla',()=>abrirSala('estante'))
    const L=lab.dato;if(L&&Paseo.dentro(pie.x,pie.z).i===1){
      ver(...Laboratorio.MESA,3.4,'Newton · Física, sigue reglas',()=>L.ejemplo?'En espera. Aún no hay ninguna campaña en el cuaderno.':(L.estado==='activa'?'Campaña en marcha, ':L.estado==='interrumpida'?'Campaña interrumpida: se cerró la página o el navegador la suspendió. Abre el cuaderno para seguir. Lleva ':'Campaña '+L.estado+', ')+L.hechos+' de '+L.limite+' ensayos. '+(L.ultima?L.ultima.rol+': '+L.ultima.texto:''),'Ver su trabajo',()=>Equipo.ficha('Newton'))
      if(L.corridas)Laboratorio.DEPOSITOS.forEach(([x,z],i)=>ver(x,z,4.6,['Depósito de referencia','Depósito de prueba'][i],()=>{const k=L.corridas[i],q=Laboratorio.instante(k,lab.t);return num(q.T_C,1)+' °C, '+(q.perdida_W<0?'gana ':'pierde ')+num(Math.abs(q.perdida_W))+' W. '+num(k.parametros.volumen_m3*1000)+' L, '+num(k.derivados.diametro_m*100)+' × '+num(k.derivados.altura_m*100)+' cm, aislante de '+num(k.parametros.e_m*1000)+' mm.'},'Ver la hipótesis '+((L.h+1)%L.total+1),()=>lab.siguiente()))
    }
    const q=$('cerca');q.hidden=!mejor;accion=mejor?.[4]||null;$('usar').hidden=!accion;if(accion)poner('usar',mejor[3]+(matchMedia('(pointer:coarse)').matches?'':' (E)'));if(mejor){const t=mejor[2]();if(q.dataset.t!==mejor[1]+t){q.dataset.t=mejor[1]+t;q.firstElementChild.replaceChildren(nodo('b',mejor[1]),nodo('span',t))}}
  }
  // Seguimiento del traslado: desde la puerta, por delante en la carretera y de lado en el recinto. Si alguien mueve la cámara, se respeta.
  let suelta=false;const distancia=q=>{const f=limitar(1.15/camara.aspect,1,1.7);return (q.x<2&&q.etapa!=='carretera'&&q.etapa!=='retirar'?[7,1,45]:q.etapa==='carretera'&&q.x<318?[41,2,8]:[24,2,40]).map(v=>v*f)}
  function encuadre(nombre,zona=vista){
    dejarPie()
    camActual[zona]=nombre;sigue=null
    const c=puntos[zona][nombre]
    if(c){const v=new T.Vector3(...c[0]),t=new T.Vector3(...c[1]),f=limitar(1.25/camara.aspect,1,1.75);v.sub(t).multiplyScalar(f).add(t);mirar(v.toArray(),c[1])}
    else if(nombre==='Seguir'){sigue='porte';suelta=false;const q=porteAhora(),v=q.vehiculo,o=distancia(q);mirar([v[0]+o[0],v[1]+8+o[1],v[2]+o[2]],[v[0],v[1]+8,v[2]])}
    else if(nombre==='Transportador'){sigue='carro';const q=porteAhora();mirar([q.x+8.5,q.suelo+4.6,q.z-11.5],[q.x,q.suelo+2.6,q.z+.6])}
    else if(nombre==='Robot'){sigue='robot';const x=taller.medir().robot;mirar([x+5.6,3.5,-10.9],[x-.2,2.3,-7.9])}
    else{sigue='plataforma';const y=taller.medir().plataforma;mirar([7.5,y+3.2,9.5],[0,y+1,0])}
    botones()
  }
  function botones(){
    const c=$('camaras');c.replaceChildren()
    if(vista==='espacio'){for(const k of ens?(ens.e.lugar==='orbita'?['Órbita','Estación','Tierra y Luna','Sistema solar']:['Colector','Sistema solar']):['Tierra y Luna','Tierra','Luna','Sombra de la Luna','Sistema solar']){const b=nodo('button',k);b.setAttribute('aria-pressed',camActual.espacio===k);b.onclick=()=>apuntar(k);c.append(b)}return}
    if(ens?.en){const b=nodo('button','Volver al ensayo');b.onclick=()=>{const P=SITIOS[ens.e.lugar];sigue=null;mirar(...P)};c.append(b)}
    const lista=vista==='vuelo'?[['seguir','Seguimiento'],['plataforma','Desde tierra'],['global','Tierra completa']]:Object.keys(puntos[vista]||{}).map(k=>[k,k])
    if(pie){const P=Interfaz.prefs,ver=(t,f,on)=>{const b=nodo('button',t);if(on!==undefined)b.setAttribute('aria-pressed',on);b.onclick=f;c.append(b)},persona=n=>()=>{P.persona=n;Interfaz.guardar();botones()};ver('Desde mis ojos',persona(1),P.persona===1);ver('Desde atrás',persona(3),P.persona===3);ver('Enderezar la vista',()=>{pie.centra=true;pie.acerca=1});ver('Ver desde fuera',()=>$('andar').onclick());return}
    for(const [id,t] of lista){const b=nodo('button',t);b.setAttribute('aria-pressed',vista==='vuelo'?modo===id:camActual[vista]===id);b.onclick=()=>vista==='vuelo'?cambiarModo(id):encuadre(id);c.append(b)}
    if(vista==='taller'||vista==='campus'){const b=nodo('button','A pie');b.onclick=()=>{correM=true;andar()};c.append(b)}
  }
  function cambiarModo(m){
    modo=m;const f=limitar(1.1/camara.aspect,1,1.8),chico=reg.modelo==='vertical'
    if(m==='seguir'){const y=vuelo.centro(tV);if(chico)mirar([2.9*f,1.5,4.6*f],[0,y,0]);else mirar([30*f,y-3,46*f],[0,y,0])}
    if(m==='global'){const e=A.en(reg.serie,tV),a=e.s/A.R,R=fondo.R;mandos.minDistance=.1;mandos.maxDistance=1e6;mandos.target.set(0,-R,0);camara.position.set(Math.sin(a+.15)*R*2.6*f,-R+Math.cos(a+.15)*R*1.9*f,R*1.5*f);mandos.update()}
    botones()
  }
  // --- Espacio. La cámara se acerca o se aleja por escalas; el cuerpo enfocado es siempre el origen.
  let viaje=null,ritmoE=21600,eclipse=null
  function dentroDeFechas(){const a=Astros.DESDE_ms+36e5,b=Astros.HASTA_ms-36e5,m=limitar(civil.ms,a,b);if(m!==civil.ms){civil.poner(m);correS=false;play()}}
  function apuntar(nombre,desde){
    const antes=espacio.foco,p0=desde||camara.position.clone();let origen=null;if(!desde){const a=espacio.pos(antes,civil.ms);camActual.espacio=nombre;const fin=espacio.vista(nombre,camara.aspect),b=espacio.pos(espacio.foco,civil.ms);origen=[p0.add(new T.Vector3((a[0]-b[0])/1000,(a[2]-b[2])/1000,-(a[1]-b[1])/1000)),fin]}else{camActual.espacio=nombre;origen=[p0,espacio.vista(nombre,camara.aspect)]}
    mandos.target.set(0,0,0);const [x,y]=origen;viaje=Interfaz.quieto()?null:{t:0,a:x.clone().normalize(),b:y.clone().normalize(),la:Math.log(x.length()),lb:Math.log(y.length())};camara.position.copy(viaje?x:y);textoEscala();botones()
  }
  mandos.addEventListener('start',()=>{viaje=null;suelta=true})
  function textoEscala(){poner('eEscala',espacio.casa.dato&&espacio.foco!=='sol'?ens.e.nota+' La estación está dibujada '+num(Math.round(Estacion.aumento(espacio.casa.dato.entrada.altura_km,espacio.foco==='estacion')/1000)*1000)+' veces más grande.':espacio.foco==='colector'?'Distancia al Sol real. El tamaño del panel y su lugar en la vuelta son de dibujo. Cada línea de luz son 21 W por metro cuadrado.':espacio.foco==='sol'?'Distancias a escala. Los puntos marcan dónde está cada planeta, no su tamaño. Las trayectorias cubren una vuelta, o los cuatro años calculados en Júpiter y Saturno.':espacio.aumento>1?'Distancias reales. Tierra y Luna dibujadas diez veces más grandes.':'Tamaños y distancias reales. Cada punto de la órbita de la Luna son seis horas.')}
  const fechaE=ms=>new Date(ms).toLocaleString('es-ES',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
  const CLASE={total:'total',anular:'anular',parcial:'parcial',penumbral:'de penumbra'}
  function verEclipse(e){eclipse=e;civil.poner(e.ms-(e.tipo==='sol'?100:150)*60000);ritmoE=1200;civil.ritmo(ritmoE);$('velocidad').value=ritmoE;correS=true;espacio.aumento=1;$('eAmpliar').checked=false;play();espacio.colocar(civil.ms);apuntar(e.tipo==='sol'?'Sombra de la Luna':'Luna');listaEclipses()}
  function listaEclipses(){$('eEclipses').replaceChildren(...espacio.eclipses.map(e=>{const b=nodo('button','Eclipse '+CLASE[e.clase]+' de '+(e.tipo==='sol'?'Sol':'Luna'));b.setAttribute('aria-pressed',e===eclipse);b.append(nodo('span',fechaE(e.ms)+' UTC'+(e.tipo==='sol'?'. '+(r=>r?'Desde el campus tapa el '+num(r.tapado*100)+' % del Sol':'No se ve desde el campus')(vistoDesde(e)):'')));b.onclick=()=>verEclipse(e);return b}));const i=eclipse?espacio.eclipses.indexOf(eclipse):espacio.eclipses.findIndex(e=>e.ms>civil.ms),l=$('eEclipses'),b=l.children[Math.max(0,i)];l.scrollTop=b.offsetTop-l.children[0].offsetTop}
  const vistos=new Map();function vistoDesde(e){const k=e.ms+'|'+sitio.lat+'|'+sitio.lon;if(!vistos.has(k))vistos.set(k,Astros.desde(espacio.S,e,sitio,Geo));return vistos.get(k)}
  function panelEspacio(){
    const S=espacio.S,ms=civil.ms,l=S.desdeTierra('luna',ms),s=S.desdeTierra('sol',ms),f=Astros.fase(S,ms),d=camara.position.length(),ancho=2*d*Math.tan(camara.fov*Math.PI/360)*camara.aspect*1000;poner('eFecha',fechaE(ms));poner('eLuna',num(Math.hypot(...l))+' km');poner('eSol',num(Math.hypot(...s)/1e6,2)+' millones de km');poner('eAncho',ancho>2e6?num(ancho/1e6)+' millones de km':num(ancho,0)+' km')
    const cerca=espacio.eclipses.find(e=>Math.abs(e.ms-ms)<(e.tipo==='sol'?2.6:3)*36e5);poner('eResumen',cerca?'Eclipse '+CLASE[cerca.clase]+' de '+(cerca.tipo==='sol'?'Sol':'Luna')+'. Máximo el '+fechaE(cerca.ms)+' UTC'+(cerca.lugar?', cerca de '+num(Math.abs(cerca.lugar.lat),1)+'° '+(cerca.lugar.lat<0?'S':'N')+' y '+num(Math.abs(cerca.lugar.lon),1)+'° '+(cerca.lugar.lon<0?'O':'E'):'')+'.':f.nombre+', iluminada al '+num(f.iluminada*100)+' %.')
    const a=Date.UTC(new Date(ms).getUTCFullYear(),0,1),b=Date.UTC(new Date(ms).getUTCFullYear()+1,0,1);if(!ens)$('linea').value=Math.round((ms-a)/(b-a)*10000)
  }
  function cuadroEspacio(dt,t){
    if(correS)civil.avanzar(dt);dentroDeFechas();espacio.colocar(civil.ms)
    if(viaje){viaje.t=Math.min(1,viaje.t+dt/2.8);const k=viaje.t*viaje.t*(3-2*viaje.t),v=viaje.a.clone().lerp(viaje.b,k);if(v.lengthSq()<1e-4)v.set(0,1,0);camara.position.copy(v.normalize().multiplyScalar(Math.exp(viaje.la+(viaje.lb-viaje.la)*k)));if(viaje.t>=1)viaje=null}
    const est=espacio.foco==='estacion',cer=espacio.foco==='colector'||est,altE=est?espacio.casa.dato.entrada.altura_km:0,r=est?.55*Estacion.tam(altE,true):cer?3.2:(Astros.RADIO[espacio.foco]/1000)*(espacio.foco==='sol'?1:espacio.aumento),m=espacio.medidas(),cerca=Math.min(...[['tierra',m.tierra],['luna',m.luna]].map(([k,p])=>camara.position.distanceTo(vPos.set(...p))-Astros.RADIO[k]/1000*espacio.aumento));mandos.target.set(0,0,0);mandos.minDistance=r*1.05;mandos.maxDistance=est?.8*altE/1000:3e6;mandos.maxPolarAngle=3.13;if(!viaje)mandos.update();else camara.lookAt(0,0,0)
    if(ens&&!Interfaz.quieto())espacio.nave.mover(t);camara.near=est?.002*altE/1000:cer?.1:limitar(cerca*.3,.02,2e4);camara.far=8e6;camara.updateProjectionMatrix();render.toneMappingExposure=1;render.clear();render.render(espacio.escena,camara);const e=$('escena');espacio.rotular(camara,e.clientWidth,e.clientHeight,render.getPixelRatio());if(t-ultimoPanel>.1){ultimoPanel=t;panelEspacio();if(Interfaz.estado==='datos')Interfaz.lecturas(vista)}
  }
  $('eAmpliar').onchange=e=>{espacio.aumento=e.target.checked?10:1;espacio.colocar(civil.ms);textoEscala()};$('eConos').onchange=e=>{espacio.conos=e.target.checked};$('eConstel').onchange=e=>espacio.verConstelaciones(e.target.checked);$('eVolver').onclick=()=>ir('campus');$('eColector').onclick=()=>Experimentos.abrir('colector-solar');$('eEstacion').onclick=()=>Experimentos.abrir('sombra-en-orbita')
  // --- Paneles.
  function ir(v){
    soltarEnsayo()
    dejarPie();const deCampus=vista==='campus'
    if(vista==='espacio'&&v!=='espacio'){viaje=null;espacio.ocultar();mandos.enablePan=true;camara.near=.3;camara.far=60000;camara.updateProjectionMatrix();diaSol=null;situarSol()}
    vista=v;civil.ritmo(v==='espacio'?ritmoE:ritmoS);document.body.dataset.vista=v;Interfaz.alerta('');$('resultado').dataset.clave=''
    document.querySelectorAll('[data-ir]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.ir===v));document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==v)
    $('cajon').scrollTop=0;if(v==='medidas'&&Interfaz.estado==='explorar')Interfaz.modo('datos')
    const op=v==='espacio'?[[60,'×60'],[1200,'20 min/s'],[21600,'6 h/s'],[86400,'1 día/s'],[604800,'1 semana/s']]:v==='campus'?[[1,'×1'],[60,'×60'],[300,'×300'],[1800,'×1.800']]:v==='traslado'?[['auto','Auto'],[1,'×1'],[5,'×5'],[20,'×20'],[60,'×60']]:v==='vuelo'?[['auto','Auto'],[1,'×1'],[5,'×5'],[20,'×20'],[100,'×100']]:[['auto','Auto'],[60,'×60'],[240,'×240'],[900,'×900']]
    $('velocidad').replaceChildren(...op.map(([a,b])=>{const o=nodo('option',b);o.value=a;return o}));$('velocidad').value=v==='espacio'?ritmoE:v==='campus'?ritmoS:v==='traslado'?ritmoT:v==='vuelo'?ritmoV:ritmoM
    $('nota').textContent=v==='espacio'?'Posiciones calculadas. Nubes, relieve lunar y brillos ilustrativos':v==='vuelo'?'Fuego, humo y cielo son ilustrativos':v==='traslado'?'Maniobra calculada. Las personas y sus pasos son ilustrativos':v==='taller'?'Pared frontal retirada. Alumbrado interior fijo':'Sol calculado. Cielo y colores ilustrativos'
    if(v==='traslado'){if(!montado()){tM=plan.duracion;taller.reiniciar()}correT=tT<tras.duracion;panelTraslado(porteAhora())}
    textoSalida();botones();luces();if(v==='espacio'){dentroDeFechas();mandos.enablePan=false;espacio.enfocar('tierra');espacio.colocar(civil.ms);listaEclipses();apuntar(camActual.espacio,deCampus?espacio.direccion(sitio.lat,sitio.lon).multiplyScalar(6.9):espacio.vista('Tierra',camara.aspect));panelEspacio()}else if(v==='vuelo')cambiarModo(modo);else{mundo.position.set(0,0,0);if(v!=='medidas')encuadre(camActual[v]);else encuadre('Vista general','campus')}
    play();if(v==='vuelo')graficas();if(v==='medidas')comparar()
    if(location.hash!=='#'+v)history.replaceState(null,'','#'+v)
  }
  // --- Sol: una sola función lleva el cálculo a la escena.
  const fechaLocal=ms=>new Date(ms+sitio.lon*240000),dos=v=>String(v).padStart(2,'0'),hora=d=>dos(d.getUTCHours())+':'+dos(d.getUTCMinutes()),diaTexto=d=>d.toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
  let posSol
  function situarSol(){posSol=Geo.sol(civil.ms,sitio);dirSol.copy(SolCampus.vector(posSol));solar.poner(dirSol);astro.poner(civil.ms,sitio);if(!diaSol||civil.ms<diaSol.inicio||civil.ms>=diaSol.inicio+864e5)nuevoDia()}
  function nuevoDia(){
    diaSol=Geo.dia(civil.ms,sitio);solar.trazar(diaSol.inicio,sitio);let E=0;for(let m=5;m<1440;m+=10)E+=SolCampus.campo(Geo.sol(diaSol.inicio+m*60000,sitio)).potencia/6
    const l=fechaLocal(civil.ms);$('fecha').value=l.getUTCFullYear()+'-'+dos(l.getUTCMonth()+1)+'-'+dos(l.getUTCDate())
    poner('resumenDia',diaTexto(l)+'. '+(diaSol.tipo==='normal'&&diaSol.orto&&diaSol.ocaso?'El Sol sale a las '+hora(fechaLocal(diaSol.orto))+' y se pone a las '+hora(fechaLocal(diaSol.ocaso))+', hora solar local. '+num(diaSol.luz_h,1)+' horas de luz.':diaSol.tipo==='normal'?num(diaSol.luz_h,1)+' horas de luz.':diaSol.tipo==='noche polar'?'Noche polar, el Sol no sale.':'Sol de medianoche, no se pone.')+' Altura máxima '+num(diaSol.maxima,1)+'°.')
    poner('energiaDia','Campo solar del campus: '+num(SolCampus.AREA)+' m², inclinado '+num(SolCampus.INCLINACION)+'° al sur, rendimiento supuesto del 20 %. Energía estimada del día sin nubes: '+num(E/1e6,1)+' MWh.')
  }
  function textoSalida(){const d=new Date(civil.ms);poner('salida','Despegue el '+diaTexto(d)+' a las '+hora(d)+' UTC, '+(posSol.altura>-.833?'con el Sol a '+num(posSol.altura)+'° de altura':'de noche')+'. Se cambia en Campus. La Tierra del modelo no gira, así que el Sol queda fijo durante el vuelo.')}
  function panelSol(){const l=astro.luna();poner('lunaAhora',l?'Luna: '+l.nombre.toLowerCase()+', iluminada al '+num(l.iluminada*100)+' %, '+(l.altura>0?'a '+num(l.altura)+'° de altura y '+num(l.azimut)+'° de azimut.':'bajo el horizonte.')+' Estrellas reales de Hipparcos, giradas según la hora y el lugar.':'La Luna solo se calcula de 2025 a 2028.');poner('cHora',hora(fechaLocal(civil.ms)));poner('cUtc',hora(new Date(civil.ms)));poner('cAltura',num(posSol.altura,1)+'°');poner('cAzimut',num(posSol.azimut)+'°');poner('cPotencia',num(SolCampus.campo(posSol).potencia/1000)+' kW');if(!ens)$('linea').value=Math.round((civil.ms-diaSol.inicio)/8640)}
  function mover(lat,lon){const l=(civil.ms-diaSol.inicio)/864e5,f=fechaLocal(civil.ms);sitio=Geo.sitio(lat,lon);civil.poner(Date.UTC(f.getUTCFullYear(),f.getUTCMonth(),f.getUTCDate())-lon*240000+l*864e5);diaSol=null;fondo.sitio(sitio);fondo.trazar(reg.serie,reg.estado);situarSol();luces()}
  lugares.forEach(([t],i)=>{const o=nodo('option',t);o.value=i;$('lugar').append(o)});{const o=nodo('option','Otras coordenadas');o.value='propio';$('lugar').append(o)}
  $('lugar').onchange=e=>{const p=lugares[e.target.value];$('propio').hidden=!!p;if(p)mover(p[1],p[2]);else{$('lat').value=sitio.lat;$('lon').value=sitio.lon}}
  for(const id of ['lat','lon'])$(id).onchange=()=>{const a=$('lat'),b=$('lon');if(a.value!==''&&b.value!==''&&a.checkValidity()&&b.checkValidity())mover(+a.value,+b.value);else(a.checkValidity()?b:a).reportValidity()}
  $('fecha').onchange=e=>{if(!e.target.value||!e.target.checkValidity())return;const d=Date.parse(e.target.value+'T00:00:00Z');civil.poner(d-sitio.lon*240000+(civil.ms-diaSol.inicio));diaSol=null;situarSol();luces()}
  $('ahora').onclick=()=>{civil.poner(Date.now());diaSol=null;situarSol();luces()}
  $('verArco').onchange=()=>luces()
  function ambiente(d,h=0,ver=1){ // Luz exterior para una dirección solar y una altitud.
    const l=SolCampus.luz(d.y,h),aire=Math.exp(-h/15000);sol.color.copy(l.color);sol.intensity=2.7*l.directa;cielo.color.copy(l.cielo);cielo.intensity=(.09+.61*l.dia)*(.35+.65*aire);escena.environmentIntensity=.04+.3*l.dia
    escena.fog.color.copy(l.niebla);render.toneMappingExposure=.96+.45*(1-l.dia);recinto.noche((1-Nucleo.suave(.02,.2,d.y))*ver);fondo.alumbrar(d)
  }
  function luces(){
    if(vista==='taller'){sol.color.set('#fff0d8');cielo.color.set('#cfe6f5');escena.environmentIntensity=.34;render.toneMappingExposure=.96;recinto.noche(0);fondo.alumbrar(dirSol)}else ambiente(dirSol)
    const aqui=pie||vista==='campus'&&ens?.en||null,sala=aqui&&Paseo.dentro(aqui.x,aqui.z),den=sala?sala.f:0;if(den>0){const dia=SolCampus.luz(dirSol.y).dia;recinto.noche(1-Nucleo.suave(.02,.2,dirSol.y),den,Paseo.interiores[sala.i]);cielo.intensity+=den*.28*(1-dia);escena.environmentIntensity+=den*(.3-.26*dia);render.toneMappingExposure+=den*(1-render.toneMappingExposure)}
    const d=vista==='taller'?new T.Vector3(.34,.86,.62).normalize():dirSol,c=aqui?[Math.round(aqui.x/4)*4,0,Math.round(aqui.z/4)*4]:vista==='taller'?[-10,8,0]:vista==='vuelo'?recinto.PAD:vista==='traslado'?(v=>[Math.round(v[0]/4)*4,0,Math.round(v[2]/4)*4])(porteAhora().vehiculo):[40,0,20],L=aqui||vista==='traslado'?46:vista==='taller'?34:vista==='vuelo'?62:180
    sol.target.position.set(...c);sol.position.set(c[0]+d.x*220,c[1]+d.y*220,c[2]+d.z*220);const s=sol.shadow.camera;s.left=-L;s.right=L;s.top=L;s.bottom=-L;s.near=20;s.far=460;s.updateProjectionMatrix()
    if(vista==='taller'){sol.intensity=1.9;cielo.intensity=.62}solar.grupo.visible=vista==='campus'&&!aqui&&$('verArco').checked;taller.casco.visible=vista!=='taller';recinto.sombras(vista!=='taller')
  }
  const enCivil=()=>vista==='campus'||vista==='espacio'
  function play(){if(ens&&Experimentos.estado.paso!=='resultado'||propio()){const e=Experimentos.estado;poner('play',e.paso==='corre'?e.pausa?'Seguir':'Pausar':e.paso==='resultado'?'Repetir':'Empezar');return}const c=enCivil()?correS:vista==='traslado'?correT:vista==='vuelo'?correV:correM,fin=enCivil()?false:vista==='traslado'?tT>=tras.duracion:vista==='vuelo'?tV>=reg.t:tM>=plan.duracion;poner('play',fin?'Repetir':c?'Pausar':'Reproducir')}
  $('play').onclick=()=>{if(propio()||ens&&Experimentos.estado.paso!=='resultado'){Experimentos.alternar();play();return}if(enCivil())correS=!correS;else if(vista==='traslado'){if(tT>=tras.duracion){tT=0;correT=true}else correT=!correT}else if(vista==='vuelo'){if(tV>=reg.t){tV=0;correV=true;cambiarModo('seguir')}else correV=!correV}else{if(tM>=plan.duracion){tM=0;taller.reiniciar();correM=true}else correM=!correM}play()}
  $('linea').oninput=e=>{const f=e.target.value/10000;if(propio()){Experimentos.ir(f);return}if(vista==='espacio'){const y=new Date(civil.ms).getUTCFullYear(),a=Date.UTC(y,0,1);civil.poner(a+Math.min(f,.9999)*(Date.UTC(y+1,0,1)-a));dentroDeFechas()}else if(vista==='campus'){civil.poner(diaSol.inicio+Math.min(f,.99999)*864e5);situarSol();luces()}else if(vista==='traslado')tT=f*tras.duracion;else if(vista==='vuelo')tV=deLinea(f);else{tM=f*plan.duracion;taller.reiniciar()}play()}
  $('velocidad').onchange=e=>{const v=e.target.value==='auto'?'auto':+e.target.value;if(vista==='espacio')civil.ritmo(ritmoE=v);else if(vista==='campus')civil.ritmo(ritmoS=v);else if(vista==='traslado')ritmoT=v;else if(vista==='vuelo')ritmoV=v;else ritmoM=v}
  document.querySelectorAll('[data-lugar]').forEach(b=>b.onclick=()=>andar(b.dataset.lugar));document.querySelectorAll('[data-abrir]').forEach(b=>b.onclick=()=>abrirSala(b.dataset.abrir))
  document.querySelectorAll('[data-ir]').forEach(b=>b.onclick=()=>ir(b.dataset.ir))
  // La línea de tiempo del vuelo dedica tres cuartos de su longitud al tramo con motor.
  const tCorte=()=>{const e=reg.eventos.find(e=>e.tipo==='seco');return e?Math.min(reg.t,e.t+30):reg.t}
  const deLinea=f=>{const c=tCorte();return c>=reg.t?f*reg.t:f<.75?f/.75*c:c+(f-.75)/.25*(reg.t-c)}
  const aLinea=t=>{const c=tCorte();return c>=reg.t?t/reg.t:t<c?t/c*.75:.75+(t-c)/(reg.t-c)*.25}
  // Montaje.
  const filas=M.piezas.map(p=>{const li=nodo('li');li.append(nodo('b',p.nombre),nodo('span','En espera'),nodo('i'));$('piezas').append(li);return li})
  let itemsM=[]
  function registroM(){itemsM=plan.eventos;claveM='';$('oSemilla').textContent=semilla;$('semilla').value=semilla}
  let claveM=''
  function panelTaller(e){
    poner('mPiezas',e.piezas.filter(q=>q.inspeccion==='aprobada').length+' de '+M.piezas.length);{const i=e.piezas.findIndex(q=>q.inspeccion==='rechazada');Interfaz.alerta(i<0?'':'Inspección rechazada. Se corrige: '+M.piezas[i].nombre.toLowerCase()+'.')}poner('relojM',hm(tM));const k=e.activas.find(k=>['izado','union','correccion','inspeccion','final'].includes(k.tipo))||e.activas.at(-1)
    poner('piezaAhora',k?(k.pieza===null?'Vehículo completo':M.piezas[k.pieza].nombre):'Estado');poner('tareaAhora',k?k.nombre:e.terminado?'Montaje terminado':'Preparando')
    $('linea').value=Math.round(tM/plan.duracion*10000)
    const clave=[e.hechas,e.activas.map(k=>k.id).join(),Math.floor(tM/90)].join();if(clave===claveM)return;claveM=clave
    M.piezas.forEach((p,i)=>{const q=e.piezas[i],ok=q.inspeccion==='aprobada',mal=q.inspeccion==='rechazada',f=q.previo*.25+(q.modo==='colocado'?.35:q.modo==='gancho'?.22:q.modo==='transporte'?.1:0)+q.union*.25+(ok?.15:0)
      const [,s,b]=filas[i].children;s.textContent=mal?'Rechazada, en corrección':ok?'Aprobada':q.union>0?'Apretando uniones':q.modo==='colocado'?'Posicionada':q.modo==='gancho'?'En la grúa':q.modo==='transporte'?'En el carro':q.previo>=1?'Lista en almacén':q.previo>0?'En preparación':'En espera';s.className=ok?'ok':mal?'no':'';b.style.setProperty('--f',Math.round(f*100)+'%');filas[i].className=ok?'hecha':''})
    $('registroM').replaceChildren(...itemsM.filter(x=>x.t<=tM+1e-6).slice(-7).reverse().map(x=>{const li=nodo('li','',x.rechazo?'no':'');const t=nodo('time',hm(x.t).replace(' min',''));li.append(t,nodo('span',x.texto));return li}))
    const fin=e.terminado,r=plan.tareas.at(-1).resultado,box=$('revision');box.hidden=$('alVuelo').hidden=!fin
    if(fin){box.className='aviso '+(r.empujePeso>1?'bien':'mal');box.replaceChildren(nodo('b',r.empujePeso>1?'Revisión superada':'Empuje insuficiente'),nodo('span','Masa al despegue '+num(r.masaDespegue_kg/1000,1)+' t. Centro de gravedad en seco a '+num(r.centroGravedad_m,1)+' m de la base. Relación empuje-peso '+num(r.empujePeso,2)+'. Incremento de velocidad ideal '+num(r.deltaV_ms/1000,2)+' km/s. El vuelo se calcula aparte.'))}
  }
  $('semilla').oninput=e=>{semilla=+e.target.value;planificar()}
  $('reiniciarM').onclick=()=>{tM=0;correM=true;taller.reiniciar();play()}
  $('alVuelo').onclick=()=>{tT=0;ir('traslado')}
  // Traslado. El viento solo decide si se puede salir o seguir; no mueve al vehículo.
  const MARGEN=Traslado.SUPUESTOS.margen,kmh=v=>num(v*3.6)+' km/h'
  const expuesto=q=>({suelo:q.fuera?q.suelo:0,rel:q.fuera?q.rel:Traslado.ALTA}),etapasT=tras.etapas.map(e=>{const li=nodo('li'),b=nodo('button');b.append(nodo('time',num(e.inicio/60)+' min'),nodo('span',e.nombre));b.onclick=()=>{tT=e.inicio+.01;play()};li.append(b);$('tEtapas').append(li);return li})
  const frena=q=>q.cargado&&(q.fuera||q.etapa==='salir'&&q.z>10.5)&&Traslado.margen({...expuesto(q),brazos:cierres},racha/3.6)<MARGEN
  function panelTraslado(q){
    const e=expuesto(q),m=Traslado.margen({...e,brazos:cierres},racha/3.6),bien=m>=MARGEN,c=$('tEstado'),peor={suelo:Traslado.MONTICULO,rel:Traslado.ALTA}
    poner('relojT',num(tT/60)+' min');poner('tAhora',parado?'Parado por el viento':q.nombre);$('tAhora').className=$('tViento').className=parado?'mal':'';poner('tViento',racha+' km/h');Interfaz.alerta(parado?'Parado. El viento podría volcar el cohete.':'');poner('tVel',num(parado?0:q.v*3.6,1)+' km/h');const a=tras.etapas.find(k=>k.id==='elevar').camino;poner('tCamino',num(limitar(q.camino-a,0,tras.viaje))+' m')
    poner('oRacha',racha+' km/h');poner('tCon',kmh(Traslado.limite({...peor,brazos:true})));poner('tSin',kmh(Traslado.limite({...peor,brazos:false})));poner('tFuerza',cierres?num(Traslado.cierres(e,racha/3.6)/1000)+' kN·m':'Nada');if(!ens)$('linea').value=Math.round(tT/tras.duracion*10000)
    const clave=[q.terminado,bien,num(m,1),parado,q.cargado].join();if(c.dataset.clave!==clave){c.dataset.clave=clave;const ya=tT>=tras.cargado[1];c.className='aviso '+(ya||bien?'bien':'mal');c.replaceChildren(nodo('b',ya?'Vehículo en la plataforma':bien?'Puede viajar':parado?'Parado por el viento':'No debe salir'),nodo('span',ya?'Ya descansa en la mesa. El transportador '+(q.terminado?'está fuera del recinto.':'se retira.'):'Lo que sujeta es '+num(m,1)+' veces lo que vuelca. Hace falta 1,5.'+(bien?'':cierres?' Hay que esperar a que amaine.':' Con los cierres puestos '+(Traslado.margen(e,racha/3.6)>=MARGEN?'sí podría.':'tampoco podría.'))))}
    $('tLanzar').hidden=!q.terminado;etapasT.forEach((li,i)=>li.className=tras.etapas[i].inicio<=tT?'ya':'')
  }
  $('racha').oninput=e=>{racha=+e.target.value;panelTraslado(porteAhora())};$('tCierres').onchange=e=>{cierres=e.target.checked;panelTraslado(porteAhora())}
  $('tReiniciar').onclick=()=>{tT=0;correT=true;play()};$('tLanzar').onclick=()=>{simular(caso);ir('vuelo');lanzar()}
  const bajar=(nombre,o)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}));a.download=nombre;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
  $('exportarM').onclick=()=>bajar('genesis-08-montaje.json',{contrato:'genesis.montaje/v1',unidades:{t:'s'},procedencia:'Simulación por reglas con duraciones supuestas',piezas:M.piezas,equipo:M.equipo,...plan})
  // Vuelo.
  const casos={nominal:['Nominal, 400 kg',{}],exceso:['Carga excesiva, 2.000 kg',{carga:2000}],fallo:['Fallo de la segunda etapa',{fallo:120}],flojo:['Empuje al 70 %',{empuje:.7}],ref0:['Cohete de referencia 06, 12 kg',0],ref2:['Referencia 06, empuje bajo',2]}
  for(const k in casos){const b=nodo('button',casos[k][0]);b.dataset.caso=k;b.onclick=()=>{simular(k);cambiarModo('seguir');lanzar()};$('casos').append(b)}
  function simular(k){
    caso=k;const c=casos[k]
    if(typeof c?.[1]==='number')reg=A.referencia(c[1],{estudio})
    else{if(c)Object.assign(mision,A.nominal,c[1]);reg=A.volar(mision);planificar()}
    vuelo.cargar(reg);fondo.trazar(reg.serie,reg.estado);tV=0;peor=0
    document.querySelectorAll('[data-caso]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.caso===k))
    const ref=reg.modelo==='vertical';$('ajustes').hidden=document.querySelector('.depositos').hidden=ref
    for(const [id,v] of [['carga',mision.carga],['empuje',mision.empuje*100],['alturaObj',mision.altura/1000],['fallo',mision.fallo]])$(id).value=v
    etiquetas();$('sucesos').replaceChildren(...reg.eventos.map(e=>{const li=nodo('li'),b=nodo('button');li.dataset.t=e.t;b.append(nodo('time',reloj(e.t)),nodo('span',e.texto));b.onclick=()=>{tV=e.t;play()};li.append(b);return li}))
    $('limitesV').textContent=ref?'Modelo vertical de motor.js, el mismo de las versiones anteriores. Termina en el punto más alto y no calcula la caída. Dibujo a tamaño ilustrativo.':
      'Modelo plano de masa puntual con parámetros ilustrativos, atmósfera estándar de 1976 y Tierra esférica sin rotación. No incluye viento, calor de reentrada ni límites estructurales. Sin validación con un vuelo real.'
    graficas();veredicto()
  }
  function etiquetas(){poner('oCarga',num(mision.carga)+' kg');poner('oEmpuje',num(mision.empuje*100)+' %');poner('oAltura',num(mision.altura/1000)+' km');poner('oFallo',mision.fallo?'a los '+mision.fallo+' s':'sin fallo')}
  function lanzar(){tV=0;correV=true;play()}
  let espera;for(const [id,k,f] of [['carga','carga',1],['empuje','empuje',.01],['alturaObj','altura',1000],['fallo','fallo',1]])$(id).oninput=e=>{mision[k]=+(e.target.value*f).toFixed(4);etiquetas();clearTimeout(espera);espera=setTimeout(()=>{simular('propio');correV=true;if(modo!=='global')cambiarModo('seguir');play()},250)}
  $('buscar').onclick=()=>{ // Bisección: cada prueba es un vuelo completo.
    let a=50,b=4000,n=0;const ok=c=>{n++;return A.volar({...mision,carga:c,fallo:0}).estado==='Órbita'}
    if(!ok(a)){poner('busqueda','Ni siquiera 50 kg llegan a esa órbita con este empuje.');return}
    while(b-a>10){const c=Math.round((a+b)/2);if(ok(c))a=c;else b=c}
    poner('busqueda','Carga máxima calculada: '+num(a)+' kg llegan y '+num(b)+' kg no, tras '+n+' vuelos simulados, sin fallo impuesto.')}
  $('exportarV').onclick=()=>bajar('genesis-08-telemetria.json',{...A.exportar(reg),escena:{emplazamiento:sitio,elipsoide:'WGS84',despegue_utc:new Date(civil.ms).toISOString(),nota:'Solo ilumina la escena. El vuelo no depende de la fecha ni del lugar.'}})
  function veredicto(){
    const fin=tV>=reg.t-1e-6||(reg.estado==='Órbita'&&reg.eventos.some(e=>e.tipo==='carga'&&tV>=e.t))||(reg.estado==='Sin despegue'&&tV>=(reg.eventos.find(e=>e.tipo==='aborto')?.t??0))
    const bien=reg.estado==='Órbita'||reg.estado==='Apogeo',box=$('resultado'),clave=fin+reg.estado+reg.motivo;if(box.dataset.clave===clave)return;box.dataset.clave=clave
    const titulo={Órbita:'Órbita alcanzada',Suborbital:'No alcanza la órbita','Sin despegue':'Sin despegue',Apogeo:'Apogeo alcanzado'}[reg.estado]
    box.className='aviso '+(fin?bien?'bien':'mal':'');if(vista==='vuelo')Interfaz.alerta(fin?titulo+'. '+reg.motivo+'.':'',bien)
    box.replaceChildren(nodo('b',fin?titulo:'Vuelo en curso'),nodo('span',fin?reg.motivo+(reg.orbita&&reg.estado==='Órbita'?'. Apogeo '+num(reg.orbita.apogeo/1000,1)+' km. Periodo '+num(reg.orbita.periodo/60,1)+' min.':'.'):'El resultado aparece cuando la reproducción llega a él.'))
  }
  let peor=0
  function panelVuelo(q){
    poner('relojV',reloj(tV));poner('vAltura',metros(q.h));poner('vVel',q.v<3000?num(q.v)+' m/s':num(q.v/1000,2)+' km/s');poner('vAcel',num(q.a/A.G0,2)+' g');poner('vDist',num(q.s/1000,q.s<1e5?1:0)+' km')
    const f=$('fase'),fin=tV>=reg.t-1e-6,mal=['Abortado'].includes(q.fase)||(fin&&reg.estado!=='Órbita'&&reg.estado!=='Apogeo'),bien=reg.estado==='Órbita'&&q.fase==='Vuelo libre'
    poner('fase',bien?'En órbita':fin&&reg.estado==='Suborbital'?'Caída al mar':q.fase);f.className=mal?'mal':bien?'bien':''
    $('linea').value=Math.round(aLinea(tV)*10000)
    if(reg.modelo==='orbital'){const a=q.p1/A.vehiculo.e1.propelente,b=q.p2/A.vehiculo.e2.propelente;$('m1').value=a;$('m2').value=b;poner('o1',num(a*100)+' %');poner('o2',num(b*100)+' %')}
    document.querySelectorAll('#sucesos li').forEach(li=>li.className=+li.dataset.t<=tV+1e-6?'ya':'');veredicto();dibujarGraficas(q)
  }
  // --- Gráficas: una magnitud por lienzo, con cursor en el instante reproducido.
  const g2=[['grafH','h','lecturaH',v=>v/1000,'km'],['grafV','v','lecturaVg',v=>v/1000,'km/s']];let puntero=null
  function graficas(){g2.forEach(g=>{const c=$(g[0]);c.onpointermove=e=>{const r=c.getBoundingClientRect();puntero=limitar((e.clientX-r.left-34)/(r.width-40),0,1)};c.onpointerleave=()=>puntero=null;c.onclick=()=>{if(puntero!==null){tV=puntero*alcance();play()}}})}
  const alcance=()=>{const c=tCorte();return tV>c?reg.t:c}
  function dibujarGraficas(q){
    const fin=alcance(),metro=reg.modelo==='vertical'
    for(const [id,k,l,f0,u0] of g2){
      const f=metro?v=>v:f0,u=metro?(k==='h'?'m':'m/s'):u0,c=$(id),w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio||1);if(!w)continue
      if(c.width!==Math.round(w*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
      const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);const x0=34,x1=w-6,y0=h-18,y1=8
      let max=0;for(const s of reg.serie){if(s.t>fin)break;max=Math.max(max,f(s[k]))}
      const e=10**Math.floor(Math.log10(max||1)),paso=[.2,.5,1,2,5].map(a=>a*e).find(a=>max/a<=3.5)||e*5,tope=Math.max(paso,Math.ceil(max/paso-1e-9)*paso),X=t=>x0+(x1-x0)*t/fin,Y=v=>y0-(y0-y1)*v/tope
      g.font='11.5px system-ui';g.fillStyle='#a5bfc7';g.strokeStyle='#24434f';g.lineWidth=1;g.textAlign='right';g.textBaseline='middle'
      for(let v=0;v<=tope*1.001;v+=paso){g.beginPath();g.moveTo(x0,Y(v));g.lineTo(x1,Y(v));g.stroke();g.fillText(num(v,paso<1?1:0),x0-5,Y(v))}
      g.textBaseline='alphabetic';g.textAlign='left';g.fillText('0',x0,h-4);g.textAlign='right';g.fillText(fin>600?num(fin/60)+' min':num(fin)+' s',x1,h-4)
      g.strokeStyle='#4a90a4';g.beginPath();for(const a of reg.eventos)if(a.t<=fin){g.moveTo(X(a.t),y0);g.lineTo(X(a.t),y0+4)}g.stroke()
      const linea=(a,b,color)=>{g.strokeStyle=color;g.lineWidth=2;g.lineJoin='round';g.beginPath();let n=0;for(const s of reg.serie){if(s.t<a)continue;if(s.t>b)break;n++?g.lineTo(X(s.t),Y(f(s[k]))):g.moveTo(X(s.t),Y(f(s[k])))}if(b<fin)g.lineTo(X(q.t),Y(f(q[k])));g.stroke()}
      linea(0,fin,'#35606d');linea(0,Math.min(tV,fin),'#ffb454')
      const z=puntero===null?q:A.en(reg.serie,puntero*fin);g.strokeStyle='#e9f2f4';g.lineWidth=1;g.beginPath();g.moveTo(X(z.t),y1);g.lineTo(X(z.t),y0);g.stroke();g.fillStyle='#ffb454';g.beginPath();g.arc(X(z.t),Y(f(z[k])),4,0,7);g.fill()
      poner(l,(puntero===null?'':reloj(z.t)+' · ')+num(f(z[k]),metro?1:2)+' '+u)
    }
  }
  // --- Campus.
  for(const k in Paseo.entradas){const b=nodo('button',k);b.onclick=()=>andar(k);$('sitios').append(b)}
  // --- Calidad: cambia resolución y sombras, nunca el cálculo.
  // La elección se recuerda. En automática, el escalón sube o baja según lo que tarda cada imagen en este aparato.
  const E=Detalle.ESCALONES,FIJOS={ligera:0,media:2,alta:4},pedida=params.get('calidad');let nivel,eleccion=pedida in FIJOS||pedida==='auto'?pedida:Interfaz.prefs.calidad,auto=null,escalon=0,turno=0
  function calidad(i){escalon=i;const {nombre,densidad:d,sombra:s}=E[i];nivel=nombre;Detalle.riqueza(i>0);render.setPixelRatio(Math.min(d,Math.max(1,devicePixelRatio||1)*(i?1:.8)));sol.castShadow=s>0;if(s&&sol.shadow.mapSize.x!==s||!s){sol.shadow.mapSize.set(s||1,s||1);sol.shadow.map?.dispose();sol.shadow.map=null}render.shadowMap.needsUpdate=true;tamano(true)}
  const elegir=()=>{auto=eleccion==='auto'?Detalle.automatica(Math.min(screen.width,screen.height)<700?2:4):null;calidad(auto?auto.escalon:FIJOS[eleccion])}
  $('calidad').onchange=e=>{eleccion=Interfaz.prefs.calidad=e.target.value;Interfaz.guardar();elegir()}
  function tamano(f){const r=$('escena'),w=r.clientWidth,h=r.clientHeight;if(!w||!h)return;const c=render.domElement,d=render.getPixelRatio();if(!f&&c.width===Math.floor(w*d)&&c.height===Math.floor(h*d))return
    const antesA=camara.aspect;render.setSize(w,h,false);camara.aspect=w/h;camara.updateProjectionMatrix()
    // Al girar el teléfono o abrir el cajón se conserva el encuadre: solo cambia la distancia.
    if(!pie&&listo&&['taller','traslado','campus','vuelo'].includes(vista)&&modo!=='plataforma'){const f=a=>limitar(1.2/a,1,1.75);camara.position.sub(mandos.target).multiplyScalar(f(camara.aspect)/f(antesA)).add(mandos.target)}
    const k=h*d/2;taller.tam(k);vuelo.tam(k)}
  // --- Medidas.
  const equipoTexto=()=>{const g=render.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'gráfica no identificada'}
  function comparar(){
    const f=[['Motor gráfico','CPU, caras planas','WebGL 2, luz y sombras'],['Tareas de montaje observables','0',String(plan.tareas.length)],['Etapas de vuelo registradas','0 en 3D',String(A.volar().eventos.length)+' sucesos'],['Trabajadores animados','0 (3 figuras fijas)',String(M.equipo.length)+' con tarea y 4 de ambiente'],
      ...(MEDICIONES.filas||[])]
    $('comparacion').replaceChildren(...f.map(r=>{const tr=nodo('tr');tr.append(nodo('th',r[0]),nodo('td',r[1]),nodo('td',r[2]));return tr}));poner('condiciones',MEDICIONES.condiciones||'')
    poner('equipo','Pantalla '+innerWidth+'×'+innerHeight+', densidad '+num(devicePixelRatio,2)+', calidad '+nivel+'. Gráfica: '+equipoTexto()+'. Esta página quedó lista en '+num(listo/1000,2)+' s'+(peor?'. Mayor diferencia entre altura dibujada y registro: '+num(peor,3)+' m':'')+'.')
  }
  const contar=(ms,w=window)=>new Promise(r=>{const d=[];let a=0,u=0;const k=t=>{if(!a)a=t;else d.push(t-u);u=t;if(t-a>=ms){d.sort((x,y)=>x-y);r({fps:d.length/((t-a)/1000),p95:d[Math.floor(d.length*.95)]})}else w.requestAnimationFrame(k)};w.requestAnimationFrame(k)})
  async function medir(){
    $('medir').disabled=true;poner('medicion','Midiendo la 08 en el taller…');midiendo=true;const antes=[vista,correM];ir('taller');correM=true
    const a=await contar(4000);ir('medidas');correM=antes[1];let t='08: '+num(a.fps)+' imágenes por segundo, 95 % por debajo de '+num(a.p95,1)+' ms.'
    if(location.protocol.startsWith('http')&&document.querySelector('a[data-v06]'))try{
      poner('medicion',t+' Midiendo la 06…');const f=document.createElement('iframe');f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:20';const t0=performance.now();f.src='genesis-06.html'
      await new Promise((r,x)=>{f.onload=r;f.onerror=x;document.body.append(f);setTimeout(x,15000)});const carga=performance.now()-t0,w=f.contentWindow,tecla=e=>{const o={code:'KeyW',key:'w',bubbles:true};(w.document.getElementById('vista')||w.document).dispatchEvent(new w.KeyboardEvent(e,o))}
      tecla('keydown');const b=await contar(4000,w);tecla('keyup');f.remove();t+=' 06: '+num(b.fps)+' imágenes por segundo, 95 % por debajo de '+num(b.p95,1)+' ms, carga en '+num(carga/1000,2)+' s.'
    }catch{document.querySelector('iframe')?.remove();t+=' No se pudo medir la 06 aquí.'}
    poner('medicion',t);midiendo=false;$('medir').disabled=false;return a
  }
  $('medir').onclick=medir
  // --- Bucle.
  let antes=0,listo=0,midiendo=false,tarda=.03,ultimoPanel=0,acum=0,recordado=0
  const objetivo=new T.Vector3(),vPos=new T.Vector3()
  function ritmoMontaje(e){if(ritmoM!=='auto')return ritmoM;return e.activas.some(k=>k.tipo==='izado')?100:e.activas.some(k=>k.tipo==='transporte')?170:e.activas.some(k=>k.tipo==='union')?260:520}
  const ritmoTraslado=q=>ritmoT!=='auto'?ritmoT:q.etapa==='carretera'?24:q.etapa==='retirar'?16:10
  function ritmoVuelo(q){
    if(ritmoV!=='auto')return ritmoV;if(reg.modelo==='vertical')return 1;if(q.fase==='Encendido'||q.fase==='Abortado'||tV<14)return 1
    if(reg.eventos.some(e=>['meco','separacion','ses','cofia','seco','carga'].includes(e.tipo)&&tV>e.t-3&&tV<e.t+5))return 1.5
    return q.fase==='Segunda etapa'?16:q.fase==='Vuelo libre'?(reg.estado==='Órbita'?150:q.h<130000?12:30):tV<40?2:5}
  function fotograma(ms){
    requestAnimationFrame(fotograma);tamano()
    if(Salas.abierta&&ms/1000-antes<.25)return // Con un panel abierto, el mundo sigue a ritmo bajo.
    const t=ms/1000,crudo=t-antes,dt=Math.min(.1,Math.max(0,crudo));antes=t
    if(!dt)return
    Experimentos.cuadro(dt)
    if(crudo<.5)tarda+=(crudo-tarda)*.05
    if(auto&&!Salas.abierta&&!midiendo&&listo&&!document.hidden){const i=auto.anota(crudo);if(i!==null)calidad(i)}
    if(vista==='espacio'){cuadroEspacio(dt,t);return}
    if(!montado())tT=0;recinto.animar(t,tT>0&&tT<tras.duracion||vista==='traslado');if(vista!=='vuelo'||Salas.abierta)sede.actualizar(t,Salas.campus,true);if(vista==='campus'||Salas.abierta){const c=Math.hypot(camara.position.x+109,camara.position.z-14)<(pie?40:120);energia.actualizar(t,c);reserva.actualizar(t,c);flexion.actualizar(t,Math.hypot(camara.position.x+25,camara.position.z-11)<(pie?40:90)||Salas.abierta==='estante');termo.actualizar(t,Math.hypot(camara.position.x-98,camara.position.z-56)<(pie?40:90)||Salas.abierta==='termo');observa.actualizar(t,civil.ms,sitio,Math.hypot(camara.position.x+96,camara.position.z-72)<(pie?60:150)||Salas.abierta==='observatorio')}if(vista==='campus'||Salas.abierta){const a=Math.hypot(camara.position.x-92,camara.position.z-56);lab.actualizar(t,a<(pie?45:160));instalacion.actualizar(t,a<(pie?30:60))}fondo.velo.rotation.y=t*.0008
    cuarto.actualizar(t);refugio.actualizar(t,vista==='campus');const panel=t-ultimoPanel>.1;if(panel){if(!$('calidadAhora').closest('[hidden]'))poner('calidadAhora','Ahora: calidad '+nivel+', '+(E[escalon].sombra?'con':'sin')+' sombras, '+num(1/tarda)+' imágenes por segundo.');Equipo.refrescar();ultimoPanel=t;if(Interfaz.estado==='datos')Interfaz.lecturas(vista)}
    if(vista!=='vuelo'){
      if(vista==='campus'&&correS){civil.avanzar(dt);situarSol();luces()}if(vista==='campus'&&panel)panelSol()
      let e=M.estado(plan,tM);const r=ritmoMontaje(e);if(correM&&tM<plan.duracion){tM=Math.min(plan.duracion,tM+dt*r);e=M.estado(plan,tM);if(tM>=plan.duracion)play()}
      if(vista==='traslado'){const q=Traslado.estado(tras,tT);parado=correT&&frena(q);if(correT&&!parado&&tT<tras.duracion){tT=Math.min(tras.duracion,tT+dt*ritmoTraslado(q));if(tT>=tras.duracion)play()}}
      const q=porteAhora(),fuera=montado()&&q.t>=tras.cargado[0];if(montado())e={...e,plataforma:{...e.plataforma,y:q.plat}}
      porte.actualizar(q,t,dt,cierres,vista==='traslado'||tT>0&&montado())
      if(vista==='taller'||vista==='traslado'||(pie&&Math.hypot(pie.x+10,pie.z)<120)||(acum+=dt)>.12){taller.actualizar(plan,e,t,vista==='taller'||pie?Math.max(dt,acum):acum);acum=0;taller.vaciar(fuera)}
      vuelo.nave.visible=vuelo.humo.visible=false;if(fuera||!montado()&&(vista==='campus'||vista==='medidas')){vuelo.nave.visible=fuera||reg.modelo==='orbital';vuelo.nave.position.copy(vuelo.origen);if(fuera)vuelo.nave.position.set(...q.vehiculo);vuelo.actualizar(A.en(reg.serie,0),0,t);vuelo.apagar();vuelo.nave.rotation.z=0}
      if(panel&&vista==='taller'){panelTaller(e);poner('ritmoM',correM&&!e.terminado?'×'+r:'Pausa')}
      if(vista==='traslado'){luces();if(panel){panelTraslado(q);poner('ritmoT',correT&&!parado&&!q.terminado?'×'+ritmoTraslado(q):'Pausa')}}
      if(sigue==='carro'){vPos.set(q.x,q.suelo+2.6,q.z+.6).sub(mandos.target);camara.position.add(vPos);mandos.target.add(vPos)}
      if(sigue==='porte'){const v=q.terminado||q.t>=tras.cargado[1]?q.vehiculo:q.t<tras.cargado[0]?[0,2,0]:q.vehiculo;vPos.set(v[0],v[1]+8,v[2]).sub(mandos.target);camara.position.add(vPos);mandos.target.add(vPos);if(!suelta){const o=distancia(q),f=Math.min(1,dt*1.1);objetivo.copy(camara.position).sub(mandos.target);const L=objetivo.length(),z=Math.hypot(...o);objetivo.lerp(vPos.set(...o),f).setLength(L+(z-L)*f);camara.position.copy(mandos.target).add(objetivo)}}
      if(sigue==='robot'){const d=taller.medir().robot-.2-mandos.target.x;if(Math.abs(d)<30&&!camara.userData.libre){camara.position.x+=d;mandos.target.x+=d}}
      if(sigue==='plataforma'){const y=taller.medir().plataforma+1;camara.position.y+=y-mandos.target.y;mandos.target.y=y}
      if(pie){pasear(dt,e);luces();if(panel){cercania(e);Interfaz.tablero(delante(e));if(!ens&&!pose&&t-recordado>2){recordado=t;Equipo.recordar(pie)}}}else{mandos.minDistance=vista==='taller'||vista==='traslado'?3:ens?1.2:12;mandos.maxDistance=vista==='taller'?85:520;mandos.maxPolarAngle=1.56;mandos.update()}
      vPos.copy(camara.position);recinto.opacidad(1);escena.fog.near=700;escena.fog.far=vista==='campus'&&dirSol.y<.1?9000:15000;fondo.situar(0,0);fondo.aire(0);fondo.traza.visible=fondo.marca.visible=false
      pintar(vPos);return
    }
    porte.actualizar(porteAhora(),t,dt,cierres,false)
    let q=A.en(reg.serie,tV);const r=ritmoVuelo(q)
    if(correV&&tV<reg.t){tV=Math.min(reg.t,tV+dt*r);q=A.en(reg.serie,tV);if(tV>=reg.t)play()}
    if(modo==='plataforma'&&(q.h>25000||q.s>40000)){cambiarModo('seguir')}
    {const a=q.s/A.R;dirV.set(dirSol.x*Math.cos(a)-dirSol.y*Math.sin(a),dirSol.x*Math.sin(a)+dirSol.y*Math.cos(a),dirSol.z);if(modo==='global')dirV.copy(dirSol);ambiente(dirV,modo==='global'?4e5:q.h)}
    vuelo.nave.visible=vuelo.humo.visible=modo!=='global';vuelo.actualizar(q,tV,t)
    const giro=vuelo.nave.rotation.z,c=vuelo.centro(tV);objetivo.set(-Math.sin(giro)*c,Math.cos(giro)*c,0)
    if(modo==='plataforma'){
      mundo.position.set(0,0,0);vuelo.nave.position.set(vuelo.origen.x+q.s,vuelo.origen.y+q.h,vuelo.origen.z);const chico=reg.modelo==='vertical'
      camara.position.set(vuelo.origen.x+(chico?-24:-95),chico?2.2:5,vuelo.origen.z+(chico?34:165));objetivo.add(vuelo.nave.position);if(!chico)objetivo.y-=9*suave(260,20,q.h);camara.lookAt(objetivo);camara.fov=limitar(2*Math.atan((chico?7:30)/camara.position.distanceTo(objetivo))*57.3,.6,42);camara.updateProjectionMatrix()
      vPos.copy(camara.position).sub(vuelo.nave.position)
    }else{
      if(camara.fov!==42){camara.fov=42;camara.updateProjectionMatrix()}
      vuelo.nave.position.set(0,0,0);mundo.position.set(-vuelo.origen.x-q.s,-vuelo.origen.y-q.h,-vuelo.origen.z)
      if(modo==='seguir'){vPos.copy(objetivo).sub(mandos.target);camara.position.add(vPos);mandos.target.copy(objetivo);mandos.minDistance=reg.modelo==='vertical'?1.6:12;mandos.maxDistance=reg.modelo==='vertical'?60:700;mandos.maxPolarAngle=3.05;mandos.update()
        camara.position.y=Math.max(camara.position.y,-vuelo.origen.y-q.h+1.4);vPos.copy(camara.position)}
      else{mandos.minDistance=fondo.R*1.15;mandos.maxDistance=fondo.R*9;mandos.maxPolarAngle=3.1;mandos.update()}
    }
    const dibujada=vuelo.nave.position.y-mundo.position.y-vuelo.origen.y;peor=Math.max(peor,Math.abs(dibujada-q.h))
    if(panel){panelVuelo(q);poner('ritmoV',correV&&tV<reg.t?'×'+num(r,r%1?1:0):'Pausa')}
    if(modo==='global'){
      fondo.globo.visible=fondo.halo.visible=true;fondo.situar(0,0);fondo.aire(4e5);fondo.traza.visible=fondo.marca.visible=true;fondo.marca.position.copy(fondo.punto(q.x,q.y));fondo.marca.scale.setScalar(camara.position.distanceTo(mandos.target)*.008)
      camara.near=50;camara.far=90000;camara.updateProjectionMatrix();fondo.domo.position.copy(camara.position);fondo.astros.position.copy(camara.position);astro.dibujar(camara.position,0,1);render.clear();render.render(fondo.escena,camara);camara.near=.3;camara.far=60000;camara.updateProjectionMatrix();return
    }
    fondo.aire(q.h);const ver=suave(16000,6500,q.h);recinto.opacidad(ver);porte.grupo.visible=recinto.grupo.visible=ver>.01;taller.grupo.visible=ver>.01
    escena.fog.near=700+q.h*2;escena.fog.far=15000+q.h*2.4;
    fondo.traza.visible=fondo.marca.visible=false;fondo.situar(q.s/A.R,q.h)
    // La luz sigue al vehículo para conservar sus sombras.
    const p=vuelo.nave.position;sol.target.position.copy(p);sol.position.set(p.x+dirV.x*220,p.y+dirV.y*220,p.z+dirV.z*220);pintar(vPos,q.h)
  }
  flexion.grupo.userData.sala=taller.interior.userData.sala
  const criba=Detalle.criba([taller.grupo,recinto.grupo,porte.grupo]);let ocultas=0
  function pintar(pos,altura=0){
    fondo.globo.visible=fondo.halo.visible=vista==='vuelo'&&reg.modelo==='orbital'&&altura>2500;recinto.grupo.visible=vista!=='vuelo'||recinto.grupo.visible;if(vista!=='vuelo')porte.grupo.visible=taller.grupo.visible=true
    const c=fondo.cam;c.quaternion.copy(camara.quaternion);c.fov=camara.fov;c.aspect=camara.aspect;c.near=.5;c.position.copy(pos).multiplyScalar(.001);c.updateProjectionMatrix()
    fondo.domo.position.copy(c.position);fondo.astros.position.copy(c.position);astro.dibujar(c.position,vista==='vuelo'?A.en(reg.serie,tV).s/A.R:0,1-.55*SolCampus.luz(dirSol.y).dia)
    ocultas=criba.pasar(camara,render.domElement.clientHeight,escalon<2?1.6:1.1);turno=(turno+1)%2;if(!turno||vista==='vuelo')render.shadowMap.needsUpdate=true
    render.clear();render.render(fondo.escena,c);render.clearDepth();render.render(escena,camara)
  }
  // --- Arranque.
  fondo.sitio(sitio);situarSol();simular('nominal');{const k=plan.tareas.find(k=>k.tipo==='izado'&&k.pieza===2);tM=k.inicio+380}
  $('calidad').value=eleccion;elegir()
  Experimentos.montar({preparar:prepararEnsayo,avanzar:avanzarEnsayo,acabar:()=>{if(ens?.e.lugar==='vuelo')correV=false;play()},pausar:b=>{const l=ens?.e.lugar;if(l==='taller')correM=!b;if(l==='vuelo')correV=!b;if(l==='traslado')correT=!b;play()},
    reloj:()=>ens?.e.lugar==='taller'?tM/plan.duracion:ens?.e.lugar==='vuelo'?Math.min(1,tV/ens.e.fin):null,tablero:d=>Interfaz.tablero(d,'hudEnsayo'),avisar:t=>{if(Interfaz.estado==='explorar')Interfaz.consejo(t,9000)},sala:k=>abrirSala(k),salir:(habia,seguir)=>dejarEnsayo(!seguir)})
  Equipo.montar({campus:()=>Salas.campus(),detalle:id=>{try{return Salas.ciencia?.detalle(id)||null}catch{return null}},tecnicos:()=>{const e=M.estado(plan,tM);return M.equipo.map((q,i)=>{const k=e.activas.find(k=>k.personal.includes(i));return {nombre:q.nombre,tarea:k?k.nombre+', '+(k.pieza===null?'vehículo completo':M.piezas[k.pieza].nombre.toLowerCase()):'Sin tarea ahora'}})},
    ordenar:o=>Salas.ciencia?Salas.ciencia.enviar(o):{ok:false,mensaje:'La memoria no está disponible.'},sala:k=>{Equipo.cerrar();abrirSala(k)},acercarse,vestir,posar,dejarPose:()=>previa=dejarPose(),volverPose})
  {const s=Equipo.ultimoSitio(),b=$('seguirAqui');b.hidden=!s;b.onclick=()=>{const p=Equipo.ultimoSitio();b.hidden=true;Interfaz.menu(false);andar();if(p)Object.assign(pie,p,{ojo:p.y,pitch:0});luces()}}
  // Un toque corto sobre alguien abre su ficha. Solo a pie, en la misma sala y de cerca.
  {let t0=null;const L=$('lienzo'),v=new T.Vector3(),en=(w,h,r)=>{v.set(w.x,w.y+h,w.z).project(camara);return [(v.x+1)/2*r.width,(1-v.y)/2*r.height,v.z]}
    L.addEventListener('pointerdown',e=>{t0={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()}});L.addEventListener('pointerup',e=>{
      if(!pie||pose||!t0||t0.id!==e.pointerId||performance.now()-t0.t>350||Math.hypot(e.clientX-t0.x,e.clientY-t0.y)>9)return;const r=L.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,mia=Paseo.dentro(pie.x,pie.z);let m=null
      for(const p of Identidades.LISTA){const w=personaDe(p.id),s=Paseo.dentro(w.x,w.z),d=Math.hypot(w.x-pie.x,w.z-pie.z);if(d>9||s.f>.5!==mia.f>.5||s.f>.5&&s.i!==mia.i)continue;const a=en(w,1.75,r),b=en(w,.2,r);if(a[2]>1||b[2]>1)continue;const alto=b[1]-a[1];if(alto>0&&y>a[1]-10&&y<b[1]+10&&Math.abs(x-a[0])<Math.max(22,alto*.17)&&(!m||d<m[0]))m=[d,p.id]}if(m)Equipo.ficha(m[1])})}
  document.querySelectorAll('#menu [data-ensayo]').forEach(b=>b.onclick=()=>Experimentos.abrir(b.dataset.ensayo));$('catalogo').onclick=()=>Experimentos.catalogo()
  Interfaz.modo('experimento');const pedido=location.hash.slice(1);ir(['taller','traslado','vuelo','campus','espacio','medidas'].includes(pedido)?pedido:'taller')
  if(pedido.startsWith('e='))try{Experimentos.abrir(pedido.slice(2))}catch{history.replaceState(null,'','#taller')}
  requestAnimationFrame(t=>{antes=t/1000-.016;fotograma(t);requestAnimationFrame(()=>{listo=performance.now();$('espera').hidden=true})})
  window.GENESIS={version:'08',cuarto:()=>cuarto.medir(),colector:()=>espacio.nave.medir(),estacion:()=>espacio.casa.medir(),refugio:()=>({...refugio.medir(),lectura:refugio.lectura}),equipo:()=>({hoja:Equipo.abierto,perfil:Equipo.perfil,partes:yo.partes(),visible:yo.grupo.visible,pose:!!pose,personas:Object.fromEntries(Identidades.LISTA.map(p=>{const q=personaDe(p.id);return [p.id,{x:q.x,y:q.y,z:q.z,giro:q.giro,accion:q.accion}]}))}),personaEn:id=>{const q=personaDe(id),v=new T.Vector3(q.x,q.y+1.2,q.z).project(camara),r=$('lienzo').getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},ensayo:()=>({...Experimentos.estado,lugar:ens?.e.lugar||null,racha,cierres,semilla,parado,ms:civil.ms,sitio}),espacio:()=>({...espacio.medidas(),luna2:(m=>m.luna.map((v,i)=>v-m.tierra[i]))(espacio.medidas()),ms:espacio.ms,viaje:!!viaje,camara:camara.position.toArray(),eclipses:espacio.eclipses,luna:astro.luna(),lunaCampus:astro.malla.position.clone().sub(fondo.cam.position).normalize().toArray()}),verEclipse:i=>verEclipse(espacio.eclipses[i]),apuntar,flexion:()=>({...flexion.medir().reduce((o,f,i)=>({...o,[i?'nueva':'medida']:f}),{}),carga:flexion.carga,datos:Flexion.datos,resultado:Flexion.resultado}),termo:()=>({...termo.lectura,colores:termo.colores()}),observatorio:k=>{if(k)Observatorio.elegir(k);return {objeto:Observatorio.objeto,ahora:observa.ahora,...observa.medir()}},proyectar:(a,b)=>espacio.proyectar(a,b,camara),instalacion:()=>({caso:Instalacion.caso,cambios:Instalacion.cambios,t:instalacion.t,lectura:instalacion.lectura,estado:instalacion.estado()}),cambiar:Instalacion.cambiar,reserva:c=>{if(c)Reserva.poner(c);return {datos:Reserva.datos,hora:reserva.hora,lectura:reserva.lectura}},elegir:Instalacion.elegir,energia:()=>({informe:Energia.informe,origen:Energia.origen,minuto:energia.minuto,lecturas:energia.lecturas(),titulos:energia.pareja().map(d=>d.titulo)}),siguienteEnergia:()=>energia.siguiente(),sede:()=>({campus:sede.dato,resumen:sede.resumen,libros:sede.libros(),acciones:sede.acciones()}),laboratorio:()=>({...lab.dato,t:lab.t,escala:lab.escala,medidas:lab.medidas()}),abrir:abrirSala,cerrar:Salas.cerrar,siguiente:()=>lab.siguiente(),camara:()=>camara.position.clone().sub(mandos.target).toArray(),ir,encuadre,cambiarModo,simular,medir,contar,
    traslado:t=>{if(t!==undefined){tT=limitar(t,0,tras.duracion);correT=false;play()}return {...porteAhora(),parado,duracion:tras.duracion,cargado_s:tras.cargado,dibujo:porte.medir(),motores:vuelo.nave.visible&&vuelo.encendido(),nave:vuelo.nave.visible?vuelo.nave.position.toArray():null}},
    montaje:t=>{tM=t;correM=false;taller.reiniciar()},vuelo:t=>{tV=t;correV=false},correr:()=>{correM=correV=true},
    dedos:()=>leerMandos.dedos(),persona:n=>{Interfaz.prefs.persona=n;if(pie)botones()},andar,pie:p=>{if(p)Object.assign(pie,p);return pie&&{...pie,camara:camara.position.toArray()}},estado:()=>M.estado(plan,tM),
    hora:(ms,lat,lon)=>{correS=false;play();if(lat!==undefined){sitio=Geo.sitio(lat,lon);fondo.sitio(sitio)}civil.poner(ms);diaSol=null;situarSol();luces();panelSol()},sol:()=>({ms:civil.ms,sitio,...posSol,luz:sol.position.clone().sub(sol.target.position).normalize().toArray(),vuelo:dirV.toArray()}),plan:()=>plan,registro:()=>reg,
    lectura:()=>({vista,tM,tV,modo,nivel,escalon,ocultas,listo,inicioCarga,peor,taller:taller.medir(),altura:vuelo.nave.position.y-mundo.position.y-vuelo.origen.y,dibujo:render.info.render.calls,triangulos:render.info.render.triangles})}
})()
