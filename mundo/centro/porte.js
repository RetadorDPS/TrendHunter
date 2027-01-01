'use strict'
// Transportador del vehículo. Posición, altura de los gatos, ruedas y brazos salen de Traslado.estado.
const Porte=(()=>{
  const T=THREE,{Obra,cartel}=Nucleo,C=Traslado.CARRO,RUEDA=.42,EJES=[-2.2,-1,.2,1.4,2.6,3.8]
  function crear(){
    const grupo=new T.Group(),carro=new T.Group(),marcos=[],naranja='#f08a24',azul='#1d4a63',gris='#39434a',claro='#e3e9eb',o=new Obra()
    for(const s of [-1,1]){const x=s*C.via
      o.caja('pintura',naranja,x,1.02,(C.cola-C.morro)/2,.78,.56,C.cola+C.morro).caja('metal','#59656d',x,1.58,(C.cola-C.morro)/2,.6,.05,C.cola+C.morro-.2)
      for(let i=0;i<9;i++)o.caja('pintura',i%2?'#15191c':'#f2b632',x,1.04,-C.morro-.02+.0*i,.78,.06,.02)
      for(const z of [-1.35,1.35]){o.caja('pintura',gris,x,1.55,z,.62,.3,.62).cil('pintura',azul,x,1.8,z,.17,3.1,.17,16).cil('metal','#dfe5e8',x,4.9,z,.11,.55,.11,14).caja('pintura','#f2b632',x,4.84,z,.42,.1,.42)}
      o.barra('pintura',azul,[x,4.7,-1.35],[x,4.7,1.35],.07,8).barra('metal','#8a979f',[x,1.75,-1.35],[x,2.6,-.35],.05,6).barra('metal','#8a979f',[x,1.75,1.35],[x,2.6,.35],.05,6)
      o.caja('luz','#fff6df',s*(C.via+.1),1.2,-C.morro-.03,.3,.14,.03).caja('luz','#c8452e',x,1.2,C.cola+.02,.34,.12,.03)}
    o.caja('pintura',naranja,0,1.02,C.cola-.45,2*C.via,.56,.8).caja('pintura',claro,-.95,1.58,C.cola-.5,1.7,1.05,.95).caja('pintura',azul,1,1.58,C.cola-.5,1.5,.75,.95).caja('metal','#15191c',-.95,1.8,C.cola,1.3,.6,.03).cil('metal','#8a979f',-.3,2.63,C.cola-.5,.07,.5,.07,10)
    for(const x of [-2.25,2.25])o.cil('pintura',naranja,x,1.6,C.cola-.4,.09,.35,.09,12)
    carro.add(o.grupo());{const c=cartel(1.35,.34,'GÉNESIS',{fondo:'#1d4a63'});c.position.set(1,1.97,C.cola-.015);carro.add(c)}
    // Cada marco corre por sus dos postes. El brazo es un arco que abraza el aro de la base.
    for(const s of [-1,1]){
      const marco=new T.Group(),brazo=new T.Group(),m=new Obra(),b=new Obra(),x=s*C.via
      for(const z of [-1.35,1.35])m.cil('pintura',naranja,x,-.26,z,.25,.52,.25,16);m.caja('pintura',naranja,x,-.17,0,.26,.34,2.7)
      const arco=new T.TorusGeometry(1.29,.09,10,24,1.34);arco.rotateX(Math.PI/2);arco.rotateY(s>0?.67:Math.PI+.67);b.poner('metal','#c8d0d4',arco)
      for(const z of [-.62,.62])b.barra('pintura',azul,[s*1.16,0,z],[s*2.1,0,z],.075,10);b.caja('pintura',gris,s*1.36,-.16,0,.12,.32,1)
      brazo.add(b.grupo());const k=new Obra();for(const z of [-.78,.78])k.caja('pintura','#f2b632',s*1.02,.08,z,.22,.16,.22);const cierre=k.grupo();brazo.add(cierre)
      marco.add(m.grupo(),brazo);carro.add(marco);marcos.push({marco,brazo,cierre,s})
    }
    // Ruedas instanciadas: giran con la dirección y ruedan lo que avanza el transportador.
    const n=EJES.length*4,una=new Obra();una.poner('mate','#15191c',new T.CylinderGeometry(RUEDA,RUEDA,.3,22),0,0,0,0,0,Math.PI/2).poner('metal','#c8d0d4',new T.CylinderGeometry(.22,.22,.31,16),0,0,0,0,0,Math.PI/2);for(let i=0;i<5;i++){const a=i*2*Math.PI/5;una.poner('metal','#4a555c',new T.BoxGeometry(.33,.07,.07),0,Math.cos(a)*.14,Math.sin(a)*.14)}
    const mallas=una.grupo().children.map(k=>{const q=new T.InstancedMesh(k.geometry,k.material,n);q.instanceMatrix.setUsage(T.DynamicDrawUsage);q.castShadow=q.receiveShadow=true;q.frustumCulled=false;grupo.add(q);return q})
    const ejes=new T.InstancedMesh((()=>{const e=new Obra();e.caja('pintura',gris,0,.05,0,.14,.62,.3);return e.grupo().children[0].geometry})(),Nucleo.mat.pintura,n/2);ejes.instanceMatrix.setUsage(T.DynamicDrawUsage);ejes.castShadow=true;ejes.frustumCulled=false;grupo.add(ejes)
    const gente=Personal.crear([{rol:'logística'},{rol:'logística'},{rol:'inspección'},{rol:'grúa'}]),sitios=[[-4.3,-1.6],[4.3,-1.6],[-4.3,4.2],[4.3,4.2]];grupo.add(carro,gente.grupo)
    const M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ'),P=new T.Vector3(),U=new T.Vector3(1,1,1);let rodado=0,antes=null
    function actualizar(q,t,dt,cierres=true,conGente=true){
      const a=q.rueda*Math.PI/180;if(antes){const d=(q.x-antes[0])*-Math.sin(a)+(q.z-antes[1])*-Math.cos(a);rodado=(rodado-d/RUEDA)%(2*Math.PI)}
      const paso=antes?Math.hypot(q.x-antes[0],q.z-antes[1]):0;antes=[q.x,q.z];carro.position.set(q.x,q.suelo,q.z)
      for(const k of marcos){k.marco.position.y=q.rel+C.brazo;k.brazo.position.x=k.s*(1-q.brazos)*.55;k.cierre.visible=cierres&&q.brazos>.98}
      let i=0,j=0;for(const s of [-1,1])for(const e of EJES){const x=q.x+s*C.via,z=q.z+e,y=Traslado.suelo(x,z)+RUEDA+.03;for(const l of [-.24,.24]){E.set(rodado,a,0);P.set(x+Math.cos(a)*l,y,z-Math.sin(a)*l);M4.compose(P,Q.setFromEuler(E),U);for(const m of mallas)m.setMatrixAt(i,M4);i++}E.set(0,a,0);M4.compose(P.set(x,y,z),Q.setFromEuler(E),U);ejes.setMatrixAt(j++,M4)}
      for(const m of mallas)m.instanceMatrix.needsUpdate=true;ejes.instanceMatrix.needsUpdate=true
      gente.grupo.visible=conGente;if(!conGente)return
      gente.lista.forEach((p,i)=>{const x=q.x+sitios[i][0],z=Math.max(q.z+sitios[i][1],-57+i%2*.1),d=Math.hypot(x-p.x,z-p.z);if(d>.003&&d<9){p.paso+=Math.min(.42,d*4.3);p.accion='caminar';p.giro=Math.atan2(p.x-x,p.z-z)}else if(!paso){p.accion=i===3?'tableta':i===0&&q.etapa!=='carretera'?'senalar':'esperar';p.giro=Math.atan2(x-q.x,z-q.z)}p.x=x;p.z=z;p.y=0})
      gente.dibujar(t)
    }
    const discos=q=>[-1,1].flatMap(s=>[-2.2,-1,.2,1.4,2.6,3.8].map(z=>[q.x+s*C.via,q.z+z,.5])).concat([[q.x-1.1,q.z+C.cola-.5,.7],[q.x+1.1,q.z+C.cola-.5,.7]])
    return {grupo,actualizar,discos,medir:()=>({carro:carro.position.toArray(),marco:marcos[0].marco.position.y,brazo:marcos[1].brazo.position.x,cierre:marcos[0].cierre.visible})}
  }
  return {crear,EJES}
})()
if(typeof module!=='undefined')module.exports=Porte
