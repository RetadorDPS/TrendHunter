'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano.
const FugaGenesis=(()=>{const module=undefined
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
const CSS_PANEL=`:host{all:initial;display:block;color:var(--texto,#e9f2f4);font:15px/1.45 "Segoe UI",Roboto,system-ui,sans-serif;font-variant-numeric:tabular-nums;--ref:#e76624;--pru:#338ced;container-type:inline-size}
*{box-sizing:border-box}[hidden]{display:none!important}h2{font-size:20px;line-height:1.2;margin:0 0 6px}h3{font-size:15px;margin:22px 0 8px}p{margin:6px 0;color:var(--suave,#a5bfc7);overflow-wrap:anywhere}p strong,li strong{color:var(--texto,#e9f2f4)}.fino{font-size:13px}
button,select,input[type=number],input[type=text]{font:inherit;color:var(--texto,#e9f2f4);background:var(--alto,#173642);border:1px solid var(--linea,#2a4b58);border-radius:7px;padding:8px 12px;min-height:44px;max-width:100%}button{cursor:pointer;text-align:left}button:disabled{opacity:.45;cursor:default}button:hover:enabled{border-color:var(--suave,#a5bfc7)}:focus-visible{outline:2px solid var(--acento,#ffb454);outline-offset:2px}
button[aria-pressed=true],button[aria-selected=true]{background:#e9f2f4;color:#0c1f29;border-color:#e9f2f4}.pri{background:var(--acento,#ffb454);border-color:var(--acento,#ffb454);color:#1d1606;font-weight:650;text-align:center}.ancho{width:100%}
.fila{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.col{display:grid;gap:7px}.campo{display:grid;grid-template-columns:1fr 84px;gap:2px 10px;align-items:center;margin:8px 0}.campo span{grid-column:1/-1;font-size:14px}.campo input{min-width:0}.campo input[type=number]{padding:6px 8px;text-align:right}input[type=range]{width:100%;height:44px;margin:0;accent-color:var(--acento,#ffb454)}.corto{grid-template-columns:1fr 110px}.corto span{grid-column:auto}
.caja{border:1px solid var(--linea,#2a4b58);border-radius:9px;padding:10px 12px;background:var(--alto,#173642);margin:8px 0}.caja p:first-child{margin-top:0}.caja p:last-child{margin-bottom:0}.chip{display:inline-block;border-radius:99px;padding:1px 9px;font-size:13px;border:1px solid var(--suave,#a5bfc7);color:var(--texto,#e9f2f4);white-space:nowrap}.ok{border-color:var(--bien,#5fe3ba)}.no{border-color:var(--mal,#ff9377)}.duda{border-color:var(--acento,#ffb454)}
.avance{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin:8px 0}.avance i{height:10px;border-radius:3px;background:var(--linea,#2a4b58)}.avance .ok{background:var(--bien,#5fe3ba)}.avance .no{background:var(--mal,#ff9377)}.avance .duda{background:var(--acento,#ffb454)}
.error{color:var(--mal,#ff9377);font-weight:600}.error:empty{display:none}details{border-top:1px solid var(--linea,#2a4b58);padding:4px 0}summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}summary::before{content:"▸";color:var(--suave,#a5bfc7)}details[open]>summary::before{content:"▾"}
table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:right;padding:6px 0 6px 8px;border-bottom:1px solid var(--linea,#2a4b58);font-weight:400}th:first-child,td:first-child{text-align:left;padding-left:0;color:var(--suave,#a5bfc7)}.tabla{overflow-x:auto}th i{display:inline-block;width:12px;height:3px;border-radius:1px;margin-right:6px;vertical-align:middle}
ul,ol{margin:0;padding:0;list-style:none}li{padding:8px 0;border-top:1px solid var(--linea,#2a4b58)}li:first-child{border-top:0}li p{margin:3px 0;font-size:14px}ol.diario li{font-size:14px;color:var(--suave,#a5bfc7);padding:5px 0}ol.diario b{color:var(--texto,#e9f2f4)}
svg{display:block;width:100%;height:150px;touch-action:pan-y;cursor:crosshair}svg text{fill:var(--suave,#a5bfc7);font:12px "Segoe UI",Roboto,system-ui,sans-serif}.equipo{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:7px}.equipo div{border:1px solid var(--linea,#2a4b58);border-radius:8px;padding:7px 10px;font-size:13px;color:var(--suave,#a5bfc7)}.equipo b{display:block;color:var(--texto,#e9f2f4);font-size:14px}.equipo .activo{border-color:var(--acento,#ffb454);box-shadow:inset 0 0 0 1px var(--acento,#ffb454)}
@container (min-width:720px){.dos{display:grid;grid-template-columns:1fr 1fr;gap:0 28px;align-items:start}}`
// Panel «Medir la fuga de mi depósito». Calcula con termica/fuga.js y, si se pide, lleva el resultado al borrador del laboratorio.
const PanelFuga=(()=>{
  const K0=273.15,CLAVE='genesis.fuga.v1',num=(x,d=1)=>x.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d})
  const el=(tag,at={},...h)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(at))if(v!==undefined&&v!==false)k.startsWith('on')?e[k]=v:k==='class'?e.className=v:e.setAttribute(k,v===true?'':v);e.append(...h.flat().filter(x=>x!==null&&x!==undefined));return e}
  const CAMPOS=[['volumen','Volumen del depósito (L)'],['diametro','Diámetro interior aproximado (cm)'],['inicio','Primera lectura del agua (°C)'],['fin','Segunda lectura del agua (°C)'],['sala','Temperatura media de la sala (°C)'],['horas','Horas entre las dos lecturas']]
  const EJEMPLO={volumen:152.5,diametro:34,inicio:80,fin:66.4,sala:23.2,horas:24,sonda:'arriba'}
  const aSI=x=>({volumen_m3:x.volumen/1000,diametro_m:x.diametro/100,inicio_K:x.inicio+K0,fin_K:x.fin+K0,Tamb_K:x.sala+K0,duracion_s:Math.round(x.horas*3600),sonda:x.sonda})
  function montar(contenedor,{servicio=null,alAbrir=()=>{}}={}){
    const casa=el('div',{class:'ciencia-genesis'}),raiz=casa.attachShadow({mode:'open'}),$=id=>raiz.getElementById(id),entradas={};let r=null,deEjemplo=false
    for(const t of ['keydown','keyup'])raiz.addEventListener(t,e=>{if(e.key!=='Escape')e.stopPropagation()})
    const sonda=el('select',{'aria-label':'Dónde mide la sonda',onchange:()=>cambio()},el('option',{value:'arriba'},'Arriba'),el('option',{value:'mezclada'},'Mezclada'))
    raiz.append(el('style',{},CSS_PANEL),el('div',{class:'dos'},el('div',{},
      el('h3',{},'Cómo medir'),el('ol',{},...['Calienta el agua, apaga el calentador y espera unas 6 horas. Recién calentada, el agua de arriba se enfría más deprisa y la fuga parece mayor.','Anota la temperatura y la hora.','No uses agua caliente. Lo mejor es una noche: más horas, menos error.','Anota otra vez la temperatura y la hora. No hace falta desmontar nada.'].map(t=>el('li',{},el('p',{},t)))),
      el('h3',{},'Tus lecturas'),...CAMPOS.map(([k,t])=>el('label',{class:'campo corto'},el('span',{},t),entradas[k]=el('input',{type:'number',step:'any','aria-label':t,oninput:()=>cambio()}))),el('label',{class:'campo corto'},el('span',{},'Dónde mide la sonda'),sonda),
      el('p',{class:'error',id:'error',role:'alert'}),el('div',{class:'fila'},el('button',{class:'pri',id:'calcular',onclick:()=>calcular()},'Calcular la fuga'),el('button',{id:'ejemplo',onclick:()=>{poner(EJEMPLO);deEjemplo=true;calcular()}},'Ver con un depósito publicado'))),
      el('div',{id:'salida',hidden:true,'aria-live':'polite'})))
    contenedor.append(casa)
    const leer=()=>Object.fromEntries([...CAMPOS.map(([k])=>[k,entradas[k].value.trim()===''?NaN:+entradas[k].value]),['sonda',sonda.value]]),poner=x=>{for(const [k] of CAMPOS)entradas[k].value=Number.isFinite(x[k])?x[k]:'';sonda.value=x.sonda==='mezclada'?'mezclada':'arriba'}
    const cambio=()=>{r=null;deEjemplo=false;$('salida').hidden=true;$('error').textContent=''}
    function calcular(){
      const x=leer();$('error').textContent='';$('salida').hidden=true;r=null
      const falta=CAMPOS.find(([k])=>!Number.isFinite(x[k]));if(falta){$('error').textContent='Falta: '+falta[1].toLowerCase()+'.';entradas[falta[0]].focus();return}
      try{r=FugaTermica.estimar(aSI(x))}catch(e){$('error').textContent=e.message;return}
      if(!deEjemplo)try{localStorage.setItem(CLAVE,JSON.stringify({version:1,en:new Date().toISOString(),lecturas:x,fuga_W_K:r.fuga_W_K,rango_W_K:r.rango_W_K}))}catch{}
      const [a,b]=r.rango_W_K,base=servicio?.borrador().base||Termica.BASE,l=FugaTermica.enLaboratorio(r,base),dia=K=>K*((x.inicio+x.fin)/2-x.sala)*24/1000
      $('salida').replaceChildren(el('h3',{},deEjemplo?'Depósito publicado de Fan y Furbo (2009)':'Tu depósito'),
        el('div',{class:'caja'},el('p',{},el('strong',{style:'font-size:24px',id:'rango'},'Entre '+num(a)+' y '+num(b)+' W/K')),el('p',{},'Valor central: '+num(r.fuga_W_K,2)+' W/K. A esas temperaturas son de '+num(dia(a))+' a '+num(dia(b))+' kWh al día.')),
        el('p',{},l.cuadra?'Un depósito ideal con '+num(base.e_m*1000,0)+' mm de aislante perdería '+num(l.ideal_W_K,2)+' W/K. Al tuyo le sobran unos '+num(l.puentes_W_K,2)+' W/K de tuberías, juntas y soportes.':'Pierde menos que un depósito ideal con '+num(base.e_m*1000,0)+' mm de aislante ('+num(l.ideal_W_K,2)+' W/K). Revisa en el laboratorio el espesor del aislante antes de usar este dato.'),
        r.precisa?null:el('p',{class:'fino'},'Intervalo ancho. Repite la medida con más horas o con más diferencia de temperatura.'),
        el('p',{class:'fino'},'El intervalo incluye ±0,5 °C del termómetro, ±1 °C de la sala, ±5 % del volumen y no saber por dónde pierde. En el depósito publicado el valor central quedó un 13–15 % por debajo de lo medido y el intervalo sí lo contenía. En un termo de 150 L medido durante 8 días, el intervalo acertó en todas las medidas que empezaron 6 horas o más después de apagarlo.'),
        servicio?el('button',{class:'pri ancho',id:'usar',disabled:!l.cuadra,onclick:()=>usar(l,base)},'Investigar con esta fuga'):null);$('salida').hidden=false
    }
    function usar(l){const p=r.parametros,o=servicio.editar({base:{volumen_m3:p.volumen_m3,esbeltez:r.altura_m/p.diametro_m,T0_K:p.inicio_K,Tamb_K:p.Tamb_K,puentes_W_K:l.puentes_W_K}});if(!o.ok){$('error').textContent=o.motivo;return}alAbrir('termica')}
    try{const g=JSON.parse(localStorage.getItem(CLAVE));if(g?.version===1)poner(g.lecturas)}catch{}
    return {elemento:casa,leer:()=>r&&{...r,ejemplo:deEjemplo},desmontar(){casa.remove()}}
  }
  return {montar}
})()
return {estimar:FugaTermica.estimar,montar:PanelFuga.montar}})()
