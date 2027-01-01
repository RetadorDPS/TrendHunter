'use strict'
// Archivo propio y de solo añadir. No abre ni modifica campanas.sqlite de estacion/ y resiliencia/.
const {DatabaseSync}=require('node:sqlite'),{join}=require('node:path'),{mkdirSync}=require('node:fs'),Me=require('./memoria')
const MIGRACIONES=[`CREATE TABLE evento(seq INTEGER PRIMARY KEY, hash TEXT NOT NULL UNIQUE, previo TEXT NOT NULL UNIQUE, en TEXT NOT NULL, tipo TEXT NOT NULL, datos TEXT NOT NULL);
  CREATE TRIGGER evento_no_cambia BEFORE UPDATE ON evento BEGIN SELECT RAISE(ABORT,'la memoria es de solo añadir'); END;
  CREATE TRIGGER evento_no_borra BEFORE DELETE ON evento BEGIN SELECT RAISE(ABORT,'la memoria es de solo añadir'); END;`]
function abrir(dir){
  mkdirSync(dir,{recursive:true})
  const db=new DatabaseSync(join(dir,'investigacion.sqlite'));db.exec('PRAGMA busy_timeout=3000')
  const v=db.prepare('PRAGMA user_version').get().user_version
  if(v>MIGRACIONES.length)throw Error('La memoria es de una versión más nueva que este programa. No se toca.')
  for(let i=v;i<MIGRACIONES.length;i++){db.exec('BEGIN IMMEDIATE');try{db.exec(MIGRACIONES[i]);db.exec('PRAGMA user_version='+(i+1));db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}}
  const todos=db.prepare('SELECT datos FROM evento WHERE seq>? ORDER BY seq LIMIT ?'),poner=db.prepare('INSERT INTO evento(seq,hash,previo,en,tipo,datos) VALUES(?,?,?,?,?,?)')
  const leer=(desde=0,limite=1e9)=>todos.all(desde,limite).map(f=>JSON.parse(f.datos))
  const m=Me.reconstruir(leer())
  // Primero se escribe y después se acepta. La clave seq impide que dos procesos dupliquen un paso.
  function agregar(borradores){
    if(!borradores.length)return
    const ev=Me.sellar(m,borradores)
    db.exec('BEGIN IMMEDIATE')
    try{for(const e of ev)poner.run(e.seq,e.hash,e.previo,e.en,e.tipo,JSON.stringify(e));db.exec('COMMIT')}catch(e){db.exec('ROLLBACK');throw e}
    Me.aplicar(m,ev)
  }
  return {m,leer,agregar,cerrar:()=>db.close()}
}
module.exports={abrir}
