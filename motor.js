'use strict';
// Modelo educativo 1D. SI. Empuje constante durante el consumo.
function vuelo(p,dt=0.02){
  const {seca,carga,flujo,empuje,cdA,rho}=p;
  if (![seca,carga,flujo,empuje,cdA,rho,dt].every(Number.isFinite) ||
      seca<=0 || carga<0 || flujo<=0 || empuje<0 || cdA<0 || rho<0 ||
      dt<0.001 || dt>0.1) throw Error('Parámetros fuera del dominio');
  const g=9.81, fin=carga/flujo, serie=[];
  let h=0,v=0,t=0,salio=false,max=0;
  for(let i=0;i<200000;i++){
    const combustible=Math.max(0,carga-flujo*t);
    if(i%10===0)serie.push({t,h,v,combustible});
    const motor=t<fin, paso=motor?Math.min(dt,fin-t):dt;
    const masa=seca+(motor?Math.max(0,combustible-flujo*paso/2):0);
    const aire=rho*Math.exp(-h/8500);
    const a=((motor?empuje:0)-0.5*aire*cdA*v*Math.abs(v))/masa-g;
    const nueva=v+a*paso;
    if(!salio && nueva<=0 && !motor)
      return {estado:'Sin despegue',max,t,serie};
    if(salio && nueva<=0){
      const d=-v/a;
      max=h+v*d/2;
      serie.push({t:t+d,h:max,v:0,combustible:Math.max(0,carga-flujo*(t+d))});
      return {estado:'Apogeo',max,t:t+d,serie};
    }
    if(nueva>0){salio=true;h+=(v+nueva)*paso/2;v=nueva;}
    t=motor&&paso===fin-t?fin:t+paso;
    if(!Number.isFinite(h)||h>10000)throw Error('Fuera del límite didáctico de 10 km');
  }
  throw Error('Presupuesto de cálculo agotado');
}
function estudio(carga=2){
  const base={seca:10,carga,flujo:0.5,empuje:180,cdA:0.08,rho:1.225};
  return [base,{...base,rho:0},{...base,empuje:80}].map((p,i)=>{
    const r=vuelo(p),control=vuelo(p,0.01);
    return {nombre:['Con aire','Vacío ideal','Empuje bajo'][i],p,...r,
      diferencia_m:Math.abs(r.max-control.max),coincide:r.estado===control.estado};
  });
}
if(typeof module!=='undefined')module.exports={vuelo,estudio};
