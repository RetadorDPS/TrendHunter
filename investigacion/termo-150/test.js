'use strict'
const assert=require('node:assert/strict'),{leer,numero,tiempo}=require('./leer'),J=require('./juzgar'),M=require('../../termica/modelo'),cerca=(a,b,e)=>assert.ok(Math.abs(a-b)<=e,a+' ≠ '+b)
const COL=['TimeStamp','PowerConsumed','GeyserHeatingFlag','WaterConsumed','ChamberTemp1','ChamberTemp2',...[0,1,7].flatMap(b=>Array.from({length:b===7?8:9},(_,k)=>'B'+b+'-T'+k))],z=n=>String(n).padStart(2,'0')
// Enfriamiento inventado con fuga conocida, para probar el programa. Fechas con el mismo defecto que el original.
async function caso({k=t=>1/(60*3600),capas=()=>0,horas=180,roto=()=>false,salto=-1}={}){
  const l=[COL.join(',')];let T=50;const amb=t=>20+Math.sin(t/7000);for(let i=0,t=0;t<=horas*3600;i++,t+=60){const d=new Date(Date.UTC(2022,8,10,13,2)+(t+(i===salto?86400:0))*1000),a=amb(t),x=roto(t);l.push([z(d.getUTCDate())+'/'+z(d.getUTCMonth()+1)+'/'+d.getUTCFullYear()+' '+z(d.getUTCHours())+':'+z(d.getUTCMinutes()),0,0,0,x?-127:a,x?'-127.000127.000':a,...Array.from({length:9},(_,n)=>x?'':T+capas(t)*(4-n)/8),...Array(9).fill(t>90*3600?-127:T),...Array(8).fill(T)].join(','));T=a+(T-a)*Math.exp(-k(t)*60)}return leer(l)
}
;(async()=>{
  assert.equal(numero('-127'),null);assert.equal(numero('-127.000127.000'),null);assert.equal(numero(''),null);assert.equal(numero('85'),null);assert.equal(numero('41.25'),41.25);assert.equal(tiempo('10/09/2022 13:02'),Date.UTC(2022,8,10,13,2)/1000);assert.equal(tiempo('2022-09-07T21:45:35'),Date.UTC(2022,8,7,21,45,35)/1000)
  const w=J.pesos();cerca(w.reduce((a,b)=>a+b),1,1e-12);cerca(w[0],w[8],1e-12);assert.ok(w[4]>w[1]&&w[1]>w[0]);cerca(J.pesos('pared').reduce((a,b)=>a+b),1,1e-12)
  const C=M.agua(323.15).rho*.15*M.agua(308.15).cp,r=await caso({salto:500,roto:t=>t>=80*3600&&t<81*3600}),j=J.juzgar(r);assert.equal(r.saltosDeFecha,1);assert.ok(r.lecturasInvalidas>0);assert.ok(j.tramosSinAgua>=6);cerca(j.fuga.primerTercio_W_K,C/(60*3600),.005);assert.ok(Math.abs(j.W1.errorMaximo_K)<.05&&Math.abs(j.W1.controlRecta_K)>5,'la recta falla donde la ley acierta');assert.deepEqual([j.W1.cumple,j.W2.cumple,j.W3.cumple],[true,true,true]);assert.equal(J.otros(r).bus1MenosBus0_K.max<1e-6,true)
  // Si la fuga baja a la mitad tras el primer tercio, W1 y W2 lo detectan y el ajuste no cambia: no usa el futuro.
  const q=J.juzgar(await caso({k:t=>(t<60*3600?1:.5)/(60*3600)}));assert.deepEqual([q.W1.cumple,q.W2.cumple],[false,false]);cerca(q.fuga.primerTercio_W_K,j.fuga.primerTercio_W_K,.01)
  const c=J.juzgar(await caso({capas:t=>t<3600?0:5}));assert.equal(c.W3.cumple,false);cerca(c.W3.diferenciaMaxima_K,5,1e-6);await assert.rejects(leer(['a,b']),/Falta la columna/);await assert.rejects(caso({roto:t=>t>3600&&t<9000}).then(J.juzgar),/Falta una lectura/)
  console.log('OK · termo de 150 L: fuga conocida, hueco sin rellenar, fechas rotas, sin mirar el futuro, capas y lecturas inválidas')
})().catch(e=>{console.error(e);process.exit(1)})
