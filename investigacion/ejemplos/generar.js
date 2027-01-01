'use strict'
// Regenera los ejemplos del contrato v1 a partir de cálculos reales.
const fs=require('node:fs'),{join}=require('node:path'),M=require('../../termica/modelo'),Me=require('../memoria'),Co=require('../coordinador'),Ct=require('../contrato')
const fecha='2027-01-01T00:00:00.000Z'
const telemetria={contrato:'v1',unidades:{tiempo:'s',temperatura:'K',energia:'J'},procedencia:'Simulación de ejemplo con corte a mitad de intervalo. No son mediciones.',
  intervalos:M.simular({...M.BASE,potencia_W:100,disponible_W:80,corteInicio_s:2700,corteFin_s:5400,duracion_s:10800,intervalo_s:1800},{runId:'ejemplo'}).serie}
function campus(){
  const m=Me.vacia(),mas=b=>Me.aplicar(m,Me.sellar(m,b,fecha));mas(Co.orden(m,{accion:'investigar',limite:6}));for(let i=0;i<24;i++)mas(Co.paso(m))
  const fijo=(k,v)=>['en','creada','fin'].includes(k)&&v?fecha:v;return JSON.parse(JSON.stringify(Ct.campus(m,fecha),fijo))
}
if(require.main===module)for(const [n,x] of [['telemetria-v1.json',telemetria],['campus-v1.json',campus()]])fs.writeFileSync(join(__dirname,n),JSON.stringify(x,null,1)+'\n')
module.exports={telemetria,campus}
