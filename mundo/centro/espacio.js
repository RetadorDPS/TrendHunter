'use strict'
// Vista de la Tierra, la Luna y el Sol. Posiciones de fisica/astros.js. Aquí solo se coloca, se ilumina y se rotula.
// Una unidad son 1.000 km. El cuerpo enfocado queda siempre en el origen para no perder precisión.
const Espacio=(()=>{
  const T=THREE,U=1000,R=Object.fromEntries(Object.entries(Astros.RADIO).map(([k,v])=>[k,v/U])),DIA=864e5
  const aEscena=(v,k=U)=>new T.Vector3(v[0]/k,v[2]/k,-v[1]/k),radec=(a,d)=>{const r=a*Math.PI/18000,g=d*Math.PI/18000;return [Math.cos(g)*Math.cos(r),Math.cos(g)*Math.sin(r),Math.sin(g)]}
  const NOMBRE={sol:'Sol',mercurio:'Mercurio',venus:'Venus',tierra:'Tierra',luna:'Luna',marte:'Marte',jupiter:'Júpiter',saturno:'Saturno'}
  const COLOR={sol:'#ffe9b0',mercurio:'#b9aea2',venus:'#f1dcae',tierra:'#7db7ff',luna:'#d9dcdf',marte:'#e8845a',jupiter:'#e3c39c',saturno:'#ecd9a4'}
  // Estrellas reales de Hipparcos. Sirven también para el cielo del campus. Ejes de la escena con el norte celeste arriba.
  function estrellas(r){
    const e=Estrellas.estrellas,n=e.length/4,p=new Float32Array(n*3),c=new Float32Array(n*3);for(let i=0;i<n;i++){const v=aEscena(radec(e[4*i],e[4*i+1]),1).multiplyScalar(r),b=Math.min(1,.2+.8*Math.pow(10,-.17*(e[4*i+2]/10-.4))),q=Math.max(-.3,Math.min(1.8,e[4*i+3]/10));p.set([v.x,v.y,v.z],3*i);c.set([b*Math.min(1,.78+.25*q),b*(1-.1*Math.abs(q-.5)),b*Math.min(1,1.12-.3*q)],3*i)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));return g
  }
  const puntos=(g,tam,op=1)=>new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{f:{value:op},k:{value:tam}},vertexShader:'attribute vec3 color;varying vec3 c;uniform float k;void main(){c=color;gl_PointSize=k*(.55+1.1*color.g);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 c;uniform float f;void main(){vec2 p=gl_PointCoord-.5;float a=smoothstep(.5,.15,length(p));gl_FragColor=vec4(c,a*f);}'}))
  // Parte del disco solar que se ve desde un punto cuando otro cuerpo se interpone. La misma cuenta que Astros.tapado.
  const ECLIPSE=`float libre(vec3 p,vec3 S,float Rs,vec3 O,float Ro){vec3 s=S-p,o=O-p;float ds=length(s),d=length(o);if(d>ds)return 1.;s/=ds;o/=d;float a=Rs/ds,b=Ro/d,c=length(s-o);if(c>=a+b)return 1.;if(c<=b-a)return 0.;if(c<=a-b)return 1.-b*b/(a*a);
    float x=acos(clamp((c*c+a*a-b*b)/(2.*c*a),-1.,1.)),y=acos(clamp((c*c+b*b-a*a)/(2.*c*b),-1.,1.));return 1.-(a*a*x+b*b*y-.5*sqrt(max(0.,(-c+a+b)*(c+a-b)*(c-a+b)*(c+a+b))))/(3.14159265*a*a);}`
  const VERT='varying vec2 u;varying vec3 n,w;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',FIN='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'
  function lunaMapa(){return Nucleo.lienzo(1024,512,(g,w,h)=>{ // Mares y cráteres ilustrativos, con los mares en la cara visible.
    g.fillStyle='#b4b1ab';g.fillRect(0,0,w,h);const a=Nucleo.azar;for(const [x,y,r] of [[.44,.33,.07],[.53,.3,.045],[.565,.42,.05],[.6,.36,.03],[.41,.46,.085],[.5,.45,.03],[.45,.6,.04],[.38,.6,.045],[.6,.47,.04]]){const q=g.createRadialGradient(x*w,y*h,0,x*w,y*h,r*w);q.addColorStop(0,'rgba(74,74,80,.85)');q.addColorStop(.7,'rgba(82,82,88,.7)');q.addColorStop(1,'rgba(90,90,94,0)');g.fillStyle=q;g.fillRect((x-r)*w,y*h-r*w,2*r*w,2*r*w)}
    for(let i=0;i<1500;i++){const y=Math.acos(1-2*a())/Math.PI*h,r=1+14*a()**5,k=1/Math.max(.2,Math.sin(y/h*Math.PI)),x=a()*w;g.beginPath();g.ellipse(x,y,r*k,r,0,0,7);g.fillStyle='rgba(70,68,66,.28)';g.fill();g.beginPath();g.ellipse(x-r*.25,y-r*.25,r*k*.8,r*.8,0,0,7);g.fillStyle='rgba(226,224,218,.22)';g.fill()}})}
  const materialLuna=mapa=>new T.ShaderMaterial({uniforms:{mapa:{value:mapa},S:{value:new T.Vector3()},O:{value:new T.Vector3()},Rs:{value:R.sol},Ro:{value:R.tierra*1.01},Rp:{value:R.luna}},vertexShader:VERT,
    fragmentShader:'uniform sampler2D mapa;uniform vec3 S,O;uniform float Rs,Ro,Rp;varying vec2 u;varying vec3 n,w;'+ECLIPSE+'void main(){vec3 N=normalize(n);float l=libre(N*Rp,S,Rs,O,Ro),c=max(dot(N,normalize(S)),0.);vec3 a=texture2D(mapa,u).rgb;gl_FragColor=vec4(a*(pow(c,.7)*(l*1.9*vec3(1.)+(1.-l)*vec3(.16,.035,.012))+.006),1.);'+FIN+'}'})
  // Orienta la Luna con la cara visible hacia la Tierra. Sin libración propia.
  function orientar(m,haciaTierra){const x=haciaTierra.clone().normalize(),y=aEscena([0,-.39777716,.91748206],1);y.addScaledVector(x,-y.dot(x)).normalize();m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,new T.Vector3().crossVectors(x,y)))}

  function crear(rotulos,tierra,nubes){
    const escena=new T.Scene(),S=Astros.crear(),eclipses=Astros.eclipses(S),api={escena,S,eclipses,foco:'tierra',aumento:1,conos:true,ms:0,colocar,enfocar,vista,direccion,pos,colector,estacion,medidas:()=>({estacion:casa.dato?P.estacion.toArray():null,colector:lejania?P.colector.toArray():null,tierra:tie.position.toArray(),luna:lun.position.toArray(),sol:sol.position.toArray(),foco:api.foco,aumento:api.aumento,giro:tie.quaternion.toArray()})}
    const fondo=puntos(estrellas(3e6),3.2);fondo.renderOrder=-9;escena.add(fondo)
    const constel=(()=>{const v=[];for(const l of Estrellas.lineas)for(let i=2;i<l.length;i+=2){const a=aEscena(radec(l[i-2],l[i-1]),1),b=aEscena(radec(l[i],l[i+1]),1),n=Math.max(2,Math.ceil(a.angleTo(b)*80));for(let k=1;k<n;k++){const p=a.clone().lerp(b,k/n).normalize().multiplyScalar(2.9e6);v.push(p.x,p.y,p.z)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(v),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(v.length).fill(.35),3));const p=puntos(g,1.9,.55);p.renderOrder=-10;escena.add(p);return p})()
    const un={dia:{value:tierra},nubes:{value:nubes},S:{value:new T.Vector3()},O:{value:new T.Vector3()},Rs:{value:R.sol},Ro:{value:R.luna},Rp:{value:R.tierra}}
    const tie=new T.Mesh(new T.SphereGeometry(R.tierra,160,96),new T.ShaderMaterial({uniforms:un,vertexShader:VERT,
      fragmentShader:'uniform sampler2D dia,nubes;uniform vec3 S,O;uniform float Rs,Ro,Rp;varying vec2 u;varying vec3 n,w;'+ECLIPSE+`void main(){vec3 N=normalize(n),s=normalize(S),v=normalize(cameraPosition-w);float c=dot(N,s),l=libre(N*Rp,S,Rs,O,Ro);
        vec3 a=texture2D(dia,u).rgb;float k=texture2D(nubes,u).a*.6;a=mix(a,vec3(.93),k);float luz=smoothstep(-.1,.12,c)*max(c+.06,0.)*l;float borde=pow(1.-max(dot(N,v),0.),3.);
        vec3 col=a*luz*1.45+vec3(.28,.55,1.)*borde*smoothstep(-.2,.4,c)*l*.9+a*.004;gl_FragColor=vec4(col,1.);`+FIN+'}'})),lun=new T.Mesh(new T.SphereGeometry(R.luna,96,64),materialLuna(lunaMapa()))
    const sol=new T.Mesh(new T.SphereGeometry(R.sol,64,40),new T.ShaderMaterial({vertexShader:VERT,fragmentShader:'varying vec2 u;varying vec3 n,w;void main(){float m=max(dot(normalize(n),normalize(cameraPosition-w)),0.);gl_FragColor=vec4(vec3(1.,.93,.78)*(.45+.55*m)*2.6,1.);'+FIN+'}'}))
    escena.add(tie,lun,sol)
    const uno=(color,t)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(3),3));const c=new T.Color(color);g.setAttribute('color',new T.BufferAttribute(Float32Array.from([c.r,1,c.b]),3));const p=puntos(g,t);p.material.fragmentShader='uniform float f;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4('+[c.r,c.g,c.b].map(v=>v.toFixed(3))+',smoothstep(.5,.35,d)*f);'+FIN+'}';p.frustumCulled=false;escena.add(p);return p}
    const marcas=Object.fromEntries(Object.keys(NOMBRE).map(k=>[k,uno(COLOR[k],k==='sol'?6:4)])),brillo=uno('#ffdf9a',60);brillo.material.blending=T.AdditiveBlending;brillo.material.fragmentShader='uniform float f;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.82,.5)*pow(max(0.,1.-d),2.6)*f,1.);}'
    const cono=color=>{const m=new T.Mesh(new T.CylinderGeometry(0,1,1,64,1,true),new T.MeshBasicMaterial({color,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide}));escena.add(m);return m},sombraL=cono('#7f9bff'),sombraT=cono('#7f9bff')
    // Trayectorias como puntos en instantes calculados. Se rehacen al cambiar de fecha.
    const senda=n=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*n),3));g.setAttribute('color',new T.BufferAttribute(new Float32Array(3*n).fill(.6),3));const p=puntos(g,2.4,.7);p.frustumCulled=false;escena.add(p);return p},mes=senda(110);let mesDe=NaN
    const ORBITAS={mercurio:[88,1.5],venus:[225,3],tierra:[365.25,5],marte:[687,9],jupiter:[1456,26],saturno:[1456,52]},orbitas=Object.fromEntries(Object.entries(ORBITAS).map(([k,[d,p]])=>{const n=Math.floor(d/p),s=senda(n),a=s.geometry.attributes.position.array,ini=d>1000?Astros.DESDE_ms+DIA:Date.UTC(2026,0,2);for(let i=0;i<n;i++){const t=ini+i*p*DIA,x=S.pos(k,t),y=S.pos('sol',t),v=aEscena(x.map((q,j)=>q-y[j]));a.set([v.x,v.y,v.z],3*i)}return [k,s]}))
    const textos=Object.fromEntries(Object.keys(NOMBRE).map(k=>{const b=document.createElement('span');b.textContent=NOMBRE[k];rotulos.append(b);return [k,b]}))
    // Colector: a su distancia real del Sol, 25° por delante de la Tierra para que no se tapen. Ese lugar en la vuelta es de dibujo.
    const nave=Colector.crear(),POLO=[0,-.39777716,.91748206];escena.add(nave.grupo);let lejania=0;const punto=uno('#ffb454',7),letrero=document.createElement('span');punto.visible=false;letrero.textContent='Colector';letrero.hidden=true;rotulos.append(letrero)
    // Estación en órbita de la Tierra: lugar y sombra calculados. El camino se pinta claro donde le da el Sol y azul en la sombra.
    const casa=Estacion.crear(),camino=senda(240),cartel=document.createElement('span'),sitioE=uno('#9fe0ff',7);escena.add(casa.grupo);camino.visible=sitioE.visible=false;cartel.textContent='Estación';cartel.hidden=true;rotulos.append(cartel);let caminoDe=NaN
    function estacion(r){casa.mostrar(r);camino.visible=sitioE.visible=!!r;caminoDe=NaN;if(!r){cartel.hidden=true;if(api.foco==='estacion')api.foco='tierra'}if(api.ms)colocar(api.ms)}api.casa=casa
    function pos(k,ms){
      if(k==='estacion'){const t=S.pos('tierra',ms),e=Estacion.lugar(casa.dato,ms);return t.map((v,i)=>v+e[i])}
      if(k!=='colector')return S.pos(k,ms);const s=S.pos('sol',ms),t=S.pos('tierra',ms),v=t.map((x,i)=>x-s[i]),e=v.reduce((a,x,i)=>a+x*POLO[i],0),u=v.map((x,i)=>x-e*POLO[i]),[x,y,z]=u,[a,b,c]=POLO,w=[b*z-c*y,c*x-a*z,a*y-b*x],C=Math.cos(Colector.ADELANTO),N=Math.sin(Colector.ADELANTO),r=u.map((q,i)=>q*C+w[i]*N),n=Math.hypot(...r);return r.map((q,i)=>s[i]+q/n*lejania*SolarGenesis.UA/1000)
    }
    function colector(r){lejania=r?r.entrada.distancia_UA:0;nave.mostrar(r);punto.visible=!!r;if(!r){letrero.hidden=true;if(api.foco==='colector')api.foco='tierra'}if(api.ms)colocar(api.ms)}api.nave=nave
    const P={};function colocar(ms){
      api.ms=ms;const f=pos(api.foco,ms),rel=k=>aEscena(pos(k,ms).map((v,i)=>v-f[i]));for(const k in NOMBRE)P[k]=rel(k);if(lejania){P.colector=rel('colector');punto.position.copy(P.colector);nave.grupo.position.copy(P.colector);const z=P.sol.clone().sub(P.colector).normalize(),y=aEscena(POLO,1);y.addScaledVector(z,-y.dot(z)).normalize();nave.grupo.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y,z),y,z))}
      if(casa.dato){
        P.estacion=rel('estacion');casa.grupo.position.copy(P.estacion);sitioE.position.copy(P.estacion);const z=P.sol.clone().sub(P.estacion).normalize(),y=aEscena(POLO,1);y.addScaledVector(z,-y.dot(z)).normalize();casa.grupo.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3().crossVectors(y,z),y,z));casa.grupo.scale.setScalar(Estacion.tam(casa.dato.entrada.altura_km,api.foco==='estacion')/Estacion.LARGO)
        const m=Math.round(ms/12e5);if(m!==caminoDe){caminoDe=m;const a=camino.geometry.attributes,l=Estacion.vuelta(casa.dato,ms,240);l.forEach(({p,luz},i)=>{const v=aEscena(p);a.position.array.set([v.x,v.y,v.z],3*i);a.color.array.set([.25+.75*luz,.38+.47*luz,.95-.45*luz],3*i)});a.position.needsUpdate=a.color.needsUpdate=true}camino.position.copy(P.tierra)
      }
      tie.position.copy(P.tierra);lun.position.copy(P.luna);sol.position.copy(P.sol);for(const m of [tie,lun])m.scale.setScalar(api.aumento)
      const G=Astros.giro(ms);tie.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(aEscena(G[0],1),aEscena(G[2],1),aEscena(G[1],1).negate()))
      // El Sol y la Luna que alumbran y tapan son los aparentes, con el retraso de la luz.
      const s=aEscena(S.aparente('sol',ms)),l=aEscena(S.aparente('luna',ms));un.S.value.copy(s);un.O.value.copy(l)
      {const g=Astros.sombra(S,ms,'luna'),q=lun.material.uniforms;q.O.value.copy(aEscena(g.m).negate());q.S.value.copy(aEscena(g.s).add(q.O.value));orientar(lun,q.O.value)}
      const punta=(m,desde,hacia,r)=>{const d=hacia.clone().sub(desde),D=d.length(),L=r*D/(R.sol-r);m.scale.set(r,L,r);m.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),d.normalize());m.position.copy(desde).addScaledVector(d,-L/2)};punta(sombraL,P.luna,P.sol,R.luna);punta(sombraT,P.tierra,P.sol,R.tierra*(casa.dato?1.006:1))
      for(const k in marcas)marcas[k].position.copy(P[k]);brillo.position.copy(P.sol);for(const o of Object.values(orbitas))o.position.copy(P.sol)
      const m=Math.round(ms/DIA*4);if(m!==mesDe){mesDe=m;const a=mes.geometry.attributes.position,n=a.count;for(let i=0;i<n;i++){const t=Math.max(Astros.DESDE_ms,Math.min(Astros.HASTA_ms,(m+i-n/2)*DIA/4)),v=aEscena(S.desdeTierra('luna',t));a.array.set([v.x,v.y,v.z],3*i)}a.needsUpdate=true}mes.position.copy(P.tierra)
    }
    function enfocar(k){api.foco=k;mesDe=NaN;if(api.ms)colocar(api.ms)}
    function direccion(lat,lon){const la=lat*Math.PI/180,lo=lon*Math.PI/180;return new T.Vector3(Math.cos(la)*Math.cos(lo),Math.sin(la),-Math.cos(la)*Math.sin(lo)).applyQuaternion(tie.quaternion)}
    // Posición de cámara relativa al cuerpo enfocado para cada vista.
    function vista(n,asp){
      const f=Math.max(1,1.2/asp),polo=aEscena([0,-.39777716,.91748206],1);if(n==='Sistema solar'){enfocar('sol');const g=f*Math.max(1,lejania/1.15);return polo.multiplyScalar(6e5*g).add(new T.Vector3(1.6e5*g,0,0))}
      if(n==='Colector'){enfocar('colector');const s=P.sol.clone().normalize(),l=new T.Vector3().crossVectors(polo,s).normalize();return s.multiplyScalar(4.9*f).addScaledVector(l,5.8*f).addScaledVector(polo,2.1*f)}
      if(n==='Órbita'||n==='Estación'){const cerca=n==='Estación',h=casa.dato.entrada.altura_km;enfocar(cerca?'estacion':'tierra');const s=P.sol.clone().normalize(),l=new T.Vector3().crossVectors(polo,s).normalize(),d=(cerca?1.6*Estacion.tam(h,true):3.3*(h+6378)/1000)*f;
        // Cerca de la Tierra se mira de lado al plano de la órbita: el horizonte queda a un costado y no llena el fondo.
        if(cerca&&h<3000){const e=aEscena(Estacion.perpendicular(casa.dato,api.ms),1);if(e.dot(s)<0)e.negate();return e.multiplyScalar(.9).addScaledVector(s,.42).normalize().multiplyScalar(d)}
        return s.multiplyScalar(cerca?.8:.3).addScaledVector(l,cerca?.55:-.85).addScaledVector(polo,cerca?.25:.42).normalize().multiplyScalar(d)}
      if(n==='Luna'){enfocar('luna');return P.tierra.clone().sub(P.luna).normalize().multiplyScalar(6.6*f).addScaledVector(polo,.6)}enfocar('tierra');const s=P.sol.clone().normalize()
      if(n==='Tierra y Luna')return polo.multiplyScalar(960*f).addScaledVector(s,420*f)
      const l=new T.Vector3().crossVectors(polo,s).normalize();return s.multiplyScalar(n==='Sombra de la Luna'?17*f:22*f).addScaledVector(l,n==='Sombra de la Luna'?1:12*f).addScaledVector(polo,3)
    }
    const q=new T.Vector3();api.rotular=(cam,w,h,escala=1)=>{
      const d=cam.position.length(),solar=d>2e4,puestos=[],lejos=(k)=>q.copy(P[k]).distanceTo(cam.position);for(const k in NOMBRE){const r=(R[k]*(k==='tierra'||k==='luna'?api.aumento:1))/lejos(k)*h/2/Math.tan(cam.fov*Math.PI/360);marcas[k].material.uniforms.f.value=k==='luna'&&solar?0:Math.max(0,Math.min(1,2.5-r));q.copy(P[k]).project(cam);let ver=q.z<1&&Math.abs(q.x)<.97&&Math.abs(q.y)<.93&&(solar?k!=='luna':['tierra','luna'].includes(k)||k==='sol')&&r<h*.2;if(ver){const X=(q.x+1)*w/2+r+8,Y=(1-q.y)*h/2,L=NOMBRE[k].length*8.5+6;if(puestos.some(p=>X<p[0]+p[2]&&p[0]<X+L&&Math.abs(Y-p[1])<20))ver=false;else puestos.push([X,Y,L])}textos[k].hidden=!ver;if(ver)textos[k].style.transform='translate('+((q.x+1)*w/2+r+8).toFixed(1)+'px,'+((1-q.y)*h/2-9).toFixed(1)+'px)'}
      if(lejania){const lejosC=P.colector.distanceTo(cam.position);punto.material.uniforms.f.value=lejosC>400?1:0;q.copy(P.colector).project(cam);const ver=lejosC>400&&q.z<1&&Math.abs(q.x)<.97&&Math.abs(q.y)<.93;letrero.hidden=!ver;if(ver)letrero.style.transform='translate('+((q.x+1)*w/2+12).toFixed(1)+'px,'+((1-q.y)*h/2-9).toFixed(1)+'px)'}
      if(casa.dato){const lejosE=P.estacion.distanceTo(cam.position),px=casa.grupo.scale.x*Estacion.LARGO/lejosE*h/2/Math.tan(cam.fov*Math.PI/360);sitioE.material.uniforms.f.value=px<9?1:0;q.copy(P.estacion).project(cam);const a=cam.position.clone().sub(P.tierra),b=P.estacion.clone().sub(cam.position),t=Math.max(0,Math.min(1,-a.dot(b)/b.lengthSq())),tapa=a.addScaledVector(b,t).length()<R.tierra,ver=!tapa&&px<h*.4&&q.z<1&&Math.abs(q.x)<.97&&Math.abs(q.y)<.93&&!solar;cartel.hidden=!ver;if(ver)cartel.style.transform='translate('+((q.x+1)*w/2+px/2+6).toFixed(1)+'px,'+((1-q.y)*h/2-9).toFixed(1)+'px)'}
      const enOrbita=!!casa.dato&&!solar;sombraL.visible=api.conos&&api.aumento===1&&d>60&&!solar;sombraT.visible=sombraL.visible||enOrbita&&api.foco==='tierra'&&api.conos;camino.material.uniforms.f.value=solar||api.foco==='estacion'?0:.9;fondo.material.uniforms.k.value=3.1*Math.max(1,escala);brillo.material.uniforms.k.value=Math.max(40,h*.22);brillo.material.uniforms.f.value=.8;mes.visible=!solar&&d>(casa.dato?300:40);for(const o of Object.values(orbitas))o.visible=solar
    }
    api.proyectar=(lat,lon,cam)=>{const p=direccion(lat,lon).multiplyScalar(R.tierra).add(P.tierra);return p.project(cam).toArray()}
    api.ocultar=()=>{letrero.hidden=cartel.hidden=true;for(const t of Object.values(textos))t.hidden=true}
    api.verConstelaciones=v=>constel.visible=v;return api
  }
  // Luna y estrellas en el cielo del campus, con su altura, tamaño y fase calculados.
  function cieloCampus(fondo,S){
    fondo.astros.geometry.dispose();fondo.astros.geometry=estrellas(38000);const mapa=lunaMapa(),m=new T.Mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{mapa:{value:mapa},S:{value:new T.Vector3(1,0,0)},f:{value:1}},vertexShader:VERT,fragmentShader:'uniform sampler2D mapa;uniform vec3 S;uniform float f;varying vec2 u;varying vec3 n,w;void main(){float c=max(dot(normalize(n),S),0.);gl_FragColor=vec4(texture2D(mapa,u).rgb*pow(c,.6)*f,1.);'+FIN+'}'}));m.renderOrder=-8;fondo.escena.add(m)
    const X=new T.Matrix4(),giroZ=new T.Quaternion(),eje=new T.Vector3(0,0,1),base=new T.Quaternion(),dir=new T.Vector3(),hT=new T.Vector3(),hS=new T.Vector3();let dato=null
    function poner(ms,sitio){
      // De ICRF a este-arriba-sur del lugar.
      const G=Astros.giro(ms),la=sitio.lat*Math.PI/180,lo=sitio.lon*Math.PI/180,E=[-Math.sin(lo),Math.cos(lo),0],A=[Math.cos(la)*Math.cos(lo),Math.cos(la)*Math.sin(lo),Math.sin(la)],N=[-Math.sin(la)*Math.cos(lo),-Math.sin(la)*Math.sin(lo),Math.cos(la)],f=v=>aEscena(Astros.deshace(G,v),1);X.makeBasis(f(E),f(A),f(N).negate()).transpose();base.setFromRotationMatrix(X)
      const dentro=ms>=Astros.DESDE_ms&&ms<=Astros.HASTA_ms;m.visible=dentro;if(!dentro){dato=null;return}
      const c=Astros.cielo(S,'luna',ms,sitio,Geo),a=c.altura*Math.PI/180,z=c.azimut*Math.PI/180;dir.set(Math.cos(a)*Math.sin(z),Math.sin(a),-Math.cos(a)*Math.cos(z));hT.copy(dir).negate();dato={...c,...Astros.fase(S,ms)}
      const l=S.desdeTierra('luna',ms),s=S.desdeTierra('sol',ms);hS.copy(aEscena(s.map((v,i)=>v-l[i]),1)).normalize().applyQuaternion(base);m.scale.setScalar(38000*Math.tan(c.radio_grados*Math.PI/180))
    }
    function dibujar(centro,ang,aire){giroZ.setFromAxisAngle(eje,ang);fondo.astros.quaternion.copy(giroZ).multiply(base);m.position.copy(dir).applyQuaternion(giroZ).multiplyScalar(38000).add(centro);const x=hT.clone().applyQuaternion(giroZ),y=new T.Vector3(0,1,0).applyQuaternion(fondo.astros.quaternion);y.addScaledVector(x,-y.dot(x)).normalize();m.quaternion.setFromRotationMatrix(X.makeBasis(x,y,new T.Vector3().crossVectors(x,y)));m.material.uniforms.S.value.copy(hS).applyQuaternion(giroZ);m.material.uniforms.f.value=aire;if(!dato||dir.y<-.02)m.visible=false;else m.visible=true}
    return {poner,dibujar,luna:()=>dato,malla:m}
  }
  return {crear,cieloCampus,NOMBRE}
})()
