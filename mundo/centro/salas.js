'use strict'
// Panel común de las salas. Los paneles de B (genesis.ciencia/v1) se montan al entrar y se desmontan al volver.
// Un único servicio guarda la memoria, calcula en otro hilo y sigue trabajando con el panel cerrado.
const Salas=(()=>{
  const $=id=>document.getElementById(id),salas={
    termica:{titulo:'Laboratorio térmico',lugar:'El ensayo sigue al volver al mundo y mueve los depósitos de la sala.'},
    investigacion:{titulo:'Centro de investigación',lugar:'Memoria, agenda y revisión por reglas, sin IA conectada.'},
    energia:{titulo:'Centro de energía',lugar:'El ensayo mueve los dos bancos de la sala.',montar:Energia.montar},
    instalacion:{titulo:'Electricidad y agua caliente',lugar:'Los cambios se ven en la instalación de la sala térmica.',montar:Instalacion.montar},
    reserva:{titulo:'Apagón con reserva',lugar:'Los cambios se ven en la casa del centro de energía.',montar:Reserva.montar},
    baterias:{titulo:'Baterías reales',lugar:'Predicciones registradas antes de abrir los datos.',montar:c=>BateriasGenesis.montar(c)},
    observatorio:{titulo:'Qué se ve esta noche',lugar:'El telescopio del observatorio apunta a lo que elijas.',montar:c=>Observatorio.montar(c,Salas.noche)},
    termo:{titulo:'Un termo de verdad',lugar:'Las horas que elijas cambian la pantalla del termo en la sala.',montar:TermoReal.montar},
    estante:{titulo:'Cuánto se hundirá un estante',lugar:'Las dos tablas del banco de la nave se cargan con tus números.',montar:Flexion.montar},
    fuga:{titulo:'Medir la fuga de mi depósito',lugar:'Con un termómetro y unas horas. Tus lecturas se quedan en este navegador.',panel:(mia,o)=>FugaGenesis.montar(mia,o)}}
  let ciencia=null,fallo='',abierta=null,caja=null,panel=null,foco=null,foto=null
  const listo=CienciaGenesis.crear().then(s=>ciencia=s).catch(e=>{fallo=e.message})
  function quitar(){panel?.desmontar();panel=null;caja?.remove();caja=null}
  function abrir(k){
    if(!salas[k])throw Error('Sala desconocida');if(!abierta)foco=document.activeElement;quitar();abierta=k
    const mia=caja=document.createElement('div');$('marcoPanel').append(mia)
    if(salas[k].montar)panel=salas[k].montar(mia);else listo.then(()=>{if(caja!==mia)return;const o={servicio:ciencia,alAbrir:abrir};if(ciencia)panel=salas[k].panel?salas[k].panel(mia,o):CienciaGenesis.montar(mia,k,o);else mia.textContent='La memoria científica no está disponible en este navegador. '+fallo})
    $('tituloPanel').textContent=salas[k].titulo;$('lugarPanel').textContent=salas[k].lugar;$('panel').hidden=false;$('cerrarPanel').focus()
  }
  function cerrar(){if(!abierta)return;quitar();abierta=null;$('panel').hidden=true;foco?.focus?.()}
  $('cerrarPanel').onclick=cerrar;addEventListener('keydown',e=>{if(e.key==='Escape'&&abierta)cerrar()})
  // Instantánea genesis.campus/v1. Solo se rehace si la memoria avanza. Una avería se enseña, no se oculta.
  function campus(){
    if(!ciencia)return null;const i=ciencia.instantanea(),llave=i.secuencia+'|'+i.averia
    if(foto?.llave!==llave){const c=ciencia.campus();foto={llave,c:i.averia?{...c,motivo:i.averia}:c}}return foto.c
  }
  return {noche:null,abrir,cerrar,campus,cuaderno:()=>ciencia?.cuaderno()||[],borrador:()=>ciencia?.borrador()||null,get ciencia(){return ciencia},get abierta(){return abierta}}
})()
