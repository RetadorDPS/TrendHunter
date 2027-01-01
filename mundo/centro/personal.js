'use strict'
// Figuras articuladas por instancias. La postura depende de la acción asignada por las reglas.
const Personal=(()=>{
  const T=THREE,{Obra}=Nucleo,tau=2*Math.PI
  const X=new T.Vector3(1,0,0),m=new T.Matrix4(),r=new T.Matrix4(),k=new T.Matrix4()
  const pieles=['#8d5a3b','#c98f6b','#e0ac86','#6b4530','#b77b57'],cascos={grúa:'#f4c430',logística:'#f08a24',soldadura:'#3b7dd8',montaje:'#f4f6f7',inspección:'#3fbf8a',visita:'#f4f6f7',ciencia:'#3a2a20'}
  const ropas={grúa:'#27445c',logística:'#27445c',soldadura:'#4d5861',montaje:'#27445c',inspección:'#dfe6ea',visita:'#4a4f6a',ciencia:'#2c4253'}
  function crear(gente){
    const n=gente.length,grupo=new T.Group(),blanco=new T.Color('#fff')
    const capa=(r,L)=>new T.CapsuleGeometry(r,L,3,10)
    const unir=f=>{const o=new Obra();f(o);const g=o.grupo().children[0];return g.geometry}
    const def={
      muslo:[2,capa(.082,.27).translate(0,-.2,0)],pierna:[2,capa(.062,.28).translate(0,-.2,0)],
      bota:[2,new T.BoxGeometry(.11,.1,.27).translate(0,-.43,-.05)],cadera:[1,capa(.145,.1).rotateZ(Math.PI/2).scale(.95,.85,.8)],
      torso:[1,capa(.17,.27).scale(1.06,1,.72).translate(0,.28,0)],chaleco:[1,new T.CylinderGeometry(.195,.185,.4,16,1,true).scale(1.05,1,.76).translate(0,.28,0)],
      banda:[1,T.mergeGeometries([.16,.3].map(y=>new T.CylinderGeometry(.199,.197,.045,16,1,true).scale(1.05,1,.765).translate(0,y,0)))],
      brazo:[2,capa(.052,.2).translate(0,-.14,0)],antebrazo:[2,capa(.043,.19).translate(0,-.13,0)],mano:[2,new T.SphereGeometry(.05,10,8).translate(0,-.29,0)],
      cabeza:[1,T.mergeGeometries([new T.SphereGeometry(.108,16,12).scale(.9,1.12,1),new T.CylinderGeometry(.05,.06,.12,10).translate(0,-.12,.01),new T.SphereGeometry(.022,8,6).translate(0,-.01,-.108)])],
      casco:[1,T.mergeGeometries([new T.SphereGeometry(.135,18,9,0,tau,0,Math.PI/2).scale(.95,.95,1.08),new T.CylinderGeometry(.155,.155,.016,18).scale(.92,1,1.12).translate(0,.004,-.018)])],
      objeto:[1,new T.BoxGeometry(.24,.02,.17).translate(0,-.31,-.05)]
    }
    const partes={},lista=[]
    for(const id in def){
      const [c,g]=def[id],mat=new T.MeshStandardMaterial({roughness:id==='casco'?.35:.82,side:id==='chaleco'||id==='banda'?T.DoubleSide:T.FrontSide})
      const o=new T.InstancedMesh(g,mat,n*c);o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false
      partes[id]=o;grupo.add(o)
      gente.forEach((p,i)=>{
        const tono=id==='cabeza'||id==='mano'?pieles[(i*3+1)%5]:id==='casco'?cascos[p.rol]:id==='chaleco'?(p.rol==='inspección'?'#3fbf8a':p.rol==='ciencia'?'#f4f6f7':'#ff7a1a'):id==='banda'?(p.rol==='ciencia'?'#e3e9ec':'#f5f7c8'):id==='bota'?'#1d2226':id==='objeto'?'#18242c':id==='muslo'||id==='pierna'||id==='cadera'?'#2b3a47':ropas[p.rol]
        for(let j=0;j<c;j++)o.setColorAt(i*c+j,new T.Color(tono))
      })
    }
    gente.forEach((p,i)=>lista.push({x:p.x||0,y:p.y||0,z:p.z||0,giro:p.giro||0,accion:'esperar',fase:i*1.7,paso:0,mezcla:0}))
    const actual={}
    const poner=(id,i,base)=>partes[id].setMatrixAt(i,base)
    const giro=(base,x,y,z,a,b=0)=>{r.makeRotationX(a);if(b){k.makeRotationZ(b);r.multiply(k)}r.setPosition(x,y,z);return new T.Matrix4().multiplyMatrices(base,r)}
    // Ángulos: cadera izq/der, rodilla izq/der, hombro izq/der, codo izq/der, inclinación, altura, cabeza.
    function postura(a,t,paso){
      const s=Math.sin,o=s(t*1.3)*.02
      if(a==='caminar'){const w=s(paso),v=s(paso+Math.PI);return [w*.55,v*.55,-Math.max(0,s(paso+2.1))*.95,-Math.max(0,s(paso+2.1+Math.PI))*.95,v*.5,w*.5,.35,.35,-.06,Math.abs(s(paso))*.02-.02,0]}
      if(a==='unir'){const j=s(t*7);return [.5,-.15,-.55,-.3,1.25+j*.1,1.35-j*.16,.5+j*.2,.45,-.16,-.06,-.1]}
      if(a==='agachado'){const j=s(t*5);return [1.45,.35,-1.6,-1.5,1.0+j*.12,1.1,.5,.6+j*.2,-.3,-.38,-.1]}
      if(a==='senalar')return [0,0,0,0,2.5+s(t*2.4)*.35,.15+o,.35+s(t*2.4)*.25,.25,0,0,.38]
      if(a==='tableta')return [.03,-.03,0,-.03,.62+o,.55+s(t*3)*.05,1.15,1.2+s(t*5)*.06,-.05,0,-.32+s(t*.6)*.14]
      if(a==='teclear')return [0,0,0,0,.75+s(t*9)*.03,.75+s(t*9+2)*.03,.9,.9,-.06,0,-.12]
      return [.02,-.02,0,0,.06+o,.1-o,.18,.2,0,o*.3,s(t*.45)*.05]
    }
    const base=new T.Matrix4(),esc=new T.Matrix4()
    function dibujar(t){
      lista.forEach((p,i)=>{
        const q=postura(p.accion,t+p.fase,p.paso);p.q??=q.slice()
        for(let j=0;j<q.length;j++)p.q[j]+=(q[j]-p.q[j])*(p.accion==='caminar'?.6:.2)
        const a=p.q
        base.makeRotationY(p.giro);base.setPosition(p.x,p.y+.93+a[9],p.z)
        poner('cadera',i,base)
        for(const j of [0,1]){
          const lado=j?-.09:.09,mu=giro(base,lado,0,0,a[j]);poner('muslo',2*i+j,mu)
          const pi=giro(mu,0,-.42,0,a[2+j]);poner('pierna',2*i+j,pi);poner('bota',2*i+j,pi)
        }
        const to=giro(base,0,.04,0,a[8]);poner('torso',i,to);poner('chaleco',i,to);poner('banda',i,to)
        for(const j of [0,1]){
          const lado=j?-.235:.235,br=giro(to,lado,.48,0,a[4+j],j?-.1:.1);poner('brazo',2*i+j,br)
          const an=giro(br,0,-.28,0,a[6+j]);poner('antebrazo',2*i+j,an);poner('mano',2*i+j,an)
          if(j){if(p.accion==='tableta')poner('objeto',i,an);else{esc.makeScale(0,0,0);poner('objeto',i,esc)}}
        }
        const ca=giro(to,0,.69,0,a[10]);poner('cabeza',i,ca);ca.multiply(k.makeTranslation(0,.035,0));poner('casco',i,ca)
      })
      for(const id in partes)partes[id].instanceMatrix.needsUpdate=true
    }
    // Desplazamiento ilustrativo hacia el puesto asignado. Devuelve si ha llegado.
    function ir(i,puntos,dt,vel=1.7){
      const p=lista[i];let queda=vel*dt
      for(const d of puntos){
        const dx=d.x-p.x,dz=d.z-p.z,dy=(d.y??0)-p.y,L=Math.hypot(dx,dz)
        if(L<.02&&Math.abs(dy)<.02)continue
        if(Math.abs(dy)>.02&&L<.4){p.y+=Math.sign(dy)*Math.min(Math.abs(dy),queda*2.2);p.accion='esperar';return false}
        const a=Math.min(L,queda);p.x+=dx/L*a;p.z+=dz/L*a;girar(p,Math.atan2(-dx,-dz),dt);p.accion='caminar';p.paso+=a*4.3;return false
      }
      return true
    }
    function girar(p,g,dt){let d=(g-p.giro)%tau;if(d>Math.PI)d-=tau;if(d<-Math.PI)d+=tau;p.giro+=d*Math.min(1,dt*7)}
    return {grupo,lista,dibujar,ir,girar}
  }
  return {crear}
})()
