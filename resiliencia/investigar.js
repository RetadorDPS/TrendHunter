'use strict'
// Transiciones deterministas. Un paso se confirma entero antes de iniciar el siguiente.
const Resiliencia=(()=>{
  const node=typeof module==='object'
  const {exigir,instante,meses,dias,inicio,autor,archivo,comprobarTMY}=node?require('./fuentes'):Origen
  const energia=node?require('../energia/modelo'):{simularBalance,dimensionar,leerCSV}
  const referencia=node?require('./tmy.json'):perfilTMY
  const version='resiliencia-1.0 / balance-1.0'
  const prefijado={tipo:'referencia',duracion:72,capacidad:24.1,inicial:90,potencia:3,eficiencia:95,
    area:25,rendimiento:16,dia:1.1,noche:.65}
  const opciones=['base','bateria','generacion']
  const nombre={base:'Base',bateria:'Batería +20 %',generacion:'Generación +20 %',minimo:'Mínimo de diseño'}
  function normalizar(p){
    exigir(p&&['referencia','tmy','csv'].includes(p.tipo),'Formato desconocido')
    const q={tipo:p.tipo}
    function campo(k,min,max){
      const v=p[k]
      exigir(Number.isFinite(v)&&v>=min&&v<=max,k+' debe estar entre '+min+' y '+max)
      q[k]=v
    }
    campo('duracion',1,168)
    exigir(Number.isInteger(q.duracion),'La duración debe ser un número entero de horas')
    campo('capacidad',0,800000);campo('potencia',0,1000000);campo('inicial',0,100);campo('eficiencia',1,100)
    if(p.tipo==='csv'){
      exigir(typeof p.fuente==='string'&&p.fuente.trim().length>0&&p.fuente.length<=160,'Indica la procedencia de la serie')
      q.fuente=p.fuente.trim()
      exigir(Array.isArray(p.horas)&&p.horas.length>=3*q.duracion&&p.horas.length<=8760,'Se necesitan entre '+3*q.duracion+' y 8760 filas para separar diseño y prueba.')
      q.horas=p.horas.map((a,i)=>{
        exigir(Array.isArray(a)&&a.length===2&&a.every(n=>Number.isFinite(n)&&n>=0&&n<=1000000),'Par inválido en la hora '+i)
        return a.slice()
      })
    }else{
      campo('area',0,100000);campo('rendimiento',0,100);campo('dia',0,1000000);campo('noche',0,1000000)
      const d=p.tipo==='referencia'?referencia:p.datos
      comprobarTMY(d)
      q.datos={lat:d.lat,lon:d.lon,anios:d.anios.slice(),ghi:d.ghi.slice()}
      q.fuente=autor+' '+(p.tipo==='referencia'?archivo:'CSV TMY aportado por el usuario, origen sin verificar.')
    }
    return q
  }
  function bloques(p){
    if(p.tipo==='csv'){
      const n=p.horas.length,corte=Math.floor(2*n/3)
      return [{nombre:'Diseño',desde:0,hasta:corte,prueba:false},{nombre:'Prueba',desde:corte,hasta:n,prueba:true}]
    }
    return meses.map((nombre,i)=>({nombre,desde:inicio[i],hasta:inicio[i]+dias[i]*24,prueba:i%3===0}))
  }
  function perfil(p){
    if(p.tipo==='csv')return p.horas
    // G(h) en W/m² como media aproximada de una hora. Superficie horizontal.
    return p.datos.ghi.map((g,i)=>[g*p.area*(p.rendimiento/100)/1000,(i%24>=8&&i%24<20)?p.dia:p.noche])
  }
  function ventana(p,serie,i,capacidad){
    return {potencia:p.potencia,eficiencia:p.eficiencia,inicial:p.inicial,capacidad,
      fuente:'Ventana horaria de GÉNESIS',horas:serie.slice(i,i+p.duracion)}
  }
  function configuracion(p,k,minimo){
    return {capacidad:k==='minimo'?minimo:k==='bateria'?p.capacidad*1.2:p.capacidad,
      factor:k==='generacion'?1.2:1}
  }
  // Sólo examina inicios completos de un mismo bloque y restablece la carga inicial.
  function barrer(p,prueba,capacidad,factor=1,descartar=[]){
    const serie=perfil(p)
    const r={capacidad,factor,inicios:0,fallos:0,peor:null,grupos:[],media:0,residuoMax:0}
    let suma=0
    for(const b of bloques(p).filter(b=>b.prueba===prueba)){
      const grupo={...b,inicios:0,fallos:0,deficitMax:0}
      for(let i=b.desde;i<=b.hasta-p.duracion;i++){
        if(descartar.some(a=>i<a.fin&&i+p.duracion>a.desde))continue
        const s=energia.simularBalance(ventana(p,serie,i,capacidad),factor,false)
        r.inicios++;grupo.inicios++
        suma+=s.deficit
        r.residuoMax=Math.max(r.residuoMax,Math.abs(s.residuo))
        if(s.primera!==null){
          r.fallos++;grupo.fallos++
          grupo.deficitMax=Math.max(grupo.deficitMax,s.deficit)
          if(!r.peor||s.deficit>r.peor.deficit){
            r.peor={inicio:i,primera:s.primera,deficit:s.deficit,horasFallo:s.horasFallo}
          }
        }
      }
      r.grupos.push(grupo)
    }
    r.media=r.inicios?suma/r.inicios:null
    return r
  }
  function buscar(c,d,descartar,nota){
    const p=c.p,capacidad=d.busqueda.at(-1)?.siguiente??0
    const r=barrer(p,false,capacidad,1,descartar)
    contar(c,r)
    const registro={capacidad,fallos:r.fallos,peor:r.peor,inicios:r.inicios}
    d.busqueda.push(registro)
    if(!r.inicios){
      d.minimo=null;d.limite='No quedan inicios de diseño tras la exclusión.'
      nota('Euler',d.limite);return true
    }
    if(!r.fallos){
      d.minimo=capacidad;d.diseno.minimo=r
      nota('Euler','Verificados '+r.inicios+' inicios de diseño con '+capacidad+' kWh. Mínimo en pasos de 0,1 kWh.')
      return true
    }
    const i=r.peor.inicio
    const ajuste=energia.dimensionar(ventana(p,perfil(p),i,capacidad),1)
    registro.siguiente=ajuste.minimo
    registro.intentos=ajuste.intentos
    if(ajuste.minimo===null||d.busqueda.length>=12){
      d.minimo=null;d.limite=ajuste.causa||'Búsqueda inconclusa tras 12 barridos.'
      nota('Euler',d.limite+' Caso en '+instante(p,i)+'.')
      return true
    }
    exigir(ajuste.minimo>capacidad,'La nueva cota debe mejorar la anterior.')
    nota('Euler',instante(p,i)+' refuta '+capacidad+' kWh. Ese inicio exige al menos '+ajuste.minimo+' kWh.')
    return false
  }
  // Tramos contiguos dentro de cada bloque. Un cero prolongado es una señal de
  // revisión, nunca prueba por sí solo un sensor averiado ni un fenómeno físico.
  function alertas(p){
    const valores=p.tipo==='csv'?p.horas.map(a=>a[0]):p.datos.ghi
    const tramos=[]
    for(const b of bloques(p)){
      let desde=b.desde
      for(let j=b.desde;j<=b.hasta;j++){
        if(j<b.hasta&&valores[j]===0)continue
        if(j-desde>=24)tramos.push({desde,fin:j,horas:j-desde,prueba:b.prueba})
        desde=j+1
      }
    }
    return tramos
  }
  function nueva(entrada=prefijado){
    const p=normalizar(entrada)
    const total=p.tipo==='csv'?p.horas.length:8760
    const incluidos=bloques(p).reduce((a,b)=>a+b.hasta-b.desde-p.duracion+1,0)
    return {version,p,estado:'activa',fase:'base',diseno:{},prueba:{},busqueda:[],barridos:0,ventanas:0,
      protocolo:{
        pregunta:'¿Se cubren '+p.duracion+' h de demanda sin red en cada inicio admisible?',
        hipotesis:'La configuración base cubre todos los inicios sin déficit horario superior a 10⁻⁸ kWh.',
        particion:p.tipo==='csv'?'Dos primeros tercios para diseñar. Tramo final reservado para prueba.':'Prueba reservada en enero, abril, julio y octubre. Diseño con los otros ocho meses.',
        criterio:'Menos inicios con fallo y, en empate, menor déficit medio. Empate total por orden base, batería, generación.',
        minimo:'Capacidad mínima en décimas de kWh para diseño con generación original, hasta 12 barridos de búsqueda.',
        excluidos:total-p.duracion+1-incluidos,admisibles:incluidos,
        evidencia:'Simulación condicionada al perfil. Sin validación física externa. Ventanas solapadas, sin interpretación probabilística.'
      },
      diario:[{rol:'Atlas',texto:'Hipótesis, reparto de datos y comparación fijados antes de calcular.'}]}
  }
  function comparar(a,b){return a.fallos-b.fallos||a.media-b.media}
  function contar(c,r){c.barridos++;c.ventanas+=r.inicios}
  function paso(c){
    if(c.estado!=='activa')return c
    const p=c.p
    function nota(rol,texto){c.diario.push({rol,texto})}
    function medir(k,prueba){
      const {capacidad,factor}=configuracion(p,k,c.minimo)
      const r=barrer(p,prueba,capacidad,factor)
      contar(c,r)
      const tabla=prueba?c.prueba:c.diseno
      tabla[k]=r
      nota(prueba?'Sócrates':k==='base'?'Faraday':'Vega',nombre[k]+' en '+(prueba?'prueba':'diseño')+' · '+r.fallos+' de '+r.inicios+' inicios fallan.')
    }
    if(opciones.includes(c.fase)){
      medir(c.fase,false)
      if(c.fase==='generacion'){
        c.elegida=opciones.slice().sort((x,y)=>comparar(c.diseno[x],c.diseno[y]))[0]
        nota('Atlas','Selección provisional por el criterio registrado — '+nombre[c.elegida]+'.')
        c.fase='buscar'
      }else c.fase=c.fase==='base'?'bateria':'generacion'
    }else if(c.fase==='buscar'){
      // Un único contraejemplo proporciona una cota inferior para todo el conjunto.
      if(buscar(c,c,[],nota))c.fase='sellar'
    }else if(c.fase==='sellar'){
      c.fijado={elegida:c.elegida,minimo:c.minimo}
      c.fase='prueba'
      nota('Minerva','Diseños cerrados. No se modificarán al abrir la prueba reservada.')
    }else if(c.fase==='prueba'){
      const k=[...opciones,...(c.minimo===null?[]:['minimo'])].find(k=>!c.prueba[k])
      medir(k,true)
      if(k==='minimo'||(k==='generacion'&&c.minimo===null))c.fase='revisar'
    }else if(c.fase==='revisar'){
      const base=c.prueba.base,sol=c.prueba[c.elegida],d=c.diseno.base
      c.veredicto=base.fallos+d.fallos>0?'Hipótesis refutada':'Sin refutación en la serie'
      c.transferencia=comparar(sol,base)<0?'Mejora sobre la base':comparar(sol,base)>0?'Empeora frente a la base':'Empate con la base'
      c.siguiente=proponer(c)
      nota('Sócrates',c.transferencia+' en los datos reservados. '+(c.minimo===null?'No se certificó un mínimo.':c.prueba.minimo.fallos?'El mínimo de diseño falla fuera de su conjunto.':'El mínimo superó los casos reservados.'))
      c.alertas=alertas(p)
      if(c.alertas.length){
        c.sensibilidad={busqueda:[],diseno:{},criterio:'Análisis exploratorio posterior. Excluir únicamente ventanas que toquen tramos de 24 h o más con cero continuo.'}
        c.fase='sensibilidad'
        nota('Sócrates','Detectados '+c.alertas.length+' tramos de cero prolongado. Conservar el resultado principal y repetir por separado sin las ventanas afectadas.')
      }else c.fase='archivar'
    }else if(c.fase==='sensibilidad'){
      const d=c.sensibilidad
      if(buscar(c,d,c.alertas,nota)){
        d.excluidosDiseno=c.diseno.base.inicios-d.busqueda[0].inicios
        if(d.minimo!==null){
          d.prueba=barrer(p,true,d.minimo,1,c.alertas)
          contar(c,d.prueba)
          d.excluidosPrueba=c.prueba.base.inicios-d.prueba.inicios
          nota('Sócrates','Exploración posterior — '+d.minimo+' kWh. '+d.prueba.fallos+' fallos en '+d.prueba.inicios+' inicios reservados restantes.')
        }
        c.siguiente='Verificar la serie original con una fuente independiente antes de atribuir los ceros al entorno o al registro.'
        c.fase='archivar'
      }
    }else if(c.fase==='archivar'){
      c.estado='completa';c.fase='fin';c.motivo='Protocolo completado'
      nota('Minerva','Resultados, descartes y supuestos archivados. '+c.siguiente)
    }else throw Error('Etapa no reconocida')
    return c
  }
  function proponer(c){
    if(c.limite?.includes('potencia'))return 'Contrastar la potencia máxima con mediciones de intervalos cortos antes de cambiar capacidad.'
    if(c.limite)return 'Revisar la carga inicial y el intervalo de búsqueda antes de repetir.'
    if(c.prueba.minimo.fallos)return 'Examinar el peor fallo reservado y contrastar el próximo diseño con una serie nueva, sin reutilizar esta prueba.'
    if(c.p.tipo!=='csv')return 'Repetir con generación y demanda medidas simultáneamente. Contrastar el saldo con un registro independiente de batería.'
    return 'Comprobar el saldo previsto frente a una serie independiente de energía almacenada y revisar los picos subhorarios.'
  }
  function completo(p){
    const c=nueva(p)
    while(c.estado==='activa')paso(c)
    return c
  }
  function reproducir(c,k,prueba,i){
    const r=(prueba?c.prueba:c.diseno)[k]
    exigir(r&&Number.isInteger(i)&&r.grupos.some(g=>i>=g.desde&&i+c.p.duracion<=g.hasta),'Inicio ajeno al conjunto')
    return energia.simularBalance(ventana(c.p,perfil(c.p),i,r.capacidad),r.factor)
  }
  return {version,prefijado,opciones,nombre,normalizar,bloques,perfil,nueva,paso,completo,reproducir,barrer,alertas}
})()
if(typeof module==='object')module.exports=Resiliencia
