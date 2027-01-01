'use strict'
// Gestor de conjuntos de datos grandes. Descarga reanudable, huellas, proceso por flujo y manifiesto pequeño en Git.
// Los originales viven en una caché fuera del repositorio; aquí solo quedan manifiesto y resúmenes.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{createHash}=require('node:crypto'),{spawn}=require('node:child_process')
const CONJUNTOS={'zenodo-12091223':{proceso:path.join(__dirname,'../baterias/leer.js'),resumen:path.join(__dirname,'../baterias/resumen')}}
const dormir=ms=>new Promise(r=>setTimeout(r,ms)),ahora=()=>new Date().toISOString()
function huella(ruta,...tipos){return new Promise((ok,mal)=>{const h=tipos.map(t=>createHash(t));fs.createReadStream(ruta,{highWaterMark:1<<20}).on('data',b=>h.forEach(x=>x.update(b))).on('error',mal).on('end',()=>ok(h.map(x=>x.digest('hex'))))})}
const tam=r=>{try{return fs.statSync(r).size}catch{return 0}}
class Gestor{
  constructor(nombre,{cache,manifiesto,conjunto=CONJUNTOS[nombre],bajar=descargar,espera_s=60,pausa_s=15,avisar=console.log}={}){
    if(!conjunto)throw Error('Conjunto desconocido: '+nombre);this.nombre=nombre;this.c=conjunto;this.cache=path.resolve(cache||process.env.GENESIS_DATOS||path.join(os.homedir(),'.cache/genesis-datos'),nombre)
    const raiz=path.resolve(__dirname,'../..');if(this.cache===raiz||this.cache.startsWith(raiz+path.sep))throw Error('La caché no puede estar dentro del repositorio')
    this.ruta=manifiesto||path.join(__dirname,'manifiestos',nombre+'.json');this.m=JSON.parse(fs.readFileSync(this.ruta));Object.assign(this,{bajar,espera_s,pausa_s,avisar,parado:false});fs.mkdirSync(this.cache,{recursive:true});fs.mkdirSync(this.c.resumen,{recursive:true})
  }
  zip(a){return path.join(this.cache,a.nombre)}
  // Se escribe entero en otro archivo y se cambia de nombre: un corte nunca deja un manifiesto a medias.
  guardar(){const t=this.ruta+'.tmp';fs.writeFileSync(t,JSON.stringify(this.m,null,1)+'\n');fs.renameSync(t,this.ruta)}
  error(a,e){a.errores.push({en:ahora(),texto:String(e.message||e).slice(0,200)});if(a.errores.length>20)a.errores.splice(0,a.errores.length-20);this.guardar();this.avisar(a.nombre+': '+(e.message||e))}
  bloquear(){const r=path.join(this.cache,'en-uso.json');try{const p=JSON.parse(fs.readFileSync(r)).pid;process.kill(p,0);if(p!==process.pid)throw Object.assign(Error('Ya hay un gestor activo con el proceso '+p),{ocupado:true})}catch(e){if(e.ocupado||e.code==='EPERM')throw e}fs.writeFileSync(r,JSON.stringify({pid:process.pid,desde:ahora()}));return ()=>fs.rmSync(r,{force:true})}
  // Comprueba tamaño y huella de la fuente. Lo que no coincide no se procesa nunca.
  async verificar(a){
    const r=this.zip(a);if(tam(r)!==a.bytes)return false;const [md5,sha]=await huella(r,'md5','sha256');if(md5!==a.md5)return false
    if(a.sha256&&a.sha256!==sha)throw Error('SHA-256 distinto del registrado');if(!a.verificado_en||a.sha256!==sha){a.sha256=sha;a.verificado_en=ahora();if(!a.procesado_en)a.estado='verificado';this.guardar()}return true
  }
  async traer(a){
    const r=this.zip(a),p=r+'.parte';if(await this.verificar(a))return true
    if(tam(r))fs.renameSync(r,r+'.malo-'+Date.now())
    for(let n=1;n<=12&&!this.parado;n++){
      try{if(tam(p)<a.bytes)await this.bajar(a.url,p,tam(p),()=>this.parado)}catch(e){if(this.parado)return false;const s=Math.max(this.espera_s,Math.min(900,e.esperar_s||0));if(e.codigo!==429)this.error(a,e);this.avisar(a.nombre+': espero '+s+' s'+(e.codigo===429?', el servidor limita el ritmo':''));await this.pausa(s);continue}
      if(tam(p)<a.bytes)continue
      const [md5]=await huella(p,'md5');if(tam(p)===a.bytes&&md5===a.md5){fs.renameSync(p,r);await this.verificar(a);this.avisar(a.nombre+': '+(a.bytes/1e6).toFixed(0)+' MB verificados');return true}
      fs.renameSync(p,p+'.malo-'+Date.now());this.error(a,Error('La huella no coincide; se aparta y se vuelve a bajar'))
    }
    return false
  }
  async pausa(s){for(let i=0;i<s*4&&!this.parado;i++)await dormir(250)}
  // El proceso va en otro programa: si falla o agota la memoria, el gestor sigue y lo anota.
  procesar(a){
    const salida=path.join(this.c.resumen,String(a.id).padStart(2,'0')+'.json'),t=path.join(this.cache,a.nombre+'.resumen');const {VERSION}=require(this.c.proceso)
    return new Promise((ok,mal)=>{const h=spawn(process.execPath,[this.c.proceso,String(a.id),this.zip(a),t],{stdio:['ignore','pipe','pipe']});this.hijo=h;let e='';h.stderr.on('data',x=>e=(e+x).slice(-400));h.stdout.resume();h.on('error',mal);h.on('close',c=>{this.hijo=null;c?mal(Error('El lector acabó con código '+c+'. '+e)):ok()})}).then(async()=>{
      const r=JSON.parse(fs.readFileSync(t));if(r.id!==a.id||r.lector!==VERSION)throw Error('El resumen no corresponde a este archivo');fs.copyFileSync(t,salida);fs.rmSync(t);const [sha]=await huella(salida,'sha256')
      Object.assign(a,{estado:'procesado',procesado_en:ahora(),lector:VERSION,resumen:{archivo:path.basename(salida),sha256:sha,bytes:tam(salida)},calidad:r.calidad});this.guardar();this.avisar(a.nombre+': procesado, resumen de '+Math.round(tam(salida)/1024)+' KB')})
  }
  // Un resumen vale si coincide con su huella y lo hizo el lector actual. Así, reanudar no repite cálculos.
  async alDia(a){if(!a.resumen||a.lector!==require(this.c.proceso).VERSION)return false;const r=path.join(this.c.resumen,a.resumen.archivo);return tam(r)>0&&(await huella(r,'sha256'))[0]===a.resumen.sha256}
  async seguir(ids){
    const soltar=this.bloquear(),l=this.m.archivos.filter(a=>!ids||ids.includes(a.id)),cola=[];let fin=false
    const procesa=(async()=>{while(!this.parado&&(!fin||cola.length)){const a=cola.shift();if(!a){await dormir(250);continue}try{await this.procesar(a)}catch(e){this.error(a,e)}}})()
    try{for(const a of l){if(this.parado)break;if(await this.alDia(a))continue;const nuevo=!tam(this.zip(a));try{if(await this.traer(a))cola.push(a);else if(!this.parado)this.error(a,Error('No se pudo descargar; se intentará la próxima vez'))}catch(e){this.error(a,e)}if(nuevo&&a!==l.at(-1))await this.pausa(this.pausa_s)}fin=true;await procesa}finally{soltar()}
    return this.estado()
  }
  parar(){this.parado=true;this.hijo?.kill()}
  estado(){
    const l=this.m.archivos,s=(f,k=a=>a.bytes)=>l.filter(f).reduce((n,a)=>n+k(a),0),enDisco=a=>tam(this.zip(a))===a.bytes;let activo=null;try{const p=JSON.parse(fs.readFileSync(path.join(this.cache,'en-uso.json')));process.kill(p.pid,0);activo=p}catch{}
    let libre=null;try{const f=fs.statfsSync(this.cache);libre=f.bavail*f.bsize}catch{}
    return {conjunto:this.nombre,archivos:l.length,total_GB:s(()=>true)/1e9,verificado_GB:s(a=>a.verificado_en)/1e9,verificados:l.filter(a=>a.verificado_en).length,enCache_GB:s(enDisco)/1e9,parcial_GB:s(()=>true,a=>tam(this.zip(a)+'.parte'))/1e9,procesados:l.filter(a=>a.estado==='procesado').length,conErrores:l.filter(a=>a.errores.length).map(a=>a.id),faltan:l.filter(a=>a.estado!=='procesado').map(a=>a.id),activo,libre_GB:libre&&libre/1e9}
  }
  async comprobar(){const mal=[];for(const a of this.m.archivos)if(a.resumen&&!await this.alDia(a))mal.push(a.id);return mal}
  // Solo borra un original descargado por el gestor si su resumen y sus huellas están registrados y comprobados.
  async liberar(){const r=[];for(const a of this.m.archivos)if(a.sha256&&tam(this.zip(a))&&await this.alDia(a)){fs.rmSync(this.zip(a));a.liberado_en=ahora();r.push(a.id)}this.guardar();return r}
}
// Una sola conexión. Continúa desde el último byte guardado si el servidor lo admite.
async function descargar(url,destino,desde,parado){
  const {execFile}=require('node:child_process'),cab=destino+'.cabeceras';await new Promise((ok,mal)=>{
    const h=execFile('curl',['-sS','-f','-L','-C','-','--connect-timeout','30','--speed-limit','1000','--speed-time','60','-D',cab,'-o',destino,url],{maxBuffer:1e6},(e,_,err)=>{clearInterval(v);if(!e)return ok();const c=fs.existsSync(cab)?fs.readFileSync(cab,'utf8'):'',n=[...c.matchAll(/^HTTP\/\S+ (\d+)/gm)].map(x=>+x[1]).at(-1);mal(Object.assign(Error(err.trim().slice(0,160)||'curl terminó con error'),{codigo:n,esperar_s:+(c.match(/^retry-after: *(\d+)/im)||[])[1]||0}))}),v=setInterval(()=>parado()&&h.kill(),500)})
}
async function principal(){
  const [orden='estado',nombre='zenodo-12091223',...r]=process.argv.slice(2),g=new Gestor(nombre,{avisar:t=>console.log(new Date().toISOString().slice(11,19)+' '+t)}),ids=r.length?r.map(Number):undefined
  if(orden==='seguir'){for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>g.parar());console.log(JSON.stringify(await g.seguir(ids)))}
  else if(orden==='estado')console.log(JSON.stringify({...g.estado(),cache:g.cache},null,1))
  else if(orden==='comprobar'){const m=await g.comprobar();console.log(m.length?'Resúmenes que no cuadran: '+m.join(', '):'Resúmenes correctos');process.exitCode=m.length?1:0}
  else if(orden==='liberar')console.log('Originales liberados: '+((await g.liberar()).join(', ')||'ninguno'))
  else throw Error('Órdenes: estado, seguir, comprobar, liberar')
}
if(require.main===module)principal().catch(e=>{console.error(e.message);process.exit(1)})
module.exports={Gestor,huella,CONJUNTOS}
