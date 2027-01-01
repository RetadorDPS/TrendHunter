'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const Me=require('./memoria'),Co=require('./coordinador'),In=require('./investigadores'),I=require('./incertidumbre'),L=require('./laboratorios'),Ct=require('./contrato'),IA=require('./ia'),{abrir}=require('./sqlite')
const C=require('../termica/campana'),M=require('../termica/modelo'),copia=x=>JSON.parse(JSON.stringify(x))
function mundo(){const m=Me.vacia(),log=[];return {m,log,mas(b){const e=Me.sellar(m,b);Me.aplicar(m,e);log.push(...e)},ir(n=1e9){let b;while(n-->0&&(b=Co.paso(m)).length)this.mas(b)}}}
// 1. Investiga sola, respeta el límite, no repite y conserva lo refutado.
const w=mundo();assert.deepEqual(Co.paso(w.m),[]);assert.throws(()=>Co.orden(w.m,{accion:'investigar',limite:0}));assert.throws(()=>Co.orden(w.m,{accion:'investigar',limite:1e6}))
w.mas(Co.orden(w.m,{accion:'investigar',limite:14}));assert.throws(()=>Co.orden(w.m,{accion:'investigar',limite:3}));w.ir()
{
  const t=Object.values(w.m.trabajos);assert.equal(w.m.estado,'parada');assert.equal(t.length,14);assert.equal(new Set(t.map(x=>x.clave)).size,14)
  assert.ok(new Set(t.map(x=>x.regla)).size>=3,'usa varias reglas');assert.ok(Object.values(w.m.conocimiento).some(k=>k.estado==='refutada'))
  assert.ok(t.every(x=>x.motivo&&(!x.padre||w.m.trabajos[x.padre])));assert.ok(Object.values(w.m.conocimiento).every(k=>k.nivelEvidencia==='predicción del modelo'))
  assert.ok(Co.verificarTodo(w.m).every(v=>v.ok))
}
// 2. Cadena: cualquier cambio, borrado o cambio de orden se detecta.
{
  assert.deepEqual(copia(Me.reconstruir(copia(w.log))),copia(w.m))
  for(const f of [l=>l[9].datos.cambio.decisiones[0].texto='otra cosa',l=>l.splice(20,1),l=>{[l[7],l[8]]=[l[8],l[7]]},l=>l[3].en='2020',l=>l.shift()]){const l=copia(w.log);f(l);assert.throws(()=>Me.reconstruir(l))}
  const m=Me.vacia();for(const d of [{id:'__proto__',x:1},{id:'I-zz'},JSON.parse('{"__proto__":{"a":1}}')])assert.throws(()=>Me.aplicar(m,Me.sellar(m,[{tipo:'propuesto',datos:d}])));assert.equal({}.a,undefined)
}
// 3. Interrumpir en cualquier paso y seguir da los mismos ensayos.
{
  const fin=w.log.length,num=m=>Object.values(m.trabajos).map(t=>[t.id,t.campana.ensayos.map(e=>e.valor)])
  for(const corte of [1,2,9,15,40,Math.floor(fin/2),fin-2]){const r=mundo();Me.aplicar(r.m,copia(w.log.slice(0,corte)));r.ir();assert.deepEqual(num(r.m),num(w.m),'corte en '+corte)}
}
// 4. Órdenes, repetidos, descartes e importación.
{
  const r=mundo(),p=C.PLANTILLAS.aislamiento,b={...M.BASE,volumen_m3:.3},entrada={pregunta:'mía',base:b,hipotesis:p.crear(b)}
  r.mas(Co.orden(r.m,{accion:'encargar',lab:'termico',entrada}));r.mas(Co.orden(r.m,{accion:'encargar',lab:'termico',entrada:{...entrada,pregunta:'con otras palabras'}}))
  assert.equal(Object.keys(r.m.trabajos).length,1);assert.equal(r.m.rechazos.length,1);assert.throws(()=>Co.orden(r.m,{accion:'encargar',lab:'constructor',entrada}));assert.throws(()=>Co.orden(r.m,{accion:'borrar'}))
  r.mas(Co.orden(r.m,{accion:'investigar',limite:3}));r.ir(3);assert.equal(Co.activo(r.m).regla,'encargo');r.mas(Co.orden(r.m,{accion:'pausar'}));assert.deepEqual(Co.paso(r.m),[]);r.mas(Co.orden(r.m,{accion:'reanudar'}))
  const id=Co.activo(r.m).id;r.mas(Co.orden(r.m,{accion:'cancelar',id}));assert.ok(r.m.trabajos[id].campana.ensayos.length>0,'conserva lo hecho');assert.throws(()=>Co.orden(r.m,{accion:'cancelar',id}));r.ir();assert.equal(r.m.estado,'parada')
  let c=C.nueva({...entrada,base:{...b,volumen_m3:.4}});while(c.estado==='activa')C.avanzar(c);c=copia(C.ligera(c));const mala=copia(c);mala.ensayos[4].valor=77
  r.mas(Co.orden(r.m,{accion:'importar',campana:mala}));assert.match(r.m.rechazos.at(-1).motivo,/No se reproduce/)
}
{ // importar una buena aprende de ella
  const r=mundo();let c=C.nueva({pregunta:'q',base:M.BASE,hipotesis:C.PLANTILLAS.aislamiento.crear(M.BASE)});while(c.estado==='activa')C.avanzar(c)
  r.mas(Co.orden(r.m,{accion:'importar',campana:copia(C.ligera(c))}));assert.equal(Object.keys(r.m.conocimiento).length,3);r.mas(Co.orden(r.m,{accion:'investigar',limite:1}));r.ir();assert.ok(Object.values(r.m.trabajos).some(t=>t.regla==='acotar'))
}
// 5. Un motor que falla se reintenta tres veces, queda anotado y no bloquea al resto.
{
  const r=mundo(),t=L.pedir('termico'),real=t.avanzar;r.mas(Co.orden(r.m,{accion:'investigar',limite:3}));r.ir(1);const id=Object.keys(r.m.trabajos)[0]
  t.avanzar=()=>{throw Error('fallo provocado')};r.ir(3);t.avanzar=real;assert.equal(r.m.trabajos[id].estado,'error');assert.equal(r.m.trabajos[id].errores.length,3);r.ir();assert.equal(r.m.estado,'parada');assert.ok(Object.values(r.m.trabajos).some(x=>x.estado==='completa'))
}
// 6. Incertidumbre: semilla, estadística y casos conocidos.
{
  const h={texto:'x',ref:{e_m:0},prueba:{e_m:.05},metrica:'reduccion_pct',op:'>=',umbral:10},ir=(x,s=7)=>{const c=I.nueva({base:M.BASE,hipotesis:x,semilla:s},'u');while(c.estado==='activa')I.avanzar(c);return c}
  const si=ir(h),no=ir({...h,umbral:99.9}),medio=ir({...h,umbral:82});assert.equal(si.veredictos[0].estado,'resistente');assert.equal(no.veredictos[0].estado,'descartada');assert.equal(medio.veredictos[0].estado,'indecisa')
  assert.equal(medio.resumen.influencia[0].clave,'puentes_W_K');assert.ok(medio.resumen.influencia[0].r<-.8);assert.ok(I.verificar(copia(medio)).ok);assert.equal(I.verificar({...copia(medio),semilla:8}).ok,false)
  const t=copia(medio);t.ensayos[0].cumplen++;assert.equal(I.verificar(t).ok,false);assert.notDeepEqual(ir({...h,umbral:82},8).ensayos[0].valores,medio.ensayos[0].valores)
  const [a,b]=I.wilson(50,100);assert.ok(Math.abs(a-.4038)<1e-4&&Math.abs(b-.5962)<1e-4);const r=I.azar(1);let s=0;for(let i=0;i<20000;i++)s+=r();assert.ok(Math.abs(s/20000-.5)<.01)
  for(const x of [-1,1.5,NaN,2**32])assert.throws(()=>I.nueva({base:M.BASE,hipotesis:h,semilla:x}))
}
// 7. Contrato v1 y ejemplos publicados.
{
  const E=require('./ejemplos/generar');assert.ok(Ct.validarTelemetria(E.telemetria.intervalos));assert.ok(Ct.validarCampus(E.campus()));assert.ok(Ct.validarCampus(copia(Ct.campus(w.m))))
  assert.deepEqual(new Set(E.telemetria.intervalos.map(x=>x.state)),new Set(['partial','none']))
  for(const [n,x] of [['telemetria-v1',E.telemetria]])assert.deepEqual(JSON.parse(fs.readFileSync(path.join(__dirname,'ejemplos',n+'.json'))),copia(x));assert.ok(Ct.validarCampus(JSON.parse(fs.readFileSync(path.join(__dirname,'ejemplos/campus-v1.json')))))
  for(const f of [x=>x[1].tStart_s++,x=>x[0].delivered_J=1e9,x=>x[0].losses_J=NaN,x=>x[0].state='full',x=>x[1].stepIndex=5,x=>x[0].dt_s=0,x=>x[1].temperatureStart_K++,x=>x[1].runId='z']){const x=copia(E.telemetria.intervalos);f(x);assert.throws(()=>Ct.validarTelemetria(x))}
  for(const p of Object.values(C.PLANTILLAS)){const b={...M.BASE,...p.base};for(const h of p.crear(b))for(const o of [h.ref,h.prueba])Ct.validarTelemetria(M.simular({...b,...o}).serie)}
}
// 8. SQLite: solo añadir, migración, dos procesos y archivo alterado.
{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mem-')),a=abrir(dir),b=abrir(dir);a.agregar(Co.orden(a.m,{accion:'investigar',limite:1}))
  assert.throws(()=>b.agregar(Co.orden(b.m,{accion:'investigar',limite:1})),/UNIQUE/);assert.equal(b.m.seq,0);b.cerrar();let x;while((x=Co.paso(a.m)).length)a.agregar(x);const antes=copia(a.m);a.cerrar()
  const {DatabaseSync}=require('node:sqlite'),f=path.join(dir,'investigacion.sqlite'),db=new DatabaseSync(f);assert.throws(()=>db.exec("UPDATE evento SET en='x'"),/solo añadir/);assert.throws(()=>db.exec('DELETE FROM evento'),/solo añadir/)
  const c=abrir(dir);assert.deepEqual(copia(c.m),antes);c.cerrar();db.exec("DROP TRIGGER evento_no_cambia;UPDATE evento SET datos=replace(datos,'Atlas','Otro') WHERE seq=2");assert.throws(()=>abrir(dir),/Evento 2/)
  db.exec('PRAGMA user_version=99');assert.throws(()=>abrir(dir),/más nueva/);db.close()
}
// 9. IA opcional: apagada, solo local y sin más poder que proponer.
{
  assert.equal(IA.configurar({}),null);for(const u of ['https://api.example.com','http://10.0.0.1:1','http://127.0.0.1.example.com'])assert.throws(()=>IA.configurar({GENESIS_IA_URL:u,GENESIS_IA_MODELO:'x'}),/mismo equipo/)
  const h={texto:'a',ref:{},prueba:{e_m:.1},metrica:'reduccion_pct',op:'>=',umbral:10};assert.equal(IA.validar(JSON.stringify({pregunta:'p',cambiosBase:{volumen_m3:.1},hipotesis:[h]})).entrada.base.volumen_m3,.1)
  for(const x of ['no es json','[]','{}',JSON.stringify({hipotesis:[h],orden:'rm'}),JSON.stringify({hipotesis:[h],cambiosBase:{dt_s:1}}),JSON.stringify({hipotesis:[{...h,prueba:{e_m:50}}]}),JSON.stringify({hipotesis:[h,h,h,h]}),'x'.repeat(9000)])assert.throws(()=>IA.validar(x))
}
// 10. HTML portátil al día y sin red externa.
{
  const html=require('./compilar'),cita=require('../termica/evidencia').MEDIDO.url;for(const [n,h] of [['01','f9104e62b1afe3ecd562257e0c04639fb95591c8f199c77877441d9fab0836ca'],['02','8064a3d4a8c9b4f678543d66bfca60af905a3d0cf31df13bb1c867610c07d1f4']])assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(__dirname,'Genesis-investigacion-'+n+'.html'))).digest('hex'),h,'La versión '+n+' está congelada');assert.ok(!/<(script|link|img|iframe)[^>]+(src|href)=/i.test(html)&&!/https?:\/\/(?!www\.w3\.org)/.test(html.split(cita).join('')))
}
console.log('OK · memoria: autonomía, cadena, cortes, órdenes, importación, fallos, incertidumbre, contrato, SQLite, IA opcional y HTML')
