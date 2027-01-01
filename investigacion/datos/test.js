'use strict'
// El gestor contra un servidor local que limita, corta y corrompe. Sin red externa.
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{createServer}=require('node:http'),{createHash,randomBytes}=require('node:crypto'),{Gestor}=require('./gestor')
process.env.NO_PROXY=process.env.no_proxy='127.0.0.1'
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'genesis-datos-')),h=(t,x)=>createHash(t).update(x).digest('hex'),D={1:randomBytes(300000),2:randomBytes(200000),3:randomBytes(100000)},pedidos=[];let plan={}
const srv=createServer((q,r)=>{
  const id=+q.url.slice(1),d=D[id],n=pedidos.filter(x=>x.id===id).length,desde=+(/bytes=(\d+)-/.exec(q.headers.range||'')||[,0])[1];pedidos.push({id,desde});const modo=plan[id]?.[n]
  if(modo==='429'){r.writeHead(429,{'Retry-After':'0'});return r.end()}
  const cuerpo=(modo==='corrupto'?Buffer.alloc(d.length,7):d).subarray(desde);r.writeHead(desde?206:200,{'Content-Length':cuerpo.length,...(desde?{'Content-Range':'bytes '+desde+'-'+(d.length-1)+'/'+d.length}:{})})
  if(modo==='corte'){r.write(cuerpo.subarray(0,120000),()=>setTimeout(()=>r.destroy(),60))}else r.end(cuerpo)
})
;(async()=>{
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/',man=path.join(dir,'m.json'),resumen=path.join(dir,'resumen'),proceso=path.join(dir,'proceso.js'),cache=path.join(dir,'cache'),dentro=path.join(cache,'prueba'),veces=path.join(dir,'veces')
  fs.writeFileSync(proceso,"const fs=require('fs');const VERSION='p1';if(require.main===module){const [id,zip,s]=process.argv.slice(2);fs.appendFileSync("+JSON.stringify(veces)+",id);if(id==='3'&&!fs.existsSync("+JSON.stringify(dir+'/arreglado')+"))throw Error('formato raro');fs.writeFileSync(s,JSON.stringify({id:+id,lector:VERSION,calidad:{bytes:fs.statSync(zip).size}}))}module.exports={VERSION}")
  fs.writeFileSync(man,JSON.stringify({archivos:[1,2,3].map(id=>({id,nombre:id+'.zip',url:url+id,bytes:D[id].length,md5:h('md5',D[id]),sha256:null,estado:'pendiente',verificado_en:null,errores:[]}))}))
  const nuevo=(o={})=>new Gestor('prueba',{cache,manifiesto:man,conjunto:{proceso,resumen},espera_s:0,pausa_s:0,avisar(){},...o})
  assert.throws(()=>nuevo({cache:path.join(__dirname,'x')}),/dentro del repositorio/);assert.throws(()=>new Gestor('inventado'),/desconocido/)
  // Límite de ritmo, corte a la mitad y archivo corrupto.
  plan={1:['429','corte'],2:['corrupto']};let e=await nuevo().seguir();assert.deepEqual([e.verificados,e.procesados,e.faltan],[3,2,[3]]);assert.equal(e.activo,null)
  const uno=pedidos.filter(x=>x.id===1);assert.equal(uno.length,3);assert.ok(uno[2].desde>0,'continúa donde se cortó');let m=JSON.parse(fs.readFileSync(man));assert.equal(m.archivos[0].sha256,h('sha256',D[1]));assert.ok(m.archivos[0].errores.length===1&&/huella/.test(m.archivos[1].errores[0].texto));assert.ok(/formato raro|código/.test(m.archivos[2].errores[0].texto))
  assert.ok(fs.readdirSync(dentro).some(x=>x.startsWith('2.zip.parte.malo')),'lo corrupto se aparta, no se borra')
  // Al volver solo se hace lo que falta, y sin descargar de nuevo.
  const p=pedidos.length;fs.writeFileSync(dir+'/arreglado','');e=await nuevo().seguir();assert.equal(e.procesados,3);assert.equal(pedidos.length,p);assert.equal(fs.readFileSync(veces,'utf8'),'1233');await nuevo().seguir();assert.equal(fs.readFileSync(veces,'utf8'),'1233','nada se repite')
  // Un resumen alterado se detecta, no permite borrar su original y se rehace.
  fs.appendFileSync(path.join(resumen,'01.json'),' ');assert.deepEqual(await nuevo().comprobar(),[1]);assert.deepEqual(await nuevo().liberar(),[2,3]);assert.ok(fs.existsSync(path.join(dentro,'1.zip'))&&!fs.existsSync(path.join(dentro,'2.zip')));await nuevo().seguir();assert.deepEqual(await nuevo().comprobar(),[])
  assert.equal(pedidos.length,p,'con el original liberado y el resumen bueno no se vuelve a bajar')
  // Dos gestores a la vez no; un bloqueo de un proceso muerto no estorba. Parar a mitad conserva lo bajado.
  const g=nuevo(),soltar=g.bloquear();fs.writeFileSync(path.join(dentro,'en-uso.json'),JSON.stringify({pid:process.ppid}));await assert.rejects(nuevo().seguir(),/Ya hay un gestor activo/);fs.writeFileSync(path.join(dentro,'en-uso.json'),JSON.stringify({pid:2**22-3}));await nuevo().seguir();soltar()
  const q=JSON.parse(fs.readFileSync(man));q.archivos.push({id:4,nombre:'4.zip',url:url+4,bytes:400000,md5:'x',sha256:null,estado:'pendiente',errores:[]});D[4]=randomBytes(400000);q.archivos[3].md5=h('md5',D[4]);fs.writeFileSync(man,JSON.stringify(q));plan={4:['corte']};const z=nuevo({espera_s:5});setTimeout(()=>z.parar(),900);e=await z.seguir();assert.deepEqual(e.faltan,[4]);assert.ok(e.parcial_GB>0);e=await nuevo().seguir();assert.equal(e.procesados,4);assert.ok(pedidos.at(-1).desde>0)
  // El manifiesto real es coherente.
  const r=JSON.parse(fs.readFileSync(path.join(__dirname,'manifiestos/zenodo-12091223.json')));assert.equal(r.archivos.length,21);assert.equal(new Set(r.archivos.map(a=>a.id)).size,21);assert.ok(r.archivos.every(a=>/^[0-9a-f]{32}$/.test(a.md5)&&a.bytes>1e8&&a.url.startsWith('https://zenodo.org/')));assert.ok(!/\/(home|tmp|root)\//.test(JSON.stringify(r)),'sin rutas privadas')
  srv.close();fs.rmSync(dir,{recursive:true});console.log('OK · gestor de datos: límite de ritmo, cortes, corrupción, reanudación, alteraciones, bloqueo, liberación y manifiesto')
})().catch(e=>{console.error(e);process.exit(1)})
