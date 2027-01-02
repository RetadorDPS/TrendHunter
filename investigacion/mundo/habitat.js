'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano. Motores de energia/ y termica/ sin modificar. Clima: NASA POWER v10, CC BY 4.0.
const HabitatGenesis=(()=>{const module=undefined
const EnergiaBalance=(()=>{
// kWh en intervalos consecutivos de una hora. Potencias medias en el bus.
const VERSION='balance-1.0'
const MAX=1000000,EPS=1e-8
function exigir(ok,msg){if(!ok)throw new Error(msg)}
function numero(v,min,max,nombre){
  exigir(Number.isFinite(v)&&v>=min&&v<=max,nombre+' fuera de intervalo ['+min+', '+max+']')
}
function validar(p){
  numero(p.capacidad,0,MAX,'Capacidad')
  numero(p.potencia,0,MAX,'Potencia')
  numero(p.inicial,0,100,'Carga inicial')
  numero(p.eficiencia,1,100,'Eficiencia por sentido')
  exigir(typeof p.fuente==='string'&&p.fuente.trim().length>0&&p.fuente.length<=250,'Indica la procedencia de la serie')
  exigir(Array.isArray(p.horas)&&p.horas.length>=1&&p.horas.length<=8760,'Se necesitan de 1 a 8760 horas')
  p.horas.forEach(([g,d],i)=>{
    numero(g,0,MAX,'Generación h '+i)
    numero(d,0,MAX,'Demanda h '+i)
  })
}
function leerCSV(s){
  const [header,...lineas]=s.trim().split(/\r?\n/)
  exigir(header.trim()==='hora,generacion_kWh,demanda_kWh','Cabecera incorrecta')
  exigir(lineas.length>0&&lineas.length<=8760,'Se necesitan de 1 a 8760 horas')
  return lineas.map((l,i)=>{
    const a=l.split(',').map(x=>x.trim())
    exigir(a.length===3&&a[0]===String(i)&&a.slice(1).every(x=>/^\d+(\.\d+)?$/.test(x)),'Fila inválida o no consecutiva en línea '+(i+2))
    const par=a.slice(1).map(Number)
    par.forEach(v=>numero(v,0,MAX,'Energía h '+i))
    return par
  })
}
function ejemplo(){
  const sol=[0,0,0,0,0,0,.2,.6,1.4,2.1,2.6,3,3.2,3,2.5,2,1.2,.5,.1,0,0,0,0,0]
  return {capacidad:12,potencia:3,inicial:90,eficiencia:95,
    fuente:'Sintética · 72 h, segundo día con generación reducida',
    horas:Array.from({length:72},(_,i)=>[sol[i%24]*(i>=24&&i<48?.35:1),i%24>=8&&i%24<20?1.1:.65])}
}
function simularBalance(p,factor=1,guardar=true){
  validar(p);numero(factor,0,2,'Factor')
  const eta=p.eficiencia/100,C=p.capacidad,P=p.potencia
  let bateria=C*(p.inicial/100)
  const r={factor,inicio:bateria,produccion:0,demanda:0,deficit:0,vertido:0,perdidas:0,primera:null,horasFallo:0,serie:[]}
  for(let i=0;i<p.horas.length;i++){
    const [base,d]=p.horas[i],g=base*factor
    const entrada=Math.min(Math.max(0,g-d),P,Math.max(0,C-bateria)/eta)
    const salida=Math.min(Math.max(0,d-g),P,bateria*eta)
    const perdida=entrada*(1-eta)+salida*(1/eta-1)
    const falta=Math.max(0,d-g-salida),sobrante=Math.max(0,g-d-entrada)
    bateria=Math.max(0,Math.min(C,bateria+entrada*eta-salida/eta))
    if(falta>EPS){r.primera??=i;r.horasFallo++}
    r.produccion+=g;r.demanda+=d;r.deficit+=falta;r.vertido+=sobrante;r.perdidas+=perdida
    if(guardar)r.serie.push({hora:i,g,d,bateria,entrada,salida,falta,sobrante,perdida})
  }
  r.final=bateria
  r.residuo=r.inicio+r.produccion-r.final-(r.demanda-r.deficit)-r.vertido-r.perdidas
  exigir(Math.abs(r.residuo)<=1e-8*Math.max(1,r.inicio+r.produccion+r.demanda),'Balance incoherente')
  return r
}
// Con condiciones fijas, aumentar C nunca disminuye el saldo absoluto disponible.
// Búsqueda discreta en décimas de kWh, limitada al intervalo admitido.
function dimensionar(p,factor){
  const intentos=[]
  function prueba(n){
    const capacidad=n/10
    const r=simularBalance({...p,capacidad},factor,false)
    intentos.push({capacidad,deficit:r.deficit,primera:r.primera})
    return r.primera===null
  }
  if(prueba(0))return {minimo:0,intentos}
  if(p.horas.some(([g,d])=>d-g*factor>p.potencia+EPS))
    return {minimo:null,causa:'La potencia de descarga es insuficiente.',intentos}
  let a=0,b=MAX*10
  if(!prueba(b))return {minimo:null,causa:'Sin solución hasta un millón de kWh con esta carga inicial y esta serie.',intentos}
  while(b-a>1){
    const m=Math.floor((a+b)/2)
    if(prueba(m))b=m
    else a=m
  }
  return {minimo:b/10,intentos}
}
function investigar(p){
  validar(p)
  const hipotesis='Ninguna hora tendrá déficit superior a 0,00000001 kWh en la serie base.'
  const casos=[1,.8,1.2].map(factor=>{
    const balance=simularBalance(p,factor)
    return {balance,...dimensionar(p,factor)}
  })
  return {version:VERSION,hipotesis,parametros:p,casos,
    conclusion:casos[0].balance.primera===null?'Compatible con la serie base':'Hipótesis refutada en la serie base'}
}
if(typeof module==='object')module.exports={leerCSV,ejemplo,simularBalance,investigar,dimensionar}
return {simularBalance}})()
// Depósito de agua con temperatura uniforme. Todo en SI: m, s, K, W, J.
// C dT/dt = P_recibida − UA (T − Tamb). Función pura, sin pantalla ni reloj.
const Termica=(()=>{
  const VERSION='termica-1.0'
  const KELVIN=273.15
  // IAPWS-95 a 0,101325 MPa: °C, densidad kg/m³, cp J/(kg K), conductividad W/(m K).
  const AGUA=[[0,999.844,4219.41,.5557],[10,999.702,4195.16,.5788],[20,998.207,4184.05,.598],
    [30,995.649,4179.82,.6144],[40,992.216,4179.41,.6285],[50,988.035,4181.34,.6406],
    [60,983.196,4184.95,.651],[70,977.765,4190.07,.6598],[80,971.79,4196.75,.667],
    [90,965.31,4205.21,.6728],[99,959.065,4214.67,.6767]]
  const DOMINIO=Object.freeze({min_K:KELVIN,max_K:KELVIN+99})
  // Límites de entrada admitidos. No son límites de validez física.
  const LIMITES=Object.freeze({
    volumen_m3:[.001,100],esbeltez:[.2,10],T0_K:[KELVIN,KELVIN+99],Tamb_K:[KELVIN-40,KELVIN+60],
    e_m:[0,1],k_W_mK:[0,500],h_W_m2K:[.1,1000],puentes_W_K:[0,1000],
    potencia_W:[0,1e6],disponible_W:[0,1e6],corteInicio_s:[0,2592000],corteFin_s:[0,2592000],
    duracion_s:[60,2592000],Tmin_K:[KELVIN,KELVIN+99],intervalo_s:[1,86400],dt_s:[.1,86400]})
  const BASE=Object.freeze({volumen_m3:.2,esbeltez:2.5,T0_K:KELVIN+60,Tamb_K:KELVIN+20,
    e_m:.05,k_W_mK:.035,h_W_m2K:7.7,puentes_W_K:0,potencia_W:0,disponible_W:1e6,
    corteInicio_s:0,corteFin_s:0,duracion_s:28800,Tmin_K:KELVIN+50,intervalo_s:300,dt_s:60})
  function exigir(ok,m){if(!ok)throw Error(m)}
  function validar(datos){
    exigir(datos&&typeof datos==='object','Faltan parámetros')
    const p={}
    for(const k of Object.keys(datos))exigir(Object.hasOwn(LIMITES,k),'Parámetro desconocido: '+k)
    for(const [k,[a,b]] of Object.entries(LIMITES)){
      const v=datos[k]
      exigir(typeof v==='number'&&Number.isFinite(v)&&v>=a&&v<=b,k+' fuera de intervalo ['+a+', '+b+']')
      p[k]=v
    }
    exigir(p.corteFin_s>=p.corteInicio_s,'El corte termina antes de empezar')
    exigir(p.k_W_mK>0||p.e_m>0,'El aislamiento ideal necesita un espesor positivo')
    exigir(p.duracion_s/p.intervalo_s<=20000&&p.duracion_s/p.dt_s<=3e6,'Demasiados intervalos')
    return p
  }
  function agua(T_K){
    const t=Math.max(0,Math.min(99,T_K-KELVIN))
    let i=1;while(i<AGUA.length-1&&AGUA[i][0]<t)i++
    const [a,b]=[AGUA[i-1],AGUA[i]],x=(t-a[0])/(b[0]-a[0]),v=j=>a[j]+x*(b[j]-a[j])
    return {rho:v(1),cp:v(2),k:v(3)}
  }
  // Cilindro con pared lateral y dos tapas. Resistencias en serie: aislante y superficie exterior.
  // Se desprecian las esquinas, la chapa y la resistencia del agua.
  function derivar(p){
    const D=Math.cbrt(4*p.volumen_m3/(Math.PI*p.esbeltez)),H=p.esbeltez*D,ri=D/2,ro=ri+p.e_m
    const Rlat=(p.e_m?Math.log(ro/ri)/(2*Math.PI*p.k_W_mK*H):0)+1/(p.h_W_m2K*2*Math.PI*ro*H)
    const Rtapas=((p.e_m?p.e_m/p.k_W_mK:0)+1/p.h_W_m2K)/(2*Math.PI*ri*ri)
    const UA=1/Rlat+1/Rtapas+p.puentes_W_K
    // Propiedades constantes durante el ensayo: densidad al llenado, cp a la media agua–ambiente.
    const rho=agua(p.T0_K).rho,cp=agua((p.T0_K+p.Tamb_K)/2).cp,masa=rho*p.volumen_m3,C=masa*cp
    const area=2*Math.PI*ri*H+2*Math.PI*ri*ri
    const biot=UA/area*(p.volumen_m3/area)/agua(p.T0_K).k
    return {diametro_m:D,altura_m:H,area_m2:area,UA_W_K:UA,masa_kg:masa,rho_kg_m3:rho,cp_J_kgK:cp,
      C_J_K:C,tau_s:UA>0?C/UA:null,biot,uniforme:biot<=.1}
  }
  // Potencia recibida: 0 durante el corte, o la menor entre la pedida y la disponible.
  function recibida(p,t){
    if(t>=p.corteInicio_s&&t<p.corteFin_s)return 0
    return Math.min(p.potencia_W,p.disponible_W)
  }
  // Solución exacta con P constante. phi(x) = (1 − e^−x)/x evita restas al tender UA a cero.
  function exacta(T0,Ta,UA,C,P,t){
    const x=UA*t/C,phi=x?-Math.expm1(-x)/x:1
    return T0+(P-UA*(T0-Ta))*t/C*phi
  }
  // Pérdida exacta integrada, obtenida sin recurrir al balance.
  function perdidaExacta(T0,Ta,UA,C,P,t){
    if(!UA)return 0
    const inf=Ta+P/UA,tau=C/UA
    return UA*((inf-Ta)*t-(T0-inf)*tau*Math.expm1(-t/tau))
  }
  function paso(T,dt,f,metodo){
    const a=f(T)
    if(metodo==='euler')return T+dt*a
    const b=f(T+dt/2*a),c=f(T+dt/2*b),d=f(T+dt*c)
    return T+dt/6*(a+2*b+2*c+d)
  }
  function simular(datos,{metodo='rk4',runId='corrida'}={}){
    const p=validar(datos),d=derivar(p),{UA_W_K:UA,C_J_K:C}=d
    exigir(metodo==='rk4'||metodo==='euler','Método desconocido')
    const hitos=[p.corteInicio_s,p.corteFin_s],serie=[]
    let T=p.T0_K,X=p.T0_K,t=0,errorMax=0,bajo=0,Q=0,Qx=0,E=0,pedida=0,i=0,minT=T,maxT=T
    while(t<p.duracion_s-1e-9){
      const t0=t,Ti=T,fin=Math.min(p.duracion_s,(i+1)*p.intervalo_s)
      let q=0,e=0
      while(t<fin-1e-9){
        // Cada tramo acaba en el cambio de potencia más próximo para no promediar el corte.
        const limite=Math.min(fin,...hitos.filter(x=>x>t+1e-9)),P=recibida(p,t)
        const n=Math.ceil((limite-t)/p.dt_s-1e-9),dt=(limite-t)/n,f=y=>(P-UA*(y-p.Tamb_K))/C
        const Xi=X
        for(let j=1;j<=n;j++){
          const a=T,b=paso(a,dt,f,metodo)
          // Cuadratura de Hermite de la temperatura, independiente del balance.
          q+=UA*(dt*((a+b)/2-p.Tamb_K)+dt*dt/12*(f(a)-f(b)))
          const u=p.Tmin_K
          if(a<u&&b<u)bajo+=dt
          else if(a<u||b<u)bajo+=dt*(u-Math.min(a,b))/Math.abs(a-b)
          T=b;X=exacta(Xi,p.Tamb_K,UA,C,P,j*dt)
          errorMax=Math.max(errorMax,Math.abs(T-X));minT=Math.min(minT,T);maxT=Math.max(maxT,T)
          exigir(Number.isFinite(T),'Integración inestable con dt = '+p.dt_s+' s')
          exigir(T>=DOMINIO.min_K-1e-9&&T<=DOMINIO.max_K+1e-9,'Fuera de dominio a los '+((t+j*dt)/60).toFixed(1)+
            ' min: '+(T-KELVIN).toFixed(2)+' °C. El modelo solo admite agua líquida entre 0 y 99 °C.')
        }
        Qx+=perdidaExacta(Xi,p.Tamb_K,UA,C,P,limite-t)
        e+=P*(limite-t);t=limite
      }
      const r=p.potencia_W*(fin-t0)
      serie.push({runId,stepIndex:i,tStart_s:t0,dt_s:fin-t0,requested_J:r,delivered_J:Math.min(e,r),
        state:e<=0?'none':e>=r*(1-1e-12)?'full':'partial',temperatureStart_K:Ti,temperature_K:T,losses_J:q,modelVersion:VERSION})
      Q+=q;E+=e;pedida+=r;i++
    }
    const dU=C*(T-p.T0_K),escala=Math.max(Math.abs(Q),Math.abs(E),Math.abs(dU),1)
    return {version:VERSION,runId,metodo,parametros:p,derivados:d,
      metricas:{perdida_J:Q,recibida_J:E,solicitada_J:pedida,T_final_K:T,T_min_K:minT,T_max_K:maxT,
        cambioInterno_J:dU,bajoMinimo_s:bajo},
      control:{errorTemperatura_K:errorMax,errorPerdida_J:Math.abs(Q-Qx),residuo_J:E-dU-Q,
        residuoRelativo:Math.abs(E-dU-Q)/escala},serie}
  }
  return {VERSION,KELVIN,AGUA,DOMINIO,LIMITES,BASE,validar,agua,derivar,recibida,exacta,perdidaExacta,simular}
})()
if(typeof module==='object')module.exports=Termica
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
const MUESTRA_HABITAT=[{"id":"utah-normal","lugar":"Desierto de Utah","que":"normal","mes":"2016-02","hora0":17,"placas_kW":{"resistencia":8.3,"bomba":5.6},"sol_W_kW":[7,0,0,0,0,0,0,0,0,0,0,0,0,0,3,26,49,72,60,108,86,95,66,34,9,0,0,0,0,0,0,0,0,0,0,0,0,0,5,222,421,639,414,911,528,699,499,299,79,0,0,0,0,0,0,0,0,0,0,0,0,0,5,268,437,457,689,682,522,590,549,345,83,0,0,0,0,0,0,0,0,0,0,0,0,0,4,30,56,79,79,120,149,128,128,60,35,0,0,0,0,0,0,0,0,0,0,0,0,0,26,134,258,423,457,346,407,420,322,187,54,0,0,0,0,0,0,0,0,0,0,0,0,0,18,72,158,232,293,388,266,330,265,142,42,0,0,0,0,0,0,0,0,0,0,0,0,0,17,134,302,429,477,737,569,526,415,275,58,0,0,0,0,0,0,0,0,0,0,0,0,0,38,213,362,459,832,808,659,524,429,308,78,0,0,0,0,0,0,0,0,0,0,0,0,0,43,272,453,574,652,767,635,718,572,382,96,0,0,0,0,0,0,0,0,0,0,0,0,0,49,264,399,422,785,498,479,429,376,245,65,0,0,0,0,0,0,0,0,0,0,0,0,0,43,253,393,474,541,534,632,664,522,336,77,0,0,0,0,0,0,0,0,0,0,0,0,0,48,249,402,509,612,721,662,720,549,317,75,0,0,0,0,0,0,0,0,0,0,0,0,0,27,172,352,440,656,758,799,680,477,266,56,0,0,0,0,0,0,0,0,0,0,0,0,0,12,132,279,409,565,528,434,601,556,341,115,0,0,0,0,0,0,0,0,0,0,0,0,0,22,106,264,431,688,695,661,599,429,240,53,0,0,0,0,0,0,0,0,0,0,0,0,0,28,253,455,642,763,894,813,684,507,257,47,0,0,0,0,0,0,0,0,0,0,0,0,0,22,91,194,305,325,281,240,182,129,65,30,0,0,0,0,0,0,0,0,0,0,0,0,0,21,138,301,432,638,733,668,386,329,211,95,0,0,0,0,0,0,0,0,0,0,0,0,0,82,324,578,718,837,875,841,742,580,359,111,0,0,0,0,0,0,0,0,0,0,0,0,0,79,324,536,716,854,889,866,763,595,397,118,0,0,0,0,0,0,0,0,0,0,0,0,0,80,319,535,697,780,829,809,725,553,336,100,0,0,0,0,0,0,0,0,0,0,0,0,0,26,131,249,356,416,410,568,334,277,183,78,0,0,0,0,0,0,0,0,0,0,0,0,0,73,331,540,716,724,771,786,695,586,379,133,0,0,0,0,0,0,0,0,0,0,0,0,0,109,348,569,715,767,703,623,573,478,292,91,0,0,0,0,0,0,0,0,0,0,0,0,0,91,337,552,725,837,864,843,726,569,365,118,0,0,0,0,0,0,0,0,0,0,0,0,0,91,352,553,728,836,853,829,725,573,358,117,0,0,0,0,0,0,0,0,0,0,0,0,0,36,163,278,348,501,865,831,679,543,363,137,0,0,0,0,0,0,0,0,0,0,0,0,0,64,290,552,746,851,896,860,759,599,387,140,0,0,0,0,0,0,0,0,0,0,0,0,0,78,291,531,701,805,857,799,638,464,268,114,0,0,0,0,0,0,0,0,0,0,0,0,0,43,127,186,232,467,478,714,694,536,299],"fuera_dC":[-28,-35,-38,-38,-39,-38,-37,-35,-34,-34,-34,-35,-39,-42,-44,-36,-18,-9,-5,-5,-5,-8,-13,-24,-39,-47,-51,-54,-58,-64,-67,-70,-74,-80,-87,-94,-99,-102,-105,-91,-64,-48,-38,-32,-30,-31,-37,-51,-81,-104,-116,-124,-129,-134,-138,-141,-143,-146,-145,-143,-140,-140,-138,-115,-67,-42,-32,-25,-20,-18,-17,-24,-42,-58,-70,-83,-97,-107,-112,-117,-122,-122,-122,-124,-122,-116,-107,-93,-73,-61,-50,-41,-31,-22,-16,-21,-41,-55,-69,-84,-94,-99,-102,-103,-104,-105,-105,-105,-106,-107,-104,-77,-39,-17,-6,1,5,8,8,-3,-32,-48,-55,-61,-64,-65,-66,-70,-74,-78,-81,-82,-81,-78,-75,-56,-26,-5,9,21,32,41,43,26,-4,-17,-21,-22,-24,-25,-26,-29,-33,-36,-38,-40,-41,-42,-43,-21,10,35,53,65,74,77,72,44,10,-5,-12,-16,-18,-19,-20,-21,-23,-26,-27,-28,-28,-29,-24,10,33,56,72,86,97,102,96,73,42,16,3,-3,-8,-11,-13,-15,-16,-18,-19,-19,-17,-15,-7,29,53,74,86,97,104,104,98,75,53,37,30,29,31,32,30,29,28,27,25,23,21,20,21,34,51,72,90,105,117,122,114,72,33,25,17,8,-1,-7,-9,-10,-10,-10,-9,-8,-6,-4,1,26,46,63,79,92,100,101,91,64,27,16,12,14,22,30,34,34,31,28,23,19,14,9,8,26,44,63,84,102,115,121,118,97,51,37,36,31,25,20,13,8,3,1,-3,-6,-9,-11,-5,23,47,79,106,129,141,144,136,118,98,78,60,35,10,-5,-14,-18,-15,-9,-6,0,3,7,13,36,67,98,121,136,141,137,126,105,62,32,17,5,-2,-5,-6,-6,-6,-4,-2,2,3,3,11,51,81,108,124,134,139,141,136,120,70,47,41,34,26,19,12,8,4,3,3,5,7,7,15,54,84,106,124,140,153,161,161,136,79,52,44,43,42,40,36,30,24,20,16,10,5,-1,5,35,61,88,109,129,140,144,138,112,81,69,64,59,54,49,46,45,45,48,51,48,41,35,34,48,80,116,139,149,151,150,141,120,88,48,26,16,18,20,15,9,4,4,3,0,-4,-7,0,24,49,76,94,108,119,128,131,120,72,46,36,30,27,23,20,16,15,11,9,8,10,13,23,55,86,115,134,145,152,156,155,141,104,82,67,42,21,11,5,1,-3,-7,-11,-14,-16,-20,-12,17,44,67,89,107,119,125,127,120,89,75,64,47,28,12,2,-3,-5,-6,-7,-7,-7,-8,2,33,50,57,60,70,79,79,76,67,44,22,11,-2,-12,-20,-22,-24,-26,-27,-27,-27,-26,-22,-14,9,28,43,56,66,71,74,72,63,21,-3,-5,-4,-6,-13,-22,-25,-21,-16,-17,-19,-19,-20,-13,9,31,49,64,74,79,81,77,59,30,15,7,2,3,5,4,1,-2,-5,-7,-8,-8,-8,3,35,58,76,93,109,118,124,124,113,71,55,50,38,27,20,17,14,10,7,5,6,6,8,20,53,76,101,119,132,141,145,144,134,92,65,63,64,62,57,51,44,38,32,29,25,20,18,26,48,67,90,126,161,183,193,193,173,122,84,65,47,32,25,27,26,20,18,16,16,18,18,28,66,94,111,125,135,142,145,144,137,110,87,84,80,69,58,45,33,23,19,22,22,22,23,33,78,115,141,156,166,173,174,167,151,111,70,54,42,34,36,40,38,37,36,35,37,41,43,49,65,90,119,143,162,173,179,179,167]},{"id":"utah-peor","lugar":"Desierto de Utah","que":"peor","mes":"2020-01","hora0":17,"placas_kW":{"resistencia":8.3,"bomba":5.6},"sol_W_kW":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,34,103,256,328,318,286,211,80,31,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,91,198,357,440,453,434,340,164,67,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,126,190,261,108,155,176,161,105,44,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,16,56,87,92,138,148,259,147,107,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,184,240,382,285,364,406,366,209,118,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,81,160,223,391,396,377,356,226,149,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,132,271,385,268,287,295,291,165,86,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,41,118,293,378,421,383,396,239,122,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,13,38,63,114,157,169,153,123,83,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,105,296,535,691,735,687,627,486,233,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,80,142,156,365,409,434,408,304,166,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,43,87,112,104,174,190,321,233,177,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,119,248,409,582,721,588,549,387,219,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,166,307,492,542,681,675,561,381,186,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,231,427,611,728,780,642,524,334,136,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,101,204,435,528,231,232,173,163,80,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,96,259,483,674,738,699,612,486,261,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,86,172,197,216,201,169,140,87,46,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,78,142,179,186,225,486,443,331,140,5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,25,65,104,92,75,60,81,41,16,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,19,35,61,73,72,60,46,20,3,0,0,0,0,0,0,0,0,0,0,0,0,0,2,75,138,108,184,458,258,300,206,78,5,0,0,0,0,0,0,0,0,0,0,0,0,0,3,77,194,171,170,478,429,538,350,143,5,0,0,0,0,0,0,0,0,0,0,0,0,0,3,57,125,160,209,230,142,207,119,177,12,0,0,0,0,0,0,0,0,0,0,0,0,0,3,100,251,210,333,198,229,233,270,137,24,0,0,0,0,0,0,0,0,0,0,0,0,0,3,46,122,228,388,305,221,254,188,95,14,0,0,0,0,0,0,0,0,0,0,0,0,0,4,160,391,549,743,708,681,615,507,289,39,0,0,0,0,0,0,0,0,0,0,0,0,0,4,256,446,579,653,612,579,422,217,98,13,0,0,0,0,0,0,0,0,0,0,0,0,0,5,120,235,209,310,635,714,600,490,306,63,0,0,0,0,0,0,0,0,0,0,0,0,0,4,145,407,542,687,799,745,667,507,212],"fuera_dC":[-64,-72,-77,-74,-70,-74,-79,-81,-84,-88,-89,-88,-82,-88,-86,-75,-53,-29,-6,8,12,12,6,-7,-26,-31,-32,-32,-28,-30,-34,-39,-45,-53,-62,-68,-73,-75,-77,-58,-22,6,20,26,29,27,18,-6,-36,-47,-55,-59,-63,-67,-71,-74,-76,-77,-77,-75,-73,-71,-70,-51,-16,11,29,41,49,52,43,21,5,-5,-18,-25,-25,-23,-21,-18,-17,-23,-35,-47,-56,-65,-71,-61,-38,-10,14,32,45,53,47,24,8,7,4,0,-4,-8,-13,-18,-24,-34,-45,-53,-59,-63,-65,-55,-33,-9,16,37,59,69,54,20,-8,-19,-27,-33,-38,-44,-48,-52,-55,-60,-64,-67,-68,-68,-71,-58,-25,2,19,28,33,35,31,5,-16,-24,-28,-29,-27,-27,-30,-32,-35,-36,-35,-35,-37,-42,-48,-44,-20,5,21,31,36,38,32,6,-15,-17,-20,-20,-18,-18,-22,-27,-27,-29,-33,-36,-39,-42,-44,-35,-14,17,49,68,75,70,47,19,-7,-20,-27,-29,-30,-33,-36,-35,-29,-26,-27,-29,-26,-30,-31,-28,-11,11,25,29,30,29,23,6,-7,-6,-5,-9,-17,-25,-32,-38,-43,-47,-51,-55,-64,-75,-83,-65,-43,-27,-15,-6,-1,2,-1,-18,-34,-31,-32,-38,-49,-62,-72,-78,-85,-87,-87,-87,-84,-79,-77,-63,-36,-7,17,33,42,41,31,9,-7,-13,-14,-15,-20,-28,-37,-46,-48,-51,-56,-60,-63,-64,-63,-50,-29,-12,1,11,20,26,27,9,-2,-2,-3,-5,-9,-13,-15,-18,-22,-25,-27,-28,-28,-37,-44,-26,6,30,46,58,68,72,59,24,-3,-8,-12,-15,-17,-20,-25,-30,-32,-34,-36,-38,-40,-41,-45,-30,-2,28,56,79,89,89,68,28,1,-5,-9,-14,-17,-18,-22,-28,-32,-35,-37,-41,-45,-51,-54,-35,-10,14,33,46,53,54,47,23,9,6,1,-3,-6,-7,-7,-4,-3,-3,-3,-4,-5,-5,-6,1,18,40,59,74,83,84,71,34,7,1,-6,-11,-15,-12,-6,-5,-3,-1,-3,-6,-11,-16,-14,-5,4,13,21,27,31,31,26,4,-26,-31,-32,-32,-33,-35,-42,-47,-52,-54,-55,-57,-58,-58,-57,-45,-25,-5,11,22,31,35,28,3,-22,-25,-23,-20,-20,-23,-26,-27,-31,-39,-46,-54,-60,-64,-65,-48,-30,-11,5,15,26,30,27,9,-9,-16,-19,-19,-18,-19,-22,-24,-27,-26,-29,-31,-38,-42,-43,-31,-19,-4,6,15,23,20,11,1,-6,-10,-13,-15,-15,-15,-19,-13,-9,-6,-6,-6,-2,-1,-9,-10,-1,15,37,54,63,65,57,33,18,16,10,-1,-6,-9,-11,-16,-15,-11,-11,-14,-15,-16,-16,-5,20,48,67,76,78,77,68,47,29,17,5,-4,-12,-16,-19,-20,-22,-22,-22,-22,-23,-25,-25,-2,21,42,60,73,81,84,75,41,22,19,13,5,-1,-4,-6,-9,-12,-12,-9,-6,-3,1,2,9,26,45,56,59,58,60,60,33,7,0,-2,-2,0,2,3,2,2,-2,-8,-12,-14,-17,-19,-1,23,42,53,62,68,70,64,31,5,-2,-7,-8,-2,4,7,6,4,3,5,5,4,1,-2,5,18,33,51,66,77,82,75,40,3,-3,2,9,11,12,14,12,9,5,3,5,3,-9,-11,10,31,48,61,66,67,62,54,32,-9,-23,-30,-33,-35,-36,-36,-37,-38,-38,-35,-32,-28,-25,-19,0,15,27,37,46,49,50,41,16,4,3,0,-2,-4,-5,-5,-1,3,1,-3,-7,-12,-15,-17,-9,-3,2,7,13,20,27,30,16,-13,-21,-23,-24,-27,-31,-35,-39,-43,-48,-50,-51,-47,-37,-28,-16,-7,6,29,48,58,63,59,33]},{"id":"cantabria-normal","lugar":"Cantabria","que":"normal","mes":"2022-12","hora0":24,"placas_kW":{"resistencia":8.4,"bomba":7.9},"sol_W_kW":[0,0,0,0,0,0,0,3,177,205,290,319,297,294,225,161,57,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,143,213,273,344,322,330,211,138,28,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,69,149,238,242,266,231,133,73,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,200,436,574,670,675,641,499,268,33,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,145,292,352,428,406,373,248,111,9,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,183,391,531,622,537,422,319,145,11,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,105,203,305,317,397,371,237,121,11,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,14,36,51,60,66,82,65,39,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,18,43,58,61,108,62,38,22,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,152,379,454,526,553,508,421,228,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,56,147,231,285,499,177,113,41,7,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,23,69,100,129,235,147,130,41,8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,33,69,112,130,123,103,77,45,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,73,185,330,395,429,404,289,182,21,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,34,68,133,176,132,114,72,30,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,174,301,292,453,99,108,139,117,23,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,217,458,591,677,672,633,467,239,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,101,219,315,375,387,483,212,77,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,7,23,38,54,66,74,48,17,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,20,53,79,99,89,71,51,20,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,65,180,232,272,246,123,103,97,11,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,78,128,147,107,97,58,48,24,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,21,66,88,113,112,94,69,32,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,90,355,534,646,646,592,447,242,26,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,59,189,300,402,434,381,269,119,14,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,94,205,344,398,400,347,57,160,46,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,76,246,372,438,443,443,312,176,21,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,122,218,288,262,193,88,64,33,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,11,33,55,68,69,54,50,35,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,15,35,91,121,95,97,83,42,4,0,0,0,0,0,0,0],"fuera_dC":[89,87,85,83,81,81,82,84,93,103,106,109,110,111,111,108,101,97,96,95,95,95,94,93,91,90,89,87,85,85,84,82,90,102,105,107,109,110,109,106,94,86,82,81,81,84,85,87,87,87,86,85,85,85,82,83,83,88,87,85,84,81,78,75,73,72,73,75,75,75,74,73,72,74,74,77,78,80,81,82,88,97,101,103,105,107,109,109,103,99,96,91,88,85,83,81,80,80,80,80,79,78,76,74,84,99,111,124,138,148,152,146,134,127,123,119,116,114,112,110,109,108,106,105,103,101,100,100,110,128,141,151,154,154,153,149,136,130,128,126,123,120,119,118,119,119,118,118,118,118,117,118,120,125,129,133,138,140,139,135,123,115,111,110,109,108,108,108,105,103,104,104,104,105,105,105,108,114,119,123,125,132,142,142,136,133,130,127,125,123,121,120,120,120,118,115,115,116,115,114,114,118,119,119,116,114,112,110,107,104,101,100,99,99,96,93,88,86,84,83,82,81,79,78,82,89,91,91,92,93,93,92,84,80,81,80,80,84,86,89,90,91,92,93,94,94,94,94,96,104,108,109,108,105,103,100,93,91,91,91,92,93,94,95,96,98,97,93,89,89,90,90,95,104,115,124,138,157,174,174,166,156,153,150,145,142,141,141,141,140,139,137,136,137,138,139,139,145,151,154,156,158,159,158,151,147,146,146,147,146,144,141,139,137,134,132,130,128,124,119,123,133,144,154,159,161,161,154,144,137,137,136,135,133,132,128,125,122,123,123,121,119,119,117,122,134,137,140,140,139,139,139,129,125,121,116,112,108,109,113,112,110,108,107,106,103,101,98,96,95,96,97,98,99,99,99,96,96,96,95,94,92,88,86,86,86,84,82,81,79,77,74,81,99,112,122,131,138,138,134,124,117,111,107,104,101,98,97,97,98,99,100,101,103,100,102,106,114,126,136,143,147,149,145,137,132,130,132,127,123,121,120,119,116,115,114,114,115,114,116,120,123,130,135,139,143,147,148,141,136,134,131,129,124,123,125,128,130,130,130,130,133,136,138,142,147,154,162,165,167,167,160,148,143,139,136,131,124,119,116,114,114,119,123,127,130,128,127,133,147,156,163,164,161,163,162,155,150,146,147,148,147,145,144,140,141,138,138,138,141,143,141,146,155,161,165,173,182,182,177,168,161,158,157,156,154,153,151,149,149,148,146,145,143,141,140,144,150,153,155,159,163,161,158,152,146,141,137,137,136,133,130,128,127,124,123,122,121,119,118,121,133,144,153,160,164,165,158,144,137,133,129,128,128,128,127,124,121,118,116,116,117,119,122,130,142,153,162,168,171,171,165,154,148,142,137,135,133,131,130,128,126,124,120,116,112,109,106,111,125,133,140,145,147,145,140,131,126,123,120,116,114,112,109,104,101,98,97,97,97,96,96,103,121,133,142,148,151,151,146,136,131,122,115,111,108,105,102,100,99,101,103,105,106,105,106,110,123,133,143,151,153,151,146,139,137,137,137,137,137,136,135,134,134,133,133,131,130,128,128,129,131,133,138,139,136,132,126,121,120,118,117,119,121,123,126,128,132,141,150,155,154,154,154,155,158,161,164,169,171,169,166,160,155,153,151,149,146,145,145]},{"id":"cantabria-peor","lugar":"Cantabria","que":"peor","mes":"2018-01","hora0":24,"placas_kW":{"resistencia":8.4,"bomba":7.9},"sol_W_kW":[0,0,0,0,0,0,0,0,96,166,200,113,121,102,67,36,7,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,46,122,105,192,112,341,258,131,14,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,75,137,204,317,229,152,69,31,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,54,165,327,485,641,187,120,64,11,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,13,50,76,111,84,74,53,31,7,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,12,27,33,36,30,23,14,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,27,58,98,118,57,58,39,21,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,59,122,208,267,238,163,119,64,19,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,49,91,93,115,94,61,18,58,26,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,110,230,273,232,161,35,56,55,23,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,27,63,71,98,93,64,58,42,14,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,100,275,398,458,418,288,196,109,27,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,15,47,54,46,64,26,27,16,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,36,112,183,158,173,156,134,70,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,43,112,166,184,150,81,69,35,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,98,167,291,344,346,353,338,181,59,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,88,191,248,301,491,419,398,232,128,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,103,262,354,366,467,366,273,160,45,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,132,205,221,256,323,156,275,147,52,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,22,82,120,156,147,160,107,73,21,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,98,207,293,417,504,521,412,314,135,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,93,213,309,403,356,188,145,83,30,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,50,127,243,394,271,171,156,176,82,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,186,406,612,706,745,695,540,338,87,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,25,16,57,52,57,48,29,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,62,186,272,302,295,217,192,108,62,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,86,208,322,294,276,444,368,178,90,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,211,422,591,684,698,696,561,380,165,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,177,402,555,691,654,601,520,370,167,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,86,202,328,469,589,475,378,270,118,0,0,0,0,0,0,0],"fuera_dC":[98,95,93,91,91,88,87,93,105,119,129,140,148,144,137,133,129,126,123,121,120,119,116,115,116,119,119,118,119,126,129,133,139,146,150,151,152,158,159,155,149,146,144,144,144,145,147,149,149,148,148,150,151,151,151,151,153,159,163,165,165,165,164,162,152,149,150,149,146,145,145,145,145,145,145,142,138,134,130,127,131,143,151,156,160,162,163,159,149,143,139,135,132,129,127,127,128,128,126,125,123,123,121,119,119,119,119,118,114,109,105,103,101,99,98,96,94,91,88,86,83,81,78,77,75,74,74,74,74,76,75,74,72,71,69,67,64,63,63,64,66,69,71,72,73,73,73,73,71,72,75,77,78,81,85,90,93,95,97,97,94,93,93,90,85,82,80,78,78,79,81,83,85,87,89,90,91,96,103,105,106,106,106,104,100,100,101,101,101,99,97,92,86,80,73,68,65,62,59,57,61,68,77,83,87,89,88,93,98,96,94,92,89,89,89,90,89,86,86,84,84,84,82,77,83,96,103,108,111,111,108,107,107,98,95,93,90,88,87,85,83,82,82,82,81,81,79,78,80,82,83,85,89,90,92,94,97,100,103,104,103,98,98,96,92,91,89,88,88,86,85,85,89,98,102,105,108,111,113,109,104,99,96,91,86,83,80,78,76,74,72,73,73,73,73,73,80,86,89,94,95,91,83,76,71,71,76,83,90,94,93,91,90,88,88,87,86,86,85,86,87,89,91,92,92,91,88,87,86,86,87,88,88,89,89,89,89,87,84,83,82,80,76,72,77,88,98,109,115,116,111,106,104,105,108,111,113,115,118,120,120,119,120,121,121,121,120,119,122,127,131,138,144,148,149,145,139,135,134,133,129,127,125,122,119,114,112,109,109,110,109,108,107,107,109,112,112,111,110,108,101,94,94,92,90,86,85,83,81,79,77,75,74,74,74,75,84,101,109,114,118,119,118,114,105,96,96,96,96,98,101,102,102,102,103,105,106,107,106,104,106,109,112,113,114,114,113,111,107,104,104,103,106,106,104,100,94,93,90,89,89,93,96,104,115,125,131,133,133,134,134,134,134,134,134,134,133,132,130,129,128,128,127,127,127,127,126,126,127,129,133,136,140,141,139,136,131,124,122,121,121,121,121,120,119,118,116,111,104,98,94,93,104,117,127,137,142,143,141,136,129,125,124,123,123,122,122,122,122,122,123,124,124,123,122,122,124,130,135,140,141,141,141,139,129,116,111,108,104,102,101,100,100,100,100,98,97,96,93,92,101,113,123,137,146,149,149,146,136,125,121,117,112,109,106,103,100,99,100,102,102,101,99,100,101,101,97,94,92,89,87,84,84,86,87,88,88,88,87,85,84,83,85,87,90,92,91,90,90,91,90,91,93,95,96,98,97,95,95,95,95,93,91,89,88,86,84,83,84,80,82,82,87,94,98,100,101,100,100,98,92,84,82,83,82,81,81,81,81,81,80,78,76,73,71,69,76,88,94,101,106,110,112,111,101,88,84,81,79,79,81,83,84,84,85,85,86,87,89,88,95,109,113,116,118,119,118,115,106,96,92,89,88,88,89,90,91,89,86,81,75,69,65,64,75,85,93,98,103,105,103,100,94,84,83,82,81,79,78,75]},{"id":"colonia-normal","lugar":"Colonia","que":"normal","mes":"2016-01","hora0":24,"placas_kW":{"resistencia":21,"bomba":14.9},"sol_W_kW":[0,0,0,0,0,0,0,0,63,98,95,257,248,245,85,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,12,24,42,40,45,47,24,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,40,102,108,121,96,52,25,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,29,70,83,158,130,190,89,13,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,92,185,213,253,169,170,76,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,52,121,182,163,132,111,54,9,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,47,46,38,20,10,82,79,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,258,467,612,564,631,529,300,56,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,149,338,393,407,313,295,164,37,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,140,349,422,472,339,202,91,14,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,17,38,25,72,91,63,30,6,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,73,108,218,251,233,201,99,19,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,50,105,160,210,216,157,85,15,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,20,54,63,34,37,17,48,20,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,17,34,48,58,62,51,37,9,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,56,121,166,120,192,172,149,39,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,159,274,288,293,298,117,176,53,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,203,341,386,485,520,333,154,39,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,179,316,399,493,557,436,306,87,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,7,54,109,131,152,64,49,35,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,7,60,112,181,276,227,92,166,53,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,23,224,442,574,564,521,374,205,48,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,27,71,100,100,77,186,150,58,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,6,49,114,218,161,159,144,86,27,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,121,305,420,587,654,579,397,166,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,8,47,98,127,325,325,101,124,42,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,21,48,71,87,92,76,45,18,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,12,90,283,366,477,382,389,282,75,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,37,203,272,302,248,194,138,80,31,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,20,14,26,30,19,12,14,8,0,0,0,0,0,0,0,0],"fuera_dC":[31,30,31,33,35,37,40,43,49,58,64,71,74,73,68,57,55,50,45,42,40,40,38,37,35,33,31,29,26,24,22,20,21,23,26,31,35,34,31,27,25,26,27,28,28,30,32,33,37,41,42,43,44,46,47,46,48,56,64,71,71,66,57,47,42,38,35,35,35,35,33,28,24,22,21,18,15,16,25,33,44,53,62,68,66,57,44,38,41,45,45,43,38,30,27,28,31,32,30,29,28,27,27,27,33,41,52,63,69,70,59,44,41,41,41,39,39,38,35,32,28,25,22,19,16,13,11,11,23,42,52,62,69,69,56,41,33,29,27,25,22,19,15,14,14,13,12,14,21,21,22,22,25,30,34,39,45,43,36,32,39,53,57,53,51,47,42,37,32,28,26,23,20,16,12,6,15,28,45,59,67,67,50,20,9,5,-1,-6,-8,-8,-8,-7,-6,-4,-2,0,3,3,0,-2,7,24,41,56,61,58,48,35,33,33,35,35,37,40,41,42,45,48,52,56,58,54,52,53,55,59,66,72,75,76,67,53,47,46,45,42,39,38,31,28,22,15,10,12,13,17,23,24,37,47,44,39,36,35,37,32,30,40,43,45,43,40,43,48,49,47,45,40,37,32,23,22,29,40,48,53,57,59,55,43,38,36,35,36,37,38,40,42,42,42,41,42,45,42,39,36,37,43,52,57,58,54,47,41,35,31,29,24,14,5,-1,-4,-4,-3,0,3,3,3,6,8,10,16,25,29,28,26,23,15,7,7,11,17,20,19,14,10,6,8,14,18,20,19,17,12,11,13,15,18,21,22,20,10,4,1,-3,-6,-7,-5,-4,-5,-6,-7,-9,-10,-10,-11,-10,-6,6,18,26,28,27,25,22,13,4,-3,-6,-5,-4,-4,-5,-6,-7,-9,-12,-17,-23,-26,-30,-33,-23,-10,-2,2,4,2,-5,-18,-23,-24,-26,-25,-28,-36,-43,-50,-54,-57,-59,-62,-64,-66,-67,-66,-53,-29,-13,-6,-3,-4,-13,-38,-45,-42,-42,-46,-48,-48,-49,-50,-51,-52,-56,-59,-61,-62,-64,-68,-60,-43,-31,-22,-15,-13,-19,-38,-51,-56,-57,-59,-60,-60,-59,-59,-57,-54,-52,-50,-48,-46,-44,-41,-33,-24,-14,-4,3,5,2,-4,-8,-10,-10,-11,-11,-11,-11,-12,-13,-14,-12,-10,-12,-16,-22,-24,-12,4,16,24,27,26,16,-4,-15,-20,-23,-24,-28,-32,-37,-40,-42,-45,-47,-50,-54,-58,-59,-59,-47,-29,-12,1,7,10,6,-3,-9,-10,-10,-7,1,7,14,17,18,19,21,21,20,20,19,19,21,25,30,34,36,35,32,28,25,24,25,24,20,9,3,-1,1,6,6,6,9,10,12,16,21,27,34,37,39,41,43,40,38,41,44,47,45,44,45,47,48,48,50,48,40,35,35,41,56,67,80,93,102,101,90,71,59,52,47,44,47,52,57,62,67,65,59,53,57,60,60,61,69,77,89,98,103,101,94,82,69,64,64,66,70,75,79,81,83,84,85,84,83,83,84,85,88,93,98,102,105,107,105,100,97,97,98,97,97,95,94,94,94,94,88,74,62,58,56,53,57,63,71,76,77,75,66,44,29,25,22,15,8,2,1,-1,-3,-3,-1,2,6,10,13,18,33,51,69,85,93,92,84,78,74,71,68,65,64,64,65,66,67,67,68,68,68,68,68,69,70,71,71,68,61,52,44,39,38,39,38,34,26,22,22,23]},{"id":"colonia-peor","lugar":"Colonia","que":"peor","mes":"2017-12","hora0":24,"placas_kW":{"resistencia":21,"bomba":14.9},"sol_W_kW":[0,0,0,0,0,0,0,24,121,226,272,339,262,240,134,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,46,89,174,240,213,89,43,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,17,37,44,17,75,70,27,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,53,102,109,93,175,144,85,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,13,100,192,67,271,220,34,33,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,38,63,67,64,55,227,126,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,10,54,80,144,203,135,72,52,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,13,114,156,170,155,153,120,62,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,11,98,127,142,55,37,31,92,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,5,40,40,30,18,24,24,16,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,3,3,18,33,13,19,12,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,102,156,198,133,188,158,96,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,3,44,76,18,24,13,26,13,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,61,66,47,25,67,59,40,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,90,129,82,98,121,165,90,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,79,62,200,190,190,159,74,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,81,167,99,79,89,161,99,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,78,35,43,72,48,33,62,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,15,35,47,53,64,55,26,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,95,170,240,194,182,218,101,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,13,22,47,33,22,15,13,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,18,45,89,90,153,139,87,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,36,65,50,46,26,15,43,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,153,243,63,50,66,225,126,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,86,58,293,242,267,80,138,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,25,86,144,220,229,162,74,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,9,16,45,48,69,116,72,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,40,117,175,139,202,188,111,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,134,207,93,53,17,34,18,3,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,30,47,47,84,70,50,62,4,0,0,0,0,0,0,0,0],"fuera_dC":[4,4,-2,-8,-12,-16,-19,-21,-6,6,19,28,32,30,20,6,3,-2,-10,-18,-22,-23,-20,-16,-14,-15,-15,-18,-21,-24,-24,-24,-19,-11,-6,-2,1,4,-1,-13,-17,-20,-23,-27,-30,-31,-30,-26,-21,-19,-17,-16,-14,-12,-9,-8,-5,-1,3,6,8,8,5,3,3,3,4,6,8,11,13,14,15,14,12,13,13,15,16,15,16,20,30,39,48,51,44,35,33,32,30,30,28,27,26,26,25,24,25,25,23,25,28,31,34,41,48,54,56,54,48,41,38,37,37,37,37,34,34,34,34,34,34,34,34,34,34,35,40,48,57,65,69,69,64,55,49,46,40,30,23,17,10,5,1,-2,-5,-7,-8,-11,-16,-20,-12,3,20,33,42,43,40,40,42,46,47,43,45,48,50,48,45,41,34,28,24,21,17,14,15,19,24,23,14,13,16,13,8,3,-2,-7,-9,-4,-2,-1,-2,-3,-5,-9,-18,-25,-27,-23,-15,-6,0,4,6,7,7,3,-2,-6,-8,-7,-4,-4,-3,-2,0,-3,-9,-11,-9,-11,-12,-9,-4,-2,-2,-2,-2,6,29,40,41,42,42,43,43,42,37,30,21,11,2,1,-2,-3,-1,4,11,11,12,17,23,25,27,31,36,39,40,42,42,35,26,16,8,1,-2,0,1,1,-1,-2,2,9,15,19,20,19,14,10,6,2,-2,-5,-7,-13,-18,-20,-21,-20,-14,-8,-4,-1,2,6,12,18,21,23,27,28,27,25,25,25,27,32,35,38,41,34,36,33,27,17,21,21,19,20,25,32,35,35,38,37,32,27,25,19,12,8,9,12,14,17,19,19,17,15,13,11,10,8,15,23,30,36,39,39,29,16,15,16,17,19,17,14,9,2,-5,-7,-4,2,6,5,5,6,10,15,22,28,32,32,30,25,23,20,19,17,16,16,15,14,13,10,8,6,5,6,5,5,6,8,11,15,18,19,18,13,15,15,14,11,8,6,5,4,4,5,9,12,15,17,18,20,22,23,23,26,27,28,26,21,19,16,13,9,4,1,0,3,6,6,7,8,8,10,13,15,19,23,27,32,36,38,36,32,29,27,26,26,26,27,28,28,27,26,26,27,28,28,28,28,31,37,41,46,49,51,48,45,44,43,45,48,49,49,49,51,52,53,53,53,55,57,58,59,60,62,65,68,71,72,71,66,62,58,55,52,52,53,54,56,58,61,63,64,65,65,66,65,66,70,76,80,82,82,76,67,63,61,63,63,62,60,56,55,60,66,69,71,71,71,70,69,70,72,74,74,76,78,78,78,78,79,79,79,79,78,78,77,77,77,76,76,77,77,76,76,78,82,85,87,88,88,86,83,81,78,76,72,68,68,69,70,70,70,69,69,70,70,69,67,65,67,70,73,72,68,59,45,37,32,26,20,15,9,6,6,13,22,25,24,22,24,35,46,45,47,55,63,67,63,56,46,44,42,39,35,30,31,35,36,35,33,32,31,31,31,32,34,35,35,40,47,51,50,41,24,18,17,18,19,21,24,28,27,23,20,18,16,16,17,17,17,17,19,23,29,31,29,23,16,16,15,15,15,13,11,9,4,-3,-11,-15,-19,-22,-24,-25,-23,-14,1,15,25,28,25,20,13,13,15,19,27,34,35,35,31,24,19,19,19,19,19,20,21,29,50,81,107,110,108,105,102,103,105,108,105,96,92,87,84]}],ELEGIDO_HABITAT={"umbral_pct":70,"techo_C":26}
// genesis.habitat/v1, propuesta. Lo que B entrega y A dibuja. Todo sale del motor: la vista no calcula nada.
const ContratoHabitat=(()=>{
const nodo=typeof module==='object',H=nodo?require('./modelo'):Habitat,M=nodo?require('./muestra.json'):MUESTRA_HABITAT,ELEGIDO=nodo?require('./resumen.json').elegido:ELEGIDO_HABITAT
const FORMATO='genesis.habitat',CONTRATO='v1',ROTULO='Simulación con supuestos. Nadie vive ahí: no sirve para decidir sobre personas.'
const SACRIFICIOS=Object.freeze({nada:{texto:'Nada, todo encendido',estrategia:'referencia',p:{}},aparatos:{texto:'Apagar aparatos',estrategia:'reserva',p:{consignaBaja_C:20}},temperatura:{texto:'Bajar la calefacción a 16 °C',estrategia:'reserva',p:{cortaResto_pct:0}},ambos:{texto:'Las dos cosas',estrategia:'reserva',p:{}}})
const CALOR=Object.freeze({resistencia:{texto:'Estufa eléctrica',cop:1},bomba:{texto:'Bomba de calor',cop:3}})
const SERIES=Object.freeze({hora:'h',bateria_kWh:'kWh',T_C:'°C',fuera_C:'°C',generacion_kWh:'kWh',esencial_kWh:'kWh',esencialFalta_kWh:'kWh',resto_kWh:'kWh',restoFalta_kWh:'kWh',calefactor_kWh:'kWh',vertido_kWh:'kWh',perdidaBateria_kWh:'kWh',fuga_kWh:'kWh',racionado_h:'h',fallo_h:'h'})
const EVIDENCIA=Object.freeze({clima:'satélite y reanálisis, NASA POWER v10',inversor_W:'medido: mediana de 768 modelos',bateria:'motor contrastado con 110 cortes reales mientras no se vacía; capacidad supuesta',temperatura:'calculada con una sola masa. En una casa medida, una masa así ajustada se equivoca cerca de 1 °C en un día',consumos:'supuestos',placas:'supuestas, dimensionadas con inviernos anteriores',recinto:'supuesto'})
const NO_MODELADO=Object.freeze(['personas','aire y CO₂','humedad','agua','calor corporal','sol por ventanas','averías'])
// El volumen solo sirve para dibujar: el cálculo usa la pérdida y la inercia, no los m³.
const RECINTO=Object.freeze({superficie_m2:40,altura_m:2.5,volumen_m3:100,nota:'El volumen es para dibujarlo. El cálculo no lo usa.'})
const LECTURA='hora: horas desde el inicio, al acabar cada tramo (1 a 720). bateria_kWh y T_C: valor en ese instante. El resto: total de la hora que acaba; fuera_C, su media. El instante 0 está en inicio.'
const exigir=(ok,m)=>{if(!ok)throw Error('genesis.habitat/v1: '+m)},fin=x=>typeof x==='number'&&Number.isFinite(x)
function correr({mes='colonia-normal',sacrificio='temperatura',calor='resistencia'}={}){
  const m=M.find(x=>x.id===mes);exigir(m,'mes desconocido '+mes);exigir(Object.hasOwn(SACRIFICIOS,sacrificio),'sacrificio desconocido');exigir(Object.hasOwn(CALOR,calor),'calor desconocido')
  const clima=m.sol_W_kW.map((g,i)=>[g/1000,m.fuera_dC[i]/10]),s=SACRIFICIOS[sacrificio],entrada={...H.BASE,...ELEGIDO,placas_kW:m.placas_kW[calor],cop:CALOR[calor].cop,...s.p},{serie,residuo,version,estrategia,...resumen}=H.simular(entrada,clima,{estrategia:s.estrategia,hora0:m.hora0,guardar:true})
  return {formato:FORMATO,contrato:CONTRATO,rotulo:ROTULO,motor:version,caso:{mes,lugar:m.lugar,que:m.que,empieza:m.mes+'-01T00:00:00Z',sacrificio,calor,estrategia},entrada:{...entrada,recinto:{...RECINTO}},inicio:{hora:0,fecha:m.mes+'-01T00:00:00Z',bateria_kWh:entrada.bateria_kWh*entrada.inicial_pct/100,T_C:entrada.T0_C},lectura:LECTURA,unidades:{...SERIES},paso_s:3600,series:Object.fromEntries(Object.keys(SERIES).map(k=>[k,serie.map(x=>k==='hora'?x.hora+1:x[k])])),resumen:{...resumen,sinFallo:resumen.horasFallo===0},balance:residuo,estado:resumen.horasFallo>0?'con fallos':'sin fallos',referencia_C:entrada.referencia_C,evidencia:{...EVIDENCIA},noModelado:[...NO_MODELADO],limites:['30 días de simulación, no una garantía','15 °C es una raya para contar horas, no un límite de salud','La bomba de calor da siempre 3 por 1, sin perder con el frío'],protocolo:'investigacion/PROTOCOLO_G12.md, partes 1, 3 y 4'}}
// Mismo clima y mismas máquinas: la alternativa y su referencia.
function comparar(o={}){const caso=correr(o),control=correr({...o,sacrificio:'nada'});return {caso,control}}
function validar(c){exigir(c?.formato===FORMATO&&c.contrato===CONTRATO,'formato o versión');exigir(c.rotulo===ROTULO,'falta el rótulo');exigir(c.noModelado?.includes('personas'),'falta lo que no se modela');const n=c.series?.hora?.length;exigir(n>0,'series vacías');for(const k of Object.keys(SERIES)){exigir(c.series[k]?.length===n&&c.series[k].every(fin),'serie '+k);exigir(c.unidades[k]===SERIES[k],'unidad de '+k)}
  const s=c.series,suma=k=>s[k].reduce((a,b)=>a+b,0),cap=c.entrada.bateria_kWh,ini=cap*c.entrada.inicial_pct/100;s.hora.forEach((h,i)=>{exigir(h===i+1,'hora no consecutiva');exigir(s.bateria_kWh[i]>=-1e-9&&s.bateria_kWh[i]<=cap+1e-9,'batería fuera de rango');exigir(s.esencialFalta_kWh[i]<=s.esencial_kWh[i]+1e-9&&s.restoFalta_kWh[i]<=s.resto_kWh[i]+1e-9,'falta más de lo pedido')})
  // El balance se rehace con las series, sin fiarse del motor.
  const usado=suma('esencial_kWh')-suma('esencialFalta_kWh')+suma('resto_kWh')-suma('restoFalta_kWh')+suma('calefactor_kWh'),e=ini+suma('generacion_kWh')-s.bateria_kWh[n-1]-usado-suma('vertido_kWh')-suma('perdidaBateria_kWh'),q=usado+suma('calefactor_kWh')*(c.entrada.cop-1)-suma('fuga_kWh')-c.entrada.C_J_K*(s.T_C[n-1]-c.entrada.T0_C)/3.6e6
  exigir(Math.abs(e)<1e-6*Math.max(1,usado),'el balance eléctrico no cuadra');exigir(Math.abs(q)<1e-6*Math.max(1,usado),'el balance de calor no cuadra');exigir(Math.abs(suma('fallo_h')-c.resumen.horasFallo)<1e-6,'las horas de fallo no cuadran');const p=s.fallo_h.findIndex(x=>x>0),f=c.resumen.primerFallo_h;exigir(p<0?f===null&&c.resumen.sinFallo===true:c.resumen.sinFallo===false&&fin(f)&&f>=p-1e-9&&f<=p+1+1e-9,'la hora del primer fallo no cuadra');exigir(c.inicio?.hora===0&&Math.abs(c.inicio.bateria_kWh-ini)<1e-9&&c.inicio.T_C===c.entrada.T0_C&&Number.isFinite(Date.parse(c.inicio.fecha)),'estado inicial');return true}
// A unidades del Sistema Internacional: energía en J, temperatura en K, tiempo en s.
const enSI=c=>({...c,unidades:Object.fromEntries(Object.entries(SERIES).map(([k,u])=>[k,{kWh:'J','°C':'K',h:'s'}[u]])),series:Object.fromEntries(Object.entries(c.series).map(([k,v])=>[k,v.map(SERIES[k]==='kWh'?x=>x*3.6e6:SERIES[k]==='°C'?x=>x+273.15:x=>x*3600)]))})
return Object.freeze({FORMATO,CONTRATO,ROTULO,SACRIFICIOS,CALOR,SERIES,MESES:M.map(({id,lugar,que,mes})=>({id,lugar,que,mes})),correr,comparar,validar,enSI})
})()
if(typeof module==='object'){module.exports=ContratoHabitat;if(require.main===module){const [mes,sacrificio,calor]=process.argv.slice(2),{caso,control}=ContratoHabitat.comparar({...(mes&&{mes}),...(sacrificio&&{sacrificio}),...(calor&&{calor})});for(const c of [caso,control]){ContratoHabitat.validar(c);console.log(c.caso.lugar+', '+c.caso.empieza.slice(0,7)+' · '+ContratoHabitat.SACRIFICIOS[c.caso.sacrificio].texto+' · '+c.resumen.horasFallo+' h de fallo de '+c.resumen.horas+', mínima '+c.resumen.T_min_C.toFixed(1)+' °C, resto sin servir '+c.resumen.restoFalta_kWh.toFixed(0)+' kWh')}console.log(ContratoHabitat.ROTULO)}}
return ContratoHabitat})()
