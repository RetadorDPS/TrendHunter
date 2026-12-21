'use strict'
const fs=require('node:fs')
const {join}=require('node:path')
const leer=nombre=>fs.readFileSync(join(__dirname,nombre),'utf8')
const pagina=leer('index.html').replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>\n'+leer(src)+'\n</script>')
fs.writeFileSync(join(__dirname,'Genesis-02.html'),pagina)
