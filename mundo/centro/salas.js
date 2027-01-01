'use strict'
// Panel común de las salas. Muestra un módulo dentro del mundo y lo conserva vivo al cerrarlo.
// PUENTE PROVISIONAL: el módulo de B va en un marco del mismo origen, sin red ni dirección propia.
// Cuando B entregue su adaptador montable, basta con dar a la sala una función «montar(contenedor)».
const Salas=(()=>{
  const $=id=>document.getElementById(id),hechas={},salas={
    termica:{titulo:'Laboratorio térmico',lugar:'Cuaderno de ensayos. La campaña sigue al volver al mundo y mueve los depósitos de la sala. Si cierras la página, queda en pausa.'},
    investigacion:{titulo:'Centro de investigación',lugar:'Centro de control. Memoria, agenda y revisión por reglas, sin IA conectada.'}}
  let abierta=null,foco=null,alCerrar=()=>{}
  function montar(k){
    if(hechas[k])return hechas[k];const caja=document.createElement('div');caja.style.height='100%';$('marcoPanel').append(caja)
    if(salas[k].montar)salas[k].montar(caja)
    else{const f=document.createElement('iframe');f.title=salas[k].titulo;f.srcdoc=MODULOS[k];f.onload=()=>f.contentWindow.addEventListener('keydown',e=>{if(e.key==='Escape')cerrar()});caja.append(f)}
    return hechas[k]=caja
  }
  function abrir(k){if(!salas[k])throw Error('Sala desconocida');foco=document.activeElement;abierta=k;montar(k);for(const q in hechas)hechas[q].hidden=q!==k;$('tituloPanel').textContent=salas[k].titulo;$('lugarPanel').textContent=salas[k].lugar;$('panel').hidden=false;$('cerrarPanel').focus()}
  function cerrar(){if(!abierta)return;abierta=null;$('panel').hidden=true;foco?.focus?.();alCerrar()}
  $('cerrarPanel').onclick=cerrar;addEventListener('keydown',e=>{if(e.key==='Escape'&&abierta)cerrar()})
  return {abrir,cerrar,salas,get abierta(){return abierta},set alCerrar(f){alCerrar=f}}
})()
