'use strict'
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
