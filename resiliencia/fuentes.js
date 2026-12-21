'use strict'
const Origen = (() => {
  const autor = 'Datos y cálculos basados en PVGIS — © Unión Europea, Centro Común de Investigación (JRC).'
  const archivo = 'https://github.com/pvlib/pvlib-python/blob/ebdc82bd1b5bf2d176cb3fc3b2b8e05030d01a5e/tests/data/tmy_45.000_8.000_2005_2023.csv'
  const meses = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']
  const dias = [31,28,31,30,31,30,31,31,30,31,30,31]
  const inicio = dias.map((_,m)=>dias.slice(0,m).reduce((a,d)=>a+24*d,0))
  function exigir(b,m){if(!b)throw Error(m)}
  const dos = n=>String(n).padStart(2,'0')
  function fecha(i){
    const m=inicio.findLastIndex(h=>h<=i)
    return {m,d:1+Math.floor((i-inicio[m])/24),h:i%24}
  }
  function instante(p,i){
    if(p.tipo==='csv')return 'Hora '+i
    const {m,d,h}=fecha(i)
    return dos(d)+' '+meses[m]+' '+p.datos.anios[m]+' · '+dos(h)+':00 UTC'
  }
  // PVGIS TMY CSV de 365 días. Rechazar desplazamientos y huecos, nunca rellenarlos.
  function leerTMY(texto){
    const lineas=texto.trim().split(/\r?\n/).map(x=>x.trim())
    const pos=lineas.findIndex(x=>x.startsWith('time(UTC),'))
    const cab=lineas[pos]?.split(',')||[]
    const col=cab.indexOf('G(h)')
    exigir(pos>0&&col>0,'Se requiere el CSV horario TMY de PVGIS con time(UTC) y G(h).')
    function coord(e){
      const linea=lineas.slice(0,pos).find(x=>x.startsWith(e+' (decimal degrees):'))
      const n=linea?.split(':')[1].trim()
      exigir(n&&Number.isFinite(Number(n)),'Falta la coordenada '+e)
      return Number(n)
    }
    const datos={lat:coord('Latitude'),lon:coord('Longitude'),anios:[],ghi:[]}
    const filas=lineas.slice(pos+1).join('\n').split(/\n\s*\n/)[0].split('\n')
    exigir(filas.length===8760,'Se requieren 8760 horas consecutivas sin el 29 de febrero.')
    filas.forEach((s,i)=>{
      const a=s.split(','),{m,d,h}=fecha(i)
      exigir(/^\d{8}:\d{4}$/.test(a[0])&&a[0].slice(4)===dos(m+1)+dos(d)+':'+dos(h)+'00','Hora TMY inválida en fila '+(i+1))
      const anio=Number(a[0].slice(0,4))
      datos.anios[m]??=anio
      exigir(datos.anios[m]===anio,'Cambio de año dentro de un mes')
      exigir(a.length===cab.length&&/^\d+(\.\d+)?$/.test(a[col]),'Dato G(h) ausente o inválido en h '+i)
      datos.ghi.push(Number(a[col]))
    })
    comprobarTMY(datos)
    return datos
  }
  function comprobarTMY(d){
    exigir(d&&Number.isFinite(d.lat)&&Number.isFinite(d.lon)&&Math.abs(d.lat)<=90&&Math.abs(d.lon)<=180,'Coordenadas inválidas')
    exigir(Array.isArray(d.anios)&&d.anios.length===12&&d.anios.every(y=>Number.isInteger(y)&&y>=1900&&y<2200),'Años no válidos')
    exigir(Array.isArray(d.ghi)&&d.ghi.length===8760&&d.ghi.every(g=>Number.isFinite(g)&&g>=0&&g<=2000),'Irradiancia horizontal inválida')
  }
  return {autor,archivo,meses,dias,inicio,instante,exigir,leerTMY,comprobarTMY}
})()
if(typeof module==='object')module.exports=Origen
