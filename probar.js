'use strict'
// Regresión completa sin dependencias. Los grupos son independientes y corren a la vez.
const {spawn}=require('node:child_process')
const grupos=['resiliencia/probar.js','fisica/test.js','fisica/geo.test.js','fisica/astros.test.js','fisica/traslado.test.js','fisica/noche.test.js','fisica/estante.test.js','mundo/centro/test.js',...['termica/test.js','investigacion/test.js','investigacion/servidor.test.js'].filter(f=>require('node:fs').existsSync(__dirname+'/'+f))]
Promise.all(grupos.map(g=>new Promise(r=>{let s='';const p=spawn(process.execPath,['--disable-warning=ExperimentalWarning',g],{cwd:__dirname});p.stdout.on('data',d=>s+=d);p.stderr.on('data',d=>s+=d);p.on('close',c=>{console.log('== '+g+(c?' · FALLO':'')+'\n'+s);r(c)})})))
  .then(c=>process.exit(c.some(Boolean)?1:0))
