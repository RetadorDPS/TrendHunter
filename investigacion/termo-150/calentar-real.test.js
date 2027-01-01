'use strict'
// El juicio guardado de la adenda 7 sale de los cinco resúmenes verificados, y coincide con la reproducción independiente.
const assert=require('node:assert/strict'),path=require('node:path'),{execFileSync}=require('node:child_process'),d=require('./calentar.json'),c=require('../datos/entregas/termo-calentar/reproduccion-chatgpt.json'),x=require('./exploracion-calentar.json'),{explorar}=require('./explorar-calentar'),E=require('./ensayos.json')
assert.deepEqual(JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'../datos/entregas/revisar-termo-calentar.js')])),d);for(const k of ['H1','H2','H3','H4','ensayos'])assert.deepEqual(c[k],d[k])
assert.deepEqual([d.H1.cumple,d.H2.cumple,d.H3.cumple,d.H4.cumple],[null,true,null,false]);assert.equal(d.H2.n,3)
E.archivos.forEach((e,i)=>{const r=explorar(require('../datos/entregas/termo-calentar/ensayo-'+(i+1)+'.json').lectura,e);assert.ok(Math.abs(r.fugaEntreEncendidos_W_K-x.ensayos[i].fugaEntreEncendidos_W_K)<.001)})
// La exploración recupera una fuga conocida: enfriamiento sintético entre encendidos.
{const {C}=require('./calentar'),U=2.5,s=[];let T=50;for(let k=0;k<200;k++){const on=k%50===0;if(k)T=20+(T-20)*Math.exp(-U/C*600);if(on)T+=3;s.push({t_s:(k+.5)*600,b0:Array(9).fill(T),amb:20,Wh:0})}const r=explorar({serie:s},{ambiente_C:20,consigna_C:50});assert.ok(Math.abs(r.fugaEntreEncendidos_W_K/U-1)<.01,'fuga '+r.fugaEntreEncendidos_W_K)}
console.log('OK · electricidad real del termo: dos ejecuciones iguales, H2 parcial, H4 falla, H1 y H3 sin veredicto')
