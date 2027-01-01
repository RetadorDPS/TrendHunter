'use strict'
const assert=require('node:assert/strict'),{descargas}=require('./leer'),cerca=(a,b,e)=>assert.ok(Math.abs(a-b)<=e*Math.abs(b),a+' ≠ '+b)
// Descarga parcial, carga completa, descarga completa de 2 h a 100 A de 3,4 a 2,5 V: 200 Ah y 590 Wh. En los dos convenios de signo.
for(const s of [1,-1]){
  const f=[];let t=0;const tramo=(h,I,a,b)=>{for(let i=0;i<=h*3600;i++)f.push([t++,I,a+(b-a)*i/(h*3600),298.15])},pausa=()=>{for(let i=0;i<600;i++)f.push([t++,0,3.2,298.15])}
  tramo(.5,100*s,3.2,2.5);pausa();tramo(2.2,-100*s,2.9,3.65);pausa();tramo(2,100*s,3.4,2.5);pausa();tramo(1,-100*s,2.9,3.3);pausa();tramo(.9,100*s,3.3,2.5)
  const r=descargas(f);assert.equal(r.signo,s);assert.equal(r.completas.length,1,'ni la primera ni la que sigue a una carga a medias');const d=r.completas[0];cerca(d.Ah,200,1e-6);cerca(d.Wh,590,1e-6);cerca(d.T_media_C,25,1e-9);cerca(d.A_media,100,1e-6)
}
assert.deepEqual(descargas([[0,0,3,298]]).completas,[])
{const {juzgar}=require('./juzgar'),t=Object.fromEntries([[15,90,97],[20,96,99],[25,100,100],[30,101,100],[35,101,100]].map(([T,Wh,Ah])=>[T,[{Wh,Ah}]]));assert.deepEqual(juzgar(t).veredictos,{T1:false,T2:true,T3:true,T4:true});t[30]=[{Wh:95,Ah:100}];assert.equal(juzgar(t).veredictos.T2,false);delete t[20];assert.throws(()=>juzgar(t),/20 °C/)}
console.log('OK · celda en frío: energía conocida, signo deducido, descargas incompletas fuera y veredictos')
