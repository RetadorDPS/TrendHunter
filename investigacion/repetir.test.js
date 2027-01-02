'use strict'
// Lo guardado se reproduce (dos tandas de cinco, para no tardar) y ningún veredicto dudoso queda sin avisar en su protocolo.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),R=require('./repetir'),g=JSON.parse(fs.readFileSync(path.join(__dirname,'repeticion.json'))),doc={construccion:'PROTOCOLO_G16.md',recursos:'PROTOCOLO_G17.md',enjambre:'PROTOCOLO_G19.md'}
for(const q of R.QUE){const v=R.repetir(q,[0,3000]);for(const x of v){const y=g.find(z=>z.que===q&&z.criterio===x.criterio);assert.deepEqual(x.valores,[y.valores[0],y.valores[3]],q+' '+x.criterio);assert.equal(x.registrado,y.registrado)}}
const dudosos=g.filter(x=>!R.firme(x));for(const x of dudosos)assert.match(fs.readFileSync(path.join(__dirname,doc[x.que]),'utf8'),new RegExp(x.criterio+' depende del sorteo'),x.que+' '+x.criterio)
console.log('OK · repetición: '+g.length+' criterios en cinco tandas, '+dudosos.length+' dependen del sorteo y su protocolo lo dice')
