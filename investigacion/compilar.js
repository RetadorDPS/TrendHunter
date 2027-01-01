'use strict'
const fs=require('node:fs'),path=require('node:path'),leer=x=>fs.readFileSync(path.join(__dirname,x),'utf8')
const html=leer('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,x)=>'<script>\n'+leer(x)+'</script>')
// Las versiones 01 y 02 están congeladas. La interfaz vigente se monta dentro del mundo: investigacion/mundo/.
if(require.main===module){if(!process.argv[2])throw Error('Indica un archivo de destino');fs.writeFileSync(path.resolve(process.argv[2]),html)}
module.exports=html
