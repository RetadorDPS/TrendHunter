'use strict'
// Regenera el perfil de referencia sin copiar bibliotecas de terceros.
const fs=require('node:fs'),path=require('node:path')
const {createHash}=require('node:crypto')
const {leerTMY,archivo}=require('./fuentes')
if(!process.argv[2])throw Error('Indica la ruta local del CSV original de '+archivo)
const bytes=fs.readFileSync(process.argv[2])
const huella=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')
if(huella!=='a227171c636ef90edf596ec5032434e1d8c6ad71')throw Error('El archivo no coincide con la versión de referencia de PVGIS')
fs.writeFileSync(path.join(__dirname,'tmy.json'),JSON.stringify(leerTMY(bytes.toString()))+'\n')
