'use strict'
// Proceso real: corte con SIGKILL a mitad, vuelta sin duplicar, seguridad y una IA local simulada.
const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),{createServer}=require('node:http'),fs=require('node:fs'),path=require('node:path'),{once}=require('node:events'),{setTimeout:esperar}=require('node:timers/promises')
const Me=require('./memoria'),dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'srv-')),port=20000+Math.floor(Math.random()*9000),o='http://127.0.0.1:'+port;let h
const arrancar=async(env={})=>{h=spawn(process.execPath,[path.join(__dirname,'servidor.js')],{env:{...process.env,PORT:port,GENESIS_HOME:dir,GENESIS_INTERVAL:5,...env},stdio:['ignore','pipe','ignore']});await once(h.stdout,'data')}
const matar=async()=>{const e=once(h,'exit');h.kill('SIGKILL');await e}
const mandar=(x,hd={origin:o,'X-Genesis':'1'})=>fetch(o+'/orden',{method:'POST',headers:hd,body:typeof x==='string'?x:JSON.stringify(x)})
async function todo(){const r=[];for(;;){const e=await (await fetch(o+'/eventos?desde='+r.length)).json();if(!e.length)return r;r.push(...e)}}
async function hasta(f){for(let i=0;i<400;i++){const m=Me.reconstruir(await todo());if(f(m))return m;await esperar(60)}throw Error('Tiempo agotado')}
;(async()=>{
  const ia=createServer((q,r)=>{r.setHeader('Content-Type','application/json');r.end(JSON.stringify({response:JSON.stringify({pregunta:'¿Y con un depósito de 120 L?',cambiosBase:{volumen_m3:.12},hipotesis:[{texto:'Con 120 L aislar evita el 70 %.',ref:{e_m:0},prueba:{e_m:.05},metrica:'reduccion_pct',op:'>=',umbral:70}],motivo:'Falta ese tamaño.'})}))}).listen(0,'127.0.0.1')
  try{
    await once(ia,'listening');await arrancar();assert.match(await (await fetch(o)).text(),/data-servidor="1"/)
    assert.equal((await mandar({accion:'investigar',limite:5},{})).status,403);assert.equal((await mandar({accion:'investigar',limite:5},{origin:'http://otro','X-Genesis':'1'})).status,403);assert.equal((await mandar('{')).status,409);assert.equal((await mandar({accion:'nada'})).status,409);assert.equal((await fetch(o+'/../sqlite.js')).status,404)
    assert.equal((await mandar({accion:'investigar',limite:5})).status,200)
    for(let i=0;i<3;i++){await hasta(m=>m.seq>12*(i+1));const antes=await todo();await matar();await arrancar();const ahora=await todo();assert.deepEqual(ahora.slice(0,antes.length),antes)}
    const m=await hasta(x=>x.estado==='parada');assert.equal(Object.values(m.trabajos).filter(t=>t.campana).length,5)
    for(const t of Object.values(m.trabajos))if(t.campana)assert.deepEqual(t.campana.ensayos.map(e=>e.num),t.campana.ensayos.map((_,i)=>i+1))
    require('./contrato').validarCampus(await (await fetch(o+'/campus')).json());await matar()
    // memoria agotada a propósito: se rellena sin servidor y luego se enciende la IA simulada
    const s=require('./sqlite').abrir(dir),Co=require('./coordinador'),In=require('./investigadores'),L=require('./laboratorios'),falsa=[];const real=In.decidir
    let x;while((x=real(s.m))){falsa.push(x.clave);s.agregar([{tipo:'rechazado',rol:'Sócrates',datos:{clave:x.clave,motivo:'Descartada en la prueba',origen:'prueba'}}])}
    s.agregar(Co.orden(s.m,{accion:'investigar',limite:3}));s.cerrar();await arrancar({GENESIS_IA_URL:'http://127.0.0.1:'+ia.address().port,GENESIS_IA_MODELO:'simulado'})
    const f=await hasta(q=>Object.values(q.trabajos).some(t=>t.rol==='IA local'&&t.estado==='completa'));assert.equal(Object.values(f.trabajos).filter(t=>t.rol==='IA local').length,1)
    console.log('OK · servidor: tres cortes reales sin pérdidas ni duplicados, seguridad, contrato e IA local simulada como simple proponente')
  }finally{h?.kill('SIGKILL');ia.close()}
})().catch(e=>{console.error(e);process.exit(1)})
