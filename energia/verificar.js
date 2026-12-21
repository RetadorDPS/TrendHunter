'use strict'
const {investigar}=require('./modelo')
const assert=require('node:assert/strict')
const archivo=JSON.parse(require('node:fs').readFileSync(process.argv[2],'utf8'))
assert.deepEqual(archivo,investigar(archivo.parametros),'No se pudo reproducir el informe con estos parámetros y esta versión')
console.log('Informe reproducido. El origen de los datos requiere una comprobación separada.')
