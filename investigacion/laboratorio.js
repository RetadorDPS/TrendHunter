'use strict'
// Uso sin pantalla: investigar [n] | estado | verificar | exportar archivo.json
const fs=require('node:fs'),{join}=require('node:path'),{abrir}=require('./sqlite'),Co=require('./coordinador'),In=require('./investigadores'),Me=require('./memoria')
const [orden='estado',x]=process.argv.slice(2),a=abrir(process.env.GENESIS_HOME||join(require('node:os').homedir(),'.genesis')),m=a.m
if(orden==='investigar'){
  if(m.estado==='pausada')a.agregar(Co.orden(m,{accion:'reanudar'}))
  else if(m.estado!=='investigando')a.agregar(Co.orden(m,{accion:'investigar',limite:Number(x||12)}))
  let visto=new Set(Object.values(m.trabajos).filter(Me.terminado).map(t=>t.id)),b
  while((b=Co.paso(m)).length){a.agregar(b);for(const t of Object.values(m.trabajos))if(Me.terminado(t)&&!visto.has(t.id)){visto.add(t.id);console.log('· '+(t.campana?.pregunta||t.id)+'\n  '+(t.campana?.informe||t.errores.at(-1)?.mensaje))}}
}else if(orden==='verificar'){
  const v=Co.verificarTodo(m),malos=v.filter(r=>!r.ok);console.log('Cadena íntegra: '+m.seq+' eventos. Reproducidas '+(v.length-malos.length)+' de '+v.length+' investigaciones.');malos.forEach(r=>console.log(r.id,r.motivo));process.exitCode=malos.length?1:0
}else if(orden==='exportar'&&x)fs.writeFileSync(x,JSON.stringify({formato:'genesis.memoria',version:1,eventos:a.leer()}))
else if(orden!=='estado'){console.error('Órdenes: investigar [n], estado, verificar, exportar archivo.json');process.exitCode=2}
console.log(m.estado+'. '+m.motivo+' '+Object.keys(m.trabajos).length+' encargos, '+m.seq+' eventos.')
for(const g of In.generalizaciones(m).slice(0,10))console.log('  '+g.si.length+' de '+(g.si.length+g.no.length)+' · '+g.enunciado)
for(const n of Object.values(m.necesidades))console.log('  Falta medir: '+n.nombre+' ('+n.trabajos.length+' conclusiones pendientes)')
a.cerrar()
