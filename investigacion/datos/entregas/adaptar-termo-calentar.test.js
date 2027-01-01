'use strict'
const A=require('./adaptar-termo-calentar'),assert=require('node:assert/strict')
const obtener=async l=>{const log=A.nuevoLog(),r=[];for await(const x of A.normalizar(l,log))r.push(x);return {r,log}}
;(async()=>{
assert.equal(A.reloj('2022/08/18 09:21').text,'2022-08-18T09:21:00')
assert.equal(A.reloj('19/09/2022 10:40').text,'19/09/2022 10:40')
assert.equal(A.reloj('12:00:00 AM').seg,0)
assert.equal(A.reloj('12:00:00 PM').seg,43200)
assert.throws(()=>A.reloj('24:00:00'))
let t=await obtener(['TimeStamp,medida','11:59:50 PM,8.5','12:00:00 AM,7.2'])
assert.deepEqual(t.r,['TimeStamp,medida','2000-01-01T23:59:50,8.5','2000-01-02T00:00:00,7.2'])
assert.equal(t.log.rollovers,1)
await assert.rejects(obtener(['TimeStamp,medida','12:01:00,8','12:00:50,7']),/retrocede/)
t=await obtener(['TimeStamp,medida','YYYY-MM-DDTHH:mm:ss,Degrees','2022-08-18T09:25:23,9'])
assert.deepEqual(t.r,['TimeStamp,medida','2022-08-18T09:25:23,9'])
assert.equal(t.log.filasUnidad,1)
await assert.rejects(obtener(['TimeStamp,medida','YYYY-MM-DDTHH:mm:ss,9']),/sin regla/)
console.log('OK · fechas registradas, medianoche, AM/PM, unidad, retroceso y mediciones intactas')
})().catch(e=>{console.error(e);process.exit(1)})
