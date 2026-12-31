'use strict'
const fs = require('node:fs')
const O = require('./orbitas')
function verificar(informe) {
  return O.replicar(informe).pruebas.length
}
if (require.main===module) {
  const n=verificar(JSON.parse(fs.readFileSync(process.argv[2],'utf8')))
  console.log('Reproducción correcta · '+n+' ensayos. No certifica autoría ni validez física.')
}
module.exports=verificar
