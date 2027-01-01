'use strict'
// Genera referencia-noche.json con Astronomy Engine 2.1.19. Uso: node referencia_noche.js <carpeta con node_modules>
const path=require('node:path'),fs=require('node:fs'),A=require(path.resolve(process.argv[2],'node_modules/astronomy-engine'))
const SITIOS=[[40.4,-3.7],[5.2,-52.8],[-33.87,151.21]],ASTROS=['Moon','Mercury','Venus','Mars','Jupiter','Saturn','Sun'],NOMBRE={Moon:'luna',Mercury:'mercurio',Venus:'venus',Mars:'marte',Jupiter:'jupiter',Saturn:'saturno',Sun:'sol'},casos=[]
for(const [lat,lon] of SITIOS)for(let i=0;i<12;i++){
  const o=new A.Observer(lat,lon,0),dia=Date.UTC(2025,1+i*4,3+i*2),mediodia=dia+12*36e5-lon*240000,ms=mediodia+(5+i*1.3)*36e5,t=new Date(ms)
  for(const b of ASTROS){const e=A.Equator(b,t,o,true,true),h=A.Horizon(t,o,e.ra,e.dec),s=(d)=>{const r=A.SearchRiseSet(b,o,d,new Date(mediodia),1);return r?r.date.getTime():null},il=A.Illumination(b,t)
    casos.push([lat,lon,ms,mediodia,NOMBRE[b],+h.altitude.toFixed(5),+h.azimuth.toFixed(5),s(1),s(-1),+il.phase_fraction.toFixed(5),b==='Saturn'?+il.ring_tilt.toFixed(4):null])}
}
fs.writeFileSync(path.join(__dirname,'referencia-noche.json'),JSON.stringify({fuente:'Astronomy Engine 2.1.19, MIT, Don Cross',campos:['lat','lon','ms','mediodia_ms','astro','altura','azimut','orto_ms','ocaso_ms','iluminada','anillos'],casos}).replace(/\],\[/g,'],\n['))
console.log(casos.length)
