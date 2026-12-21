'use strict'
// Reproduce el historial sin importar código del archivo recibido.
const fs=require('node:fs')
const assert=require('node:assert/strict')
const {nueva,avanzar}=require('./campana')
function verificar(datos){
  assert(Array.isArray(datos)&&datos.length>0,'Archivo vacío')
  for(const c of datos){
    const ref=nueva()
    assert.equal(c.motor,ref.motor)
    assert.equal(c.hipotesis,ref.hipotesis)
    assert.equal(c.criterio,ref.criterio)
    assert(c.ensayos.length<=ref.limite)
    for(const r of c.ensayos){
      avanzar(ref)
      const limpiar=({fecha,ms,...resto})=>resto
      assert.deepEqual(limpiar(r),limpiar(ref.ensayos.at(-1)),'Discrepancia en ensayo '+r.n)
    }
    assert.equal(c.informe,ref.informe)
    assert.equal(c.estado==='completa',ref.estado==='completa')
  }
}
if(require.main===module){
  verificar(JSON.parse(fs.readFileSync(process.argv[2],'utf8')))
  console.log('Series y conclusiones reproducidas. No certifica autoría ni validez experimental.')
}
module.exports=verificar
