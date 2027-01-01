'use strict'
const {execFileSync}=require('node:child_process')
const path=require('node:path')
const cwd=path.join(__dirname,'..')
for(const prueba of ['test.js','estacion/test.js','energia/test.js','energia/interfaz.test.js',
  'resiliencia/test.js','resiliencia/interfaz.test.js','resiliencia/recuperacion.test.js',
  'mundo/test.js','mundo/marcha.test.js','mundo/apagon.test.js','mundo/interfaz.test.js']){
  execFileSync(process.execPath,[prueba],{cwd,stdio:'inherit',timeout:60000})
}
