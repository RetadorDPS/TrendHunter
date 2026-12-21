const assert=require('node:assert/strict');
const {vuelo,estudio}=require('./motor');
for(const c of [1,2,3,4]){
 const [a,b,z]=estudio(c);
 assert(a.max>0 && a.max<b.max);
 assert.equal(z.estado,'Sin despegue');
 for(const r of [a,b,z]){
   assert(r.coincide && r.diferencia_m<0.2);
   assert(r.serie.every(x=>x.combustible>=0 && x.h>=0));
 }
 const {seca,flujo,empuje}=b.p, T=c/flujo,M=seca+c,k=empuje/flujo;
 const v=k*Math.log(M/seca)-9.81*T;
 const exacta=k*(T-seca/flujo*Math.log(M/seca))-9.81*T*T/2+v*v/(2*9.81);
 assert(Math.abs(exacta-b.max)<0.001);
 assert.equal(vuelo({...a.p,carga:0}).max,0);
 assert.throws(()=>vuelo({...a.p,flujo:0}));
}
console.log(estudio().map(r=>[r.nombre,r.max,r.diferencia_m]));
