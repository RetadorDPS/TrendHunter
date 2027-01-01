'use strict'
const assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const fs=require('node:fs'),path=require('node:path')
const {once}=require('node:events')
const {setTimeout:esperar}=require('node:timers/promises')
const R=require('./investigar')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'gen04-'))
const port=32000+Math.floor(Math.random()*10000)
const origin='http://127.0.0.1:'+port
let child
async function iniciar(){
  child=spawn(process.execPath,[path.join(__dirname,'../estacion/servidor.js')],{env:{...process.env,PORT:port,GENESIS_HOME:dir,GENESIS_INTERVAL:130},stdio:['ignore','pipe','inherit']})
  await once(child.stdout,'data')
}
async function matar(){
  const exit=once(child,'exit')
  child.kill('SIGKILL');await exit
}
async function api(accion,id,entrada,status=200){
  const res=await fetch(origin+'/resiliencia'+(!accion&&id?'/'+id:''),accion?{method:'POST',
    headers:{origin,'X-Genesis':'1','Content-Type':'application/json'},body:JSON.stringify({accion,id,entrada})}:{})
  assert.equal(res.status,status)
  return res.json()
}
async function hasta(predicado){
  for(let i=0;i<200;i++){
    const t=(await api()).actual
    if(predicado(t.c))return t
    await esperar(40)
  }
  throw Error('Se agotó el tiempo de la prueba')
}
async function test(){
  try{
    await iniciar()
    const html=await (await fetch(origin+'/centro')).text()
    assert(html.includes('data-servidor="1"'))
    const mundo=await fetch(origin+'/mundo')
    assert.equal(mundo.status,200)
    const nuevo=await mundo.text()
    assert.equal(nuevo,fs.readFileSync(path.join(__dirname,'../Genesis-06.html'),'utf8')
      .replace('<html lang="es">','<html lang="es" data-servidor="1">'))
    assert.equal((await fetch(origin+'/resiliencia',{method:'POST'})).status,403)
    await api('nueva',null,{tipo:'desconocido'},409)
    const {id}=(await api('nueva',null,R.prefijado)).actual
    await api('nueva',null,R.prefijado,409)
    await api('detener','otro',null,409)
    await hasta(c=>c.barridos>=1)
    const pausa=await api('pausar',id)
    await esperar(320)
    assert.deepEqual(await api(),pausa)
    await api('reanudar',id)
    const previo=await hasta(c=>c.fijado)
    assert.equal(previo.c.estado,'activa')
    await matar()
    await iniciar()
    const fin=await hasta(c=>c.estado==='completa')
    assert.deepEqual(fin.c.fijado,previo.c.fijado)
    assert.equal(id,fin.id)
    assert.deepEqual(fin.c,R.completo())
    const segunda=(await api('nueva',null,R.prefijado)).actual
    await api('detener',segunda.id)
    const h=await api(null,id)
    assert.deepEqual(h.actual,fin)
    assert.equal(h.historial.length,2)
    assert.equal(h.historial[0].estado,'detenida')
    console.log('OK · corte del proceso entre diseño y prueba, reanudación SQLite e historial sin duplicaciones')
  }finally{
    if(child?.exitCode===null&&!child.signalCode)await matar()
    fs.rmSync(dir,{recursive:true,force:true})
  }
}
test().catch(err=>{console.error(err);process.exitCode=1})
