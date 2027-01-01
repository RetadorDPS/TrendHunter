'use strict'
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
