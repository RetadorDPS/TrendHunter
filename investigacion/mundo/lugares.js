'use strict'
// Identificadores estables de salas, equipos y científicos. A los usa en la escena; B, en los registros.
// Se pueden añadir, nunca renombrar: el nombre visible puede cambiar, el id no.
const LugaresCiencia=(()=>{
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
if(typeof module==='object')module.exports=LugaresCiencia
