'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{cortes,llegan,juzgar}=require('./nublado'),cero=Array(8760).fill(0)
// Sin sol: 4,9 kWh al 95 % son 4,655; a 0,1 kWh por hora, la hora 46 falla. Con sol de sobra, llegan todos. Diciembre sigue en enero.
const a=cortes(cero,{kWh:2.4,inicial:50});assert.equal(a.length,90);assert.ok(a.every(x=>x===46));assert.equal(llegan(cortes(Array(8760).fill(200),{kWh:2.4})),1);const e=cero.map((_,h)=>h<59*24?200:0),b=cortes(e,{kWh:2.4});assert.equal(b[30],336,'el 31 de diciembre llega gracias a enero');assert.ok(b[0]<336)
assert.deepEqual(Object.values(juzgar([336,336],[336],[1])).slice(1),[true,true,true]);assert.deepEqual(Object.values(juzgar([1,1,336],[1],[336])).slice(1),[false,false,false])
const f=path.join(__dirname,'nublado.json');let s='sin resultado todavía';if(fs.existsSync(f)){const d=JSON.parse(fs.readFileSync(f)),t=(k,i)=>d.tabla.find(x=>x.kWp===k&&x.inversor_W===i).llegan;assert.deepEqual([d.U1,d.U2,d.U3],[t(5,0)>=.5,t(3,0)>=.9,t(3,50)<.9]);s='resultado real coherente'}console.log('OK · invierno nublado: respuesta conocida, cambio de año y tres criterios · '+s)
