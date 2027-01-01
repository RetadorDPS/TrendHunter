'use strict'
// Georreferencia y Sol. SI y radianes salvo que el nombre diga otra cosa. Sin pantalla ni red.
// Campus: x = este, y = arriba, z = sur. El tiempo civil (UTC) se guarda en milisegundos desde 1970.
const Geo=(()=>{
  const version='fisica/geo 1.0',a=6378137,f=1/298.257223563,b=a*(1-f),e2=f*(2-f),ep2=e2/(1-e2),rad=Math.PI/180
  const exigir=(ok,m)=>{if(!ok)throw Error(m)}
  function sitio(lat,lon,h=0){exigir(Number.isFinite(lat)&&Math.abs(lat)<=90,'Latitud entre −90 y 90');exigir(Number.isFinite(lon)&&Math.abs(lon)<=180,'Longitud entre −180 y 180');exigir(Number.isFinite(h)&&h>-12000,'Altura fuera del dominio');return {lat,lon,h}}
  function aECEF({lat,lon,h}){const p=lat*rad,l=lon*rad,N=a/Math.sqrt(1-e2*Math.sin(p)**2);return [(N+h)*Math.cos(p)*Math.cos(l),(N+h)*Math.cos(p)*Math.sin(l),(N*(1-e2)+h)*Math.sin(p)]}
  function deECEF([x,y,z]){
    const r=Math.hypot(x,y);exigir(Math.hypot(r,z)>1e6,'Punto demasiado cerca del centro')
    if(r<1e-9)return {lat:Math.sign(z)*90,lon:0,h:Math.abs(z)-b}
    let u=Math.atan2(z*a,r*b),p=0 // Bowring iterado sobre la latitud reducida.
    for(let i=0;i<8;i++){p=Math.atan2(z+ep2*b*Math.sin(u)**3,r-e2*a*Math.cos(u)**3);const n=Math.atan2((1-f)*Math.sin(p),Math.cos(p));if(Math.abs(n-u)<1e-15)break;u=n}
    const N=a/Math.sqrt(1-e2*Math.sin(p)**2),h=Math.abs(p)<Math.PI/4?r/Math.cos(p)-N:z/Math.sin(p)-N*(1-e2)
    return {lat:p/rad,lon:Math.atan2(y,x)/rad,h}
  }
  const base=({lat,lon})=>{const p=lat*rad,l=lon*rad,s=Math.sin,c=Math.cos;return [[-s(l),c(l),0],[-s(p)*c(l),-s(p)*s(l),c(p)],[c(p)*c(l),c(p)*s(l),s(p)]]}
  function aENU(punto,origen){const o=aECEF(origen),d=punto.map((v,i)=>v-o[i]);return base(origen).map(q=>q[0]*d[0]+q[1]*d[1]+q[2]*d[2])}
  function deENU(enu,origen){const o=aECEF(origen),B=base(origen);return o.map((v,i)=>v+B[0][i]*enu[0]+B[1][i]*enu[1]+B[2][i]*enu[2])}
  const aCampus=([e,n,u])=>[e,u,-n],deCampus=([x,y,z])=>[x,-z,y]
  const juliano=ms=>ms/86400000+2440587.5
  const grados=v=>((v%360)+360)%360
  // Posición aparente del centro del Sol. Serie corta de Meeus, cap. 25. Válida aquí de 1950 a 2100.
  function sol(ms,s){
    exigir(Number.isFinite(ms)&&ms>=Date.UTC(1950,0,1)&&ms<Date.UTC(2101,0,1),'Fecha entre 1950 y 2100')
    const JD=juliano(ms),d=JD-2451545,T=(d+69/86400)/36525 // TT−UTC ≈ 69 s, supuesto constante.
    const L=280.46646+T*(36000.76983+T*.0003032),M=(357.52911+T*(35999.05029-T*.0001537))*rad
    const C=(1.914602-T*(.004817+T*.000014))*Math.sin(M)+(.019993-T*.000101)*Math.sin(2*M)+.000289*Math.sin(3*M)
    const O=(125.04-1934.136*T)*rad,lam=(L+C-.00569-.00478*Math.sin(O))*rad,ec=.016708634-T*(.000042037+T*.0000001267)
    const eps=(23.4392911-T*(.0130042+T*1.64e-7)+.00256*Math.cos(O))*rad
    const ra=Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam)),dec=Math.asin(Math.sin(eps)*Math.sin(lam))
    const Tu=d/36525,gmst=280.46061837+360.98564736629*d+Tu*Tu*(.000387933-Tu/38710000)-.00478*Math.sin(O)*Math.cos(eps)
    const H=(grados(gmst+s.lon)*rad)-ra,p=s.lat*rad
    const e=-Math.cos(dec)*Math.sin(H),n=Math.cos(p)*Math.sin(dec)-Math.sin(p)*Math.cos(dec)*Math.cos(H),u=Math.sin(p)*Math.sin(dec)+Math.cos(p)*Math.cos(dec)*Math.cos(H)
    return {altura:Math.asin(Math.max(-1,Math.min(1,u)))/rad,azimut:grados(Math.atan2(e,n)/rad),enu:[e,n,u],declinacion:dec/rad,distancia_ua:1.000001018*(1-ec*ec)/(1+ec*Math.cos(M+C*rad))}
  }
  // Orto y ocaso: borde superior con refracción media, altura del centro −0,833°. Relieve no incluido.
  const HORIZONTE=-.833
  function dia(ms,s){
    const medio=Math.floor((ms+s.lon*240000)/86400000)*86400000-s.lon*240000,g=t=>sol(t,s).altura-HORIZONTE,r={inicio:medio,orto:null,ocaso:null,maxima:-90}
    const paso=600000;let previo=g(medio),luz=0
    for(let t=medio+paso;t<=medio+86400000;t+=paso){const v=g(t);r.maxima=Math.max(r.maxima,v+HORIZONTE)
      if((previo>0)!==(v>0)){let x=t-paso,y=t;for(let i=0;i<30;i++){const m=(x+y)/2;if((g(m)>0)===(previo>0))x=m;else y=m}
        const c=(x+y)/2;if(v>0)r.orto=c;else r.ocaso=c;luz+=v>0?t-c:c-(t-paso)}
      else if(v>0)luz+=paso
      previo=v}
    r.luz_h=luz/3600000;r.tipo=r.luz_h>=24-1e-9?'sol de medianoche':r.luz_h===0?'noche polar':'normal';return r
  }
  // ESTIMACIÓN con cielo despejado, sin nubes ni aerosoles locales. No es una medición.
  function irradiancia(altura,distancia=1){
    if(altura<=0)return {directa:0,difusa:0,global:0}
    const z=90-altura,m=1/(Math.cos(z*rad)+.50572*Math.pow(96.07995-z,-1.6364)),directa=1361/(distancia*distancia)*Math.pow(.7,Math.pow(m,.678)),difusa=.1*directa
    return {directa,difusa,global:directa*Math.sin(altura*rad)+difusa}
  }
  // Inclinación respecto a la horizontal y azimut hacia el que mira el panel, en grados.
  function enPanel(pos,inclinacion,azimut){const I=irradiancia(pos.altura,pos.distancia_ua),i=inclinacion*rad,z=azimut*rad,n=[Math.sin(i)*Math.sin(z),Math.sin(i)*Math.cos(z),Math.cos(i)]
    return I.directa*Math.max(0,pos.enu[0]*n[0]+pos.enu[1]*n[1]+pos.enu[2]*n[2])+I.difusa*(1+Math.cos(i))/2}
  // Reloj simulado: acumula segundos simulados sin depender del ritmo de dibujo.
  function reloj(ms,ritmo=1){let t=ms,r=ritmo,on=true;return {avanzar(dt_s){exigir(dt_s>=0,'El reloj no retrocede');if(on)t+=dt_s*1000*r;return t},poner(v){exigir(Number.isFinite(v),'Fecha no válida');t=v},ritmo(v){exigir(v>=0,'Ritmo negativo');r=v},pausa(v){on=!v},get ms(){return t},get ritmoActual(){return on?r:0}}}
  return {version,a,f,b,e2,sitio,aECEF,deECEF,aENU,deENU,aCampus,deCampus,juliano,sol,dia,irradiancia,enPanel,reloj,HORIZONTE}
})()
if(typeof module!=='undefined')module.exports=Geo
