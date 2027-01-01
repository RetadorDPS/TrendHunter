'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano. Motores de termica/ y energia/ sin modificar.
const AcopleGenesis=(()=>{const module=undefined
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
// Electricidad limitada y depósito de agua, paso a paso. Aislado: no lo usa el equipo autónomo ni el mundo.
// Protocolo y criterios en PROTOCOLO_G09.md. Energía en J por dentro; kWh solo al llamar a energia/modelo.js.
const Acople=(()=>{
const nodo=typeof module==='object',M=nodo?require('../termica/modelo'):Termica,{simularBalance}=nodo?require('../energia/modelo'):EnergiaBalance
const VERSION='acople-1.0',J=3600000,CONTROLES=['termostato','excedente','apagado']
const CONTROL=Object.freeze({tipo:'termostato',enciende_K:M.KELVIN+51,apaga_K:M.KELVIN+55,tope_K:M.KELVIN+65,minimo_K:M.KELVIN+50})
// Casa de referencia de PROTOCOLO_G09.md. Supuestos, no medidas.
const CASA=Object.freeze({bateria:Object.freeze({capacidad:24.1,potencia:3,inicial:90,eficiencia:95}),deposito:Object.freeze({...M.BASE,puentes_W_K:1.1}),calentador_W:1500,dt_s:300})
// Tres días de enero del año típico PVGIS (45° N, 8° E), desde el día 5: cambios = {aislante, bateria, horario}.
const ENERO_W_M2=Object.freeze([0,0,0,0,0,0,0,0,38,85,39,89,32,47,38,22,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,45,65,60,144,63,32,31,8,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,11,21,93,42,44,57,55,22,0,0,0,0,0,0,0,0])
function ejemplo({aislante=false,bateria=false,horario=false}={}){
  const horas=ENERO_W_M2.map((g,i)=>[g*25*.16/1000,i%24>=8&&i%24<20?1.1:.65])
  return {procedencia:'simulación con supuestos, sin validar',...simular({...CASA,horas,guardar:true,deposito:{...CASA.deposito,e_m:aislante?.1:.05},bateria:{...CASA.bateria,capacidad:CASA.bateria.capacidad*(bateria?1.2:1)},control:{tipo:horario?'excedente':'termostato'}})}
}
// horas: [generación, consumo de fondo] en kWh por hora, repartidos por igual dentro de la hora.
function simular({horas,bateria,deposito,calentador_W,control={},dt_s=300,guardar=false}){
  const k={...CONTROL,...control};if(!CONTROLES.includes(k.tipo))throw Error('Control desconocido')
  if(!(k.enciende_K<k.apaga_K&&k.apaga_K<=k.tope_K))throw Error('Banda incoherente')
  if(!Number.isInteger(3600/dt_s)||dt_s<1)throw Error('El paso debe dividir una hora')
  if(!(Number.isFinite(calentador_W)&&calentador_W>=0&&calentador_W<=1e6))throw Error('Calentador fuera de intervalo')
  if(!Array.isArray(horas)||!horas.length||horas.length>8760)throw Error('Se necesitan de 1 a 8760 horas')
  const p=M.validar(deposito),d=M.derivar(p),UA=d.UA_W_K,C=d.C_J_K,n=3600/dt_s,x=UA*dt_s/C,phi=x?-Math.expm1(-x)/x:1
  let T=p.T0_K,B=bateria.capacidad*bateria.inicial/100,on=false
  const B0=B,r={version:VERSION,bajo_s:0,casa_J:0,casaFalta_J:0,calorPedido_J:0,calor_J:0,perdida_J:0,generacion_J:0,vertido_J:0,perdidaBateria_J:0,T_min_K:T,serie:[]}
  for(let h=0;h<horas.length;h++)for(let s=0;s<n;s++){
    const g=horas[h][0]/n,f=horas[h][1]/n,T0=T,B1=B
    // Decisión con lo que se sabe ahora: temperatura y generación de este instante.
    if(T<k.enciende_K)on=true;else if(T>=k.apaga_K)on=false
    const sobra=Math.max(0,g-f)*J,hasta=tope=>Math.max(0,C*(tope-T)/phi+UA*(T-p.Tamb_K)*dt_s) // energía que deja el agua en el tope al acabar el paso
    let pide=0;if(k.tipo!=='apagado'){if(on)pide=Math.min(calentador_W*dt_s,hasta(k.apaga_K));if(k.tipo==='excedente'&&sobra>0)pide=Math.max(pide,Math.min(calentador_W*dt_s,hasta(k.tope_K),sobra))}
    const e=simularBalance({capacidad:bateria.capacidad,potencia:bateria.potencia/n,inicial:bateria.capacidad?Math.min(100,100*B/bateria.capacidad):0,eficiencia:bateria.eficiencia,fuente:'paso de acople',horas:[[g,f+pide/J]]},1,false)
    // La casa va primero: lo que falta se descuenta antes del calentador.
    const falta=e.deficit*J,calor=Math.max(0,pide-falta),casaFalta=Math.max(0,falta-pide)
    B=e.final;T=M.exacta(T0,p.Tamb_K,UA,C,calor/dt_s,dt_s);const q=M.perdidaExacta(T0,p.Tamb_K,UA,C,calor/dt_s,dt_s)
    if(!(T>=M.DOMINIO.min_K&&T<=M.DOMINIO.max_K))throw Error('Temperatura fuera de dominio')
    const u=k.minimo_K;if(T0<u&&T<u)r.bajo_s+=dt_s;else if(T0<u||T<u)r.bajo_s+=dt_s*(u-Math.min(T0,T))/Math.abs(T-T0)
    r.casa_J+=f*J;r.casaFalta_J+=casaFalta;r.calorPedido_J+=pide;r.calor_J+=calor;r.perdida_J+=q;r.generacion_J+=g*J;r.vertido_J+=e.vertido*J;r.perdidaBateria_J+=e.perdidas*J;r.T_min_K=Math.min(r.T_min_K,T)
    if(guardar)r.serie.push({t_s:(h*n+s)*dt_s,dt_s,T0_K:T0,T_K:T,bateria0_J:B1*J,bateria_J:B*J,generacion_J:g*J,casa_J:f*J,casaFalta_J:casaFalta,pedida_J:pide,recibida_J:calor,perdida_J:q,vertido_J:e.vertido*J})
  }
  r.T_final_K=T;r.bateria_J=B*J
  const e=B0*J+r.generacion_J-B*J-(r.casa_J-r.casaFalta_J)-r.calor_J-r.vertido_J-r.perdidaBateria_J,t=r.calor_J-r.perdida_J-C*(T-p.T0_K)
  r.residuo={electrico:Math.abs(e)/Math.max(1,B0*J+r.generacion_J+r.casa_J),termico:Math.abs(t)/Math.max(1,C,r.calor_J,Math.abs(r.perdida_J))}
  if(r.residuo.electrico>1e-9||r.residuo.termico>1e-9)throw Error('Balance incoherente')
  return r
}
return {VERSION,CONTROL,CASA,ejemplo,simular}
})()
if(typeof module==='object')module.exports=Acople
return Acople})()
