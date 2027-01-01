'use strict'
// Hundimiento de una tabla: una medida da la rigidez y la rigidez predice el resto. Sin pantalla. Criterios en PROTOCOLO_ESTANTE.md.
const Estante=(()=>{
  const G=9.80665,TOL=Object.freeze({hundimiento_m:.0005,grosor_m:.0003,vano_m:.003}),ESBELTA=25
  const inercia=(b,h)=>b*h**3/12
  // f: parte del momento de empotramiento que llega a los apoyos, 0 libre y 1 empotrada. r = k·L/(2·E·I).
  const sujecion=r=>r===Infinity?1:r/(1+r)
  const flecha=(E,{vano_m:L,ancho_m:b,grosor_m:h,peso_kg:m,repartido:q},r=0)=>{const F=m*G,c=F*L**3/(E*inercia(b,h));return q?5*c/384*(1-.8*sujecion(r)):c/48*(1-.75*sujecion(r))}
  // Forma de la tabla, 0 en los apoyos y 1 en el centro. x de 0 a 1.
  function forma(x,repartido,r=0){const s=sujecion(r),u=Math.min(x,1-x),y=repartido?16/5*(u-2*u**3+u**4):3*u-4*u**3,m=repartido?.8:.75;return (y-m*s*4*u*(1-u))/(1-m*s)}
  function valida(c,n){
    for(const [k,a,b,t] of [['vano_m',.1,4,'El vano'],['ancho_m',.03,1.5,'El ancho'],['grosor_m',.003,.1,'El grosor'],['peso_kg',.05,500,'El peso']])if(!(c[k]>=a&&c[k]<=b))throw Error(t+(n?' nuevo':'')+' está fuera de lo que admite el cálculo')
    return {...c,repartido:!!c.repartido}
  }
  function rigidez(c,d,r=0){return flecha(1,c,r)/d}
  const igualApoyo=(a,b)=>a.vano_m===b.vano_m&&a.grosor_m===b.grosor_m&&a.ancho_m===b.ancho_m&&a.repartido===b.repartido
  function predecir(medida,nueva,{hundimiento_m:d,atornillada=false,tol={}}){
    const a=valida(medida),b=valida(nueva,true),t={...TOL,...tol};if(!(d>0&&d<a.vano_m/5))throw Error('El hundimiento medido no es válido');if(d<=t.hundimiento_m)throw Error('Se hunde menos que el error de la regla. Mide con más peso.')
    const mismo=(k)=>a[k]===b[k],E0=rigidez(a,d),central=flecha(E0,b),R=atornillada&&!igualApoyo(a,b)?[0,...Array.from({length:61},(_,i)=>10**(-3+i/10)),Infinity]:[0];let min=Infinity,max=0
    // La sujeción k es del apoyo: no cambia al cambiar la tabla. El error de grosor y vano es el mismo si la pieza es la misma.
    const signos=(k)=>mismo(k)?[[-1,-1],[1,1]]:[[-1,-1],[-1,1],[1,-1],[1,1]]
    for(const r of R)for(const sd of [-1,1])for(const [h1,h2] of signos('grosor_m'))for(const [l1,l2] of signos('vano_m')){
      const A={...a,grosor_m:a.grosor_m+h1*t.grosor_m,vano_m:a.vano_m+l1*t.vano_m},B={...b,grosor_m:b.grosor_m+h2*t.grosor_m,vano_m:b.vano_m+l2*t.vano_m},E=rigidez(A,d+sd*t.hundimiento_m,r),r2=r===Infinity?r:r*B.vano_m/A.vano_m*inercia(A.ancho_m,A.grosor_m)/inercia(B.ancho_m,B.grosor_m),v=flecha(E,B,r2);min=Math.min(min,v);max=Math.max(max,v)}
    const avisos=[];for(const [c,n] of [[a,'medida'],[b,'nueva']])if(c.vano_m/c.grosor_m<ESBELTA)avisos.push('La tabla '+n+' es corta para su grosor: se hundirá algo más de lo calculado.')
    if(d>a.vano_m/30||max>b.vano_m/30)avisos.push('Es un hundimiento muy grande: el cálculo deja de valer y la tabla podría romperse.')
    return {central_m:atornillada&&R.length>1?(min+max)/2:central,min_m:min,max_m:max,rigidez_Pa:E0,avisos}
  }
  return Object.freeze({version:'estante-1.0',TOL,ESBELTA,inercia,flecha,forma,rigidez,predecir})
})()
if(typeof module==='object')module.exports=Estante
