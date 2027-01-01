'use strict'
// El resultado guardado de la adenda 6 es coherente consigo mismo y la regla de las 6 h sale de él.
const assert=require('node:assert/strict'),d=require('./noches.json'),v=d.ventanas.filter(x=>x.central);assert.equal(v.length,32);assert.deepEqual(d.veredictos,{N1:true,N2:true,N3:true,N4:true})
for(const x of v)assert.equal(x.contiene,d.fuga_W_K>=x.rango[0]&&d.fuga_W_K<=x.rango[1]);assert.deepEqual(v.filter(x=>!x.contiene).map(x=>x.inicia_h),[0,0,0]);assert.ok(Math.abs(v.find(x=>x.dura===12&&x.inicia_h===0).error-.61)<.005)
console.log('OK · medir en casa: solo fallan las ventanas que empiezan al apagar')
