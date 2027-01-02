'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),A=require('./auditoria'),f=A.auditar(),mal=f.filter(x=>x.mal.length)
assert.deepEqual(mal.map(x=>x.id+': '+x.mal),[]);assert.equal(fs.readFileSync(path.join(__dirname,'ESTADO_CIENTIFICO.md'),'utf8'),A.informe(f),'repetir node investigacion/auditoria.js')
console.log('OK · auditoría: '+f.length+' preguntas con fuente, protocolo, límites, caso negativo y resultado repetible')
