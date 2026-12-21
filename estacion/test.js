'use strict'
const assert=require('node:assert/strict')
const {spawn}=require('node:child_process')
const {once}=require('node:events')
const fs=require('node:fs')
const {join}=require('node:path')
const {setTimeout:wait}=require('node:timers/promises')
const {nueva,avanzar,ordenar}=require('./campana')
const {estudio}=require('../motor')
assert.deepEqual(estudio(),require('../resultados.json'))
const a=nueva()
assert.throws(()=>ordenar(a,'nueva'))
ordenar(a,'detener');avanzar(a);assert.equal(a.ensayos.length,0)
const b=nueva()
for(let i=0;i<11;i++)avanzar(b)
b.ensayos[1].error_m=1
avanzar(b)
assert.match(b.informe,/Inconcluso/)
const dir=fs.mkdtempSync(join(require('node:os').tmpdir(),'genesis-'))
const port=20000+Math.floor(Math.random()*20000)
const origin='http://127.0.0.1:'+port
let child
async function start(){
  child=spawn(process.execPath,[join(__dirname,'servidor.js')],{env:{...process.env,PORT:port,GENESIS_HOME:dir,GENESIS_INTERVAL:100},stdio:['ignore','pipe','inherit']})
  await once(child.stdout,'data')
}
async function stop(){
  const done=once(child,'exit')
  child.kill('SIGKILL');await done
}
async function get(path='estado'){
  const r=await fetch(origin+'/'+path,['estado','archivo'].includes(path)?{}:{method:'POST',headers:{origin,'X-Genesis':'1'}})
  assert.equal(r.status,200)
  return r.json()
}
async function until(n){
  for(let i=0;i<150;i++){const c=await get();if(c.ensayos.length>=n)return c;await wait(30)}
  throw Error('Tiempo agotado')
}
async function test(){
  try{
    await start()
    for(const path of ['/','/motor.js','/campana.js','/vista.js'])assert.equal((await fetch(origin+path)).status,200)
    assert.equal((await fetch(origin+'/nueva',{method:'POST'})).status,404)
    const {id}=await get('nueva')
    await until(2)
    const p=await get('pausar')
    await wait(240);assert.deepEqual(await get(),p)
    await get('reanudar')
    const antes=await until(4)
    await stop();await start()
    const c=await until(12)
    assert.deepEqual(c.ensayos.slice(0,antes.ensayos.length),antes.ensayos)
    assert.equal(c.id,id);assert.equal(c.estado,'completa')
    assert.deepEqual(c.ensayos.map(r=>r.n),Array.from({length:12},(_,i)=>i+1))
    assert.equal(c.ensayos[8].estado,'Sin despegue')
    assert.equal(c.ensayos[11].original,11)
    const verificar=require('./verificar');verificar([c])
    const copia=structuredClone(c);copia.ensayos[0].serie[0].h=3;assert.throws(()=>verificar([copia]))
    assert.match(c.informe,/respaldan/)
    await get('nueva');await get('detener')
    assert.deepEqual((await get('archivo'))[1],c)
    console.log('OK · SQLite, pausa, interrupción real, recuperación, controles y archivo')
  }finally{
    if(child?.exitCode===null&&!child.signalCode)await stop()
    fs.rmSync(dir,{recursive:true,force:true})
  }
}
test().catch(e=>{console.error(e);process.exitCode=1})
