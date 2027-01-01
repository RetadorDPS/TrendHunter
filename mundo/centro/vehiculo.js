'use strict'
// Vehículo civil ficticio. Medidas exteriores tomadas del planificador. Interior no representado.
const Vehiculo=(()=>{
  const T=THREE,{Obra,lienzo}=Nucleo,R=1.2
  const blanco='#eef1f2',negro='#20262b',naranja='#f08a24',titanio='#8b9299',cobre='#9a6a48'
  const campana=(r0,r1,h)=>{const v=[];for(let i=0;i<=14;i++){const f=i/14;v.push(new T.Vector2(r0+(r1-r0)*Math.pow(f,.62),-h*f))}return v}
  function tobera(o,x,y,z,r0,r1,h){
    o.poner('metal',cobre,new T.LatheGeometry(campana(r0,r1,h),22),x,y,z)
    const dentro=new T.LatheGeometry(campana(r0*.93,r1*.95,h).reverse(),22);o.poner('mate','#171310',dentro,x,y,z)
    o.cil('metal',titanio,x,y,z,r0*1.15,h*.28,r0*.8,14)
    for(let i=1;i<4;i++)o.poner('metal',titanio,new T.TorusGeometry(r0+(r1-r0)*Math.pow(i/4,.62)+.012,.016,5,20),x,y-h*i/4,z,Math.PI/2)
  }
  let pintado
  function piel(h,texto){
    const t=lienzo(1024,512,(g,w,a)=>{
      g.fillStyle=blanco;g.fillRect(0,0,w,a);Nucleo.grano(g,w,a,900,.05)
      g.strokeStyle='rgba(90,105,115,.32)';g.lineWidth=2
      for(let i=1;i<5;i++){g.beginPath();g.moveTo(0,a*i/5);g.lineTo(w,a*i/5);g.stroke()}
      for(let i=0;i<8;i++){g.beginPath();g.moveTo(w*i/8,0);g.lineTo(w*i/8,a);g.stroke()}
      if(texto)for(const u of [.1,.6]){g.save();g.translate(w*u,a*.5);g.rotate(-Math.PI/2);g.fillStyle='#14394b';g.textAlign='center';g.textBaseline='middle'
        g.font='800 118px system-ui,sans-serif';g.fillText(texto,0,0);g.restore();g.fillStyle=naranja;g.fillRect(w*u+78,a*.14,14,a*.72)}
    })
    const m=new T.Mesh(new T.CylinderGeometry(R,R,h,48,1,true),new T.MeshStandardMaterial({map:t,roughness:.36,metalness:.06}))
    m.position.y=h/2;m.castShadow=m.receiveShadow=true;return m
  }
  const aro=(o,y,c=titanio,g=.05)=>o.poner('metal',c,new T.TorusGeometry(R+.005,g,8,48),0,y,0,Math.PI/2)
  function pernos(o,y){for(let i=0;i<48;i++){const a=i*Math.PI/24;o.caja('metal','#c9ced2',Math.cos(a)*(R+.035),y-.045,Math.sin(a)*(R+.035),.05,.09,.05,0,-a)}}
  function pieza(id,alto){
    const o=new Obra(),g=new T.Group()
    if(id==='motores'){
      o.cil('pintura',negro,0,0,0,R,1.5,R,48).cil('metal',titanio,0,-.05,0,R*.98,.06,R*.98,40)
      for(let i=0;i<12;i++){const a=i*Math.PI/6;o.caja('metal','#4a535a',Math.cos(a)*(R+.02),.08,Math.sin(a)*(R+.02),.07,1.34,.16,0,-a)}
      tobera(o,0,-.05,0,.15,.38,.85)
      for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;tobera(o,Math.cos(a)*.74,-.05,Math.sin(a)*.74,.15,.38,.85)
        o.caja('pintura',negro,Math.cos(a)*1.55,-.1,Math.sin(a)*1.55,.95,1.35,.07,0,-a).caja('pintura',naranja,Math.cos(a)*1.98,-.1,Math.sin(a)*1.98,.09,1.35,.085,0,-a)}
      const p=piel(alto-1.5);p.position.y+=1.5;g.add(p);aro(o,1.5)
    }
    if(id==='tanque1'||id==='tanque2'){
      g.add(piel(alto,id==='tanque2'?'GÉNESIS':''));o.caja('pintura','#dfe4e6',R+.04,.1,0,.16,alto-.2,.24)
      o.poner('metal','#b9c0c4',new T.SphereGeometry(R*.985,32,10,0,2*Math.PI,0,Math.PI/2).scale(1,.3,1),0,alto-.02,0)
      for(let i=0;i<9;i++)o.caja('metal',titanio,R+.06,.35+i*.53,0,.15,.05,.34)
    }
    if(id==='interetapa'){
      o.poner('pintura','#2a3137',new T.CylinderGeometry(R,R,alto,48,1,true),0,alto/2,0);o.poner('mate','#15191c',new T.CylinderGeometry(R*.97,R*.97,alto,32,1,true).scale(-1,1,1),0,alto/2,0)
      for(let i=0;i<16;i++){const a=i*Math.PI/8;o.caja('pintura','#39434a',Math.cos(a)*(R+.01),.1,Math.sin(a)*(R+.01),.04,alto-.2,.09,0,-a)}
      aro(o,alto-.1,naranja,.045)
    }
    if(id==='etapa2'){
      tobera(o,0,0,0,.2,.72,1.35);o.cil('metal','#a9b0b5',0,-.02,0,R*.97,.08,R*.97,40)
      const p=piel(alto);g.add(p);o.poner('pintura','#14394b',new T.CylinderGeometry(R+.006,R+.006,.7,48,1,true),0,alto-.75,0)
      o.caja('pintura','#dfe4e6',-R-.03,.2,0,.14,alto-.4,.22);o.cil('metal',titanio,0,alto-.06,0,R*.97,.07,R*.97,40)
    }
    if(id==='satelite'){
      o.cil('metal','#aeb5ba',0,0,0,.95,.5,.5,32).caja('metal','#c9a24a',0,.5,0,1.05,1.35,1.05)
      for(const s of [-1,1]){for(let k=0;k<3;k++)o.caja('pintura',k%2?'#1f3f7a':'#274f92',s*(.58+k*.06),.55,0,.035,1.22,.98);o.cil('metal','#dfe4e6',s*.3,1.85,.3,.05,.3)}
      o.poner('pintura',blanco,new T.SphereGeometry(.42,22,8,0,2*Math.PI,0,Math.PI/2.6).scale(1,.7,1),0,2.02,0,Math.PI)
      o.cil('metal',titanio,0,1.85,0,.03,.45);for(const s of [-1,1])o.caja('metal','#e0bb62',0,.62,s*.535,.8,1.05,.03)
    }
    if(id==='cofia'){
      for(const s of [0,1]){
        const c=new Obra(),v=[],d=[]
        for(let i=0;i<=22;i++){const f=i/22,h=f*alto,u=Math.max(0,(h-1.6)/(alto-1.6)),r=(R+.005)*Math.sqrt(Math.max(0,1-Math.pow(u,2.1)));v.push(new T.Vector2(Math.max(.001,r),h));d.unshift(new T.Vector2(Math.max(.001,r*.965),h))}
        c.poner('pintura',blanco,new T.LatheGeometry(v,24,s*Math.PI,Math.PI));c.poner('mate','#cfd5d8',new T.LatheGeometry(d,24,s*Math.PI,Math.PI))
        c.poner('pintura',naranja,new T.CylinderGeometry(R+.014,R+.014,.16,24,1,true,s*Math.PI,Math.PI),0,.5,0)
        const k=c.grupo();k.name='mitad'+s;g.add(k)
      }
    }
    if(id!=='satelite'&&id!=='cofia'){aro(o,.04);pernos(o,.06)}
    g.add(o.grupo());return g
  }
  return {pieza,R}
})()
