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
// Adaptador que pidió A en A-G08-01: montar(contenedor, sala, opciones) -> {desmontar, leer}.
function montar(contenedor,sala,{servicio,alCambiar,alAbrir=()=>{}}){
  const t=sala==='termica',leer=()=>t?servicio.cuaderno():servicio.campus();if(!t&&sala!=='investigacion')throw Error('Sala desconocida')
  const p=t?PanelesCiencia.montarTermico(contenedor,{servicio,alAbrirInvestigacion:()=>alAbrir('investigacion')}):PanelesCiencia.montarInvestigacion(contenedor,{servicio,alAbrirEnsayo:()=>alAbrir('termica')})
  p.elemento.shadowRoot?.querySelector('h2')?.remove() // La sala ya pone el título.
  const fin=alCambiar?servicio.suscribir(a=>a.tipo==='memoria'&&alCambiar(leer())):()=>{};return {desmontar(){fin();p.desmontar()},leer}
}
return Object.freeze({version:'1.1',montar,contrato:ServicioCiencia.FORMATO+'/'+ServicioCiencia.CONTRATO,lugares:LugaresCiencia,almacenes:AlmacenCiencia,crear:(op={})=>ServicioCiencia.crear({hilo:hilo(),...op}),
  validarCampus:Contrato.validarCampus,validarTelemetria:Contrato.validarTelemetria,...PanelesCiencia})
})()
`
// Lo mismo con Kepler y Faraday trabajando. Aparte hasta que A lo adopte: sustituye a ciencia.js, no se carga a la vez.
const cambiar=(t,a,b)=>{if(t.split(a).length!==2)throw Error('ciencia.js ha cambiado: '+a.slice(0,60));return t.replace(a,()=>b)}
const siguienteCon=propone=>{let x=cambiar(js,'return {'+nombres+'}}',['../solar/modelo.js','../orbita/modelo.js','../central/modelo.js','../recursos/modelo.js','../espacio/equipo.js'].map(leer).join('\n')+'\nEquipoEspacio.instalar('+propone+')\nreturn {'+nombres+',EquipoEspacio}}')
x=cambiar(x,'const {'+nombres+'}=','const {'+nombres+',EquipoEspacio}=')
return cambiar(x,leer('lugares.js'),cambiar(leer('lugares.js'),'const LugaresCiencia=','const LugaresBase=').replace(/\nif\(typeof module[^\n]*/,'')+`
const LugaresCiencia={...LugaresBase,lugares:{...LugaresBase.lugares,...EquipoEspacio.LUGARES.lugares},agentes:{...LugaresBase.agentes,...EquipoEspacio.LUGARES.agentes},laboratorios:{...LugaresBase.laboratorios,espacio:{lugar:'lugar.observatorio',equipo:null}}}`)}
// Marcha atrás: node compilar.js sin-encargos. Lee lo guardado por Kepler y Faraday y no abre nada nuevo.
const cienciaSiguiente=siguienteCon(true),cienciaLectura=siguienteCon(false)
// Electricidad y calor va aparte: cambiarlo no obliga a recompilar el mundo que ya usa ciencia.js.
const acople=`'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano. Motores de termica/ y energia/ sin modificar.
const AcopleGenesis=(()=>{const module=undefined
${leer('../../termica/modelo.js')}
const EnergiaBalance=(()=>{
${leer('../../energia/modelo.js')}
return {simularBalance}})()
${leer('../acople.js')}
return Acople})()
`
// Apagón con reserva: motor, tres casos de sol y la comparación con el equipo sin cambios. También aparte.
const soles=require('./casos'),horas=Object.fromEntries(['enero','febrero','julio'].map(id=>[id,soles.horas(id)])),apagon=`'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano. Motor de energia/ sin modificar.
const ApagonGenesis=(()=>{const module=undefined
const EnergiaBalance=(()=>{
${leer('../../energia/modelo.js')}
return {simularBalance}})()
${leer('../reserva.js')}
const HORAS=${JSON.stringify(horas,(k,v)=>typeof v==='number'?+v.toFixed(6):v)},CASOS=${JSON.stringify(soles.CASOS.filter(c=>horas[c.id]).map(({id,nombre})=>({id,nombre})))}
function correr(caso,cambios={}){if(!Object.hasOwn(HORAS,caso))throw Error('Caso desconocido: '+caso);const c=ReservaGenesis.validar(cambios);return {procedencia:'simulación con supuestos, sin validar',caso,parametros:c,...ReservaGenesis.corte(c,HORAS[caso],true)}}
return Object.freeze({VERSION:ReservaGenesis.VERSION,BASE:ReservaGenesis.BASE,CAMPOS:ReservaGenesis.CAMPOS,CASOS,correr})})()
`
// Medir la fuga real con un termómetro. También aparte, con el mismo estilo que los demás paneles.
const estilo=leer('paneles.js').match(/const CSS=(`[^`]*`)/)[1]
const fuga=`'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano.
const FugaGenesis=(()=>{const module=undefined
${['../../termica/modelo.js','../../termica/capas.js','../../termica/fuga.js'].map(leer).join('\n')}
const CSS_PANEL=${estilo}
${leer('fuga-panel.js')}
return {estimar:FugaTermica.estimar,montar:PanelFuga.montar}})()
`
// Termo real de 150 L: serie horaria medida y el modelo prediciendo encima.
const medido=require('../termo-150/resumen.json'),termo=`'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano. Medidas: Mendeley Data ddmv4w434g, CC BY 4.0.
const TermoGenesis=(()=>{
const DATOS_TERMO=${JSON.stringify({doi:medido.doi,C_J_K:medido.C_J_K,W3:medido.W3,horaria:medido.horaria})}
const CSS_PANEL=${estilo}
${leer('termo-panel.js')}
return TermoMedido})()
`
// Hábitat virtual aislado: motor, seis meses de clima y contrato genesis.habitat/v1. Aparte: nadie más lo necesita.
const mHab=require('../habitat/muestra.json'),habitat=`'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano. Motores de energia/ y termica/ sin modificar. Clima: NASA POWER v10, CC BY 4.0.
const HabitatGenesis=(()=>{const module=undefined
const EnergiaBalance=(()=>{
${leer('../../energia/modelo.js')}
return {simularBalance}})()
${leer('../../termica/modelo.js')}
${leer('../habitat/modelo.js')}
const MUESTRA_HABITAT=${JSON.stringify(mHab)},ELEGIDO_HABITAT=${JSON.stringify(require('../habitat/resumen.json').elegido)}
${leer('../habitat/contrato.js')}
return ContratoHabitat})()
`
// Colector solar y registro de conocimiento. Dos archivos pequeños e independientes.
const CAB="'use strict'\n// Generado por investigacion/mundo/compilar.js. No editar a mano.\n",solar=CAB+leer('../solar/modelo.js')+'\n',orbita=CAB+leer('../orbita/modelo.js')+'\n',central=CAB+leer('../central/modelo.js')+'\n',construccion=CAB+leer('../construccion/modelo.js')+'\n',recursos=CAB+leer('../recursos/modelo.js')+'\n',viaje=CAB+leer('../viaje/modelo.js')+'\n',enjambre=CAB+leer('../enjambre/modelo.js')+'\n',conocimiento=CAB+leer('../conocimiento/indice.js')+'\nconst CONOCIMIENTO_GENESIS='+JSON.stringify(require('../conocimiento/generar'))+'\n'
const ciu=require('../habitat/ciudades.json')
// Experimentos para cualquier persona. Lleva solo los números medidos que usan las fichas.
const gd=require('../celda-guardada/resumen.json').condiciones,gl=require('../celda-guardada-lfp/control.json').perdida,guardada=Object.fromEntries([['nmc25',gd['25/95'],gd['25/50'],95,50],['nmc45',gd['45/95'],gd['45/50'],95,50]].map(([k,a,b,x,y])=>[k,{dias:b.dias,llena:{nivel:x,pierde:a.celdas.map(c=>c.pierde)},media:{nivel:y,pierde:b.celdas.map(c=>c.pierde)}}]).concat([35,50].map(t=>['lfp'+t,{dias:850,llena:{nivel:100,pierde:gl[t+'/100']},media:{nivel:75,pierde:gl[t+'/75']}}]))),despacio=require('../celda-despacio/resumen.json').perdidas,frio=require('../celda-cero/resumen-b.json'),jb=require('../baterias/evidencia.json'),viejas=jb.sistemas.filter(s=>s.medido.capacidad.length>1).map(s=>{const a=s.medido.capacidad[0],b=s.medido.capacidad.at(-1);return {id:s.id,anios:+(b.anios-a.anios).toFixed(2),cambio:+(b.kWh/a.kWh-1).toFixed(4)}}).filter(x=>x.anios>=2)
const preguntas=`'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano. Fuentes de datos en cada ficha.
const PreguntasGenesis=(()=>{
${fs.readFileSync(path.join(__dirname,'../aire/modelo.js'),'utf8').replace("'use strict'\n",'').replace(/if\(typeof module.*\n?$/,'')}const DATOS_PREGUNTAS=${JSON.stringify({ciudades:Object.fromEntries(Object.entries(ciu.tabla).filter(([k])=>k!=='italia').map(([k,t])=>[k,{nombre:ciu.sitios[k].nombre,t:Object.fromEntries(Object.entries(t).filter(([c])=>!c.endsWith('/0')).map(([c,x])=>[c,[+x.llegan.toFixed(3),+x.peor.toFixed(3),x.cual]]))}])),cortes:{muestra:require('../cortes-reales/muestra.json'),sitios:Object.fromEntries(Object.entries(require('../cortes-reales/resumen.json').sitios).map(([k,x])=>[k,{cortes:x.cortes,error:x.medidas.R1,diez:x.medidas.R2}]))},inversor:(x=>({tipico:x.pso_W.mediana,bueno:x.pso_W.p10,con:x.medidas.N3,conBueno:x.medidas.N4}))(require('../inversores/resumen.json')),frio:{despacio:{LFP_0:despacio.LFP_0.lento,LFP_10bajo:despacio.LFP_10bajo.lento,NMC_0:despacio.NMC_0.lento,NMC_10bajo:despacio.NMC_10bajo.lento},rapido:frio.pierdeEnergia},guardada,casas:{tabla:require('../cien-casas/ayuda.json').tabla,imprescindible:(x=>[Math.min(...x),Math.max(...x)])(require('../aparatos/resumen.json').detalle.map(x=>x.imprescindible)),kWh_dia:require('../cien-casas/semanas.json').imprescindible_kWh_dia,nublado:(t=>({kWp:3,sin:t.find(x=>x.kWp===3&&!x.inversor_W).llegan,con:t.find(x=>x.kWp===3&&x.inversor_W).llegan}))(require('../cien-casas/nublado.json').tabla)},viejas,medianaViejas:jb.predicciones[1].mediana})}
${leer('preguntas-nucleo.js')}
return Preguntas})()
`
// Baterías reales. Sin evidencia.json el panel dice que no hay resultado. El validador es el mismo que usa Node.
const evidencia=require('../baterias/evidencia.js'),hay=path.join(__dirname,'../baterias/evidencia.json'),panelBaterias=datos=>`'use strict'
// Generado por investigacion/mundo/compilar.js. No editar a mano.
const BateriasGenesis=(()=>{
const EvidenciaBaterias=(()=>{const CONTRATO=${JSON.stringify(evidencia.CONTRATO)},PROCEDENCIAS=${JSON.stringify(evidencia.PROCEDENCIAS)}
${evidencia.validar}
return {validar,PREGUNTAS:${JSON.stringify(evidencia.PREDICCIONES.map(([id,texto,criterio])=>({id,texto,criterio})))}}})()
const DATOS_BATERIAS=${JSON.stringify(datos)}
const CSS_PANEL=${estilo}
${leer('baterias-panel.js')}
return {contrato:${JSON.stringify(evidencia.CONTRATO)},montar:PanelBaterias.montar}})()
`,baterias=panelBaterias(fs.existsSync(hay)?JSON.parse(fs.readFileSync(hay)):null)
if(require.main===module){/* preguntas.js es la versión que A tiene integrada: no se regenera aquí. */fs.writeFileSync(path.join(__dirname,'preguntas-siguiente.js'),preguntas);fs.writeFileSync(path.join(__dirname,'habitat.js'),habitat);fs.writeFileSync(path.join(__dirname,'solar.js'),solar);fs.writeFileSync(path.join(__dirname,'orbita.js'),orbita);fs.writeFileSync(path.join(__dirname,'central.js'),central);fs.writeFileSync(path.join(__dirname,'construccion.js'),construccion);fs.writeFileSync(path.join(__dirname,'recursos.js'),recursos);fs.writeFileSync(path.join(__dirname,'viaje.js'),viaje);fs.writeFileSync(path.join(__dirname,'enjambre.js'),enjambre);fs.writeFileSync(path.join(__dirname,'ciencia-siguiente.js'),process.argv[2]==='sin-encargos'?cienciaLectura:cienciaSiguiente);fs.writeFileSync(path.join(__dirname,'conocimiento-siguiente.js'),conocimiento);fs.writeFileSync(path.join(__dirname,'termo-medido.js'),termo);fs.writeFileSync(path.join(__dirname,'baterias.js'),baterias);fs.writeFileSync(path.join(__dirname,'apagon.js'),apagon);fs.writeFileSync(path.join(__dirname,'medir-fuga.js'),fuga);fs.writeFileSync(path.join(__dirname,'ciencia.js'),js);fs.writeFileSync(path.join(__dirname,'electricidad-calor.js'),acople);console.log('ciencia.js · '+Math.round(js.length/1024)+' KB')}
module.exports={ciencia:js,cienciaSiguiente,cienciaLectura,acople,fuga,apagon,termo,preguntas,habitat,solar,orbita,central,construccion,recursos,viaje,enjambre,conocimiento,baterias,panelBaterias}
