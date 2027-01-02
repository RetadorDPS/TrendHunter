'use strict'
// Cuaderno del equipo: cada investigación en una hoja que se entiende. Solo lee genesis.campus/v1 y el detalle de la sesión B.
// No calcula ciencia ni rellena huecos: lo que la memoria no dice, aquí tampoco se dice.
const Cuaderno=(()=>{
  const ESTADOS={activa:'En marcha',completa:'Terminada',inconclusa:'Sin respuesta',cancelada:'Detenida',error:'Con error',pendiente:'En espera'},EQUIPO={parada:'Parado',investigando:'Investigando',pausada:'En pausa',agotada:'Sin más preguntas que calcular'}
  const VEREDICTO={respaldada:['Se cumple',true],refutada:['No se cumple',false],resistente:['Aguanta',true],descartada:['No aguanta',false],indecisa:['Depende de los supuestos',null],'no evaluable':['No se puede evaluar',null],'sin evaluar':['Sin evaluar',null],'sin respuesta':['Sin respuesta',null]}
  const LUGAR={madrid:'Madrid',paris:'París',berlin:'Berlín',utah:'el desierto de Utah',cantabria:'Cantabria',colonia:'Colonia'}
  const FIN=['completa','inconclusa','cancelada','error'],num=(x,d=1)=>x.toLocaleString('es-ES',{maximumFractionDigits:d}),METRICA={reduccion_pct:['Energía que deja de perderse','%',1],diferencia_final_K:['Temperatura final ganada','°C',1],temperatura_final_C:['Temperatura final','°C',1],bajo_minimo_min:['Tiempo por debajo del mínimo','min',0]}
  const lista=x=>x===undefined||x===null?[]:Array.isArray(x)?x:[x],mayus=s=>s?s[0].toUpperCase()+s.slice(1):s
  // Lo que está en marcha, lo que espera y lo terminado, de lo más reciente a lo más antiguo.
  function indice(c){
    if(!c)return null;const t=c.tareas.map(t=>({id:t.id,titulo:t.titulo,estado:t.estado,rotulo:t.estado==='activa'&&c.estado!=='investigando'?'En pausa':ESTADOS[t.estado]||t.estado,responsable:t.responsable,laboratorio:t.laboratorio,hechos:t.progreso.hechos,limite:t.progreso.limite,fallos:t.fallos})),de=(...e)=>t.filter(x=>e.includes(x.estado))
    const veces={},van={},cuenta={};for(const x of t)veces[x.titulo]=(veces[x.titulo]||0)+1;for(const x of t){van[x.titulo]=(van[x.titulo]||0)+1;x.intento=veces[x.titulo]>1?van[x.titulo]:0}for(const x of t)cuenta[x.estado]=(cuenta[x.estado]||0)+1
    return {estado:c.estado,rotulo:EQUIPO[c.estado]||c.estado,motivo:c.motivo||'',total:t.length,cuenta,fallos:t.reduce((a,x)=>a+x.fallos,0),marcha:de('activa'),espera:de('pendiente'),hechas:de(...FIN).reverse()}
  }
  function hipotesis(c,entrada){
    const v=c?.veredictos||[],todas=lista(c?.hipotesis||entrada?.hipotesis)
    return todas.map((h,i)=>{
      const q=v.find(x=>x.h===i),m=METRICA[h.metrica],espacio=/^equipo-espacio/.test(c?.protocolo||''),[r,bien]=q&&espacio&&q.estado==='indecisa'?['Sin decidir',null]:q?VEREDICTO[q.estado]||[mayus(q.estado),null]:['Todavía sin juzgar',null],azar=q&&!espacio&&['resistente','descartada','indecisa'].includes(q.estado)
      const regla=m&&Number.isFinite(h.umbral)?m[0]+': '+(h.op==='<='?'como mucho ':'al menos ')+num(h.umbral,m[2])+'\u00a0'+m[1]:null
      let obtenido=null,duda=null
      if(azar)obtenido='Se cumple en el '+num(q.valor<=1?100*q.valor:q.valor,0)+' % de los sorteos de los supuestos'
      else if(m&&Number.isFinite(q?.valor))obtenido=(q.valor<0&&h.metrica==='reduccion_pct'?'Pierde un '+num(-q.valor,m[2])+' % más':'Salió '+num(q.valor,m[2])+' '+m[1])
      else if(Number.isFinite(q?.valor)&&Number.isFinite(c?.criterio))obtenido='En el peor caso, '+num(100*q.valor)+'\u00a0%'+(LUGAR[q.lugar]?', en '+LUGAR[q.lugar]:'')+'. Se pedía el '+num(100*c.criterio)+'\u00a0%'
      // El equipo del espacio escribe el resultado en su informe: se copia lo que va detrás del veredicto.
      if(espacio&&q&&c.informe?.includes(' → '+q.estado+', '))obtenido=mayus(c.informe.split(' → '+q.estado+', ').at(-1).replace(/\.$/,''))
      if(m&&Number.isFinite(q?.minimo)&&Number.isFinite(q.maximo)&&q.pruebas)duda='En '+q.pruebas+' pruebas cambiando los supuestos, entre '+num(q.minimo,m[2])+' y '+num(q.maximo,m[2])+'\u00a0'+m[1]+'. '+(q.cambianCon?.length?'Deja de valer con: '+q.cambianCon.join('; ')+'.':'La respuesta no cambia.')
      return {texto:h.texto||'',regla,rotulo:r,bien,fragil:!!q?.cambianCon?.length,obtenido,duda,motivo:q?.motivo||''}})
  }
  // Una hoja completa. «d» es Salas.ciencia.detalle(id).
  function hoja(c,d){
    const t=c?.tareas.find(t=>t.id===d?.runId);if(!t)return null
    const k=d.campana,fin=FIN.includes(t.estado),e=k?.ensayos||[],malos=e.filter(x=>x.estado==='fallido'),hijas=c.tareas.filter(x=>x.depende===t.id),madre=c.tareas.find(x=>x.id===t.depende)||null,u=k?.decisiones?.at(-1)||null,para=c.estado!=='investigando'
    const proxima=t.estado==='pendiente'?'Espera su turno.'+(para?' El equipo está parado.':''):t.estado==='activa'?(para?'En pausa. Seguirá por la prueba ':'Ahora toca la prueba ')+Math.min(t.progreso.hechos+1,t.progreso.limite)+' de '+t.progreso.limite+' como mucho.':t.estado==='cancelada'?'Ninguna. Se puede reabrir y sigue donde quedó.':hijas.length?'De aquí salió otra pregunta.':k?.propuesta?.pregunta?'Propone seguir con: '+k.propuesta.pregunta:k?.propuesta?.motivo||'Ninguna apuntada.'
    return {id:t.id,pregunta:t.titulo,estado:t.estado,rotulo:t.estado==='activa'&&para?'En pausa':ESTADOS[t.estado]||t.estado,fin,responsable:t.responsable,laboratorio:t.laboratorio,sala:t.sala,porque:t.motivo||d.motivo||'',condiciones:d.condiciones||'',modelo:[k?.modelo,k?.protocolo].filter(Boolean).join(' · ')||'Se fija al empezar',
      registrada:k?.creada||null,hechos:t.progreso.hechos,limite:t.progreso.limite,hipotesis:hipotesis(k,d.entrada),
      pruebas:e.map(x=>({num:x.num,titulo:x.titulo,bien:x.estado==='correcto',nota:x.nota||''})),decisiones:(k?.decisiones||[]).map(x=>({en:x.en,rol:x.rol,texto:x.texto})),ultima:u,
      fallos:[...malos.map(x=>'Prueba '+x.num+', '+x.titulo+'. '+(x.nota||'No sirve para decidir.')),...(d.errores||[]).map(x=>x.mensaje||String(x))],
      evidencia:!k||!e.length?['Sin resultados','Todavía no hay nada calculado.']:k.validacionExterna===true?['Contrastado con medidas','Se ha comparado con medidas reales.']:['Solo calculado','Sale de un modelo con supuestos. No se ha comprobado con medidas reales.'],
      balance:!fin||!k?.veredictos?.length?'':(a=>{const n=a.length,si=a.filter(x=>x.bien===true).length,no=a.filter(x=>x.bien===false).length;return n===1?a[0].rotulo+'.':'De '+n+' apuestas, '+si+(si===1?' se cumple':' se cumplen')+' y '+no+' no.'+(si+no<n?' El resto queda sin juzgar.':'')})(hipotesis(k,d.entrada)),incertidumbre:k?.resumen&&t.laboratorio==='Incertidumbre'?k.informe||'':'',informe:fin?k?.informe||'':'',proxima,hijas:hijas.map(x=>({id:x.id,titulo:x.titulo})),madre:madre&&{id:madre.id,titulo:madre.titulo}}
  }
  // Órdenes válidas en este momento. La memoria de B vuelve a comprobarlas.
  const ordenes=c=>c?{investigar:!['investigando','pausada'].includes(c.estado),pausar:c.estado==='investigando',reanudar:c.estado==='pausada'}:{investigar:false,pausar:false,reanudar:false}
  return {ESTADOS,EQUIPO,VEREDICTO,METRICA,indice,hoja,ordenes}
})()
if(typeof module!=='undefined')module.exports=Cuaderno
