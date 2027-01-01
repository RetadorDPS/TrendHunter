'use strict'
// Exploración, no prueba: el piso entero como una caja. Datos ya vistos por habitación. Ver PROTOCOLO_G09.md, parte 12.
const fs=require('node:fs'),path=require('node:path'),{leer,habitacion}=require('./juzgar'),A=require('./modelo'),F=require('../datos/fuentes')
function piso(rs){const n=Math.min(...rs.map(r=>r.co2.length)),m2=rs.reduce((a,r)=>a+r.m2,0);return {id:rs[0].piso,tipo:'piso',piso:rs[0].piso,m2,dormitorio:false,hora0:rs[0].hora0,huecos:Math.max(...rs.map(r=>r.huecos)),co2:Array.from({length:n},(_,i)=>rs.reduce((a,r)=>a+r.co2[i]*r.m2,0)/m2),gente:Array.from({length:n},(_,i)=>rs.reduce((a,r)=>a+r.gente[i],0))}}
if(require.main===module){
  const f=F.leerFichas().find(x=>x.id==='aire-habitaciones'),l=leer(fs.readFileSync(new F.Gestor().ruta(f,f.archivos.find(a=>/csv$/.test(a.nombre))),'utf8')),g=new Map;for(const r of l)(g.get(r.piso)??g.set(r.piso,[]).get(r.piso)).push(r);const o=[...g.values()].map(rs=>({habitaciones:rs.length,...habitacion(piso(rs))}))
  fs.writeFileSync(path.join(__dirname,'exploracion-piso.json'),JSON.stringify({evidencia:'exploracion',aviso:'Hecha después de ver el fallo por habitación. «ocupada» suma habitaciones con alguien, no personas.',pisos:o},(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(4):v,1)+'\n');console.table(o.map(x=>({piso:x.id,hab:x.habitaciones,m2:x.m2,valida:x.valida,n:x.n?.toFixed(2),L_h:x.emite_L_h?.toFixed(1),error:x.error?.toFixed(0),media:x.errorMedia?.toFixed(0),rutina:x.errorRutina?.toFixed(0)})))
}
module.exports={piso}
