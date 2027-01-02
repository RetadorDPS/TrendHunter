'use strict'
// Auditoría de todas las preguntas: fuente, protocolo, caso negativo, versión y repetición. Escribe ESTADO_CIENTIFICO.md.
// Uso: node investigacion/auditoria.js
const fs=require('node:fs'),path=require('node:path'),C=require('./mundo/compilar'),aqui=x=>path.join(__dirname,x),leer=f=>fs.readFileSync(aqui('mundo/'+f),'utf8')
const ARCHIVOS=['apagon.js','termo-medido.js','habitat.js','solar.js','orbita.js','central.js','construccion.js','recursos.js','viaje.js','enjambre.js'],DEUDA=[
  ['Baterías','No hay ensayos independientes del envejecimiento a 25 °C y a 5 °C con los que contrastar.'],['Casa y refugio','La energía de un equipo de aire se calcula; no se ha medido en un edificio con el mismo equipo.'],['Aire interior','Predecir el gas funciona en un conjunto de aulas; falta otro edificio.'],
  ['Órbita','Sin fricción con el aire ni otras fuerzas: sirve para la sombra, no para saber dónde está una nave.'],['Obra en órbita','Casi todo es supuesto. Falta masa de entrada y de salida de ensayos reales de fabricación en órbita.'],['Recursos','No tengo la frecuencia real de averías de un reciclador. El servidor de informes de NASA corta la conexión desde aquí.'],['Viaje y enjambre','Son límites y ejercicios. No existe nada con que contrastarlos.']],
COLA=['¿Con cuántos meses de espera compensa llevar repuestos desde el principio de una obra?','¿Con qué frecuencia se paran de verdad los equipos de agua de la Estación?','¿Predice el modelo de aire otro edificio, sin ajustarlo?','¿Cuánto ahorra una batería doméstica si parte del gasto se mueve a las horas de sol?','¿Cuántos sorteos hacen falta para que una comparación no cambie al repetirla?']
const archivo=f=>f.protocolo.split(/[#, ]/)[0]
function auditar(){const P=new Function(ARCHIVOS.map(leer).join('')+C.preguntas+';return PreguntasGenesis')(),filas=[]
  for(const f of P.lista()){const mal=[],m=x=>mal.push(x);if(!(f.fuente?.titulo&&(f.fuente.url||f.fuente.doi)))m('sin fuente');if(!f.protocolo||!fs.existsSync(aqui('../'+archivo(f))))m('sin protocolo');if(!f.limite||!f.incertidumbre)m('sin límites');if(!f.veredictos?.fallan?.length)m('sin caso negativo')
    let a=null;try{a=JSON.stringify(P.correr(f.id));if(a!==JSON.stringify(P.correr(f.id)))m('no se repite')}catch(e){m('no corre: '+e.message)}const r=a&&JSON.parse(a);if(r&&f.motores?.some(x=>/^(Solar|Orbita|Central|Construccion|Recursos|Viaje|Enjambre)Genesis$/.test(x))&&!r.resultado?.motor)m('resultado sin versión del motor');filas.push({id:f.id,pregunta:f.pregunta,evidencia:f.evidencia,protocolo:f.protocolo,cumple:f.veredictos?.seCumplen||[],falla:f.veredictos?.fallan||[],limite:f.limite,mal})}
  return filas}
function informe(filas){return `# Qué sabe hacer Génesis y qué no

Generado por \`node investigacion/auditoria.js\`. No editar a mano. ${filas.length} preguntas que cualquiera puede ejecutar; ${filas.filter(f=>!f.mal.length).length} pasan la auditoría: fuente, protocolo, límites, algo que falló y el mismo resultado al repetir.

La auditoría comprueba que todo eso está y se repite. **No comprueba que el modelo acierte:** eso lo dice la columna de evidencia. Las claves como «R2» son criterios del protocolo enlazado.

| Pregunta | Evidencia | Se sostiene | Falló o no se sabe |
|---|---|---|---|
${filas.map(f=>`| [${f.pregunta}](../${archivo(f)}) | ${f.evidencia} | ${f.cumple.join('. ')||'—'} | ${f.falla.join('. ')}${f.mal.length?' **'+f.mal.join(', ')+'**':''} |`).join('\n')}

## Deuda científica

${DEUDA.map(([a,b])=>`- **${a}.** ${b}`).join('\n')}

## Siguientes preguntas, por utilidad

${COLA.map((x,i)=>`${i+1}. ${x}`).join('\n')}
`}
module.exports={auditar,informe}
if(require.main===module){const f=auditar();fs.writeFileSync(aqui('ESTADO_CIENTIFICO.md'),informe(f));const m=f.filter(x=>x.mal.length);console.log(f.length+' preguntas, '+m.length+' con defectos');for(const x of m)console.log('  '+x.id+': '+x.mal.join(', '))}
