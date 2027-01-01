'use strict'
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
