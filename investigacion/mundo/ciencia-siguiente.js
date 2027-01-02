'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano.
const CienciaGenesis=(()=>{
const MOTORES=function(){'use strict'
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
// SHA-256 (FIPS 180-4) y JSON canónico. Funciona igual en Node y en un HTML abierto como archivo.
const Huella=(()=>{
  const primos=[];for(let n=2;primos.length<64;n++)if(primos.every(p=>n%p))primos.push(n)
  const frac=x=>((x-Math.floor(x))*4294967296)|0
  const K=primos.map(p=>frac(Math.cbrt(p))),H0=primos.slice(0,8).map(p=>frac(Math.sqrt(p)))
  function sha256(texto){
    const b=new TextEncoder().encode(texto),n=((b.length+9+63)>>6)<<6,m=new Uint8Array(n),v=new DataView(m.buffer)
    m.set(b);m[b.length]=128;v.setUint32(n-8,Math.floor(b.length/536870912));v.setUint32(n-4,b.length*8>>>0)
    const h=H0.slice(),w=new Int32Array(64),r=(x,k)=>x>>>k|x<<32-k
    for(let o=0;o<n;o+=64){
      for(let i=0;i<64;i++)w[i]=i<16?v.getInt32(o+4*i):
        w[i-16]+(r(w[i-15],7)^r(w[i-15],18)^w[i-15]>>>3)+w[i-7]+(r(w[i-2],17)^r(w[i-2],19)^w[i-2]>>>10)|0
      let [a,c,d,e,f,g,k,l]=h
      for(let i=0;i<64;i++){
        const x=l+(r(f,6)^r(f,11)^r(f,25))+(f&g^~f&k)+K[i]+w[i]|0,y=(r(a,2)^r(a,13)^r(a,22))+(a&c^a&d^c&d)|0
        l=k;k=g;g=f;f=e+x|0;e=d;d=c;c=a;a=x+y|0
      }
      ;[a,c,d,e,f,g,k,l].forEach((x,i)=>h[i]=h[i]+x|0)
    }
    return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')
  }
  function canonico(x){
    if(Array.isArray(x))return '['+x.map(canonico).join(',')+']'
    if(x&&typeof x==='object')return '{'+Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canonico(x[k])).join(',')+'}'
    if(typeof x==='number'&&!Number.isFinite(x))throw Error('Número no finito')
    return JSON.stringify(x)
  }
  return {sha256,canonico,de:x=>sha256(canonico(x))}
})()
if(typeof module==='object')module.exports=Huella
// Campaña por reglas explícitas. Los nombres son roles, no inteligencia artificial.
// El estado es JSON puro: se puede guardar, interrumpir, reanudar y repetir.
const CampanaTermica=(()=>{
  const M=typeof module==='object'?require('./modelo'):Termica
  const Hu=typeof module==='object'?require('./huella'):Huella
  const VERSION='campaña-térmica-1.0',PRESUPUESTO=12,MAX_HIPOTESIS=3,K0=M.KELVIN
  // Criterios fijados antes de calcular.
  const CRITERIOS=Object.freeze({errorTemperatura_K:.001,residuoRelativo:1e-6,diferenciaReplica_K:.001})
  const n=(x,d=1)=>x.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d})
  const METRICAS={
    reduccion_pct:{nombre:'Reducción de energía perdida',unidad:'%',escala:100,d:1,
      calcular:(r,p)=>r.metricas.perdida_J>0?100*(1-p.metricas.perdida_J/r.metricas.perdida_J):null,
      motivo:'La referencia no pierde energía, así que no existe un porcentaje de reducción.'},
    diferencia_final_K:{nombre:'Temperatura final ganada',unidad:'K',escala:10,d:2,
      calcular:(r,p)=>p.metricas.T_final_K-r.metricas.T_final_K},
    temperatura_final_C:{nombre:'Temperatura final',unidad:'°C',escala:10,d:2,calcular:(r,p)=>p.metricas.T_final_K-K0},
    bajo_minimo_min:{nombre:'Tiempo bajo el mínimo',unidad:'min',escala:60,d:1,calcular:(r,p)=>p.metricas.bajoMinimo_s/60}}
  const VARIABLES={
    e_m:{nombre:'Aislamiento',unidad:'mm',a:x=>x/1000,de:x=>x*1000},
    T0_K:{nombre:'Temperatura inicial',unidad:'°C',a:x=>x+K0,de:x=>x-K0},
    Tamb_K:{nombre:'Temperatura ambiente',unidad:'°C',a:x=>x+K0,de:x=>x-K0},
    k_W_mK:{nombre:'Conductividad del aislante',unidad:'W/(m·K)',a:x=>x,de:x=>x},
    h_W_m2K:{nombre:'Coeficiente de superficie',unidad:'W/(m²·K)',a:x=>x,de:x=>x},
    puentes_W_K:{nombre:'Puentes térmicos',unidad:'W/K',a:x=>x,de:x=>x},
    volumen_m3:{nombre:'Volumen',unidad:'L',a:x=>x/1000,de:x=>x*1000},
    esbeltez:{nombre:'Altura / diámetro',unidad:'',a:x=>x,de:x=>x},
    potencia_W:{nombre:'Potencia pedida',unidad:'W',a:x=>x,de:x=>x},
    disponible_W:{nombre:'Potencia disponible',unidad:'W',a:x=>x,de:x=>x}}
  const red=x=>Math.round(x*1e9)/1e9
  const describir=o=>Object.entries(o).map(([k,v])=>{
    const u=VARIABLES[k];return u?u.nombre.toLowerCase()+' '+red(u.de(v)).toLocaleString('es-ES',{maximumFractionDigits:3})+(u.unidad?' '+u.unidad:''):k+' '+v
  }).join(', ')||'condiciones base'

  // Preguntas de partida. Cada una devuelve hipótesis escritas antes de conocer el resultado.
  const PLANTILLAS={
    aislamiento:{nombre:'Aislar o bajar la temperatura',pregunta:'¿Cuánto cambia la energía perdida al modificar solo el aislamiento, y compensa más que bajar la temperatura?',
      crear(b){const e=b.e_m||.05,t=Math.max(K0+1,b.T0_K-10);return [
        {texto:'Añadir el aislamiento elegido a un depósito desnudo evita al menos el 80 % de la pérdida.',ref:{e_m:0},prueba:{e_m:e},metrica:'reduccion_pct',op:'>=',umbral:80},
        {texto:'Duplicar el espesor reduce la pérdida a la mitad.',ref:{e_m:e},prueba:{e_m:Math.min(1,2*e)},metrica:'reduccion_pct',op:'>=',umbral:50},
        {texto:'Bajar 10 °C sin aislar pierde menos energía que aislar sin bajar la temperatura.',ref:{e_m:e},prueba:{e_m:0,T0_K:t},metrica:'reduccion_pct',op:'>=',umbral:0}]}},
    temperatura:{nombre:'Cuánto ahorra bajar la temperatura',pregunta:'Con el mismo aislamiento, ¿cuánto se ahorra al guardar el agua 10 °C más fría?',
      crear(b){const e=b.e_m||.05,t=Math.max(K0+1,b.T0_K-10);return [
        {texto:'Bajar 10 °C ahorra al menos un 20 % de la energía perdida.',ref:{},prueba:{T0_K:t},metrica:'reduccion_pct',op:'>=',umbral:20},
        {texto:'Bajar 10 °C ahorra tanto como duplicar el aislamiento.',ref:{e_m:Math.min(1,2*e)},prueba:{e_m:e,T0_K:t},metrica:'reduccion_pct',op:'>=',umbral:0},
        {texto:'Un ambiente 10 °C más cálido ahorra al menos un 30 %.',ref:{},prueba:{Tamb_K:b.Tamb_K+10},metrica:'reduccion_pct',op:'>=',umbral:30}]}},
    corte:{nombre:'Resistir un corte de electricidad',pregunta:'Si se interrumpe la calefacción, ¿evita el aislamiento que el agua baje del mínimo?',
      base:{potencia_W:60,corteInicio_s:7200,corteFin_s:21600,Tmin_K:K0+55},
      crear(b){const e=b.e_m||.05;return [
        {texto:'Con el aislamiento elegido, el agua nunca baja del mínimo.',ref:{e_m:0},prueba:{e_m:e},metrica:'bajo_minimo_min',op:'<=',umbral:0},
        {texto:'Sin aislamiento, el agua tampoco baja del mínimo.',ref:{e_m:e},prueba:{e_m:0},metrica:'bajo_minimo_min',op:'<=',umbral:0},
        {texto:'Recibir solo la mitad de la potencia enfría menos de 1 °C adicional.',ref:{e_m:e},prueba:{e_m:e,disponible_W:b.potencia_W/2},metrica:'diferencia_final_K',op:'>=',umbral:-1}]}}}

  function validarHipotesis(h,base){
    if(!h||typeof h.texto!=='string'||!h.texto.trim()||h.texto.length>300)throw Error('La hipótesis necesita un enunciado de hasta 300 caracteres')
    if(!Object.hasOwn(METRICAS,h.metrica))throw Error('Métrica desconocida')
    if(!['>=','<='].includes(h.op))throw Error('Comparación desconocida')
    if(!Number.isFinite(h.umbral))throw Error('El umbral debe ser un número')
    for(const o of [h.ref,h.prueba]){
      if(!o||typeof o!=='object'||Object.keys(o).some(k=>!Object.hasOwn(VARIABLES,k)))throw Error('Condición no admitida en la hipótesis')
      M.validar({...base,...o})
    }
    if(Hu.canonico(h.ref)===Hu.canonico(h.prueba))throw Error('La referencia y la prueba son iguales: no hay nada que comparar')
    return {texto:h.texto.trim(),ref:{...h.ref},prueba:{...h.prueba},metrica:h.metrica,op:h.op,umbral:h.umbral}
  }
  const ahora=()=>new Date().toISOString()
  function decir(c,rol,texto){c.decisiones.push({en:ahora(),rol,texto})}

  function nueva({pregunta,base,hipotesis,origen=null,id}){
    const b=M.validar(base)
    if(!Array.isArray(hipotesis)||!hipotesis.length||hipotesis.length>MAX_HIPOTESIS)throw Error('Se necesitan de 1 a '+MAX_HIPOTESIS+' hipótesis')
    const hs=hipotesis.map(h=>validarHipotesis(h,b))
    const entrada={modelo:M.VERSION,protocolo:VERSION,pregunta:String(pregunta||'').slice(0,300),base:b,hipotesis:hs}
    const c={id:id||'T-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,6),esquema:1,...entrada,
      hashEntrada:Hu.de(entrada),criterios:{...CRITERIOS},presupuesto:PRESUPUESTO,origen,estado:'activa',creada:ahora(),fin:null,motivo:null,
      cola:[],ensayos:[],decisiones:[],veredictos:[],informe:null,propuesta:null,validacionExterna:false}
    c.cola=[{tipo:'control',caso:'sin_perdidas'},{tipo:'control',caso:'equilibrio'},{tipo:'control',caso:'ambiente_calido'},
      ...hs.map((_,i)=>({tipo:'comparacion',h:i})),{tipo:'replica'}]
    decir(c,'Atlas','Pregunta registrada con '+hs.length+' hipótesis antes de calcular. Límite de '+PRESUPUESTO+' ensayos.')
    hs.forEach((h,i)=>decir(c,'Newton','H'+(i+1)+': se cumple si «'+METRICAS[h.metrica].nombre+'» '+(h.op==='>='?'≥':'≤')+' '+h.umbral+' '+METRICAS[h.metrica].unidad+'.'))
    return c
  }
  const resumen=r=>({parametros:r.parametros,derivados:r.derivados,metricas:r.metricas,control:r.control})
  function medir(h,base,cambio={},runId){
    const correr=(o,x)=>{
      const q={...base,...o};for(const [k,f] of Object.entries(cambio))q[k]=f(q[k])
      return M.simular(q,{runId:runId+x})
    }
    const r=correr(h.ref,'-ref'),p=correr(h.prueba,'-prueba'),m=METRICAS[h.metrica],valor=m.calcular(r,p)
    return {r,p,valor,cumple:valor===null?null:h.op==='>='?valor>=h.umbral:valor<=h.umbral,margen:valor===null?null:(h.op==='>='?1:-1)*(valor-h.umbral)}
  }
  const numerico=rs=>({errorTemperatura_K:Math.max(...rs.map(r=>r.control.errorTemperatura_K)),residuoRelativo:Math.max(...rs.map(r=>r.control.residuoRelativo))})
  const pasa=x=>x.errorTemperatura_K<=CRITERIOS.errorTemperatura_K&&x.residuoRelativo<=CRITERIOS.residuoRelativo
  const SENSIBILIDAD=[
    {nombre:'Superficie −30 %',cambio:{h_W_m2K:x=>x*.7}},{nombre:'Superficie +30 %',cambio:{h_W_m2K:x=>x*1.3}},
    {nombre:'Aislante 20 % peor',cambio:{k_W_mK:x=>x*1.2}},{nombre:'Aislante 20 % mejor',cambio:{k_W_mK:x=>x*.8}},
    {nombre:'Tuberías y soportes +1 W/K',cambio:{puentes_W_K:x=>x+1}},{nombre:'Ambiente 5 °C más frío',cambio:{Tamb_K:x=>x-5}},
    {nombre:'Ambiente 5 °C más cálido',cambio:{Tamb_K:x=>x+5}}]

  function ejecutar(c,t,id){
    const b=c.base
    if(t.tipo==='control'){
      if(t.caso==='sin_perdidas'){
        const r=M.simular({...b,e_m:b.e_m||.05,k_W_mK:0,puentes_W_K:0,potencia_W:0},{runId:id})
        return {titulo:'Control · aislamiento ideal',valor:r.metricas.perdida_J,unidad:'J',ok:Math.abs(r.metricas.perdida_J)<1e-6&&pasa(r.control),
          nota:'Sin vías de fuga la pérdida debe ser cero.',corridas:[resumen(r)]}
      }
      if(t.caso==='equilibrio'){
        const T=Math.max(K0,Math.min(K0+99,b.Tamb_K)),r=M.simular({...b,T0_K:T,Tamb_K:T,potencia_W:0},{runId:id})
        return {titulo:'Control · equilibrio',valor:r.metricas.T_final_K-T,unidad:'K',ok:Math.abs(r.metricas.T_final_K-T)<1e-9&&pasa(r.control),
          nota:'Agua y ambiente a la misma temperatura: nada debe cambiar.',corridas:[resumen(r)]}
      }
      const r=M.simular({...b,T0_K:K0+20,Tamb_K:K0+40,potencia_W:0},{runId:id})
      return {titulo:'Control · ambiente más cálido',valor:r.metricas.perdida_J/3.6e6,unidad:'kWh',ok:r.metricas.perdida_J<0&&r.metricas.T_final_K<=K0+40&&pasa(r.control),
        nota:'El agua debe ganar calor (pérdida negativa) sin superar el ambiente.',corridas:[resumen(r)]}
    }
    if(t.tipo==='comparacion'){
      const h=c.hipotesis[t.h],x=medir(h,b,{},id),q=numerico([x.r,x.p])
      return {titulo:'H'+(t.h+1)+' · '+describir(h.prueba)+' frente a '+describir(h.ref),h:t.h,valor:x.valor,unidad:METRICAS[h.metrica].unidad,
        ok:pasa(q),cumple:x.cumple,margen:x.margen,nota:x.valor===null?METRICAS[h.metrica].motivo:'',corridas:[resumen(x.r),resumen(x.p)]}
    }
    if(t.tipo==='replica'){
      let dif=0;const corridas=[]
      // Lo que no llegó a calcularse no se puede replicar ni debe invalidar al resto.
      const con=c.hipotesis.filter((_,i)=>base(c,i)?.estado==='correcto')
      for(const h of con)for(const o of [h.ref,h.prueba]){
        const a=M.simular({...b,...o}),z=M.simular({...b,...o,dt_s:b.dt_s/2})
        dif=Math.max(dif,Math.abs(a.metricas.T_final_K-z.metricas.T_final_K));corridas.push(resumen(z))
      }
      return {titulo:'Réplica · mitad de paso temporal',valor:dif,unidad:'K',ok:dif<=CRITERIOS.diferenciaReplica_K,nota:corridas.length?'Mide error numérico, no incertidumbre física.':'Ninguna comparación dio resultado, así que no había nada que repetir.',corridas}
    }
    const s=SENSIBILIDAD[t.s],por=c.hipotesis.map((h,i)=>{
      try{const x=medir(h,b,s.cambio,id+'-'+i);return {h:i,valor:x.valor,cumple:x.cumple,corridas:[resumen(x.r),resumen(x.p)]}}
      catch(e){return {h:i,valor:null,cumple:null,error:e.message,corridas:[]}}
    })
    return {titulo:'Sensibilidad · '+s.nombre,valor:null,unidad:'',ok:por.every(x=>!x.error),por:por.map(({corridas,...x})=>x),
      nota:por.filter(x=>x.error).map(x=>'H'+(x.h+1)+': '+x.error).join(' '),corridas:por.flatMap(x=>x.corridas)}
  }

  function avanzar(c){
    if(c.estado!=='activa')return c
    if(c.cola.length&&c.ensayos.length<c.presupuesto){
      const t=c.cola.shift(),num=c.ensayos.length+1,id=c.id+'-'+String(num).padStart(2,'0')
      let e
      try{e={id,num,...t,...ejecutar(c,t,id)};e.estado=e.ok?'correcto':'fallido'}
      catch(x){e={id,num,...t,titulo:t.tipo==='comparacion'?'H'+(t.h+1)+' · sin resultado':t.tipo+(t.caso?' · '+t.caso:''),valor:null,unidad:'',ok:false,estado:'fallido',nota:x.message,corridas:[]}}
      e.en=ahora();c.ensayos.push(e)
      if(e.estado==='fallido')decir(c,'Sócrates','Ensayo '+num+' fallido y conservado. '+(e.nota||'No cumple el criterio previo.'))
      else if(t.tipo==='comparacion'){
        const h=c.hipotesis[t.h],m=METRICAS[h.metrica]
        decir(c,'Euler','H'+(t.h+1)+': '+(e.valor===null?'no evaluable. '+e.nota:n(e.valor,m.d)+' '+m.unidad+' frente a un umbral de '+h.umbral+'. '+(e.cumple?'Se cumple.':'No se cumple.')))
      }else if(t.tipo==='replica'){
        decir(c,'Sócrates','Réplica con medio paso: diferencia máxima de '+e.valor.toExponential(1)+' K. Aceptada.')
        programarSensibilidad(c)
      }else if(t.tipo==='sensibilidad'){
        const cambian=e.por.filter(x=>x.cumple!==null&&x.cumple!==base(c,x.h)?.cumple).map(x=>'H'+(x.h+1))
        decir(c,'Curie',SENSIBILIDAD[t.s].nombre+': '+(cambian.length?cambian.join(', ')+(cambian.length>1?' cambian':' cambia')+' de veredicto.':'ningún veredicto cambia.'))
      }
      if(t.tipo==='control'&&!e.ok)return cerrar(c,'Un control físico no cumplió su criterio')
      if(t.tipo==='replica'&&!e.ok)return cerrar(c,'La réplica numérica no cumplió su criterio')
      if(t.tipo==='replica'||c.cola.length)return c
    }
    return cerrar(c,c.cola.length?'Presupuesto agotado':'Matriz completa')
  }
  const base=(c,i)=>c.ensayos.find(e=>e.tipo==='comparacion'&&e.h===i)
  function programarSensibilidad(c){
    const libres=c.presupuesto-c.ensayos.length-c.cola.length
    const utiles=c.hipotesis.map((_,i)=>base(c,i)).filter(e=>e&&e.estado==='correcto'&&e.valor!==null)
    if(!utiles.length){decir(c,'Sócrates','Ninguna hipótesis tiene resultado. No se gasta presupuesto en sensibilidad.');return}
    const rel=e=>Math.abs(e.margen)/METRICAS[c.hipotesis[e.h].metrica].escala
    const cerca=utiles.reduce((a,b)=>rel(b)<rel(a)?b:a)
    for(let s=0;s<Math.min(libres,SENSIBILIDAD.length);s++)c.cola.push({tipo:'sensibilidad',s})
    decir(c,'Sócrates','H'+(cerca.h+1)+' es la conclusión con menos margen. Se busca una condición razonable que la contradiga en '+Math.min(libres,SENSIBILIDAD.length)+' ensayos.')
  }
  function cerrar(c,motivo){
    const invalida=c.ensayos.some(e=>(e.tipo==='control'||e.tipo==='replica')&&!e.ok)
    c.veredictos=c.hipotesis.map((h,i)=>{
      const e=base(c,i),s=c.ensayos.filter(x=>x.tipo==='sensibilidad').map(x=>({num:x.num,nombre:SENSIBILIDAD[x.s].nombre,...x.por[i]}))
      const vs=s.filter(x=>x.valor!==null),cambian=vs.filter(x=>x.cumple!==e?.cumple)
      const usable=!invalida&&e&&e.estado==='correcto'&&e.valor!==null
      return {h:i,valor:e?.valor??null,margen:e?.margen??null,estado:!usable?'no evaluable':e.cumple?'respaldada':'refutada',
        solidez:!usable||!vs.length?'sin examinar':cambian.length?'frágil':'estable',
        minimo:vs.length?Math.min(e?.valor??Infinity,...vs.map(x=>x.valor)):null,maximo:vs.length?Math.max(e?.valor??-Infinity,...vs.map(x=>x.valor)):null,
        cambianCon:cambian.map(x=>x.nombre),pruebas:vs.length,motivo:usable?'':e?.nota||(invalida?'Fallo de control.':'No llegó a ensayarse.')}
    })
    const k=x=>c.veredictos.filter(v=>v.estado===x).length
    const malos=c.ensayos.filter(e=>e.estado==='fallido').length
    c.informe=(invalida?'Inconclusa. ':'')+'Hipótesis respaldadas: '+k('respaldada')+'. Refutadas: '+k('refutada')+'. Sin evaluar: '+k('no evaluable')+'. '+
      (malos?'Ensayos fallidos conservados: '+malos+'. ':'')+'Vale solo para este modelo, sin validación externa.'
    c.estado=invalida?'inconclusa':'completa';c.motivo=motivo;c.fin=ahora();c.cola=[]
    decir(c,'Minerva',c.informe+' Motivo de parada: '+motivo.toLowerCase()+'.')
    c.propuesta=invalida?{continuar:false,motivo:'Antes de seguir hay que resolver el fallo de control.'}:proponer(c)
    decir(c,'Atlas',c.propuesta.continuar?'Siguiente pregunta propuesta: '+c.propuesta.pregunta:'Parada. '+c.propuesta.motivo)
    return c
  }

  // Siguiente pregunta a partir de lo que falló. Busca el espesor que sí cumpliría, acotando el intervalo.
  const MAX_E=.5,PRECISION_E=.005
  function proponer(c){
    const esp=h=>h.prueba.e_m??c.base.e_m
    const evaluadas=c.veredictos.map(v=>({v,h:c.hipotesis[v.h]})).filter(x=>x.v.estado!=='no evaluable')
    const serie=c.origen?.busqueda
    if(serie){
      const fallan=evaluadas.filter(x=>x.v.estado==='refutada').map(x=>esp(x.h)),pasan=evaluadas.filter(x=>x.v.estado==='respaldada').map(x=>esp(x.h))
      const a=Math.max(serie.falla,...fallan),b=Math.min(serie.cumple??Infinity,...pasan)
      if(b<=a)return {continuar:false,motivo:'El resultado no mejora de forma ordenada con el espesor. La búsqueda por intervalos no es válida aquí.'}
      if(b===Infinity&&a>=MAX_E)return {continuar:false,motivo:'Ni con '+MAX_E*1000+' mm se alcanza el umbral. Queda registrado como resultado negativo.'}
      if(b-a<=PRECISION_E+1e-12)return {continuar:false,respuesta:{falla_m:a,cumple_m:b},
        motivo:'El espesor necesario queda entre '+n(a*1000,1)+' y '+n(b*1000,1)+' mm en este modelo. Para afinar más hace falta medir, no calcular.'}
      const puntos=b===Infinity?[1.5,2,3].map(f=>Math.min(MAX_E,a*f)):[1,2,3].map(i=>a+(b-a)*i/4)
      return buscar(c,c.hipotesis[0],puntos,{falla:a,cumple:b===Infinity?null:b})
    }
    const fallo=evaluadas.filter(x=>x.v.estado==='refutada'&&esp(x.h)>0&&esp(x.h)<MAX_E&&
      (x.h.metrica!=='reduccion_pct'||x.h.umbral<100)).sort((x,y)=>Math.abs(x.v.margen)-Math.abs(y.v.margen))[0]
    if(fallo){const e=esp(fallo.h);return buscar(c,fallo.h,[1.5,2,3].map(f=>Math.min(MAX_E,e*f)),{falla:e,cumple:null})}
    const fragil=c.veredictos.find(v=>v.solidez==='frágil')
    if(fragil)return {continuar:false,motivo:'H'+(fragil.h+1)+' depende de «'+fragil.cambianCon[0]+'». Hace falta una medición real de ese dato; otra simulación no la sustituye.'}
    return {continuar:false,motivo:'Con estas reglas no queda ninguna laguna que otra simulación pueda cerrar. El siguiente paso es contrastar con mediciones.'}
  }
  function buscar(c,h,puntos,busqueda){
    const m=METRICAS[h.metrica],lista=[...new Set(puntos.map(x=>Math.round(x*1e6)/1e6))].filter(x=>x>busqueda.falla)
    return {continuar:true,pregunta:'¿Con qué espesor se cumpliría «'+m.nombre.toLowerCase()+' '+(h.op==='>='?'≥':'≤')+' '+h.umbral+' '+m.unidad+'»?',
      base:{...c.base},origen:{campana:c.id,busqueda},
      hipotesis:lista.map(e=>({...h,prueba:{...h.prueba,e_m:e},texto:'Con '+n(e*1000,1)+' mm se alcanza el objetivo.'}))}
  }
  function ordenar(c,accion){
    if(accion==='pausar'&&c.estado==='activa')c.estado='pausada'
    else if(accion==='reanudar'&&c.estado==='pausada')c.estado='activa'
    else if(accion==='detener'&&['activa','pausada'].includes(c.estado)){
      c.estado='detenida';c.fin=ahora();c.motivo='Detenida por dirección';c.informe='Detenida con '+c.ensayos.length+' ensayos conservados. Sin conclusión.'
    }else throw Error('Transición inválida')
    decir(c,'Atlas',({pausar:'Campaña en pausa.',reanudar:'Campaña reanudada.',detener:c.informe})[accion]);return c
  }
  // Repite desde las entradas y compara. Tolerancia relativa para diferencias entre motores de JavaScript.
  function verificar(c,tol=1e-9){
    const entrada={modelo:c.modelo,protocolo:c.protocolo,pregunta:c.pregunta,base:c.base,hipotesis:c.hipotesis}
    if(c.modelo!==M.VERSION||c.protocolo!==VERSION)return {ok:false,motivo:'El informe usa otra versión del modelo o del protocolo'}
    if(Hu.de(entrada)!==c.hashEntrada)return {ok:false,motivo:'Las entradas no coinciden con su huella'}
    const r=nueva({...entrada,origen:c.origen,id:c.id})
    while(r.estado==='activa'&&r.ensayos.length<c.ensayos.length)avanzar(r)
    if(['completa','inconclusa'].includes(c.estado))while(r.estado==='activa')avanzar(r)
    const igual=(a,b,ruta)=>{
      if(typeof a==='number'&&typeof b==='number'){if(Math.abs(a-b)>tol*Math.max(1,Math.abs(a),Math.abs(b)))throw Error(ruta);return}
      if(a&&b&&typeof a==='object'&&typeof b==='object'){
        const k=Object.keys(a);if(k.length!==Object.keys(b).length)throw Error(ruta)
        k.forEach(x=>igual(a[x],b[x],ruta+'.'+x));return}
      if(a!==b)throw Error(ruta)
    }
    try{
      const ligera=c.ensayos.some(e=>!e.corridas)
      const limpiar=x=>JSON.parse(JSON.stringify(x.ensayos.map(({en,corridas,...e})=>ligera?e:({...e,corridas:corridas.map(({control,...q})=>q)}))))
      igual(limpiar(r),limpiar(c),'ensayos')
      igual(JSON.parse(JSON.stringify(r.veredictos)),c.veredictos,'veredictos')
    }catch(e){return {ok:false,motivo:'No se reproduce en '+e.message}}
    return {ok:true,ensayos:r.ensayos.length,rehecha:r}
  }
  // Copia sin magnitudes intermedias para guardar. Se recuperan repitiendo el cálculo.
  const ligera=c=>({...c,ensayos:c.ensayos.map(({corridas,...e})=>e)})
  // Informe completo con telemetría por intervalo de las comparaciones principales.
  function exportar(c){
    const telemetria=[]
    for(const e of c.ensayos)if(e.tipo==='comparacion'&&e.estado==='correcto'){
      const h=c.hipotesis[e.h];for(const [x,o] of [['ref',h.ref],['prueba',h.prueba]])
        telemetria.push({runId:e.id+'-'+x,papel:x,hipotesis:e.h,intervalos:M.simular({...c.base,...o},{runId:e.id+'-'+x}).serie})
    }
    return {formato:'genesis.termica.informe',contrato:'v1',unidades:{tiempo:'s',temperatura:'K',potencia:'W',energia:'J',longitud:'m'},
      convenciones:'losses_J positivo cuando el agua cede calor. temperature_K al final del intervalo. state none cuando no se recibe energía, también si no se pidió.',
      procedencia:'Simulación. No contiene mediciones.',campana:c,telemetria}
  }
  return {ligera,exportar,VERSION,PRESUPUESTO,MAX_HIPOTESIS,CRITERIOS,METRICAS,VARIABLES,PLANTILLAS,SENSIBILIDAD,describir,nueva,avanzar,ordenar,verificar,medir}
})()
if(typeof module==='object')module.exports=CampanaTermica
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
// Propaga los supuestos dudosos a una conclusión. Muestreo con semilla, reproducible por lotes.
// El resultado es una fracción de combinaciones de supuestos, no una probabilidad del mundo real.
const Incertidumbre=(()=>{
  const nodo=typeof module==='object',C=nodo?require('../termica/campana'):CampanaTermica,M=nodo?require('../termica/modelo'):Termica,H=nodo?require('../termica/huella'):Huella
  const VERSION='incertidumbre-1.0',LOTE=150,PRESUPUESTO=12,MITAD=.04
  // Rangos uniformes declarados antes de calcular. Son supuestos de trabajo, no mediciones.
  const RANGOS=Object.freeze({
    h_W_m2K:{nombre:'Intercambio de la superficie',modo:'factor',a:.7,b:1.3,medir:'la temperatura de la superficie exterior, la del agua y la del ambiente a la vez'},
    k_W_mK:{nombre:'Conductividad del aislante',modo:'factor',a:.8,b:1.2,medir:'el flujo de calor a través del aislante, o consultar el ensayo certificado del fabricante'},
    puentes_W_K:{nombre:'Puentes térmicos',modo:'suma',a:0,b:2,medir:'el enfriamiento del depósito cerrado durante una noche, con el termómetro registrando cada pocos minutos'},
    Tamb_K:{nombre:'Temperatura ambiente',modo:'suma',a:-3,b:3,medir:'la temperatura junto al depósito durante todo el ensayo'}})
  const CLAVES=Object.keys(RANGOS),ahora=()=>new Date().toISOString(),pct=x=>(100*x).toLocaleString('es-ES',{maximumFractionDigits:1})+' %'
  function azar(semilla){let a=semilla>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
  function wilson(k,n){const z=1.959964,p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,m=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [Math.max(0,c-m),Math.min(1,c+m)]}
  function normalizar(e){
    if(!Number.isInteger(e.semilla)||e.semilla<0||e.semilla>4294967295)throw Error('Semilla inválida')
    const t=C.nueva({pregunta:'',base:e.base,hipotesis:[e.hipotesis]})
    return {base:t.base,hipotesis:t.hipotesis[0],semilla:e.semilla}
  }
  function decir(c,rol,texto){c.decisiones.push({en:ahora(),rol,texto})}
  function nueva(entrada,id){
    const e=normalizar(entrada),h=e.hipotesis,datos={modelo:M.VERSION,protocolo:VERSION,...e,rangos:RANGOS}
    const c={id,esquema:1,...datos,pregunta:'¿Aguanta esta conclusión si los supuestos no son exactos? '+h.texto,hashEntrada:H.de(datos),
      presupuesto:PRESUPUESTO,estado:'activa',creada:ahora(),fin:null,motivo:null,ensayos:[],decisiones:[],veredictos:[],resumen:null,informe:null,propuesta:null,validacionExterna:false}
    decir(c,'Curie','Rangos fijados antes de calcular: '+CLAVES.map(k=>RANGOS[k].nombre.toLowerCase()).join(', ')+'. Semilla '+e.semilla+'.')
    return c
  }
  function lote(c,n){
    const r=azar(H.sha256(c.semilla+':'+n).slice(0,8).split('').reduce((a,x)=>a*16+parseInt(x,16),0)),valores=[]
    const s={n:0,v:0,vv:0,x:CLAVES.map(()=>0),xx:CLAVES.map(()=>0),xv:CLAVES.map(()=>0)};let cumple=0,sinValor=0
    for(let i=0;i<LOTE;i++){
      const u=CLAVES.map(()=>r()),cambio={}
      CLAVES.forEach((k,j)=>{const q=RANGOS[k],v=q.a+u[j]*(q.b-q.a);cambio[k]=q.modo==='factor'?x=>x*v:x=>x+v})
      let m;try{m=C.medir(c.hipotesis,c.base,cambio,'')}catch{sinValor++;continue}
      if(m.valor===null){sinValor++;continue}
      const v=m.valor;if(m.cumple)cumple++;valores.push(+v.toPrecision(5))
      s.n++;s.v+=v;s.vv+=v*v;u.forEach((x,j)=>{s.x[j]+=x;s.xx[j]+=x*x;s.xv[j]+=x*v})
    }
    return {num:n,tipo:'lote',titulo:'Lote '+n+' · '+LOTE+' combinaciones',valor:s.n?cumple/s.n:null,unidad:'',cumplen:cumple,sinValor,sumas:s,valores:valores.sort((a,b)=>a-b),estado:s.n?'correcto':'fallido',nota:sinValor?sinValor+' combinaciones sin resultado, conservadas en el recuento.':'',en:ahora()}
  }
  function juntar(c){
    const e=c.ensayos,n=e.reduce((a,x)=>a+x.sumas.n,0),k=e.reduce((a,x)=>a+x.cumplen,0);if(!n)return null
    const t=(f)=>e.reduce((a,x)=>a+f(x.sumas),0),v=t(s=>s.v),vv=t(s=>s.vv),dv=n*vv-v*v,todos=e.flatMap(x=>x.valores).sort((a,b)=>a-b),q=p=>todos[Math.round(p*(todos.length-1))]
    const influencia=CLAVES.map((clave,j)=>{const x=t(s=>s.x[j]),xx=t(s=>s.xx[j]),xv=t(s=>s.xv[j]),d=(n*xx-x*x)*dv;return {clave,nombre:RANGOS[clave].nombre,r:d>1e-18?(n*xv-x*v)/Math.sqrt(d):0}}).sort((a,b)=>Math.abs(b.r)-Math.abs(a.r))
    return {n,cumplen:k,fraccion:k/n,intervalo:wilson(k,n),sinValor:e.reduce((a,x)=>a+x.sinValor,0),p05:q(.05),p50:q(.5),p95:q(.95),influencia}
  }
  function avanzar(c){
    if(c.estado!=='activa')return c
    const e=lote(c,c.ensayos.length+1);c.ensayos.push(e)
    const r=juntar(c);c.resumen=r
    if(!r)return cerrar(c,'Ninguna combinación da resultado')
    const mitad=(r.intervalo[1]-r.intervalo[0])/2
    decir(c,'Euler','Con '+r.n+' combinaciones, se cumple en el '+pct(r.fraccion)+'. Error de muestreo ±'+pct(mitad)+'.')
    if(mitad<=MITAD)return cerrar(c,'Precisión de muestreo suficiente')
    if(c.ensayos.length>=c.presupuesto)return cerrar(c,'Presupuesto agotado')
    return c
  }
  function cerrar(c,motivo){
    const r=c.resumen;c.fin=ahora();c.motivo=motivo;c.estado=r?'completa':'inconclusa'
    const clase=!r?'no evaluable':r.fraccion>=.95?'resistente':r.fraccion<=.05?'descartada':'indecisa',m=C.METRICAS[c.hipotesis.metrica]
    c.veredictos=[{h:0,valor:r?.fraccion??null,estado:clase}]
    c.informe=!r?'Ninguna combinación de supuestos permite calcularla.':'Se cumple en el '+pct(r.fraccion)+' de '+r.n+' combinaciones de supuestos. El 90 % central da entre '+
      r.p05.toLocaleString('es-ES')+' y '+r.p95.toLocaleString('es-ES')+' '+m.unidad+'. Lo que más pesa: '+r.influencia[0].nombre.toLowerCase()+'.'
    c.propuesta={continuar:false,motivo:clase==='indecisa'?'Hay que medir: '+r.influencia[0].nombre.toLowerCase()+'.':'La conclusión no depende de estos supuestos dentro de los rangos probados.'}
    decir(c,'Sócrates',c.informe+' No es una probabilidad del mundo real: depende de los rangos elegidos.');return c
  }
  function verificar(c){
    if(c.modelo!==M.VERSION||c.protocolo!==VERSION)return {ok:false,motivo:'Otra versión del modelo o del protocolo'}
    try{
      const r=nueva({base:c.base,hipotesis:c.hipotesis,semilla:c.semilla},c.id);if(r.hashEntrada!==c.hashEntrada||H.canonico(c.rangos)!==H.canonico(RANGOS))return {ok:false,motivo:'Las entradas no coinciden con su huella'}
      while(r.estado==='activa'&&(r.ensayos.length<c.ensayos.length||c.estado==='completa'))avanzar(r)
      const red=x=>JSON.stringify(x,(k,v)=>k==='en'?undefined:typeof v==='number'?+v.toPrecision(9):v)
      if(red(r.ensayos)!==red(c.ensayos)||red(r.veredictos)!==red(c.veredictos)||(c.estado==='completa'&&r.informe!==c.informe))return {ok:false,motivo:'Los resultados no se reproducen'}
      return {ok:true,ensayos:r.ensayos.length}
    }catch(e){return {ok:false,motivo:e.message}}
  }
  return {VERSION,RANGOS,LOTE,nueva,avanzar,verificar,normalizar,azar,wilson,juntar}
})()
if(typeof module==='object')module.exports=Incertidumbre
// Registro de motores aprobados. Nadie más calcula: ni las reglas de agenda ni una IA opcional.
const Laboratorios=(()=>{
  const nodo=typeof module==='object',C=nodo?require('../termica/campana'):CampanaTermica,M=nodo?require('../termica/modelo'):Termica,
    I=nodo?require('./incertidumbre'):Incertidumbre,H=nodo?require('../termica/huella'):Huella
  const sinTexto=({texto,...h})=>h
  const termico={nombre:'Térmico',sala:'Laboratorio térmico',version:M.VERSION+'/'+C.VERSION,
    normalizar(e){const c=C.nueva(e);return {pregunta:c.pregunta,base:c.base,hipotesis:c.hipotesis,origen:e.origen||null}},
    // Dos encargos con las mismas condiciones son el mismo, aunque cambie la redacción.
    identidad:e=>({base:e.base,hipotesis:e.hipotesis.map(sinTexto)}),
    crear:(e,id)=>C.nueva({...e,id}),avanzar:C.avanzar,verificar:C.verificar}
  const incertidumbre={nombre:'Incertidumbre',sala:'Sala de cálculo',version:M.VERSION+'/'+I.VERSION,normalizar:I.normalizar,
    identidad:e=>({base:e.base,hipotesis:sinTexto(e.hipotesis),semilla:e.semilla}),crear:(e,id)=>I.nueva(e,id),avanzar:I.avanzar,verificar:I.verificar}
  const todos={termico,incertidumbre}
  function pedir(lab){if(!Object.hasOwn(todos,lab))throw Error('Laboratorio no aprobado: '+lab);return todos[lab]}
  const clave=(lab,e)=>H.de({lab,version:pedir(lab).version,entrada:pedir(lab).identidad(e)})
  return {todos,pedir,clave}
})()
if(typeof module==='object')module.exports=Laboratorios
// Memoria de solo añadir. El estado se reconstruye aplicando los eventos en orden.
// Cada evento incluye la huella del anterior: borrar o retocar uno rompe la cadena.
const Memoria=(()=>{
  const H=typeof module==='object'?require('../termica/huella'):Huella
  const VERSION=1,INICIO='0'.repeat(64),FINALES=['completa','inconclusa','cancelada','error']
  const TIPOS=['inicio','propuesto','rechazado','avance','error','orden','conocimiento','necesidad','ronda','importado']
  const vacia=()=>({seq:0,cabeza:INICIO,estado:'parada',motivo:'Todavía no ha empezado.',ronda:null,trabajos:{},claves:{},conocimiento:{},necesidades:{},rechazos:[],errores:0})
  function sellar(m,borradores,en=new Date().toISOString()){
    let seq=m.seq,previo=m.cabeza
    return borradores.map(({tipo,rol=null,datos})=>{
      if(!TIPOS.includes(tipo))throw Error('Tipo de evento desconocido: '+tipo)
      const e={v:VERSION,seq:++seq,en,tipo,rol,datos:JSON.parse(JSON.stringify(datos)),previo};e.hash=H.de(e);previo=e.hash;return e
    })
  }
  function revisar(e,m){
    if(e.v!==VERSION)throw Error('Evento '+e.seq+': versión de memoria no compatible')
    if(e.seq!==m.seq+1||e.previo!==m.cabeza)throw Error('Evento '+e.seq+': la cadena no continúa')
    if(!TIPOS.includes(e.tipo))throw Error('Evento '+e.seq+': tipo desconocido')
    const {hash,...r}=e,texto=H.canonico(r)
    if(/"(__proto__|constructor|prototype)":/.test(texto)||(e.datos.id!==undefined&&!/^I-[0-9a-f]{12}$/.test(e.datos.id)))throw Error('Evento '+e.seq+': identificador no admitido')
    if(H.sha256(texto)!==hash)throw Error('Evento '+e.seq+': el contenido no coincide con su huella')
  }
  function aplicar(m,eventos,comprobar=true){
    for(const e of eventos){
      if(comprobar)revisar(e,m)
      const d=e.datos,t=d.id&&m.trabajos[d.id]
      if(!t&&['avance','importado','error','orden'].includes(e.tipo))throw Error('Evento '+e.seq+': encargo desconocido')
      if(e.tipo==='ronda'){m.estado=d.estado;m.motivo=d.motivo||'';if(d.ronda)m.ronda=d.ronda}
      else if(e.tipo==='propuesto'){
        m.trabajos[d.id]={id:d.id,clave:d.clave,lab:d.lab,entrada:d.entrada,regla:d.regla,motivo:d.motivo,padre:d.padre||null,prioridad:d.prioridad,nivel:d.nivel||0,estado:'pendiente',propuesto:e.en,rol:e.rol,ronda:d.ronda??null,campana:null,errores:[]}
        m.claves[d.clave]=d.id
      }else if(e.tipo==='avance'){
        t.campana??={ensayos:[],decisiones:[]};const {ensayos,decisiones,...resto}=d.cambio
        t.campana.ensayos.push(...ensayos);t.campana.decisiones.push(...decisiones);Object.assign(t.campana,resto);t.estado=t.campana.estado;t.ultimo=e.en
      }else if(e.tipo==='importado'){t.campana=d.campana;t.estado=d.campana.estado;t.importado=true;t.ultimo=e.en}
      else if(e.tipo==='error'){t.errores.push({en:e.en,mensaje:d.mensaje});m.errores++;if(d.definitivo)t.estado='error'}
      else if(e.tipo==='orden'){
        if(d.accion==='cancelar')t.estado='cancelada'
        // Continúa donde se dejó, delante de las propuestas del equipo. Lo anterior no se borra.
        else if(d.accion==='reabrir'){t.estado='pendiente';t.prioridad=100;t.reabierta=true}
      }
      else if(e.tipo==='conocimiento')m.conocimiento[d.clave]={...d,en:e.en}
      else if(e.tipo==='necesidad'){
        const n=m.necesidades[d.dato]??={dato:d.dato,nombre:d.nombre,medir:d.medir,trabajos:[]}
        if(!n.trabajos.includes(d.trabajo))n.trabajos.push(d.trabajo)
      }else if(e.tipo==='rechazado')m.rechazos.push({en:e.en,...d})
      m.seq=e.seq;m.cabeza=e.hash
    }
    return m
  }
  const reconstruir=eventos=>aplicar(vacia(),eventos)
  const terminado=t=>FINALES.includes(t.estado)
  return {VERSION,INICIO,TIPOS,vacia,sellar,aplicar,reconstruir,terminado}
})()
if(typeof module==='object')module.exports=Memoria
// Reglas que deciden qué investigar después. Solo proponen: el cálculo es de Laboratorios.
const Investigadores=(()=>{
  const nodo=typeof module==='object',C=nodo?require('../termica/campana'):CampanaTermica,T=nodo?require('../termica/modelo'):Termica,
    L=nodo?require('./laboratorios'):Laboratorios,I=nodo?require('./incertidumbre'):Incertidumbre,H=nodo?require('../termica/huella'):Huella,E=nodo?require('../termica/evidencia'):EvidenciaTermica
  const LIMITES=Object.freeze({porRonda:[1,60],nivel:6,reintentos:3})
  const CONDICIONES=[['un depósito pequeño, de 50 L',{volumen_m3:.05}],['un depósito grande, de 1000 L',{volumen_m3:1}],['un garaje en invierno, a 5 °C',{Tamb_K:T.KELVIN+5}],
    ['un día completo',{duracion_s:86400}],['un aislamiento delgado, de 20 mm',{e_m:.02}],['un depósito con la fuga medida en uno real, +1,1 W/K',{puentes_W_K:E.FUGA_REAL}]]
  // La familia agrupa la misma afirmación probada en depósitos distintos.
  const familia=h=>H.de({texto:h.texto,metrica:h.metrica,op:h.op,umbral:h.umbral}).slice(0,16)
  const semilla=x=>parseInt(H.de(x).slice(0,8),16)

  function candidatos(m){
    const r=[],trabajos=Object.values(m.trabajos)
    for(const t of trabajos){
      const c=t.campana;if(!c||t.estado!=='completa'||t.lab!=='termico')continue
      if(c.propuesta?.continuar&&t.nivel<LIMITES.nivel)r.push({lab:'termico',entrada:c.propuesta,rol:'Vega',regla:'acotar',prioridad:90,padre:t.id,nivel:t.nivel+1,motivo:'Una hipótesis falló por el espesor. Busco el valor que sí la cumpliría.'})
      const dudar=(h,motivo,prioridad=80-t.nivel)=>{const e={base:c.base,hipotesis:h};r.push({lab:'incertidumbre',entrada:{...e,semilla:semilla({base:e.base,ref:h.ref,prueba:h.prueba,metrica:h.metrica,op:h.op,umbral:h.umbral})},rol:'Sócrates',regla:'dudar',prioridad,padre:t.id,nivel:t.nivel+1,motivo})}
      // En una búsqueda solo se examina la respuesta final, no cada tanteo intermedio.
      const fin=c.propuesta?.respuesta
      if(fin){const h=c.hipotesis[0],mm=(fin.cumple_m*1000).toLocaleString('es-ES',{maximumFractionDigits:1});dudar({...h,prueba:{...h.prueba,e_m:fin.cumple_m},texto:'Con '+mm+' mm se alcanza el objetivo.'},'La búsqueda terminó en '+mm+' mm. Mido cuánto depende esa respuesta de los supuestos.')}
      else if(t.regla!=='acotar')c.veredictos.forEach((v,i)=>{
        if(v.solidez==='frágil')dudar(c.hipotesis[i],'La conclusión H'+(i+1)+' cambia con «'+v.cambianCon[0]+'». Mido cuánto depende de los supuestos.')
        // Lo que sale bien es lo que más conviene intentar tumbar: la sensibilidad solo prueba un cambio cada vez.
        else if(v.estado==='respaldada')dudar(c.hipotesis[i],'H'+(i+1)+' salió bien. Intento tumbarla variando todos los supuestos a la vez.',45)
      })
    }
    for(const [k,p] of Object.entries(C.PLANTILLAS)){
      const base={...T.BASE,...p.base},propio=(b,prioridad,regla,motivo,rol)=>r.push({lab:'termico',entrada:{pregunta:p.pregunta,base:b,hipotesis:p.crear(b)},rol,regla,prioridad,padre:null,nivel:0,motivo})
      propio(base,60,'iniciar','Pregunta de partida sin estudiar: '+p.nombre.toLowerCase()+'.','Atlas')
      CONDICIONES.forEach(([n,o],i)=>propio({...base,...o},50-i,'generalizar','Compruebo si «'+p.nombre.toLowerCase()+'» da lo mismo en '+n+'.','Curie'))
    }
    return r.sort((a,b)=>b.prioridad-a.prioridad)
  }
  // Devuelve la mejor propuesta que la memoria no haya visto ya.
  function decidir(m){
    for(const x of candidatos(m)){
      const e=L.pedir(x.lab).normalizar(x.entrada),clave=L.clave(x.lab,e)
      if(!m.claves[clave]&&!m.rechazos.some(r=>r.clave===clave))return {...x,entrada:e,clave}
    }
    return null
  }
  // Conclusiones de una campaña terminada, siempre como predicción del modelo.
  function aprender(m,t,c){
    const r=[]
    if(t.lab==='termico')for(const v of c.veredictos){
      const h=c.hipotesis[v.h],id={base:c.base,hipotesis:{ref:h.ref,prueba:h.prueba,metrica:h.metrica,op:h.op,umbral:h.umbral}}
      r.push({tipo:'conocimiento',rol:'Minerva',datos:{clave:H.de(id).slice(0,24),familia:familia(h),regla:t.regla||'encargo',enunciado:h.texto,estado:v.estado,solidez:v.solidez,valor:v.valor,unidad:C.METRICAS[h.metrica].unidad,
        condiciones:describirBase(c.base),trabajo:t.id,nivelEvidencia:'predicción del modelo',motivo:v.motivo||''}})
    }
    const p=c.propuesta?.respuesta
    if(p)r.push({tipo:'conocimiento',rol:'Minerva',datos:{clave:H.de({t:t.id,p}).slice(0,24),familia:'umbral-'+t.id,enunciado:c.pregunta+' Entre '+(p.falla_m*1000).toLocaleString('es-ES',{maximumFractionDigits:1})+' y '+(p.cumple_m*1000).toLocaleString('es-ES',{maximumFractionDigits:1})+' mm.',
      estado:'acotada',solidez:c.veredictos.some(v=>v.solidez==='frágil')?'frágil':'estable',valor:null,unidad:'',condiciones:describirBase(c.base),trabajo:t.id,nivelEvidencia:'predicción del modelo',motivo:''}})
    if(t.lab==='incertidumbre'&&c.resumen){
      const h=c.hipotesis,id={base:c.base,hipotesis:{ref:h.ref,prueba:h.prueba,metrica:h.metrica,op:h.op,umbral:h.umbral}},clave=H.de(id).slice(0,24),previo=m.conocimiento[clave]
      if(previo){const {en,...k}=previo;r.push({tipo:'conocimiento',rol:'Sócrates',datos:{...k,solidez:c.veredictos[0].estado,fraccion:c.resumen.fraccion,revision:t.id}})}
      if(c.veredictos[0].estado==='indecisa'){const q=c.resumen.influencia[0];r.push({tipo:'necesidad',rol:'Sócrates',datos:{dato:q.clave,nombre:q.nombre,medir:I.RANGOS[q.clave].medir,trabajo:t.id}})}
    }
    return r
  }
  const describirBase=b=>Math.round(b.volumen_m3*1000)+' L, de '+Math.round(b.T0_K-T.KELVIN)+' °C con ambiente a '+Math.round(b.Tamb_K-T.KELVIN)+' °C, '+(b.duracion_s/3600)+' h'+(b.potencia_W?', '+b.potencia_W+' W':'')+', '+Math.round(b.e_m*1000)+' mm'+(b.puentes_W_K?', +'+b.puentes_W_K.toLocaleString('es-ES')+' W/K de fuga':'')
  // ¿La misma afirmación se sostiene en todos los depósitos probados?
  function generalizaciones(m){
    const g={}
    for(const k of Object.values(m.conocimiento)){if(k.regla==='acotar'||!['respaldada','refutada'].includes(k.estado))continue;const f=g[k.familia]??={enunciado:k.enunciado,si:[],no:[]};f[k.estado==='respaldada'?'si':'no'].push(k)}
    for(const f of Object.values(g)){const x=f.si.filter(k=>k.fraccion!==undefined);f.examinadas=x.length;f.resisten=x.filter(k=>k.solidez==='resistente').length;f.peor=x.length?x.reduce((a,b)=>b.fraccion<a.fraccion?b:a):null}
    return Object.values(g).filter(f=>f.si.length+f.no.length>1).sort((a,b)=>b.si.length+b.no.length-a.si.length-a.no.length)
  }
  return {LIMITES,CONDICIONES,candidatos,decidir,aprender,generalizaciones,describirBase}
})()
if(typeof module==='object')module.exports=Investigadores
// Un paso = un lote indivisible de eventos. Si el equipo se apaga, se pierde como mucho el paso en curso.
const Coordinador=(()=>{
  const nodo=typeof module==='object',Me=nodo?require('./memoria'):Memoria,L=nodo?require('./laboratorios'):Laboratorios,In=nodo?require('./investigadores'):Investigadores,
    H=nodo?require('../termica/huella'):Huella
  const copia=x=>JSON.parse(JSON.stringify(x))
  const activo=m=>Object.values(m.trabajos).find(t=>['activa','pausada'].includes(t.estado))
  const pendientes=m=>Object.values(m.trabajos).filter(t=>t.estado==='pendiente').sort((a,b)=>b.prioridad-a.prioridad||a.propuesto.localeCompare(b.propuesto))
  const encargado=t=>t.regla==='encargo'||!!t.reabierta
  const hechos=m=>m.ronda?Object.values(m.trabajos).filter(t=>t.ronda===m.ronda.num&&t.campana).length:0
  const proponer=(m,x)=>({tipo:'propuesto',rol:x.rol,datos:{id:'I-'+x.clave.slice(0,12),clave:x.clave,lab:x.lab,entrada:x.entrada,regla:x.regla,motivo:x.motivo,padre:x.padre,prioridad:x.prioridad,nivel:x.nivel,ronda:m.ronda?.num??null}})
  // Solo se guardan los campos que cambian; los ensayos se añaden y nunca se reescriben.
  function cambio(a,c){
    const r={ensayos:c.ensayos.slice(a?a.ensayos.length:0).map(({corridas,...e})=>e),decisiones:c.decisiones.slice(a?a.decisiones.length:0)}
    for(const k of Object.keys(c))if(!['ensayos','decisiones'].includes(k)&&(!a||H.canonico(a[k]===undefined?null:a[k])!==H.canonico(c[k]===undefined?null:c[k])))r[k]=c[k]
    return r
  }
  function paso(m){
    if(m.estado!=='investigando')return []
    let t=activo(m)
    if(!t){
      // Ronda solo de encargos: hace lo pedido por una persona y para, sin elegir preguntas propias.
      if(m.ronda.solo==='encargos'){
        t=pendientes(m).find(encargado)
        if(!t)return [{tipo:'ronda',rol:'Atlas',datos:{estado:'parada',motivo:'Encargos terminados.'}}]
      }else if(hechos(m)>=m.ronda.limite)return [{tipo:'ronda',rol:'Atlas',datos:{estado:'parada',motivo:'Ronda terminada: '+m.ronda.limite+' investigaciones. La memoria queda guardada para la siguiente.'}}]
      t??=pendientes(m)[0]
      if(!t){
        const x=In.decidir(m)
        if(x)return [proponer(m,x)]
        const n=Object.values(m.necesidades).sort((a,b)=>b.trabajos.length-a.trabajos.length)[0]
        return [{tipo:'ronda',rol:'Atlas',datos:{estado:'agotada',motivo:'No quedan preguntas que estas reglas puedan resolver calculando.'+(n?' Lo siguiente es medir: '+n.nombre.toLowerCase()+'.':'')}}]
      }
    }
    try{
      const lab=L.pedir(t.lab),antes=t.campana,c=antes?copia(antes):lab.crear(t.entrada,t.id)
      if(antes&&(antes.modelo+'/'+antes.protocolo)!==lab.version)throw Object.assign(Error('La campaña empezó con otra versión del motor'),{definitivo:true})
      lab.avanzar(c)
      const r=[{tipo:'avance',rol:c.decisiones.at(-1)?.rol||null,datos:{id:t.id,cambio:cambio(antes,c)}}]
      if(c.estado!=='activa')r.push(...In.aprender(m,t,copia(c)))
      return r
    }catch(e){
      const n=t.errores.length+1,definitivo=!!e.definitivo||n>=In.LIMITES.reintentos
      return [{tipo:'error',rol:'Sócrates',datos:{id:t.id,mensaje:String(e.message).slice(0,500),intento:n,definitivo}}]
    }
  }
  function orden(m,o){
    const {accion}=o
    if(accion==='investigar'){
      if(m.estado==='investigando')throw Error('Ya se está investigando')
      const [a,b]=In.LIMITES.porRonda;if(!Number.isInteger(o.limite)||o.limite<a||o.limite>b)throw Error('El límite por ronda va de '+a+' a '+b)
      return [{tipo:'ronda',rol:'Dirección',datos:{estado:'investigando',ronda:{num:(m.ronda?.num||0)+1,limite:o.limite,...(o.solo==='encargos'?{solo:o.solo}:{})}}}]
    }
    if(accion==='pausar'&&m.estado==='investigando')return [{tipo:'ronda',rol:'Dirección',datos:{estado:'pausada',motivo:'Pausada por dirección.'}}]
    if(accion==='reanudar'&&m.estado==='pausada')return [{tipo:'ronda',rol:'Dirección',datos:{estado:'investigando'}}]
    if(accion==='cancelar'){const t=m.trabajos[o.id];if(!t||Me.terminado(t))throw Error('Ese encargo no se puede cancelar');return [{tipo:'orden',rol:'Dirección',datos:{id:o.id,accion}}]}
    if(accion==='reabrir'){const t=m.trabajos[o.id];if(!t||!['cancelada','error','pendiente'].includes(t.estado))throw Error('Ese encargo no se puede reabrir');return [{tipo:'orden',rol:'Dirección',datos:{id:o.id,accion}}]}
    if(accion==='encargar'){
      const e=L.pedir(o.lab).normalizar(o.entrada),clave=L.clave(o.lab,e)
      if(m.claves[clave])return [{tipo:'rechazado',rol:'Minerva',datos:{clave,motivo:'Ya está en la memoria.',trabajo:m.claves[clave],origen:o.origen||'dirección'}}]
      return [proponer({ronda:null},{lab:o.lab,entrada:e,clave,rol:o.origen||'Dirección',regla:'encargo',motivo:String(o.motivo||'Encargo directo.').slice(0,300),padre:null,prioridad:100,nivel:0})]
    }
    if(accion==='importar'){ // campaña ya ejecutada en el laboratorio térmico
      const c=o.campana,lab=L.pedir('termico')
      if(!c||!['completa','inconclusa'].includes(c.estado))throw Error('Solo se importan campañas terminadas')
      const e=lab.normalizar({pregunta:c.pregunta,base:c.base,hipotesis:c.hipotesis,origen:c.origen}),clave=L.clave('termico',e)
      if(m.claves[clave])return [{tipo:'rechazado',rol:'Minerva',datos:{clave,motivo:'Ya está en la memoria.',trabajo:m.claves[clave],origen:'cuaderno'}}]
      const v=lab.verificar(c)
      if(!v.ok)return [{tipo:'rechazado',rol:'Sócrates',datos:{clave,motivo:'No se reproduce. '+v.motivo,origen:'cuaderno'}}]
      const p=proponer({ronda:null},{lab:'termico',entrada:e,clave,rol:'Dirección',regla:'encargo',motivo:'Campaña traída del laboratorio térmico y reproducida antes de aceptarla.',padre:null,prioridad:100,nivel:0})
      const limpia={...copia(c),ensayos:c.ensayos.map(({corridas,...x})=>x)}
      return [p,{tipo:'importado',rol:'Minerva',datos:{id:p.datos.id,campana:limpia}},...In.aprender(m,{id:p.datos.id,lab:'termico'},limpia)]
    }
    throw Error('Orden no válida ahora')
  }
  function verificarTodo(m){return Object.values(m.trabajos).filter(t=>t.campana&&['completa','inconclusa'].includes(t.estado)).map(t=>({id:t.id,...L.pedir(t.lab).verificar(t.campana)}))}
  return {paso,orden,activo,pendientes,encargado,hechos,verificarTodo}
})()
if(typeof module==='object')module.exports=Coordinador
// Contrato v1 entre ciencia (B) y campus (A). Solo lectura: la vista no cambia el estado científico.
const Contrato=(()=>{
  const nodo=typeof module==='object',L=nodo?require('./laboratorios'):Laboratorios,Co=nodo?require('./coordinador'):Coordinador,Me=nodo?require('./memoria'):Memoria
  const exigir=(ok,m)=>{if(!ok)throw Error(m)},fin=x=>typeof x==='number'&&Number.isFinite(x)
  const ROLES={Atlas:['Dirección','Centro de control'],Vega:['Ingeniería','Taller'],Newton:['Física','Laboratorio térmico'],Euler:['Cálculo','Sala de cálculo'],
    Curie:['Materiales','Zona de ensayos'],Sócrates:['Revisión','Sala de revisión'],Minerva:['Archivo','Biblioteca']}
  const ESTADOS=['espera','trabajando','revisando','fallo'],TAREAS=['pendiente','activa','completa','inconclusa','cancelada','error']
  function validarTelemetria(filas){
    exigir(Array.isArray(filas)&&filas.length,'Telemetría vacía');let t=null,T=null
    filas.forEach((x,i)=>{
      const d='Intervalo '+i+': ';for(const k of ['tStart_s','dt_s','requested_J','delivered_J','temperature_K','losses_J'])exigir(fin(x[k]),d+k+' no es un número finito')
      exigir(typeof x.runId==='string'&&x.runId===filas[0].runId,d+'runId');exigir(x.stepIndex===i,d+'stepIndex no consecutivo')
      exigir(x.dt_s>0,d+'dt_s debe ser positivo');exigir(t===null||Math.abs(x.tStart_s-t)<1e-6,d+'hueco o solape temporal')
      exigir(x.delivered_J>=0&&x.delivered_J<=x.requested_J,d+'energía recibida fuera de [0, pedida]');exigir(['full','partial','none'].includes(x.state),d+'state')
      const e=x.delivered_J===0?'none':x.delivered_J>=x.requested_J*(1-1e-9)?'full':'partial';exigir(x.state===e,d+'state debería ser '+e)
      exigir(x.temperature_K>0,d+'temperatura absoluta');exigir(typeof x.modelVersion==='string'&&x.modelVersion,d+'modelVersion')
      if(x.temperatureStart_K!==undefined){exigir(fin(x.temperatureStart_K)&&(T===null||Math.abs(x.temperatureStart_K-T)<1e-9),d+'salto de temperatura');T=x.temperature_K}
      t=x.tStart_s+x.dt_s
    });return true
  }
  // Instantánea de quién hace qué. «regla» significa que no hay una IA detrás del personaje.
  function campus(m,en=new Date().toISOString()){
    const a=Co.activo(m),ultima=a?.campana?.decisiones.at(-1),activo=m.estado==='investigando',tipo=a?.campana?.ensayos.at(-1)
    const rolActivo=a?(ultima?.rol||a.rol):null
    const trabajadores=Object.entries(ROLES).map(([nombre,[funcion,sala]])=>{
      const su=nombre===rolActivo&&activo
      return {nombre,funcion,sala,agente:'regla',estado:su?(tipo?.estado==='fallido'?'fallo':nombre==='Sócrates'?'revisando':'trabajando'):'espera',tarea:su?ultima?.texto||a.motivo:null,encargo:su?a.id:null}
    })
    const tareas=Object.values(m.trabajos).map(t=>({id:t.id,laboratorio:L.todos[t.lab].nombre,sala:L.todos[t.lab].sala,titulo:t.campana?.pregunta||t.entrada.pregunta||t.entrada.hipotesis?.texto||'',
      estado:t.estado==='pausada'?'activa':t.estado,responsable:Object.hasOwn(ROLES,t.rol)?t.rol:'Atlas',depende:t.padre,motivo:t.motivo,progreso:{hechos:t.campana?.ensayos.length||0,limite:t.campana?.presupuesto||12},
      fallos:(t.campana?.ensayos.filter(e=>e.estado==='fallido').length||0)+t.errores.length,resultado:Me.terminado(t)?t.campana?.informe||null:null}))
    const b=a&&(a.entrada.base),inventario=b?[{id:'deposito-'+a.id,tipo:'depósito virtual',volumen_m3:b.volumen_m3,esbeltez:b.esbeltez,aislamiento_m:b.e_m,temperaturaInicial_K:b.T0_K,ambiente_K:b.Tamb_K,encargo:a.id}]:[]
    return {formato:'genesis.campus',contrato:'v1',secuencia:m.seq,huella:m.cabeza,en,reloj:'tiempo real de cálculo, no tiempo físico simulado',estado:m.estado,motivo:m.motivo,trabajadores,tareas,inventario}
  }
  function validarCampus(c){
    exigir(c?.formato==='genesis.campus'&&c.contrato==='v1','Formato o versión');exigir(Number.isInteger(c.secuencia)&&/^[0-9a-f]{64}$/.test(c.huella),'Secuencia o huella')
    const ids=new Set(c.tareas.map(t=>t.id));exigir(ids.size===c.tareas.length,'Tareas repetidas')
    for(const t of c.tareas){exigir(TAREAS.includes(t.estado),t.id+': estado '+t.estado);exigir(t.depende===null||ids.has(t.depende),t.id+': dependencia desconocida');exigir(t.progreso.hechos>=0&&t.progreso.hechos<=t.progreso.limite,t.id+': progreso');exigir(Object.hasOwn(ROLES,t.responsable),t.id+': responsable')}
    for(const w of c.trabajadores){exigir(ESTADOS.includes(w.estado)&&w.agente==='regla',w.nombre+': estado');exigir(w.encargo===null||ids.has(w.encargo),w.nombre+': encargo')}
    exigir(c.trabajadores.filter(w=>w.estado!=='espera').length<=1,'Solo un papel actúa a la vez');return true
  }
  return {ROLES,ESTADOS,TAREAS,validarTelemetria,campus,validarCampus}
})()
if(typeof module==='object')module.exports=Contrato
// Cálculo fuera del dibujo. El hilo tiene su propia copia de la memoria, recibe los mismos eventos y solo propone pasos.
const HiloCiencia=(()=>{
  const nodo=typeof module==='object',Me=nodo?require('../memoria'):Memoria,Co=nodo?require('../coordinador'):Coordinador,L=nodo?require('../laboratorios'):Laboratorios
  function obrero(){
    let m=Me.vacia()
    const hacer={
      // Comprueba la cadena entera. Devuelve null si está sana.
      cargar(ev){const r=Me.vacia();try{Me.aplicar(r,ev)}catch(e){return e.message}m=r;return null},
      aplicar(ev){Me.aplicar(m,ev,false);return null},
      paso:()=>({seq:m.seq,borradores:Co.paso(m)}),
      verificar(id){const t=m.trabajos[id];if(!t?.campana)throw Error('Ese encargo no tiene resultados');const {ok,motivo='',ensayos=0}=L.pedir(t.lab).verificar(t.campana);return {ok,motivo,ensayos}},
      cadena(ev){try{Me.reconstruir(ev);return null}catch(e){return e.message}}}
    return (que,dato)=>hacer[que](dato)
  }
  const directo=()=>{const o=obrero();return {tipo:'principal',pedir:async(q,d)=>o(q,d===undefined?d:JSON.parse(JSON.stringify(d))),cerrar(){}}}
  // fuente: función que define los motores. Se ejecuta igual en el hilo y fuera, así no hay dos versiones del cálculo.
  function aparte(fuente){
    const url=URL.createObjectURL(new Blob(['const {HiloCiencia}=('+fuente+')();const o=HiloCiencia.obrero();onmessage=({data:{n,que,dato}})=>{try{postMessage({n,ok:true,r:o(que,dato)})}catch(e){postMessage({n,ok:false,r:String(e.message)})}}'],{type:'text/javascript'}))
    const w=new Worker(url),espera=new Map();let n=0,roto=null
    const romper=e=>{roto=Error('El hilo de cálculo se detuvo. '+(e.message||''));for(const {no} of espera.values())no(roto);espera.clear()}
    w.onerror=romper;w.onmessage=({data})=>{const p=espera.get(data.n);espera.delete(data.n);if(p)data.ok?p.ok(data.r):p.no(Error(data.r))}
    return {tipo:'aparte',pedir:(que,dato)=>roto?Promise.reject(roto):new Promise((ok,no)=>{espera.set(++n,{ok,no});w.postMessage({n,que,dato})}),cerrar(){w.terminate();URL.revokeObjectURL(url);romper(Error('cerrado'))}}
  }
  return {obrero,directo,aparte}
})()
if(typeof module==='object')module.exports=HiloCiencia
// Colector solar ideal en el espacio: cuánta luz llega, cuánta se convierte y a dónde va el resto. genesis.solar/v1, propuesta.
// La eficiencia es fija y la pone quien pregunta. No calcula temperatura, sombras ni desgaste.
const SolarGenesis=(()=>{
  const VERSION='solar-1.0',FORMATO='genesis.solar',CONTRATO='v1',UA=149597870700,S0=1361,ROTULO='Cálculo ideal con eficiencia supuesta. No es el diseño de una instalación.'
  const BASE=Object.freeze({distancia_UA:1,superficie_m2:1,inclinacion_grados:0,eficiencia_pct:30,reflejo_pct:0,perdidas_pct:0,horas_luz:24})
  const LIMITES=Object.freeze({distancia_UA:[.05,50],superficie_m2:[0,1e12],inclinacion_grados:[0,180],eficiencia_pct:[0,100],reflejo_pct:[0,100],perdidas_pct:[0,100],horas_luz:[0,8760]})
  const UNIDADES=Object.freeze({flujo:'W/m²',incidente:'W',reflejada:'W',convertida:'W',calor:'W',perdida:'W',util:'W',energia_J:'J',energia_kWh:'kWh',fraccionSol:'1'})
  // Naves con potencia publicada cerca de la Tierra y lejos. Cifras de diseño o de divulgación, no telemetría.
  const NAVES=Object.freeze([{id:'dawn',nombre:'Dawn',superficie_m2:36.4,cerca_W:10300,lejos:[[3,1300]]},{id:'psyche',nombre:'Psyche',superficie_m2:75,cerca_W:21000,lejos:[[2.5,3400],[3.3,2300]]},{id:'juno',nombre:'Juno',superficie_m2:72,cerca_W:14000,lejos:[[5.4,500]]}])
  function validar(o={}){for(const k in o)if(!Object.hasOwn(BASE,k))throw Error('Parámetro desconocido: '+k);const p={...BASE,...o};for(const [k,[a,b]] of Object.entries(LIMITES))if(typeof p[k]!=='number'||!(p[k]>=a&&p[k]<=b))throw Error(k+' fuera de intervalo ['+a+', '+b+']');if(p.eficiencia_pct+p.reflejo_pct>100)throw Error('Convertir y reflejar suman más de toda la luz');return p}
  const flujo=d=>S0/d**2
  function calcular(o){const p=validar(o),F=flujo(p.distancia_UA),c=p.inclinacion_grados>=90?0:Math.cos(p.inclinacion_grados*Math.PI/180),incidente=F*p.superficie_m2*c,reflejada=incidente*p.reflejo_pct/100,convertida=incidente*p.eficiencia_pct/100,calor=incidente-reflejada-convertida,perdida=convertida*p.perdidas_pct/100,util=convertida-perdida,s=p.horas_luz*3600
    return {formato:FORMATO,contrato:CONTRATO,rotulo:ROTULO,motor:VERSION,entrada:p,unidades:{...UNIDADES},resumen:{flujo:F,incidente,reflejada,convertida,calor,perdida,util,energia_J:util*s,energia_kWh:util*p.horas_luz/1000,fraccionSol:p.superficie_m2*c/(4*Math.PI*(p.distancia_UA*UA)**2)},comparado:p.distancia_UA>=1&&p.distancia_UA<=5.4,evidencia:{flujo:'valor nominal de la IAU, 1361 W/m² a 1 UA, y ley de la distancia',eficiencia_pct:'supuesta',reflejo_pct:'supuesto',perdidas_pct:'supuestas',horas_luz:'supuestas: todas con sol'},noModelado:['temperatura del panel','eclipses y sombras','desgaste','apuntado','masa','transmisión de la energía'],limites:['La eficiencia no cambia con la distancia. Cerca del Sol eso deja de ser cierto.','El calor es lo que sobra de la cuenta. No dice a qué temperatura llega el panel.'],protocolo:'investigacion/PROTOCOLO_G13.md'}}
  function comprobar(r){if(r?.formato!==FORMATO||r.contrato!==CONTRATO)throw Error('genesis.solar/v1: formato o versión');if(r.rotulo!==ROTULO||!r.noModelado?.includes('temperatura del panel'))throw Error('genesis.solar/v1: falta el rótulo o lo que no se modela');const q=r.resumen,e=Math.max(1,q.incidente)*1e-9;for(const k in UNIDADES)if(!(Number.isFinite(q[k])&&q[k]>=-e)||r.unidades[k]!==UNIDADES[k])throw Error('genesis.solar/v1: '+k);if(Math.abs(q.incidente-q.reflejada-q.convertida-q.calor)>e||Math.abs(q.convertida-q.perdida-q.util)>e||Math.abs(q.energia_J-q.util*r.entrada.horas_luz*3600)>1e-9*Math.max(1,q.energia_J))throw Error('genesis.solar/v1: el balance no cuadra');return true}
  // La ley de la distancia sola, contra lo publicado para cada nave.
  const contraste=()=>NAVES.flatMap(n=>n.lejos.map(([d,W])=>({id:n.id,nave:n.nombre,distancia_UA:d,publicada_W:W,calculada_W:n.cerca_W/d**2,error:n.cerca_W/d**2/W-1,eficienciaCerca:n.cerca_W/(S0*n.superficie_m2)})))
  return Object.freeze({VERSION,S0,UA,BASE,LIMITES,UNIDADES,ROTULO,NAVES,validar,flujo,calcular,comprobar,contraste})
})()
if(typeof module==='object'){module.exports=SolarGenesis;if(require.main===module){const [d=1,A=1,i=0,ef=30]=process.argv.slice(2).map(Number),r=SolarGenesis.calcular({distancia_UA:d,superficie_m2:A,inclinacion_grados:i,eficiencia_pct:ef});SolarGenesis.comprobar(r);console.log('A '+d+' UA: llegan '+r.resumen.flujo.toFixed(1)+' W/m², útiles '+r.resumen.util.toPrecision(5)+' W, calor '+r.resumen.calor.toPrecision(5)+' W');console.table(SolarGenesis.contraste().map(x=>({nave:x.nave,UA:x.distancia_UA,publicada_W:x.publicada_W,calculada_W:Math.round(x.calculada_W),error:(100*x.error).toFixed(0)+' %'})));console.log(r.rotulo)}}
// Luz y sombra de una órbita circular de la Tierra y lo que supone para una batería. genesis.orbita/v1, propuesta.
// Necesita SolarGenesis para la potencia. Ejes: ecuador y equinoccio de la fecha. Criterios en PROTOCOLO_G14.md.
const OrbitaGenesis=(()=>{
  const Solar=typeof SolarGenesis!=='undefined'?SolarGenesis:require('../solar/modelo')
  const VERSION='orbita-1.0',FORMATO='genesis.orbita',CONTRATO='v1',RT=6378.137,MU=398600.4418,J2=1.08262668e-3,RS=695700,RAD=Math.PI/180,MIN=6e4,ROTULO='Cálculo de una órbita ideal. No es el plan de una misión.'
  const DESDE=Date.UTC(2025,0,1),HASTA=Date.UTC(2029,0,1)
  const ORBITAS=Object.freeze([{id:'baja',nombre:'Como la Estación Espacial, 400 km',altura_km:400,inclinacion_grados:51.6},{id:'alba',nombre:'Siguiendo el amanecer, 800 km',altura_km:800,inclinacion_grados:98.6,sigueAlba:true},{id:'media',nombre:'Como los satélites GPS, 20.200 km',altura_km:20200,inclinacion_grados:55},{id:'geo',nombre:'Geoestacionaria, 35.786 km',altura_km:35786,inclinacion_grados:0}])
  const BASE=Object.freeze({altura_km:400,inclinacion_grados:51.6,nodo_grados:0,fecha:'2027-03-20',horas:24,superficie_m2:75,eficiencia_pct:30,demanda_W:10000,bateria_kWh:10,rendimiento_pct:95})
  const LIMITES=Object.freeze({altura_km:[300,60000],inclinacion_grados:[0,180],nodo_grados:[0,360],horas:[1,744],superficie_m2:[0,1e9],eficiencia_pct:[0,100],demanda_W:[0,1e12],bateria_kWh:[0,1e12],rendimiento_pct:[50,100]})
  const UNIDADES=Object.freeze({periodo_min:'min',vueltas:'1',sombraPorVuelta_min:'min',sombraMasLarga_min:'min',luz_pct:'%',beta_grados:'°',potenciaAlSol_W:'W',generada_kWh:'kWh',demandada_kWh:'kWh',servida_kWh:'kWh',noServida_kWh:'kWh',sobrante_kWh:'kWh',pierdeBateria_kWh:'kWh',cargaFinal_kWh:'kWh',bateriaMinima_kWh:'kWh'})
  const p3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],largo=a=>Math.sqrt(p3(a,a))
  function validar(o={}){for(const k in o)if(!Object.hasOwn(BASE,k))throw Error('Parámetro desconocido: '+k);const p={...BASE,...o};for(const [k,[a,b]] of Object.entries(LIMITES))if(typeof p[k]!=='number'||!(p[k]>=a&&p[k]<=b))throw Error(k+' fuera de intervalo ['+a+', '+b+']');const t=typeof p.fecha==='string'&&/^\d{4}-\d\d-\d\d$/.test(p.fecha)?Date.parse(p.fecha+'T00:00:00Z'):NaN;if(!(t>=DESDE&&t+p.horas*36e5<=HASTA)||new Date(t).toISOString().slice(0,10)!==p.fecha)throw Error('Fecha fuera de 2025–2028 o mal escrita');return p}
  // Sol visto desde la Tierra: fórmula corta del Almanaque Astronómico, 0,01° entre 1950 y 2050. Devuelve km.
  function sol(ms){const n=ms/864e5+2440587.5-2451545,g=(357.528+.9856003*n)*RAD,l=(280.46+.9856474*n+1.915*Math.sin(g)+.02*Math.sin(2*g))*RAD,e=(23.439-4e-7*n)*RAD,UA=1.00014-.01671*Math.cos(g)-.00014*Math.cos(2*g),r=UA*Solar.UA/1000;return {UA,v:[r*Math.cos(l),r*Math.cos(e)*Math.sin(l),r*Math.sin(e)*Math.sin(l)]}}
  // Parte del disco del Sol que se ve: radios aparentes del Sol (a) y la Tierra (b) y separación (c), en radianes.
  function visible(a,b,c){if(c>=a+b)return 1;if(c<=b-a)return 0;const x=Math.acos((c*c+a*a-b*b)/(2*c*a)),y=Math.acos((c*c+b*b-a*a)/(2*c*b));return 1-(a*a*x+b*b*y-Math.sqrt((-c+a+b)*(c+a-b)*(c-a+b)*(c+a+b))/2)/(Math.PI*a*a)}
  function luz(r,s){const d=[s[0]-r[0],s[1]-r[1],s[2]-r[2]],D=largo(d),R=largo(r);return visible(Math.asin(RS/D),Math.asin(RT/R),Math.acos(Math.max(-1,Math.min(1,-p3(r,d)/(R*D)))))}
  const periodo=h=>2*Math.PI*Math.sqrt((RT+h)**3/MU) // segundos
  // El ecuador abultado hace girar la órbita. Grados por segundo.
  const deriva=(h,i)=>-1.5*J2*(RT/(RT+h))**2*2*Math.PI/periodo(h)*Math.cos(i*RAD)/RAD
  function marco(h,i,nodo){const a=RT+h,c=Math.cos(nodo*RAD),s=Math.sin(nodo*RAD),ci=Math.cos(i*RAD),si=Math.sin(i*RAD);return {polo:[s*si,-c*si,ci],en:f=>{const x=a*Math.cos(f),y=a*Math.sin(f);return [x*c-y*s*ci,x*s+y*c*ci,y*si]}}}
  // Luz en una vuelta con el Sol quieto: minutos de sombra, contando la penumbra por la parte que tapa.
  function vuelta(ms,{altura_km:h,inclinacion_grados:i,nodo_grados:nodo},pasos=1440){const S=sol(ms),m=marco(h,i,nodo);let t=0;for(let k=0;k<pasos;k++)t+=1-luz(m.en(2*Math.PI*(k+.5)/pasos),S.v);return {sombra_min:t/pasos*periodo(h)/60,beta:Math.asin(p3(m.polo,S.v)/largo(S.v))/RAD,UA:S.UA}}
  // Nodo que deja la órbita sobre la línea del amanecer: 90° por detrás del Sol.
  const nodoAlba=ms=>{const v=sol(ms).v;return ((Math.atan2(v[1],v[0])/RAD+270)%360+360)%360}
  function anual(o,{desde=Date.UTC(2027,0,1),dias=365}={}){const r=[];for(let d=0;d<dias;d++){const ms=desde+d*864e5+432e5,nodo=o.sigueAlba?nodoAlba(ms):(((o.nodo_grados||0)+deriva(o.altura_km,o.inclinacion_grados)*(d+.5)*86400)%360+360)%360,v=vuelta(ms,{...o,nodo_grados:nodo},720);r.push({ms,...v})}const T=periodo(o.altura_km)/60,masLarga=r.reduce((a,x)=>x.sombra_min>a.sombra_min?x:a);return {periodo_min:T,dias:r,masLarga_min:masLarga.sombra_min,masLarga_ms:masLarga.ms,diasConSombra:r.filter(x=>x.sombra_min>0).length,pierde:r.reduce((a,x)=>a+x.sombra_min/T,0)/r.length}}
  // Batería minuto a minuto. Empieza llena. Devuelve lo servido y el final.
  function bateria(gen,dem_W,cap_kWh,rend,h){const e=Math.sqrt(rend/100),serie=new Float64Array(gen.length);let c=cap_kWh,servida=0,falta=0,sobra=0,pierde=0;for(let k=0;k<gen.length;k++){const g=gen[k]*h/1000,d=dem_W*h/1000;if(g>=d){const x=Math.min((g-d)*e,cap_kWh-c);c+=x;pierde+=x/e-x;sobra+=Math.max(0,g-d-x/e);servida+=d}else{const x=Math.min((d-g)/e,c);c-=x;pierde+=x-x*e;servida+=g+x*e;falta+=Math.max(0,d-g-x*e)}serie[k]=c}return {servida,falta,sobra,pierde,final:c,serie}}
  function calcular(o,{paso_s=60}={}){const p=validar(o),T=periodo(p.altura_km),t0=Date.parse(p.fecha+'T00:00:00Z'),n=Math.round(p.horas*3600/paso_s),h=paso_s/3600,w=deriva(p.altura_km,p.inclinacion_grados),L=new Float64Array(n),G=new Float64Array(n);let sombra=0,seguida=0,larga=0,a1=0
    for(let k=0;k<n;k++){const s=(k+.5)*paso_s,S=sol(t0+s*1000),m=marco(p.altura_km,p.inclinacion_grados,p.nodo_grados+w*s);L[k]=luz(m.en(2*Math.PI*s/T),S.v);a1=Solar.calcular({distancia_UA:S.UA,superficie_m2:p.superficie_m2,eficiencia_pct:p.eficiencia_pct}).resumen.util;G[k]=a1*L[k];sombra+=1-L[k];if(L[k]<1){seguida+=1-L[k];larga=Math.max(larga,seguida)}else seguida=0}
    const b=bateria(G,p.demanda_W,p.bateria_kWh,p.rendimiento_pct,h),suma=v=>v.reduce((a,x)=>a+x,0),gen=suma(G)*h/1000,dem=p.demanda_W*p.horas/1000,max=dem*2+1;let min=null;const enteras=Math.floor(n*paso_s/T),nv=enteras?Math.round(enteras*T/paso_s):n;let entra=0,sale=0;for(let k=0;k<nv;k++){const x=G[k]-p.demanda_W;if(x>0)entra+=x;else sale-=x}
    // Si en vueltas enteras el panel no repone lo que se gasta, ninguna batería basta: solo retrasa el fallo.
    if(entra*p.rendimiento_pct/100>=sale&&bateria(G,p.demanda_W,max,p.rendimiento_pct,h).falta<=1e-9){let u=0,v=max;if(bateria(G,p.demanda_W,0,p.rendimiento_pct,h).falta<=1e-9)v=0;for(let k=0;k<50&&v;k++){const m=(u+v)/2;bateria(G,p.demanda_W,m,p.rendimiento_pct,h).falta<=1e-9?v=m:u=m}min=v}
    const V=vuelta(t0+p.horas*18e5,{...p,nodo_grados:p.nodo_grados+w*p.horas*1800})
    return {formato:FORMATO,contrato:CONTRATO,rotulo:ROTULO,motor:VERSION,entrada:p,inicio_UTC:new Date(t0).toISOString(),paso_s,marco:'Tierra en el centro, ecuador y equinoccio de la fecha',fuente:'Sol: fórmula del Almanaque Astronómico, contrastada con JPL DE421',unidades:{...UNIDADES},resumen:{periodo_min:T/60,vueltas:p.horas*3600/T,sombraPorVuelta_min:V.sombra_min,sombraMasLarga_min:larga*paso_s/60,luz_pct:100*(1-sombra/n),beta_grados:V.beta,potenciaAlSol_W:a1,generada_kWh:gen,demandada_kWh:dem,servida_kWh:b.servida,noServida_kWh:b.falta,sobrante_kWh:b.sobra,pierdeBateria_kWh:b.pierde,cargaFinal_kWh:b.final,bateriaMinima_kWh:min},series:{luz:[...L],generacion_W:[...G],carga_kWh:[...b.serie]},evidencia:{sombra:'geometría, contrastada con DE421 en PROTOCOLO_G14.md',potencia:'genesis.solar/v1',demanda_W:'supuesta',bateria_kWh:'supuesta',rendimiento_pct:'supuesto, ida y vuelta',nodo_grados:'supuesto'},noModelado:['rozamiento con el aire','órbitas ovaladas','sombra de la Luna','luz desviada por el aire','temperatura','desgaste','transmisión de la energía'],limites:['El panel mira siempre al Sol.','La batería empieza llena.','bateriaMinima_kWh vacía significa que el panel no repone lo que se gasta.'],protocolo:'investigacion/PROTOCOLO_G14.md'}}
  function comprobar(r){const mal=m=>{throw Error('genesis.orbita/v1: '+m)};if(r?.formato!==FORMATO||r.contrato!==CONTRATO)mal('formato o versión');if(r.rotulo!==ROTULO||!r.noModelado?.includes('temperatura'))mal('falta el rótulo o lo que no se modela');const q=r.resumen;for(const k in UNIDADES)if(r.unidades[k]!==UNIDADES[k]||!(Number.isFinite(q[k])||k==='bateriaMinima_kWh'&&q[k]===null)||k!=='beta_grados'&&q[k]<0)mal(k);const n=Math.round(r.entrada.horas*3600/r.paso_s),s=r.series,e=1e-7*Math.max(1,q.generada_kWh,q.demandada_kWh);for(const k of ['luz','generacion_W','carga_kWh'])if(s[k]?.length!==n||!s[k].every(x=>Number.isFinite(x)&&x>=-1e-9))mal('serie '+k);if(s.luz.some(x=>x>1)||s.carga_kWh.some(x=>x>r.entrada.bateria_kWh+1e-9))mal('serie fuera de límites');const g=s.generacion_W.reduce((a,x)=>a+x,0)*r.paso_s/36e5;if(Math.abs(g-q.generada_kWh)>e||Math.abs(q.demandada_kWh-q.servida_kWh-q.noServida_kWh)>e||Math.abs(q.generada_kWh+r.entrada.bateria_kWh-q.cargaFinal_kWh-q.servida_kWh-q.sobrante_kWh-q.pierdeBateria_kWh)>e)mal('el balance no cuadra');return true}
  return Object.freeze({VERSION,ROTULO,BASE,LIMITES,UNIDADES,ORBITAS,RT,validar,sol,luz,periodo,deriva,marco,vuelta,nodoAlba,anual,calcular,comprobar})
})()
if(typeof module==='object'){module.exports=OrbitaGenesis;if(require.main===module){const O=OrbitaGenesis,[id='baja',fecha='2027-03-20']=process.argv.slice(2),o=O.ORBITAS.find(x=>x.id===id);if(!o)throw Error('Órbitas: '+O.ORBITAS.map(x=>x.id).join(', '));const r=O.calcular({altura_km:o.altura_km,inclinacion_grados:o.inclinacion_grados,fecha,nodo_grados:o.sigueAlba?O.nodoAlba(Date.parse(fecha)):0}),q=r.resumen;O.comprobar(r);console.log(o.nombre+', '+fecha+': da una vuelta cada '+q.periodo_min.toFixed(0)+' min y pasa '+q.sombraPorVuelta_min.toFixed(1)+' a la sombra. Para 10 kW hace falta una batería de '+(q.bateriaMinima_kWh===null?'ningún tamaño: falta panel':q.bateriaMinima_kWh.toFixed(1)+' kWh')+'.');console.log(r.rotulo)}}
// Lo que queda de la potencia: el panel se calienta y la batería se gasta. genesis.central/v1, propuesta.
// Necesita SolarGenesis y OrbitaGenesis. Criterios y fuentes en PROTOCOLO_G15.md.
const CentralGenesis=(()=>{
  const Solar=typeof SolarGenesis!=='undefined'?SolarGenesis:require('../solar/modelo'),Orbita=typeof OrbitaGenesis!=='undefined'?OrbitaGenesis:require('../orbita/modelo')
  const VERSION='central-1.1',FORMATO='genesis.central',CONTRATO='v1',SIGMA=5.670374419e-8,CERO=273.15,ROTULO='Cálculo con supuestos. No es el diseño de una instalación.'
  // Spectrolab XTJ Prime: ficha de 2018; absorción y emisión, ficha de 2016.
  const CELDA=Object.freeze({nombre:'Spectrolab XTJ Prime',eficiencia:.307,V:2.406,dV:-.0063,J:17.5,dJ:.005,T0:28,Tmin:15,Tmax:125,absorbe:.88,emite:.85})
  // Litio-ferrofosfato de tierra a 25 °C: ciclos completos hasta el 80 %. Sandia 2020, doi 10.1149/1945-7111/abae37.
  const CICLOS=Object.freeze({bajo:2500,medio:5800,alto:9000}),FIN=.8
  const BASE_PANEL=Object.freeze({distancia_UA:1,inclinacion_grados:0,superficie_m2:1,emiteDetras:.85}),LIM_PANEL={distancia_UA:[.05,50],inclinacion_grados:[0,90],superficie_m2:[0,1e9],emiteDetras:[.05,1]}
  const BASE_BAT=Object.freeze({orbita:'baja',demanda_W:10000,bateria_kWh:20,anios:10,ciclos:5800,rendimiento_pct:95,mueve_pct:0}),LIM_BAT={demanda_W:[0,1e12],bateria_kWh:[0,1e12],anios:[.1,15],ciclos:[500,20000],rendimiento_pct:[50,100],mueve_pct:[0,100]}
  const UNI_PANEL={flujo:'W/m²',temperatura_C:'°C',eficiencia_pct:'%',potencia_W:'W',calor_W:'W',fija_W:'W',pierde_pct:'%'},UNI_BAT={sombraMasLarga_min:'min',minima_kWh:'kWh',pasaPorAnio_kWh:'kWh',ciclosPorAnio:'1',capacidadFinal_pct:'%',dura_anios:'años',necesaria_kWh:'kWh',panelMinimo_W:'W'}
  function validar(B,L,o={}){for(const k in o)if(!Object.hasOwn(B,k))throw Error('Parámetro desconocido: '+k);const p={...B,...o};for(const [k,[a,b]] of Object.entries(L))if(typeof p[k]!=='number'||!(p[k]>=a&&p[k]<=b))throw Error(k+' fuera de intervalo ['+a+', '+b+']');return p}
  const eficiencia=T=>{const d=T-CELDA.T0;return CELDA.eficiencia*(1+CELDA.dV*d/CELDA.V)*(1+CELDA.dJ*d/CELDA.J)}
  const sale=(o,r)=>({formato:FORMATO,contrato:CONTRATO,rotulo:ROTULO,motor:VERSION,...o,...r,protocolo:'investigacion/PROTOCOLO_G15.md'})
  function panel(o){const p=validar(BASE_PANEL,LIM_PANEL,o),c=p.inclinacion_grados===90?0:Math.cos(p.inclinacion_grados*Math.PI/180),F=Solar.flujo(p.distancia_UA),S=F*c,g=T=>(CELDA.absorbe-eficiencia(T))*S-(CELDA.emite+p.emiteDetras)*SIGMA*(T+CERO)**4,A=p.superficie_m2
    // g baja al subir T: si en un extremo no cambia de signo, el equilibrio cae fuera de lo que dice la ficha.
    const lado=g(CELDA.Tmin)<0?'frío':g(CELDA.Tmax)>0?'calor':null,fija=CELDA.eficiencia*S*A;let u=CELDA.Tmin,v=CELDA.Tmax;if(!lado)for(let i=0;i<60;i++){const m=(u+v)/2;g(m)>0?u=m:v=m}const T=lado?null:(u+v)/2,e=lado?null:eficiencia(T)
    return sale({tipo:'panel'},{entrada:p,dentro:!lado,fuera:lado,unidades:{...UNI_PANEL},resumen:{flujo:F,temperatura_C:T,eficiencia_pct:lado?null:100*e,potencia_W:lado?null:e*S*A,calor_W:lado?null:(CELDA.absorbe-e)*S*A,fija_W:fija,pierde_pct:lado?null:100*(1-e/CELDA.eficiencia)},evidencia:{eficiencia:'ficha de '+CELDA.nombre+', de 15 a 125 °C',emiteDetras:'supuesta',temperatura:'equilibrio, sin contraste externo'},noModelado:['radiación que daña la célula','reflejo de un planeta','panel sin conectar, que se calienta más','huecos entre células','estructura'],limites:['Fuera de 15 a 125 °C no hay potencia: la ficha no llega.']})}
  function bateria(o){const p=validar(BASE_BAT,LIM_BAT,o),q=Orbita.ORBITAS.find(x=>x.id===p.orbita);if(!q)throw Error('Órbita desconocida');const a=Orbita.anual(q),r=Math.sqrt(p.rendimiento_pct/100),queda=1-p.mueve_pct/100,f=a.masLarga_min/a.periodo_min,minima=p.demanda_W*queda*a.masLarga_min/6e4/r,E=p.demanda_W*queda/1000*a.pierde*8766/r,C=p.bateria_kWh,por=C?E/C:null,gasta=(1-FIN)/p.ciclos // parte que pierde por ciclo completo
    const dura=!E?null:C<=minima?0:C/E*Math.min(1-FIN,1-minima/C)/gasta,final=!E?1:C?1-gasta*por*p.anios:0
    return sale({tipo:'bateria'},{entrada:p,unidades:{...UNI_BAT},dentro:final>=FIN-1e-12,resumen:{sombraMasLarga_min:a.masLarga_min,minima_kWh:minima,pasaPorAnio_kWh:E,ciclosPorAnio:por,capacidadFinal_pct:final>=FIN-1e-12?100*final:null,dura_anios:dura,necesaria_kWh:Math.max(minima+gasta*E*p.anios,E*p.anios/p.ciclos),panelMinimo_W:p.demanda_W*(1-f*queda+f*queda*100/p.rendimiento_pct)/(1-f)},evidencia:{ciclos:'celdas de tierra a 25 °C; leído a ojo en una figura, de 2.500 a 9.000 según el caso',sombra:'genesis.orbita/v1',demanda_W:'supuesta',mueve_pct:'supuesto: parte del gasto de la sombra que se hace con sol'},noModelado:['envejecer sin usarse','frío y calor','vacío','radiación','panel: se supone que siempre recarga'],limites:['El desgaste se cuenta por la energía que pasa, en línea recta y hasta el 80 %.','Más allá del 80 % no hay respuesta.']})}
  function comprobar(r){const mal=m=>{throw Error('genesis.central/v1: '+m)};if(r?.formato!==FORMATO||r.contrato!==CONTRATO||!['panel','bateria'].includes(r.tipo))mal('formato, versión o tipo');if(r.rotulo!==ROTULO||!r.noModelado?.length)mal('falta el rótulo o lo que no se modela');const U=r.tipo==='panel'?UNI_PANEL:UNI_BAT,q=r.resumen;for(const k in U)if(r.unidades[k]!==U[k]||!(q[k]===null||Number.isFinite(q[k])))mal(k);if(r.tipo==='panel'){if(r.dentro!==(q.potencia_W!==null))mal('potencia fuera de lo conocido');if(r.dentro){const S=q.flujo*Math.cos(r.entrada.inclinacion_grados*Math.PI/180)*r.entrada.superficie_m2;if(Math.abs(q.potencia_W+q.calor_W-CELDA.absorbe*S)>1e-6*Math.max(1,S)||Math.abs(q.calor_W-(CELDA.emite+r.entrada.emiteDetras)*SIGMA*(q.temperatura_C+CERO)**4*r.entrada.superficie_m2)>1e-6*Math.max(1,S))mal('el calor no cuadra')}}else if(r.dentro!==(q.capacidadFinal_pct!==null)||q.necesaria_kWh<q.minima_kWh)mal('batería');return true}
  return Object.freeze({VERSION,ROTULO,CELDA,CICLOS,BASE_PANEL,BASE_BAT,eficiencia,panel,bateria,comprobar})
})()
if(typeof module==='object'){module.exports=CentralGenesis;if(require.main===module){const C=CentralGenesis;console.table([1.05,1,.9,.8,.7,.6,.5].map(d=>{const r=C.panel({distancia_UA:d}),q=r.resumen,f=(x,n)=>x===null?'no lo sé':x.toFixed(n);return {UA:d,'°C':f(q.temperatura_C,0),'eficiencia %':f(q.eficiencia_pct,1),'W/m²':f(q.potencia_W,0),'con eficiencia fija':q.fija_W.toFixed(0)}}));console.table(['baja','alba','media','geo'].map(o=>{const q=C.bateria({orbita:o}).resumen;return {orbita:o,'mínima kWh':+q.minima_kWh.toFixed(1),'pasa kWh/año':Math.round(q.pasaPorAnio_kWh),'para 1 año':+C.bateria({orbita:o,anios:1}).resumen.necesaria_kWh.toFixed(1),'para 10 años':+q.necesaria_kWh.toFixed(1)}}));console.log(C.ROTULO)}}
// Inventarios abstractos de un lugar remoto sin personas: agua, aire y energía, día a día. genesis.recursos/v1, propuesta.
// No dice cómo se recicla ni sirve para decidir sobre la vida de nadie. Supuestos y criterios en PROTOCOLO_G17.md.
const RecursosGenesis=(()=>{
  const VERSION='recursos-1.0',FORMATO='genesis.recursos',CONTRATO='v1',ROTULO='Cuentas con supuestos, sin personas. No sirve para decidir sobre la vida de nadie.',COSAS=Object.freeze(['agua','aire'])
  const BASE=Object.freeze({dias:365,agua_uso:15,agua_recicla_pct:98,agua_fuga:0,agua_reserva:500,agua_kWh_kg:1,agua_averia_dias:180,agua_repuestos:2,aire_uso:3,aire_recicla_pct:50,aire_fuga:.1,aire_reserva:700,aire_kWh_kg:15,aire_averia_dias:180,aire_repuestos:2,reparar_dias:5,energia_kWh:200,resto_kWh:100,envejece_pct_ano:3,semilla:1})
  const L1=[0,1e5],LIMITES=Object.freeze({dias:[1,730],agua_uso:L1,agua_recicla_pct:[0,99.9],agua_fuga:L1,agua_reserva:[0,1e7],agua_kWh_kg:[0,1000],agua_averia_dias:[1,1e9],agua_repuestos:[0,50],aire_uso:L1,aire_recicla_pct:[0,99.9],aire_fuga:L1,aire_reserva:[0,1e7],aire_kWh_kg:[0,1000],aire_averia_dias:[1,1e9],aire_repuestos:[0,50],reparar_dias:[0,365],energia_kWh:[0,1e7],resto_kWh:[0,1e7],envejece_pct_ano:[0,50],semilla:[0,1e6]}),ENTEROS=['dias','agua_repuestos','aire_repuestos','reparar_dias','semilla']
  const UNIDADES=Object.freeze({gastado_kg:'kg',perdidoEnMarcha_kg:'kg',perdidoParado_kg:'kg',fuga_kg:'kg',falta_kg:'kg',queda_kg:'kg',averias:'1',diasParado:'día'})
  function validar(o={}){for(const k in o)if(!Object.hasOwn(BASE,k))throw Error('Parámetro desconocido: '+k);const p={...BASE,...o};for(const [k,[a,b]] of Object.entries(LIMITES))if(typeof p[k]!=='number'||!(p[k]>=a&&p[k]<=b)||ENTEROS.includes(k)&&!Number.isInteger(p[k]))throw Error(k+' fuera de intervalo ['+a+', '+b+']');return p}
  // La avería número n de cada equipo no depende de lo demás: así se comparan decisiones y no suertes.
  function azar(semilla,cosa,n){let t=(Math.imul(semilla+1,2654435761)+(cosa==='agua'?7919:104729)+Math.imul(n+1,69069))>>>0;for(let i=0;i<2;i++){t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);t=(t^t>>>14)>>>0}return (t+.5)/4294967296}
  function calcular(o){const p=validar(o),c={},eventos=[],serie=[],di=(dia,tipo,x)=>eventos.push({dia,tipo,...x});let servida=0,noServida=0,generada=0,sobra=0,corto=false
    for(const x of COSAS){const v={};for(const k of ['uso','recicla_pct','fuga','reserva','kWh_kg','averia_dias','repuestos'])v[k]=p[x+'_'+k];c[x]={v,hay:v.reserva,rep:v.repuestos,n:0,vuelve:0,parado:false,proxima:0,r:{gastado_kg:0,perdidoEnMarcha_kg:0,perdidoParado_kg:0,fuga_kg:0,falta_kg:0,queda_kg:0,averias:0,diasParado:0},primerFalta:null};c[x].proxima=-Math.log(azar(p.semilla,x,0))*v.averia_dias}
    for(let d=0;d<p.dias;d++){let E=p.energia_kWh*(1-p.envejece_pct_ano/100*d/365);generada+=E;let pedidaNo=0
      for(const x of COSAS){const q=c[x],r=q.r
        if(q.parado&&d>=q.vuelve){q.parado=false;q.proxima=d-Math.log(azar(p.semilla,x,q.n))*q.v.averia_dias;di(d,'vuelve',{cosa:x})}
        if(!q.parado&&q.proxima<d+1&&q.v.recicla_pct>0){q.n++;r.averias++;q.parado=true;if(q.rep>0){q.rep--;q.vuelve=d+p.reparar_dias;di(d,'averia',{cosa:x,repuestos:q.rep})}else{q.vuelve=Infinity;di(d,'averia',{cosa:x,repuestos:0});di(d,'sin-repuesto',{cosa:x})}if(q.vuelve<=d)q.parado=false,q.proxima=d+1-Math.log(azar(p.semilla,x,q.n))*q.v.averia_dias}
        // Primero se escapa la fuga; luego se usa lo que haya y se recupera una parte.
        const fuga=Math.min(q.hay,q.v.fuga);q.hay-=fuga;r.fuga_kg+=fuga;const uso=Math.min(q.hay,q.v.uso),falta=q.v.uso-uso;if(falta>1e-9){r.falta_kg+=falta;if(q.primerFalta===null){q.primerFalta=d;di(d,'agotado',{cosa:x})}}
        const ideal=q.parado?0:uso*q.v.recicla_pct/100,pide=ideal*q.v.kWh_kg,f=pide>E?E/pide:1,vuelve=ideal*f;E-=pide*f;servida+=pide*f;pedidaNo+=pide*(1-f)
        q.hay-=uso-vuelve;r.gastado_kg+=uso;r[q.parado?'perdidoParado_kg':'perdidoEnMarcha_kg']+=uso-vuelve;if(q.parado)r.diasParado++}
      const resto=Math.min(E,p.resto_kWh);servida+=resto;pedidaNo+=p.resto_kWh-resto;sobra+=E-resto;noServida+=pedidaNo;if(pedidaNo>1e-9&&!corto){corto=true;di(d,'sin-energia',{})}
      serie.push({agua:c.agua.hay,aire:c.aire.hay})}
    const r={};for(const x of COSAS){c[x].r.queda_kg=c[x].hay;r[x]=c[x].r}
    return {formato:FORMATO,contrato:CONTRATO,rotulo:ROTULO,motor:VERSION,entrada:p,unidades:{...UNIDADES},resumen:{...r,primeraFalta:{agua:c.agua.primerFalta,aire:c.aire.primerFalta},energia:{generada_kWh:generada,servida_kWh:servida,sobra_kWh:sobra,noServida_kWh:noServida}},serie,eventos,evidencia:{'98 % y 50 %':'publicados, vistos en extracto',resto:'supuestos'},noModelado:['personas y su salud','cómo se recicla','calidad del agua o del aire','reparaciones que fallan','baterías: la energía se cuadra por días'],limites:['Averías al azar con una media inventada.','No llega nada de fuera.'],protocolo:'investigacion/PROTOCOLO_G17.md'}}
  function comprobar(r){const mal=m=>{throw Error('genesis.recursos/v1: '+m)};if(r?.formato!==FORMATO||r.contrato!==CONTRATO)mal('formato o versión');if(r.rotulo!==ROTULO||!r.noModelado?.includes('personas y su salud'))mal('falta el rótulo o lo que no se modela');const p=r.entrada,e=r.resumen.energia;for(const x of COSAS){const q=r.resumen[x],y=p[x+'_reserva'];for(const k in UNIDADES)if(r.unidades[k]!==UNIDADES[k]||!Number.isFinite(q[k])||q[k]<-1e-6)mal(x+'.'+k);if(Math.abs(y-q.perdidoEnMarcha_kg-q.perdidoParado_kg-q.fuga_kg-q.queda_kg)>1e-6*Math.max(1,y))mal('el inventario de '+x+' no cuadra');if(Math.abs(q.gastado_kg+q.falta_kg-p[x+'_uso']*p.dias)>1e-6*Math.max(1,q.gastado_kg))mal('el uso de '+x+' no cuadra');if(q.falta_kg>1e-6!==(r.resumen.primeraFalta[x]!==null))mal('falta de '+x)}
    if(Math.abs(e.generada_kWh-e.servida_kWh-e.sobra_kWh)>1e-6*Math.max(1,e.generada_kWh)||e.noServida_kWh<-1e-6)mal('la energía no cuadra');if(r.serie.length!==p.dias||r.serie.some((s,i)=>COSAS.some(x=>s[x]<-1e-6||i&&s[x]>r.serie[i-1][x]+1e-6)))mal('un inventario que crece o baja de cero');return true}
  return Object.freeze({VERSION,ROTULO,COSAS,BASE,LIMITES,UNIDADES,validar,azar,calcular,comprobar})
})()
if(typeof module==='object'){module.exports=RecursosGenesis;if(require.main===module){const R=RecursosGenesis;console.table([30,180,365].flatMap(dias=>{const r=R.calcular({dias});R.comprobar(r);return R.COSAS.map(x=>{const q=r.resumen[x];return {días:dias,qué:x,'se pierde en marcha (kg)':Math.round(q.perdidoEnMarcha_kg),'se pierde parado (kg)':Math.round(q.perdidoParado_kg),averías:q.averias,'queda (kg)':Math.round(q.queda_kg),'falta (kg)':Math.round(q.falta_kg)}})}));console.log(R.ROTULO)}}
// Trabajo para Kepler y Faraday: un laboratorio más, con sus reglas, para el mismo coordinador y la misma memoria.
// Son reglas escritas, no una IA. No cambia nada hasta llamar a instalar(). Uso: node equipo.js investigar [n] | estado | verificar
const EquipoEspacio=(()=>{
  const nodo=typeof module==='object',L=nodo?require('../laboratorios'):Laboratorios,In=nodo?require('../investigadores'):Investigadores,Ct=nodo?require('../contrato'):Contrato,Hu=nodo?require('../../termica/huella'):Huella,O=nodo?require('../orbita/modelo'):OrbitaGenesis,Ce=nodo?require('../central/modelo'):CentralGenesis,Re=nodo?require('../recursos/modelo'):RecursosGenesis
  const PROTOCOLO='equipo-espacio-1.1',MODELO=O.VERSION+'+'+Ce.VERSION+'+'+Re.VERSION,SORTEOS=200,PIEZA_kg=40,PRESUPUESTO=12,RAD=Math.PI/180,ROLES={Kepler:['Astronomía','Observatorio'],Faraday:['Energía','Centro de energía']}
  const LUGARES={lugares:{'lugar.observatorio':'Observatorio','lugar.energia':'Centro de energía'},agentes:{Kepler:{id:'agente.kepler',lugar:'lugar.observatorio'},Faraday:{id:'agente.faraday',lugar:'lugar.energia'}}}
  const num=(x,d=0)=>x.toLocaleString('es-ES',{minimumFractionDigits:0,maximumFractionDigits:d}),ahora=()=>new Date().toISOString()
  // Inclinación con la que la órbita gira una vez al año, siguiendo al Sol medio.
  function inclinacion(h){const c=.9856474/86400/O.deriva(h,0);if(Math.abs(c)>1)throw Error('A esa altura la órbita no puede seguir al Sol');return Math.acos(c)/RAD}
  // Días del año con algo de sombra en la órbita que sigue el amanecer. El nodo sigue al Sol medio, como una órbita de verdad.
  function anio(h,ano,pasos){const i=inclinacion(h),t0=Date.UTC(ano,0,1,12),n=ano%4?365:366;let dias=0,peor=0;for(let d=0;d<n;d++){const ms=t0+d*864e5,x=ms/864e5+2440587.5-2451545,nodo=((280.46+.9856474*x+270)%360+360)%360,s=O.vuelta(ms,{altura_km:h,inclinacion_grados:i,nodo_grados:nodo},pasos).sombra_min;if(s>0)dias++;peor=Math.max(peor,s)}return {dias,peor_min:peor,inclinacion:i}}
  const ALTURA=['altura_km',600,3000],ANIOS=['anios',1,15]
  // campo: el único dato que se puede cambiar en cada pregunta, con su intervalo.
  const TIPOS={
    sinbateria:{campo:['demanda_kWh',50,1000],pregunta:'Sin batería en órbita baja, ¿falta agua?',hipotesis:()=>'Sin batería falta agua en al menos 10 intentos más de cada 100.'},
    minima:{campo:['energia_kWh',1,199],pregunta:'¿Cuánta energía necesita el reciclaje?',hipotesis:c=>'Con '+num(c.energia_kWh)+' kWh al día falta agua o aire en los mismos intentos que con 200.'},
    llevar:{campo:['kg',40,400],pregunta:'Con unos kilos más, ¿qué conviene llevar?',hipotesis:c=>'Con '+num(c.kg)+' kg, lo mejor es repartir los repuestos: dos de agua por cada uno de aire.'},
    siempresol:{campo:ALTURA,pregunta:'¿Se puede estar siempre al sol cerca de la Tierra?',hipotesis:c=>'Siguiendo el amanecer a '+num(c.altura_km)+' km, ningún día del año hay sombra.'},
    limite:{campo:ALTURA,pregunta:'¿Desde qué altura no hay sombra ningún día?',hipotesis:c=>'El límite está a '+num(c.altura_km)+' km o más abajo.'},
    bateria:{campo:ANIOS,pregunta:'¿Ahorra batería la órbita del amanecer?',hipotesis:c=>'En '+c.anios+' años, a 800 km siguiendo el amanecer hace falta la mitad de batería, o menos, que en la geoestacionaria, con 2.500, 5.800 y 9.000 ciclos.'},
    ciclos:{campo:ANIOS,pregunta:'¿Cuánto tiene que aguantar una batería para que compense?',hipotesis:c=>'Bastan 5.800 ciclos completos para necesitar la mitad.'}}
  function normalizar(e){if(!e||!Object.hasOwn(TIPOS,e.tipo))throw Error('Pregunta no admitida');const [k,a,b]=TIPOS[e.tipo].campo;if(!Number.isInteger(e[k])||e[k]<a||e[k]>b)throw Error(k+' fuera de intervalo');if(e.tipo==='llevar'&&e[k]%(3*PIEZA_kg))throw Error('kg: de 120 en 120');if(Object.keys(e).some(x=>!['tipo','pregunta',k].includes(x)))throw Error('Campo no admitido');return {pregunta:TIPOS[e.tipo].pregunta,tipo:e.tipo,[k]:e[k]}}
  const decir=(c,rol,texto)=>c.decisiones.push({en:ahora(),rol,texto})
  function crear(entrada,id){const e=normalizar(entrada),d={modelo:MODELO,protocolo:PROTOCOLO,...e},c={id,esquema:1,...d,hipotesis:[{texto:TIPOS[e.tipo].hipotesis(e)}],hashEntrada:Hu.de(d),presupuesto:PRESUPUESTO,estado:'activa',creada:ahora(),fin:null,motivo:null,ensayos:[],decisiones:[],veredictos:[],informe:null,resumen:null,validacionExterna:false};decir(c,'Atlas','Criterio fijado antes de calcular. '+c.hipotesis[0].texto+' Presupuesto: '+PRESUPUESTO+' ensayos.');return c}
  const razon=(anios,ciclos)=>{const n=orbita=>Ce.bateria({orbita,anios,ciclos}).resumen.necesaria_kWh;return n('alba')/n('geo')}
  // En cuántos sorteos de cada 100 falta algo en un año. desde: primer sorteo; la revisión usa otros.
  const faltan=(o,desde=1,cosas=Re.COSAS)=>{let n=0;for(let i=0;i<SORTEOS;i++){const q=Re.calcular({...o,semilla:desde+i}).resumen;if(cosas.some(x=>q[x].falta_kg>1e-9))n++}return 100*n/SORTEOS}
  const conSol=()=>1-O.anual(O.ORBITAS[0]).pierde
  // Maneras de llevar los mismos kilos: todos los repartos de repuestos y tres de reserva.
  function cargas(kg){const n=kg/PIEZA_kg,B=Re.BASE,r=[];for(let a=n;a>=0;a--)r.push({nombre:a+(a===1?' repuesto':' repuestos')+' de agua y '+(n-a)+' de aire',agua:a,o:{agua_repuestos:B.agua_repuestos+a,aire_repuestos:B.aire_repuestos+n-a}});for(const [nombre,f] of [['todo en agua',1],['todo en aire',0],['mitad agua y mitad aire',.5]])r.push({nombre,agua:null,o:{agua_reserva:B.agua_reserva+kg*f,aire_reserva:B.aire_reserva+kg*(1-f)}});return r}
  const mejor=v=>v.reduce((a,b)=>b.valor<a.valor?b:a)
  // Siguiente ensayo, según lo que ya ha salido. null: no queda nada que hacer.
  function siguiente(c){const e=c.ensayos;if(!e.length)return {tipo:'control'};if(e[0].estado==='fallido')return null;const r=e.slice(1),rep=r.find(x=>x.tipo==='replica')
    if(c.tipo==='sinbateria')return !r.length?{tipo:'sombra'}:r.length===1?{tipo:'dura'}:r.length===2?{tipo:'falta',x:c.demanda_kWh}:r.length===3?{tipo:'falta',x:+(c.demanda_kWh*r[0].valor).toFixed(3)}:!rep?{tipo:'replica',x:r[3].datos.x}:null
    if(c.tipo==='llevar'){const k=cargas(c.kg).length;return r.length<k?{tipo:'carga',x:r.length}:!rep?{tipo:'replica',x:mejor(r).datos.x}:null}
    if(c.tipo==='siempresol')return !r.length?{tipo:'altura',x:c.altura_km}:!rep?{tipo:'replica',x:c.altura_km}:null
    if(c.tipo==='bateria'){const f=[2500,5800,9000].find(k=>!r.some(x=>x.tipo==='ciclos'&&x.datos.x===k));if(f)return {tipo:'ciclos',x:f};if(rep)return null;const p=r.filter(x=>x.tipo==='ciclos').reduce((a,b)=>b.valor>a.valor?b:a);return {tipo:'replica',x:p.datos.x}}
    // Por mitades: «si» es lo más bajo que cumple y «no» lo más alto que no. Cada ensayo depende del anterior.
    const lim=c.tipo==='limite',min=c.tipo==='minima',[a,b,fino]=lim?[600,3000,10]:min?[0,200,1]:[500,20000,50],base=min&&r.find(x=>x.datos.x===200)?.valor,ok=x=>lim?x.valor===0:min?x.valor<=base:x.valor<=.5,m=r.filter(x=>x.tipo!=='replica'),si=Math.min(...m.filter(ok).map(x=>x.datos.x)),no=Math.max(...m.filter(x=>!ok(x)).map(x=>x.datos.x)),t=lim?'altura':min?'falta':'ciclos'
    if(!m.some(x=>x.datos.x===b))return {tipo:t,x:b};if(si===Infinity)return null;if(!m.some(x=>x.datos.x===a))return {tipo:t,x:a};if(no===-Infinity)return rep?null:{tipo:'replica',x:si}
    if(si-no>fino&&e.length<c.presupuesto-1)return {tipo:t,x:Math.round((si+no)/2/fino)*fino===si||Math.round((si+no)/2/fino)*fino===no?Math.round((si+no)/2):Math.round((si+no)/2/fino)*fino};return rep?null:{tipo:'replica',x:si}}
  const deRecursos=c=>['sinbateria','minima','llevar'].includes(c.tipo),deSol=c=>['siempresol','limite'].includes(c.tipo)
  function ensayar(c,x){
    if(deRecursos(c)){const sano={agua_averia_dias:1e9,aire_averia_dias:1e9},B=Re.BASE
      if(x.tipo==='control'){const q=Re.calcular(sano).resumen,a=B.agua_reserva-B.dias*B.agua_uso*(1-B.agua_recicla_pct/100);return {rol:'Curie',titulo:'Control: agua que queda en un año sin averías, a mano y con el motor',valor:q.agua.queda_kg,unidad:'kg',datos:{mano_kg:a},bien:Math.abs(q.agua.queda_kg/a-1)<1e-9,texto:'Motor '+num(q.agua.queda_kg,1)+' kg, a mano '+num(a,1)+'.'}}
      if(x.tipo==='sombra'){const v=conSol();return {rol:'Kepler',titulo:'Parte del año con sol en órbita baja',valor:v,unidad:'fracción',datos:{x:'sombra'},bien:true,texto:'Hay sol el '+num(100*v)+' % del tiempo.'}}
      if(x.tipo==='dura'){const v=Ce.bateria({orbita:'baja',demanda_W:c.demanda_kWh/24*1000,bateria_kWh:20}).resumen.dura_anios;return {rol:'Faraday',titulo:'Duración de una batería de 20 kWh en ese lugar',valor:v,unidad:'años',datos:{x:'dura'},bien:true,texto:v===null?'No cubre ni la primera sombra.':'Unos '+num(v,1)+' años. Después, solo hay energía con sol.'}}
      if(x.tipo==='carga'||c.tipo==='llevar'){const k=cargas(c.kg)[x.x],v=faltan(k.o,x.tipo==='replica'?1001:1);let segunda=null;if(x.tipo==='replica'){const t=cargas(c.kg).map((q,i)=>({i,v:faltan(q.o,1001)}));segunda=t.reduce((a,b)=>b.v<a.v?b:a).i}return {rol:x.tipo==='replica'?'Sócrates':'Curie',titulo:num(c.kg)+' kg: '+k.nombre+(x.tipo==='replica'?', con otros sorteos':''),valor:v,unidad:'de 100',datos:{x:x.x,...(segunda===null?{}:{ganaAhora:segunda})},bien:true,texto:'Falta algo en '+num(v,1)+' de cada 100.'+(segunda===null||segunda===x.x?'':' Ahora gana: '+cargas(c.kg)[segunda].nombre+'.')}}
      const r=x.tipo==='replica',cosas=c.tipo==='sinbateria'?['agua']:Re.COSAS,f=e=>faltan({energia_kWh:e},r?1001:1,cosas),v=f(x.x),b=r?f(c.tipo==='sinbateria'?c.demanda_kWh:200):null;return {rol:r?'Sócrates':'Curie',titulo:num(x.x,1)+' kWh al día'+(r?', con otros sorteos':''),valor:v,unidad:'de 100',datos:{x:x.x,...(r?{referencia:b}:{})},bien:true,texto:'Falta '+cosas.join(' o ')+' en '+num(v,1)+' de cada 100.'+(r?' Con toda la energía, en '+num(b,1)+'.':'')}}
    if(x.tipo==='control'){if(deSol(c)){const h=35786,v=O.vuelta(Date.UTC(2027,2,20,20,25),{altura_km:h,inclinacion_grados:0,nodo_grados:0},20000).sombra_min,a=Math.asin(O.RT/(O.RT+h))/Math.PI*O.periodo(h)/60;return {rol:'Kepler',titulo:'Control: sombra geoestacionaria, a mano y con el motor',valor:v,unidad:'min',datos:{mano_min:a},bien:Math.abs(v/a-1)<.02,texto:'Motor '+num(v,1)+' min, a mano '+num(a,1)+'.'}}
      const q=Ce.bateria({orbita:'geo',anios:c.anios}).resumen,a=q.minima_kWh+.2*q.pasaPorAnio_kWh*c.anios/5800;return {rol:'Faraday',titulo:'Control: batería geoestacionaria, a mano y con el motor',valor:q.necesaria_kWh,unidad:'kWh',datos:{mano_kWh:a},bien:Math.abs(q.necesaria_kWh/a-1)<1e-9,texto:'Motor '+num(q.necesaria_kWh,1)+' kWh, a mano '+num(a,1)+'.'}}
    if(deSol(c)){const r=x.tipo==='replica',q=anio(x.x,r?2028:2027,r?2880:720);return {rol:r?'Sócrates':'Kepler',titulo:num(x.x)+' km, año '+(r?'2028 y paso cuatro veces más fino':'2027'),valor:q.dias,unidad:'días',datos:{x:x.x,peor_min:q.peor_min,inclinacion:q.inclinacion},bien:true,texto:q.dias?num(q.dias)+' días con sombra; la más larga, '+(q.peor_min<.1?'menos de 0,1':num(q.peor_min,1))+' min.':'Ningún día con sombra.'}}
    // La réplica cambia la demanda: la proporción no debería depender de ella.
    if(x.tipo==='replica'){const n=o=>Ce.bateria({orbita:o,anios:c.anios,ciclos:x.x,demanda_W:2500,rendimiento_pct:90}).resumen.necesaria_kWh,v=n('alba')/n('geo');return {rol:'Sócrates',titulo:num(x.x)+' ciclos, con otra demanda y otro rendimiento',valor:v,unidad:'fracción',datos:{x:x.x},bien:true,texto:'Hace falta el '+num(100*v)+' %.'}}
    const v=razon(c.anios,x.x);return {rol:'Faraday',titulo:num(x.x)+' ciclos completos',valor:v,unidad:'fracción',datos:{x:x.x},bien:true,texto:'Hace falta el '+num(100*v)+' % de la batería geoestacionaria.'}}
  function avanzar(c){if(c.estado!=='activa')return c;const x=c.ensayos.length<c.presupuesto?siguiente(c):null;if(!x)return cerrar(c);const {bien,texto,...r}=ensayar(c,x),red=q=>JSON.parse(JSON.stringify(q,(_,v)=>typeof v==='number'?+v.toPrecision(8):v));c.ensayos.push({num:c.ensayos.length+1,tipo:x.tipo,...red(r),estado:bien?'correcto':'fallido',nota:bien?'':'No sirve para decidir. Se conserva.',en:ahora()});decir(c,r.rol,r.titulo+'. '+texto);return c.ensayos.length>=c.presupuesto||!siguiente(c)?cerrar(c):c}
  function cerrar(c){const e=c.ensayos,r=e.slice(1),rep=r.find(x=>x.tipo==='replica'),m=r.filter(x=>x.tipo!=='replica');let estado='sin respuesta',valor=null,dice=''
    if(e[0]?.estado==='correcto'&&rep){
      if(c.tipo==='siempresol'){valor=Math.max(...r.map(x=>x.valor));estado=valor===0?'respaldada':'refutada';dice=valor?', '+num(valor)+' días con sombra':''}
      else if(c.tipo==='sinbateria'){valor=r[3].valor-r[2].valor;const otra=rep.valor-rep.datos.referencia;estado=valor>=10!==otra>=10?'indecisa':valor>=10?'respaldada':'refutada';dice=', '+num(valor,1)+' intentos más de cada 100'}
      else if(c.tipo==='llevar'){const k=cargas(c.kg),g=mejor(m);valor=g.valor;c.resumen={gana:k[g.datos.x].nombre,falta_de_100:g.valor};estado=rep.datos.ganaAhora!==g.datos.x?'indecisa':k[g.datos.x].agua===c.kg/PIEZA_kg*2/3?'respaldada':'refutada';dice=', gana '+k[g.datos.x].nombre+(estado==='indecisa'?', pero con otros sorteos gana '+k[rep.datos.ganaAhora].nombre:'')}
      else if(c.tipo==='bateria'){valor=Math.max(...r.map(x=>x.valor));estado=valor<=.5?'respaldada':'refutada';dice=', en el peor caso el '+num(100*valor)+' %'}
      else{const lim=c.tipo==='limite',min=c.tipo==='minima',base=min&&m.find(x=>x.datos.x===200).valor,ok=x=>lim?x.valor===0:min?x.valor<=(x.tipo==='replica'?x.datos.referencia:base):x.valor<=.5,u=lim?' km':min?' kWh al día':' ciclos';valor=Math.min(...m.filter(ok).map(x=>x.datos.x));const no=Math.max(...m.filter(x=>!ok(x)).map(x=>x.datos.x));c.resumen={cumpleDesde:valor,fallaHasta:Number.isFinite(no)?no:null};if(!ok(rep)){estado='indecisa';dice=', la réplica no coincide en '+num(valor)+u}else{estado=valor<=(lim?c.altura_km:min?c.energia_kWh:5800)?'respaldada':'refutada';dice=', el límite sale en '+num(valor)+u}}}
    c.fin=ahora();c.estado=estado==='sin respuesta'?'inconclusa':'completa';c.motivo=e.length>=c.presupuesto?'Presupuesto agotado':'Lista de ensayos terminada';c.veredictos=[{h:0,estado,valor:valor===null?null:+valor.toPrecision(8)}];c.informe=c.hipotesis[0].texto+' → '+estado+dice+'.';decir(c,'Minerva','Archivado con '+e.length+' ensayos. '+estado[0].toUpperCase()+estado.slice(1)+'.');return c}
  const entradaDe=c=>{const k=TIPOS[c.tipo].campo[0];return {tipo:c.tipo,[k]:c[k]}}
  function verificar(c){if(c.protocolo!==PROTOCOLO||c.modelo!==MODELO)return {ok:false,motivo:'Otra versión del motor o del protocolo'};const r=crear(entradaDe(c),c.id);if(r.hashEntrada!==c.hashEntrada)return {ok:false,motivo:'Las entradas no coinciden con su huella'};while(r.estado==='activa')avanzar(r);const q=x=>JSON.stringify([x.ensayos.map(({en,...y})=>y),x.veredictos]);return q(r)===q(c)?{ok:true,ensayos:r.ensayos.length}:{ok:false,motivo:'No se reproduce'}}
  const laboratorio={nombre:'Espacio',sala:'Observatorio',version:MODELO+'/'+PROTOCOLO,normalizar,identidad:({pregunta,...e})=>e,crear,avanzar,verificar}
  function candidatos(m){const r=[],x=(entrada,rol,regla,prioridad,padre,nivel,motivo)=>r.push({lab:'espacio',entrada,rol,regla,prioridad,padre,nivel,motivo});x({tipo:'siempresol',altura_km:1000},'Kepler','iniciar',90,null,0,'La sombra decide la batería. Busco una órbita que no la tenga.');x({tipo:'bateria',anios:10},'Faraday','comparar',60,null,0,'La órbita del amanecer tiene poca sombra. Compruebo si eso ahorra batería.')
    for(const t of Object.values(m.trabajos)){const c=t.campana,v=c?.veredictos?.[0];if(t.lab!=='espacio'||!v||t.nivel>=3)continue
      if(c.tipo==='siempresol')x({tipo:'limite',altura_km:v.estado==='respaldada'?c.altura_km:c.altura_km+400},'Kepler',v.estado==='respaldada'?'afinar':'acotar',80,t.id,t.nivel+1,v.estado==='respaldada'?'Salió bien. Busco hasta dónde se puede bajar.':'A '+num(c.altura_km)+' km hay sombra. Busco desde dónde deja de haberla.')
      if(c.tipo==='bateria'&&v.estado==='refutada')x({tipo:'ciclos',anios:c.anios},'Faraday','acotar',70,t.id,t.nivel+1,'No se cumple con cualquier batería. Busco cuánto tiene que aguantar.')
      // De un campo a otro: una respuesta de energía abre una pregunta de recursos.
      if(c.tipo==='bateria'&&v.estado==='refutada')x({tipo:'sinbateria',demanda_kWh:200},'Faraday','cruzar',65,t.id,t.nivel+1,'La batería importa. ¿Qué pasa con el agua cuando se acaba?')
      if(c.tipo==='sinbateria'&&v.estado==='refutada')x({tipo:'minima',energia_kWh:50},'Curie','acotar',64,t.id,t.nivel+1,'El corte no llega al agua. Busco cuánto margen queda.')
      if(c.tipo==='minima')x({tipo:'llevar',kg:120},'Curie','cruzar',63,t.id,t.nivel+1,'El reciclaje pide poca energía. Entonces, ¿qué evita que falte algo?')}
    return r.sort((a,b)=>b.prioridad-a.prioridad)}
  const proponer=m=>{for(const x of candidatos(m)){const entrada=normalizar(x.entrada),clave=L.clave('espacio',entrada);if(!m.claves[clave]&&!m.rechazos.some(r=>r.clave===clave))return {...x,entrada,clave}}return null}
  // Los dos equipos se turnan: uno del espacio y uno de los de siempre, mientras ambos tengan preguntas.
  // propone=false: sabe leer y repetir sus encargos guardados, pero no abre ninguno nuevo. Es la marcha atrás.
  function instalar(propone=true){if(L.todos.espacio)return false;const decidir=In.decidir,aprender=In.aprender,base=In.describirBase;In.describirBase=b=>b?base(b):'Simulación con supuestos.';L.todos.espacio=laboratorio;Object.assign(Ct.ROLES,ROLES)
    if(propone)In.decidir=m=>{const t=Object.values(m.trabajos),toca=t.filter(x=>x.lab==='espacio').length<=t.filter(x=>x.lab!=='espacio').length;return toca?proponer(m)||decidir(m):decidir(m)||proponer(m)}
    In.aprender=(m,t,c)=>t.lab!=='espacio'?aprender(m,t,c):c.veredictos.map(v=>({tipo:'conocimiento',rol:'Minerva',datos:{clave:Hu.de({t:t.id}).slice(0,24),familia:'espacio-'+c.tipo,regla:t.regla,enunciado:c.hipotesis[0].texto,estado:v.estado,solidez:'sin examinar',valor:v.valor,unidad:{siempresol:'días',limite:'km',bateria:'fracción',ciclos:'ciclos',sinbateria:'de 100',minima:'kWh/día',llevar:'de 100'}[c.tipo],condiciones:deRecursos(c)?'Averías supuestas, sin personas. Simulación.':'Órbita circular y batería con supuestos. La penumbra cuenta como sombra. Simulación.',trabajo:t.id,nivelEvidencia:'predicción del modelo',motivo:c.motivo}}));return true}
  return {PROTOCOLO,ROLES,LUGARES,laboratorio,inclinacion,anio,candidatos,instalar}
})()
if(typeof module==='object'){module.exports=EquipoEspacio;if(require.main===module){const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),Co=require('../coordinador'),Me=require('../memoria');EquipoEspacio.instalar();const In=require('../investigadores');
  // En la consola solo trabajan Kepler y Faraday.
  In.decidir=m=>{for(const x of EquipoEspacio.candidatos(m)){const L=require('../laboratorios'),e=EquipoEspacio.laboratorio.normalizar(x.entrada),k=L.clave('espacio',e);if(!m.claves[k])return {...x,entrada:e,clave:k}}return null}
  const [orden='estado',x]=process.argv.slice(2),a=require('../sqlite').abrir(process.env.GENESIS_HOME||path.join(os.homedir(),'.genesis-espacio')),m=a.m
  if(orden==='investigar'){a.agregar(Co.orden(m,{accion:m.estado==='pausada'?'reanudar':'investigar',limite:Number(x||4)}));let b;while((b=Co.paso(m)).length){if(b[0].tipo==='propuesto')console.log('\n'+b[0].rol+' propone: '+b[0].datos.entrada.pregunta+'\n  Por qué: '+b[0].datos.motivo);for(const y of b)for(const d of y.datos.cambio?.decisiones||[])console.log('  '+d.rol+' · '+d.texto);a.agregar(b)}}
  else if(orden==='verificar'){const v=Co.verificarTodo(m);console.log('Cadena íntegra: '+m.seq+' eventos. Reproducidas '+v.filter(r=>r.ok).length+' de '+v.length+'.');process.exitCode=v.every(r=>r.ok)?0:1}
  else if(orden==='exportar'&&x)fs.writeFileSync(x,JSON.stringify({formato:'genesis.memoria',version:1,eventos:a.leer()})+'\n')
  console.log('\n'+m.estado+'. '+m.motivo);for(const t of Object.values(m.trabajos))console.log('  '+t.id+' '+t.estado+' · '+(t.errores.at(-1)?.mensaje||t.campana?.informe||t.entrada.pregunta));a.cerrar()}}
EquipoEspacio.instalar(true)
return {Termica,Huella,CampanaTermica,EvidenciaTermica,Incertidumbre,Laboratorios,Memoria,Investigadores,Coordinador,Contrato,HiloCiencia,EquipoEspacio}}
const {Termica,Huella,CampanaTermica,EvidenciaTermica,Incertidumbre,Laboratorios,Memoria,Investigadores,Coordinador,Contrato,HiloCiencia,EquipoEspacio}=MOTORES()
// Identificadores estables de salas, equipos y científicos. A los usa en la escena; B, en los registros.
// Se pueden añadir, nunca renombrar: el nombre visible puede cambiar, el id no.
const LugaresBase=(()=>{
  const lugares=Object.freeze({
    'lugar.termico':'Laboratorio térmico','lugar.calculo':'Sala de cálculo','lugar.ensayos':'Zona de ensayos','lugar.revision':'Sala de revisión',
    'lugar.biblioteca':'Biblioteca','lugar.control':'Centro de control','lugar.taller':'Taller'})
  // panel: qué abre la escena al interactuar con el equipo.
  const equipos=Object.freeze({
    'equipo.deposito-referencia':{nombre:'Depósito de referencia',lugar:'lugar.termico',panel:'termico'},
    'equipo.deposito-prueba':{nombre:'Depósito de prueba',lugar:'lugar.termico',panel:'termico'},
    'equipo.consola-termica':{nombre:'Consola del laboratorio térmico',lugar:'lugar.termico',panel:'termico'},
    'equipo.consola-calculo':{nombre:'Consola de incertidumbre',lugar:'lugar.calculo',panel:'investigacion'},
    'equipo.agenda':{nombre:'Agenda del equipo',lugar:'lugar.control',panel:'investigacion'},
    'equipo.mesa-revision':{nombre:'Mesa de revisión',lugar:'lugar.revision',panel:'investigacion'},
    'equipo.archivo':{nombre:'Archivo científico',lugar:'lugar.biblioteca',panel:'investigacion'}})
  const agentes=Object.freeze({
    Atlas:{id:'agente.atlas',lugar:'lugar.control'},Vega:{id:'agente.vega',lugar:'lugar.taller'},Newton:{id:'agente.newton',lugar:'lugar.termico'},Euler:{id:'agente.euler',lugar:'lugar.calculo'},
    Curie:{id:'agente.curie',lugar:'lugar.ensayos'},Sócrates:{id:'agente.socrates',lugar:'lugar.revision'},Minerva:{id:'agente.minerva',lugar:'lugar.biblioteca'}})
  const laboratorios=Object.freeze({termico:{lugar:'lugar.termico',equipo:'equipo.consola-termica'},incertidumbre:{lugar:'lugar.calculo',equipo:'equipo.consola-calculo'}})
  return {lugares,equipos,agentes,laboratorios}
})()
const LugaresCiencia={...LugaresBase,lugares:{...LugaresBase.lugares,...EquipoEspacio.LUGARES.lugares},agentes:{...LugaresBase.agentes,...EquipoEspacio.LUGARES.agentes},laboratorios:{...LugaresBase.laboratorios,espacio:{lugar:'lugar.observatorio',equipo:null}}}
// Dónde se guarda la memoria. Todos ofrecen leer(desde), agregar(eventos), guarda() y tomar(alTomar).
const AlmacenCiencia=(()=>{
  const BD='genesis-investigacion',SEGURO='genesis-investigacion' // los mismos de las versiones 01 y 02: una sola memoria
  // Navegador. «add» falla si el número ya existe, así que dos pestañas no pueden pisarse.
  function navegador(){
    let db=null,soltar=null;const fin=new AbortController()
    const abrir=()=>new Promise((ok,no)=>{const r=indexedDB.open(BD,1);r.onupgradeneeded=()=>r.result.createObjectStore('eventos',{keyPath:'seq'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);r.onblocked=()=>no(Error('Base de datos bloqueada'))})
    return {
      tipo:'navegador',guarda:()=>!!db,
      async leer(desde=0){
        if(!db)try{db=await abrir();db.onversionchange=()=>{db.close();db=null}}catch{db=null;return []}
        return new Promise((ok,no)=>{const r=db.transaction('eventos').objectStore('eventos').getAll(IDBKeyRange.lowerBound(desde,true));r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
      },
      agregar(ev){if(!db)return Promise.resolve();return new Promise((ok,no)=>{const t=db.transaction('eventos','readwrite',{durability:'strict'}),s=t.objectStore('eventos');for(const e of ev)s.add(e);t.oncomplete=()=>ok();t.onabort=t.onerror=()=>no(t.error||Error('No se pudo guardar'))})},
      // Una sola pestaña escribe. Si está ocupada, espera turno y avisa al conseguirlo.
      async tomar(alTomar){
        if(!navigator.locks)return true
        const pedir=op=>new Promise(ok=>navigator.locks.request(SEGURO,op,l=>{ok(!!l);return l?new Promise(r=>{soltar=r}):undefined}).catch(()=>ok(false)))
        if(await pedir({ifAvailable:true}))return true
        pedir({signal:fin.signal}).then(si=>si&&alTomar());return false
      },
      cerrar(){fin.abort();soltar?.();db?.close();db=null}
    }
  }
  function memoria(previos=[]){const e=JSON.parse(JSON.stringify(previos));return {tipo:'sin guardar',eventos:e,guarda:()=>false,leer:async(d=0)=>JSON.parse(JSON.stringify(e.filter(x=>x.seq>d))),
    async agregar(ev){for(const x of ev){if(e.some(y=>y.seq===x.seq))throw Error('Número repetido');e.push(JSON.parse(JSON.stringify(x)))}},tomar:async()=>true,cerrar(){}}}
  // Servidor local de investigacion/servidor.js. Solo si quien integra lo pide; por defecto no hay red.
  function servidor(origen=''){
    const pedir=async(ruta,op)=>{const r=await fetch(origen+ruta,op),x=await r.json();if(!r.ok)throw Error(x.error||'El servidor local no responde');return x}
    return {tipo:'servidor local',remoto:true,guarda:()=>true,tomar:async()=>false,cerrar(){},
      async leer(desde=0){const r=[];for(;;){const x=await pedir('/eventos?desde='+(r.at(-1)?.seq??desde));if(!x.length)return r;r.push(...x)}},
      orden:o=>pedir('/orden',{method:'POST',headers:{'X-Genesis':'1','Content-Type':'application/json'},body:JSON.stringify(o)})}
  }
  // Borrador de trabajo: aparte de la memoria científica, porque todavía no es un ensayo.
  const borrador=(clave='genesis.mundo.borrador.v1')=>({leer(){try{return JSON.parse(localStorage.getItem(clave))}catch{return null}},escribir(x){try{localStorage.setItem(clave,JSON.stringify(x))}catch{}}})
  return {navegador,memoria,servidor,borrador}
})()
if(typeof module==='object')module.exports=AlmacenCiencia
// Servicio científico único del mundo. Lee, recibe órdenes y avisa. No dibuja ni conoce la escena.
const ServicioCiencia=(()=>{
  const nodo=typeof module==='object',M=nodo?require('../../termica/modelo'):Termica,C=nodo?require('../../termica/campana'):CampanaTermica,Me=nodo?require('../memoria'):Memoria,Co=nodo?require('../coordinador'):Coordinador,
    L=nodo?require('../laboratorios'):Laboratorios,In=nodo?require('../investigadores'):Investigadores,Ct=nodo?require('../contrato'):Contrato,Lu=nodo?require('./lugares'):LugaresCiencia,Al=nodo?require('./almacen'):AlmacenCiencia,Hi=nodo?require('./hilo'):HiloCiencia
  const FORMATO='genesis.ciencia',CONTRATO='v1',copia=x=>JSON.parse(JSON.stringify(x)),limitar=(x,a,b)=>Math.max(a,Math.min(b,x))
  const ORDENES={ensayar:['entrada','comandoId'],investigar:['limite'],pausar:[],reanudar:[],cancelar:['runId'],repetir:['runId'],traerCuaderno:['entradas'],importar:['copia']}
  const LISTA=50,PROCEDENCIA={borrador:'vista previa calculada con el modelo, sin guardar',ensayo:'ensayo guardado en la memoria'}

  /* ---------- lectura de un depósito ---------- */
  function preparar(id,papel,parametros,runId){
    const s=M.simular(parametros,{runId:runId+'-'+papel}),d=s.derivados,e=parametros.e_m;let q=0,w=0;const q0=[0],w0=[0];for(const x of s.serie){q0.push(q+=x.losses_J);w0.push(w+=x.delivered_J)}
    return {id,papel,runId,parametros:s.parametros,dimensiones:{diametro_m:d.diametro_m,altura_m:d.altura_m,aislamiento_m:e,diametroExterior_m:d.diametro_m+2*e,alturaExterior_m:d.altura_m+2*e},
      UA_W_K:d.UA_W_K,masa_kg:d.masa_kg,uniforme:d.uniforme,metricas:s.metricas,control:s.control,telemetria:s.serie,q0,w0}
  }
  // Dentro de un intervalo de la serie la temperatura se interpola en línea recta. Los extremos son los calculados.
  function leer(x,t_s){
    const s=x.telemetria,ult=s.at(-1),t=limitar(t_s,0,ult.tStart_s+ult.dt_s),i=Math.min(s.length-1,Math.floor(t/s[0].dt_s)),k=s[i],f=limitar((t-k.tStart_s)/k.dt_s,0,1),T=k.temperatureStart_K+f*(k.temperature_K-k.temperatureStart_K)
    const corte=t>=x.parametros.corteInicio_s&&t<x.parametros.corteFin_s&&x.parametros.potencia_W>0
    return {t_s:t,temperatura_K:T,temperatura_C:T-M.KELVIN,perdida_W:x.UA_W_K*(T-x.parametros.Tamb_K),recibida_W:M.recibida(x.parametros,t),perdida_J:x.q0[i]+f*k.losses_J,recibida_J:x.w0[i]+f*k.delivered_J,corte,bajoMinimo:T<x.parametros.Tmin_K}
  }

  async function crear({almacen,hilo,borrador,ritmo_ms=250,ahora=()=>Date.now(),oculta=()=>typeof document!=='undefined'&&document.hidden}={}){
    almacen??=Al.navegador();borrador??=Al.borrador();hilo??=Hi.directo()
    let m=Me.vacia(),vivo=true,dueno=false,averia='',timer=null,turno=Promise.resolve(),ultimoPaso=null,ocupado=false
    const oyentes=new Set(),vistos=new Map(),remoto=!!almacen.remoto
    const avisar=(tipo,x={})=>{const a={tipo,secuencia:m.seq,sucesos:[],runId:null,...x};for(const f of [...oyentes])try{f(a)}catch(e){console.error('Oyente de ciencia:',e)}}
    const cola=f=>{const r=turno.then(f);turno=r.catch(()=>{});return r}
    // El hilo recibe los mensajes en orden, así que no hace falta esperarlo. Si no los aplicó, el paso siguiente lo detecta por la secuencia.
    const reflejar=ev=>{hilo.pedir('aplicar',ev).catch(()=>{})}
    async function agregar(b){
      if(!b.length)return
      const ev=Me.sellar(m,b,new Date(ahora()).toISOString());await almacen.agregar(ev);Me.aplicar(m,ev,false);reflejar(ev);anunciar(ev)
    }
    const anunciar=ev=>avisar('memoria',{sucesos:[...new Set(ev.map(e=>e.tipo))],runId:ev.find(e=>e.datos.id)?.datos.id??null})
    // Otra pestaña o el servidor han avanzado: se añade lo que falta, comprobando la cadena.
    async function ponerse(){const ev=await almacen.leer(m.seq);if(ev.length){Me.aplicar(m,ev);reflejar(ev);anunciar(ev)}return ev.length}
    async function mandar(o){if(remoto){await almacen.orden(o);await ponerse()}else await agregar(Co.orden(m,o))}

    /* ---------- trabajo ---------- */
    function programar(ms){clearTimeout(timer);if(vivo)timer=setTimeout(latir,ms)}
    async function latir(){
      if(!vivo||averia&&dueno)return
      let espera=ritmo_ms
      try{await cola(async()=>{
        if(!vivo)return
        if(!dueno){await ponerse();if(averia){averia='';avisar('estado')}espera=remoto?700:2000;return}
        if(m.estado!=='investigando'){espera=null;return}
        ocupado=true;const r=await hilo.pedir('paso');ocupado=false
        if(!vivo)return
        if(r.seq!==m.seq)throw Error('El hilo de cálculo no iba al día')
        await agregar(r.borradores);ultimoPaso=ahora()
        // Un encargo que llegó mientras el equipo investigaba por su cuenta no se queda sin hacer.
        if(m.estado!=='investigando'&&m.estado!=='pausada'&&Co.pendientes(m).some(Co.encargado))await agregar(Co.orden(m,{accion:'investigar',limite:1,solo:'encargos'}))
      })}catch(e){
        ocupado=false;if(!vivo)return
        if(dueno){averia='No se guardó el último paso y el equipo se ha parado. '+e.message;avisar('estado');return}
        if(!averia){averia=remoto?'Sin conexión con el servidor local. Se volverá a intentar.':'No se puede seguir la memoria de la otra pestaña. '+e.message;avisar('estado')}espera=3000
      }
      if(espera!==null)programar(espera)
    }

    /* ---------- órdenes ---------- */
    const responder=(ok,codigo,motivo,runId=null,extra={})=>({ok,codigo,motivo,runId,estado:runId&&m.trabajos[runId]?.estado||m.estado,secuencia:m.seq,...extra})
    function enviar(o){
      const mal=t=>Promise.resolve(responder(false,'orden_invalida',t))
      if(!o||typeof o!=='object'||!Object.hasOwn(ORDENES,o.tipo))return mal('Orden desconocida.')
      const sobra=Object.keys(o).find(k=>k!=='tipo'&&!ORDENES[o.tipo].includes(k));if(sobra)return mal('Campo no admitido: '+String(sobra).slice(0,40)+'.')
      if(o.runId!==undefined&&!(typeof o.runId==='string'&&/^I-[0-9a-f]{12}$/.test(o.runId)))return mal('Identificador de ensayo no válido.')
      if(o.comandoId!==undefined&&!(typeof o.comandoId==='string'&&/^[\w-]{1,64}$/.test(o.comandoId)))return mal('comandoId no válido.')
      if(o.comandoId&&vistos.has(o.comandoId))return vistos.get(o.comandoId)
      let dato;try{dato=copia(o)}catch{return mal('La orden no es un dato simple.')}
      if(dato.tipo==='ensayar')dato.entrada??=entradaBorrador()
      const p=cola(()=>atender(dato)).catch(e=>responder(false,'rechazada',String(e.message).slice(0,300)))
      if(o.comandoId){vistos.set(o.comandoId,p);if(vistos.size>200)vistos.delete(vistos.keys().next().value)}
      return p
    }
    async function atender(o){
      if(!vivo)return responder(false,'cerrado','El servicio está cerrado.')
      if(o.tipo==='repetir'){if(!m.trabajos[o.runId]?.campana)return responder(false,'no_existe','Ese ensayo no tiene resultados.');const v=await hilo.pedir('verificar',o.runId);return responder(v.ok,v.ok?'reproducido':'no_reproducido',v.ok?'Reproducido: '+v.ensayos+' ensayos repetidos con el mismo resultado.':'No se reproduce. '+v.motivo+'.',o.runId,{reproducido:v.ok,ensayos:v.ensayos})}
      if(averia)return responder(false,'averia',averia)
      if(!dueno&&!remoto)return responder(false,'otra_pestana','El equipo ya trabaja en otra pestaña de GÉNESIS. Aquí puedes mirar; para dar órdenes, usa esa o ciérrala.')
      const seguir=r=>{programar(0);return r}
      if(o.tipo==='ensayar'){
        const e=L.pedir('termico').normalizar(o.entrada||{}),id='I-'+L.clave('termico',e).slice(0,12),antes=m.trabajos[id]
        if(antes&&['completa','inconclusa'].includes(antes.estado)){observar({runId:id});return responder(true,'ya_hecho','Ese mismo ensayo ya está en la memoria. Aquí tienes su resultado.',id,{repetido:true})}
        if(!antes)await mandar({accion:'encargar',lab:'termico',entrada:e,origen:'Dirección'})
        else if(['cancelada','error'].includes(antes.estado)||antes.estado==='pendiente'&&!Co.encargado(antes))await mandar({accion:'reabrir',id})
        if(!m.trabajos[id])throw Error('El encargo no se registró')
        return arrancar(id)
      }
      async function arrancar(id){
        const libre=!['investigando','pausada'].includes(m.estado)
        if(libre)await mandar({accion:'investigar',limite:1,solo:'encargos'})
        observar({runId:id});const a=Co.activo(m),t=m.estado==='pausada'?'El equipo está en pausa. Se hará al reanudar.':!libre&&a&&a.id!==id?'En cola, detrás del encargo en curso.':'En marcha.'
        return seguir(responder(true,a&&a.id!==id||m.estado==='pausada'?'en_cola':'en_marcha',t,id))
      }
      if(o.tipo==='investigar'){await mandar({accion:'investigar',limite:o.limite});return seguir(responder(true,'en_marcha','El equipo investiga.'))}
      if(o.tipo==='pausar'||o.tipo==='reanudar'){await mandar({accion:o.tipo});return seguir(responder(true,o.tipo==='pausar'?'en_pausa':'en_marcha',o.tipo==='pausar'?'En pausa. Lo hecho está guardado.':'El equipo sigue donde lo dejó.'))}
      if(o.tipo==='cancelar'){await mandar({accion:'cancelar',id:o.runId});return seguir(responder(true,'descartado','Descartado. Lo que llegó a calcularse se conserva.',o.runId))}
      if(o.tipo==='traerCuaderno'){
        if(!Array.isArray(o.entradas)||o.entradas.length>500)throw Error('El cuaderno no es una lista de campañas.')
        const antes=Object.keys(m.trabajos).length;let no=0;for(const c of o.entradas.filter(x=>['completa','inconclusa'].includes(x?.estado)).reverse())try{const n=m.rechazos.length;await mandar({accion:'importar',campana:c});no+=m.rechazos.length-n}catch{no++}
        const si=Object.keys(m.trabajos).length-antes;return responder(true,'traido',si+(si===1?' campaña añadida':' campañas añadidas')+' y '+no+' no aceptadas, por repetidas o por no reproducirse.',null,{anadidas:si,rechazadas:no})
      }
      if(o.tipo==='importar'){
        if(remoto)throw Error('La copia se carga en el propio servidor.')
        const x=o.copia;if(x?.formato!=='genesis.memoria'||!Array.isArray(x.eventos))throw Error('No es una copia de esta memoria.')
        const mal=await hilo.pedir('cadena',x.eventos);if(mal)throw Error('La copia está alterada. '+mal)
        if(x.eventos.length<m.seq||m.seq&&x.eventos[m.seq-1].hash!==m.cabeza)throw Error('La copia no continúa lo que ya hay aquí. No se ha cambiado nada.')
        const ev=x.eventos.slice(m.seq);if(ev.length){await almacen.agregar(ev);Me.aplicar(m,ev,false);reflejar(ev);anunciar(ev)}
        return seguir(responder(true,'importada',ev.length+' anotaciones recuperadas.',null,{anadidas:ev.length}))
      }
    }

    /* ---------- borrador ---------- */
    const inicial=()=>{const p=C.PLANTILLAS.aislamiento;return {plantilla:'aislamiento',pregunta:p.pregunta,base:{...M.BASE},hipotesis:p.crear(M.BASE)}}
    let bor=inicial()
    try{const b=borrador.leer();if(b){const e=L.pedir('termico').normalizar(b);bor={plantilla:Object.hasOwn(C.PLANTILLAS,b.plantilla)?b.plantilla:null,pregunta:e.pregunta,base:e.base,hipotesis:e.hipotesis}}}catch{}
    const entradaBorrador=()=>copia({pregunta:bor.pregunta,base:bor.base,hipotesis:bor.hipotesis})
    // Valida antes de aceptar. Un valor imposible se rechaza y el borrador queda como estaba.
    function editar(x){
      try{
        const n={...bor}
        if(x.desde!==undefined){const t=m.trabajos[x.desde],e=x.propuesta?t?.campana?.propuesta:t?.entrada;if(t?.lab!=='termico'||!e?.hipotesis)throw Error('Ese ensayo no se puede copiar');Object.assign(n,{plantilla:null,pregunta:e.pregunta,base:{...e.base},hipotesis:copia(e.hipotesis)})}
        if(x.plantilla!==undefined){const p=Object.hasOwn(C.PLANTILLAS,x.plantilla)&&C.PLANTILLAS[x.plantilla];if(!p)throw Error('Pregunta desconocida');n.plantilla=x.plantilla;n.pregunta=p.pregunta;n.base={...n.base,...(p.base||{potencia_W:0,corteInicio_s:0,corteFin_s:0,disponible_W:1e6})};if(!n.base.e_m)n.base.e_m=.05;n.hipotesis=p.crear(n.base)}
        if(x.base){n.base=M.validar({...n.base,...x.base});if(n.plantilla)n.hipotesis=C.PLANTILLAS[n.plantilla].crear(n.base)}
        if(x.hipotesis){n.hipotesis=copia(x.hipotesis);n.plantilla=null;if(x.pregunta===undefined)n.pregunta='¿Se cumple lo que yo creo?'}
        if(x.pregunta!==undefined)n.pregunta=String(x.pregunta)
        const e=L.pedir('termico').normalizar(n);bor={plantilla:n.plantilla,pregunta:e.pregunta,base:e.base,hipotesis:e.hipotesis}
      }catch(e){return responder(false,'valor_no_admitido',e.message)}
      borrador.escribir(bor);obs={...obs,runId:null,h:Math.min(obs.h,bor.hipotesis.length-1)};pares=null;ajustar();avisar('borrador');return responder(true,'borrador','')
    }

    /* ---------- observación ---------- */
    let obs={runId:null,h:0,t_s:0},marcha=null,pares=null
    const fuente=()=>{const t=obs.runId&&m.trabajos[obs.runId];return t?t.campana&&t.lab==='termico'?t.campana:t.entrada:bor}
    const mirada=()=>{const f=fuente();return f.hipotesis.length?f.hipotesis[Math.min(obs.h,f.hipotesis.length-1)]:f.hipotesis}
    function equipos(runId=obs.runId,h=obs.h){
      const t=runId&&m.trabajos[runId];if(runId&&!t)throw Error('Ensayo desconocido')
      const f=t?t.entrada:bor,hs=Array.isArray(f.hipotesis)?f.hipotesis:[f.hipotesis],k=hs[limitar(h,0,hs.length-1)],id=runId||'borrador'
      return [preparar('equipo.deposito-referencia','referencia',{...f.base,...k.ref},id),preparar('equipo.deposito-prueba','prueba',{...f.base,...k.prueba},id)]
    }
    // Si una hipótesis pide algo imposible, no se inventa un depósito: se dice por qué no hay lectura.
    function parActual(){const k=obs.runId+'|'+obs.h;if(pares?.k!==k||!pares.e&&!pares.motivo)try{pares={k,e:equipos()}}catch(e){pares={k,e:null,motivo:e.message}}return pares}
    const duracion=()=>fuente().base.duracion_s
    const instante=()=>marcha?limitar(marcha.t0+(ahora()-marcha.ms)/1000*marcha.v,0,duracion()):obs.t_s
    function ajustar(){obs.t_s=limitar(instante(),0,duracion());if(marcha)marcha={...marcha,t0:obs.t_s,ms:ahora()}}
    function observar({runId=obs.runId,h,t_s}={}){
      if(runId!==null&&!m.trabajos[runId])return responder(false,'no_existe','Ese ensayo no está en la memoria.')
      const nuevo=runId!==obs.runId;ajustar();obs={...obs,runId};const f=fuente(),n=Array.isArray(f.hipotesis)?f.hipotesis.length:1;obs.h=Number.isInteger(h)?limitar(h,0,n-1):nuevo?0:Math.min(obs.h,n-1)
      if(Number.isFinite(t_s)){obs.t_s=limitar(t_s,0,duracion());if(marcha)marcha={...marcha,t0:obs.t_s,ms:ahora()}}else obs.t_s=Math.min(obs.t_s,duracion())
      avisar('observacion',{runId});return responder(true,'observando','',runId)
    }
    function reproducir(activo=true,velocidad){
      ajustar();const d=duracion();if(!activo)marcha=null
      else{const v=Number.isFinite(velocidad)&&velocidad>0?Math.min(velocidad,86400):d/12;if(obs.t_s>=d)obs.t_s=0;marcha={t0:obs.t_s,ms:ahora(),v}}
      avisar('observacion',{runId:obs.runId});return responder(true,activo?'reproduciendo':'parado','',obs.runId)
    }
    function observacion(){
      const t=instante(),d=duracion(),p=parActual(),h=mirada(),c=obs.runId?m.trabajos[obs.runId]:null;if(marcha&&t>=d){obs.t_s=d;marcha=null}
      return {procedencia:c?'ensayo':'borrador',nota:PROCEDENCIA[c?'ensayo':'borrador'],runId:obs.runId,estado:c?.estado||null,h:obs.h,hipotesis:h?.texto||'',t_s:t,duracion_s:d,reproduciendo:!!marcha,velocidad:marcha?.v||0,
        reloj:'instante físico del ensayo, distinto del reloj del campus',motivo:p.motivo||'',equipos:p.e?p.e.map(x=>({id:x.id,papel:x.papel,dimensiones:x.dimensiones,parametros:x.parametros,UA_W_K:x.UA_W_K,lectura:leer(x,t)})):[]}
    }

    /* ---------- consultas ---------- */
    let foto=null
    function instantanea(){
      const llave=m.seq+'|'+averia+'|'+dueno+'|'+oculta();if(foto?.llave===llave)return foto.x
      const c=Ct.campus({...m,trabajos:Co.activo(m)?{[Co.activo(m).id]:{...Co.activo(m),padre:null}}:{}},new Date(ahora()).toISOString()),a=Co.activo(m),lab=a&&Lu.laboratorios[a.lab]
      const x={formato:FORMATO,contrato:CONTRATO,secuencia:m.seq,huella:m.cabeza,en:c.en,estado:m.estado,motivo:m.motivo,averia,reloj:c.reloj,
        ejecucion:{lugar:almacen.tipo,guarda:almacen.guarda(),hilo:hilo.tipo,escribe:dueno||remoto,enSegundoPlano:!!oculta(),ultimoPaso:ultimoPaso?new Date(ultimoPaso).toISOString():null,ritmo_ms,
          aviso:remoto?'Sigue trabajando aunque cierres el navegador, mientras este equipo y el servidor estén encendidos.':!dueno?'Otra pestaña lleva el trabajo. Aquí solo se mira.':!almacen.guarda()?'Este navegador no permite guardar: exporta una copia antes de cerrar.':'Trabaja mientras GÉNESIS esté abierto. En segundo plano el navegador puede frenarlo o suspenderlo; al volver continúa sin repetir nada.'},
        ronda:m.ronda?{num:m.ronda.num,limite:m.ronda.limite,hechas:Math.min(Co.hechos(m),m.ronda.limite),soloEncargos:m.ronda.solo==='encargos'}:null,
        activo:a?{runId:a.id,lab:a.lab,lugar:lab.lugar,equipo:lab.equipo,titulo:c.tareas[0].titulo,motivo:a.motivo,propuesto:a.rol,progreso:c.tareas[0].progreso,ultimo:a.campana?.decisiones.at(-1)||null}:null,
        agentes:c.trabajadores.map(w=>{const g=Lu.agentes[w.nombre],on=w.estado!=='espera';return {id:g.id,nombre:w.nombre,funcion:w.funcion,agente:w.agente,estado:w.estado,lugar:on&&lab?lab.lugar:g.lugar,lugarBase:g.lugar,tarea:w.tarea,runId:w.encargo}}),
        totales:{encargos:Object.keys(m.trabajos).length,pendientes:Co.pendientes(m).length,conclusiones:Object.keys(m.conocimiento).length,rechazos:m.rechazos.length,errores:m.errores}}
      foto={llave,x};return x
    }
    const breve=t=>({runId:t.id,lab:t.lab,lugar:Lu.laboratorios[t.lab].lugar,estado:t.estado,titulo:t.campana?.pregunta||t.entrada.pregunta||t.entrada.hipotesis?.texto||'',condiciones:In.describirBase(t.entrada.base),propuesto:t.rol,en:t.ultimo||t.propuesto,
      ensayos:t.campana?.ensayos.length||0,fallos:(t.campana?.ensayos.filter(e=>e.estado==='fallido').length||0)+t.errores.length,veredictos:(t.campana?.veredictos||[]).map(v=>v.estado),informe:t.campana?.informe||null})
    const FILTROS={refutadas:t=>t.campana?.veredictos.some(v=>['refutada','descartada'].includes(v.estado)),fallos:t=>['error','cancelada','inconclusa'].includes(t.estado)||t.errores.length>0||!!t.campana?.ensayos.some(e=>e.estado==='fallido')}
    function resultados({desde=0,limite=20,lab,estado,texto}={}){
      const q=texto?String(texto).toLocaleLowerCase('es'):'',l=Object.values(m.trabajos).reverse().filter(t=>(!lab||t.lab===lab)&&(!estado||(FILTROS[estado]?FILTROS[estado](t):t.estado===estado))&&(!q||(t.campana?.pregunta||t.entrada.pregunta||'').toLocaleLowerCase('es').includes(q)))
      const a=Math.max(0,Math.floor(+desde)||0),n=limitar(Math.floor(+limite)||20,1,LISTA);return {total:l.length,desde:a,elementos:l.slice(a,a+n).map(breve),siguiente:a+n<l.length?a+n:null,secuencia:m.seq}
    }
    const detalle=id=>Object.hasOwn(m.trabajos,id)?copia({...breve(m.trabajos[id]),motivo:m.trabajos[id].motivo,padre:m.trabajos[id].padre,entrada:m.trabajos[id].entrada,errores:m.trabajos[id].errores,campana:m.trabajos[id].campana}):null
    // La campaña que debe verse en la sala, con el esquema 1 del cuaderno antiguo: la que se ejecuta, la elegida o la última.
    function cuaderno(){
      const a=Co.activo(m),ter=t=>t?.lab==='termico'&&t.campana,l=Object.values(m.trabajos).filter(ter),t=ter(a)?a:ter(m.trabajos[obs.runId])?m.trabajos[obs.runId]:l.sort((x,y)=>x.ultimo<y.ultimo?1:-1)[0]
      return t?[copia({...t.campana,estado:t.estado==='activa'&&t!==a?'pausada':t.estado==='activa'&&m.estado!=='investigando'?'pausada':t.estado})]:[]
    }
    const conclusiones=()=>({generalizaciones:copia(In.generalizaciones(m)),necesidades:copia(Object.values(m.necesidades).sort((a,b)=>b.trabajos.length-a.trabajos.length))})
    const exportar=async()=>({formato:'genesis.memoria',version:1,eventos:await almacen.leer(0)})
    const exportarEnsayo=id=>{const d=detalle(id);return d&&{formato:'genesis.ciencia.ensayo',version:1,secuencia:m.seq,huella:m.cabeza,...d,equipos:d.lab==='termico'?d.entrada.hipotesis.map((_,h)=>equipos(id,h).map(({q0,w0,...e})=>e)):[]}}

    /* ---------- arranque ---------- */
    async function arranque(){
      dueno=await almacen.tomar(()=>cola(async()=>{if(!vivo)return;await ponerse();dueno=true;avisar('estado')}).then(()=>programar(0)).catch(()=>{}))
      const ev=await almacen.leer(0),mal=await hilo.pedir('cargar',ev)
      if(mal)averia='La memoria guardada no supera la comprobación y no se va a tocar. '+mal+' Puedes exportarla para revisarla.';else Me.aplicar(m,ev,false)
    }
    try{await arranque()}catch(e){if(!remoto)throw e;averia='Sin conexión con el servidor local. Se volverá a intentar.'}
    programar(0)
    return {instantanea,observacion,equipos:(id,h)=>equipos(id,h).map(({q0,w0,...e})=>e),campus:()=>Ct.campus(m,new Date(ahora()).toISOString()),resultados,detalle,cuaderno,conclusiones,borrador:()=>copia(bor),exportar,exportarEnsayo,
      enviar,editar,observar,reproducir,suscribir(f){oyentes.add(f);return ()=>oyentes.delete(f)},oyentes:()=>oyentes.size,ocupado:()=>ocupado,
      ritmo(ms){ritmo_ms=limitar(+ms||0,0,5000);foto=null;return ritmo_ms},cerrar(){vivo=false;clearTimeout(timer);oyentes.clear();hilo.cerrar();almacen.cerrar()}}
  }
  return {FORMATO,CONTRATO,ORDENES,crear,leer,preparar}
})()
if(typeof module==='object')module.exports=ServicioCiencia
// Paneles nativos para el mundo. Se montan en un contenedor ajeno y se retiran sin dejar rastro.
// Solo leen del servicio y le envían órdenes: aquí no se calcula ni se guarda nada.
const PanelesCiencia=(()=>{
  const nodo=typeof module==='object',M=nodo?require('../../termica/modelo'):Termica,C=nodo?require('../../termica/campana'):CampanaTermica,E=nodo?require('../../termica/evidencia'):EvidenciaTermica,I=nodo?require('../incertidumbre'):Incertidumbre,Lu=nodo?require('./lugares'):LugaresCiencia
  const K0=M.KELVIN,num=(x,d=1)=>x.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}),limpio=x=>Math.round(x*1e9)/1e9,hora=t=>Math.floor(t/3600+1e-9)+' h '+String(Math.floor(t%3600/60+1e-9)).padStart(2,'0')
  const el=(tag,at={},...h)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(at))if(v!==undefined&&v!==false)k.startsWith('on')?e[k]=v:k==='class'?e.className=v:e.setAttribute(k,v===true?'':v);e.append(...h.flat().filter(x=>x!==null&&x!==undefined));return e}
  const svg=(tag,at={},t)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in at)e.setAttribute(k,at[k]);if(t!==undefined)e.textContent=t;return e}
  const CSS=`:host{all:initial;display:block;color:var(--texto,#e9f2f4);font:15px/1.45 "Segoe UI",Roboto,system-ui,sans-serif;font-variant-numeric:tabular-nums;--ref:#e76624;--pru:#338ced;container-type:inline-size}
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
  // clave SI, nombre, unidad, mínimo, máximo, paso, factor, desplazamiento
  const CAMPOS={
    principales:[['volumen_m3','Volumen','L',10,1000,10,1000,0],['T0_K','Agua al empezar','°C',1,95,1,1,-K0],['Tamb_K','Ambiente','°C',-10,45,1,1,-K0],['e_m','Espesor de aislamiento','mm',0,200,5,1000,0],['duracion_s','Duración','h',1,72,1,1/3600,0]],
    corte:[['potencia_W','Potencia pedida','W',0,5000,10,1,0],['corteInicio_s','El corte empieza','h',0,72,.5,1/3600,0],['corteFin_s','El corte termina','h',0,72,.5,1/3600,0],['Tmin_K','Temperatura mínima deseada','°C',0,99,1,1,-K0]],
    material:[['k_W_mK','Conductividad del aislante','W/(m·K)',.001,500,.001,1,0],['h_W_m2K','Intercambio de la superficie','W/(m²·K)',.1,1000,.1,1,0],['puentes_W_K','Fuga por tuberías y soportes','W/K',0,1000,.1,1,0],['esbeltez','Altura / diámetro','',.2,10,.1,1,0]]}
  const aUI=(f,v)=>limpio(v*f[6]+f[7]),aSI=(f,v)=>limpio((v-f[7])/f[6]),TODOS=Object.values(CAMPOS).flat()
  const explicar=t=>{const k=Object.keys(M.LIMITES).find(k=>t.startsWith(k+' ')),f=k&&TODOS.find(f=>f[0]===k);return f?f[1]+' admite de '+num(aUI(f,M.LIMITES[k][0]),0)+' a '+num(aUI(f,M.LIMITES[k][1]),0)+' '+f[2]+'.':t}
  const CHIP={completa:['Terminado','ok'],inconclusa:['Inconcluso','duda'],cancelada:['Descartado','no'],error:['Error','no'],pendiente:['Pendiente',''],activa:['En marcha','duda']},VER={respaldada:['✓ Se cumple','ok'],refutada:['✕ No se cumple','no'],resistente:['✓ Resiste','ok'],indecisa:['Depende','duda'],descartada:['✕ No resiste','no']}
  const chip=([t,c])=>el('span',{class:'chip '+c},t),bajar=(nombre,x)=>{const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(x,null,1)],{type:'application/json'})),download:nombre});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

  // Anfitrión aislado. Todo lo que se abre aquí se cierra en desmontar().
  function marco(contenedor,servicio,construir){
    if(!contenedor?.append||!servicio?.suscribir)throw Error('Hacen falta un contenedor y un servicio de ciencia')
    const casa=document.createElement('div'),raiz=casa.attachShadow({mode:'open'}),limpiar=[];casa.className='ciencia-genesis';raiz.append(el('style',{},CSS))
    const cuerpo=el('div');raiz.append(cuerpo);contenedor.append(casa);let vivo=true
    // Fuera del panel, las teclas mueven al visitante. Lo que se escribe aquí no debe llegar a la escena; Escape sí, para cerrar.
    for(const t of ['keydown','keyup'])raiz.addEventListener(t,e=>{if(e.key!=='Escape')e.stopPropagation()})
    const ctx={raiz,cuerpo,servicio,$:id=>raiz.getElementById(id),alCerrar:f=>limpiar.push(f),vivo:()=>vivo}
    const api=construir(ctx)
    limpiar.push(servicio.suscribir(a=>vivo&&api.cambio(a)))
    return {...api.publico,elemento:casa,desmontar(){if(!vivo)return;vivo=false;for(const f of limpiar.splice(0))f();casa.remove()}}
  }

  /* ================= laboratorio térmico ================= */
  const montarTermico=(contenedor,{servicio,alAbrirInvestigacion}={})=>marco(contenedor,servicio,({cuerpo,$,alCerrar,vivo})=>{
    const entradas={},campo=f=>{
      const txt=f[1]+(f[2]?' ('+f[2]+')':''),n=el('input',{type:'number',min:f[3],max:f[4],step:'any','aria-label':txt}),r=CAMPOS.principales.includes(f)?el('input',{type:'range',min:f[3],max:f[4],step:f[5],'aria-label':txt}):null
      const poner=v=>{if(v===''||!Number.isFinite(+v))return pintarEntradas();decir(servicio.editar({base:{[f[0]]:aSI(f,+v)}}))};n.onchange=()=>poner(n.value);if(r){r.oninput=()=>{n.value=r.value};r.onchange=()=>poner(r.value)}
      entradas[f[0]]=[f,n,r];return el('label',{class:'campo'+(r?'':' corto')},el('span',{},txt),r,n)}
    const decir=r=>{$('error').textContent=r.ok?'':explicar(r.motivo);if(!r.ok)pintarEntradas();return r}
    const mandar=async(o,b)=>{if(b)b.disabled=true;const r=await servicio.enviar(o);if(!vivo())return r;if(b)b.disabled=false;$('error').textContent=r.ok?'':explicar(r.motivo);$('aviso').textContent=r.ok&&['ya_hecho','en_cola','reproducido','descartado'].includes(r.codigo)?r.motivo:'';pintar();return r}
    const serie=(id,t)=>el('figure',{style:'margin:10px 0 0'},el('figcaption',{class:'fino'},t),svg('svg',{id,role:'img','aria-label':t}))
    cuerpo.append(el('h2',{},'Laboratorio térmico'),el('p',{id:'pregunta'}),el('p',{id:'error',class:'error',role:'alert'}),
      el('div',{class:'dos'},el('div',{},
        el('div',{class:'col',id:'plantillas',role:'group','aria-label':'Pregunta'}),el('h3',{},'Condiciones'),CAMPOS.principales.map(campo),
        el('details',{id:'dCorte'},el('summary',{},'Calefacción y corte de electricidad'),CAMPOS.corte.map(campo)),
        el('details',{id:'dMaterial'},el('summary',{},'Materiales y fugas'),CAMPOS.material.map(campo),el('button',{id:'fugaReal',onclick:()=>decir(servicio.editar({base:{puentes_W_K:E.FUGA_REAL}}))},'Usar la fuga de un depósito real'),el('p',{class:'fino',id:'realidad'})),
        el('h3',{},'Hipótesis, antes de calcular'),el('ul',{id:'hipotesis'}),el('details',{id:'dPropia'},el('summary',{},'Escribir mi hipótesis'),el('form',{id:'formHip'},
          el('label',{class:'campo corto'},el('span',{},'Cambio una sola cosa'),el('select',{id:'hVar'},Object.entries(C.VARIABLES).map(([k,v])=>el('option',{value:k},v.nombre+(v.unidad?' ('+v.unidad+')':''))))),
          el('label',{class:'campo corto'},el('span',{},'Valor de referencia'),el('input',{id:'hRef',type:'number',step:'any',required:true})),el('label',{class:'campo corto'},el('span',{},'Valor de prueba'),el('input',{id:'hPrueba',type:'number',step:'any',required:true})),
          el('label',{class:'campo corto'},el('span',{},'Lo que mido'),el('select',{id:'hMetrica'},Object.entries(C.METRICAS).map(([k,v])=>el('option',{value:k},v.nombre+' ('+v.unidad+')')))),
          el('label',{class:'campo corto'},el('span',{},'Se cumple si es'),el('select',{id:'hOp'},el('option',{value:'>='},'al menos'),el('option',{value:'<='},'como máximo'))),el('label',{class:'campo corto'},el('span',{},'Umbral'),el('input',{id:'hUmbral',type:'number',step:'any',required:true})),el('button',{},'Añadir hipótesis'))),
        el('button',{id:'ejecutar',class:'pri ancho',onclick:async e=>{if((await mandar({tipo:'ensayar'},e.currentTarget)).ok&&vivo())$('marcha').scrollIntoView({behavior:'smooth',block:'nearest'})}},'Ejecutar el ensayo')),
      el('div',{},el('section',{id:'marcha',hidden:true},el('h3',{id:'tituloE'}),el('div',{class:'fila'},el('span',{id:'estadoE'}),el('code',{id:'runId',class:'fino'})),el('div',{class:'avance',id:'avance','aria-hidden':'true'}),el('p',{class:'fino',id:'progreso'}),el('p',{id:'ultima'}),
          el('div',{class:'fila'},el('button',{id:'pausa'}),el('button',{id:'descartar',onclick:()=>mandar({tipo:'cancelar',runId:servicio.observacion().runId})},'Descartar'),el('button',{id:'repetir',onclick:e=>mandar({tipo:'repetir',runId:servicio.observacion().runId},e.currentTarget)},'Repetir y comprobar'),el('button',{id:'exportar',onclick:()=>{const id=servicio.observacion().runId;bajar('genesis-'+id+'.json',servicio.exportarEnsayo(id))}},'Exportar'))),
        el('p',{id:'aviso',role:'status'}),el('div',{id:'veredictos'}),el('button',{id:'siguiente',class:'ancho',hidden:true,onclick:async()=>{const id=servicio.observacion().runId;if(decir(servicio.editar({desde:id,propuesta:true})).ok)await mandar({tipo:'ensayar'})}}),
        el('h3',{},'Los dos depósitos'),el('div',{class:'fila',id:'pares',role:'tablist','aria-label':'Hipótesis observada'}),el('p',{id:'nota',class:'fino'}),
        el('div',{class:'fila'},el('button',{id:'play',onclick:()=>servicio.reproducir(!servicio.observacion().reproduciendo)}),el('output',{id:'hora'})),el('input',{type:'range',id:'reloj',min:0,max:1000,'aria-label':'Instante del ensayo',oninput:e=>{const o=servicio.observacion();if(o.reproduciendo)servicio.reproducir(false);servicio.observar({t_s:e.target.value/1000*o.duracion_s})}}),
        el('div',{class:'tabla'},el('table',{id:'lectura'})),serie('gT','Temperatura del agua (°C)'),serie('gQ','Energía perdida (kWh)'),
        el('h3',{},'Ensayos guardados'),el('ul',{id:'lista'}),el('button',{id:'mas',hidden:true,onclick:()=>{cuantos+=12;pintarLista()}},'Ver más'),alAbrirInvestigacion&&el('button',{onclick:()=>alAbrirInvestigacion()},'Ir al centro de investigación'),
        el('p',{class:'fino'},'Agua con temperatura uniforme en un cilindro. Son predicciones del modelo, no mediciones. Contraste parcial con un depósito real, sin validar.'))))
    {const v=E.evaluar();$('realidad').textContent='En un depósito real de 152 L la fuga medida fue de '+num(v.medida,2)+' W/K y el modelo ideal calcula '+num(v.ideal,2)+': se queda corto un '+num(-100*v.desvio,0)+' %. Este botón añade lo que falta. Sale de un solo depósito (Fan y Furbo, 2009).'}
    const sugerir=()=>{const v=C.VARIABLES[$('hVar').value];$('hRef').value=limpio(v.de(servicio.borrador().base[$('hVar').value]))};$('hVar').onchange=sugerir
    const umbral=h=>C.METRICAS[h.metrica].nombre.toLowerCase()+(h.op==='>='?' de al menos ':' de como máximo ')+h.umbral.toLocaleString('es-ES')+' '+C.METRICAS[h.metrica].unidad
    $('formHip').onsubmit=e=>{
      e.preventDefault();const b=servicio.borrador(),k=$('hVar').value,v=C.VARIABLES[k],a=+$('hRef').value,z=+$('hPrueba').value,u=v.unidad?' '+v.unidad:'',h={ref:{[k]:limpio(v.a(a))},prueba:{[k]:limpio(v.a(z))},metrica:$('hMetrica').value,op:$('hOp').value,umbral:+$('hUmbral').value}
      h.texto='Cambiar '+v.nombre.toLowerCase()+' de '+a.toLocaleString('es-ES')+u+' a '+z.toLocaleString('es-ES')+u+' da una '+umbral(h)+'.';decir(servicio.editar({hipotesis:[...(b.plantilla?[]:b.hipotesis),h]}))}
    let visto={runId:undefined,h:-1},cuantos=6,pareja=null,llavePareja='',trama=null
    function pintarEntradas(){const b=servicio.borrador().base;for(const [f,n,r] of Object.values(entradas)){const v=aUI(f,b[f[0]]);n.value=v;if(r)r.value=v}}
    function pintarBorrador(){
      const b=servicio.borrador();$('pregunta').textContent=b.pregunta;$('plantillas').replaceChildren(...Object.entries(C.PLANTILLAS).map(([k,p])=>el('button',{'aria-pressed':String(k===b.plantilla),onclick:()=>decir(servicio.editar({plantilla:k}))},p.nombre)))
      $('hipotesis').replaceChildren(...b.hipotesis.map((h,i)=>el('li',{},el('strong',{},'H'+(i+1)+' · '+h.texto),el('p',{},'Compara '+C.describir(h.prueba)+' con '+C.describir(h.ref)+'.'),b.hipotesis.length>1&&!b.plantilla?el('button',{onclick:()=>decir(servicio.editar({hipotesis:b.hipotesis.filter((_,j)=>j!==i),pregunta:b.pregunta}))},'Quitar'):null)));pintarEntradas()
    }
    function pintarEnsayo(){
      const o=servicio.observacion(),d=o.runId&&servicio.detalle(o.runId),s=servicio.instantanea(),c=d?.campana,viva=d&&['activa','pendiente'].includes(d.estado);$('marcha').hidden=!d;if(s.averia)$('error').textContent=s.averia
      $('veredictos').replaceChildren();$('siguiente').hidden=true;if(!d)return
      const enPausa=s.estado==='pausada';$('tituloE').textContent=d.titulo;$('estadoE').replaceChildren(chip(enPausa&&viva?['En pausa','duda']:CHIP[d.estado]));$('runId').textContent=d.runId
      $('avance').replaceChildren(...Array.from({length:c?.presupuesto||12},(_,i)=>{const e=c?.ensayos[i];return el('i',{class:!e?'':e.estado==='fallido'?'no':e.cumple===false?'duda':'ok'})}))
      const malos=c?.ensayos.filter(e=>e.estado==='fallido').length||0;$('progreso').textContent=d.ensayos+' de '+(c?.presupuesto||12)+' ensayos'+(malos?', '+malos+' fallidos y conservados':'')+'. '+d.condiciones+'.'
      const u=c?.decisiones.at(-1);$('ultima').textContent=viva?u?u.rol+': '+u.texto:'Esperando turno.':c?.informe||d.errores.at(-1)?.mensaje||'Descartado antes de terminar.'
      $('pausa').hidden=!viva||!['investigando','pausada'].includes(s.estado);$('pausa').textContent=enPausa?'Reanudar':'Pausar';$('pausa').onclick=()=>mandar({tipo:enPausa?'reanudar':'pausar'});$('descartar').hidden=!viva;$('repetir').hidden=$('exportar').hidden=viva||!c
      if(c&&d.lab==='termico')$('veredictos').append(...c.hipotesis.map((h,i)=>{const v=c.veredictos[i],e=c.ensayos.find(x=>x.tipo==='comparacion'&&x.h===i),m=C.METRICAS[h.metrica],valor=v?.valor??e?.valor??null,est=v?.estado||(e?valor===null?'':e.cumple?'respaldada':'refutada':'')
        return el('div',{class:'caja'},el('div',{class:'fila'},chip(VER[est]||[v||e?'Sin evaluar':'Pendiente','duda']),v?.solidez==='frágil'?chip(['Frágil','duda']):null),el('p',{},el('strong',{},'H'+(i+1)+' · '+h.texto)),
          valor!==null?el('p',{class:'fino'},'Previsto: '+(h.op==='>='?'al menos ':'como máximo ')+h.umbral.toLocaleString('es-ES')+' '+m.unidad+'. Calculado: '+num(valor,m.d)+' '+m.unidad+'.'+(v?.pruebas?' Al variar los supuestos, entre '+num(v.minimo,m.d)+' y '+num(v.maximo,m.d)+'.':'')+(v?.cambianCon.length?' Cambia con: '+v.cambianCon.join(', ').toLowerCase()+'.':'')):v?.motivo||e?.nota?el('p',{class:'fino'},v?.motivo||e.nota):null)}))
      const p=c?.propuesta;if(p?.continuar){$('siguiente').hidden=false;$('siguiente').textContent='Investigar lo que queda abierto: '+p.pregunta}
    }
    function pintarPares(){
      const o=servicio.observacion(),d=o.runId?servicio.detalle(o.runId).entrada:servicio.borrador(),hs=Array.isArray(d.hipotesis)?d.hipotesis:[d.hipotesis];llavePareja=''
      $('pares').replaceChildren(...hs.map((_,i)=>el('button',{role:'tab','aria-selected':String(i===o.h),onclick:()=>servicio.observar({h:i})},'H'+(i+1))),...(o.runId?[el('button',{onclick:()=>servicio.observar({runId:null})},'Volver a mis condiciones')]:[]))
      $('nota').textContent=(o.runId?'Ensayo '+o.runId+'. ':'Vista previa de tus condiciones, sin guardar. ')+(o.motivo?'No se puede calcular: '+explicar(o.motivo):'Referencia: '+C.describir(hs[o.h].ref)+'. Prueba: '+C.describir(hs[o.h].prueba)+'.')
    }
    function grafica(id,k){
      const g=$(id),W=Math.max(260,g.clientWidth||320),H=150,L=44,R=10,A=10,B=22,fin=pareja.fin,ys=pareja.curvas.flatMap(c=>c[k].map(p=>p[1]));let a=Math.min(...ys),b=Math.max(...ys);const r=(b-a||1)/3,m=10**Math.floor(Math.log10(r)),p=[1,2,2.5,5,10].find(x=>x*m>=r)*m;a=Math.floor(a/p+1e-9)*p;b=Math.max(a+p,Math.ceil(b/p-1e-9)*p)
      const X=t=>L+t/fin*(W-L-R),Y=y=>A+(b-y)/(b-a)*(H-A-B);g.setAttribute('viewBox','0 0 '+W+' '+H);g.replaceChildren()
      for(let y=a;y<=b+p/2;y+=p)g.append(svg('line',{x1:L,x2:W-R,y1:Y(y),y2:Y(y),stroke:'var(--linea,#2a4b58)'}),svg('text',{x:L-6,y:Y(y)+4,'text-anchor':'end'},limpio(y).toLocaleString('es-ES',{maximumFractionDigits:2})))
      for(const f of [0,.5,1])g.append(svg('text',{x:X(fin*f),y:H-5,'text-anchor':['start','middle','end'][f*2]},(fin*f/3600).toLocaleString('es-ES',{maximumFractionDigits:1})+' h'))
      pareja.curvas.forEach((c,i)=>g.append(svg('path',{d:c[k].map((q,j)=>(j?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join(''),fill:'none',stroke:['var(--ref)','var(--pru)'][i],'stroke-width':2})))
      const l=svg('line',{y1:A,y2:H-B,stroke:'var(--texto,#e9f2f4)'}),ps=[0,1].map(i=>svg('circle',{r:4.5,fill:['var(--ref)','var(--pru)'][i],stroke:'var(--panel,#102833)','stroke-width':2}));g.append(l,...ps)
      const mover=e=>{const q=g.getBoundingClientRect();servicio.observar({t_s:Math.max(0,Math.min(1,((e.clientX-q.left)*W/q.width-L)/(W-L-R)))*fin})};g.onpointerdown=e=>{if(servicio.observacion().reproduciendo)servicio.reproducir(false);mover(e)};g.onpointermove=e=>{if(e.buttons)mover(e)}
      return (t,v)=>{l.setAttribute('x1',X(t));l.setAttribute('x2',X(t));ps.forEach((c,i)=>{c.setAttribute('cx',X(t));c.setAttribute('cy',Y(v[i]))})}
    }
    function pintarInstante(){
      const o=servicio.observacion(),hay=o.equipos.length===2;for(const id of ['gT','gQ','lectura','reloj','play'])$(id).toggleAttribute('hidden',!hay);$('hora').textContent=hay?hora(o.t_s)+' de '+hora(o.duracion_s):'';if(!hay)return o
      const llave=[o.runId,o.h,$('gT').clientWidth,JSON.stringify(o.equipos.map(e=>e.parametros))].join('|')
      if(llave!==llavePareja){llavePareja=llave;const eq=servicio.equipos(o.runId,o.h),n=Math.max(1,Math.floor(eq[0].telemetria.length/160));pareja={fin:o.duracion_s,curvas:eq.map(x=>{let q=0;const T=[[0,x.parametros.T0_K-K0]],Q=[[0,0]];x.telemetria.forEach((k,i)=>{q+=k.losses_J;if((i+1)%n===0||i===x.telemetria.length-1){const t=k.tStart_s+k.dt_s;T.push([t,k.temperature_K-K0]);Q.push([t,q/3.6e6])}});return {T,Q}}),T:null,Q:null};pareja.T=grafica('gT','T');pareja.Q=grafica('gQ','Q')}
      const l=o.equipos.map(e=>e.lectura);pareja.T(o.t_s,l.map(x=>x.temperatura_C));pareja.Q(o.t_s,l.map(x=>x.perdida_J/3.6e6))
      const fila=(n,f)=>el('tr',{},el('td',{},n),o.equipos.map(e=>el('td',{},f(e.lectura,e))))
      $('lectura').replaceChildren(el('tr',{},el('th',{}),el('th',{},el('i',{style:'background:var(--ref)'}),'Referencia'),el('th',{},el('i',{style:'background:var(--pru)'}),'Prueba')),fila('Agua',x=>num(x.temperatura_C)+' °C'),fila('Pierde ahora',x=>num(x.perdida_W,0)+' W'),fila('Recibe ahora',x=>x.corte?'corte':num(x.recibida_W,0)+' W'),fila('Perdido',x=>num(x.perdida_J/3.6e6,3)+' kWh'),
        fila('Medidas',(_,e)=>'Ø '+num(e.dimensiones.diametro_m*100,0)+' × '+num(e.dimensiones.altura_m*100,0)+' cm'),fila('Aislante',(_,e)=>num(e.dimensiones.aislamiento_m*1000,0)+' mm'))
      if($('reloj').getRootNode().activeElement!==$('reloj')||o.reproduciendo)$('reloj').value=Math.round(o.t_s/o.duracion_s*1000);$('play').textContent=o.reproduciendo?'Parar':'Reproducir';return o
    }
    const cuadro=()=>{trama=null;if(!vivo())return;if(pintarInstante().reproduciendo)trama=requestAnimationFrame(cuadro)};const mover=()=>{if(trama===null)trama=requestAnimationFrame(cuadro)};alCerrar(()=>{if(trama!==null)cancelAnimationFrame(trama)})
    function pintarLista(){
      const r=servicio.resultados({lab:'termico',limite:cuantos});$('mas').hidden=r.siguiente===null;$('lista').replaceChildren(...(r.elementos.length?r.elementos.map(t=>el('li',{},el('div',{class:'fila'},chip(CHIP[t.estado]),el('strong',{},t.titulo||'Ensayo')),el('p',{},t.condiciones+(t.veredictos.length?'. Se cumplen '+t.veredictos.filter(v=>v==='respaldada').length+' de '+t.veredictos.length+'.':'.')),el('button',{onclick:()=>servicio.observar({runId:t.runId})},'Ver'))):[el('li',{},el('p',{},'Todavía no hay ensayos.'))]))
    }
    const pintar=()=>{pintarEnsayo();pintarPares();mover()}
    if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(mover);ro.observe($('gT').parentNode);alCerrar(()=>ro.disconnect())}
    pintarBorrador();sugerir();pintarLista();pintar()
    return {cambio(a){if(a.tipo==='borrador'){pintarBorrador();pintar()}else if(a.tipo==='observacion'){if(a.runId!==visto.runId||servicio.observacion().h!==visto.h){visto={runId:a.runId,h:servicio.observacion().h};pintar()}else mover()}else{pintarEnsayo();if(a.sucesos.some(x=>x!=='avance')||a.tipo==='estado')pintarLista()}},publico:{abrir:runId=>servicio.observar({runId})}}
  })

  /* ================= centro de investigación ================= */
  const montarInvestigacion=(contenedor,{servicio,alAbrirEnsayo}={})=>marco(contenedor,servicio,({cuerpo,$,vivo})=>{
    const NOMBRE={parada:'En espera',investigando:'Investigando',pausada:'En pausa',agotada:'Solo queda medir'};let cuantos=10
    const mandar=async(o,b)=>{if(b)b.disabled=true;const r=await servicio.enviar(o);if(!vivo())return r;if(b)b.disabled=false;$('error').textContent=r.ok?'':r.motivo;return r}
    cuerpo.append(el('h2',{},'Centro de investigación'),el('p',{},'El equipo decide qué estudiar a partir de lo que falló antes, no repite encargos y para cuando solo queda medir.'),el('p',{id:'error',class:'error',role:'alert'}),el('div',{class:'dos'},el('div',{},
        el('h3',{id:'estado'}),el('p',{id:'motivo'}),el('div',{class:'fila'},el('label',{id:'etLimite',class:'fila fino'},'Investigaciones',el('select',{id:'limite'},[6,12,30,60].map(n=>el('option',{selected:n===12},String(n))))),el('button',{id:'empezar',class:'pri',onclick:e=>mandar({tipo:'investigar',limite:+$('limite').value},e.currentTarget)},'Empezar a investigar'),el('button',{id:'pausa'})),
        el('div',{id:'ahora',class:'caja',hidden:true},el('p',{},el('strong',{id:'titulo'})),el('p',{class:'fino',id:'porque'}),el('div',{class:'avance',id:'avance','aria-hidden':'true'}),el('p',{id:'ultima'}),el('div',{class:'fila'},el('button',{id:'verAhora'},'Ver en el laboratorio'),el('button',{id:'descartar'},'Descartar'))),
        el('h3',{},'Quién hace qué'),el('div',{class:'equipo',id:'equipo'}),el('p',{class:'fino'},'Cada nombre es un papel que ejecuta reglas escritas, uno a la vez. No hay inteligencia artificial conectada.'),
        el('h3',{},'Lo que se sostiene y lo que no'),el('ul',{id:'general'}),el('h3',{},'Lo que habría que medir'),el('ul',{id:'medir'}),el('p',{class:'fino',id:'real'})),
      el('div',{},el('h3',{},'Investigaciones'),el('select',{id:'filtro',class:'ancho','aria-label':'Filtrar investigaciones',onchange:()=>{cuantos=10;pintarLista()}},[['','Todas'],['refutadas','Con hipótesis refutadas'],['fallos','Con fallos o descartadas'],['pendiente','Pendientes']].map(([v,t])=>el('option',{value:v},t))),el('p',{class:'fino',id:'cuantas'}),el('div',{id:'lista'}),el('button',{id:'mas',hidden:true,onclick:()=>{cuantos+=20;pintarLista()}},'Ver más'),
        el('h3',{},'Memoria'),el('p',{id:'memoria'}),el('p',{class:'fino',id:'modo'}),el('div',{class:'fila'},el('button',{id:'exportar',onclick:async()=>bajar('genesis-memoria-'+servicio.instantanea().secuencia+'.json',await servicio.exportar())},'Exportar copia'),el('button',{onclick:()=>$('archivo').click()},'Cargar una copia'),el('button',{id:'traer',onclick:async e=>{let c=[];try{c=JSON.parse(localStorage.getItem('genesis.termica.v1')||'[]')}catch{}$('resultado').textContent=(await mandar({tipo:'traerCuaderno',entradas:Array.isArray(c)?c:[]},e.currentTarget)).motivo}},'Traer mi cuaderno térmico antiguo')),
        el('input',{type:'file',id:'archivo',accept:'.json,application/json',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let copia;try{if(f.size>6e7)throw 0;copia=JSON.parse(await f.text())}catch{$('resultado').textContent='Ese archivo no se puede leer como copia de la memoria.';return}$('resultado').textContent=(await mandar({tipo:'importar',copia})).motivo}}),el('p',{id:'resultado',role:'status'}))))
    {const v=E.evaluar(I.RANGOS);$('real').textContent='Contrastado con un depósito real de 152 L: el modelo ideal perdía '+num(v.ideal,2)+' W/K y el real, '+num(v.medida,2)+'. Es una comparación parcial, no una validación.'}
    function pintarEstado(){
      const s=servicio.instantanea(),a=s.activo,libre=['parada','agotada'].includes(s.estado);if(s.averia)$('error').textContent=s.averia
      $('estado').textContent=NOMBRE[s.estado]+(s.estado==='investigando'&&!s.ronda.soloEncargos?' · '+s.ronda.hechas+' de '+s.ronda.limite:'');$('motivo').textContent=s.motivo;$('empezar').hidden=$('etLimite').hidden=!libre;$('empezar').textContent=s.ronda?'Seguir investigando':'Empezar a investigar';$('pausa').hidden=libre;$('pausa').textContent=s.estado==='pausada'?'Reanudar':'Pausar';$('pausa').onclick=e=>mandar({tipo:s.estado==='pausada'?'reanudar':'pausar'},e.currentTarget)
      $('ahora').hidden=!a;if(a){$('titulo').textContent=a.titulo;$('porque').textContent=a.runId+' · '+Lu.lugares[a.lugar]+'. '+a.propuesto+' lo propuso. '+a.motivo;$('avance').replaceChildren(...Array.from({length:a.progreso.limite},(_,i)=>el('i',{class:i<a.progreso.hechos?'ok':''})));$('ultima').textContent=a.ultimo?a.ultimo.rol+': '+a.ultimo.texto:'';$('verAhora').hidden=a.lab!=='termico'||!alAbrirEnsayo;$('verAhora').onclick=()=>{servicio.observar({runId:a.runId});alAbrirEnsayo(a.runId)};$('descartar').onclick=()=>mandar({tipo:'cancelar',runId:a.runId})}
      $('equipo').replaceChildren(...s.agentes.map(w=>el('div',{class:w.estado==='espera'?'':'activo','data-agente':w.id},el('b',{},w.nombre),w.funcion+' · '+Lu.lugares[w.lugar],el('br'),{espera:'En espera',trabajando:'Trabajando',revisando:'Revisando',fallo:'Anota un fallo'}[w.estado])))
      const t=s.totales;$('memoria').textContent=s.secuencia.toLocaleString('es-ES')+' anotaciones encadenadas, '+t.encargos+' investigaciones y '+t.conclusiones+' conclusiones.'+(t.rechazos?' '+t.rechazos+' encargos rechazados, también anotados.':'');$('modo').textContent=s.ejecucion.aviso
    }
    function pintarConclusiones(){
      const {generalizaciones:g,necesidades:n}=servicio.conclusiones()
      $('general').replaceChildren(...(g.length?g.map(f=>{const si=f.si.length,t=si+f.no.length;return el('li',{},el('strong',{},f.enunciado),el('p',{},si===t?'Se cumple en los '+t+' depósitos probados.':!si?'Falla en los '+t+' depósitos probados.':'Se cumple en '+si+' de '+t+'.'),f.examinadas?el('p',{},'Al variar todos los supuestos a la vez, resiste en '+f.resisten+' de '+f.examinadas+'. En el peor caso se cumple en el '+num(100*f.peor.fraccion)+' % de las combinaciones.'):null)}):[el('li',{},el('p',{},'Todavía no hay conclusiones repetidas en varios depósitos.'))]))
      $('medir').replaceChildren(...(n.length?n.map(x=>el('li',{},el('strong',{},x.nombre),el('p',{},x.trabajos.length+(x.trabajos.length===1?' conclusión depende':' conclusiones dependen')+' sobre todo de este dato. Conviene medir '+x.medir+'.'))):[el('li',{},el('p',{},'Nada por ahora.'))]))
    }
    function pintarLista(){
      const r=servicio.resultados({limite:Math.min(50,cuantos),estado:$('filtro').value||undefined}),abiertas=new Set([...$('lista').querySelectorAll('details[open]')].map(d=>d.dataset.id));$('cuantas').textContent=r.total+(r.total===1?' investigación.':' investigaciones.');$('mas').hidden=r.siguiente===null||cuantos>=50
      $('lista').replaceChildren(...r.elementos.map(t=>{
        const d=el('details',{'data-id':t.runId},el('summary',{},chip(CHIP[t.estado]),el('span',{},t.titulo||t.runId),el('span',{class:'fino'},t.condiciones)))
        const llenar=()=>{if(d.childElementCount>1)return;const x=servicio.detalle(t.runId),c=x.campana;d.append(el('p',{class:'fino'},x.runId+' · '+Lu.lugares[x.lugar]+'. '+x.propuesto+' la propuso. '+x.motivo));if(c){d.append(el('p',{},c.informe||'Sin terminar.'));if(x.lab==='termico')d.append(el('ul',{},c.veredictos.map(v=>el('li',{},chip(VER[v.estado]||['Sin evaluar','duda']),el('p',{},c.hipotesis[v.h].texto+(v.valor!==null?' Resultado: '+num(v.valor)+' '+C.METRICAS[c.hipotesis[v.h].metrica].unidad+'.':' '+v.motivo))))));d.append(el('ol',{class:'diario'},c.decisiones.map(y=>el('li',{},el('b',{},y.rol+' · '),y.texto))))}
          for(const e of x.errores)d.append(el('p',{},'Error conservado: '+e.mensaje));const aviso=el('p',{class:'fino',role:'status'});d.append(el('div',{class:'fila'},x.lab==='termico'&&alAbrirEnsayo?el('button',{onclick:()=>{servicio.observar({runId:x.runId});alAbrirEnsayo(x.runId)}},'Ver en el laboratorio'):null,c&&!['activa','pendiente'].includes(x.estado)?el('button',{onclick:async e=>{aviso.textContent=(await mandar({tipo:'repetir',runId:x.runId},e.currentTarget)).motivo}},'Repetir y comprobar'):null),aviso)}
        d.ontoggle=()=>d.open&&llenar();if(abiertas.has(t.runId)){d.open=true;llenar()}return d}))
    }
    pintarEstado();pintarConclusiones();pintarLista()
    return {cambio(a){if(a.tipo!=='memoria'&&a.tipo!=='estado')return;pintarEstado();if(a.sucesos.some(x=>x!=='avance')){pintarConclusiones();pintarLista()}},publico:{}}
  })
  return {montarTermico,montarInvestigacion}
})()
if(typeof module==='object')module.exports=PanelesCiencia
// Si el navegador no permite un hilo aparte, calcula en el principal y lo dice en instantanea().ejecucion.hilo.
function hilo(){try{return HiloCiencia.aparte(MOTORES)}catch{return HiloCiencia.directo()}}
// Adaptador que pidió A en A-G08-01: montar(contenedor, sala, opciones) -> {desmontar, leer}.
function montar(contenedor,sala,{servicio,alCambiar,alAbrir=()=>{}}){
  const t=sala==='termica',leer=()=>t?servicio.cuaderno():servicio.campus();if(!t&&sala!=='investigacion')throw Error('Sala desconocida')
  const p=t?PanelesCiencia.montarTermico(contenedor,{servicio,alAbrirInvestigacion:()=>alAbrir('investigacion')}):PanelesCiencia.montarInvestigacion(contenedor,{servicio,alAbrirEnsayo:()=>alAbrir('termica')})
  p.elemento.shadowRoot?.querySelector('h2')?.remove() // La sala ya pone el título.
  const fin=alCambiar?servicio.suscribir(a=>a.tipo==='memoria'&&alCambiar(leer())):()=>{};return {desmontar(){fin();p.desmontar()},leer}
}
return Object.freeze({version:'1.1',montar,contrato:ServicioCiencia.FORMATO+'/'+ServicioCiencia.CONTRATO,lugares:LugaresCiencia,almacenes:AlmacenCiencia,crear:(op={})=>ServicioCiencia.crear({hilo:hilo(),...op}),
  validarCampus:Contrato.validarCampus,validarTelemetria:Contrato.validarTelemetria,...PanelesCiencia})
})()
