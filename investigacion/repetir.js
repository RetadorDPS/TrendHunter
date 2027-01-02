'use strict'
// ¿Cambia algún veredicto con otros sorteos? Cinco tandas distintas de cada contraste. Escribe repeticion.json.
// Uso: node investigacion/repetir.js
const fs=require('node:fs'),path=require('node:path'),QUE=['construccion','recursos','enjambre'],TANDAS=[0,1000,2000,3000,4000]
function repetir(que,tandas=TANDAS){const J=require('./'+que+'/juicio'),r=tandas.map(d=>J.juzgar(d).criterios);return Object.keys(r[0]).map(k=>({que,criterio:k,registrado:r[0][k].estado,seCumple:r.filter(x=>x[k].estado==='se cumple').length,tandas:r.length,valores:r.map(x=>+(+x[k].valor).toPrecision(4))}))}
// Firme: las cinco tandas dicen lo mismo. Si no, el veredicto registrado depende del sorteo.
const firme=x=>x.seCumple===0||x.seCumple===x.tandas
module.exports={repetir,firme,QUE}
if(require.main===module){const r=QUE.flatMap(q=>repetir(q));fs.writeFileSync(path.join(__dirname,'repeticion.json'),JSON.stringify(r,null,1)+'\n');console.table(r.map(x=>({contraste:x.que,criterio:x.criterio,registrado:x.registrado,'se cumple en':x.seCumple+' de '+x.tandas,firme:firme(x)?'sí':'NO'})))}
