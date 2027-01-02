'use strict'
// El HTML publicado debe salir de las fuentes, ser autónomo y conservar la versión 06.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),construir=require('./compilar')
const raiz=path.join(__dirname,'../..'),leer=n=>fs.readFileSync(path.join(raiz,n),'utf8')
const a=construir(),b=construir({web:true})
assert.equal(leer('Genesis-08.html'),a,'Recompilar Genesis-08.html');assert.equal(leer('publico/index.html'),b,'Recompilar publico/index.html')
for(const m of construir.modulos)assert.equal(leer('publico/'+m.archivo),leer(m.origen),m.archivo+' distinto del original')
assert.equal(leer('publico/genesis-06.html'),leer('Genesis-06.html'))
for(const h of [a,b]){
  assert(!h.includes('@@'));assert(!/<(script|img|link|iframe)[^>]+(src|href)=/.test(h.replace(/<script>[\s\S]*?<\/script>/g,'')))
  for(const [,js] of h.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(js)
  const ids=[...h.replace(/<script>[\s\S]*?<\/script>/g,'').matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Identificador repetido')
  for(const [,id] of fs.readFileSync(path.join(__dirname,'centro.js'),'utf8').matchAll(/\$\('([^']+)'\)/g))assert(ids.includes(id),'Falta #'+id)
}
const propias=fs.readdirSync(__dirname).filter(f=>/\.(js|css|html)$/.test(f)&&!['navegador.js','sitio.js','test.js'].includes(f)).map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('')
assert(!/https?:\/\/|fetch\(|XMLHttpRequest|sendBeacon/.test(propias.replaceAll("'https://doi.org/'",'')),'El centro no debe usar red')
{const M=require('../../fisica/montaje'),n=+fs.readFileSync(path.join(__dirname,'centro.js'),'utf8').match(/semilla=(\d+)/)[1]
  assert.equal(M.planificar({semilla:n}).tareas.filter(t=>t.ok===false).length,2,'La semilla inicial debe mostrar dos rechazos')}
{ // Recorrido a pie: nadie atraviesa nada y los accesos están abiertos.
  const P=require('./paseo'),M=require('../../fisica/montaje');let s=7;const az=()=>(s=s*48271%2147483647)/2147483647
  const cruzar=(p,ruta)=>{for(const [x,z] of ruta){for(let i=0;i<900&&Math.hypot(p.x-x,p.z-z)>.15;i++){const d=Math.hypot(x-p.x,z-p.z),v=Math.min(.1,d);P.mover(p,(x-p.x)/d*v,(z-p.z)/d*v)}assert(Math.hypot(p.x-x,p.z-z)<.2,'Sin paso hacia '+x+','+z+' desde '+p.x.toFixed(1)+','+p.z.toFixed(1))}return p}
  for(const k in P.entradas){const [x,z]=P.entradas[k];assert(P.libre(x,z,0),k);const p={x,z,y:0};for(let i=0;i<20000;i++){const a=az()*6.283,v=az()*.6;P.mover(p,Math.cos(a)*v,Math.sin(a)*v);assert(P.libre(p.x,p.z,p.y),k+' atraviesa en '+p.x+','+p.z)}}
  cruzar({x:3,z:20,y:0},[[3,8],[-12,8],[-30,8],[-34.9,0],[-34.9,-8],[-20,-8.2],[-20,-11.5]])
  const alto=cruzar({x:326,z:-8,y:0},[[326,-30],[312,-50],[314,-70],[321.4,-70],[325.8,-70]]);assert(Math.abs(alto.y-2.1)<1e-9,'Escalera '+alto.y)
  cruzar({x:97,z:68,y:0},[[97,60],[95,56.5],[89.5,56.5],[95,56.5],[97.3,53.5]]);cruzar({x:97.3,z:53.5,y:0},[[97,57],[97,70]])
  cruzar({x:60,z:106,y:0},[[60,97],[69,96.8],[69,90]]);cruzar({x:60,z:97,y:0},[[74.2,97],[73.2,92]]);cruzar({x:60,z:97,y:0},[[48,97],[48,90]])
  cruzar({x:-109,z:36,y:0},[[-109,16],[-113.6,12],[-106.4,12],[-103.5,15]])
  cruzar({x:96.9,z:65,y:0},[[97,59],[92,58.5],[89.1,55.6],[88.6,59.8],[85.8,59.8],[90,58.8],[94,60.3]])
  const golpe={x:0,z:20,y:0};P.mover(golpe,-20,0);P.mover(golpe,0,-30);assert(golpe.z>13.5,'Atraviesa la fachada');assert.equal(P.dentro(0,0).f,1);assert.equal(P.dentro(0,40).f,0);assert.deepEqual(P.dentro(92,57),{f:1,i:1});assert.deepEqual(P.dentro(60,92),{f:1,i:2});assert.deepEqual(P.dentro(-109,14),{f:1,i:3})
  assert.equal(M.CARRIL_ROBOT,-9.4);M.piezas.forEach((p,i)=>assert(!P.libre(...p.ranura,0),'Pieza '+i+' sin colisión'))
}
{ // Andar: mismo recorrido a 20, 60 y 144 imágenes por segundo, palanca gradual y cámara que no cruza paredes.
  const P=require('./paseo'),ruta=f=>{let v=0,x=0;for(let i=0;i<f*2;i++){const r=P.impulso(v,i<f?2.4:0,1/f);v=r[0];x+=r[1]}return x};for(const f of [20,60,144])assert(Math.abs(ruta(f)-2.4)<1e-4,f+' fps: '+ruta(f))
  assert.equal(P.rapidez(0),0);assert.equal(P.rapidez(.1),0);let u=0;for(let m=.12;m<=1;m+=.01){const r=P.rapidez(m);assert(r>=u&&r-u<.2);u=r}assert(Math.abs(P.rapidez(1)-5)<1e-9)
  for(let i=0;i<4000;i++){const k=Object.values(P.entradas)[i%Object.keys(P.entradas).length],p={x:k[0],z:k[1],y:0},a=i*2.399,b=Math.sin(i)*.9,d=[Math.sin(a)*Math.cos(b),-Math.sin(b),Math.cos(a)*Math.cos(b)],L=P.alcance(p,P.OJOS,d,3);assert(L>=.25&&L<=3);if(L>.3&&P.OJOS+d[1]*L<1.9)assert(P.libre(p.x+d[0]*(L-.1),p.z+d[2]*(L-.1),Math.max(0,P.OJOS+d[1]*L-.9)),'Cámara dentro de un cuerpo')}
}
{ // Laboratorio: la sala dibuja lo mismo que calcula B, también con cuadernos ausentes, rotos o alterados.
  const Lab=require('./laboratorio'),M=require('../../termica/modelo'),C=require('../../termica/campana'),{validarTelemetria}=require('../../investigacion/contrato'),leer2=(x,q)=>Lab.interpretar(x,M,C,q)
  const v=leer2('');assert(v.ejemplo&&v.corridas&&v.registrado===null);assert(leer2('{roto').aviso);assert(leer2('[{"x":1}]').ejemplo)
  const c=C.nueva({pregunta:'p',base:{...M.BASE,potencia_W:90,disponible_W:40,corteInicio_s:7200,corteFin_s:10800},hipotesis:C.PLANTILLAS.aislamiento.crear(M.BASE)});for(let i=0;i<5;i++)C.avanzar(c)
  let l=leer2(JSON.stringify([C.ligera(c)]));assert.equal(l.h,1);assert.equal(l.estado,'activa');assert.equal(l.hechos,5);assert.equal(Lab.interpretar(JSON.stringify([C.ligera(c)]),M,C,undefined,Date.now()+60000).estado,'interrumpida','Una campaña muerta no puede figurar en marcha');assert.equal(l.coincide,true);while(c.estado==='activa')C.avanzar(c)
  const inf=C.exportar(c);for(let h=0;h<3;h++){l=leer2(JSON.stringify([C.ligera(c)]),h);assert.equal(l.coincide,true);assert.equal(l.veredicto,c.veredictos[h].estado)
    l.corridas.forEach((r,i)=>{const t=inf.telemetria[2*h+i];assert.deepEqual(r.serie,t.intervalos);assert(validarTelemetria(r.serie));let q=0;for(const s of r.serie){q+=s.losses_J;const a=Lab.instante(r,s.tStart_s+s.dt_s);assert(Math.abs(a.T_C+273.15-s.temperature_K)<1e-9);assert(Math.abs(a.perdida_J-q)<1e-6*Math.abs(q)+1e-6)}})}
  const malo=structuredClone(C.ligera(c));malo.ensayos.find(e=>e.tipo==='comparacion').valor+=1;assert.equal(leer2(JSON.stringify([malo]),0).coincide,false,'Una alteración debe verse')
}
{ // Centro de control: cada personaje, volumen y lista sale de una instantánea válida del contrato de B.
  const S=require('./sede'),Me=require('../../investigacion/memoria'),Co=require('../../investigacion/coordinador'),K=require('../../investigacion/contrato'),m=Me.vacia(),ap=b=>b.length&&Me.aplicar(m,Me.sellar(m,b),false)
  assert.equal(S.resumir(null).total,0);assert.deepEqual(Object.keys(S.PUESTOS).concat('Newton').sort(),Object.keys(K.ROLES).sort(),'Falta un científico del contrato')
  ap(Co.orden(m,{accion:'investigar',limite:8}));const vistos=new Set();for(let i=0;i<400&&m.estado==='investigando';i++){ap(Co.paso(m));const c=K.campus(m);K.validarCampus(c);const r=S.resumir(c),a=c.trabajadores.filter(w=>w.estado!=='espera')
    assert.equal(r.activo,a[0]||null);if(a[0])vistos.add(a[0].nombre);const fin=c.tareas.filter(t=>!['pendiente','activa'].includes(t.estado));assert.equal(r.total,fin.length);assert.deepEqual(r.volumenes.map(v=>v.id),fin.slice(-S.CABEN).map(t=>t.id))}
  assert(vistos.size>=4,'Solo actúan '+[...vistos]);assert(S.resumir(K.campus(m)).total>=8)
}
{ // Centro de energía: mismo motor y cuaderno que la 06. Lo ajeno o dañado se conserva.
  const E=require('./energia'),A=require('../apagon'),r=A.investigar(A.ejemplo),c=E.casos(r);assert.deepEqual(c.map(x=>x.caso),[r.plan,r.estres,r.margen]);assert.match(E.desenlace(r.control),/7 h 30/);assert.equal(E.casos(A.investigar({...A.ejemplo,bateria:5000})).length,1);assert(E.casos(A.investigar({...A.ejemplo,limite:5})).length>=1);assert.match(E.desenlace(A.investigar({...A.ejemplo,limite:5}).control),/superan/)
  let t='';for(let i=0;i<30;i++)t=E.anadir(t,A.investigar({...A.ejemplo,bateria:400+i})).texto;let l=E.leerCuaderno(t);assert.equal(l.lista.length,24);assert.equal(l.lista[0].informe.entrada.bateria,429);for(const d of JSON.parse(t))A.replicar(d.informe)
  const raro=JSON.stringify([{fecha:'2026-12-31T00:00:00Z',informe:{...r,plan:r.control}},{fecha:'2026-12-31T00:00:00Z',informe:r}]);l=E.leerCuaderno(raro);assert.equal(l.lista.length,1);assert.equal(JSON.parse(E.anadir(raro,r).texto).length,3);assert.equal(E.anadir('{roto',r).apartar,'{roto')
}
{ // Electricidad y agua: la serie es la de B y las frases del mundo se cumplen en ella.
  const I=require('./instalacion'),K=globalThis.CasosGenesis=require('../../investigacion/mundo/casos'),B=require('../../investigacion/acople'),G=globalThis.AcopleGenesis=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../../investigacion/mundo/electricidad-calor.js'),'utf8')+';AcopleGenesis',{console,TextEncoder}),igual=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b))
  const base=I.correr(),c=G.CASA,otra=B.simular({horas:Array.from({length:72},(_,i)=>{const s=base.serie[i*12];return [s.generacion_J*12/3.6e6,i%24>=8&&i%24<20?1.1:.65]}),bateria:c.bateria,deposito:c.deposito,calentador_W:c.calentador_W,guardar:true}).serie;assert.equal(otra.length,864);base.serie.forEach((x,i)=>{for(const k in x)assert(Math.abs(x[k]-otra[i][k])<=1e-9*3.6e6,k+' en '+i)})
  for(const t of [0,300,86400,200100]){const l=I.lectura(base,t),s=base.serie[t/300];assert(Math.abs(l.T_C+273.15-s.T0_K)<1e-9&&l.bateria_J===s.bateria0_J&&Math.abs(l.casa_W*300-s.casa_J)<1e-6)}assert.equal(I.lectura(base,259200).bateria_J,base.bateria_J)
  I.cambiar('horario');igual({...I.correr(),serie:0},{...base,serie:0});assert.match(I.avisos()[0],/no cambia nada/);I.cambiar('horario');I.cambiar('aislante');assert(I.avisos().some(x=>/no llega a encenderse/.test(x)));const r=I.correr(),vacia=r.serie.findIndex(x=>x.bateria_J<=1);assert(r.serie.slice(0,vacia).every(x=>x.pedida_J===0));I.cambiar('aislante');assert.throws(()=>I.cambiar('otro'))
  // Febrero y julio de B: las frases dicen lo que sale al quitar y poner el horario.
  I.elegir('febrero');I.cambiar('horario');assert.match(I.avisos()[0],/2,9 h menos .* 0,23 kWh más/);I.elegir('julio');assert.match(I.avisos()[0],/^No falta nada\. .* menos de sol/);assert.equal(I.correr().casaFalta_J,0);I.cambiar('horario');assert.match(I.avisos()[0],/^No falta nada/);I.elegir('enero');assert.throws(()=>I.elegir('enero-50'))
}
// Apagón con reserva: la casa enseña la serie de B y las frases salen de ella.
{const R=(globalThis.ApagonGenesis=new Function(fs.readFileSync(path.join(__dirname,'../../investigacion/mundo/apagon.js'),'utf8')+'\nreturn ApagonGenesis')(),require('./reserva')),b=R.correr(),a=R.correr({umbral:0});assert.deepEqual([a.primeraImprescindible,b.primeraImprescindible,R.primeraResto(a),R.primeraResto(b)],[42,64,41,27]);assert.match(R.aviso(),/22 h más a lo imprescindible.*14 h antes/)
  for(let h=0;h<72;h++){const l=R.lectura(b,h),s=b.serie[h];assert(l.bateria===s.bateria0_kWh&&Math.abs(l.resto-(1-s.faltaResto_kWh/s.resto_kWh))<1e-12&&l.recorta===s.recorta)}
  R.poner({caso:'julio'});assert.match(R.aviso(),/no falta nada/);R.poner({caso:'febrero',umbral:0});assert.match(R.aviso(),/^Sin reserva/);assert.throws(()=>R.poner({umbral:300}));assert.throws(()=>R.poner({caso:'x'}));assert.equal(R.datos.umbral,0);R.poner({umbral:50});assert.match(R.aviso(),/no falta en los tres días/);R.poner({umbral:30})}
// Termo real: la lectura es la serie de B, la predicción registrada es la juzgada y solo predice tras medir.
{globalThis.TermoGenesis=new Function(fs.readFileSync(path.join(__dirname,'../../investigacion/mundo/termo-medido.js'),'utf8')+';return TermoGenesis')();const R=require('./termoreal'),J=require('../../investigacion/termo-150/resumen.json');for(const x of TermoGenesis.serie){const l=R.lectura(x[0]);assert(Math.abs(l.media-x[1])<1e-9&&Math.abs(l.arriba-x[2])<1e-9&&Math.abs(l.abajo-x[3])<1e-9&&Math.abs(l.sala-x[4])<1e-9);assert.equal(l.modelo===null,x[0]<=l.horas)}const l=R.lectura(150);assert(l.registrada&&Math.abs(l.errorMaximo-Math.abs(J.W1.errorMaximo_K))<.0625);assert(Math.abs(Math.PI*R.D**2/4*R.LARGO-.15)<1e-12);delete globalThis.TermoGenesis}
// Observatorio: se entra por la puerta y el muro no se atraviesa.
{const Pa=require('./paseo'),O=require('./observatorio'),p=Pa.mover({x:O.CX,z:O.CZ-9,y:0},0,4);assert(p.z>O.CZ-5.2,'no se puede entrar');for(let k=1;k<8;k++){const a=.5+k*.75,q=Pa.mover({x:O.CX+Math.sin(a)*9,z:O.CZ-Math.cos(a)*9,y:0},-Math.sin(a)*6,Math.cos(a)*6);assert(Math.hypot(q.x-O.CX,q.z-O.CZ)>O.R,'se atraviesa el muro')}assert.equal(Pa.dentro(O.CX,O.CZ).i,4)}
// Traslado: holgura del transportador con todo lo fijo del campus, salvo el soporte y la mesa que abraza.
{const Tr=require('../../fisica/traslado'),P=Tr.planificar(),Pa=require('./paseo'),C=Tr.CARRO,cajas=Pa.cajas.filter(c=>c[4]>.5&&!(c[0]>=321&&c[1]<=339&&c[2]>=-79&&c[3]<=-35)),discos=Pa.discos.filter(d=>!(d[0]===330&&d[1]===-70));let peor=Infinity
  for(let t=0;t<=P.duracion;t+=2){const q=Tr.estado(P,t),x0=q.x-C.ancho,x1=q.x+C.ancho,z0=q.z-C.morro,z1=q.z+C.cola;for(const c of cajas){const a=Math.max(c[0]-x1,x0-c[1],0),b=Math.max(c[2]-z1,z0-c[3],0);peor=Math.min(peor,Math.hypot(a,b))}for(const d of discos)peor=Math.min(peor,Math.hypot(Math.max(d[0]-x1,x0-d[0],0),Math.max(d[1]-z1,z0-d[1],0))-d[2])}
  assert(peor>=.2,'holgura '+peor);globalThis.HOLGURA=peor}
// Identidades: nueve puestos, los siete del contrato de B y dos sin encargo. El estado sale siempre de la instantánea.
{const Id=require('./identidades'),K=require('../../investigacion/contrato'),Me=require('../../investigacion/memoria'),Co=require('../../investigacion/coordinador'),P=require('./paseo'),S=require('./sede'),m=Me.vacia(),ap=b=>b.length&&Me.aplicar(m,Me.sellar(m,b),false)
  assert.deepEqual(Id.LISTA.filter(p=>p.contrato).map(p=>p.id).sort(),Object.keys(K.ROLES).sort());for(const p of Id.LISTA.filter(p=>p.contrato))assert.equal(p.funcion,K.ROLES[p.id][0]);assert.deepEqual(Id.LISTA.filter(p=>!p.contrato).map(p=>p.id),['Kepler','Faraday'])
  const firmas=Id.LISTA.map(p=>[p.aspecto.pelo,p.aspecto.tinte,p.aspecto.prenda,p.aspecto.ropa].join());assert.equal(new Set(firmas).size,9,'Dos personas iguales');for(const p of Id.LISTA){const a=p.aspecto;assert(Id.PELO[a.pelo]&&Id.TINTE[a.tinte]&&Id.PRENDA[a.prenda]&&Id.ROPA[a.ropa]&&Id.PIEL[a.piel]&&a.alto>.9&&a.alto<1.1);if(p.puesto)assert(!P.libre(p.puesto[0],p.puesto[1],0),p.id+' se atraviesa')}
  assert.equal(Id.situacion('Atlas',null).estado,'Sin datos');assert.match(Id.situacion('Kepler',K.campus(m)).texto,/no investiga/);assert.match(Id.situacion('Atlas',K.campus(m)).texto,/Nadie investiga/);const det=id=>m.trabajos[id]||null,vio=new Set()
  ap(Co.orden(m,{accion:'investigar',limite:6}));for(let i=0;i<400&&m.estado==='investigando';i++){ap(Co.paso(m));const c=K.campus(m),s=Id.LISTA.map(p=>[p.id,Id.situacion(p.id,c,det)]),t=s.filter(x=>x[1].trabaja);assert(t.length<=1);const w=c.trabajadores.find(w=>w.estado!=='espera');assert.equal(t[0]?.[0],w?.nombre);if(w){vio.add(w.nombre);assert.equal(t[0][1].encargo.pregunta,c.tareas.find(t=>t.id===w.encargo).titulo)}}
  assert(vio.size>=3);const c=K.campus(m),so=Id.situacion('Sócrates',c,det),n=Id.LISTA.filter(p=>p.contrato).reduce((a,p)=>a+Id.situacion(p.id,c,det).cuenta.total,0);assert.equal(n,c.tareas.length);assert(so.ultima&&Object.values(m.trabajos).some(t=>t.campana?.decisiones.some(d=>d.rol==='Sócrates'&&d.texto===so.ultima.texto&&d.en===so.ultima.en)),'Decisión inventada')
  for(const x of [null,7,'x',{nombre:'   ',pelo:'__proto__',piel:99,ropa:'toString'}])assert.deepEqual(Id.perfil(x),{...Id.INICIAL});assert.equal(Id.perfil({nombre:'<i>Ana'+'x'.repeat(40)}).nombre.length,24);assert.equal(Id.INICIAL.nombre,'Daniel');assert.equal(Id.sitio({x:1,y:0,z:NaN,yaw:0}),null)
}
// Catálogo de experimentos: cada ficha corre en su inicio y en sus extremos, y sus textos fijos coinciden con los motores.
{const Mo=require('../../fisica/montaje'),Tr=require('../../fisica/traslado'),As=require('../../fisica/ascenso'),Ast=require('../../fisica/astros'),Ge=require('../../fisica/geo'),No=require('../../fisica/noche'),I=n=>fs.readFileSync(path.join(raiz,'investigacion/mundo',n),'utf8'),T=JSON.parse(leer('publico/index.html').match(/const TERMO_MANTENER=(.*?)<\/script>/)[1]),cal=JSON.parse(leer('investigacion/termo-150/calentar.json'))
  const K=new Function('Montaje','Traslado','Ascenso','Astros','Geo','Noche','Reserva','TERMO_MANTENER',I('apagon.js')+I('termo-medido.js')+I('preguntas.js')+fs.readFileSync(path.join(__dirname,'catalogo.js'),'utf8')+';return {Catalogo,ApagonGenesis}')(Mo,Tr,As,Ast,Ge,No,require('./reserva'),T),C=K.Catalogo,l=C.lista(),sano=t=>{assert(t&&!/NaN|undefined|null|Infinity|\[object/.test(t),t);return t};let n=0
  assert.equal(new Set(l.map(f=>f.id)).size,l.length);assert(l.filter(f=>f.controles).length>=10);const B=new Function(I('apagon.js')+I('termo-medido.js')+I('preguntas.js')+';return PreguntasGenesis')();for(const q of B.lista())assert(l.some(f=>f.id===q.id),'Falta la ficha de B '+q.id)
  for(const f of l){sano(f.pregunta);sano(f.importa);assert(C.EVIDENCIA[f.clase]&&C.ESTADOS[f.estado],f.id);if(f.mesa)continue;sano(f.protocolo);assert(fs.existsSync(path.join(raiz,f.protocolo.split(',')[0])),f.protocolo);if(f.estado==='abierto'){sano(f.respuesta+f.porque+f.falta);continue}
    assert(f.controles.length<=3);sano(f.limite);sano(f.incertidumbre);const ini=C.inicio(f),casos=[ini];for(const c of f.controles)for(const v of c.tipo==='opciones'?(typeof c.opciones==='function'?c.opciones():c.opciones).map(o=>o.valor):[c.min,c.max])casos.push({...ini,[c.clave]:v})
    for(const v of casos){const r=f.correr(v);n++;assert.match(sano(r.frase),/[.%]$/);sano(r.comparacion);sano(typeof f.apuesta.texto==='function'?f.apuesta.texto(v):f.apuesta.texto);for(const x of r.numeros)assert(x.valor===null?x.sinFallo:Number.isFinite(x.valor),f.id);for(const k of [0,.37,1])for(const d of r.instante(k))sano(d.slice(0,2).join(' '))
      const g=r.grafico;if(g?.tipo==='lineas'){assert(g.hasta<=g.x.max+1e-9&&g.series.length===2&&g.x.marcas.length>=3);for(const s of g.series){for(let i=1;i<s.puntos.length;i++)assert(s.puntos[i][0]>=s.puntos[i-1][0]);if(!g.y.recorta)assert(s.puntos.every(q=>q[1]>=g.y.min-1e-6&&q[1]<=g.y.max+1e-6),f.id+' se sale')}}
      const q=f.apuesta,real=q.real(r,v);if(q.tipo==='numero'&&real!==null){sano(C.juzgar(f,r,v,q.min).texto);if(real>=q.min&&real<=q.max)assert(C.juzgar(f,r,v,real).acierta)}else if(real!==null){assert(q.opciones.some(o=>o[0]===real),f.id+' '+real);assert(C.juzgar(f,r,v,real).acierta)}assert.equal(C.juzgar(f,r,v,null),null)}}
  // Cifras escritas a mano en las fichas.
  {const c=l.find(f=>f.id==='cuarto-cerrado'),q=c.correr({personas:2,metros:30,horas:8});assert.equal(c.clase,'simulado');assert(Math.abs(q.escena.ppm(8)-q.control.serie[0][1]-8*2*12.8*1000/30)<1e-6);assert(Math.abs(q.escena.ppm(q.numeros[1].valor)-40000)<1e-6);const k=c.correr({personas:8,metros:10,horas:48});assert(k.grafico.y.max===40000&&/más de 40.000/.test(k.instante(1)[1][1]));assert(!C.juzgar(c,q,{},8).acierta&&C.juzgar(c,q,{},5.5).acierta)
    const Cu=require('./cuarto');for(const V of [10,30,300]){const [a,b]=Cu.planta(V);assert(Math.abs(a*b*Cu.ALTO-V)<1e-9)}const r=l.find(f=>f.id==='corte-real');assert.equal(r.clase,'medido');for(const o of [r.controles[0].opciones].flatMap(o=>typeof o==="function"?o():o)){const x=r.correr({corte:o.valor});assert.equal(Math.round(x.escena.real.medido(x.escena.real.fin)),Math.round(x.control.serie.at(-1)[1]))}}
  const base=Mo.planificar({semilla:1}).duracion,uno=[];for(let s=1;s<=600;s++){const p=Mo.planificar({semilla:s});if(p.tareas.filter(t=>t.ok===false).length===1)uno.push((p.duracion-base)/60)}assert.equal(Math.round(Math.min(...uno)),0);assert.equal(Math.round(Math.max(...uno)),76);assert.equal((base/3600).toFixed(1),'9.2');assert.deepEqual([1,2,8,88].map(s=>Mo.planificar({semilla:s}).tareas.filter(t=>t.ok===false).length),[0,1,2,3])
  assert.equal(As.volar({carga:1100}).estado,'Órbita');assert.equal(As.volar({carga:1150}).estado,'Suborbital');const m=cal.ensayos.filter(e=>e.mantener).map(e=>-100*e.mantener.error);assert(m.length===3&&Math.min(...m)>8&&Math.max(...m)<10);assert.equal(Math.round(-100*cal.H4.errores[0]),49);assert(cal.H1.cumple===null&&cal.H3.cumple===null)
  const au=JSON.parse(leer('investigacion/aire/resumen-aulas.json')),txt=leer('investigacion/PROTOCOLO_G09.md');assert(/55 sesiones, 51 distintas, 40 válidas/.test(txt)&&/Y1 · mejor que la media \| 58 %/.test(txt)&&au)
  const w=l.find(f=>f.id==='viento').correr({racha:130,cierres:'si'});assert(Math.abs(Tr.margen({suelo:Tr.MONTICULO,rel:Tr.ALTA},w.limite/3.6)-1.5)<1e-9);const t0=Date.UTC(2027,0,1,12),N=l.find(f=>f.id==='noche').correr({astro:'luna',lugar:'madrid',dias:0},t0),Z=No.noche(Ast.crear(),t0,Ge.sitio(40.4,-3.7)).astros[0];assert.deepEqual(N.a.ventana,Z.ventana);assert.equal(C.buscar({texto:'bateria frio'}).length,1);assert.equal(C.buscar({estado:'abierto'}).length,2);globalThis.ENSAYOS=n
}
// --- Calidad automática: baja si va lento, sube si sobra, no oscila y no cuenta las pausas.
{const D=require('./detalle'),corre=(a,dt,seg)=>{let n=0;for(let t=0;t<seg;t+=dt)if(a.anota(dt)!==null)n++;return n}
  let a=D.automatica(2);corre(a,1/12,30);assert.equal(a.escalon,0,'Un aparato lento acaba en el escalón más ligero')
  a=D.automatica(2);corre(a,1/60,60);assert.equal(a.escalon,D.ESCALONES.length-1,'Un aparato rápido sube hasta el último')
  a=D.automatica(2);assert.equal(corre(a,1/40,60),0,'Entre 28 y 50 imágenes por segundo no se toca nada')
  a=D.automatica(2);for(let i=0;i<200;i++)assert.equal(a.anota(4),null,'Una pausa larga no es lentitud')
  // Un aparato que va bien en el escalón 2 y mal en el 3: prueba pocas veces, cada vez más espaciadas.
  a=D.automatica(2);let cambios=0;for(let t=0;t<600;){const dt=a.escalon>2?1/20:1/60;t+=dt;if(a.anota(dt)!==null)cambios++}assert(cambios<=8,'Oscila: '+cambios)
  assert(D.seVe(5,3,500,1.6)&&D.seVe(1,300,500,1.6)&&!D.seVe(.5,300,500,1.6)&&!D.seVe(5,3,500,Infinity))
  D.ESCALONES.forEach((e,i)=>assert(!i||e.densidad>D.ESCALONES[i-1].densidad&&e.sombra>=D.ESCALONES[i-1].sombra))}
console.log('OK · Genesis-08 reproducible desde fuentes, sin red externa, identificadores y sintaxis, recorrido a pie con colisiones, laboratorio térmico igual al motor, centro de control fiel al contrato de B, energía con el motor y el cuaderno de la 06, electricidad y agua con la serie de B, 06 y 07 intactas, '+ENSAYOS+' ensayos del catálogo iguales a sus motores, transportador a '+HOLGURA.toFixed(2)+' m o más de lo fijo')
