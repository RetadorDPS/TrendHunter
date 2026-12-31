'use strict'
// Distancias en metros, tiempos en segundos, potencias en W y energía eléctrica en Wh.
// El mismo módulo funciona en navegador sin red y en Node para réplicas.
const Orbital = (() => {
  const version = 'orbita-1.0'
  const astros = Object.freeze({
    Tierra: Object.freeze({ radio: 6371008.4, mu: 398600.435507e9 }),
    Luna: Object.freeze({ radio: 1737400, mu: 4902.800118e9 })
  })
  const distanciaMedia = 384400000
  const luz = 299792458
  const base = Object.freeze({ altura:400, beta:0, demanda:1000, panel:2000, capacidad:700, eficiencia:100, vueltas:12 })
  const limites = { altura:[200,2000], beta:[0,90], demanda:[100,3000], panel:[0,20000],
    capacidad:[0,20000], eficiencia:[60,100], vueltas:[1,100] }
  const tau = 2*Math.PI
  const eps = 1e-8
  function validar(p) {
    for (const [k,[min,max]] of Object.entries(limites)) {
      if (!Number.isInteger(p?.[k]) || p[k]<min || p[k]>max) throw Error('Valor no válido en '+k)
    }
    return Object.fromEntries(Object.keys(limites).map(k=>[k,p[k]]))
  }
  function orbita(nombre, parametros) {
    if (!Object.hasOwn(astros,nombre)) throw Error('Astro desconocido')
    const p = validar(parametros), { radio, mu } = astros[nombre]
    const r = radio + 1000*p.altura
    const periodo = tau*Math.sqrt(r**3/mu)
    // Proyección de la posición sobre el plano perpendicular a los rayos.
    const cos = Math.cos(p.beta*Math.PI/180)
    const umbral = Math.sqrt(1-(radio/r)**2)
    const mitad = cos<=umbral ? 0 : Math.acos(umbral/cos)
    const sombra = periodo*mitad/Math.PI
    return {nombre,radio,mu,r,periodo,mitad,sombra,sol:periodo-sombra,
      velocidad:Math.sqrt(mu/r),gravedad:mu/r**2}
  }
  // Tramos exactos a potencia constante. El primer instante es la entrada en sombra.
  function simular(nombre, parametros) {
    const p = validar(parametros), o = orbita(nombre,p), eta = p.eficiencia/100
    const tramos = []
    let carga = p.capacidad, primera = null, minimo = carga
    let generada=0, requerida=0, deficit=0, vertido=0, perdidas=0, tiempoSin=0
    function tramo(vuelta, inicio, duracion, luz) {
      if (duracion<=0) return
      const horas = duracion/3600, potencia = luz ? p.panel : 0
      const w = potencia-p.demanda, tasa = w>0 ? w*eta : w/eta
      const inicial = carga
      carga = Math.max(0,Math.min(p.capacidad,inicial+tasa*horas))
      const cambio = carga-inicial
      const exceso = w>0 ? Math.max(0,w*horas-cambio/eta) : 0
      const falta = w<0 ? Math.max(0,-w*horas+cambio*eta) : 0
      const segundosSin = falta>eps ? Math.min(duracion,falta*3600/(-w)) : 0
      const corte = segundosSin>0 ? inicio+duracion-segundosSin : null
      if (corte!==null) primera ??= corte
      tramos.push({vuelta,inicio,duracion,luz,inicial,final:carga,tasa,corte,falta})
      minimo = Math.min(minimo,carga)
      generada += potencia*horas
      requerida += p.demanda*horas
      deficit += falta
      vertido += exceso
      tiempoSin += segundosSin
      perdidas += cambio>0 ? cambio*(1/eta-1) : -cambio*(1-eta)
    }
    for (let i=0;i<p.vueltas;i++) {
      const t=i*o.periodo
      tramo(i+1,t,o.sombra,false)
      tramo(i+1,t+o.sombra,o.sol,true)
    }
    const residuo = p.capacidad+generada-(requerida-deficit)-vertido-perdidas-carga
    if (Math.abs(residuo)>1e-6*Math.max(1,generada+requerida)) throw Error('Balance eléctrico incoherente')
    const bateriaMin = p.demanda*o.sombra/(3600*eta)
    const panelMin = p.demanda*(1+o.sombra/(o.sol*eta**2))
    return {p,o,tramos,primera,minimo,final:carga,generada,requerida,deficit,vertido,perdidas,
      tiempoSin,residuo,bateriaMin,panelMin,estable:p.capacidad+eps>=bateriaMin && p.panel+eps>=panelMin}
  }
  function instante(resultado,segundos) {
    if (!Number.isFinite(segundos)) throw Error('Tiempo no válido')
    const {p,o,tramos}=resultado
    const t=Math.max(0,Math.min(segundos,p.vueltas*o.periodo))
    const tramo=tramos.find(s=>t<s.inicio+s.duracion-1e-9) || tramos.at(-1)
    const carga=Math.max(0,Math.min(p.capacidad,tramo.inicial+tramo.tasa*(t-tramo.inicio)/3600))
    return {t,carga,luz:tramo.luz,vuelta:tramo.vuelta,
      corte:tramo.corte!==null && t>=tramo.corte-1e-9,angulo:t*tau/o.periodo-o.mitad}
  }
  const subir = x=>Math.max(0, Math.ceil((x-1e-8)/10)*10)
  // El protocolo identifica primero la limitación en cada órbita. No ajusta los datos.
  function investigar(parametros) {
    const p = validar(parametros)
    const hipotesis = 'Ambos laboratorios cubren la demanda durante '+p.vueltas+' vueltas y pueden reponer la carga en cada vuelta.'
    function ensayo(etapa,config) {
      const casos = Object.keys(astros).map(nombre=>{
        const {o,primera,minimo,final,deficit,perdidas,bateriaMin,panelMin,estable,residuo,tiempoSin}=simular(nombre,config)
        return {o,primera,minimo,final,deficit,perdidas,bateriaMin,panelMin,estable,residuo,tiempoSin}
      })
      return {etapa,config,casos,supera:casos.every(x=>x.primera===null && x.estable)}
    }
    const control=ensayo('Control',p), pruebas=[control]
    const dimensionar = (casos,factor=1)=>({
      capacidad:subir(Math.max(...casos.map(c=>c.bateriaMin))*factor),
      panel:subir(Math.max(...casos.map(c=>c.panelMin))*factor)
    })
    const min=dimensionar(control.casos)
    let propuesta={...p,capacidad:Math.max(p.capacidad,min.capacidad),panel:Math.max(p.panel,min.panel)}
    if (!control.supera) {
      if (propuesta.capacidad!==p.capacidad) pruebas.push(ensayo('Solo batería',{...p,capacidad:propuesta.capacidad}))
      if (propuesta.panel!==p.panel) pruebas.push(ensayo('Solo paneles',{...p,panel:propuesta.panel}))
      if (pruebas.length===3) pruebas.push(ensayo('Ajuste conjunto',propuesta))
    }
    // El estrés resta 10 % de potencia solar sin tocar la demanda.
    const exigente=c=>({...c,panel:Math.floor(c.panel*.9)})
    const estres=ensayo('Paneles −10 %',exigente(propuesta))
    pruebas.push(estres)
    if (!estres.supera) {
      propuesta={...propuesta,panel:subir(Math.ceil(Math.max(...estres.casos.map(c=>c.panelMin)))/.9)}
      pruebas.push(ensayo('Revisión nominal',propuesta),ensayo('Revisión con −10 %',exigente(propuesta)))
    }
    return {version,hipotesis,entrada:p,pruebas,propuesta,min,
      constante:{astros,distanciaMedia,luz},validez:'Simulación ideal sin validación experimental. Una sombra central por órbita si beta es cero.'}
  }
  // Se acepta el informe solo si se puede recalcular con esta versión.
  function replicar(informe) {
    if(informe?.version!==version)throw Error('Versión del informe incompatible')
    const copia=investigar(informe.entrada)
    function coincide(a,b) {
      if (typeof b==='number') return Number.isFinite(a) && Math.abs(a-b)<=1e-8*Math.max(1,Math.abs(b))
      if (b && typeof b==='object') {
        return !!a && typeof a==='object' && Array.isArray(a)===Array.isArray(b)
          && Object.keys(a).length===Object.keys(b).length
          && Object.keys(b).every(k=>Object.hasOwn(a,k) && coincide(a[k],b[k]))
      }
      return a===b
    }
    if(!coincide(informe,copia))throw Error('El informe no coincide con la réplica local')
    return copia
  }
  return {version,astros,distanciaMedia,luz,base,validar,orbita,simular,instante,investigar,replicar}
})()
if (typeof module!=='undefined') module.exports=Orbital
