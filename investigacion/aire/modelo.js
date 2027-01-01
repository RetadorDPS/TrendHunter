'use strict'
// Aire de una habitación como una sola caja bien mezclada. dC/dt = E − n·(C − fuera). Solución exacta por paso.
// Sirve en Node y en el navegador. C en ppm, n en renovaciones por hora, E en ppm por hora.
const Aire=(()=>{
  const VERSION='aire-1.0',FUERA=420,ALTO=2.5
  const paso=(C,E,n,h,fuera=FUERA)=>{if(!n)return C+E*h;const q=fuera+E/n;return q+(C-q)*Math.exp(-n*h)}
  // gente: por paso, cuántas hay o 0/1. Devuelve el CO₂ al final de cada paso, empezando por el inicial.
  function seguir({inicial,E,n,gente,h=.25,fuera=FUERA}){const o=[inicial];for(let i=1;i<gente.length;i++)o.push(paso(o[i-1],E*gente[i-1],n,h,fuera));return o}
  // De litros por hora y metros cúbicos a ppm por hora, y al revés.
  const ppmHora=(L_h,V)=>L_h/V*1000,litrosHora=(E,V)=>E*V/1000
  // Horas hasta llegar a un nivel; null si no llega nunca.
  function horasHasta({inicial=FUERA,objetivo,E,n,fuera=FUERA}){if(inicial>=objetivo)return 0;if(!n)return E>0?(objetivo-inicial)/E:null;const q=fuera+E/n;return q<=objetivo?null:Math.log((q-inicial)/(q-objetivo))/n}
  return Object.freeze({VERSION,FUERA,ALTO,paso,seguir,ppmHora,litrosHora,horasHasta})
})()
if(typeof module==='object')module.exports=Aire
