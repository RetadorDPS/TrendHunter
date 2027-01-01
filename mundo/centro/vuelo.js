'use strict'
// Vehículo en vuelo. Posición, actitud y fases leídas del registro. Fuego y humo ilustrativos.
const Vuelo=(()=>{
  const T=THREE,{Obra,azar,limitar,suave}=Nucleo,A=Ascenso,M=Montaje
  function llama(){
    const g=new T.CylinderGeometry(1,1,1,28,14,true).translate(0,-.5,0)
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},r:{value:1},ab:{value:0},a:{value:1}},
      vertexShader:'uniform float r,ab;varying vec2 u;varying vec3 n,e;void main(){float f=-position.y;u=vec2(atan(position.x,position.z),f);float w=r*(1.+ab*2.6*sqrt(f)-(1.-ab)*.55*f*f);vec3 p=vec3(position.x*w,position.y,position.z*w);vec4 v=modelViewMatrix*vec4(p,1.);n=normalMatrix*vec3(position.x,0.,position.z);e=-v.xyz;gl_Position=projectionMatrix*v;}',
      fragmentShader:'uniform float t,ab,a;varying vec2 u;varying vec3 n,e;void main(){float b=abs(dot(normalize(n),normalize(e)));float z=.72+.28*sin(u.y*34.-t*44.+sin(u.x*3.+t*19.));float k=pow(1.-u.y,1.15)*pow(b,1.3);vec3 c=mix(vec3(1.,.36,.08),vec3(1.,.9,.66),smoothstep(.1,.85,k));c=mix(c,vec3(.45,.62,1.),ab*.75);gl_FragColor=vec4(c*(1.5-ab*.9),k*z*a*(1.-ab*.62));}'})
    const o=new T.Mesh(g,m);o.frustumCulled=false;return o
  }
  function crear(mundo,pad,mesa){
    const nave=new T.Group(),uno=new T.Group(),dos=new T.Group(),mitades=[],peq=new T.Group()
    const origen=new T.Vector3(pad[0],mesa,pad[2])
    M.piezas.forEach((p,i)=>{const g=Vehiculo.pieza(p.id,p.alto);g.position.y=p.base-M.SOPORTE;(i<4?uno:dos).add(g);if(p.id==='cofia')mitades.push(g.getObjectByName('mitad0'),g.getObjectByName('mitad1'))})
    const yE2=M.piezas[4].base-M.SOPORTE,cofia=mitades[0].parent
    const f1=llama(),f2=llama();f1.position.y=-.85;f2.position.y=yE2-1.3;uno.add(f1);dos.add(f2)
    {const o=new Obra();o.cil('pintura','#eef1f2',0,.25,0,.11,1.55,.11,24).poner('pintura','#f08a24',new T.ConeGeometry(.11,.42,24),0,2.01,0).cil('metal','#39434a',0,.1,0,.05,.16,.08,16).caja('pintura','#14394b',0,1.1,0,.225,.18,.225)
      for(let i=0;i<4;i++){const a=i*Math.PI/2;o.caja('pintura','#f08a24',Math.cos(a)*.2,.25,Math.sin(a)*.2,.22,.3,.015,0,-a)}peq.add(o.grupo())}
    const f3=llama();f3.position.y=.1;peq.add(f3);nave.add(uno,dos,peq)
    const luz=new T.PointLight('#ffb36a',0,260,1.5);nave.add(luz)
    // Humo: cada partícula nace donde estaba el vehículo en el registro.
    const N=1100,geo=new T.BufferGeometry(),at=(n,k)=>{const b=new T.BufferAttribute(new Float32Array(N*k),k);geo.setAttribute(n,b);return b}
    const pos=at('position',3),alea=at('al',4),nace=at('nace',2);for(let i=0;i<N;i++)alea.setXYZW(i,azar()-.5,azar()-.5,azar()-.5,azar())
    const humo=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},k:{value:800},e:{value:1}},
      vertexShader:`attribute vec4 al;attribute vec2 nace;uniform float t,k,e;varying float a;varying float l;void main(){float d=t-nace.x;float vida=nace.y>.5?16.+10.*al.w:9.+8.*al.w;a=0.;vec3 p=position;float s=1.;
        if(d>0.&&d<vida){float f=d/vida;vec3 q=normalize(al.xyz+.0001);if(nace.y>.5){float r=(1.-exp(-d*.55))*(26.+46.*al.w);p.xz+=normalize(al.xz+vec2(.001))*r*vec2(1.25,1.)*e;p.y=max(.6*e,p.y*exp(-d*.6)+d*.55*al.w*e);s=(5.+d*2.3)*e;a=.5*(1.-f)*smoothstep(0.,.4,d);}else{p+=q*(1.5+d*1.7)*e;s=(2.6+d*1.9)*(1.-nace.y/130.)*e;a=.42*(1.-f)*(1.-f);}}
        l=.78+.22*al.y;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=a>0.?min(900.,k*projectionMatrix[1][1]*s/max(1.,-v.z)):0.;gl_Position=projectionMatrix*v;}`,
      fragmentShader:'varying float a,l;void main(){vec2 q=gl_PointCoord-.5;float d=length(q);float b=1.-smoothstep(.05,.5,d);gl_FragColor=vec4(vec3(l*.93+q.y*-.16),a*b*b);if(gl_FragColor.a<.004)discard;}'}))
    humo.frustumCulled=false;mundo.add(humo)
    let r,ref=false,sep=Infinity,tCofia=Infinity,corte=0,ses=Infinity
    const ev=t=>r.eventos.find(e=>e.tipo===t)?.t??Infinity
    function cargar(reg){
      r=reg;ref=reg.modelo==='vertical';sep=ev('separacion');tCofia=ev('cofia');ses=ev('ses')
      peq.visible=ref;uno.visible=dos.visible=!ref
      const fin=Math.min(ev('meco'),ref?60:80,reg.estado==='Sin despegue'?(ref?r.t:3):Infinity);corte=fin
      for(let i=0;i<N;i++){const suelo=i<N*.42,f=suelo?(i/(N*.42))*Math.min(fin,ref?1.2:9):Math.pow((i-N*.42)/(N*.58),1.35)*fin,q=A.en(r.serie,f),cerca=q.h<(ref?3:75)
        const c=Math.cos(q.cabeceo),s=Math.sin(q.cabeceo),d=ref?.3:7
        nace.setXY(i,f,suelo&&cerca?1:-Math.min(900,q.v));pos.setXYZ(i,origen.x+q.s-(cerca?0:c*d),cerca?Math.max(ref?.3:1.5,mesa+q.h-d):mesa+q.h-s*d,origen.z)}
      pos.needsUpdate=nace.needsUpdate=true;geo.attributes.position.needsUpdate=true;humo.material.uniforms.e.value=ref?.07:1
    }
    const d1=new T.Vector3()
    function actualizar(q,t,reloj){
      nave.rotation.z=q.cabeceo-Math.PI/2
      const p=A.atmosfera(q.h).presion/101325,ab=suave(1,.02,p),fuego=(f,on,r0,L)=>{f.visible=on;if(on){f.scale.y=L*(1+ab*1.5)*(1+.03*Math.sin(reloj*61));f.material.uniforms.t.value=reloj;f.material.uniforms.r.value=r0;f.material.uniforms.ab.value=ab}}
      humo.material.uniforms.t.value=t
      if(ref){fuego(f3,q.T>0&&t>.01,.05,.9*q.T/180+.15);luz.intensity=0;return}
      const suelta=t>=sep;fuego(f1,!suelta&&q.T>0,1.02,17*q.T/800000);fuego(f2,suelta&&q.T>0,.62,7)
      luz.intensity=!suelta&&q.T>0?4200*(1-ab):0;luz.position.set(0,-7,0)
      if(!suelta){uno.visible=true;uno.position.set(0,0,0);uno.rotation.set(0,0,0)}
      else{ // Diferencia entre dos trayectorias calculadas, girada al marco del vehículo.
        const s=A.en(r.suelta,t),a=-nave.rotation.z,dx=s.s-q.s,dy=s.h-q.h,lejos=Math.hypot(dx,dy);uno.visible=lejos<4000&&t<r.suelta.at(-1).t
        uno.position.set(dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a),0);uno.rotation.z=.02*Math.max(0,t-sep)
        if(t<ses)uno.position.y-=(t-sep)*.9 // Impulso ilustrativo de los separadores.
        else uno.position.y-=1.8}
      const k=t-tCofia;cofia.visible=k<14
      mitades.forEach((m,i)=>{const s=i?-1:1,a=Math.max(0,k);m.position.set(0,0,s*a*2.1);m.position.y=-a*a*.35;m.rotation.x=s*Math.min(1.9,a*.3)})
    }
    const centro=(t)=>ref?1.1:t>=sep?yE2+3.2:M.alturaTotal/2
    const apagar=()=>{f1.visible=f2.visible=f3.visible=false;luz.intensity=0},encendido=()=>f1.visible||f2.visible||f3.visible||luz.intensity>0
    return {apagar,encendido,nave,humo,cargar,actualizar,centro,origen,tam(k){humo.material.uniforms.k.value=k},get sep(){return sep}}
  }
  return {crear}
})()
