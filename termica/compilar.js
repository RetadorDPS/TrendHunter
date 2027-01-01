'use strict'
// Un solo HTML sin conexión para publicar o abrir como archivo.
const fs=require('node:fs'),path=require('node:path'),leer=x=>fs.readFileSync(path.join(__dirname,x),'utf8')
const html=leer('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,x)=>'<script>\n'+leer(x)+'</script>')
if(process.argv[2]!=='--comprobar')fs.writeFileSync(path.join(__dirname,'Genesis-termica-01.html'),html)
module.exports=html
