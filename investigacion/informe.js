'use strict'
// Ejecuta el programa completo desde una memoria vacía y escribe RESULTADOS.md.
const fs=require('node:fs'),{join}=require('node:path'),Me=require('./memoria'),Co=require('./coordinador'),In=require('./investigadores')
const m=Me.vacia(),mas=b=>Me.aplicar(m,Me.sellar(m,b),false);while(m.estado!=='agotada'){mas(Co.orden(m,{accion:'investigar',limite:60}));let b;while((b=Co.paso(m)).length)mas(b)}
const ts=Object.values(m.trabajos),n=r=>ts.filter(t=>t.regla===r).length,num=x=>x.toLocaleString('es-ES',{maximumFractionDigits:1}),v=Co.verificarTodo(m)
const l=['# Resultados del programa térmico autónomo','','Generado con `node investigacion/informe.js`. Predicciones del modelo, **sin validación externa**.','',
 ts.length+' investigaciones: '+n('iniciar')+' de partida, '+n('generalizar')+' de generalización, '+n('acotar')+' de búsqueda y '+n('dudar')+' de incertidumbre. '+ts.reduce((a,t)=>a+t.campana.ensayos.length,0)+' ensayos. Reproducidas '+v.filter(x=>x.ok).length+' de '+v.length+'.','','Parada: '+m.motivo,'','## ¿Se sostiene en depósitos distintos?','','| Afirmación | Se cumple | Falla | Resiste al variar todos los supuestos | Dónde cambia |','|---|---|---|---|---|']
for(const g of In.generalizaciones(m)){const p=g.si.length&&g.no.length?(g.no.length<=g.si.length?g.no:g.si):[];l.push('| '+g.enunciado+' | '+g.si.length+' | '+g.no.length+' | '+(g.examinadas?g.resisten+' de '+g.examinadas+(g.resisten<g.examinadas?', peor caso '+num(100*g.peor.fraccion)+' %':''):'—')+' | '+(p.map(k=>k.condiciones+': '+num(k.valor)+' '+k.unidad).join('<br>')||'—')+' |')}
l.push('','## Espesores acotados','');for(const k of Object.values(m.conocimiento).filter(k=>k.estado==='acotada'))l.push('- '+k.enunciado+' '+k.condiciones+'. '+(k.solidez==='frágil'?'Frágil.':'Estable.'))
l.push('','## Cuánto aguantan al variar los supuestos','');for(const t of ts.filter(t=>t.lab==='incertidumbre'))l.push('- **'+t.entrada.hipotesis.texto+'** '+In.describirBase(t.entrada.base)+'. '+t.campana.informe)
l.push('','## Lo que habría que medir','');for(const q of Object.values(m.necesidades).sort((a,b)=>b.trabajos.length-a.trabajos.length))l.push('- '+q.nombre+': pesa más en '+q.trabajos.length+' conclusiones indecisas. Medir '+q.medir+'.')
fs.writeFileSync(join(__dirname,'RESULTADOS.md'),l.join('\n')+'\n');console.log(l.slice(4,8).join(' '))
