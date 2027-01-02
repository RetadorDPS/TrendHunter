'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),V=require('./modelo'),J=require('./juicio'),K=require('../mundo/compilar'),cerca=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<=e*Math.abs(b),a+' ≠ '+b)
// El ejemplo de la misión, el reposo y los dos extremos de la relatividad.
{const q=V.calcular({}).resumen;cerca(q.cinetica_J,4.5e18,.01);cerca(q.aniosDeCentral,142,.01);cerca(q.anios,425,.01);const z=V.calcular({velocidad_pct_c:0});assert.equal(z.resumen.cinetica_J,0);assert.equal(z.resumen.anios,null);assert.ok(V.comprobar(z))}
cerca(V.cinetica(1,1e-7),V.clasica(1,1e-7),1e-12);cerca(V.cinetica(2,.6),2*V.C**2*.25);cerca(V.calcular({velocidad_pct_c:80}).resumen.aniosABordo,V.calcular({velocidad_pct_c:80}).resumen.anios*.6)
// Frenar dobla el mínimo; las pérdidas lo dividen; el presupuesto puede no alcanzar.
{const a=V.calcular({}).resumen.minima_J;cerca(V.calcular({frena:1}).resumen.minima_J,2*a);cerca(V.calcular({perdidas_pct:75}).resumen.minima_J,4*a);assert.equal(V.calcular({energia_kWh:1e9}).presupuesto.alcanza,false);assert.equal(V.calcular({energia_kWh:1e13}).presupuesto.alcanza,true)}
// Ocho veces más potencia por kilo, la mitad de tiempo. Ocho veces más lejos del Sol al salir, la mitad de velocidad.
cerca(V.suelo({W_kg:800}).anios*2,V.suelo({W_kg:100}).anios);cerca(V.conSol({sale_UA:8}).velocidad_m_s*2,V.conSol().velocidad_m_s)
for(const d of V.DESTINOS)for(const v of [.01,1,50,99])assert.ok(V.comprobar(JSON.parse(JSON.stringify(V.calcular({destino:d.id,velocidad_pct_c:v,frena:1,perdidas_pct:30,energia_kWh:1e10})))))
for(const o of [{velocidad_pct_c:100},{velocidad_pct_c:-1},{masa_kg:0},{masa_kg:NaN},{destino:'andromeda'},{frena:.5},{otra:1}])assert.throws(()=>V.calcular(o));assert.throws(()=>V.suelo({W_kg:1e7}),/dominio/);assert.throws(()=>V.conSol({sale_UA:.01}))
for(const f of [r=>{r.resumen.minima_J/=2},r=>{r.resumen.anios-=10},r=>{r.rotulo='Plan'},r=>{r.unidades.anios='día'}]){const r=JSON.parse(JSON.stringify(V.calcular({})));f(r);assert.throws(()=>V.comprobar(r))}
{const j=JSON.parse(fs.readFileSync(path.join(__dirname,'viaje.json'))),v=J.juzgar();assert.ok(v.control.bien);for(const k in j.criterios){assert.equal(v.criterios[k].estado,j.criterios[k].estado);cerca(v.criterios[k].valor,j.criterios[k].valor,1e-4)}}
assert.equal(fs.readFileSync(path.join(__dirname,'../mundo/viaje.js'),'utf8'),K.viaje,'recompilar viaje.js');assert.deepEqual(new Function(K.viaje+';return ViajeGenesis')().calcular({}),V.calcular({}))
console.log('OK · viaje: ejemplo de la misión, relatividad en sus extremos, fórmulas contra dos sumas paso a paso y contraste reproducido')
