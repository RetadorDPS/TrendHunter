'use strict'
// node investigacion/servidor.js — sigue investigando con el navegador cerrado, mientras el equipo esté encendido.
const {createServer}=require('node:http'),{join}=require('node:path')
const {abrir}=require('./sqlite'),Co=require('./coordinador'),Ct=require('./contrato'),IA=require('./ia')
const dir=process.env.GENESIS_HOME||join(require('node:os').homedir(),'.genesis'),host='127.0.0.1:'+Number(process.env.PORT||8788)
const a=abrir(dir),ia=IA.configurar();let iaUsada=0
async function latir(){
  let b=Co.paso(a.m)
  // Con las reglas agotadas, una IA local activada a propósito puede sugerir hasta tres encargos por sesión.
  if(ia&&iaUsada<3&&b[0]?.tipo==='ronda'&&b[0].datos.estado==='agotada'){
    iaUsada++
    try{const x=await IA.proponer(ia,a.m);a.agregar(Co.orden(a.m,{accion:'encargar',...x,origen:'IA local'}));return}
    catch(e){a.agregar([{tipo:'rechazado',rol:'Sócrates',datos:{clave:null,motivo:'Propuesta de IA descartada: '+String(e.message).slice(0,300),origen:'IA local'}}])}
    b=Co.paso(a.m)
  }
  a.agregar(b)
}
const html=()=>require('./compilar').replace('<html lang="es">','<html lang="es" data-servidor="1">')
createServer(async(req,res)=>{
  for(const [k,v] of [['Cache-Control','no-store'],['X-Frame-Options','DENY'],['X-Content-Type-Options','nosniff'],['Content-Security-Policy',"default-src 'none';style-src 'unsafe-inline';script-src 'unsafe-inline';connect-src 'self';img-src data:;base-uri 'none';form-action 'none'"]])res.setHeader(k,v)
  const fin=(n,x)=>{res.writeHead(n,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(x))}
  if(req.headers.host!==host)return fin(403,{error:'Host no admitido'})
  const u=new URL(req.url,'http://'+host)
  if(req.method==='GET'&&u.pathname==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(html())}
  if(req.method==='GET'&&u.pathname==='/eventos'){const d=Number(u.searchParams.get('desde')||0);return Number.isInteger(d)&&d>=0?fin(200,a.leer(d,300)):fin(400,{error:'desde'})}
  if(req.method==='GET'&&u.pathname==='/campus')return fin(200,Ct.campus(a.m))
  if(req.method!=='POST'||u.pathname!=='/orden')return fin(404,{error:'No existe'})
  if(req.headers.origin!=='http://'+host||req.headers['x-genesis']!=='1')return fin(403,{error:'Origen no admitido'})
  try{
    const p=[];let n=0;for await(const c of req){n+=c.length;if(n>2e6)return fin(413,{error:'Demasiado grande'});p.push(c)}
    a.agregar(Co.orden(a.m,JSON.parse(Buffer.concat(p).toString('utf8'))));fin(200,{secuencia:a.m.seq})
  }catch(e){fin(409,{error:String(e.message).slice(0,300)})}
}).listen(Number(host.split(':')[1]),'127.0.0.1',()=>{
  console.log('GÉNESIS · investigación http://'+host+' · '+a.m.seq+' eventos recuperados'+(ia?' · IA local activada':''))
  const bucle=async()=>{try{await latir()}catch(e){console.error('Paso no guardado: '+e.message)}setTimeout(bucle,Number(process.env.GENESIS_INTERVAL||120))};bucle()
})
