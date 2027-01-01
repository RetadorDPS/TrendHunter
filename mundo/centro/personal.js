'use strict'
// Figuras articuladas por instancias. La postura depende de la acción asignada por las reglas.
const Personal=(()=>{
  const T=THREE,{Obra}=Nucleo,tau=2*Math.PI
  const X=new T.Vector3(1,0,0),m=new T.Matrix4(),r=new T.Matrix4(),k=new T.Matrix4()
  const pieles=['#8d5a3b','#c98f6b','#e0ac86','#6b4530','#b77b57'],cascos={grúa:'#f4c430',logística:'#f08a24',soldadura:'#3b7dd8',montaje:'#f4f6f7',inspección:'#3fbf8a',visita:'#f4f6f7',ciencia:'#3a2a20'}
  const ropas={grúa:'#27445c',logística:'#27445c',soldadura:'#4d5861',montaje:'#27445c',inspección:'#dfe6ea',visita:'#4a4f6a',ciencia:'#2c4253'}
  function crear(gente){
    const n=gente.length,grupo=new T.Group()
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
    // Quien tiene identidad propia (identidades.js) lleva pelo, prenda y estatura suyos. El resto, casco y chaleco de trabajo.
    const A=gente.map(p=>p.aspecto||null),usa=f=>A.some(a=>a&&f(a)),todos=A.every(Boolean),I=typeof Identidades==='undefined'?null:Identidades,gorro=()=>new T.SphereGeometry(.116,18,10,0,tau,0,Math.PI*.52).scale(.93,1.1,1.03).rotateX(.42)
    const bulto=(r,x,y,z,a=1,b=1,c=1)=>new T.SphereGeometry(r,12,9).scale(a,b,c).translate(x,y,z),PELOS={corto:()=>gorro(),rapado:()=>new T.SphereGeometry(.1115,18,10,0,tau,0,Math.PI*.44).scale(.92,1.115,1.01).rotateX(.42),recogido:()=>T.mergeGeometries([gorro(),bulto(.05,0,.075,.128)]),largo:()=>T.mergeGeometries([gorro(),bulto(.1,0,-.06,.05,1.02,1.5,.72)]),
      rizado:()=>T.mergeGeometries([gorro(),...[[0,.115,-.04],[-.062,.1,-.02],[.062,.1,-.02],[0,.13,.045],[-.088,.04,.03],[.088,.04,.03],[-.06,.075,.085],[.06,.075,.085],[0,.03,.108]].map(([x,y,z])=>bulto(.046,x,y,z))])}
    for(const k in PELOS)if(usa(a=>a.pelo===k))def['pelo-'+k]=[1,PELOS[k]()]
    if(usa(a=>a.prenda==='bata'))def.faldon=[1,new T.CylinderGeometry(.188,.235,.53,18,1,true).scale(1.05,1,.8).translate(0,-.115,0)]
    if(usa(a=>a.gafas))def.gafas=[1,T.mergeGeometries([...[-.038,.038].map(x=>new T.TorusGeometry(.027,.0055,6,16).translate(x,.022,-.104)),new T.BoxGeometry(.024,.006,.006).translate(0,.026,-.106),...[-.072,.072].map(x=>new T.BoxGeometry(.005,.006,.09).translate(x,.03,-.06))])]
    if(todos){delete def.banda;if(!usa(a=>a.pelo==='casco'))delete def.casco;if(!usa(a=>a.prenda!=='chaqueta'))delete def.chaleco}
    const lleva=(a,id)=>!a?!/^(pelo-|faldon|gafas)/.test(id):id==='casco'?a.pelo==='casco':id.startsWith('pelo-')?id==='pelo-'+a.pelo:id==='faldon'?a.prenda==='bata':id==='chaleco'?a.prenda!=='chaqueta':id==='banda'?false:id==='gafas'?!!a.gafas:true
    const color=(a,id)=>id==='cabeza'||id==='mano'?I.PIEL[a.piel]:id.startsWith('pelo-')?I.TINTE[a.tinte]:id==='gafas'?'#14181b':id==='casco'?'#f4f6f7':id==='bota'?'#1d2226':id==='objeto'?'#18242c':['muslo','pierna','cadera'].includes(id)?'#2b3a47':a.prenda==='chaleco'&&id!=='chaleco'?'#4a5560':I.ROPA[a.ropa]
    // Todo el grupo se dibuja de una vez: una sola malla con las partes unidas. Una textura guarda la postura y el color de cada parte.
    const ids=Object.keys(def),partes={},lista=[];let huesos=0;for(const id of ids){partes[id]=huesos;huesos+=def[id][0]}
    const datos=new Float32Array(huesos*4*n*4),tabla=new T.DataTexture(datos,huesos*4,n,undefined,T.FloatType),geos=[]
    for(const id of ids)for(let j=0;j<def[id][0];j++){const g=def[id][1].clone(),v=g.attributes.position.count;g.deleteAttribute('uv');g.deleteAttribute('color');g.setAttribute('hueso',new T.BufferAttribute(new Float32Array(v).fill(partes[id]+j),1));geos.push(g)}
    const unida=T.mergeGeometries(geos);for(const id of ids)def[id][1].dispose();geos.forEach(g=>g.dispose())
    const postural=(sh,color)=>{sh.uniforms.tabla={value:tabla};sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
attribute float hueso;uniform sampler2D tabla;varying vec4 vRopa;
vec4 fila(int k){return texelFetch(tabla,ivec2(int(hueso+.5)*4+k,gl_InstanceID),0);}`).replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(dot(fila(0).xyz,normal),dot(fila(1).xyz,normal),dot(fila(2).xyz,normal));').replace('#include <begin_vertex>','vec4 p4=vec4(position,1.);vec3 transformed=vec3(dot(fila(0),p4),dot(fila(1),p4),dot(fila(2),p4));vRopa=fila(3);')
      if(color)sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vRopa;').replace('#include <color_fragment>','diffuseColor.rgb*=vRopa.rgb;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vRopa.a;')}
    const material=new T.MeshStandardMaterial({side:T.DoubleSide}),profundo=new T.MeshDepthMaterial({side:T.DoubleSide});material.onBeforeCompile=s=>postural(s,true);profundo.onBeforeCompile=s=>postural(s,false);material.customProgramCacheKey=profundo.customProgramCacheKey=()=>'personal'
    const malla=new T.InstancedMesh(unida,material,n),nula=new T.Matrix4();for(let i=0;i<n;i++)malla.setMatrixAt(i,nula);malla.customDepthMaterial=profundo;malla.castShadow=malla.receiveShadow=true;malla.boundingSphere=new T.Sphere();malla.userData.lejos=170;grupo.add(malla)
    const fila=(id,i)=>{const c=def[id][0],j=c>1?i%c:0;return ((c>1?i/c|0:i)*huesos+partes[id]+j)*16}
    const meter=(id,i,b)=>{const k=fila(id,i),e=b.elements;for(let f=0;f<3;f++)for(let c=0;c<4;c++)datos[k+4*f+c]=e[4*c+f]}
    for(const id of ids)gente.forEach((p,i)=>{
      const tono=p.aspecto?color(p.aspecto,id):id==='cabeza'||id==='mano'?pieles[(i*3+1)%5]:id==='casco'?cascos[p.rol]:id==='chaleco'?(p.rol==='inspección'?'#3fbf8a':p.rol==='ciencia'?'#f4f6f7':'#ff7a1a'):id==='banda'?(p.rol==='ciencia'?'#e3e9ec':'#f5f7c8'):id==='bota'?'#1d2226':id==='objeto'?'#18242c':id==='muslo'||id==='pierna'||id==='cadera'?'#2b3a47':ropas[p.rol]
      const q=new T.Color(tono);for(let j=0;j<def[id][0];j++)datos.set([q.r,q.g,q.b,id==='casco'?.35:.82],fila(id,i*def[id][0]+j)+12)
    })
    gente.forEach((p,i)=>lista.push({x:p.x||0,y:p.y||0,z:p.z||0,giro:p.giro||0,accion:'esperar',fase:i*1.7,paso:0,mezcla:0}));const nada=new T.Matrix4().makeScale(0,0,0)
    const actual={}
    const poner=meter,vestir=(id,i,base)=>{if(id in partes)meter(id,i,lleva(A[i],id)?base:nada)}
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
    const base=new T.Matrix4(),esc=new T.Matrix4(),v3=new T.Vector3(),melenas=Object.keys(partes).filter(k=>k.startsWith('pelo-'))
    function dibujar(t){
      lista.forEach((p,i)=>{
        const q=postura(p.accion,t+p.fase,p.paso);p.q??=q.slice()
        for(let j=0;j<q.length;j++)p.q[j]+=(q[j]-p.q[j])*(p.accion==='caminar'?.6:.2)
        const a=p.q
        const alto=A[i]?.alto||1;base.makeRotationY(p.giro);if(alto!==1)base.scale(v3.setScalar(alto));base.setPosition(p.x,p.y+(.93+a[9])*alto,p.z)
        poner('cadera',i,base);vestir('faldon',i,base)
        for(const j of [0,1]){
          const lado=j?-.09:.09,mu=giro(base,lado,0,0,a[j]);poner('muslo',2*i+j,mu)
          const pi=giro(mu,0,-.42,0,a[2+j]);poner('pierna',2*i+j,pi);poner('bota',2*i+j,pi)
        }
        const to=giro(base,0,.04,0,a[8]);poner('torso',i,to);vestir('chaleco',i,to);vestir('banda',i,to)
        for(const j of [0,1]){
          const lado=j?-.235:.235,br=giro(to,lado,.48,0,a[4+j],j?-.1:.1);poner('brazo',2*i+j,br)
          const an=giro(br,0,-.28,0,a[6+j]);poner('antebrazo',2*i+j,an);poner('mano',2*i+j,an)
          if(j){if(p.accion==='tableta')poner('objeto',i,an);else{esc.makeScale(0,0,0);poner('objeto',i,esc)}}
        }
        const ca=giro(to,0,.69,0,a[10]);poner('cabeza',i,ca);vestir('gafas',i,ca);for(const id of melenas)vestir(id,i,ca);ca.multiply(k.makeTranslation(0,.035,0));vestir('casco',i,ca)
      })
      tabla.needsUpdate=true
      // Esfera que envuelve al grupo, para no dibujarlo cuando queda fuera de la vista.
      let a=1e9,b=-1e9,c=1e9,d=-1e9,e=1e9,f=-1e9;for(const p of lista){a=Math.min(a,p.x);b=Math.max(b,p.x);c=Math.min(c,p.y);d=Math.max(d,p.y);e=Math.min(e,p.z);f=Math.max(f,p.z)}malla.boundingSphere.set(v3.set((a+b)/2,(c+d)/2+1,(e+f)/2),Math.hypot(b-a,d-c,f-e)/2+1.3)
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
    return {grupo,lista,dibujar,ir,girar,partes:()=>Object.keys(partes),tirar(){unida.dispose();material.dispose();profundo.dispose();tabla.dispose();malla.dispose();grupo.removeFromParent()}}
  }
  return {crear}
})()
