'use strict'
// Un solo archivo para A. Los motores van dentro de una función: la misma se ejecuta en la página y en el hilo de cálculo.
const fs=require('node:fs'),path=require('node:path'),leer=x=>fs.readFileSync(path.join(__dirname,x),'utf8').replace(/^'use strict'\n/,'').trimEnd()
const motores=['../../termica/modelo.js','../../termica/huella.js','../../termica/campana.js','../../termica/evidencia.js','../incertidumbre.js','../laboratorios.js','../memoria.js','../investigadores.js','../coordinador.js','../contrato.js','hilo.js']
const nombres='Termica,Huella,CampanaTermica,EvidenciaTermica,Incertidumbre,Laboratorios,Memoria,Investigadores,Coordinador,Contrato,HiloCiencia'
const js=`'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano.
const CienciaGenesis=(()=>{
const MOTORES=function(){'use strict'
${motores.map(leer).join('\n')}
return {${nombres}}}
const {${nombres}}=MOTORES()
${['lugares.js','almacen.js','servicio.js','paneles.js'].map(leer).join('\n')}
// Si el navegador no permite un hilo aparte, calcula en el principal y lo dice en instantanea().ejecucion.hilo.
function hilo(){try{return HiloCiencia.aparte(MOTORES)}catch{return HiloCiencia.directo()}}
return Object.freeze({version:'1.0',contrato:ServicioCiencia.FORMATO+'/'+ServicioCiencia.CONTRATO,lugares:LugaresCiencia,almacenes:AlmacenCiencia,crear:(op={})=>ServicioCiencia.crear({hilo:hilo(),...op}),
  validarCampus:Contrato.validarCampus,validarTelemetria:Contrato.validarTelemetria,...PanelesCiencia})
})()
`
if(require.main===module){fs.writeFileSync(path.join(__dirname,'ciencia.js'),js);console.log('ciencia.js · '+Math.round(js.length/1024)+' KB')}
module.exports=js
