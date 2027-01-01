'use strict'
// Depósito vertical dividido en capas iguales, de abajo arriba. SI. Función pura.
// Criterios y dependencias en investigacion/PROTOCOLO_B3.md, adenda 2. No cambia modelo.js ni lo sustituye.
const CapasTermicas=(()=>{
  const M=typeof module==='object'?require('./modelo'):Termica,K0=M.KELVIN,VERSION='capas-1.0'
  // Ecuación 12 de Fan y Furbo (2009): parte del enfriamiento que baja junto a la pared a la capa inferior. Gr en K/m.
  const bajada=(Gr,tope=1)=>Gr<=0?tope:Math.min(tope,.25*Gr**-.6)
  // perdidas: {tapa,pared,fondo}, cada una K(t_C) en W/K. pared es la de todo el lateral.
  function simular({diametro_m,altura_m,T0_K,Tamb_K,perdidas,duracion_s,capas=10,dt_s=10,modo='bajada',tope=1,reparto=1,acero_m=0,muestras_s=300,potencia_W=0,capaCalor=0}){
    const n=capas;if(!Number.isInteger(n)||n<1||n>200)throw Error('Capas fuera de intervalo [1, 200]')
    if(!['conduccion','bajada'].includes(modo))throw Error('Modo desconocido')
    for(const [k,v] of Object.entries({diametro_m,altura_m,dt_s,duracion_s,muestras_s}))if(!(Number.isFinite(v)&&v>0))throw Error(k+' no válido')
    if(![T0_K,Tamb_K].every(v=>Number.isFinite(v)&&v>=K0-40&&v<=K0+99)||T0_K<K0)throw Error('Temperatura fuera de intervalo')
    if(duracion_s/dt_s>2e6||Math.abs(duracion_s/dt_s-Math.round(duracion_s/dt_s))>1e-9||Math.abs(muestras_s/dt_s-Math.round(muestras_s/dt_s))>1e-9)throw Error('El paso no divide la duración o las muestras')
    const A=Math.PI/4*diametro_m**2,dz=altura_m/n,w=M.agua(T0_K),cp=M.agua((T0_K+Tamb_K)/2).cp,c=w.rho*A*dz*cp,G=(w.k*A+60*Math.PI*diametro_m*acero_m)/dz
    if(G*dt_s/c>.25)throw Error('Paso demasiado largo para estas capas')
    const T=Array(n).fill(T0_K),E0=c*n*T0_K;let perdida=0,aporte=0,mezclas=0;const serie=[]
    const anotar=t=>serie.push({t_s:t,T_K:[...T],media_K:T.reduce((a,b)=>a+b)/n,perdida_J:perdida,aporte_J:aporte});anotar(0)
    const pasos=Math.round(duracion_s/dt_s),cada=Math.round(muestras_s/dt_s)
    for(let s=1;s<=pasos;s++){
      const q=T.map((x,i)=>{const t=x-K0,K=perdidas.pared(t)/n+(i===n-1?perdidas.tapa(t):0)+(i===0?perdidas.fondo(t):0);return K*(x-Tamb_K)}),flujo=Array(n).fill(0)
      if(modo==='bajada')for(let i=n-2,f=0;i>=0;i--){const junto=f+q[i+1];f=junto>0?junto*bajada((T[i+1]-T[i])/dz,tope)**reparto:0;flujo[i]=f} // flujo[i]: frío que pasa de i+1 a i
      const d=T.map((x,i)=>-q[i]-flujo[i]+(i>0?flujo[i-1]:0)+(i===capaCalor?potencia_W:0)+G*((i<n-1?T[i+1]-x:0)+(i>0?T[i-1]-x:0)))
      for(let i=0;i<n;i++){T[i]+=d[i]*dt_s/c;perdida+=q[i]*dt_s}aporte+=potencia_W*dt_s
      // Agua más fría encima de otra más caliente: se mezclan al instante, conservando la energía.
      const g=[];for(const x of T){g.push([x,1]);while(g.length>1&&g.at(-1)[0]<g.at(-2)[0]){const b=g.pop(),a=g.pop();g.push([(a[0]*a[1]+b[0]*b[1])/(a[1]+b[1]),a[1]+b[1]]);mezclas++}}
      let k=0;for(const [x,m] of g)for(let j=0;j<m;j++)T[k++]=x
      if(s%cada===0||s===pasos)anotar(s*dt_s)
    }
    const residuo=(c*T.reduce((a,b)=>a+b)-E0+perdida-aporte)/Math.max(1,perdida,aporte)
    return {version:VERSION,capas:n,dz_m:dz,C_J_K:c*n,serie,mezclas,residuo}
  }
  const en=(r,t)=>{const x=r.serie.find(x=>Math.abs(x.t_s-t)<1e-6);if(!x)throw Error('Instante sin muestra');return {abajo:x.T_K[0]-K0,arriba:x.T_K.at(-1)-K0,media:x.media_K-K0}}
  return {VERSION,bajada,simular,en}
})()
if(typeof module==='object')module.exports=CapasTermicas
