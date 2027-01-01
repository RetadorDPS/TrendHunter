'use strict'
// Sol, Tierra, Luna y planetas interiores y gigantes como masas puntuales newtonianas. Sin pantalla.
// Ejes ICRF, baricentro del sistema solar, km, km/s y segundos TDB. Criterios en PROTOCOLO_ASTROS.md.
const Astros=(()=>{
  const version='astros-1.0',C=299792.458,DESFASE_ms=69184 // TDB − UTC supuesto constante
  const EPOCA_ms=Date.UTC(2027,0,1)-DESFASE_ms,DESDE_ms=Date.UTC(2025,0,1),HASTA_ms=Date.UTC(2029,0,1)
  const RADIO={sol:695700,mercurio:2439.7,venus:6051.8,tierra:6378.137,luna:1737.4,marte:3396.2,jupiter:71492,saturno:60268}
  // Estado de JPL DE421 en 2027-01-01 00:00 TDB. GM, posición y velocidad. Generado por referencia_astros.py.
  const INICIAL={
    sol:[132712440041.93938,-105531.20904326328,-673674.4239647985,-278559.49841914186,0.009666910548537739,0.005374055443128779,0.0020998814141167245],
    mercurio:[22031.78000000002,10163120.526906505,-60049057.20444317,-33061410.983875725,38.39887061156091,10.097563370694148,1.4148616562836986],
    venus:[324858.59200000006,-84083651.83732273,58365638.14364089,31600745.140686378,-21.933899090088815,-25.649541496147556,-10.153741621088832],
    tierra:[398600.435436096,-25511681.96958967,132268805.72809844,57349737.65799163,-29.820153539888615,-4.809215133150254,-2.084151466152234],
    luna:[4902.800066163796,-25867548.47087462,132134430.1065576,57257158.65611427,-29.460423263864257,-5.646303094616835,-2.496222723679192],
    marte:[42828.37521400002,-153350142.32894447,173037580.98707795,83531712.94327274,-18.040835229451925,-12.004993316813302,-5.0199862641133075],
    jupiter:[126712764.8000002,-597203009.0602881,480812441.18197197,220634070.27290627,-8.819676753375077,-8.5049048055887,-3.430706775337597],
    saturno:[37940585.2,1364334754.3056977,334383143.56503934,79351743.80629095,-2.854216106498963,8.602155539466334,3.6760273392386416]}
  const NOMBRES=Object.keys(INICIAL),N=NOMBRES.length,GM=Float64Array.from(NOMBRES,n=>INICIAL[n][0]),IND=Object.fromEntries(NOMBRES.map((n,i)=>[n,i]))
  function acelera(x,a){
    a.fill(0)
    for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const p=3*i,q=3*j,dx=x[q]-x[p],dy=x[q+1]-x[p+1],dz=x[q+2]-x[p+2],r2=dx*dx+dy*dy+dz*dz,k=1/(r2*Math.sqrt(r2)),u=GM[j]*k,v=GM[i]*k
      a[p]+=u*dx;a[p+1]+=u*dy;a[p+2]+=u*dz;a[q]-=v*dx;a[q+1]-=v*dy;a[q+2]-=v*dz}
  }
  const M=3*N
  function paso(x,v,h,t){
    const {a1,a2,a3,a4,x2,x3,x4,v2,v3,v4}=t;acelera(x,a1)
    for(let i=0;i<M;i++){x2[i]=x[i]+h/2*v[i];v2[i]=v[i]+h/2*a1[i]}acelera(x2,a2)
    for(let i=0;i<M;i++){x3[i]=x[i]+h/2*v2[i];v3[i]=v[i]+h/2*a2[i]}acelera(x3,a3)
    for(let i=0;i<M;i++){x4[i]=x[i]+h*v3[i];v4[i]=v[i]+h*a3[i]}acelera(x4,a4)
    for(let i=0;i<M;i++){x[i]+=h/6*(v[i]+2*v2[i]+2*v3[i]+v4[i]);v[i]+=h/6*(a1[i]+2*a2[i]+2*a3[i]+a4[i])}
  }
  function invariantes(x,v){
    let K=0,U=0;const L=[0,0,0];for(let i=0;i<N;i++){const p=3*i,m=GM[i],[a,b,c]=x.subarray(p,p+3),[d,e,f]=v.subarray(p,p+3);K+=m*(d*d+e*e+f*f)/2;L[0]+=m*(b*f-c*e);L[1]+=m*(c*d-a*f);L[2]+=m*(a*e-b*d);for(let j=i+1;j<N;j++)U-=m*GM[j]/Math.hypot(x[3*j]-a,x[3*j+1]-b,x[3*j+2]-c)}
    return {energia:K+U,momento:L}
  }
  // Integra hacia atrás y hacia delante desde la época y guarda un estado cada 6 h.
  function crear({paso_s=3600,guardar_s=21600,desde=DESDE_ms,hasta=HASTA_ms}={}){
    if(!(paso_s>0&&Number.isInteger(guardar_s/paso_s)))throw Error('El paso debe dividir el intervalo guardado')
    const na=Math.ceil((EPOCA_ms-desde)/1000/guardar_s)+1,nd=Math.ceil((hasta-EPOCA_ms)/1000/guardar_s)+1,total=na+nd+1,X=new Float64Array(total*M),V=new Float64Array(total*M),t={};for(const k of ['a1','a2','a3','a4','x2','x3','x4','v2','v3','v4'])t[k]=new Float64Array(M)
    for(const [s,n] of [[-1,na],[1,nd]]){
      const x=new Float64Array(M),v=new Float64Array(M);NOMBRES.forEach((c,i)=>{x.set(INICIAL[c].slice(1,4),3*i);v.set(INICIAL[c].slice(4,7),3*i)});X.set(x,na*M);V.set(v,na*M)
      for(let k=1;k<=n;k++){for(let j=0;j<guardar_s/paso_s;j++)paso(x,v,s*paso_s,t);X.set(x,(na+s*k)*M);V.set(v,(na+s*k)*M)}
    }
    // Posición por interpolación cúbica de Hermite.
    function pos(c,ms){
      const q=(ms-EPOCA_ms)/1000/guardar_s+na,k=Math.floor(q);if(!(k>=0&&k<total-1))throw Error('Fecha fuera de 2025–2028');const f=q-k,o=k*M+3*IND[c],b=o+M,h=guardar_s,f2=f*f,f3=f2*f,r=[0,0,0]
      for(let i=0;i<3;i++)r[i]=(2*f3-3*f2+1)*X[o+i]+(f3-2*f2+f)*h*V[o+i]+(3*f2-2*f3)*X[b+i]+(f3-f2)*h*V[b+i];return r
    }
    const resta=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],largo=a=>Math.hypot(a[0],a[1],a[2])
    const desdeTierra=(c,ms)=>resta(pos(c,ms),pos('tierra',ms))
    // Como se ve desde el centro de la Tierra: la luz tarda en llegar.
    function aparente(c,ms){const t=pos('tierra',ms);let r=resta(pos(c,ms),t);for(let i=0;i<3;i++)r=resta(pos(c,ms-largo(r)/C*1000),t);return r}
    return {version,pos,desdeTierra,aparente,conserva:()=>{const e=i=>invariantes(X.subarray(i*M,(i+1)*M),V.subarray(i*M,(i+1)*M)),a=e(na);let dE=0,dL=0;const L0=Math.hypot(...a.momento);for(let i=0;i<total;i+=20){const b=e(i);dE=Math.max(dE,Math.abs(b.energia/a.energia-1));dL=Math.max(dL,Math.hypot(...b.momento.map((v,j)=>v-a.momento[j]))/L0)}return {energia:dE,momento:dL}}}
  }
  // --- Eclipses por geometría de sombras, con el tiempo de la luz.
  const punto=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norma=a=>Math.hypot(a[0],a[1],a[2])
  function sombra(S,ms,tipo){
    let m,s;if(tipo==='sol'){m=S.aparente('luna',ms);s=S.aparente('sol',ms)}else{const t=ms-norma(S.desdeTierra('luna',ms))/C*1000,a=S.pos('luna',ms),b=S.pos('tierra',t);m=[a[0]-b[0],a[1]-b[1],a[2]-b[2]];s=S.aparente('sol',t)}
    const e=tipo==='sol'?[m[0]-s[0],m[1]-s[1],m[2]-s[2]]:s.map(v=>-v),n=norma(e);for(let i=0;i<3;i++)e[i]/=n;const d=punto(m,e),q=m.map((v,i)=>v-e[i]*d);return {m,s,e,d,q,x:norma(q)}
  }
  function clasificar(g,tipo){
    const {tierra:T,luna:L,sol:R}=RADIO
    if(tipo==='sol'){const D=norma([g.m[0]-g.s[0],g.m[1]-g.s[1],g.m[2]-g.s[2]]),z=-g.d;if(g.x>T+L+z*(R+L)/D)return null;if(g.x>=T*.9972)return 'parcial';return L-(z-Math.sqrt(T*T-g.x*g.x))*(R-L)/D>0?'total':'anular'}
    const D=norma(g.s),z=g.d,u=(T-z*(R-T)/D)*1.01,p=(T+z*(R+T)/D)*1.01;return g.x>p+L?null:g.x<u-L?'total':g.x<u+L?'parcial':'penumbral'
  }
  const POLO=[0,-.3977771559319137,.9174820620691818] // polo de la eclíptica J2000
  // Ángulo entre el Sol y la Luna medido sobre la eclíptica: 0 en luna nueva, ±π en llena.
  function elongacion(S,ms){const m=S.desdeTierra('luna',ms),s=S.desdeTierra('sol',ms),c=[s[1]*m[2]-s[2]*m[1],s[2]*m[0]-s[0]*m[2],s[0]*m[1]-s[1]*m[0]];return Math.atan2(punto(c,POLO),punto(s,m)-punto(s,POLO)*punto(m,POLO))}
  function eclipses(S,desde=DESDE_ms,hasta=HASTA_ms){
    const l=[],dia=864e5;for(const tipo of ['sol','luna']){const f=ms=>{const e=elongacion(S,ms);return tipo==='sol'?e:e>0?e-Math.PI:e+Math.PI};let a=f(desde)
      for(let t=desde;t<hasta;t+=dia){const b=f(t+dia);if(a<0&&b>=0&&b-a<1){let u=t-.6*dia,v=t+1.6*dia;const g=(Math.sqrt(5)-1)/2;while(v-u>50){const p=v-g*(v-u),q=u+g*(v-u);if(sombra(S,p,tipo).x<sombra(S,q,tipo).x)v=q;else u=p}const ms=(u+v)/2,s=sombra(S,ms,tipo),clase=clasificar(s,tipo);if(clase&&ms>=desde&&ms<=hasta)l.push({tipo,clase,ms,gamma:s.x/RADIO.tierra,...(tipo==='sol'&&clase!=='parcial'?{lugar:tocaTierra(s,ms)}:{})})}a=b}}
    return l.sort((a,b)=>a.ms-b.ms)
  }
  // --- Orientación de la Tierra: precesión IAU 1976 y giro medio. Sin nutación ni movimiento del polo.
  function giro(ms){ // matriz de ICRF a ejes terrestres, por filas
    const T=((ms+DESFASE_ms)/864e5+2440587.5-2451545)/36525,s=Math.PI/648000,z1=(2306.2181*T+.30188*T*T)*s,z2=(2306.2181*T+1.09468*T*T)*s,th=(2004.3109*T-.42665*T*T)*s,c=Math.cos,n=Math.sin
    const P=[[c(z2)*c(th)*c(z1)-n(z2)*n(z1),-c(z2)*c(th)*n(z1)-n(z2)*c(z1),-c(z2)*n(th)],[n(z2)*c(th)*c(z1)+c(z2)*n(z1),-n(z2)*c(th)*n(z1)+c(z2)*c(z1),-n(z2)*n(th)],[n(th)*c(z1),-n(th)*n(z1),c(th)]]
    const d=ms/864e5+2440587.5-2451545,u=d/36525,g=((280.46061837+360.98564736629*d+.000387933*u*u)%360)*Math.PI/180,a=c(g),b=n(g);return [[0,1,2].map(i=>a*P[0][i]+b*P[1][i]),[0,1,2].map(i=>-b*P[0][i]+a*P[1][i]),P[2]]
  }
  const aplica=(R,v)=>R.map(f=>punto(f,v)),deshace=(R,v)=>[0,1,2].map(i=>R[0][i]*v[0]+R[1][i]*v[1]+R[2][i]*v[2])
  // Punto de la Tierra que toca el eje de la sombra. Latitud geodésica sobre el elipsoide.
  function tocaTierra(g,ms){const R=giro(ms),k=1/.9966471893,o=aplica(R,g.m),e=aplica(R,g.e);o[2]*=k;e[2]*=k;const a=punto(e,e),b=punto(o,e),c=punto(o,o)-RADIO.tierra**2,d=b*b-a*c;if(d<0)return null;const t=(-b-Math.sqrt(d))/a,p=o.map((v,i)=>v+e[i]*t);return {lat:Math.atan2(p[2]*k,Math.hypot(p[0],p[1]))*180/Math.PI,lon:Math.atan2(p[1],p[0])*180/Math.PI}}
  // Altura y azimut desde un lugar, con paralaje. Lugar: {lat, lon} en grados y h en metros.
  function cielo(S,cuerpo,ms,sitio,Geo){const o=Geo.aECEF(sitio).map(v=>v/1000),v=aplica(giro(ms),S.aparente(cuerpo,ms)),[e,n,u]=Geo.aENU([v[0]*1000,v[1]*1000,v[2]*1000],sitio),r=Math.hypot(e,n,u);return {altura:Math.asin(u/r)*180/Math.PI,azimut:(Math.atan2(e,n)*180/Math.PI+360)%360,distancia_km:r/1000,radio_grados:Math.asin(RADIO[cuerpo]/(r/1000))*180/Math.PI,o}}
  // Fracción iluminada y nombre de la fase vista desde la Tierra.
  function fase(S,ms){const m=S.desdeTierra('luna',ms),s=S.desdeTierra('sol',ms),a=m.map((v,i)=>s[i]-v),i=Math.acos(Math.max(-1,Math.min(1,-punto(m,a)/norma(m)/norma(a)))),e=elongacion(S,ms),g=(e*180/Math.PI+360)%360;return {iluminada:(1+Math.cos(i))/2,elongacion:g,nombre:g<7||g>353?'Luna nueva':g<83?'Creciente':g<97?'Cuarto creciente':g<173?'Gibosa creciente':g<187?'Luna llena':g<263?'Gibosa menguante':g<277?'Cuarto menguante':'Menguante'}}
  // Fracción del disco solar tapada: radios angulares a (Sol) y b (Luna) y separación c, en radianes.
  function tapado(a,b,c){if(c>=a+b)return 0;if(c<=b-a)return 1;if(c<=a-b)return b*b/(a*a);const x=Math.acos((c*c+a*a-b*b)/(2*c*a)),y=Math.acos((c*c+b*b-a*a)/(2*c*b));return (a*a*x+b*b*y-Math.sqrt((-c+a+b)*(c+a-b)*(c-a+b)*(c+a+b))/2)/(Math.PI*a*a)}
  // Máximo de un eclipse de Sol visto desde un lugar. Devuelve null si allí no se ve.
  function desde(S,e,sitio,Geo){
    const o=Geo.aECEF(sitio).map(v=>v/1000),rad=Math.PI/180;let mejor=null
    for(let t=e.ms-3.2*36e5;t<=e.ms+3.2*36e5;t+=60000){const R=giro(t),q=deshace(R,o),s=S.aparente('sol',t).map((v,i)=>v-q[i]),l=S.aparente('luna',t).map((v,i)=>v-q[i]),ds=norma(s),dl=norma(l),c=Math.acos(Math.min(1,punto(s,l)/ds/dl)),f=tapado(Math.asin(RADIO.sol/ds),Math.asin(RADIO.luna/dl),c);if(f>(mejor?.tapado||0)){const alt=cielo(S,'sol',t,sitio,Geo).altura;if(alt>0)mejor={ms:t,tapado:f,altura:alt}}}
    return mejor
  }
  return {version,tapado,desde,C,DESFASE_ms,EPOCA_ms,DESDE_ms,HASTA_ms,RADIO,NOMBRES,GM:Object.fromEntries(NOMBRES.map((n,i)=>[n,GM[i]])),crear,sombra,clasificar,eclipses,elongacion,giro,aplica,deshace,cielo,fase}
})()
if(typeof module!=='undefined')module.exports=Astros
