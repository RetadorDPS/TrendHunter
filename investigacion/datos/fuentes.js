'use strict'
// Buscar, describir y traer datos científicos abiertos, archivo a archivo. Ficha primero, resultados después.
// Los originales van a la caché externa. No rodea accesos: 401, 403 y páginas de comprobación terminan en «sin acceso».
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),zlib=require('node:zlib'),https=require('node:https'),http=require('node:http'),{createHash}=require('node:crypto'),{pipeline}=require('node:stream/promises'),{Transform}=require('node:stream')
const ESTADOS=['buscando','localizada','descargando','sin acceso','verificado','procesado','evaluado','descartada'],LICENCIAS=/^(cc-by(-sa)?-\d|cc-zero|cc0|odc-by|odbl|pddl|mit|apache-2)/i
const dormir=s=>new Promise(r=>setTimeout(r,s*1000)),fallo=(codigo,texto,mas={})=>Object.assign(Error(texto),{codigo,...mas}),tam=r=>{try{return fs.statSync(r).size}catch{return 0}}
const nombreSeguro=n=>{if(typeof n!=='string'||!n||n.length>200||/[\\\0]/.test(n)||path.posix.isAbsolute(n)||/^[a-z]:/i.test(n)||n.split('/').some(x=>x==='..'||x==='.'||x===''))throw fallo('nombre','Nombre de archivo no admitido: '+String(n).slice(0,80));return n}
// Cada repositorio se entiende por su interfaz oficial. «descarga» dice si permite bajar los archivos sin una persona.
const REPOS={
  zenodo:{hosts:['zenodo.org'],descarga:true,
    buscar:(q,n=10)=>'https://zenodo.org/api/records?type=dataset&size='+n+'&q='+encodeURIComponent(q),registro:id=>'https://zenodo.org/api/records?size=1&q='+encodeURIComponent('doi:"10.5281/zenodo.'+id+'"'),
    leer(d,id){const h=(d.hits?.hits??[d]).find(x=>!id||String(x.id)===String(id));if(!h)throw fallo('no-existe','Zenodo no tiene el registro '+id);return this.uno(h)},
    uno(h){const m=h.metadata;return {repositorio:'zenodo',id:String(h.id),titulo:m.title,doi:h.doi??m.doi,version:m.version??null,publicado:m.publication_date,acceso:m.access_right,licencia:m.license?.id??null,autores:(m.creators||[]).map(x=>x.name),descripcion:(m.description||'').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/\s+/g,' ').trim(),archivos:(h.files||[]).map(f=>({nombre:f.key,bytes:f.size,md5:f.checksum?.replace(/^md5:/,''),url:'https://zenodo.org/api/records/'+h.id+'/files/'+encodeURIComponent(f.key)+'/content'}))}}},
  mendeley:{hosts:['data.mendeley.com'],descarga:false,motivo:'Mendeley pide una comprobación humana al bajar archivos. No se rodea.'}
}
class Red{
  // «inseguro» solo existe para las pruebas con un servidor local.
  constructor({hosts,inseguro=false,tiempo_ms=60000}={}){Object.assign(this,{hosts,inseguro,tiempo_ms});this.agente=new https.Agent({proxyEnv:process.env,keepAlive:false})}
  validar(u){const x=new URL(u);if(x.username||x.password)throw fallo('host','La dirección lleva credenciales');if(this.inseguro&&x.hostname==='127.0.0.1')return x;if(x.protocol!=='https:'||x.port||!this.hosts.includes(x.hostname))throw fallo('host','Dirección fuera de la lista permitida: '+x.hostname);return x}
  async pedir(url,cab={},saltos=0){
    const u=this.validar(url),s=await new Promise((ok,mal)=>{const r=(u.protocol==='http:'?http:https).get(u,{agent:u.protocol==='http:'?undefined:this.agente,headers:{'user-agent':'genesis-datos/1',...cab}},ok);r.setTimeout(this.tiempo_ms,()=>r.destroy(fallo('corte','El servidor no responde')));r.on('error',mal)})
    if([301,302,303,307,308].includes(s.statusCode)){s.resume();if(saltos>=5||!s.headers.location)throw fallo('redireccion','Demasiadas redirecciones');return this.pedir(new URL(s.headers.location,u).href,cab,saltos+1)}
    if(s.statusCode===200||s.statusCode===206)return s
    s.resume();const c=s.statusCode,e=Number(s.headers['retry-after']);if(c===401||c===403||c===451)throw fallo('sin-acceso','El servidor no da acceso ('+c+')');if(c===404||c===410)throw fallo('no-existe','El archivo ya no está ('+c+')');if(c===416)throw fallo('rango','Rango no válido');throw fallo(c===429||c>=500?'espera':'http','Respuesta '+c,{esperar_s:Number.isFinite(e)?e:null})
  }
  async cuerpo(url,cab={},max=20e6){const s=await this.pedir(url,cab),l=[];let n=0;for await(const b of s){n+=b.length;if(n>max){s.destroy();throw fallo('tamano','La respuesta pasa de '+max+' bytes')}l.push(b)}return {datos:Buffer.concat(l),estado:s.statusCode,cabeceras:s.headers}}
  async json(url){const r=await this.cuerpo(url);if(!/json/.test(r.cabeceras['content-type']||''))throw fallo('pagina','Esperaba datos y llegó '+r.cabeceras['content-type']);return JSON.parse(r.datos)}
}
const esPagina=(tipo,inicio,nombre)=>!/\.html?$/i.test(nombre)&&(/text\/html/i.test(tipo||'')||/^\s*(<!doctype html|<html)/i.test(inicio.toString('latin1',0,200)))
function huella(r,t){const h=createHash(t);return pipeline(fs.createReadStream(r),h).then(()=>h.digest('hex'))}
class Gestor{
  constructor({cache=process.env.GENESIS_DATOS||path.join(os.homedir(),'.cache/genesis-datos'),cuota_B=5e9,reserva_B=2e9,intentos=6,espera_s=30,espera_max_s=300,red,avisar=()=>{}}={}){
    this.cache=path.resolve(cache);const raiz=path.resolve(__dirname,'../..');if(this.cache===raiz||this.cache.startsWith(raiz+path.sep))throw Error('La caché no puede estar dentro del repositorio');Object.assign(this,{cuota_B,reserva_B,intentos,espera_s,espera_max_s,red,avisar})
  }
  ruta(ficha,a){return path.join(this.cache,'fuentes',nombreSeguro(ficha.id),nombreSeguro(a.nombre))}
  plan(ficha,archivos=ficha.archivos){const pendiente=archivos.reduce((n,a)=>n+Math.max(0,a.bytes-tam(this.ruta(ficha,a))-tam(this.ruta(ficha,a)+'.parte')),0);fs.mkdirSync(this.cache,{recursive:true});const f=fs.statfsSync(this.cache),libre=f.bavail*f.bsize;return {total_B:archivos.reduce((n,a)=>n+a.bytes,0),pendiente_B:pendiente,libre_B:libre,cabe:pendiente<=this.cuota_B&&libre-pendiente>=this.reserva_B}}
  async verificado(ficha,a){const r=this.ruta(ficha,a);if(tam(r)!==a.bytes||!(a.sha256||a.md5))return false;return (!a.md5||await huella(r,'md5')===a.md5)&&(!a.sha256||await huella(r,'sha256')===a.sha256)}
  // Un resultado no se baja sin protocolo registrado. La documentación de la fuente sí, porque hace falta para escribirlo.
  async traer(ficha,a){
    validarFicha(ficha);if(a.tipo!=='documentacion'&&!ficha.protocolo?.commit)throw fallo('protocolo','Falta registrar el protocolo antes de bajar resultados');if(!a.md5&&!a.sha256)throw fallo('huella','La fuente no publica huella de '+a.nombre)
    const r=this.ruta(ficha,a),p=r+'.parte',marca=p+'.json';if(await this.verificado(ficha,a))return {ruta:r,nuevo:false};const plan=this.plan(ficha,[a]);if(!plan.cabe)throw fallo('espacio','No cabe: faltan '+plan.pendiente_B+' bytes y hay '+plan.libre_B+' libres')
    fs.mkdirSync(path.dirname(r),{recursive:true});let malas=0,ultimo
    for(let n=1;n<=this.intentos;n++){
      try{await this.trozo(a,p,marca);if(tam(p)<a.bytes)throw fallo('corte','La descarga se cortó en '+tam(p)+' de '+a.bytes)
        const bien=tam(p)===a.bytes&&(!a.md5||await huella(p,'md5')===a.md5)&&(!a.sha256||await huella(p,'sha256')===a.sha256);if(!bien){fs.rmSync(p);fs.rmSync(marca,{force:true});if(++malas>1)throw fallo('huella-distinta','La huella no coincide en dos descargas');throw fallo('corte','La huella no coincide; se repite una vez')}
        fs.renameSync(p,r);fs.rmSync(marca,{force:true});a.sha256??=await huella(r,'sha256');a.verificado_en=new Date().toISOString();this.avisar(a.nombre+': '+a.bytes+' bytes verificados');return {ruta:r,nuevo:true,intentos:n}
      }catch(e){ultimo=e;const red=['ECONNRESET','ECONNREFUSED','ETIMEDOUT','EPIPE','ERR_STREAM_PREMATURE_CLOSE','ABORT_ERR'].includes(e.code)||e.message==='aborted';if(!red&&!['espera','corte','rango'].includes(e.codigo))throw e;if(e.codigo==='rango'){fs.rmSync(p,{force:true});fs.rmSync(marca,{force:true})}if(n<this.intentos){const s=Math.min(this.espera_max_s,e.esperar_s??this.espera_s*2**(n-1));this.avisar(a.nombre+': '+e.message+'; espero '+s+' s');await dormir(s)}}
    }
    throw fallo('agotado','Se agotaron los intentos: '+ultimo.message)
  }
  async trozo(a,p,marca){
    let desde=tam(p),m={};try{m=JSON.parse(fs.readFileSync(marca))}catch{}if(desde>a.bytes){fs.rmSync(p);desde=0}if(desde===a.bytes)return
    const cab={'accept-encoding':'identity'};if(desde){cab.range='bytes='+desde+'-';if(m.etag&&!m.etag.startsWith('W/'))cab['if-range']=m.etag}
    const s=await this.red.pedir(a.url,cab);if(s.statusCode===206){const c=/^bytes (\d+)-(\d+)\/(\d+|\*)$/.exec(s.headers['content-range']||'');if(!c||+c[1]!==desde||c[3]!=='*'&&+c[3]!==a.bytes){s.destroy();throw fallo('rango','El servidor devolvió otro tramo')}}else desde=0
    if(s.headers.etag)fs.writeFileSync(marca,JSON.stringify({etag:s.headers.etag}));let n=desde,primero=!desde
    const guardia=new Transform({transform(b,_,ok){if(primero){primero=false;if(esPagina(s.headers['content-type'],b,a.nombre))return ok(fallo('pagina','Llegó una página web, no el archivo'))}n+=b.length;if(n>a.bytes)return ok(fallo('tamano','Llegan más bytes de los anunciados'));ok(null,b)}})
    try{await pipeline(s,guardia,fs.createWriteStream(p,{flags:desde?'a':'w'}))}catch(e){if(e.codigo==='pagina'||e.codigo==='tamano'){fs.rmSync(p,{force:true});fs.rmSync(marca,{force:true})}throw e}
  }
}
// ── ZIP: índice y entradas sueltas, desde disco o por tramos del servidor. No se descomprime nada que no se pida.
const deDisco=r=>({bytes:tam(r),leer:async(i,n)=>{const f=await fs.promises.open(r),b=Buffer.alloc(n);try{const {bytesRead}=await f.read(b,0,n,i);return b.subarray(0,bytesRead)}finally{await f.close()}}})
const deRed=(red,a,{intentos=6,espera_s=30,avisar=()=>{}}={})=>({bytes:a.bytes,usados:0,async leer(i,n){for(let k=1;;k++)try{const r=await red.cuerpo(a.url,{range:'bytes='+i+'-'+(i+n-1),'accept-encoding':'identity'},n);if(r.estado!==206||!new RegExp('^bytes '+i+'-'+(i+n-1)+'/'+a.bytes+'$').test(r.cabeceras['content-range']||''))throw fallo('rango','El servidor no admite lectura por tramos');this.usados+=r.datos.length;return r.datos}catch(e){if(k>=intentos||e.codigo&&e.codigo!=='espera'&&e.codigo!=='corte')throw e;const s=e.esperar_s??espera_s*k;avisar('espero '+s+' s: '+e.message);await dormir(s)}}})
async function indiceZip(f,{maxEntradas=20000,maxTotal=20e9,maxRazon=200}={}){
  const n=Math.min(f.bytes,65557+20),c=await f.leer(f.bytes-n,n);let k=c.length-22;while(k>=0&&c.readUInt32LE(k)!==0x06054b50)k--;if(k<0)throw fallo('zip','No es un ZIP completo');let total=c.readUInt16LE(k+10),largo=c.readUInt32LE(k+12),ini=c.readUInt32LE(k+16)
  if(ini===0xffffffff||total===0xffff||largo===0xffffffff){if(k<20||c.readUInt32LE(k-20)!==0x07064b50)throw fallo('zip','ZIP64 sin localizador');const z=await f.leer(Number(c.readBigUInt64LE(k-12)),56);if(z.readUInt32LE(0)!==0x06064b50)throw fallo('zip','ZIP64 dañado');total=Number(z.readBigUInt64LE(32));largo=Number(z.readBigUInt64LE(40));ini=Number(z.readBigUInt64LE(48))}
  if(total>maxEntradas||largo>50e6||ini+largo>f.bytes)throw fallo('zip','Índice fuera de límites');const d=await f.leer(ini,largo),l=[];let p=0,suma=0
  for(let i=0;i<total;i++){
    if(d.readUInt32LE(p)!==0x02014b50)throw fallo('zip','Índice dañado');const bandera=d.readUInt16LE(p+8),metodo=d.readUInt16LE(p+10),crc=d.readUInt32LE(p+16);let comp=d.readUInt32LE(p+20),bytes=d.readUInt32LE(p+24),pos=d.readUInt32LE(p+42);const a=d.readUInt16LE(p+28),b=d.readUInt16LE(p+30),q=d.readUInt16LE(p+32),modo=d.readUInt32LE(p+38)>>>16,nombre=d.toString('utf8',p+46,p+46+a)
    for(let e=p+46+a;e+4<=p+46+a+b;){const id=d.readUInt16LE(e),z=d.readUInt16LE(e+2);if(id===1){let o=e+4;if(bytes===0xffffffff){bytes=Number(d.readBigUInt64LE(o));o+=8}if(comp===0xffffffff){comp=Number(d.readBigUInt64LE(o));o+=8}if(pos===0xffffffff)pos=Number(d.readBigUInt64LE(o))}e+=4+z}
    p+=46+a+b+q;if(nombre.endsWith('/'))continue;nombreSeguro(nombre);if((modo&0xf000)===0xa000)throw fallo('zip','Enlace simbólico en el ZIP: '+nombre);suma+=bytes;if(suma>maxTotal||bytes>1e6&&bytes/Math.max(1,comp)>maxRazon)throw fallo('zip','Expansión sospechosa: '+nombre);l.push({nombre,comprimido:comp,bytes,crc,metodo,cifrado:!!(bandera&1),posicion:pos})
  }
  if(new Set(l.map(x=>x.nombre)).size!==l.length)throw fallo('zip','Nombres repetidos');return l
}
// Entradas seguidas en una sola petición: menos carga para el servidor que pedirlas una a una.
async function bloque(f,entradas,{max=100e6}={}){const a=Math.min(...entradas.map(e=>e.posicion)),z=Math.min(f.bytes,Math.max(...entradas.map(e=>e.posicion+e.comprimido))+66000),n=z-a;if(n>max)throw fallo('tamano','El bloque pasa del límite');const b=await f.leer(a,n);return {bytes:f.bytes,leer:async(i,k)=>{if(i<a||i+k>z)throw fallo('rango','Fuera del bloque');return b.subarray(i-a,i-a+k)}}}
async function entradaZip(f,e,{max=200e6}={}){
  if(e.cifrado)throw fallo('zip','Entrada cifrada');if(e.bytes>max)throw fallo('zip','La entrada pasa del límite');if(![0,8,9].includes(e.metodo))throw fallo('zip','Compresión no admitida: '+e.metodo);const c=await f.leer(e.posicion,30);if(c.readUInt32LE(0)!==0x04034b50)throw fallo('zip','Entrada dañada');const i=e.posicion+30+c.readUInt16LE(26)+c.readUInt16LE(28),b=e.comprimido?await f.leer(i,e.comprimido):Buffer.alloc(0);let o;try{o=e.metodo===9?require('./deflate64').inflar64(b,e.bytes):e.metodo?zlib.inflateRawSync(b,{maxOutputLength:e.bytes||1}):b}catch(x){throw fallo('zip','No se puede descomprimir: '+x.message)}
  if(o.length!==e.bytes||zlib.crc32(o)!==e.crc)throw fallo('zip','La entrada no cuadra con su CRC');return o
}
// ── Ficha y estado para el mundo
function validarFicha(f){
  const falta=['id','pregunta','necesidad','valor','registro'].filter(k=>!f?.[k]);if(f?.formato!=='genesis.ficha/v1')falta.unshift('formato');if(!f?.criterios?.incluir?.length||!f?.criterios?.excluir?.length)falta.push('criterios');if(!Array.isArray(f?.archivos))falta.push('archivos');if(falta.length)throw fallo('ficha','Ficha incompleta: '+falta.join(', '))
  if(!/^[a-z0-9-]{3,60}$/.test(f.id))throw fallo('ficha','Identificador no válido');const g=f.registro;if(!g.doi||!g.licencia||!g.repositorio)throw fallo('ficha','El registro necesita DOI, licencia y repositorio');if(!LICENCIAS.test(g.licencia))throw fallo('licencia','Licencia sin permiso claro: '+g.licencia);if(!ESTADOS.includes(f.estado))throw fallo('ficha','Estado desconocido: '+f.estado);for(const a of f.archivos){nombreSeguro(a.nombre);if(!(a.bytes>0)||!a.url)throw fallo('ficha','Archivo sin tamaño o dirección: '+a.nombre)}return f
}
// Lo que se enseña en el mundo. Solo cuenta bytes comprobados; nunca un porcentaje estimado.
function resumen(fichas){return {formato:'genesis.fuentes/v1',generado:new Date().toISOString(),estados:ESTADOS,preguntas:fichas.map(f=>{validarFicha(f);const v=f.archivos.filter(a=>a.verificado_en);return {id:f.id,pregunta:f.pregunta,estado:f.estado,detalle:f.detalle||null,fuente:{titulo:f.registro.titulo,doi:f.registro.doi,licencia:f.registro.licencia},archivos:f.archivos.length,verificados:v.length,total_B:f.archivos.reduce((n,a)=>n+a.bytes,0),verificado_B:v.reduce((n,a)=>n+a.bytes,0),leido_B:f.leido_B??null,alternativa:f.alternativa||null,protocolo:f.protocolo||null}})}}
const CARPETA=path.join(__dirname,'fichas'),leerFichas=()=>fs.readdirSync(CARPETA).filter(x=>x.endsWith('.json')).sort().map(x=>JSON.parse(fs.readFileSync(path.join(CARPETA,x)))),guardarFicha=f=>{validarFicha(f);const r=path.join(CARPETA,f.id+'.json');fs.writeFileSync(r+'.tmp',JSON.stringify(f,null,1)+'\n');fs.renameSync(r+'.tmp',r)}
async function principal(){
  const [orden='estado',...r]=process.argv.slice(2),repo=REPOS.zenodo,red=new Red({hosts:repo.hosts}),avisar=t=>console.error(new Date().toISOString().slice(11,19)+' '+t),ficha=id=>{const f=leerFichas().find(x=>x.id===id);if(!f)throw Error('No hay ficha '+id);return f}
  if(orden==='buscar'){const d=await red.json(repo.buscar(r.join(' ')));for(const h of d.hits.hits){const x=repo.uno(h);console.log(x.id+' | '+x.titulo+' | '+x.licencia+' | '+x.acceso+' | '+x.archivos.length+' archivos, '+(x.archivos.reduce((n,a)=>n+a.bytes,0)/1e6).toFixed(1)+' MB')}}
  else if(orden==='registro')console.log(JSON.stringify(repo.leer(await red.json(repo.registro(r[0])),r[0]),null,1))
  else if(orden==='traer'){const f=ficha(r[0]),g=new Gestor({red,avisar}),l=f.archivos.filter(a=>r[1]?a.nombre===r[1]:!a.porTramos);if(!l.length)throw Error('Nada que traer');for(const a of l){const x=await g.traer(f,a);console.log(x.ruta)}guardarFicha(f)}
  else if(orden==='indice'){const a=ficha(r[0]).archivos.find(x=>x.nombre===r[1]);if(!a)throw Error('No está en la ficha');const f=deRed(red,a,{avisar});for(const e of await indiceZip(f))console.log(e.bytes+'\t'+e.comprimido+'\t'+e.nombre);console.error(f.usados+' bytes leídos de '+a.bytes)}
  else if(orden==='estado'){const d=resumen(leerFichas());if(r[0]==='--guardar')fs.writeFileSync(path.join(__dirname,'estado-fuentes.json'),JSON.stringify(d,null,1)+'\n');console.log(JSON.stringify(d,null,1))}
  else throw Error('Órdenes: buscar TEXTO, registro ID, traer FICHA [ARCHIVO], indice FICHA ARCHIVO, estado [--guardar]')
}
if(require.main===module)principal().catch(e=>{console.error((e.codigo?'['+e.codigo+'] ':'')+e.message);process.exit(1)})
module.exports={ESTADOS,REPOS,Red,Gestor,deDisco,deRed,indiceZip,entradaZip,bloque,validarFicha,resumen,leerFichas,guardarFicha,nombreSeguro,huella}
