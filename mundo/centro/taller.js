'use strict'
// Nave de integración. Grúa, carro, robot, plataforma y piezas siguen el estado del planificador.
const Taller=(()=>{
  const T=THREE,{Obra,lienzo,cartel,azar,grano,limitar,mezcla}=Nucleo,M=Montaje
  const acero='#5d6b75',claro='#dfe5e8',amarillo='#f2b632',azul='#1d4a63',naranja='#f08a24'
  const Z=13,BAJO=[-36,-11,13],ALTO=[-11,13,36]
  function crear(){
    const grupo=new T.Group(),interior=new T.Group(),casco=new T.Group();grupo.add(interior,casco)
    // --- Suelo epoxi con marcas.
    const suelo=new T.Mesh(new T.PlaneGeometry(49,26),new T.MeshStandardMaterial({roughness:.34,metalness:.05,map:lienzo(2048,1088,(g,w,h)=>{
      g.fillStyle='#aab4b8';g.fillRect(0,0,w,h);grano(g,w,h,16000,.05)
      const u=w/49,px=x=>(x+36)*u,pz=z=>(z+13)*u
      g.strokeStyle='rgba(70,85,92,.35)';g.lineWidth=2;for(let x=-36;x<13;x+=6){g.beginPath();g.moveTo(px(x),0);g.lineTo(px(x),h);g.stroke()}
      for(let z=-13;z<13;z+=6.5){g.beginPath();g.moveTo(0,pz(z));g.lineTo(w,pz(z));g.stroke()}
      g.fillStyle='#7f9aa3';g.fillRect(px(-35),pz(-1.7),px(-5)-px(-35),3.4*u)
      g.strokeStyle='#f2b632';g.lineWidth=7;g.strokeRect(px(-35),pz(-1.7),px(-5)-px(-35),3.4*u)
      g.fillStyle='#8fa1a8';g.beginPath();g.arc(px(0),pz(0),5.4*u,0,7);g.fill();g.lineWidth=10;g.stroke()
      for(let i=0;i<48;i+=2){g.beginPath();g.strokeStyle='#22282c';g.lineWidth=10;g.arc(px(0),pz(0),5.4*u,i*Math.PI/24,(i+1)*Math.PI/24);g.stroke()}
      g.fillStyle='#6fae8c';g.fillRect(px(-34),pz(7.4),px(11)-px(-34),1.5*u);g.fillStyle='#fff';g.font='700 '+.9*u+'px system-ui';g.textBaseline='middle';g.fillText('PASO DE PERSONAL',px(-22),pz(8.2));g.fillText('PASO DE PERSONAL',px(-1),pz(8.2))
      M.piezas.forEach((p,i)=>{const[x,z]=p.ranura;g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(px(x-1.55),pz(z-1.55),3.1*u,3.1*u);g.font='800 '+.9*u+'px system-ui';g.textAlign='center';g.fillText(String(i+1),px(x),pz(z+2.35));g.textAlign='left'})
    })}))
    suelo.rotation.x=-Math.PI/2;suelo.position.set(-11.5,.02,0);suelo.receiveShadow=true;interior.add(suelo)
    // --- Estructura interior: paredes que solo se ven desde dentro.
    const o=new Obra(),pared='#c9d2d6',zoc='#3f5f70'
    const fondo=(x0,x1,h)=>{o.plano('mate',pared,(x0+x1)/2,h/2,-Z,x1-x0,h).plano('mate',zoc,(x0+x1)/2,1.1,-Z+.03,x1-x0,2.2)}
    fondo(...BAJO);fondo(...ALTO)
    o.plano('mate','#bcc7cc',-36,6.5,0,26,13,0,Math.PI/2).plano('mate','#bcc7cc',13,18,0,26,36,0,-Math.PI/2).plano('mate','#bcc7cc',-11,24.5,0,26,23,0,Math.PI/2)
    o.plano('mate','#7d8b93',-23.5,13,0,25,26,Math.PI/2).plano('mate','#7d8b93',1,36,0,24,26,Math.PI/2)
    for(let x=-36;x<-11;x+=5){o.caja('pintura',acero,x+.2,0,-12.7,.34,12.6,.5);o.celosia('#8796a0',[x+.2,12,-12.6],[x+.2,12,12.6],.8,14,.05)
      for(const z of [-7,0,7])o.caja('luz','#fff6df',x+2.6,12.15,z,2.4,.06,.5)}
    for(const x of [-10.8,-2.9,5,12.8]){o.caja('pintura',acero,x,0,-12.6,.5,35.6,.7);o.celosia('#8796a0',[x,34.6,-12.5],[x,34.6,12.5],1.1,13,.06)}
    for(let y=4;y<34;y+=4)o.caja('pintura',acero,1,y,-12.7,24,.18,.25)
    for(const x of [-7,1,9])for(const z of [-7,0,7])o.caja('luz','#fff6df',x,33.9,z,2.6,.06,.7)
    for(const [a,b,y,h] of [[-10.3,-3.4,26,5],[-2.4,4.5,26,5],[5.5,12.3,26,5]])for(let k=0;k<4;k++){const w=(b-a)/4;o.caja('luz','#a9d6ea',a+w*(k+.5),y,-12.94,w-.16,h,.04)}
    for(let x=-34;x<-12;x+=5)for(let k=0;k<3;k++)o.caja('luz','#a9d6ea',x+1.4*k-.2,8.2,-12.94,1.28,2.2,.04)
    // Carriles de la grúa y ménsulas.
    for(const z of [-11.6,11.6]){o.caja('pintura',amarillo,1,31,z,24,.55,.5).caja('metal','#7a858c',1,31.55,z,24,.12,.14);for(const x of [-10.8,-2.9,5,12.8])o.caja('pintura',acero,x,30.2,z<0?-12.1:12.3,.45,.8,1.1)}
    // Pasarelas de acceso al fondo.
    for(const y of [10,20]){o.caja('metal','#6c7880',-5.6,y,-11.9,10,.12,1.5);for(let x=-10.5;x<-.8;x+=1.6)o.barra('pintura',amarillo,[x,y+.1,-11.2],[x,y+1.15,-11.2],.03,6);o.barra('pintura',amarillo,[-10.6,y+1.15,-11.2],[-.7,y+1.15,-11.2],.035,6).barra('pintura',amarillo,[-10.6,y+.65,-11.2],[-.7,y+.65,-11.2],.025,6)}
    // Soporte central.
    for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;o.barra('pintura',naranja,[Math.cos(a)*1.75,0,Math.sin(a)*1.75],[Math.cos(a)*1.25,M.SOPORTE-.05,Math.sin(a)*1.25],.13,12).caja('metal','#39434a',Math.cos(a)*1.75,0,Math.sin(a)*1.75,.6,.08,.6)}
    o.poner('pintura',naranja,new T.TorusGeometry(1.27,.1,10,40),0,M.SOPORTE-.1,0,Math.PI/2)
    // Apoyos de almacén con hueco para el carro.
    const apoyo=(x,z)=>{for(const a of [-1.42,1.42])for(const b of [-1.1,1.1])o.caja('pintura',azul,x+a,0,z+b,.13,1.5,.13);for(const a of [-1.42,1.42])o.caja('pintura',azul,x+a,1.45,z,.13,.13,2.4)
      for(const a of [-1,1])o.caja('metal','#7a858c',x+a*1.22,1.46,z,.5,.1,1.2)}
    for(const p of M.piezas)apoyo(...p.ranura)
    // Carril del robot.
    for(const z of [-.45,.45])o.caja('metal','#77838b',-22.5,0,M.CARRIL_ROBOT+z,24,.16,.14);o.caja('mate','#2c353b',-22.5,0,M.CARRIL_ROBOT,24,.06,1.3)
    // Bancos, armarios, estanterías, puestos de control.
    for(let i=0;i<4;i++){const x=4.3+i*2.25;o.caja('pintura','#e8ecee',x,.82,-11.6,2,.08,.95);for(const a of [-.85,.85])o.caja('metal','#59656d',x+a,0,-11.6,.09,.82,.8)
      for(const a of [-.45,.45]){o.caja('pintura','#1a2126',x+a,1.12,-11.85,.78,.5,.05,-.06).caja('luz',i%2?'#1f7d86':'#245f8c',x+a,1.15,-11.815,.72,.44,.01,-.06).caja('metal','#59656d',x+a,.9,-11.87,.08,.24,.06)}
      o.caja('pintura','#20272c',x,.9,-11.4,.9,.03,.28)}
    for(let i=0;i<5;i++){const x=-34.6+i*1.7;o.caja('pintura',i%2?'#b33f34':'#27506a',x,0,10.9,1.5,1.05,.7);for(let k=0;k<4;k++)o.caja('metal','#c6ced2',x,.16+k*.22,10.53,1.3,.03,.03)}
    for(const z of [9.9,11.6])for(let k=0;k<3;k++)o.caja('metal','#68757d',-19,.2+k*1.5,z,7,.07,1.1)
    for(const x of [-22.4,-15.6])for(const z of [9.4,12.1])o.caja('pintura',azul,x,0,z,.12,4.4,.12)
    for(let i=0;i<26;i++){const c=['#a8763f','#8c9aa3','#d8dde0','#e28a33'][i%4];o.caja('mate',c,-22+azar()*6.2,.28+Math.floor(azar()*3)*1.5,azar()>.5?9.9:11.6,.5+azar()*.5,.35+azar()*.5,.6)}
    for(const [x,z] of [[10.8,8.9],[11.9,8.9],[10.8,10.2],[11.9,10.2]])for(let k=0;k<2;k++)o.cil('pintura',k?'#9fb0b8':'#c7d1d6',x,.1+k*1.2,z,.42,1.1,.42,18)
    o.caja('pintura',amarillo,11.35,0,9.55,2.3,.1,2.4)
    // Conducciones del muro.
    for(let i=0;i<4;i++)o.barra('metal',['#c45b3a','#3f7ea6','#b9c2c7','#c9a23a'][i],[-35.5,11-i*.32,-12.6],[-11.3,11-i*.32,-12.6],.08,8)
    for(const x of [6.4,7.1]){o.barra('metal','#b9c2c7',[x,0,-12.5],[x,30,-12.5],.14,12)}
    interior.add(o.grupo())
    for(const [w,h,t,x,y,z] of [[9,1.3,'INTEGRACIÓN DE VEHÍCULOS',-24,6.9,-12.9],[3,.7,'SOLDADURA',-32,4.3,-12.88],[3.4,.7,'CARGA ÚTIL',-14.4,4.3,-12.88],[1.5,2.2,'01',-9.6,4.4,-12.88],[2.6,.5,'CONTROL DE CALIDAD',7.6,2.6,-12.88]]){
      const c=cartel(w,h,t,{fondo:t==='01'?'#f08a24':'#14394b'});c.position.set(x,y,z);interior.add(c)}
    // Pantalla con el estado real del planificador.
    const lona=document.createElement('canvas');lona.width=1024;lona.height=576
    const tex=new T.CanvasTexture(lona);tex.colorSpace=T.SRGBColorSpace
    const pantalla=new T.Mesh(new T.PlaneGeometry(8,4.5),new T.MeshBasicMaterial({map:tex}));pantalla.position.set(7.3,6.6,-12.3);interior.add(pantalla)
    const mo=new Obra();mo.caja('pintura','#151b1f',7.3,4.2,-12.5,8.3,4.8,.3);interior.add(mo.grupo())
    let ultimo=''
    function pintar(plan,e){
      const k=e.activas.at(-1),clave=[e.hechas,e.colocadas,e.rechazos,k?.id,Math.floor(e.t/120)].join()
      if(clave===ultimo)return;ultimo=clave
      const g=lona.getContext('2d');g.fillStyle='#06222e';g.fillRect(0,0,1024,576);g.fillStyle='#0c3443';g.fillRect(0,0,1024,92)
      g.fillStyle='#bdf3e4';g.font='700 46px system-ui';g.textAlign='left';g.fillText('MONTAJE VIRTUAL',34,62);g.textAlign='right'
      const h=e.t/3600;g.fillText('T+'+Math.floor(h)+' h '+String(Math.floor(h%1*60)).padStart(2,'0'),990,62);g.textAlign='left'
      M.piezas.forEach((p,i)=>{const q=e.piezas[i],y=146+i*42,ok=q.inspeccion==='aprobada',mal=q.inspeccion==='rechazada'
        g.fillStyle='#d9eef2';g.font='500 29px system-ui';g.fillText(p.nombre,34,y);g.fillStyle='#12414f';g.fillRect(430,y-22,330,24)
        const f=(q.previo*.3+(q.modo==='colocado'?.3:q.modo==='gancho'?.15:0)+q.union*.25+(ok?.15:0));g.fillStyle=mal?'#ff8d6b':ok?'#4fe0b5':'#ffc15c';g.fillRect(430,y-22,330*f,24)
        g.fillStyle=mal?'#ffb39c':'#a8cdd4';g.font='500 25px system-ui';g.fillText(mal?'Rechazada':ok?'Aprobada':q.modo==='colocado'?'En unión':q.modo==='gancho'?'En grúa':q.modo==='transporte'?'En carro':q.previo<1&&q.previo>0?'En taller':'En espera',780,y)})
      g.fillStyle='#ffd08a';g.font='600 30px system-ui';g.fillText(k?(k.pieza===null?'Vehículo':M.piezas[k.pieza].nombre)+' · '+k.nombre:e.terminado?'Montaje terminado y revisado':'Preparando',34,470)
      g.fillStyle='#8fb7c0';g.font='500 25px system-ui';g.fillText(e.hechas+' de '+plan.tareas.length+' tareas · '+e.rechazos+' rechazos de inspección',34,520);tex.needsUpdate=true
    }
    // --- Puente grúa.
    const puente=new T.Group(),b=new Obra()
    for(const x of [-.75,.75])b.caja('pintura',amarillo,x,31.75,0,.42,1,23.4);for(const z of [-11.6,11.6])b.caja('pintura','#39434a',0,31.65,z,2.6,.5,.7)
    b.caja('pintura','#39434a',0,32.75,0,2.1,.7,2).caja('pintura',naranja,0,33.45,-.3,1.1,.5,1.1).cil('metal','#8f9aa1',0,32.9,.6,.35,.9,.35,16)
    puente.add(b.grupo());const rot=cartel(7,.7,'GÉNESIS · 12 t',{fondo:'#f2b632',color:'#1b2327'});rot.position.set(.97,32.25,5);rot.rotation.y=Math.PI/2;puente.add(rot)
    const gancho=new T.Group(),h=new Obra();h.caja('pintura',amarillo,0,.35,0,.55,.7,.4).poner('metal','#454f56',new T.TorusGeometry(.2,.055,8,18,4.4),0,.16,0,0,0,2.4).caja('luz','#ff5a3c',.3,.6,0,.05,.12,.12)
    gancho.add(h.grupo());const cables=new T.Mesh(new T.CylinderGeometry(.025,.025,1,6),new T.MeshStandardMaterial({color:'#2d353a',metalness:.7,roughness:.5}));
    const cables2=cables.clone();puente.add(cables,cables2,gancho);const eslinga=new T.Group(),es=new Obra()
    es.poner('pintura',naranja,new T.TorusGeometry(1.05,.06,8,32),0,-1.35,0,Math.PI/2);for(let i=0;i<4;i++){const a=i*Math.PI/2+.4;es.barra('metal','#39434a',[0,.05,0],[Math.cos(a)*1.05,-1.35,Math.sin(a)*1.05],.025,6)}
    eslinga.add(es.grupo());gancho.add(eslinga);interior.add(puente)
    // --- Carro de transporte.
    const carro=new T.Group(),c=new Obra()
    c.caja('pintura',naranja,0,.28,0,2.3,.32,3).caja('mate','#22292e',0,.2,0,2.36,.12,3.06).caja('pintura','#dfe5e8',0,.6,0,1.5,.14,2).caja('metal','#59656d',0,.74,0,.7,.72,.7).cil('metal','#8f9aa1',0,1.46,0,1.02,.13,1.02,28)
    for(const x of [-.95,.95])for(const z of [-1.1,-.35,.35,1.1])c.poner('mate','#15191c',new T.CylinderGeometry(.21,.21,.22,16),x,.21,z,0,0,Math.PI/2)
    for(const z of [-1.52,1.52])for(let k=-3;k<=3;k++)c.caja('pintura',k%2?'#22292e':amarillo,k*.3,.3,z,.3,.26,.02)
    carro.add(c.grupo());const baliza=new T.Mesh(new T.CylinderGeometry(.07,.08,.14,12),new T.MeshBasicMaterial({color:'#ffae2b'}));baliza.position.set(.9,.68,1.25);carro.add(baliza);interior.add(carro)
    // --- Brazo robótico de dos eslabones con cinemática inversa.
    const robot=new T.Group(),torre=new T.Group(),brazo=new T.Group(),ante=new T.Group(),mun=new T.Group(),L1=1.55,L2=1.5
    {const a=new Obra();a.caja('mate','#2c353b',0,.1,0,1.3,.26,1.25).cil('pintura','#39434a',0,.36,0,.5,.3,.44,24);robot.add(a.grupo())
      const t=new Obra();t.cil('pintura',naranja,0,0,0,.42,.45,.34,24).caja('pintura',naranja,0,.3,0,.42,.55,.5).poner('metal','#39434a',new T.CylinderGeometry(.24,.24,.62,20),0,.75,0,0,0,Math.PI/2);torre.add(t.grupo());torre.position.y=.66
      const u=new Obra();u.caja('pintura',naranja,0,0,0,.3,L1,.34).poner('metal','#39434a',new T.CylinderGeometry(.19,.19,.5,20),0,L1,0,0,0,Math.PI/2).barra('mate','#15191c',[.2,.1,-.1],[.2,L1-.1,-.1],.035);brazo.add(u.grupo());brazo.position.y=.75
      const v=new Obra();v.caja('pintura',naranja,0,0,0,.24,L2-.3,.26).cil('metal','#39434a',0,L2-.35,0,.12,.25,.09,16);ante.add(v.grupo());ante.position.y=L1
      const w=new Obra();w.cil('metal','#8f9aa1',0,-.05,0,.05,.16,.03,12);mun.add(w.grupo());mun.position.y=L2;ante.add(mun);brazo.add(ante);torre.add(brazo);robot.add(torre)}
    robot.position.z=M.CARRIL_ROBOT;interior.add(robot)
    const chispas=new T.Points(new T.BufferGeometry(),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},k:{value:1}},
      vertexShader:'attribute vec4 s;uniform float t,k;varying float a;void main(){float e=fract(t*s.w+s.x*7.);vec3 p=vec3((s.x-.5)*2.,s.y*1.1,-(s.z*1.3+.2))*e*1.1;p.y-=2.4*e*e;a=1.-e;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=max(1.5,k*projectionMatrix[1][1]*(.055*a+.02)/-m.z);gl_Position=projectionMatrix*m;}',
      fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.45,.1),vec3(1.,.95,.8),a),(1.-smoothstep(0.,.5,d))*a);}'}))
    {const N=70,s=new Float32Array(N*4),q=new Float32Array(N*3);for(let i=0;i<N;i++){s[4*i]=azar();s[4*i+1]=azar();s[4*i+2]=azar();s[4*i+3]=1.2+azar()*2}
      chispas.geometry.setAttribute('position',new T.BufferAttribute(q,3));chispas.geometry.setAttribute('s',new T.BufferAttribute(s,4));chispas.frustumCulled=false}
    const arco=new T.PointLight('#9fd4ff',0,11,1.6),brillo=new T.Mesh(new T.SphereGeometry(.06,10,8),new T.MeshBasicMaterial({color:'#eaf7ff'}));interior.add(chispas,arco,brillo)
    const objetivo=new T.Vector3()
    function moverRobot(e,t){
      const r=e.robot;robot.position.x=r.x;const on=r.activo
      let x=0,y=2.9,z=1.1
      if(on){const k=r.f*6%1,fila=Math.floor(r.f*6);x=(fila%2?.5-k:k-.5)*1.5;y=2+fila*.3;z=-Math.sqrt(Math.max(.01,1.44-x*x))-6-M.CARRIL_ROBOT-.1}
      const giro=Math.atan2(x,z),d=Math.hypot(x,z),alto=y-1.41,D=limitar(Math.hypot(d,alto),.3,L1+L2-.03)
      const a=Math.atan2(d,alto),A=Math.acos(limitar((L1*L1+D*D-L2*L2)/(2*L1*D),-1,1)),B=Math.acos(limitar((L1*L1+L2*L2-D*D)/(2*L1*L2),-1,1))
      const f=on?1:.06;torre.rotation.y+=(giro-torre.rotation.y)*f;brazo.rotation.x+=(a-A-brazo.rotation.x)*f;ante.rotation.x+=(Math.PI-B-ante.rotation.x)*f
      chispas.visible=brillo.visible=on;arco.intensity=on?5+3*Math.sin(t*43)*Math.sin(t*31):0
      if(on){objetivo.set(r.x+x,y,M.CARRIL_ROBOT+z);chispas.position.copy(objetivo);brillo.position.copy(objetivo);arco.position.set(r.x+x,y,M.CARRIL_ROBOT+z-.35);chispas.material.uniforms.t.value=t}
    }
    // --- Plataforma anular sobre dos mástiles.
    const pm=new Obra();for(const x of [-3.3,3.3])pm.celosia('#e5b13a',[x,0,-3.7],[x,27.5,-3.7],.6,22,.045).caja('pintura','#39434a',x,0,-3.7,1.3,.35,1.3)
    pm.celosia('#e5b13a',[-3.3,27.2,-3.7],[3.3,27.2,-3.7],.5,6,.04);interior.add(pm.grupo())
    const plataforma=new T.Group(),pl=new Obra(),ri=1.62,re=3.25
    {const g=new T.RingGeometry(ri,re,40),g2=g.clone();pl.poner('metal','#8a979f',g,0,.09,0,-Math.PI/2).poner('metal','#4a555c',g2,0,0,0,Math.PI/2)
      for(const [r,c1,hh] of [[ri,amarillo,.12],[re,amarillo,.16]])pl.poner('pintura',c1,new T.CylinderGeometry(r,r,hh,40,1,true),0,.05,0)
      for(let i=0;i<20;i++){const a=i*Math.PI/10;pl.barra('pintura',amarillo,[Math.cos(a)*re,.1,Math.sin(a)*re],[Math.cos(a)*re,1.15,Math.sin(a)*re],.025,6)}
      for(const y of [.62,1.15])pl.poner('pintura',amarillo,new T.TorusGeometry(re,.03,6,48),0,y,0,Math.PI/2)
      for(const s of [-1,1])pl.caja('pintura','#39434a',s*3.1,-.25,-2.6,.35,.35,2.6).caja('pintura','#39434a',s*3.3,-.3,-3.7,.95,.9,.95)
      pl.caja('pintura','#b33f34',-2.5,.1,.9,.5,.55,.4).caja('pintura','#27506a',2.2,.1,1.6,.55,.5,.4)}
    plataforma.add(pl.grupo());interior.add(plataforma)
    const cabina=new T.Group(),ca=new Obra();ca.caja('metal','#8a979f',0,0,0,1.3,.08,1.3);for(const x of [-.6,.6])for(const z of [-.6,.6])ca.barra('pintura',amarillo,[x,0,z],[x,2.2,z],.035,6);ca.caja('metal','#8a979f',0,2.2,0,1.3,.06,1.3);for(const y of [.6,1.1])ca.barra('pintura',amarillo,[-.6,y,.6],[.6,y,.6],.025,6)
    cabina.add(ca.grupo());cabina.position.set(4.35,0,-3.5);interior.add(cabina)
    // --- Elevador de tijera junto al muro (decorado fijo) y carretilla.
    const dec=new Obra();dec.caja('pintura',naranja,9.4,.25,3.6,1.3,.45,2.3).caja('metal','#8a979f',9.4,3.1,3.6,1.4,.12,2.4);for(let i=0;i<3;i++)for(const x of [8.85,9.95]){dec.barra('metal','#59656d',[x,.7+i*.8,2.6],[x,1.5+i*.8,4.6],.05,6).barra('metal','#59656d',[x,.7+i*.8,4.6],[x,1.5+i*.8,2.6],.05,6)}
    for(const x of [8.75,10.05])for(const z of [2.45,4.75])dec.barra('pintura',amarillo,[x,3.2,z],[x,4.3,z],.03,6);for(const z of [2.45,4.75])dec.barra('pintura',amarillo,[8.75,4.3,z],[10.05,4.3,z],.03,6);for(const x of [8.75,10.05])dec.barra('pintura',amarillo,[x,4.3,2.45],[x,4.3,4.75],.03,6)
    for(const x of [8.85,9.95])for(const z of [2.8,4.4])dec.poner('mate','#15191c',new T.CylinderGeometry(.24,.24,.2,16),x,.24,z,0,0,Math.PI/2)
    interior.add(dec.grupo())
    // --- Piezas del vehículo.
    const piezas=M.piezas.map(p=>{const g=Vehiculo.pieza(p.id,p.alto);interior.add(g);return g})
    // --- Personal.
    const gente=Personal.crear([...M.equipo.map((q,i)=>({...q,x:-9+i*1.5,z:6+i%2})),{rol:'visita',x:6.5,z:5.9,giro:.7},{rol:'visita',x:7.5,z:6.4,giro:.9},{rol:'inspección',x:5.2,z:-10.6},{rol:'inspección',x:9.7,z:-10.6}])
    interior.add(gente.grupo)
    const espera=i=>({x:-10+i*1.55,z:5.2+(i%2)*.8,y:0,g:-.1+(i%3)*.35,a:i%4===1?'tableta':'esperar'})
    function puesto(k,j,e){
      const q=k.pieza===null?null:M.piezas[k.pieza],rx=q?.ranura[0],anillo=a=>({x:Math.sin(a)*2.05,z:Math.cos(a)*2.05,y:e.plataforma.y+.1,g:a,alto:true})
      switch(k.tipo){
        case 'soldadura':return {x:rx-1.9,z:-3.5,y:0,g:-.6,a:'tableta'}
        case 'ensayo':return {x:rx+.3,z:-4.1,y:0,g:.1,a:'teclear'}
        case 'limpieza':return {x:rx-.2,z:-4.4,y:0,g:0,a:'unir'}
        case 'transporte':return {x:e.carro.x+(j?1.75:-1.75),z:Math.max(-3.4,e.carro.z)+(j?.9:1.9),y:0,g:j?Math.PI/2:-Math.PI/2,a:j?'tableta':'senalar',pegado:true}
        case 'izado':return j?{x:-3.9,z:3.5,y:0,g:.9,a:'tableta'}:{x:-5.1,z:3.1,y:0,g:.3,a:'senalar'}
        case 'union':return {...anillo([.5,1.15,-.7,2.4][j]),a:j%2?'agachado':'unir'}
        case 'correccion':return {...anillo([.35,-.6][j]),a:'agachado'}
        case 'inspeccion':return {...anillo(-.75+((e.t-k.inicio)/(k.fin-k.inicio))*1.9),a:'tableta'}
        default:return {...anillo([.3,1.3][j]),a:'tableta'}
      }
    }
    const acceso=y=>({x:4.35,z:-3.2,y})
    let primera=true
    function actualizar(plan,e,t,dt){
      e.piezas.forEach((q,i)=>{piezas[i].position.set(q.x,q.y,q.z);if(i===6&&q.modo==='colocado')piezas[5].visible=false})
      piezas[5].visible=!(e.piezas[6].modo==='colocado'||(e.piezas[6].modo==='gancho'&&e.piezas[6].y<M.piezas[6].base+.4&&e.piezas[6].x>-.1))
      puente.position.x=e.grua.x;const y=e.grua.gancho;gancho.position.y=y;eslinga.visible=e.grua.pieza!==null
      for(const [k,x] of [[cables,-.15],[cables2,.15]]){k.scale.y=32.7-y-.9;k.position.set(x,(32.7+y+.9)/2,0)}
      carro.position.set(e.carro.x,0,e.carro.z);baliza.material.color.set(e.carro.activo&&Math.sin(t*9)>0?'#ffd27a':'#8a4b12')
      moverRobot(e,t);plataforma.position.y=e.plataforma.y
      const destinos={};for(const k of e.activas)k.personal.forEach((id,j)=>{destinos[id]=puesto(k,j,e)})
      let sube=0
      gente.lista.forEach((p,i)=>{
        if(i>=M.equipo.length){p.accion=i===12?'senalar':i===13?'esperar':'teclear';return}
        const d=destinos[i]||espera(i),arriba=p.y>.05
        if(primera){p.x=d.x;p.z=d.z;p.y=d.y;p.giro=d.g;p.accion=d.a;return}
        let camino
        if(d.alto){
          const en=Math.hypot(p.x,p.z)<3.3&&arriba
          camino=en?[]:arriba?[acceso(d.y)]:[...(Math.hypot(p.x-4.35,p.z+3.2)>.05?[{x:5.2,z:p.z>1?3.2:-3.2,y:0}].filter(()=>p.x<4.9&&p.z>-1):[]),acceso(0),acceso(d.y)]
          if(en){p.y=d.y;const a=Math.atan2(p.x,p.z),b=Math.atan2(d.x,d.z);let df=b-a;if(df>Math.PI)df-=2*Math.PI;if(df<-Math.PI)df+=2*Math.PI
            if(Math.abs(df)>.1){const s=a+Math.sign(df)*Math.min(Math.abs(df),.5);camino=[{x:Math.sin(s)*2.35,z:Math.cos(s)*2.35,y:d.y}]}else camino=[d]
          }else if(arriba&&Math.abs(p.y-d.y)<.05)camino=[{x:Math.sin(1.9)*2.5,z:Math.cos(1.9)*2.5,y:d.y}]
          else if(!arriba&&Math.hypot(p.x-4.35,p.z+3.2)<.06)camino=[acceso(d.y)]
        }else if(arriba){
          const r=Math.hypot(p.x,p.z)
          if(r<3.6&&Math.hypot(p.x-4.35,p.z+3.2)>.1){const a=Math.atan2(p.x,p.z),df=1.9-a;camino=Math.abs(df)>.2?[{x:Math.sin(a+Math.sign(df)*.4)*2.35,z:Math.cos(a+Math.sign(df)*.4)*2.35,y:p.y}]:[acceso(p.y)]}
          else camino=[acceso(0)]
        }else{
          // Rodea el soporte central y los mástiles.
          const cruza=Math.abs(p.z-d.z)>1.5&&Math.min(p.x,d.x)<3&&Math.max(p.x,d.x)>3.2
          camino=cruza&&p.z<1&&p.x>3?[{x:5.2,z:3.6,y:0},d].slice(p.z<3.3?0:1):[d]
        }
        if(d.pegado&&Math.hypot(p.x-d.x,p.z-d.z)<.5&&!arriba){const dx=d.x-p.x,dz=d.z-p.z;if(Math.hypot(dx,dz)>.004){p.paso+=Math.hypot(dx,dz)*4.3;p.accion='caminar';gente.girar(p,Math.atan2(-dx,-dz),dt)}else{p.accion=d.a;gente.girar(p,d.g,dt)};p.x=d.x;p.z=d.z}
        else if(gente.ir(i,camino,dt,d.pegado?3.4:2.3)&&Math.hypot(p.x-d.x,p.z-d.z)<.3){p.accion=d.a;gente.girar(p,d.g,dt)}
        if(Math.abs(p.x-4.35)<.3&&Math.abs(p.z+3.2)<.4)sube=Math.max(sube,p.y)
      })
      primera=false;cabina.position.y+=(sube-cabina.position.y)*Math.min(1,dt*9);gente.dibujar(t);pintar(plan,e)
    }
    // Cara interior de la fachada. Solo se ve desde dentro, así la vista de montaje sigue abierta.
    const frente=new Obra();frente.plano('mate',pared,-23.5,6.5,12.9,25,13,0,Math.PI).plano('mate',zoc,-23.5,1.1,12.87,25,2.2,0,Math.PI).plano('mate',pared,-9.25,18,12.9,3.5,36,0,Math.PI).plano('mate',pared,11.25,18,12.9,3.5,36,0,Math.PI).plano('mate',pared,1,33.5,12.9,17,5,0,Math.PI)
    frente.caja('pintura',amarillo,-7.5,0,12.75,.18,4,.1).caja('pintura',amarillo,9.5,0,12.75,.18,4,.1);interior.add(frente.grupo({sombra:false}))
    // --- Exterior del edificio, visible solo desde el campus.
    const x=new Obra(),chapa='#e3e9eb'
    const panel=(a,b,y0,y1,z,ry)=>{x.plano('pintura',chapa,(a+b)/2,(y0+y1)/2,z,Math.abs(b-a),y1-y0,0,ry||0);for(let u=Math.min(a,b)+1;u<Math.max(a,b);u+=1.5)x.caja('pintura','#cfd8dc',u,y0,z,.1,y1-y0,.09)}
    panel(-36,-11,0,13,13.2);panel(-11,-7.5,0,36,13.2);panel(9.5,13,0,36,13.2);panel(-7.5,9.5,31,36,13.2)
    panel(-36,-11,0,13,-13.2,Math.PI);panel(-11,13,0,36,-13.2,Math.PI)
    for(const z of [-13.2,13.2])x.caja('pintura',azul,-36.2,0,z,.42,13,.42);x.plano('pintura',chapa,-36.32,6.5,0,26.4,13,0,-Math.PI/2).plano('pintura',chapa,13.2,18,0,26.4,36,0,Math.PI/2).plano('pintura',chapa,-11.2,24.5,0,26.4,23,0,-Math.PI/2)
    for(let z=-12.5;z<13;z+=1.5){x.caja('pintura','#cfd8dc',-36.34,0,z,.09,13,.1).caja('pintura','#cfd8dc',13.2,0,z,.09,36,.1).caja('pintura','#cfd8dc',-11.2,13,z,.09,23,.1)}
    x.caja('pintura',azul,-23.6,13,0,25.6,.6,27.2).caja('pintura',azul,1,36,0,25.2,.8,27.4).caja('pintura',naranja,1,35.5,13.3,25,.45,.2).caja('pintura',naranja,-23.6,12.5,13.3,25,.4,.2)
    for(let i=0;i<5;i++)x.caja('pintura',i%2?'#d3dbdf':'#dbe2e5',-6.9+i*.28,0,13.5+i*.16,1.2,31,.12)
    for(const a of [-7.7,9.7])x.caja('pintura',azul,a,0,13.4,.5,31.3,.5);x.caja('pintura',azul,1,31,13.4,17.8,.6,.5)
    for(let i=0;i<8;i++)x.caja('luz','#9fc9da',-33.5+i*2.8,8,13.26,2.2,2.4,.06)
    for(let i=0;i<3;i++)x.caja('pintura','#8fa0a9',-32+i*6,0,13.32,4,4.6,.14).caja('pintura','#39434a',-32+i*6,4.7,13.5,4.6,.2,.7)
    for(let i=0;i<4;i++)x.caja('metal','#9aa6ad',-31+i*5.2,13.6,-4+(i%2)*7,2.2,1.3,2.2).cil('metal','#7d8a92',-31+i*5.2,14.9,-4+(i%2)*7,.6,.4,.6,16)
    casco.add(x.grupo());const c1=cartel(13,3.2,'GÉNESIS',{fondo:null,color:'#14394b',alto:.85});c1.position.set(13.5,26,0);c1.rotation.y=Math.PI/2;casco.add(c1)
    const c2=cartel(14,2.4,'GÉNESIS  ·  CENTRO AEROESPACIAL',{fondo:null,color:'#14394b',alto:.5});c2.position.set(-25,11,13.45);casco.add(c2)
    // Desde fuera, el interior solo se ve por el portón, que mira al sur. De lejos, sin las piezas menudas.
    interior.userData.sala=en=>{if(!casco.visible)return 1;const m=interior.matrixWorld.elements,x=en.x-m[12],y=en.y-m[13],z=en.z-m[14];if(x>-36.5&&x<13.5&&z>-13.5&&z<13.5&&y<37)return 1;return z<13.2?Infinity:Math.hypot(x-1,z-13)>60?2.5:1}
    return {grupo,interior,casco,actualizar,piezas,gente,reiniciar(){primera=true;ultimo=''},vaciar(v){piezas.forEach((p,i)=>{if(v)p.visible=false;else if(i!==5)p.visible=true})},tam(k){chispas.material.uniforms.k.value=k},carro,puente,medir:()=>({piezas:piezas.map(p=>p.position.toArray()),grua:puente.position.x,gancho:gancho.position.y,plataforma:plataforma.position.y,robot:robot.position.x})}
  }
  return {crear}
})()
