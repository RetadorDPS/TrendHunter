'use strict'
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
