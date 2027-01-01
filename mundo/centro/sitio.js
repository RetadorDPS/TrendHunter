'use strict'
// Abre en Chromium las páginas que se publican, servidas por HTTP como en el sitio. Requiere Playwright.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const dir=path.join(__dirname,'../../publico'),salida=process.argv[2],paginas=fs.readdirSync(dir).filter(f=>f.endsWith('.html'))
const s=http.createServer((q,r)=>{const f=q.url.split('?')[0].slice(1)||'index.html';if(!paginas.includes(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(fs.readFileSync(path.join(dir,f)))})
s.listen(0,'127.0.0.1',async()=>{
  const base='http://127.0.0.1:'+s.address().port+'/',b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
  try{
    await Promise.all(paginas.map(async f=>{
      const p=await b.newPage({viewport:{width:390,height:780},isMobile:true,hasTouch:true}),e=[]
      p.on('pageerror',x=>e.push(x.message));p.on('console',m=>m.type()==='error'&&!/favicon|404/.test(m.text())&&e.push(m.text()));p.on('request',r=>!r.url().startsWith(base)&&/^https?:/.test(r.url())&&e.push('red externa '+r.url()))
      await p.goto(base+f);if(f==='index.html'){await p.waitForFunction(()=>window.GENESIS&&document.getElementById('espera').hidden,null,{timeout:60000})
        const h=await p.locator('a.ficha').evaluateAll(a=>a.map(x=>x.getAttribute('href')));assert.deepEqual(h.slice().sort(),paginas.filter(x=>x!==f).sort(),'El archivo no conserva todas las páginas');assert.equal(await p.locator('header a').count(),0,'La navegación principal no debe salir del mundo')}
      await p.waitForTimeout(500);assert(await p.evaluate(()=>document.documentElement.scrollWidth)<=390,f+' desborda');if(salida)await p.screenshot({path:path.join(salida,'sitio-'+f+'.png')})
      assert.deepEqual(e,[],f);await p.close()}))
    console.log('OK · sitio: '+paginas.join(', ')+' sin errores, sin red externa y sin desborde en móvil emulado')
  }catch(e){console.error(e);process.exitCode=1}
  await b.close();s.close()
})
