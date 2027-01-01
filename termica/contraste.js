'use strict'
// Compara una serie medida con la predicción. No ajusta ningún parámetro del modelo.
const ContrasteTermico=(()=>{
  const M=typeof module==='object'?require('./modelo'):Termica
  const Hu=typeof module==='object'?require('./huella'):Huella
  const VERSION='contraste-térmico-1.0',CABECERA='tiempo_s,temperatura_C'
  function leerCSV(s){
    if(typeof s!=='string'||s.length>2e6)throw Error('Archivo de hasta 2 MB')
    const [h,...f]=s.replace(/^\uFEFF/,'').trim().split(/\r?\n/)
    if(h.trim()!==CABECERA)throw Error('La primera línea debe ser '+CABECERA)
    if(f.length<3||f.length>20000)throw Error('Se necesitan de 3 a 20 000 mediciones')
    let antes=-1
    return f.map((l,i)=>{
      const a=l.split(',').map(x=>x.trim())
      if(a.length!==2||!a.every(x=>/^-?\d+(\.\d+)?$/.test(x)))throw Error('Línea '+(i+2)+': se esperan dos números con punto decimal')
      const [t,T]=a.map(Number)
      if(t<0||t<=antes)throw Error('Línea '+(i+2)+': el tiempo debe aumentar')
      if(T<0||T>99)throw Error('Línea '+(i+2)+': temperatura fuera de 0 a 99 °C')
      antes=t;return [t,T+M.KELVIN]
    })
  }
  function comparar({parametros,medidas,tolerancia_K,fuente,condiciones=''}){
    if(!(Number.isFinite(tolerancia_K)&&tolerancia_K>0&&tolerancia_K<=20))throw Error('Declara antes una tolerancia entre 0 y 20 °C')
    if(typeof fuente!=='string'||!fuente.trim()||fuente.length>300)throw Error('Indica la procedencia de las mediciones')
    const fin=medidas.at(-1)[0],p=M.validar({...parametros,duracion_s:Math.max(60,fin)})
    const r=M.simular({...p,intervalo_s:Math.max(1,Math.min(p.intervalo_s,p.duracion_s))}),s=r.serie
    let j=0
    const puntos=medidas.map(([t,T])=>{
      while(j<s.length-1&&t>s[j].tStart_s+s[j].dt_s)j++
      const a=s[j],x=(t-a.tStart_s)/a.dt_s,pred=a.temperatureStart_K+x*(a.temperature_K-a.temperatureStart_K)
      return {t_s:t,medida_K:T,prediccion_K:pred,error_K:pred-T}
    })
    const e=puntos.map(x=>x.error_K),sesgo=e.reduce((a,b)=>a+b,0)/e.length
    const rmse=Math.sqrt(e.reduce((a,b)=>a+b*b,0)/e.length),maximo=Math.max(...e.map(Math.abs))
    return {formato:'genesis.termica.contraste',version:VERSION,modelo:M.VERSION,fuente:fuente.trim(),condiciones:String(condiciones).slice(0,600),
      parametros:p,tolerancia_K,n:e.length,rmse_K:rmse,sesgo_K:sesgo,maximo_K:maximo,compatible:maximo<=tolerancia_K,
      hashMedidas:Hu.de(medidas),puntos,
      limite:'Compatible no significa validado: depende de que las mediciones sean independientes y de que los parámetros se fijaran sin mirarlas.'}
  }
  return {VERSION,CABECERA,leerCSV,comparar}
})()
if(typeof module==='object')module.exports=ContrasteTermico
