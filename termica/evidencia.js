'use strict'
// Contraste con medidas publicadas. Criterios previos en investigacion/PROTOCOLO_B3.md, adenda 1. No ajusta el modelo.
const EvidenciaTermica=(()=>{
  const M=typeof module==='object'?require('./modelo'):Termica,K0=M.KELVIN
  const MEDIDO={fuente:'Fan, J. y Furbo, S. (2009), ISES Solar World Congress 2009, págs. 341-350',url:'https://backend.orbit.dtu.dk/ws/files/4036196/260%20Fan%20J.pdf',
    descripcion:'Depósito real de 152 L, 0,34 × 1,68 m, con 5 cm de lana mineral. De 80 °C con ambiente a 23,2 °C.',K:t=>2.4+.00198*t,enfriamiento:[[1,74.5,79.3],[6,65.6,76.5],[24,52.7,66.4]]}
  const D=.34,Z=1.68,base=Object.freeze({...M.BASE,volumen_m3:Math.PI/4*D*D*Z,esbeltez:Z/D,T0_K:K0+80,Tamb_K:K0+23.2,e_m:.05,duracion_s:86400})
  const FUGA_REAL=1.1 // W/K que faltan al modelo ideal en ese depósito, redondeado
  function evaluar(rangos){
    const ua=p=>M.derivar(p).UA_W_K,ideal=ua(base),medida=MEDIDO.K(76)
    const curva=puentes=>{const r=M.simular({...base,puentes_W_K:puentes});return MEDIDO.enfriamiento.map(([h,abajo,arriba])=>{const T=r.serie.find(x=>Math.abs(x.tStart_s+x.dt_s-h*3600)<1e-6).temperature_K-K0;return {h,abajo,arriba,modelo:T,dentro:T>=abajo&&T<=arriba}})}
    const defecto=curva(0),conMedida=curva(medida-ideal),salto=Math.max(...MEDIDO.enfriamiento.map(x=>x[2]-x[1]))
    const ext=s=>ua({...base,h_W_m2K:base.h_W_m2K*rangos.h_W_m2K[s],k_W_mK:base.k_W_mK*rangos.k_W_mK[s],puentes_W_K:rangos.puentes_W_K[s]}),rango=rangos?[ext('a'),ext('b')]:null
    return {ideal,medida,desvio:ideal/medida-1,falta:medida-ideal,defecto,conMedida,salto,rango,
      veredictos:{A1:Math.abs(ideal/medida-1)<=.2,A2:defecto.every(x=>x.dentro),B:conMedida.every(x=>x.dentro),C:rango?medida>=rango[0]&&medida<=rango[1]:null,D:salto<=5}}
  }
  return {MEDIDO,FUGA_REAL,base,evaluar}
})()
if(typeof module==='object')module.exports=EvidenciaTermica
