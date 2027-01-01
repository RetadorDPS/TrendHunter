'use strict'
// node termica/ejemplo.js [informe.json]  — repite la campaña inicial o comprueba un informe exportado.
const C=require('./campana'),M=require('./modelo'),f=process.argv[2]
if(f){
  const x=JSON.parse(require('node:fs').readFileSync(f,'utf8')),v=C.verificar(x.campana||x)
  console.log(v.ok?'Reproducido: '+v.ensayos+' ensayos.':'No se reproduce. '+v.motivo);process.exitCode=v.ok?0:1
}else{
  const t=C.PLANTILLAS.aislamiento,b={...M.BASE,...t.base};let c=C.nueva({pregunta:t.pregunta,base:b,hipotesis:t.crear(b)})
  for(let n=1;;n++){
    while(c.estado==='activa')C.avanzar(c)
    console.log('\nCampaña '+n+' · '+c.pregunta);for(const d of c.decisiones)console.log('  '+d.rol+': '+d.texto)
    if(!c.propuesta.continuar||n>=6)break
    c=C.nueva(c.propuesta)
  }
}
