'use strict'
// Campus exterior: vías, plataforma de ensayos, control, energía y vegetación. Escala en metros.
const Recinto=(()=>{
  const T=THREE,{Obra,lienzo,cartel,azar,grano,mezcla}=Nucleo
  const PAD=[330,0,-70],MESA=3.2,azul='#1d4a63',naranja='#f08a24',claro='#e3e9eb'
  function crear(){
    const grupo=new T.Group(),fundido=[]
    const plano=(w,h,mat,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;grupo.add(m);return m}
    const hierba=lienzo(512,512,(g,w,h)=>{g.fillStyle='#5f7d4b';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=['rgba(50,84,44,.25)','rgba(150,170,100,.2)','rgba(96,128,70,.3)'][i%3];g.fillRect(azar()*w,azar()*h,1+azar()*3,2+azar()*5)}},[620,1200])
    const tierra=new T.MeshStandardMaterial({map:hierba,roughness:1,transparent:true});const suelo=new T.Mesh(new T.PlaneGeometry(26715,52000,48,96),tierra);suelo.rotation.x=-Math.PI/2;suelo.position.set(-12642,-.22,0);suelo.receiveShadow=true;grupo.add(suelo);fundido.push(tierra)
    const agua=new T.MeshStandardMaterial({color:'#2d6f92',roughness:.22,metalness:.1,transparent:true});const mar=new T.Mesh(new T.PlaneGeometry(40000,60000),agua);mar.rotation.x=-Math.PI/2;mar.position.set(20720,-.6,0);grupo.add(mar);fundido.push(agua)
    const arena=new T.MeshStandardMaterial({color:'#d8c79a',roughness:1,transparent:true});const playa=new T.Mesh(new T.PlaneGeometry(46,60000),arena);playa.rotation.x=-Math.PI/2;playa.position.set(715,-.1,0);grupo.add(playa);fundido.push(arena)
    const asfalto=new T.MeshStandardMaterial({roughness:.95,map:lienzo(256,256,(g,w,h)=>{g.fillStyle='#4c565c';g.fillRect(0,0,w,h);grano(g,w,h,3000,.12)},[20,2])})
    const horm=(a,b)=>new T.MeshStandardMaterial({roughness:.9,map:lienzo(512,512,(g,w,h)=>{g.fillStyle='#b9c0c0';g.fillRect(0,0,w,h);grano(g,w,h,6000,.08);g.strokeStyle='rgba(90,100,104,.5)';g.lineWidth=3;g.strokeRect(0,0,w,h)},[a,b])})
    plano(76,54,horm(9,6),-8,.02,13);plano(330,9,asfalto,165,.03,38);plano(9,118,asfalto,326,.035,-20);plano(9,90,asfalto,-60,.03,40);plano(66,9,asfalto,-30,.031,62);plano(110,110,horm(12,12),PAD[0],.05,PAD[2]);plano(60,40,horm(7,5),60,.04,86)
    const o=new Obra()
    for(let x=14;x<322;x+=9)o.caja('mate','#e9e6d8',x,.04,38,3.6,.01,.2);for(let z=-70;z<34;z+=9)o.caja('mate','#e9e6d8',326,.045,z,.2,.01,3.6)
    // --- Plataforma: mesa, foso, torre, pararrayos y depósitos genéricos.
    const [px,,pz]=PAD
    o.caja('mate','#a3abab',px,0,pz,17,2.1,17).caja('mate','#3a3f41',px,2.05,pz+3.5,3.6,.1,10.2).caja('mate','#22272a',px,2.1,pz,4.6,.06,4.6)
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;o.caja('pintura','#59656d',px+Math.cos(a)*1.75,2.1,pz+Math.sin(a)*1.75,.55,MESA-2.1+.2,.55,0,-a)}
    for(let i=0;i<8;i++)o.caja('mate','#b6bdbd',px-8.5-.45*i,0,pz,.5,2.1-.26*i,3)
    // Dos pistas en rampa, una por cada fila de ruedas. Entre ellas queda libre el foso.
    for(const s of [-1,1]){const g=new T.BoxGeometry(1.5,2.1,26),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0&&p.getZ(i)>0)p.setY(i,-1.01);g.computeVertexNormals();o.poner('mate','#8d9696',g,px+s*2.25,1.05,pz+21.5)}
    const tx=px-6
    o.celosia('#c04a36',[tx,2,pz],[tx,33,pz],3,11,.12);for(let y=5;y<33;y+=4.4)o.caja('metal','#7d8a92',tx,y,pz,3.8,.14,3.8)
    for(const y of [10.5,18.6,25.4]){o.celosia('#8796a0',[tx+1.5,y,pz+(y>12?0:.9)],[px-1.35,y,pz+(y>12?0:.9)],.7,5,.05)}
    o.caja('pintura',claro,tx,33,pz,4,.3,4).cil('pintura',naranja,tx,33.3,pz,.15,7,.05,8)
    for(const [a,b] of [[-34,-30],[34,-30],[14,38]]){o.celosia('#aab5bb',[px+a,0,pz+b],[px+a,52,pz+b],1.8,16,.09).cil('pintura',claro,px+a,52,pz+b,.35,9,.05,10)}
    for(const [a,b,c] of [[-42,14,'#f2f5f6'],[-42,26,'#f2f5f6'],[42,18,'#e8edef']]){o.esfera('pintura',c,px+a,6,pz+b,4.6,32);for(let i=0;i<8;i++){const k=i*Math.PI/4;o.barra('metal','#7d8a92',[px+a+Math.cos(k)*4.1,0,pz+b+Math.sin(k)*4.1],[px+a+Math.cos(k)*4.1,6,pz+b+Math.sin(k)*4.1],.14,8)}}
    o.barra('metal','#c5cdd1',[px-37,.6,pz+20],[px-9,.6,pz+4],.18,10).barra('metal','#c5cdd1',[px+37,.6,pz+18],[px+9,.6,pz+4],.18,10)
    o.cil('pintura',claro,px+30,0,pz-32,.9,26,.8,16).esfera('pintura',claro,px+30,29,pz-32,5,28).cil('pintura',naranja,px+30,28.6,pz-32,5.06,.7,5.06,32)
    for(const s of [-1,1])for(let i=0;i<14;i++)if(s<0||i!==6){o.caja('metal','#9aa6ad',px-55+i*8.4,0,pz+s*55,.08,2.2,.08)}
    for(const s of [-1,1])for(const y of [1,2.1])for(const [a,b] of s>0?[[-55,-13.2],[3.8,55]]:[[-55,55]])o.barra('metal','#9aa6ad',[px+a,y,pz+s*55],[px+b,y,pz+s*55],.03,5) // Puerta en la carretera.
    // --- Centro de control.
    const cx=60,cz=92
    o.caja('pintura','#eef2f3',cx+3,5,cz,24,4.4,12).caja('pintura',azul,cx,5,cz,35,.4,16).caja('pintura',azul,cx+3,9.4,cz,25,.45,13)
    for(let i=0;i<11;i++)o.caja('ventana','#2a5266',cx-15+i*3,1.2,cz-7.66,2.7,2.7,.06);for(const s of [-1,1]){for(let i=0;i<8;i++)o.caja('ventana','#2f6076',cx-7.4+i*3,6,cz+s*6.03,2.75,2.6,.08)}
    o.cil('pintura',claro,cx-11,5.4,cz,3.2,9,2.7,28).cil('ventana','#2f6076',cx-11,14.4,cz,4.1,2.9,4.6,28).cil('pintura',azul,cx-11,17.3,cz,4.9,.5,4.9,28)
    for(let i=0;i<3;i++)o.cil('metal','#aab5bb',cx-12+i,17.8,cz,.06,3+i*1.6,.03,6)
    // --- Observatorio y energía.
    o.cil('pintura',claro,-96,0,72,6.4,6.5,6.4,36).cil('pintura',naranja,-96,6.5,72,6.55,.4,6.55,36).esfera('pintura','#f2f5f6',-96,6.9,72,6.3,36,Math.PI/2).caja('mate','#1b2a33',-96,7,77.2,1.9,5.6,2.4,-.55)
    for(let i=0;i<6;i++)o.caja('pintura',i%2?claro:'#d5dde0',-108+i*3.2,0,-4,2.5,2.9,6.6).caja('pintura',naranja,-108+i*3.2,2.2,-.68,2.3,.16,.04)
    // --- Farolas, aparcamiento, mástiles.
    for(let x=26;x<318;x+=32){o.cil('metal','#8f9aa1',x,0,44.5,.11,8,.07,8).barra('metal','#8f9aa1',[x,8,44.5],[x,8.2,41.6],.06,6).caja('luz','#fff3cf',x,8.08,41.4,.35,.08,.9)}
    for(let i=0;i<9;i++){const x=42+i*3.6,c=['#c9d2d6','#27506a','#b33f34','#f2f5f6','#39434a'][i%5];o.caja('pintura',c,x,.35,76,1.8,.62,4.3).caja('metal','#22303a',x,.95,75.8,1.6,.55,2.2);for(const a of [-.85,.85])for(const b of [-1.4,1.4])o.poner('mate','#15191c',new T.CylinderGeometry(.34,.34,.22,14),x+a,.34,76+b,0,0,Math.PI/2)}
    for(let i=0;i<3;i++)o.cil('metal','#c5cdd1',30+i*4,0,70,.09,12,.05,8)
    grupo.add(o.grupo())
    for(const [w,h,t,x,y,z,ry] of [[16,2,'CENTRO DE CONTROL',63,7.6,98.2,0],[7,1.2,'PLATAFORMA 1',px-20,3,pz+55.2,0],[6,1.1,'ENERGÍA',-100,4,-.5,0]]){const c=cartel(w,h,t,{fondo:'#14394b'});c.position.set(x,y,z);c.rotation.y=ry;grupo.add(c)}
    // --- Paneles solares, árboles y arbustos en instancias.
    const repetidos=[],m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),v=new T.Vector3()
    const instancias=(g,mat,n,f,tono)=>{const k=new T.InstancedMesh(g,mat,n);for(let i=0;i<n;i++){const a=f(i);e.set(a.rx||0,a.ry||0,0);q.setFromEuler(e);m.compose(v.set(a.x,a.y||0,a.z),q,s.set(a.s||1,a.sy||a.s||1,a.s||1));k.setMatrixAt(i,m);if(tono)k.setColorAt(i,tono(i))}k.castShadow=k.receiveShadow=true;grupo.add(k);repetidos.push(k);return k}
    const celda=lienzo(256,128,(g,w,h)=>{g.fillStyle='#173a68';g.fillRect(0,0,w,h);g.strokeStyle='#6f93b8';g.lineWidth=1.5;for(let i=0;i<=12;i++){g.beginPath();g.moveTo(i*w/12,0);g.lineTo(i*w/12,h);g.stroke()}for(let i=0;i<=6;i++){g.beginPath();g.moveTo(0,i*h/6);g.lineTo(w,i*h/6);g.stroke()}})
    const sol=i=>({x:-150+(i%8)*9.5,z:-60+Math.floor(i/8)*8})
    instancias(new T.BoxGeometry(8.6,.08,4.2),new T.MeshStandardMaterial({map:celda,roughness:.2,metalness:.35}),64,i=>({...sol(i),y:1.9,rx:.45}))
    instancias(new T.BoxGeometry(.14,1.8,.14).translate(0,.9,0),new T.MeshStandardMaterial({color:'#8f9aa1'}),64,i=>sol(i))
    const copas=(()=>{const a=new T.SphereGeometry(1,9,7);const k=a.attributes.position;for(let i=0;i<k.count;i++){const f=.86+.22*Math.abs(Math.sin(i*12.9));k.setXYZ(i,k.getX(i)*f,k.getY(i)*f,k.getZ(i)*f)}a.computeVertexNormals();return T.mergeGeometries([a.clone().scale(1.9,1.7,1.9).translate(0,4.3,0),a.clone().scale(1.35,1.2,1.35).translate(.95,3.3,.5),a.clone().scale(1.25,1.15,1.25).translate(-.85,3.5,-.6)])})()
    const sitios=[];while(sitios.length<420){const x=-210+azar()*820,z=-230+azar()*420;const lejos=(a,b,r)=>Math.hypot(x-a,z-b)>r
      if(lejos(px,pz,82)&&!(x>-170&&x<350&&z>-22&&z<112&&!(x>110&&z>56)&&!(x>90&&x<316&&z<26))&&!(x<-60&&x>-165&&z>-72&&z<82)&&!(x>318&&x<334&&z<40)&&x<680&&!(x>208&&x<345&&z>-30&&z<125))sitios.push([x,z,.75+azar()*.9])}
    for(const [x,z] of [[-46,30],[-46,18],[22,62],[30,54],[36,62],[86,72],[92,84],[20,20],[22,8],[-50,52],[-20,54],[0,54]])sitios.push([x,z,.9+azar()*.4])
    const verde=['#4f7a3d','#5d8a48','#3f6b39','#6e944d'].map(c=>new T.Color(c))
    instancias(copas,new T.MeshStandardMaterial({roughness:.95}),sitios.length,i=>({x:sitios[i][0],z:sitios[i][1],s:sitios[i][2],ry:i}),i=>verde[i%4])
    instancias(new T.CylinderGeometry(.14,.24,3.2,7).translate(0,1.6,0),new T.MeshStandardMaterial({color:'#6b4f38',roughness:1}),sitios.length,i=>({x:sitios[i][0],z:sitios[i][1],s:sitios[i][2]}))
    // --- Alumbrado nocturno: charcos de luz sin coste y dos focos sobre la plataforma.
    const charco=new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,polygonOffset:true,polygonOffsetFactor:-2,map:lienzo(128,128,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,w,w);const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'#ffe2ac');r.addColorStop(.45,'#7c6238');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,w,w)})})
    const charcos=new T.Group();grupo.add(charcos);const luzEn=(x,z,w,h)=>{const c=new T.Mesh(new T.PlaneGeometry(w,h),charco);c.rotation.x=-Math.PI/2;c.position.set(x,.09,z);charcos.add(c)}
    for(let x=26;x<318;x+=32)luzEn(x,41,26,22);luzEn(cx,cz+13,48,18);luzEn(-96,62,26,22);for(const x of [-46,-10])luzEn(x,22,40,24)
    const focos=[[-16,-14],[3,20]].map(([a,b])=>{const f=new T.PointLight('#ffeccb',0,75,1.3);f.position.set(px+a,13,pz+b);grupo.add(f);return f})
    // Los dos focos pasan a la nave cuando la persona está dentro.
    function noche(n,dentro=0,sala){focos.forEach((f,i)=>{if(dentro>0)f.position.set(...sala.focos[i]);else f.position.set(px+[-16,3][i],13,pz+[-14,20][i])});if(dentro>0){charco.opacity=n*.62;charcos.visible=n>.01;Nucleo.mat.ventana.emissiveIntensity=n*.95;focos.forEach((f,i)=>f.intensity=dentro*sala.fuerza[i]);return}
      charco.opacity=n*.62;charcos.visible=n>.01;Nucleo.mat.ventana.emissiveIntensity=n*.95;for(const f of focos)f.intensity=n*120}
    // --- Movimiento ilustrativo: camión, antena y banderas.
    const camion=new T.Group(),k=new Obra();k.caja('pintura',claro,0,.7,.5,2.3,2.3,4.6).caja('pintura',naranja,0,1.55,.5,2.33,.3,4.63).caja('pintura','#27506a',0,.6,-2.9,2.2,1.7,1.7).caja('metal','#1b2a33',0,1.4,-3.78,1.95,.7,.05);for(const a of [-1,1])for(const b of [-2.8,.4,1.9])k.poner('mate','#15191c',new T.CylinderGeometry(.48,.48,.3,18),a*.98,.48,b,0,0,Math.PI/2)
    camion.add(k.grupo());grupo.add(camion)
    const antena=new T.Group(),an=new Obra();an.poner('pintura',claro,new T.SphereGeometry(4.2,28,10,0,2*Math.PI,0,.95).scale(1,.8,1).translate(0,-3.36,0),0,0,0,Math.PI/2+.5);an.barra('metal','#8f9aa1',[0,0,0],[0,2,2.9],.08,6);antena.add(an.grupo());antena.position.set(88,9,96);grupo.add(antena)
    const pie=new Obra();pie.cil('pintura',claro,88,0,96,1.7,6.8,.9,20);grupo.add(pie.grupo())
    const telas=['#f08a24','#1d4a63','#4fb79a'].map((c,i)=>{const g=new T.PlaneGeometry(3,1.8,10,4),b=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.9}));b.position.set(31.55+i*4,10.9,70);grupo.add(b);return b})
    const ronda=[[-60,62],[-60,10],[-34,24],[18,38],[326,38],[326,18],[326,38],[18,38],[2,62],[-60,62]],tramos=ronda.slice(1).map((p,i)=>Math.hypot(p[0]-ronda[i][0],p[1]-ronda[i][1])),total=tramos.reduce((a,b)=>a+b)
    let giro=0
    function animar(t,quieto){
      let d=quieto?0:t*9%total,i=0;while(d>tramos[i])d-=tramos[i++];const a=ronda[i],b=ronda[i+1],f=d/tramos[i],g=Math.atan2(a[0]-b[0],a[1]-b[1])
      camion.position.set(mezcla(a[0],b[0],f),.04,mezcla(a[1],b[1],f));let dg=(g-giro)%(2*Math.PI);if(dg>Math.PI)dg-=2*Math.PI;if(dg<-Math.PI)dg+=2*Math.PI;giro+=dg*.09;camion.rotation.y=giro
      antena.rotation.y=t*.12;telas.forEach((b,i)=>{const p=b.geometry.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j)+1.5;p.setZ(j,Math.sin(x*2.2-t*4.5+i)*.16*x)}p.needsUpdate=true})
    }
    const opacidad=v=>{for(const k of fundido){k.opacity=v;k.visible=v>.01}}
    return {grupo,animar,sombras(v){for(const k of repetidos)k.castShadow=v},opacidad,noche,camion,arboles:sitios.map(([x,z,s])=>[x,z,.26*s]),PAD,MESA}
  }
  return {crear,PAD,MESA}
})()
