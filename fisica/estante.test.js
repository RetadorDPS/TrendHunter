'use strict'
const assert=require('node:assert/strict'),S=require('./estante'),G=9.80665
// Elementos finitos de viga de Timoshenko con muelles de giro en los apoyos. No usa ninguna fórmula de estante.js.
function finitos(E,c,k=0,EG=0,n=20){
  const {vano_m:L,ancho_m:b,grosor_m:h,peso_kg:m,repartido:q}=c,I=b*h**3/12,l=L/n,N=2*(n+1),p=EG?12*E*I/(E/EG*5/6*b*h*l*l):0,e=E*I/(l**3*(1+p)),K=Array.from({length:N},()=>new Float64Array(N+1)),w=m*G/L
  const k4=[[12,6*l,-12,6*l],[6*l,(4+p)*l*l,-6*l,(2-p)*l*l],[-12,-6*l,12,-6*l],[6*l,(2-p)*l*l,-6*l,(4+p)*l*l]]
  for(let i=0;i<n;i++){for(let a=0;a<4;a++)for(let d=0;d<4;d++)K[2*i+a][2*i+d]+=e*k4[a][d];if(q)[w*l/2,w*l*l/12,w*l/2,-w*l*l/12].forEach((f,a)=>K[2*i+a][N]+=f)}
  if(!q)K[n][N]+=m*G;K[1][1]+=k;K[N-1][N-1]+=k;for(const f of [0,N-2]){K[f].fill(0);K[f][f]=1}
  for(let i=0;i<N;i++){let t=i;for(let j=i+1;j<N;j++)if(Math.abs(K[j][i])>Math.abs(K[t][i]))t=j;[K[i],K[t]]=[K[t],K[i]];for(let j=i+1;j<N;j++){const f=K[j][i]/K[i][i];if(f)for(let d=i;d<=N;d++)K[j][d]-=f*K[i][d]}}
  const x=new Float64Array(N);for(let i=N-1;i>=0;i--){let s=K[i][N];for(let j=i+1;j<N;j++)s-=K[i][j]*x[j];x[i]=s/K[i][i]}return Array.from({length:n+1},(_,i)=>x[2*i])
}
let s=20270101;const azar=(a=0,b=1)=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return a+(b-a)*s/2**32},tabla=()=>({vano_m:azar(.5,1.5),ancho_m:azar(.15,.4),grosor_m:azar(.012,.03),peso_kg:azar(5,30),repartido:azar()>.5})
const res={M1:0,forma:0,M2:0,M3:0}
for(let i=0;i<60;i++){const c=tabla(),E=azar(2e9,14e9),I=S.inercia(c.ancho_m,c.grosor_m);for(const r of [0,.3,2,1e9]){const k=r*2*E*I/c.vano_m,y=finitos(E,c,k),d=S.flecha(E,c,r);res.M1=Math.max(res.M1,Math.abs(y[10]/d-1));y.forEach((v,j)=>res.forma=Math.max(res.forma,Math.abs(v/y[10]-S.forma(j/20,c.repartido,r))))}
  const d=S.flecha(E,c);if(d>.0006&&d<c.vano_m/5)res.M2=Math.max(res.M2,Math.abs(S.predecir(c,c,{hundimiento_m:d}).central_m/d-1))}
for(let i=0;i<300;i++){const a=tabla(),b=tabla();if(Math.min(a.vano_m/a.grosor_m,b.vano_m/b.grosor_m)<25)continue;const E=azar(2e9,14e9),d=finitos(E,a,0,16)[10];if(d<.0006||d>a.vano_m/30)continue;res.M3=Math.max(res.M3,Math.abs(S.predecir(a,b,{hundimiento_m:d}).central_m/finitos(E,b,0,16)[10]-1))}
let dentro=0,casos=0,anchura=[];while(casos<500){
  const a=tabla(),cambia=azar(),b={...a,peso_kg:azar(5,30)};if(cambia>.33)b.vano_m=azar(.5,1.5);if(cambia>.66)b.grosor_m=azar(.012,.03);if(Math.min(a.vano_m/a.grosor_m,b.vano_m/b.grosor_m)<25)continue
  const E=azar(2e9,14e9),atornillada=azar()>.5,k=atornillada?10**azar(-2,2)*2*E*S.inercia(a.ancho_m,a.grosor_m)/a.vano_m:0,d=finitos(E,a,k,16)[10];if(d<.002||d>a.vano_m/30)continue
  const err=(c,h,l)=>({...c,grosor_m:c.grosor_m+h,vano_m:c.vano_m+l}),h=azar(-3e-4,3e-4),l=azar(-3e-3,3e-3),p=S.predecir(err(a,h,l),err(b,b.grosor_m===a.grosor_m?h:azar(-3e-4,3e-4),b.vano_m===a.vano_m?l:azar(-3e-3,3e-3)),{hundimiento_m:d+azar(-5e-4,5e-4),atornillada}),v=finitos(E,b,k,16)[10];casos++;if(v>=p.min_m&&v<=p.max_m)dentro++;anchura.push((p.max_m-p.min_m)/v)
}
res.M4=dentro/casos;anchura.sort((a,b)=>a-b);res.anchuraMediana=anchura[250];console.log(JSON.stringify(res))
assert(res.M1<1e-6&&res.forma<1e-6&&res.M2<1e-12&&res.M3<.05&&res.M4>=.95)
const c={vano_m:.8,ancho_m:.25,grosor_m:.018,peso_kg:10};assert.throws(()=>S.predecir(c,c,{hundimiento_m:.0004}),/Mide con más peso/);assert.throws(()=>S.predecir({...c,vano_m:NaN},c,{hundimiento_m:.004}));assert.throws(()=>S.predecir(c,{...c,peso_kg:-1},{hundimiento_m:.004}));assert.equal(S.predecir(c,{...c,vano_m:.3},{hundimiento_m:.004}).avisos.length,1)
console.log('OK · estante: fórmula, forma y 500 intervalos frente a elementos finitos')
