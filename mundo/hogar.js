'use strict'
const Hogar=(()=>{
  const $=id=>document.getElementById(id)
  const num=(x,d=1)=>x.toLocaleString('es-ES',{maximumFractionDigits:d})
  const texto=(id,t)=>{$(id).textContent=t}
  function tiempo(m){
    const n=Math.floor(m+1e-8),h=Math.floor(n/60),min=n%60
    if(!n&&m>0)return 'menos de 1 min'
    return (h?h+' h':'')+(h&&min?' ':'')+(min||!h?min+' min':'')
  }
  function fijas(p){return p.luz&&p.router?'la luz y el router':p.luz?'la luz':'el router'}
  function resultado(r){
    const a=r.control
    if(a.excede)return 'Se supera el límite de potencia'
    if(!a.supera)return 'La batería se agota en '+tiempo(a.corte)
    return 'Hay energía para las '+r.entrada.horas+' h'
  }
  function plan(r){
    const p=r.entrada,a=r.plan
    if(!p.carga)return 'La batería empieza vacía. No hay recarga en este ensayo.'
    if(!a){
      const pocaPotencia=p.luz+p.router>p.limite
      return 'Incluso sin el ventilador, '+(pocaPotencia?'la potencia de salida es insuficiente.':
        'falta energía para mantener '+fijas(p)+' durante '+p.horas+' h.')
    }
    if(r.control.supera)return 'Los equipos pueden funcionar juntos. Al final quedan '+num(a.saldo,2)+' Wh útiles.'
    if(!a.m)return 'Solo se puede mantener '+fijas(p)+' si el ventilador permanece apagado.'
    const pausa=p.horas*60-a.m
    return 'El ventilador funciona las primeras '+tiempo(a.m)+'. Al apagarlo los últimos '+tiempo(pausa)+
      ' se ahorran '+num(pausa*p.ventilador/60,2)+' Wh y se mantiene el suministro para '+fijas(p)+' durante '+p.horas+' h.'
  }
  function contraste(c){
    if(!c)return 'Sin duración observada. Los resultados son estimaciones.'
    return 'Dato declarado sin verificar · '+c.observado+' min. El modelo estima '+num(c.previsto)+' min. '+
      (Math.abs(c.diferenciaMin)<.001?'Coinciden en este caso.':'Estima '+num(Math.abs(c.diferenciaMin),2)+' min '+(c.diferenciaMin>0?'de más':'de menos')+' ('+num(Math.abs(c.errorPorcentaje),2)+' % respecto al dato).')
  }
  function ficha(r){
    const p=r.entrada
    texto('resultadoCasa',resultado(r))
    texto('parametrosCasa',p.horas+' h sin red · '+p.bateria+' Wh al '+p.carga+' % · rendimiento del '+p.rendimiento+' % · salida máxima de '+p.limite+' W. Luz '+p.luz+' W, router '+p.router+' W y ventilador '+p.ventilador+' W.')
    texto('registroCasa',plan(r)+' '+presion(r))
    texto('notaMedida',contraste(r.contraste))
  }
  function presion(r){
    const m=r.margen,a=r.estres
    if(!m)return 'Con un 10 % más de consumo tampoco se sostienen las cargas fijas durante todo el apagón.'
    if(a.supera)return 'Incluso con un 10 % más de consumo se cumple el objetivo sin cambiar el horario.'
    return 'Con un 10 % más de consumo, '+(a.excede?'el plan supera el límite de salida.':'el plan falla a las '+tiempo(a.corte)+'.')+
      (m.m?' El nuevo máximo de ventilador es '+tiempo(m.m)+'.':' Esta vez debe quedar apagado el ventilador.')
  }
  function crear({mundo,instantes,guardar,navegar,visitar}){
    const cv=$('mesa'),render=Camara.crear(cv),campos=Object.keys(Apagon.ejemplo)
    const botones=['todo','prioridad','estres']
    let informe,actual,minuto=0,corre=false,marca=0,turno=0,sucio=false
    function parar(){
      corre=false;turno++
      texto('animar','▶ Ver apagón')
    }
    const estado=()=>Apagon.instante(informe.entrada,actual,minuto)
    function pintar(){
      const s=estado()
      const w=Math.min(1100,Math.round(cv.clientWidth*(window.devicePixelRatio||1)))
      if(w&&instantes()){
        if(cv.width!==w){cv.width=w;cv.height=Math.round(w/2)}
        render(mundo,Campus.destinos.banco,instantes(),s)
      }
      texto('reserva',s.util===null?'Fuera de límite':num(s.util)+' Wh útiles')
      for(const [id,on] of [['estadoLuz',s.luz],['estadoRouter',s.router],['estadoFan',s.fan]]){
        $(id).className=on?'encendido':'apagado'
        $(id).setAttribute('aria-label',$(id).textContent+(on?' en uso':' sin uso'))
      }
      $('minuto').value=minuto
      $('minuto').setAttribute('aria-valuetext',tiempo(minuto))
      const ss=Math.floor(minuto*60+1e-7)
      texto('horaCasa',[Math.floor(ss/3600),Math.floor(ss/60)%60,ss%60].map(n=>String(n).padStart(2,'0')).join(':'))
      const etiqueta=actual.excede?'Demasiada potencia':!s.activo?'Batería agotada':minuto>=informe.entrada.horas*60?'Objetivo cubierto':num(s.potencia)+' W en uso'
      texto('etiquetaTiempo',etiqueta+' · '+informe.entrada.horas+' h sin red')
    }
    function elegir(i,m=minuto){
      parar()
      const r=informe,p=r.entrada,T=p.horas*60
      actual=[r.control,r.plan,r.margen??r.estres][i]||r.control
      minuto=Math.min(T,m)
      const a=actual
      botones.forEach((id,j)=>$(id).setAttribute('aria-pressed',String(i===j)))
      $('prioridad').disabled=!r.plan||r.control.supera
      $('prioridad').hidden=!p.ventilador
      $('animar').disabled=$('minuto').disabled=$('verCorte').disabled=a.excede
      texto('verCorte',a.corte!==null?'Ir al corte':a.m<T&&a.m?'Ver cambio':'Ver final')
      texto('hipotesisCasa',i===2?'REVISIÓN · CONSUMO +10 %':i===1?'PROPUESTA · MISMA BATERÍA':'CONTROL · '+r.control.potencia+' W EN TOTAL')
      $('hipotesisCasa').className=a.supera?'ok':'aviso'
      let titulo=resultado(r)
      let motivo=a.excede?'Los equipos piden '+num(a.potencia)+' W y la salida admite '+p.limite+' W. Más capacidad por sí sola no resuelve este límite.':
        'La batería entrega '+num(a.util,2)+' Wh útiles. Los equipos necesitan '+num(a.necesita,2)+' Wh para '+p.horas+' h. '+
        (a.supera?'Al final quedan '+num(a.saldo,2)+' Wh.':'Faltan '+num(-a.saldo,2)+' Wh.')
      if(i===1){
        titulo='El suministro dura '+p.horas+' h'
        motivo=plan(r)
      }
      if(i===2){
        titulo=r.margen?'Hay un horario viable para '+p.horas+' h':'No se cubren las '+p.horas+' h'
        motivo=presion(r)
        if(r.margen&&r.estres.supera&&a.m<T)motivo+=' Ventilador durante '+tiempo(a.m)+'.'
      }
      texto('respuesta',titulo)
      texto('causa',motivo)
      const puedeCambiar=i===0&&r.plan&&!r.control.supera
      texto('siguiente',puedeCambiar?'Probar el plan de reserva':i===2?'Volver al ensayo inicial':i===0&&!r.plan?'Cambiar los consumos':'Probar con un 10 % más')
      $('siguiente').onclick=()=>{
        if(i===0&&!r.plan){$('misDatos').click();return}
        elegir(puedeCambiar?1:i===2?0:2,puedeCambiar?r.control.corte??0:i===2?0:T)
        if(window.innerWidth<=900)cv.scrollIntoView({block:'start'})
      }
      pintar()
    }
    function cargar(r){
      informe=r
      const p=r.entrada,a=r.control
      for(const k of campos)$(k).value=p[k]
      $('observado').value=r.contraste?.observado??''
      $('medicion').open=!!r.contraste
      $('observado').disabled=a.excede
      texto('contraste',a.excede?'La potencia supera el límite. No se puede predecir la duración.':contraste(r.contraste))
      texto('avisoCasa','');texto('errorCasa','')
      sucio=false
      $('guardarCasa').disabled=false
      $('minuto').max=p.horas*60
      texto('objetivo','Queremos mantener '+fijas(p)+' durante '+p.horas+' h sin electricidad de la red.'+(p.ventilador?' ¿Cuánto tiempo puede funcionar también el ventilador?':''))
      texto('infoBateria','Carga '+p.carga+' % · Rendimiento '+p.rendimiento+' % · '+p.limite+' W máx.')
      texto('propuesta',!r.plan?'La reserva no alcanza':a.supera?'El equipo supera la prueba':'Priorizar '+fijas(p))
      texto('explicacion',plan(r)+(r.minimoWh!==null&&!a.supera?' Para mantener todo encendido se necesitarían al menos '+num(r.minimoWh)+' Wh de capacidad nominal con estos supuestos.':''))
      texto('intentos','Ver los '+r.intentos.length+' ensayos del equipo')
      texto('pruebaPresion',presion(r))
      $('pasos').replaceChildren()
      for(const prueba of r.intentos){
        const tr=$('pasos').insertRow()
        tr.insertCell().textContent=tiempo(prueba.m)
        tr.insertCell().textContent=prueba.pct+' %'
        const celda=tr.insertCell()
        celda.textContent=prueba.supera?'Cubre':prueba.excede?'Exceso de W':'Faltan Wh'
        celda.className=prueba.supera?'ok':'fallo'
      }
      elegir(0,0)
    }
    function edicion(){
      parar();sucio=true
      $('guardarCasa').disabled=true
      $('observado').value=''
      texto('contraste','')
      texto('errorCasa','Pulsa «Probar estos datos» para actualizar el ensayo.')
      texto('avisoCasa','Hay cambios pendientes de calcular.')
    }
    $('aparatos').oninput=edicion
    $('aparatos').onsubmit=e=>{
      e.preventDefault()
      try{
        const p=Object.fromEntries(campos.map(k=>[k,$(k).valueAsNumber]))
        cargar(Apagon.investigar(p))
        window.scrollTo(0,0)
      }catch(err){texto('errorCasa',err.message)}
    }
    $('misDatos').onclick=()=>{
      parar()
      $('aparatos').scrollIntoView?.({block:'center'})
      $('horas').focus({preventScroll:true})
    }
    $('ejemplo').onclick=()=>{cargar(Apagon.investigar(Apagon.ejemplo));window.scrollTo(0,0)}
    $('observado').oninput=()=>{
      if(sucio)return
      try{
        const v=$('observado')
        informe=Apagon.investigar(informe.entrada,v.value===''&&!v.validity?.badInput?null:v.valueAsNumber)
        texto('contraste',contraste(informe.contraste))
        texto('avisoCasa','');$('guardarCasa').disabled=false
      }catch(err){texto('contraste','');texto('avisoCasa',err.message);$('guardarCasa').disabled=true}
    }
    $('guardarCasa').onclick=()=>{if(!sucio&&!$('guardarCasa').disabled)guardar(informe)}
    $('visitar').onclick=()=>visitar('banco')
    $('haciaOrbitas').onclick=()=>navegar('orbita')
    botones.forEach((id,i)=>{$(id).onclick=()=>elegir(i)})
    $('minuto').oninput=()=>{parar();minuto=$('minuto').valueAsNumber;pintar()}
    $('verCorte').onclick=()=>{parar();minuto=actual.corte??(actual.m||informe.entrada.horas*60);pintar()}
    $('animar').onclick=()=>{
      if(corre){parar();return}
      const fin=informe.entrada.horas*60,token=++turno
      if(minuto>=fin)minuto=0
      corre=true;marca=performance.now();texto('animar','Ⅱ Pausar')
      function animar(ahora){
        if(!corre||turno!==token)return
        if(ahora-marca>=40){
          minuto=Math.min(fin,minuto+Math.min(150,ahora-marca)*fin/14000)
          marca=ahora;pintar()
          if(minuto>=fin){parar();return}
        }
        requestAnimationFrame(animar)
      }
      requestAnimationFrame(animar)
    }
    cargar(Apagon.investigar(Apagon.ejemplo))
    return {parar,pintar,estado,cargar,actual:()=>informe}
  }
  return {crear,ficha,tiempo}
})()
if(typeof module!=='undefined')module.exports=Hogar
