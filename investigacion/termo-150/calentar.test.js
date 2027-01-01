'use strict'
// Termo inventado con termostato y balance exacto, para probar el programa. El juicio debe recuperar fuga y electricidad.
const assert=require('node:assert/strict'),{leer}=require('./leer'),{ensayo,juzgar,UA,C}=require('./calentar'),cerca=(a,b,e)=>assert.ok(Math.abs(a-b)<=e*Math.abs(b),a+' ≠ '+b)
const COL=['TimeStamp','PowerConsumed','GeyserHeatingFlag','WaterConsumed','ChamberTemp1','ChamberTemp2',...[0,1,7].flatMap(b=>Array.from({length:b===7?8:9},(_,k)=>'B'+b+'-T'+k))]
async function caso({amb=20,set=60,fuga=UA,cap=C,horas=72,hueco=-1}={}){
  const l=[COL.join(',')];let T=15,on=false;for(let t=0;t<horas*3600;t+=60){const P=t<1800?0:on?3000:0,d=new Date(Date.UTC(2022,0,1)+t*1000).toISOString().slice(0,19);l.push([d,P/60,+on,0,amb,amb,...Array(26).fill(t/3600===hueco||t>=hueco*3600&&t<(hueco+1)*3600?-127:T)].join(','));const k=fuga/cap,eq=amb+P/fuga;T=eq+(T-eq)*Math.exp(-k*60);if(t>=1740){if(T<set-2)on=true;if(T>set)on=false}}
  return leer(l)
}
;(async()=>{
  const e=[];for(const [amb,set] of [[20,40],[20,50],[20,60],[30,60],[40,60]])e.push(ensayo(await caso({amb,set}),{ambiente_C:amb,consigna_C:set}));const j=juzgar(e);assert.deepEqual(['H1','H2','H3','H4'].map(k=>j[k].cumple),[true,true,true,true]);for(const x of e){assert.ok(Math.abs(x.calentar.error)<.01,'calentar '+x.calentar.error);cerca(x.mantener.fugaDeducida_W_K,UA,.03);assert.ok(x.mantener.encendidos>=3)}
  const f=ensayo(await caso({fuga:UA*1.3}),{ambiente_C:20,consigna_C:60});assert.ok(f.mantener.error<-.15);assert.equal(juzgar([f]).H2.cumple,false);assert.equal(juzgar([f]).H3.cumple,null,'sin tres ambientes no hay veredicto');const g=ensayo(await caso({cap:C*1.1}),{ambiente_C:20,consigna_C:60});assert.equal(juzgar([g]).H1.cumple,false)
  assert.match(ensayo(await caso({hueco:40}),{}).mantener.motivo,/Faltan/);assert.match(ensayo(await caso({horas:5}),{}).mantener.motivo,/Menos de 3/);assert.equal(juzgar([]).H1.cumple,null)
  console.log('OK · electricidad del termo: cinco casos con balance exacto, fuga y capacidad cambiadas, huecos y ciclos insuficientes')
})().catch(e=>{console.error(e);process.exit(1)})
