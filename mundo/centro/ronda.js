'use strict'
// Prepara la ronda del equipo que la sesión B terminó en consola, para enseñarla en el cuaderno del campus. Solo lee.
// Uso: node mundo/centro/ronda.js → escribe ronda.json. Aparte de compilar.js porque activar el laboratorio del hábitat cambia los papeles de todo el proceso.
const fs=require('node:fs'),path=require('node:path'),I='../../investigacion/',E=require(I+'habitat/equipo'),Me=require(I+'memoria'),Ct=require(I+'contrato')
E.instalar()
const {eventos}=JSON.parse(fs.readFileSync(path.join(__dirname,I,'habitat/ronda-2.json'),'utf8')),m=Me.reconstruir(eventos),c=Ct.campus(m,eventos.at(-1).en||new Date(0).toISOString())
// Los valores intermedios de cada prueba no se dibujan: se quedan en la memoria original.
const detalles=Object.fromEntries(Object.values(m.trabajos).map(t=>[t.id,{runId:t.id,motivo:t.motivo,entrada:t.entrada,errores:t.errores,campana:t.campana&&{...t.campana,ensayos:t.campana.ensayos.map(({datos,...x})=>x)}}]))
const r={origen:'investigacion/habitat/ronda-2.json',campus:c,detalles}
if(require.main===module){fs.writeFileSync(path.join(__dirname,'ronda.json'),JSON.stringify(r)+'\n');console.log('ronda.json · '+c.tareas.length+' preguntas')}
module.exports=r
