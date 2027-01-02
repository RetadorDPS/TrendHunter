'use strict'
// Consulta del registro. Puro: sirve en Node y en el navegador con el JSON ya cargado. Uso: node indice.js sol
const ConocimientoGenesis=(()=>{
  const CLASES=['medido','publicado','calculado','simulado','supuesto','especulativo','no disponible','definición'],VISTO=['leido','extracto','definicion','propio'],llano=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  function validar(r){const mal=m=>{throw Error('genesis.conocimiento/v1: '+m)};if(r?.formato!=='genesis.conocimiento/v1')mal('formato');const ids=new Set;for(const f of r.fichas){for(const k of ['id','area','titulo','unidad','fuente','dominio','incertidumbre'])if(typeof f[k]!=='string'||!f[k])mal(f.id+' sin '+k);if(ids.has(f.id))mal('repetida '+f.id);ids.add(f.id);if(f.valor===undefined||f.valor===null)mal(f.id+' sin valor');if(!CLASES.includes(f.clase)||!VISTO.includes(f.visto))mal(f.id+' clase');if(f.url!==null&&!/^https:\/\//.test(f.url))mal(f.id+' dirección');if(f.url===null&&!['propio','definicion'].includes(f.visto))mal(f.id+' sin dirección')}return true}
  const buscar=(r,t)=>{const p=llano(t).split(/\s+/).filter(Boolean);return r.fichas.filter(f=>{const s=llano([f.id,f.area,f.titulo,f.valor,f.dominio].join(' '));return p.every(x=>s.includes(x))})}
  return Object.freeze({CLASES,VISTO,validar,buscar,deMotor:(r,m)=>r.fichas.filter(f=>f.motores.includes(m))})
})()
if(typeof module==='object'){module.exports=ConocimientoGenesis;if(require.main===module)for(const f of ConocimientoGenesis.buscar(require('./fichas.json'),process.argv.slice(2).join(' ')))console.log(f.titulo+': '+f.valor+' '+f.unidad+' · '+f.clase+', '+f.visto+' · '+f.fuente)}
