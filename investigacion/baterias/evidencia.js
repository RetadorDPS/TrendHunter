'use strict'
// Contrato genesis.baterias/v1: lo que el mundo puede enseñar de las baterías. Distingue medida, estimación y modelo.
// Uso: node evidencia.js  → escribe evidencia.json, solo si los 21 sistemas están procesados (o con --parcial, y lo declara).
const META=require('./metadatos.json'),{juzgar,corregir,permiso}=require('./juzgar'),CONTRATO='genesis.baterias/v1',ANIO=365.25*86400
const PROCEDENCIAS={medidas:'Medidas en viviendas',muestra:'DATOS DE MUESTRA. Inventados para probar la pantalla'}
const PREDICCIONES=[
  ['P1','Devuelve el 90 % de la energía que recibe','En continua, sin el inversor. Se cumple si la mediana está entre 85,25 y 95,25 %.'],
  ['P2','La capacidad no cambia con los años','Se cumple si el cambio mediano, tras 2 años o más, es de 5 % o menos.'],
  ['P3','La autonomía se puede prever con la primera prueba','Se cumple si el error mediano es de 10 % o menos.']]
function construir(resumenes,{procedencia,excluidos=[]}){
  if(!Object.hasOwn(PROCEDENCIAS,procedencia))throw Error('Falta decir de dónde salen los datos')
  const j=juzgar(resumenes),red=(x,d=4)=>x===null||x===undefined?null:+x.toFixed(d),k=corregir(j)
  return {contrato:CONTRATO,procedencia,rotulo:PROCEDENCIAS[procedencia],parcial:j.faltan.length>0,faltan:j.faltan,excluidos,
    fuente:procedencia==='medidas'?{titulo:'Figgener y otros (2024), 21 baterías domésticas, RWTH Aachen',doi:'10.5281/zenodo.12091223',licencia:'CC BY 4.0'}:null,
    modelo:{rendimiento:.9025,cambioCapacidad:0,nota:'El modelo de Génesis supone un 95 % por sentido y capacidad constante. No se ha ajustado con estos datos.'},
    predicciones:PREDICCIONES.map(([id,texto,criterio])=>({id,texto,criterio,mediana:red(j[id].mediana,6),n:j[id].n,cumple:j[id].cumple})),
    // Arreglo con la forma registrada de antemano. Solo entra en Génesis si pasa Q1 y Q2.
    correccion:k.motivo?null:{pierdePorAnio:red(k.a),ajustadas:k.ajuste.length,evaluadas:k.evaluados.length,errorMediano:red(k.Q1.error),errorSinArreglo:red(k.Q1.constante),limite:.05,mejoran:k.Q2.mejoran,cumple:{Q1:k.Q1.cumple,Q2:k.Q2.cumple,Q3:k.Q3.cumple,Q4:k.Q4.cumple},entra:k.Q1.cumple&&k.Q2.cumple},
    sistemas:j.sistemas.map(s=>{const m=META.sistemas.find(x=>x.id===s.id);return {id:s.id,quimica:m.quimica,util_kWh:s.util_kWh,
      medido:{meses:s.meses,mesesValidos:s.mesesValidos,rendimiento:red(s.rendimiento),capacidad:s.capacidades.map(c=>({anios:red((c.desde-m.instalado_s)/ANIO,2),kWh:red(c.kWh,3)})),autonomia_h:s.autonomia.map(a=>red(a.real_h,3))},
      estimado:{rendimientoIncertidumbre:red(s.cota),sensorDudoso:s.dudoso},
      modelo:{autonomia_h:s.autonomia.map(a=>red(a.previsto_h,3))},pruebas:s.pruebas,pruebasValidas:s.pruebasValidas}})}
}
function validar(d){
  const no=m=>{throw Error('Evidencia no válida: '+m)};if(d?.contrato!==CONTRATO)no('contrato');if(!Object.hasOwn(PROCEDENCIAS,d.procedencia)||d.rotulo!==PROCEDENCIAS[d.procedencia])no('procedencia')
  if(d.procedencia==='medidas'&&!d.fuente?.doi)no('sin fuente');if(d.parcial!==(d.faltan?.length>0))no('parcialidad');if(!Array.isArray(d.sistemas)||d.predicciones?.length!==3)no('contenido')
  const c=d.correccion;if(c&&(c.entra!==(c.cumple.Q1&&c.cumple.Q2)||c.cumple.Q1!==(c.errorMediano<=c.limite)))no('corrección')
  const ids=new Set;for(const s of d.sistemas){if(ids.has(s.id))no('sistema repetido');ids.add(s.id);if(s.medido.autonomia_h.length!==s.modelo.autonomia_h.length)no('autonomía');const r=s.medido.rendimiento;if(r!==null&&!(r>0&&r<2))no('rendimiento');for(const c of s.medido.capacidad)if(!(c.kWh>0&&Number.isFinite(c.anios)))no('capacidad')}
  return d
}
// Inventados con semilla. Solo para pruebas de pantalla; el rótulo va dentro de los datos y el panel no permite quitarlo.
function muestra(semilla=5){
  let z=semilla;const al=()=>(z=z*16807%2147483647)/2147483647
  return construir(META.sistemas.map(m=>{
    const q=.9+.08*al(),p=.01+.03*al(),W=m.util_kWh*(150+300*al()),mes=i=>({mes:'20'+(16+(i/12|0))+'_'+String(i%12+1).padStart(2,'0'),medidas:31*86400,carga_J:3.6e8,descarga_J:3.6e8*q,carga_C:1e6,descarga_C:m.id===5?9e5:9.9e5})
    return {id:m.id,meses:Array.from({length:24},(_,i)=>mes(i)),pruebas:m.pruebas_s.map(t=>{const k=m.util_kWh*(1.05-p*(t-m.instalado_s)/ANIO);return {desde:t,energia_kWh:k,carga_Ah:k*20,roto:false,corta:false,potencia1h_W:W,real_s:.98*k*3.6e6/W*(.95+.1*al())}})}}),{procedencia:'muestra'})
}
if(require.main===module)(async()=>{const fs=require('node:fs'),path=require('node:path'),p=await permiso(JSON.parse(fs.readFileSync(path.join(__dirname,'../datos/manifiestos/zenodo-12091223.json'))),path.join(__dirname,'resumen'),{parcial:process.argv.includes('--parcial')}),d=validar(construir(p.archivos.map(f=>JSON.parse(fs.readFileSync(f))),{procedencia:'medidas',excluidos:p.excluidos}));fs.writeFileSync(path.join(__dirname,'evidencia.json'),JSON.stringify(d,null,1)+'\n');console.log('evidencia.json · '+d.sistemas.length+' sistemas')})().catch(e=>{console.error(e.message);process.exit(1)})
module.exports={CONTRATO,PROCEDENCIAS,PREDICCIONES,construir,validar,muestra}
