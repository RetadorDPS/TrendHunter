'use strict'
// Ensayo aislado, sin red ni recarga. Potencias medias a la salida, energía en Wh.
// El límite de salida solo indica si se puede dar servicio simultáneo a las cargas.
const Apagon=(()=>{
  const version='apagón-1.0'
  const ejemplo=Object.freeze({horas:8,bateria:500,carga:100,rendimiento:90,limite:300,luz:10,router:10,ventilador:40})
  const limites={horas:[1,72],bateria:[1,100000],carga:[0,100],rendimiento:[1,100],
    limite:[0,20000],luz:[0,2000],router:[0,2000],ventilador:[0,2000]}
  function validar(datos){
    const p={}
    for(const [k,[a,b]] of Object.entries(limites)){
      const v=datos?.[k]
      if(!Number.isInteger(v)||v<a||v>b)throw Error('Revisa '+k+' ('+a+' a '+b+').')
      p[k]=v
    }
    if(!p.luz&&!p.router)throw Error('Activa al menos una luz o el router para definir qué servicio quieres mantener.')
    return p
  }
  // m minutos iniciales con ventilador. Al terminar m se mantienen las cargas fijas.
  // Se comparan productos enteros para que un límite exacto no pierda un minuto.
  function evaluar(p,m,porcentaje){
    const T=60*p.horas,fijo=p.luz+p.router
    const pico=fijo+(m?p.ventilador:0)
    const recurso=p.bateria*p.carga*p.rendimiento
    const gasto=(fijo*T+p.ventilador*m)*porcentaje
    const util=recurso/10000,necesita=gasto/6000
    const potencia=pico*porcentaje/100
    const excede=pico*porcentaje>p.limite*100
    const falta=gasto*100>recurso*60
    const fijoW=fijo*porcentaje/100,extraW=p.ventilador*porcentaje/100
    let corte=null
    if(!excede&&falta){
      const minutosConTodo=util*60/(fijoW+extraW)
      corte=minutosConTodo<=m?minutosConTodo:(util*60-extraW*m)/fijoW
    }
    return {m,porcentaje,potencia,excede,util,necesita,fijoW,extraW,corte,
      saldo:util-necesita,supera:!excede&&!falta}
  }
  function investigar(datos,observado=null){
    const p=validar(datos),T=60*p.horas
    const hipotesis='La batería cubre todos los equipos durante '+p.horas+' h sin recarga.'
    const intentos=[]
    function ensayo(etapa,m,pct){
      const r=evaluar(p,m,pct)
      intentos.push({etapa,m,pct,supera:r.supera,excede:r.excede,saldo:r.saldo})
      return r
    }
    const control=ensayo('Todo encendido',T,100)
    function buscar(inicio){
      if(inicio.supera)return inicio
      const pct=inicio.porcentaje
      if(!p.ventilador||!inicio.m)return null
      let mejor=ensayo('Solo cargas fijas',0,pct),alto=inicio.m
      if(!mejor.supera)return null
      // Con generación nula y cargas constantes la factibilidad es monótona.
      while(alto-mejor.m>1){
        const m=Math.floor((mejor.m+alto)/2)
        const prueba=ensayo('Ajuste de minutos',m,pct)
        if(prueba.supera)mejor=prueba
        else alto=m
      }
      return mejor
    }
    const plan=buscar(control)
    const estres=ensayo('Consumo +10 %',plan?.m??T,110)
    const margen=plan?buscar(estres):null
    const minimoWh=control.excede||!p.carga?null:
      Math.ceil((p.luz+p.router+p.ventilador)*p.horas*10000/(p.carga*p.rendimiento))
    const previsto=control.excede?null:60*control.util/control.potencia
    let contraste=null
    if(observado!==null){
      if(!Number.isInteger(observado)||observado<=0||observado>1000000||previsto===null)
        throw Error('Se necesita una duración observada válida en minutos y una potencia admisible.')
      contraste={observado,previsto,diferenciaMin:previsto-observado,
        errorPorcentaje:100*(previsto-observado)/observado,fuente:'Duración declarada por el usuario, sin verificar'}
    }
    return {version,entrada:p,hipotesis,control,plan,estres,margen,intentos,minimoWh,previsto,contraste,
      alcance:'Simulación con potencias constantes. Sin picos de arranque, recarga, consumo en vacío, temperatura ni envejecimiento.'}
  }
  function instante(p,r,minuto){
    if(!Number.isFinite(minuto))throw Error('Instante no válido')
    const t=Math.max(0,Math.min(minuto,p.horas*60))
    const activo=!r.excede&&(r.corte===null||t<r.corte)
    const e=r.excede?null:Math.max(0,r.util-(r.fijoW*t+r.extraW*Math.min(t,r.m))/60)
    const fan=activo&&p.ventilador>0&&(t<r.m||r.m===p.horas*60)
    return {minuto:t,util:e,fraccion:e===null?0:e/(p.bateria*p.rendimiento/100),
      luz:activo&&p.luz>0,router:activo&&p.router>0,fan,activo,
      potencia:r.excede?null:activo?r.fijoW+(fan?r.extraW:0):0}
  }
  function replicar(informe){
    if(informe?.version!==version)throw Error('Versión del informe incompatible')
    const copia=investigar(informe.entrada,informe.contraste?.observado??null)
    function coincide(a,b){
      if(b&&typeof b==='object')return !!a&&typeof a==='object'&&Array.isArray(a)===Array.isArray(b)
        &&Object.keys(a).length===Object.keys(b).length
        &&Object.keys(b).every(k=>Object.hasOwn(a,k)&&coincide(a[k],b[k]))
      return a===b
    }
    if(!coincide(informe,copia))throw Error('El informe no coincide con la réplica local')
    return copia
  }
  return {version,ejemplo,validar,investigar,instante,replicar}
})()
if(typeof module!=='undefined')module.exports=Apagon
