'use strict'
// Qué se ve esta noche desde un lugar. Usa Astros y Geo. Sin pantalla. Criterios en PROTOCOLO_NOCHE.md.
const Noche=(()=>{
  const nodo=typeof module==='object',A=nodo?require('./astros'):Astros,G=nodo?require('./geo'):Geo,rad=Math.PI/180,DIA=864e5
  const ASTROS=['luna','mercurio','venus','marte','jupiter','saturno'],NOMBRE={luna:'Luna',mercurio:'Mercurio',venus:'Venus',marte:'Marte',jupiter:'Júpiter',saturno:'Saturno'},REGLA=Object.freeze({sol:-6,altura:10,refraccion:34/60})
  // Polo norte de Saturno, IAU: ascensión recta 40,589° y declinación 83,537°.
  const POLO=[Math.cos(83.537*rad)*Math.cos(40.589*rad),Math.cos(83.537*rad)*Math.sin(40.589*rad),Math.sin(83.537*rad)]
  const punto=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norma=a=>Math.hypot(a[0],a[1],a[2]),mediodia=(ms,s)=>{const d=s.lon*240000;return Math.floor((ms+d-DIA/2)/DIA)*DIA+DIA/2-d}
  const cielo=(S,c,ms,s)=>A.cielo(S,c,ms,s,G),exceso=(S,c,ms,s)=>{const q=cielo(S,c,ms,s);return q.altura+REGLA.refraccion+q.radio_grados}
  function aspecto(S,c,ms){
    const r=S.aparente(c,ms),d=norma(r),t=ms-d/299792.458*1000,p=S.pos(c,t),q=S.pos('sol',t),s=p.map((v,i)=>q[i]-v),sol=S.aparente('sol',ms)
    const o={distancia_km:d,iluminada:(1-punto(r,s)/d/norma(s))/2,diametro_seg:2*Math.asin(A.RADIO[c]/d)/rad*3600,elongacion:Math.acos(Math.max(-1,Math.min(1,punto(r,sol)/d/norma(sol))))/rad}
    if(c==='saturno')o.anillos=-Math.asin(punto(r,POLO)/d)/rad;return o
  }
  function cruce(f,a,b){let u=f(a);for(let i=0;i<22;i++){const m=(a+b)/2,v=f(m);if((v>=0)===(u>=0)){a=m;u=v}else b=m}return Math.round((a+b)/2)}
  // Primeros cruces de una función con cero desde el mediodía: [subida, bajada].
  function cruces(f,ini,paso=6e5){const r=[null,null];let a=f(ini);for(let t=ini;t<ini+DIA;t+=paso){const b=f(t+paso);if(a<0&&b>=0)r[0]??=cruce(f,t,t+paso);if(a>=0&&b<0)r[1]??=cruce(f,t,t+paso);a=b}return r}
  function astro(S,c,ms,s){
    const ini=mediodia(ms,s),[orto,ocaso]=cruces(t=>exceso(S,c,t,s),ini),ve=t=>Math.min(cielo(S,c,t,s).altura-REGLA.altura,REGLA.sol-cielo(S,'sol',t,s).altura),paso=6e5,tramos=[];let a=ve(ini),abre=a>=0?ini:null
    for(let t=ini;t<ini+DIA;t+=paso){const b=ve(t+paso);if(a<0&&b>=0)abre=cruce(ve,t,t+paso);if(a>=0&&b<0){tramos.push([abre,cruce(ve,t,t+paso)]);abre=null}a=b}if(abre!==null)tramos.push([abre,ini+DIA])
    const v=tramos.sort((x,y)=>y[1]-y[0]-x[1]+x[0])[0]||null;let mejor=null;if(v){for(let i=0;i<=60;i++){const t=v[0]+(v[1]-v[0])*i/60,q=cielo(S,c,t,s);if(!mejor||q.altura>mejor.altura)mejor={ms:Math.round(t),altura:q.altura,azimut:q.azimut}}}
    return {astro:c,nombre:NOMBRE[c],orto,ocaso,ventana:v,mejor,...aspecto(S,c,mejor?mejor.ms:ini+DIA/2)}
  }
  function noche(S,ms,s){const ini=mediodia(ms,s);if(ini<A.DESDE_ms+36e5||ini+DIA>A.HASTA_ms-36e5)throw Error('Solo hay cálculo de 2025 a 2028');const [amanece,anochece]=cruces(t=>cielo(S,'sol',t,s).altura-REGLA.sol,ini);return {inicio:ini,fin:ini+DIA,anochece,amanece,lugar:s,regla:REGLA,astros:ASTROS.map(c=>astro(S,c,ms,s))}}
  // Vista: lado iluminado y eje de los anillos respecto a la vertical del lugar. Ángulos desde arriba hacia la derecha.
  function vista(S,c,ms,s){
    const M=A.giro(ms),p=s.lat*rad,l=s.lon*rad,sen=Math.sin,cos=Math.cos,B=[[-sen(l),cos(l),0],[-sen(p)*cos(l),-sen(p)*sen(l),cos(p)],[cos(p)*cos(l),cos(p)*sen(l),sen(p)]],enu=v=>{const w=A.aplica(M,v);return B.map(b=>punto(b,w))}
    const u=enu(S.aparente(c,ms)),n=norma(u),d=u.map(v=>v/n),der=[d[1],-d[0],0],k=norma(der)||1;der[0]/=k;der[1]/=k;const arr=[der[1]*d[2],-der[0]*d[2],der[0]*d[1]-der[1]*d[0]],ang=v=>Math.atan2(punto(v,der),punto(v,arr))/rad,a=S.pos(c,ms),b=S.pos('sol',ms)
    return {...aspecto(S,c,ms),luz:ang(enu(b.map((v,i)=>v-a[i]))),eje:c==='saturno'?ang(enu(POLO)):0}
  }
  const RUMBO=['norte','nordeste','este','sudeste','sur','sudoeste','oeste','noroeste'],rumbo=a=>RUMBO[Math.round(a/45)%8]
  return Object.freeze({version:'noche-1.0',ASTROS,NOMBRE,REGLA,mediodia,aspecto,cruces,astro,noche,vista,rumbo,exceso})
})()
if(typeof module==='object')module.exports=Noche
