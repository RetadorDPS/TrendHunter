'use strict'
// Registro de motores aprobados. Nadie más calcula: ni las reglas de agenda ni una IA opcional.
const Laboratorios=(()=>{
  const nodo=typeof module==='object',C=nodo?require('../termica/campana'):CampanaTermica,M=nodo?require('../termica/modelo'):Termica,
    I=nodo?require('./incertidumbre'):Incertidumbre,H=nodo?require('../termica/huella'):Huella
  const sinTexto=({texto,...h})=>h
  const termico={nombre:'Térmico',sala:'Laboratorio térmico',version:M.VERSION+'/'+C.VERSION,
    normalizar(e){const c=C.nueva(e);return {pregunta:c.pregunta,base:c.base,hipotesis:c.hipotesis,origen:e.origen||null}},
    // Dos encargos con las mismas condiciones son el mismo, aunque cambie la redacción.
    identidad:e=>({base:e.base,hipotesis:e.hipotesis.map(sinTexto)}),
    crear:(e,id)=>C.nueva({...e,id}),avanzar:C.avanzar,verificar:C.verificar}
  const incertidumbre={nombre:'Incertidumbre',sala:'Sala de cálculo',version:M.VERSION+'/'+I.VERSION,normalizar:I.normalizar,
    identidad:e=>({base:e.base,hipotesis:sinTexto(e.hipotesis),semilla:e.semilla}),crear:(e,id)=>I.nueva(e,id),avanzar:I.avanzar,verificar:I.verificar}
  const todos={termico,incertidumbre}
  function pedir(lab){if(!Object.hasOwn(todos,lab))throw Error('Laboratorio no aprobado: '+lab);return todos[lab]}
  const clave=(lab,e)=>H.de({lab,version:pedir(lab).version,entrada:pedir(lab).identidad(e)})
  return {todos,pedir,clave}
})()
if(typeof module==='object')module.exports=Laboratorios
