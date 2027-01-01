'use strict'
const assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path')
const M=require('./modelo'),C=require('./campana'),H=require('./huella'),X=require('./contraste')
const K0=M.KELVIN,B=M.BASE,s=(o={},m)=>M.simular({...B,...o},m),cerca=(a,b,t,m)=>assert.ok(Math.abs(a-b)<=t,(m||'')+' '+a+' ≠ '+b)
// 1. Geometría y fuga contra cálculo directo con resistencias en serie.
{
  const d=M.derivar(B),D=Math.cbrt(4*.2/(Math.PI*2.5)),h=2.5*D
  cerca(Math.PI*D*D/4*h,.2,1e-12,'volumen')
  const lat=1/(Math.log((D/2+.05)/(D/2))/(2*Math.PI*.035*h)+1/(7.7*2*Math.PI*(D/2+.05)*h)),tap=Math.PI*D*D/2/(.05/.035+1/7.7)
  cerca(d.UA_W_K,lat+tap,1e-12,'UA');cerca(d.C_J_K,983.196*.2*M.agua(K0+40).cp,1e-6,'C')
}
// 2. Solución analítica, convergencia con el orden teórico y balance.
{
  const d=M.derivar({...B,e_m:0}),T=K0+20+40*Math.exp(-d.UA_W_K*28800/d.C_J_K)
  cerca(s({e_m:0}).metricas.T_final_K,T,1e-9,'enfriamiento exponencial')
  for(const [metodo,orden] of [['euler',1],['rk4',4]]){
    const e=[7200,3600,1800].map(dt=>s({e_m:0,dt_s:dt,intervalo_s:7200},{metodo}).control.errorTemperatura_K)
    for(let i=1;i<3;i++)cerca(Math.log2(e[i-1]/e[i]),orden,.15,'orden '+metodo)
  }
  assert.throws(()=>M.simular({...B,volumen_m3:.001,e_m:0,dt_s:28800,intervalo_s:28800},{metodo:'euler'}),/dominio|inestable/)
}
// 3. Casos límite físicos.
{
  const ideal=s({k_W_mK:0});assert.equal(ideal.metricas.perdida_J,0);assert.equal(ideal.metricas.T_final_K,B.T0_K)
  const idealP=s({k_W_mK:0,potencia_W:100});cerca(idealP.metricas.cambioInterno_J,100*28800,1e-3,'todo el calor queda dentro')
  assert.equal(s({T0_K:K0+20}).metricas.perdida_J,0)
  const calido=s({T0_K:K0+20,Tamb_K:K0+40});assert.ok(calido.metricas.perdida_J<0&&calido.metricas.T_final_K>K0+20&&calido.metricas.T_final_K<K0+40)
  const UA=M.derivar(B).UA_W_K;cerca(s({potencia_W:UA*40}).metricas.T_final_K,B.T0_K,1e-9,'potencia de mantenimiento')
  cerca(s({duracion_s:2592000,dt_s:600,intervalo_s:3600}).metricas.T_final_K,K0+20+40*Math.exp(-2592000/M.derivar(B).tau_s),1e-6,'30 días hacia el ambiente')
  assert.throws(()=>s({potencia_W:20000}),/Fuera de dominio/)
}
// 4. Entradas inválidas.
for(const o of [{volumen_m3:0},{volumen_m3:NaN},{e_m:-1},{T0_K:Infinity},{T0_K:'333'},{k_W_mK:0,e_m:0},{corteInicio_s:5,corteFin_s:1},{dt_s:0},{otra:1},{duracion_s:2592000,intervalo_s:1}])
  assert.throws(()=>s(o),Error,JSON.stringify(o))
assert.throws(()=>M.simular(null));assert.throws(()=>s({},{metodo:'magia'}))
// 5. Energía pedida y recibida por intervalo, con corte a mitad de intervalo.
{
  const r=s({potencia_W:100,corteInicio_s:3750,corteFin_s:7200}),e=r.serie
  assert.equal(e[11].state,'full');assert.equal(e[12].state,'partial');cerca(e[12].delivered_J,15000,1e-6);assert.equal(e[13].state,'none')
  cerca(r.metricas.recibida_J,100*(28800-3450),1e-6);cerca(r.metricas.solicitada_J,2880000,1e-6)
  assert.ok(s({potencia_W:100,disponible_W:40}).serie.every(x=>x.state==='partial'&&Math.abs(x.delivered_J-12000)<1e-9))
  assert.ok(s().serie.every(x=>x.state==='none'&&x.requested_J===0))
  let t=0;for(const x of e){assert.equal(x.tStart_s,t);assert.ok(x.dt_s>0&&x.delivered_J>=0&&x.delivered_J<=x.requested_J);for(const v of Object.values(x))if(typeof v==='number')assert.ok(Number.isFinite(v));t+=x.dt_s}
  assert.equal(t,28800)
}
// 6. 400 depósitos pseudoaleatorios reproducibles: exactitud, balance y monotonía.
{
  let z=20270101;const u=(a,b)=>{z=Math.imul(z,1664525)+1013904223|0;return a+(z>>>0)/4294967296*(b-a)};let fuera=0,hechos=0
  for(let i=0;i<400;i++){
    const o={volumen_m3:u(.02,2),esbeltez:u(.5,5),T0_K:K0+u(5,90),Tamb_K:K0+u(1,40),e_m:u(0,.2),k_W_mK:u(.02,.2),h_W_m2K:u(3,25),puentes_W_K:u(0,3),
      potencia_W:u(0,500),disponible_W:u(0,600),corteInicio_s:u(0,9000),corteFin_s:u(9000,20000),duracion_s:u(600,86400)}
    let r;try{r=s(o)}catch(e){assert.match(e.message,/Fuera de dominio/);fuera++;continue}
    hechos++;assert.ok(r.control.errorTemperatura_K<1e-6&&r.control.residuoRelativo<1e-6,JSON.stringify([o,r.control]))
    if(o.T0_K>o.Tamb_K)assert.ok(M.derivar({...r.parametros,e_m:o.e_m+.05}).UA_W_K<r.derivados.UA_W_K)
  }
  assert.ok(hechos>300,'hechos '+hechos+', fuera '+fuera)
}
// 7. Huella.
for(const t of ['','abc','á€😀'.repeat(40),'x'.repeat(55),'x'.repeat(56),'x'.repeat(64)])assert.equal(H.sha256(t),crypto.createHash('sha256').update(t).digest('hex'))
assert.equal(H.canonico({b:1,a:[2,{d:1,c:null}]}),'{"a":[2,{"c":null,"d":1}],"b":1}');assert.throws(()=>H.canonico(NaN))
// 8. Campañas: presupuesto, refutación, parada, recuperación, alteraciones.
const correr=c=>{while(c.estado==='activa')C.avanzar(c);return c},copia=x=>JSON.parse(JSON.stringify(x))
const plantilla=(k,o={})=>{const t=C.PLANTILLAS[k],b={...B,...t.base,...o};return {pregunta:t.pregunta,base:b,hipotesis:t.crear(b)}}
for(const k of Object.keys(C.PLANTILLAS)){
  const c=correr(C.nueva(plantilla(k)));assert.equal(c.estado,'completa');assert.equal(c.ensayos.length,12)
  assert.ok(c.veredictos.some(v=>v.estado==='refutada'),k+' conserva una refutación');assert.equal(c.validacionExterna,false)
  assert.ok(C.verificar(copia(c)).ok);assert.ok(C.verificar(copia(C.ligera(c))).ok)
}
{
  const c=correr(C.nueva(plantilla('aislamiento')));assert.deepEqual(c.veredictos.map(v=>v.estado),['respaldada','refutada','refutada'])
  const r=c.ensayos.find(e=>e.h===1).valor;cerca(r,100*(1-s({e_m:.1}).metricas.perdida_J/s().metricas.perdida_J),1e-12)
  for(const alterar of [x=>x.ensayos[3].valor++,x=>x.veredictos[1].estado='respaldada',x=>x.base.e_m=.06,x=>x.hipotesis[1].umbral=40,x=>x.ensayos.pop(),x=>x.modelo='otro']){const x=copia(c);alterar(x);assert.equal(C.verificar(x).ok,false)}
  // interrupción en cada ensayo posible: el resultado no cambia ni se duplica
  for(let i=1;i<12;i++){let x=C.nueva(plantilla('aislamiento'));for(let j=0;j<i;j++)C.avanzar(x);x=correr(copia(C.ligera(x)));assert.deepEqual(x.ensayos.map(e=>[e.num,e.valor]),c.ensayos.map(e=>[e.num,e.valor]));assert.ok(C.verificar(copia(x)).ok)}
  // cadena autónoma: termina y acota el espesor
  let x=c,n=1;while(x.propuesta.continuar){x=correr(C.nueva(x.propuesta));assert.ok(++n<=6,'la cadena termina')}
  const {falla_m:a,cumple_m:b}=x.propuesta.respuesta,f=e=>1-s({e_m:e}).metricas.perdida_J/s().metricas.perdida_J
  assert.ok(f(a)<.5&&f(b)>=.5&&b-a<=.005+1e-12)
  const t=C.exportar(c);assert.equal(t.telemetria.length,6);assert.ok(!JSON.stringify(t).includes('NaN'))
}
{ // un ensayo que hierve se conserva como fallido y la campaña sigue
  const c=correr(C.nueva({pregunta:'x',base:B,hipotesis:[{texto:'Con 20 kW sigue siendo agua líquida',ref:{},prueba:{potencia_W:20000},metrica:'temperatura_final_C',op:'<=',umbral:99},
    {texto:'Aislar más ayuda',ref:{},prueba:{e_m:.1},metrica:'reduccion_pct',op:'>=',umbral:10}]}))
  assert.equal(c.ensayos[3].estado,'fallido');assert.match(c.ensayos[3].nota,/Fuera de dominio/);assert.deepEqual(c.veredictos.map(v=>v.estado),['no evaluable','respaldada']);assert.ok(C.verificar(copia(c)).ok)
}
{ // objetivo imposible: resultado negativo, no bucle
  let x=correr(C.nueva({pregunta:'x',base:{...B,puentes_W_K:5},hipotesis:[{texto:'i',ref:{},prueba:{e_m:.1},metrica:'reduccion_pct',op:'>=',umbral:90}]})),n=1
  while(x.propuesta.continuar){x=correr(C.nueva(x.propuesta));assert.ok(++n<8)}
  assert.match(x.propuesta.motivo,/resultado negativo/)
}
{
  const d=plantilla('aislamiento'),c=C.nueva(d);C.avanzar(c);C.ordenar(c,'pausar');C.avanzar(c);assert.equal(c.ensayos.length,1)
  C.ordenar(c,'reanudar');C.ordenar(c,'detener');assert.equal(c.ensayos.length,1);assert.throws(()=>C.ordenar(c,'reanudar'))
  const h=d.hipotesis[0];for(const m of [{...h,metrica:'constructor'},{...h,op:'=='},{...h,umbral:NaN},{...h,prueba:h.ref},{...h,prueba:{__proto__x:1}},{...h,prueba:{e_m:9}},{...h,texto:''}])assert.throws(()=>C.nueva({...d,hipotesis:[m]}))
  assert.throws(()=>C.nueva({...d,hipotesis:[h,h,h,h]}));assert.throws(()=>C.nueva({...d,hipotesis:[]}))
}
// 9. Importador y contraste. Son datos sintéticos para probar el programa, no mediciones.
{
  const serie=s().serie,csv='tiempo_s,temperatura_C\n'+serie.map(x=>(x.tStart_s+x.dt_s)+','+(x.temperature_K-K0).toFixed(6)).join('\n')
  const q=d=>X.comparar({parametros:B,medidas:X.leerCSV(csv).map(([t,T])=>[t,T+d]),tolerancia_K:1,fuente:'Prueba sintética'})
  assert.ok(q(0).maximo_K<1e-5&&q(0).compatible);cerca(q(2).sesgo_K,-2,1e-5);assert.equal(q(2).compatible,false)
  for(const m of ['a,b\n1,2\n2,3\n3,4',X.CABECERA+'\n0,1\n0,2\n1,3',X.CABECERA+'\n0,1\n1,200\n2,3',X.CABECERA+'\n0,1\n1,=1+1\n2,3',X.CABECERA+'\n0,1'])assert.throws(()=>X.leerCSV(m))
  assert.throws(()=>X.comparar({parametros:B,medidas:X.leerCSV(csv),tolerancia_K:0,fuente:'x'}));assert.throws(()=>X.comparar({parametros:B,medidas:X.leerCSV(csv),tolerancia_K:1,fuente:' '}))
}
// Contraste con medidas publicadas: los fallos forman parte del resultado y no deben desaparecer sin querer.
{
  const v=require('./evidencia').evaluar(require('../investigacion/incertidumbre').RANGOS);assert.deepEqual(v.veredictos,{A1:false,A2:false,B:true,C:true,D:false})
  const ri=.17,ro=.22,h=1.68,directo=1/(Math.log(ro/ri)/(2*Math.PI*.035*h)+1/(7.7*2*Math.PI*ro*h))+2*Math.PI*ri*ri/(.05/.035+1/7.7);cerca(v.ideal,directo,1e-9,'UA del depósito DTU');cerca(v.medida,2.55048,1e-9)
}
// 10. El HTML publicado coincide con las fuentes y no carga nada externo.
{
  const html=require('./compilar');assert.equal(fs.readFileSync(path.join(__dirname,'Genesis-termica-02.html'),'utf8'),html,'recompilar con node termica/compilar.js')
  assert.ok(!/<(script|link|img|iframe)[^>]+(src|href)=/i.test(html)&&!/\bfetch\(|XMLHttpRequest|eval\(/.test(html))
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new (require('node:vm').Script)(js)
}
{ // Capas: los controles se cumplen y los fallos frente a lo medido siguen registrados como fallos.
  const Ca=require('./capas'),R=require('./capas.contraste').todo(),K0=273.15,plano={diametro_m:.5,altura_m:1,T0_K:K0+60,Tamb_K:K0+20,duracion_s:36000,perdidas:{tapa:()=>.3,pared:()=>1,fondo:()=>.3}}
  assert.ok(Object.values(R.aceptado).every(Boolean),JSON.stringify(R.controles));assert.deepEqual(R.criterios,{E1:false,E2:false,E3:true,E4:true});assert.ok(Math.abs(R.j.L2.max-3.384)<.01&&Math.abs(R.j.L0.max-10.372)<.01)
  for(const modo of ['conduccion','bajada']){const r=Ca.simular({...plano,modo});for(const x of r.serie)for(let i=1;i<x.T_K.length;i++)assert.ok(x.T_K[i]>=x.T_K[i-1]-1e-9,'agua fría sobre caliente');assert.ok(Math.abs(r.residuo)<1e-9)}
  const c=Ca.simular({...plano,potencia_W:1500}),f=c.serie.at(-1).T_K;assert.ok(f.at(-1)-f[0]<1,'calentar por abajo mezcla el depósito');assert.ok(Math.abs(c.residuo)<1e-9)
  const frio=Ca.simular({...plano,T0_K:K0+5});assert.ok(Math.max(...frio.serie.at(-1).T_K)<K0+20&&frio.serie.at(-1).perdida_J<0)
  for(const x of [{capas:0},{capas:1.5},{dt_s:7},{dt_s:-1},{modo:'x'},{T0_K:NaN},{altura_m:0},{capas:200,dt_s:3600,muestras_s:3600,diametro_m:.01,altura_m:.1}])assert.throws(()=>Ca.simular({...plano,...x}))
}
{ // Medir la fuga: los criterios previos dan lo que se registró, y el método recupera una fuga conocida.
  const F=require('./fuga'),Ca=require('./capas'),V=Math.PI/4*.34**2*1.68,ff=(h,f,o={})=>({volumen_m3:V,diametro_m:.34,inicio_K:K0+80,fin_K:K0+f,Tamb_K:K0+23.2,duracion_s:h*3600,...o}),ref=f=>2.4+.00198*(80+f)/2
  const d=[[6,76.5],[24,66.4]].map(([h,f])=>{const r=F.estimar(ff(h,f));return {e:r.fuga_W_K/ref(f)-1,dentro:r.rango_W_K[0]<=ref(f)&&r.rango_W_K[1]>=ref(f),u:r.uniforme_W_K/ref(f)-1}})
  assert.equal(d.every(x=>Math.abs(x.e)<=.1),false,'M1 falla y así consta');cerca(d[0].e,-.127,.003);cerca(d[1].e,-.145,.003);assert.ok(d.every(x=>x.dentro));assert.ok(Math.abs(d[1].e)<Math.abs(d[1].u))
  const A=Math.PI/4*.5**2,H=.2/A,Lat=Math.PI*.5*H,Sup=2*A+Lat,K=2.2,r=Ca.simular({diametro_m:.5,altura_m:H,T0_K:K0+60,Tamb_K:K0+20,duracion_s:43200,muestras_s:43200,dt_s:10,perdidas:{tapa:()=>K*A/Sup,pared:()=>K*Lat/Sup,fondo:()=>K*A/Sup}}),q={volumen_m3:.2,diametro_m:.5,inicio_K:K0+60,Tamb_K:K0+20,duracion_s:43200},x=F.estimar({...q,fin_K:r.serie.at(-1).T_K.at(-1)});cerca(x.fuga_W_K,K,.005);assert.ok(x.rango_W_K[0]<K&&x.rango_W_K[1]>K)
  const m=M.simular({...B,puentes_W_K:1,duracion_s:43200}),y=F.estimar({...q,diametro_m:m.derivados.diametro_m,fin_K:m.metricas.T_final_K,sonda:'mezclada'});cerca(y.fuga_W_K,m.derivados.UA_W_K,1e-3);const l=F.enLaboratorio(y,B);cerca(l.puentes_W_K,1,2e-3);assert.ok(l.cuadra)
  for(const o of [{fin_K:K0+79},{fin_K:K0+24},{duracion_s:60},{duracion_s:1e6},{volumen_m3:NaN},{diametro_m:3},{sonda:'x'},{inicio_K:'80'}])assert.throws(()=>F.estimar(ff(24,66.4,o)))
}
console.log('OK · depósito: geometría, solución exacta, órdenes 1 y 4, balance, límites, 400 casos, cortes, campañas, interrupciones, alteraciones, cadena autónoma, importador y HTML')
