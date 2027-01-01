'use strict'
// Adaptador opcional para un modelo local compatible con /api/generate. Apagado salvo que exista GENESIS_IA_URL.
// Solo propone un JSON. Ese JSON pasa las mismas validaciones que cualquier encargo; nunca calcula ni edita.
const L=require('./laboratorios'),C=require('../termica/campana'),M=require('../termica/modelo'),In=require('./investigadores')
const LOCAL=new Set(['127.0.0.1','localhost','[::1]'])
function configurar(env=process.env){
  if(!env.GENESIS_IA_URL)return null
  const u=new URL(env.GENESIS_IA_URL);if(u.protocol!=='http:'||!LOCAL.has(u.hostname))throw Error('La IA solo puede estar en este mismo equipo')
  if(!env.GENESIS_IA_MODELO)throw Error('Falta GENESIS_IA_MODELO')
  return {url:u.origin+'/api/generate',modelo:env.GENESIS_IA_MODELO}
}
function validar(texto){
  if(typeof texto!=='string'||texto.length>8000)throw Error('Respuesta demasiado larga')
  const x=JSON.parse(texto);if(!x||typeof x!=='object'||Object.keys(x).some(k=>!['pregunta','cambiosBase','hipotesis','motivo'].includes(k)))throw Error('Campos no admitidos')
  for(const k of Object.keys(x.cambiosBase||{}))if(!Object.hasOwn(C.VARIABLES,k))throw Error('Condición no admitida: '+k)
  const entrada=L.pedir('termico').normalizar({pregunta:String(x.pregunta||'').slice(0,300),base:{...M.BASE,...x.cambiosBase},hipotesis:x.hipotesis})
  return {lab:'termico',entrada,motivo:String(x.motivo||'').slice(0,300)}
}
async function proponer(cfg,m){
  const sabe=In.generalizaciones(m).slice(0,8).map(g=>({enunciado:g.enunciado,se_cumple:g.si.length,falla:g.no.length}))
  const prompt='Propón UNA investigación nueva sobre un depósito de agua caliente. Responde solo JSON: {"pregunta":"","cambiosBase":{},"hipotesis":[{"texto":"","ref":{},"prueba":{},"metrica":"","op":">=","umbral":0}],"motivo":""}. '+
    'Variables SI: '+Object.keys(C.VARIABLES).join(', ')+'. Métricas: '+Object.keys(C.METRICAS).join(', ')+'. Base: '+JSON.stringify(M.BASE)+'. Ya se sabe: '+JSON.stringify(sabe)
  const r=await fetch(cfg.url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(120000),headers:{'Content-Type':'application/json'},body:JSON.stringify({model:cfg.modelo,prompt,stream:false,format:'json'})})
  if(!r.ok)throw Error('El modelo local respondió '+r.status)
  return validar((await r.json()).response)
}
module.exports={configurar,validar,proponer}
