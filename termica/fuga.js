'use strict'
// Estima la fuga real (W/K) de un depósito con dos lecturas de temperatura. Criterios en investigacion/PROTOCOLO_B3.md, adenda 3.
const FugaTermica=(()=>{
  const nodo=typeof module==='object',M=nodo?require('./modelo'):Termica,Ca=nodo?require('./capas'):CapasTermicas,K0=M.KELVIN,VERSION='fuga-1.0'
  const ERROR=Object.freeze({termometro_K:.5,ambiente_K:1,volumen:.05}),exigir=(ok,t)=>{if(!ok)throw Error(t)}
  function validar(x){
    const p={volumen_m3:x.volumen_m3,diametro_m:x.diametro_m,inicio_K:x.inicio_K,fin_K:x.fin_K,Tamb_K:x.Tamb_K,duracion_s:x.duracion_s,sonda:x.sonda??'arriba'}
    for(const [k,[a,b,t]] of Object.entries({volumen_m3:[.01,5,'El volumen debe estar entre 10 y 5000 L'],diametro_m:[.15,3,'El diámetro debe estar entre 15 y 300 cm'],inicio_K:[K0+1,K0+95,'La primera lectura debe estar entre 1 y 95 °C'],fin_K:[K0+1,K0+95,'La segunda lectura debe estar entre 1 y 95 °C'],Tamb_K:[K0-20,K0+50,'El ambiente debe estar entre −20 y 50 °C'],duracion_s:[3600,604800,'Entre las dos lecturas debe pasar de 1 hora a 7 días']}))exigir(typeof p[k]==='number'&&p[k]>=a&&p[k]<=b,t)
    exigir(['arriba','mezclada'].includes(p.sonda),'Posición de la sonda desconocida')
    exigir(p.inicio_K-p.fin_K>=2,'El agua ha bajado menos de 2 °C: con un termómetro normal no se distingue. Espera más horas.')
    exigir(p.fin_K-p.Tamb_K>=3,'El agua ha acabado casi a la temperatura de la sala: mide en menos horas.')
    const H=p.volumen_m3/(Math.PI/4*p.diametro_m**2);exigir(H>=.1&&H<=6,'Con ese volumen y ese diámetro la altura sería de '+(H*100).toFixed(0)+' cm. Revisa las medidas.');return {...p,altura_m:H}
  }
  const uniforme=p=>{const a=M.agua(p.inicio_K),cp=M.agua((p.inicio_K+p.Tamb_K)/2).cp;return a.rho*p.volumen_m3*cp/p.duracion_s*Math.log((p.inicio_K-p.Tamb_K)/(p.fin_K-p.Tamb_K))}
  function repartos(p){const A=Math.PI/4*p.diametro_m**2,L=Math.PI*p.diametro_m*p.altura_m,S=2*A+L;return {superficie:[A/S,L/S,A/S],arriba:[.4,.6*L/(L+A),.6*A/(L+A)],abajo:[.6*A/(L+A),.6*L/(L+A),.4]}}
  // Fuga con la que la capa de arriba acaba en la segunda lectura. Más fuga, más frío: función monótona.
  function invertir(p,[a,l,f]){
    if(p.sonda==='mezclada')return uniforme(p)
    const pasos=Math.max(120,Math.ceil(p.duracion_s/120)),dt=p.duracion_s/pasos,fin=K=>Ca.simular({...p,T0_K:p.inicio_K,perdidas:{tapa:()=>K*a,pared:()=>K*l,fondo:()=>K*f},dt_s:dt,muestras_s:p.duracion_s}).serie.at(-1).T_K.at(-1)
    let x=0,y=uniforme(p)*2;for(let i=0;fin(y)>p.fin_K;i++){y*=2;exigir(i<8,'No hay una fuga razonable que explique esas lecturas')}
    for(let i=0;i<26;i++){const m=(x+y)/2;if(fin(m)>p.fin_K)x=m;else y=m}return (x+y)/2
  }
  function estimar(datos,error=ERROR){
    const p=validar(datos),r=repartos(p),K=invertir(p,r.superficie),con=o=>{const q={...p,...o};q.altura_m=q.volumen_m3/(Math.PI/4*q.diametro_m**2);return invertir(q,r.superficie)}
    const e=error,partes={'primera lectura':con({inicio_K:p.inicio_K+e.termometro_K})-K,'segunda lectura':con({fin_K:p.fin_K-e.termometro_K})-K,'temperatura de la sala':con({Tamb_K:p.Tamb_K+e.ambiente_K})-K,volumen:con({volumen_m3:p.volumen_m3*(1+e.volumen)})-K},u=Math.hypot(...Object.values(partes))
    const otros=p.sonda==='arriba'?[invertir(p,r.arriba),invertir(p,r.abajo)]:[K],min=Math.max(0,Math.min(K,...otros)-u),max=Math.max(K,...otros)+u
    return {version:VERSION,procedencia:'estimación a partir de lecturas introducidas por una persona',fuga_W_K:K,rango_W_K:[min,max],incertidumbre_W_K:u,partes,repartos:otros,uniforme_W_K:uniforme(p),altura_m:p.altura_m,potencia_W:K*((p.inicio_K+p.fin_K)/2-p.Tamb_K),precisa:(max-min)/2<=.25*K,parametros:p}
  }
  // Lo que falta al depósito ideal del laboratorio para perder lo medido. Puede ser negativo: entonces los supuestos del aislante no valen.
  function enLaboratorio(r,base){const b=M.validar({...base,volumen_m3:r.parametros.volumen_m3,esbeltez:r.altura_m/r.parametros.diametro_m,puentes_W_K:0}),ideal=M.derivar(b).UA_W_K;return {ideal_W_K:ideal,puentes_W_K:r.fuga_W_K-ideal,cuadra:r.fuga_W_K>=ideal}}
  return {VERSION,ERROR,validar,estimar,enLaboratorio,uniforme}
})()
if(typeof module==='object')module.exports=FugaTermica
