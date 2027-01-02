'use strict'
// Kepler y Faraday: lista cerrada, preguntas según el resultado, réplica, memoria y el archivo para el navegador.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),E=require('./equipo'),L=require('../laboratorios'),In=require('../investigadores'),Co=require('../coordinador'),Me=require('../memoria'),Ct=require('../contrato'),K=require('../mundo/compilar'),A=E.laboratorio,copia=x=>JSON.parse(JSON.stringify(x))
assert.ok(!('Kepler' in Ct.ROLES)&&!L.todos.espacio,'sin instalar no cambia nada');assert.equal(E.instalar(),true);assert.equal(E.instalar(),false)
for(const x of [null,{tipo:'otra'},{tipo:'limite'},{tipo:'limite',altura_km:100},{tipo:'bateria',anios:2.5},{tipo:'bateria',anios:10,altura_km:900},{tipo:'ciclos',anios:5,codigo:'x'},{tipo:'constructor'}])assert.throws(()=>A.normalizar(x))
// Contra una cuenta hecha aparte: la órbita que sigue al Sol a 800 km está a 98,6° en los libros.
assert.ok(Math.abs(E.inclinacion(800)-98.6)<.05,E.inclinacion(800));assert.throws(()=>E.inclinacion(6000))
// Una ronda mixta, como en el mundo: se turnan con el equipo de siempre y todo queda en la misma memoria.
const m=Me.vacia(),todo=[],ap=b=>{const e=Me.sellar(m,b);Me.aplicar(m,e);todo.push(...e)};ap(Co.orden(m,{accion:'investigar',limite:9}));const vistos=new Set
for(let i=0;i<400&&m.estado==='investigando';i++){ap(Co.paso(m));const c=Ct.campus(m);Ct.validarCampus(c);for(const w of c.trabajadores)if(w.estado!=='espera')vistos.add(w.nombre)}
const t=Object.values(m.trabajos),e=t.filter(x=>x.lab==='espacio');assert.equal(m.estado,'parada');assert.ok(vistos.has('Kepler')&&vistos.has('Faraday')&&vistos.has('Newton'),[...vistos]);assert.deepEqual(t.slice(0,6).map(x=>x.lab==='espacio'),[true,false,true,false,true,false]);assert.equal(t.reduce((a,x)=>a+x.errores.length,0),0)
assert.deepEqual(e.map(x=>[x.entrada.tipo,x.campana.veredictos[0].estado]),[['siempresol','refutada'],['limite','refutada'],['bateria','refutada'],['ciclos','respaldada']]);assert.equal(e[1].padre,e[0].id);assert.equal(e[3].padre,e[2].id)
for(const x of e){assert.ok(x.campana.ensayos.length<=12);assert.ok(x.campana.ensayos.some(y=>y.tipo==='replica'&&y.rol==='Sócrates'));assert.ok(A.verificar(copia(x.campana)).ok);const malo=copia(x.campana);malo.ensayos[1].valor+=1;assert.equal(A.verificar(malo).ok,false)}
// El límite está de verdad entre lo que cumple y lo que no.
{const r=e[1].campana.resumen;assert.ok(r.cumpleDesde>r.fallaHasta&&r.cumpleDesde-r.fallaHasta<=10);assert.equal(E.anio(r.cumpleDesde,2027,1440).dias,0);assert.ok(E.anio(r.fallaHasta-20,2027,1440).dias>0)}
// El mismo límite a mano: en el solsticio, con el plano inclinado, el satélite roza el borde de la penumbra. Sin penumbra saldría 1.391 km.
{const G=Math.PI/180,R=6378.137,libre=(h,pen)=>{const b=(180-23.44-E.inclinacion(h))*G,a=R+h;return a*Math.sin(b)>R+pen*a*Math.cos(b)*Math.tan(.2666*G)},lim=pen=>{let a=600,b=3000;while(b-a>.1){const m=(a+b)/2;libre(m,pen)?b=m:a=m}return b};const r=e[1].campana.resumen;assert.ok(lim(1)>=r.fallaHasta-5&&lim(1)<=r.cumpleDesde+5,lim(1));assert.ok(Math.abs(lim(0)-1391)<2)}
// La pregunta siguiente cambia si cambia el veredicto.
{const f=copia(m);f.trabajos[e[0].id].campana.veredictos[0].estado='respaldada';f.trabajos[e[2].id].campana.veredictos[0].estado='respaldada';const c=E.candidatos(f);assert.ok(c.some(x=>x.regla==='afinar'&&x.entrada.altura_km===1000));assert.ok(!c.some(x=>x.entrada.tipo==='ciclos'))}
assert.ok(Me.reconstruir(todo));assert.equal(Object.values(m.conocimiento).filter(k=>/^espacio-/.test(k.familia)).length,4)
// El archivo para el navegador, abierto en limpio.
;(async()=>{assert.equal(fs.readFileSync(path.join(__dirname,'../mundo/ciencia-siguiente.js'),'utf8'),K.cienciaSiguiente,'recompilar ciencia-siguiente.js')
  const abre=js=>new Function('module','Blob','Worker',js+';return CienciaGenesis')(),C=abre(K.cienciaSiguiente),al=C.almacenes.memoria(),sin={leer:()=>null,escribir(){}},s=await C.crear({almacen:al,borrador:sin,ritmo_ms:0});assert.equal(s.instantanea().agentes.length,9)
  await s.enviar({tipo:'investigar',limite:4});const sitios=new Set,t0=Date.now();while(!['parada','agotada'].includes(s.instantanea().estado)){if(Date.now()-t0>20000)throw Error('no acaba');for(const a of s.instantanea().agentes)if(a.estado!=='espera')sitios.add(a.nombre+' '+a.lugar);await new Promise(r=>setTimeout(r,1))}
  assert.ok(sitios.has('Kepler lugar.observatorio'),[...sitios].join());const r=s.resultados({lab:'espacio'});assert.equal(r.total,2);assert.equal(r.elementos[0].condiciones,'Simulación con supuestos.');const v=await s.enviar({tipo:'repetir',runId:r.elementos[0].runId});assert.ok(v.reproducido);C.validarCampus(s.campus());s.cerrar?.()
  // Con estos encargos guardados, el archivo antiguo no se abre. La marcha atrás es el de solo lectura: lo lee todo y no propone.
  {const q=await abre(K.ciencia).crear({almacen:al,borrador:sin,ritmo_ms:0});assert.throws(()=>q.campus());q.cerrar?.()}
  {const q=await abre(K.cienciaLectura).crear({almacen:al,borrador:sin,ritmo_ms:0}),antes=q.resultados().total;C.validarCampus(q.campus());assert.equal(q.resultados({lab:'espacio'}).total,2);await q.enviar({tipo:'investigar',limite:2});const t1=Date.now();while(!['parada','agotada'].includes(q.instantanea().estado)){assert.ok(Date.now()-t1<20000);await new Promise(r=>setTimeout(r,1))}assert.equal(q.resultados({lab:'espacio'}).total,2);assert.equal(q.resultados().total,antes+2)}
  console.log('OK · equipo del espacio: turnos con el equipo de siempre, preguntas según el resultado, réplica y archivo para el navegador y marcha atrás');process.exit(0)})().catch(x=>{console.error(x);process.exit(1)})
