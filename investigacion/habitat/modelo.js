'use strict'
// Recinto virtual aislado: placas, batería, consumo y una sola masa a temperatura uniforme. Simulación con supuestos.
// No hace cuentas nuevas: electricidad de energia/modelo.js y calor con la solución exacta de termica/modelo.js.
// No modela personas, aire, humedad ni agua. 15 °C es una referencia numérica, no un límite de seguridad.
const Habitat=(()=>{
const nodo=typeof module==='object',M=nodo?require('../../termica/modelo'):Termica,{simularBalance}=nodo?require('../../energia/modelo'):EnergiaBalance
const VERSION='habitat-1.3',ESTRATEGIAS=Object.freeze(['referencia','reserva','calor','ambas'])
const BASE=Object.freeze({bateria_kWh:30,potencia_kW:5,inicial_pct:80,eficiencia_pct:95,placas_kW:10,esencial_W:250,resto_W:250,inversor_W:29,calefactor_W:3000,cop:1,UA_W_K:50,C_J_K:6.6e6,masa_pct:0,acople_W_K:0,T0_C:20,consigna_C:20,consignaBaja_C:16,techo_C:24,umbral_pct:50,cortaResto_pct:100,referencia_C:15})
const LIMITES=Object.freeze({bateria_kWh:[0,1000],potencia_kW:[.1,1000],inicial_pct:[0,100],eficiencia_pct:[50,100],placas_kW:[0,1000],esencial_W:[0,1e5],resto_W:[0,1e5],inversor_W:[0,1000],calefactor_W:[0,1e5],cop:[1,8],UA_W_K:[0,5000],C_J_K:[1e5,1e10],masa_pct:[0,99],acople_W_K:[0,1e5],T0_C:[-40,60],consigna_C:[0,40],consignaBaja_C:[0,40],techo_C:[0,40],umbral_pct:[0,100],cortaResto_pct:[0,100],referencia_C:[-40,40]})
function validar(o={}){for(const k in o)if(!Object.hasOwn(BASE,k))throw Error('Parámetro desconocido: '+k);const p={...BASE,...o};for(const [k,[a,b]] of Object.entries(LIMITES))if(typeof p[k]!=='number'||!(p[k]>=a&&p[k]<=b))throw Error(k+' fuera de intervalo ['+a+', '+b+']');if(!(p.consignaBaja_C<=p.consigna_C&&p.consigna_C<=p.techo_C))throw Error('Consignas incoherentes');return p}
// Consumo no esencial: el doble de 8 a 20 h solares que de noche, con la media pedida.
const reparto=h=>h%24>=8&&h%24<20?4/3:2/3
// clima: [kW por kW de placas, °C fuera] por hora. Decide solo con batería, temperatura y sol de este instante.
// Aire y paredes. En un paso, las paredes no cambian para el aire; lo que el aire les da lo ganan enteras. Con acople 0 es una sola masa.
function nodos(T,Tp,Ta,UA,H,Ca,Cp,W,s){const G=UA+H,E=G?(UA*Ta+H*Tp)/G:Ta,T1=M.exacta(T,E,G,Ca,W,s),media=G?E+M.perdidaExacta(T,E,G,Ca,W,s)/(G*s):(T+T1)/2,pared=H*(media-Tp)*s;return {T:T1,Tp:Cp?Tp+pared/Cp:Tp,media,fuga:UA*(media-Ta)*s,G,E}}
function simular(datos,clima,{estrategia='referencia',dt_s=900,hora0=0,guardar=false}={}){
  const p=validar(datos);if(!ESTRATEGIAS.includes(estrategia))throw Error('Estrategia desconocida');if(!Number.isInteger(3600/dt_s)||dt_s<1)throw Error('El paso debe dividir una hora');if(!Array.isArray(clima)||!clima.length||clima.length>8760)throw Error('Se necesitan de 1 a 8760 horas')
  clima.forEach((x,i)=>{if(!(x[0]>=0&&x[0]<=2&&x[1]>=-90&&x[1]<=60))throw Error('Clima no válido en la hora '+i)})
  const raciona=estrategia==='reserva'||estrategia==='ambas',guarda=estrategia==='calor'||estrategia==='ambas',n=3600/dt_s,d=1/n,UA=p.UA_W_K,H=p.masa_pct?p.acople_W_K:0,Cp=p.C_J_K*p.masa_pct/100,C=p.C_J_K-Cp,G=UA+H,x=G*dt_s/C,phi=x?-Math.expm1(-x)/x:1,K=3.6e6,cap=p.bateria_kWh,eta=p.eficiencia_pct/100
  let T=p.T0_C,Tp=T,B=cap*p.inicial_pct/100;const B0=B,T0=T
  const r={version:VERSION,estrategia,horas:clima.length,horasFallo:0,horasSinEsencial:0,horasFrio:0,primerFallo_h:null,esencialFalta_kWh:0,restoFalta_kWh:0,resto_kWh:0,esencial_kWh:0,calefactor_kWh:0,generacion_kWh:0,vertido_kWh:0,perdidaBateria_kWh:0,fuga_kWh:0,racionado_h:0,T_min_C:T,bateriaMin_kWh:B,serie:[]};let entra=0,calor=0,hora=null
  for(let h=0;h<clima.length;h++)for(let s=0;s<n;s++){
    const g=clima[h][0]*p.placas_kW*d,Ta=clima[h][1],es=(p.esencial_W+p.inversor_W)/1000*d,re=p.resto_W*reparto(h+hora0)/1000*d,bajo=raciona&&B<cap*p.umbral_pct/100,Ti=T,Bi=B
    // cop: calor que da el calefactor por cada kWh eléctrico. 1 es una resistencia; más, una bomba de calor.
    // Electricidad de la calefacción para acabar el paso a una temperatura, contando el calor del propio consumo.
    const hasta=(t,otros)=>Math.max(0,Math.min(p.calefactor_W/1000*d,((C*(t-T)/phi+(UA*(T-Ta)+H*(T-Tp))*dt_s)/K-otros)/p.cop))
    const reP=bajo?re*(1-p.cortaResto_pct/100):re;let ca=hasta(bajo?p.consignaBaja_C:p.consigna_C,es+reP)
    if(guarda){const cabe=Math.min(p.potencia_kW*d,Math.max(0,cap-B)/eta),sobra=g-es-reP-ca-cabe;if(sobra>0)ca=Math.max(ca,Math.min(ca+sobra,hasta(p.techo_C,es+reP)))}
    const e=simularBalance({capacidad:cap,potencia:p.potencia_kW*d,inicial:cap?Math.min(100,100*B/cap):0,eficiencia:p.eficiencia_pct,fuente:'habitat',horas:[[g,es+reP+ca]]},1,false)
    // Si falta, primero se queda sin servicio el resto, luego la calefacción y al final lo esencial. Igual en todas las estrategias.
    const f1=Math.min(reP,e.deficit),f2=Math.min(ca,e.deficit-f1),f3=Math.min(es,e.deficit-f1-f2),uso=es+reP+ca-f1-f2-f3,Q0=uso+(ca-f2)*(p.cop-1),W=Q0*K/dt_s
    let q;if(H){const z=nodos(Ti,Tp,Ta,UA,H,C,Cp,W,dt_s);T=z.T;Tp=z.Tp;q=z.fuga/K}else{T=M.exacta(Ti,Ta,UA,C,W,dt_s);q=M.perdidaExacta(Ti,Ta,UA,C,W,dt_s)/K}B=e.final;entra+=uso;calor+=Q0
    const sinE=f3>1e-9,frio=T<p.referencia_C-1e-9,t=h+s*d;if(sinE)r.horasSinEsencial+=d;if(frio)r.horasFrio+=d;if(sinE||frio){r.horasFallo+=d;r.primerFallo_h??=t}if(bajo)r.racionado_h+=d
    r.esencial_kWh+=es;r.esencialFalta_kWh+=f3;r.resto_kWh+=re;r.restoFalta_kWh+=re-reP+f1;r.calefactor_kWh+=ca-f2;r.generacion_kWh+=g;r.vertido_kWh+=e.vertido;r.perdidaBateria_kWh+=e.perdidas;r.fuga_kWh+=q;r.T_min_C=Math.min(r.T_min_C,T);r.bateriaMin_kWh=Math.min(r.bateriaMin_kWh,B)
    if(guardar){if(!s)hora={hora:h,T0_C:Ti,bateria0_kWh:Bi,generacion_kWh:0,esencial_kWh:0,esencialFalta_kWh:0,resto_kWh:0,restoFalta_kWh:0,calefactor_kWh:0,vertido_kWh:0,perdidaBateria_kWh:0,fuga_kWh:0,racionado_h:0,fallo_h:0,fuera_C:Ta}
      hora.generacion_kWh+=g;hora.esencial_kWh+=es;hora.esencialFalta_kWh+=f3;hora.resto_kWh+=re;hora.restoFalta_kWh+=re-reP+f1;hora.calefactor_kWh+=ca-f2;hora.vertido_kWh+=e.vertido;hora.perdidaBateria_kWh+=e.perdidas;hora.fuga_kWh+=q;hora.racionado_h+=bajo?d:0;hora.fallo_h+=sinE||frio?d:0;if(s===n-1)r.serie.push({...hora,T_C:T,bateria_kWh:B})}
  }
  r.T_final_C=T;r.bateria_kWh=B;const E=B0+r.generacion_kWh-B-entra-r.vertido_kWh-r.perdidaBateria_kWh,Q=calor-r.fuga_kWh-(C*(T-T0)+Cp*(Tp-T0))/K;r.residuo={electrico:Math.abs(E)/Math.max(1,B0+r.generacion_kWh+entra),termico:Math.abs(Q)/Math.max(1,calor,Math.abs(r.fuga_kWh),C/K)}
  if(r.residuo.electrico>1e-9||r.residuo.termico>1e-9)throw Error('Balance incoherente');return r}
return Object.freeze({VERSION,BASE,LIMITES,ESTRATEGIAS,validar,simular,nodos,reparto})
})()
if(typeof module==='object')module.exports=Habitat
