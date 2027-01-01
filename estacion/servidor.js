'use strict'
const {DatabaseSync}=require('node:sqlite')
const {createServer}=require('node:http')
const {readFileSync,mkdirSync}=require('node:fs')
const {join}=require('node:path')
const {ordenar,avanzar}=require('./campana')
const dir=process.env.GENESIS_HOME||join(require('node:os').homedir(),'.genesis')
mkdirSync(dir,{recursive:true})
const db=new DatabaseSync(join(dir,'campanas.sqlite'))
db.exec('CREATE TABLE IF NOT EXISTS archivo(id TEXT PRIMARY KEY, datos TEXT NOT NULL)')
const actual=()=>JSON.parse(db.prepare('SELECT datos FROM archivo ORDER BY rowid DESC LIMIT 1').get()?.datos||'null')
function cambiar(accion){
  db.exec('BEGIN IMMEDIATE')
  try{
    let c=actual()
    if(accion)c=ordenar(c,accion)
    else if(c?.estado==='activa')avanzar(c)
    else {db.exec('COMMIT');return}
    db.prepare('INSERT INTO archivo VALUES (?,?) ON CONFLICT(id) DO UPDATE SET datos=excluded.datos').run(c.id,JSON.stringify(c))
    db.exec('COMMIT')
    return c
  }catch(e){db.exec('ROLLBACK');throw e}
}
const host='127.0.0.1:'+Number(process.env.PORT||8787)
const centro=require('../resiliencia/cola')(db,host)
const rutas={'/':'index.html','/campana.js':'campana.js','/vista.js':'vista.js','/motor.js':'../motor.js','/estacion/motor.js':'../motor.js'}
createServer((req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Frame-Options','DENY')
  if(req.headers.host!==host){res.writeHead(403);return res.end()}
  const u=req.url
  if(req.method==='GET' && u==='/mundo'){
    res.setHeader('Content-Type','text/html; charset=utf-8')
    return res.end(readFileSync(join(__dirname,'../Genesis-06.html'),'utf8')
      .replace('<html lang="es">','<html lang="es" data-servidor="1">'))
  }
  if(u==='/centro'||u.startsWith('/resiliencia'))return centro.atender(req,res)
  if(req.method==='GET' && Object.hasOwn(rutas,u)){
    res.setHeader('Content-Type',(u==='/'?'text/html':'text/javascript')+'; charset=utf-8')
    return res.end(readFileSync(join(__dirname,rutas[u])))
  }
  res.setHeader('Content-Type','application/json')
  if(req.method==='GET'&&u==='/estado')return res.end(JSON.stringify(actual()))
  if(req.method==='GET'&&u==='/archivo')return res.end(JSON.stringify(db.prepare('SELECT datos FROM archivo ORDER BY rowid DESC').all().map(r=>JSON.parse(r.datos))))
  if(req.method==='POST' && req.headers.origin==='http://'+host && req.headers['x-genesis']==='1'){
    try{return res.end(JSON.stringify(cambiar(u.slice(1))))}catch{res.writeHead(409);return res.end('null')}
  }
  res.writeHead(404);res.end('null')
}).listen(Number(host.split(':')[1]),'127.0.0.1',()=>{
  console.log('GÉNESIS http://'+host+'/mundo · Centro http://'+host+'/centro · Vuelo http://'+host)
  setInterval(centro.tick,Number(process.env.GENESIS_INTERVAL||700))
  setInterval(()=>cambiar(),Number(process.env.GENESIS_INTERVAL||1200))
})
