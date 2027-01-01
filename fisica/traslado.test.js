'use strict'
const assert=require('node:assert/strict'),T=require('./traslado'),S=T.SUPUESTOS,G=9.80665
// T1. Forma cerrada frente a integral numérica.
for(const [z0,p] of [[2,2],[1.4,0],[5.1,2.1]]){let s=0;const n=20000,h=T.H/n;for(let i=0;i<n;i++){const z=z0+h*(i+.5);s+=.5*S.rho*S.Cd*S.D*(z/10)**(2*S.alfa)*(z-p)*h}assert(Math.abs(s/T.momento1(z0,p)-1)<1e-6)}
// T2. La racha límite devuelve el margen pedido.
for(const brazos of [true,false])for(const rel of [T.ALTA,T.VIAJE])for(const f of [1,1.5]){const q={rel,brazos,suelo:0};assert(Math.abs(T.margen(q,T.limite(q,f))-f)<1e-9)}
// T3. Bloque que pivota sobre su borde, integrado en el tiempo. Solo viento constante.
{const d=S.apoyo,z=T.zCM,m=T.masa,I=m*(d*d+z*z)*1.3,gira=M=>{let a=0,w=0;const dt=.002;for(let i=0;i<20/dt&&a<1;i++){const c=M-m*G*(d*Math.cos(a)-z*Math.sin(a));w+=c/I*dt;if(a<=0&&w<0)w=0;a=Math.max(0,a+w*dt)}return a}
  const M=m*G*d;assert(gira(M*1.02)>=1);assert.equal(gira(M*.98),0)
  const s0={...S,frenada:0,inclinacion:0},q={rel:2,brazos:false},v=T.limite(q,1,s0);assert(Math.abs(T.cargas(q,s0).viento1*v*v/M-1)<1e-12)}
// T4. Recorrido continuo y dentro de las velocidades fijadas.
const P=T.planificar();{let a=T.estado(P,0),L=0;for(let t=.5;t<=P.duracion;t+=.5){const b=T.estado(P,t),d=Math.hypot(b.x-a.x,b.z-a.z),y=b.vehiculo.map((v,i)=>v-a.vehiculo[i]);assert(d<=.8*.5+1e-9&&b.v<=.8+1e-9);assert(Math.hypot(...y)<=.45,[t,y].join());assert(Math.abs(b.rel-a.rel)<=.0101);assert(Math.abs(b.camino-a.camino-d)<1e-6||b.indice!==a.indice);L+=d;a=b}
  const suma=P.etapas.reduce((s,e)=>s+e.avance,0);assert(Math.abs(L-suma)<.05);assert.deepEqual(T.estado(P,1e9).vehiculo,[330,T.MESA,-70]);assert.deepEqual(T.estado(P,0).vehiculo,[0,2,0])}
// Casos límite: sin viento se sostiene, más viento reduce el margen y las entradas no cambian los supuestos.
assert(T.margen({rel:3,brazos:false},0)>1.5);assert(T.margen({rel:3},30)<T.margen({rel:3},10));assert(T.limite({rel:3},1)>T.limite({rel:3},1.5))
const k=v=>+(v*3.6).toFixed(1),alta={rel:T.ALTA},baja={rel:T.VIAJE},H={sinBrazos:k(T.limite({rel:T.VIAJE,brazos:false})),sinBrazosAlta:k(T.limite({rel:T.ALTA,brazos:false})),conBrazosAlta:k(T.limite(alta)),conBrazos:k(T.limite(baja)),rampa:k(T.limite({suelo:2.1,rel:3}))}
H.mejora=+((T.limite(baja)/T.limite(alta)-1)*100).toFixed(1);H.Cd=[.5,1.2].map(Cd=>k(T.limite(baja,1.5,{...S,Cd})));H.CdSin=[.5,1.2].map(Cd=>k(T.limite({...baja,brazos:false},1.5,{...S,Cd})))
module.exports=H
if(require.main===module)console.log('OK · traslado: momentos, límite, bloque que pivota y recorrido. Racha límite en km/h con margen 1,5: '+JSON.stringify(H)+'. Vehículo '+T.masa+' kg, centro a '+T.zCM.toFixed(2)+' m, '+Math.round(P.duracion/60)+' min, '+P.viaje.toFixed(0)+' m cargado')
