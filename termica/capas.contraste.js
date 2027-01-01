'use strict'
// Adenda 2 de investigacion/PROTOCOLO_B3.md. Calcula criterios, controles y sensibilidades sin ajustar nada.
const C=require('./capas'),E=require('./evidencia'),M=require('./modelo'),K0=M.KELVIN
const FF={diametro_m:.34,altura_m:1.68,T0_K:K0+80,Tamb_K:K0+23.2,duracion_s:86400,muestras_s:3600,perdidas:{tapa:t=>.24+.00015*t,pared:t=>1.75+.00148*t,fondo:t=>.41+.00034*t}}
const medidas=E.MEDIDO.enfriamiento,correr=(o={})=>C.simular({...FF,...o})
function juzgar(r){const puntos=medidas.map(([h,abajo,arriba])=>{const x=C.en(r,h*3600);return {h,...x,eAbajo:x.abajo-abajo,eArriba:x.arriba-arriba}});return {puntos,max:Math.max(...puntos.flatMap(p=>[Math.abs(p.eAbajo),Math.abs(p.eArriba)])),salto:puntos.at(-1).arriba-puntos.at(-1).abajo}}
function todo(){
  const L0=correr({capas:1}),L1=correr({modo:'conduccion'}),L2=correr(),j={L0:juzgar(L0),L1:juzgar(L1),L2:juzgar(L2)}
  const dif=(a,b)=>Math.max(...a.puntos.flatMap((p,i)=>[Math.abs(p.abajo-b.puntos[i].abajo),Math.abs(p.arriba-b.puntos[i].arriba)]))
  // L0 por separado, integrado con RK4 sobre una sola ecuación.
  let T=K0+80;const K=t=>FF.perdidas.tapa(t)+FF.perdidas.pared(t)+FF.perdidas.fondo(t),f=x=>-K(x-K0)*(x-FF.Tamb_K)/L0.C_J_K,h=60;for(let i=0;i<1440;i++){const a=f(T),b=f(T+h/2*a),c=f(T+h/2*b),d=f(T+h*c);T+=h/6*(a+2*b+2*c+d)}
  const quieto=correr({Tamb_K:K0+80}),L1n=[20,40].map(n=>juzgar(correr({modo:'conduccion',capas:n})))
  const controles={residuo:Math.max(...[L0,L1,L2].map(r=>Math.abs(r.residuo))),unaCapa_K:Math.abs(T-K0-C.en(L0,86400).media),medioPaso_K:Math.max(dif(j.L2,juzgar(correr({dt_s:5}))),dif(j.L1,juzgar(correr({modo:'conduccion',dt_s:5})))),sinSalto_K:Math.max(...quieto.serie.at(-1).T_K.map(x=>Math.abs(x-K0-80))),malla_K:Math.max(...L1n.flatMap(x=>x.puntos.map((p,i)=>Math.abs(p.arriba-j.L1.puntos[i].arriba))))}
  const aceptado={residuo:controles.residuo<=1e-9,unaCapa:controles.unaCapa_K<=.01,medioPaso:controles.medioPaso_K<=.02,quieto:controles.sinSalto_K<1e-9,malla:controles.malla_K<=.5}
  const sensibilidad=Object.fromEntries(Object.entries({'a ≤ 0,7':{tope:.7},'20 capas':{capas:20,reparto:.5},'40 capas':{capas:40,reparto:.25},'pared de acero de 3 mm':{acero_m:.003},'ambiente −1,5 °C':{Tamb_K:FF.Tamb_K-1.5},'ambiente +1,5 °C':{Tamb_K:FF.Tamb_K+1.5}}).map(([n,o])=>[n,juzgar(correr(o))]))
  return {j,controles,aceptado,criterios:{E1:j.L1.max<=2.3,E2:j.L2.max<=2.3,E3:j.L2.max<j.L0.max&&j.L2.max<j.L1.max,E4:Math.abs(j.L2.salto-13.7)<=3},sensibilidad}
}
if(require.main===module){
  const r=todo(),f=(x,d=2)=>x.toFixed(d).replace('.',',')
  for(const [n,x] of [...Object.entries(r.j),...Object.entries(r.sensibilidad)])console.log(n.padEnd(24),x.puntos.map(p=>p.h+' h: '+f(p.abajo)+' / '+f(p.arriba)+' (error '+f(p.eAbajo)+' / '+f(p.eArriba)+')').join('  '),' máx',f(x.max),'salto',f(x.salto))
  console.log(r.controles,r.aceptado,r.criterios)
}
module.exports={FF,correr,juzgar,todo}
