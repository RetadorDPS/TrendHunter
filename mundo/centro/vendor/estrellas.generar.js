'use strict'
// Genera estrellas.js desde el paquete d3-celestial 0.7.35. Uso: node estrellas.generar.js <carpeta data del paquete>
const fs=require('node:fs'),path=require('node:path'),d=process.argv[2],lee=f=>JSON.parse(fs.readFileSync(path.join(d,f),'utf8')),c=v=>Math.round(((v%360)+360)%360*100)
const e=lee('stars.6.json').features.filter(f=>f.properties.mag<=5.5).sort((a,b)=>a.properties.mag-b.properties.mag).flatMap(f=>[c(f.geometry.coordinates[0]),Math.round(f.geometry.coordinates[1]*100),Math.round(f.properties.mag*10),Math.round((+f.properties.bv||.5)*10)])
const l=lee('constellations.lines.json').features.flatMap(f=>f.geometry.coordinates.map(s=>s.flatMap(([a,b])=>[c(a),Math.round(b*100)])))
fs.writeFileSync(path.join(__dirname,'estrellas.js'),`'use strict'
// Estrellas de Hipparcos hasta magnitud 5,5 y líneas de constelaciones, de d3-celestial 0.7.35.
/* ${fs.readFileSync(path.join(__dirname,'LICENCIA-estrellas.txt'),'utf8').trim()} */
// Centésimas de grado (ascensión recta, declinación, J2000), décimas de magnitud y décimas de índice B−V.
const Estrellas=${JSON.stringify({estrellas:e,lineas:l})}
if(typeof module!=='undefined')module.exports=Estrellas
`)
console.log(e.length/4+' estrellas, '+l.length+' trazos')
