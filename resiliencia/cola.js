'use strict'
const {nueva,paso,version}=require('./investigar')
const {randomUUID}=require('node:crypto')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
function instalar(db,host){
  db.exec(`CREATE TABLE IF NOT EXISTS resiliencia (
    id TEXT UNIQUE NOT NULL, fecha TEXT NOT NULL, estado TEXT NOT NULL, datos TEXT NOT NULL
  )`)
  const ultimo=db.prepare('SELECT * FROM resiliencia ORDER BY rowid DESC LIMIT 1')
  const existe=db.prepare("SELECT 1 FROM resiliencia WHERE estado='activa' LIMIT 1")
  const buscar=db.prepare('SELECT * FROM resiliencia WHERE id=?')
  const listar=db.prepare('SELECT id,fecha,estado FROM resiliencia ORDER BY rowid DESC')
  const insertar=db.prepare('INSERT INTO resiliencia(id,fecha,estado,datos) VALUES(?,?,?,?)')
  const actualizar=db.prepare('UPDATE resiliencia SET estado=?,datos=? WHERE id=?')
  function estado(id){
    const fila=id?buscar.get(id):ultimo.get()
    const actual=fila?{id:fila.id,fecha:fila.fecha,c:JSON.parse(fila.datos)}:null
    return {actual,historial:listar.all()}
  }
  function transaccion(accion,id,entrada){
    db.exec('BEGIN IMMEDIATE')
    try{
      const fila=ultimo.get()
      if(accion==='nueva'){
        if(fila&&['activa','pausada'].includes(fila.estado))throw Error('Ya hay una investigación abierta.')
        const c=nueva(entrada)
        insertar.run(randomUUID(),new Date().toISOString(),c.estado,JSON.stringify(c))
      }else{
        if(!fila||(accion!=='avanzar'&&fila.id!==id))throw Error('La investigación cambió. Actualiza la vista.')
        const c=JSON.parse(fila.datos)
        if(accion==='detener'&&['activa','pausada'].includes(c.estado)){
          c.estado='detenida';c.motivo='Interrumpida por el usuario'
        }else if(accion==='pausar'&&c.estado==='activa')c.estado='pausada'
        else if(accion==='reanudar'&&c.estado==='pausada'&&c.version===version)c.estado='activa'
        else if(accion==='avanzar'&&c.estado==='activa'){
          try{
            if(c.version!==version)throw Error('Versión distinta. Revisa la campaña antes de continuar.')
            paso(c)
          }catch(e){c.estado='error';c.motivo=e.message}
        }else throw Error('Transición inválida')
        actualizar.run(c.estado,JSON.stringify(c),fila.id)
      }
      db.exec('COMMIT')
    }catch(e){db.exec('ROLLBACK');throw e}
  }
  async function atender(req,res){
    if(req.url==='/centro'&&req.method==='GET'){
      res.setHeader('Content-Type','text/html; charset=utf-8')
      return res.end(readFileSync(join(__dirname,'../Genesis-04.html'),'utf8').replace('<html lang="es">','<html lang="es" data-servidor="1">'))
    }
    res.setHeader('Content-Type','application/json; charset=utf-8')
    try{
      if(req.method==='GET'&&/^\/resiliencia(\/[0-9a-f-]{36})?$/.test(req.url))
        return res.end(JSON.stringify(estado(req.url.split('/')[2])))
      if(req.method!=='POST'||req.url!=='/resiliencia'||req.headers.origin!=='http://'+host||req.headers['x-genesis']!=='1'){
        res.writeHead(403);return res.end('{}')
      }
      const partes=[]
      let size=0
      for await(const chunk of req){
        size+=chunk.length
        if(size>600000){res.writeHead(413);return res.end('{"error":"Entrada demasiado grande"}')}
        partes.push(chunk)
      }
      const {accion,id,entrada}=JSON.parse(Buffer.concat(partes).toString('utf8'))
      if(!['nueva','pausar','reanudar','detener'].includes(accion))throw Error('Orden desconocida')
      transaccion(accion,id,entrada)
      return res.end(JSON.stringify(estado()))
    }catch(e){res.writeHead(409);res.end(JSON.stringify({error:e.message}))}
  }
  function tick(){if(existe.get())transaccion('avanzar')}
  return {atender,tick}
}
module.exports=instalar
