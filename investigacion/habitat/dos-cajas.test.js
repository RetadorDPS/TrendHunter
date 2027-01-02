'use strict'
// Casa inventada de dos plantas con un caudal de trampilla conocido. Ningún dato medido.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),D=require('./dos-cajas'),K=require('./aire-agua'),cerca=(a,b,t)=>assert.ok(Math.abs(a-b)<=t,a+' '+b)
const X0=120,f0={Fs:100,Fn:100,En:40,entra:0},fila=(p,a,x={})=>({...f0,...x,gas:{salon:p,comedor:p,cocina:p,desvan:a}})
// Nada sale de la nada: sin filtración que se lleve gas, lo perdido es lo que se va con el aire que entra.
{const s=D.dos([fila(1,1),...Array(5).fill(fila(0,0,{entra:1}))],1,1,0,X0);assert.ok(s.every(([p,a])=>p<1&&p>.8&&a<1&&a>.8),'con aire igual de cargado solo actúa la filtración');const g=D.dos([fila(0,0),...Array(400).fill(fila(0,0,{entra:2}))],0,0,0,X0).at(-1);assert.ok(g[0]<2&&g[1]<2);const m=D.dos([fila(5,0),...Array(3).fill(f0)],5,0,0,1e7).at(-1);cerca(m[0],m[1],1e-3)}
{const u=D.una([f0,f0,f0],10,0,true),n=200/K.CASA+.04;cerca(u[1],10*Math.exp(-2*n),1e-9)}
const t0=Date.UTC(2019,3,1)/36e5+25569*24,f=[];let p=0,a=0;for(let i=0;i<24*90;i++){const t=t0+i+1,entra=.15*(p+a)/2,x={t,dia:new Date((t-1-25569*24)*36e5).toISOString().slice(0,10),ventana:0,trampilla:1,...f0,entra:entra+.05};if(i%24===8)p+=12;else{const r=D.dos([x,{...x,entra}],p,a,0,X0)[0];p=r[0];a=r[1]}f.push({...x,gas:{salon:p+.05,comedor:p+.05,cocina:p+.05,desvan:a+.05}})}
const r=D.juzgar(f);assert.ok(r.bajadas.total>=20&&r.bajadas.ajuste>=4&&r.bajadas.juicio>=6,JSON.stringify(r.bajadas));cerca(r.trampilla_m3h/X0,1,.1);assert.equal(r.criterios.D2.estado,'se cumple');assert.equal(r.criterios.D1.estado,'se cumple',String(r.razon));assert.ok(K.juzgar(f.map(x=>({...x,w:5,w2:5,wsalon:5,wfuera:5}))).razon<r.razon-.08,'sin contar lo que entra, sale más despacio de lo calculado')
assert.equal(D.juzgar(f.slice(0,24*6)).criterios.D2.estado,'sin juzgar')
const j=path.join(__dirname,'dos-cajas.json');let dice='sin resultado todavía';if(fs.existsSync(j)){const x=JSON.parse(fs.readFileSync(j));assert.equal(x.origen.sha256,K.ORIGEN.sha256);assert.equal(x.criterios.D1.estado==='se cumple',x.razon>=.85&&x.razon<=1.15&&x.cerca>=.8);assert.equal(x.criterios.D2.estado==='se cumple',x.mejora>=.3);dice='resultado coherente'}
console.log('OK · dos cajas de aire: conserva el gas, recupera la trampilla ('+r.trampilla_m3h.toFixed(0)+' de '+X0+' m³/h) y el gas que vuelve · '+dice)
