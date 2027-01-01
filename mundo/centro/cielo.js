'use strict'
// Fondo en kilómetros: cielo, estrellas y Tierra a escala real. Nubes y colores ilustrativos.
const Cielo=(()=>{
  const T=THREE,R=Ascenso.R/1000,{lienzo,azar}=Nucleo
  const dir=(lat,lon)=>new T.Vector3(Math.cos(lat)*Math.cos(lon),Math.sin(lat),-Math.cos(lat)*Math.sin(lon))
  function crear(){
    const escena=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.5,90000)
    escena.add(new T.HemisphereLight('#8fb6dd','#10202c',.18));const luz=new T.DirectionalLight('#fff4e2',3.1);escena.add(luz)
    const un={aire:{value:1},sol:{value:new T.Vector3(0,1,0)}}
    const domo=new T.Mesh(new T.SphereGeometry(40000,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:un,
      vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec3 d;uniform float aire;uniform vec3 sol;void main(){vec3 v=normalize(d);float y=max(v.y,0.);
        vec3 c=mix(vec3(.60,.76,.86),vec3(.10,.30,.62),pow(y,.48));float s=max(dot(v,sol),0.);c+=vec3(1.,.82,.55)*(pow(s,14.)*.22+pow(s,420.)*1.2);
        vec2 p=v.xz/(y+.16)*.55;p+=.35*vec2(sin(p.y*2.3),sin(p.x*1.9));float n=sin(p.x*3.1+p.y*1.3)*sin(p.y*4.1-p.x*1.7)+.5*sin(p.x*9.7+p.y*6.1)*sin(p.y*11.3-p.x*3.)+.25*sin(p.x*23.+p.y*9.)*sin(p.y*27.);c=mix(c,vec3(.95,.97,.98),smoothstep(.35,1.25,n)*.42*smoothstep(.03,.22,y)*(1.-smoothstep(.35,.95,y)));
        // Día, crepúsculo y noche según la altura calculada del Sol. Colores ilustrativos.
        float dia=smoothstep(-.13,.17,sol.y),cre=smoothstep(-.24,-.03,sol.y)*(1.-smoothstep(.06,.34,sol.y)),z=dot(normalize(v.xz+1e-4),normalize(sol.xz+1e-4))*.5+.5;
        c=mix(vec3(.007,.012,.028)+vec3(.012,.016,.024)*exp(-y*6.),c,dia)+vec3(1.,.42,.14)*cre*(.12+.88*z*z*z)*exp(-y*6.5)*.85;
        c=mix(vec3(.004,.007,.016),c,aire);c+=vec3(1.,.96,.88)*smoothstep(.99988,.99996,s)*6.;gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`}))
    domo.renderOrder=-10;escena.add(domo)
    const N=1400,p=new Float32Array(N*3),c=new Float32Array(N*3);for(let i=0;i<N;i++){const z=2*azar()-1,a=azar()*2*Math.PI,r=Math.sqrt(1-z*z),b=.35+.65*azar()**3;p.set([r*Math.cos(a)*38000,z*38000,r*Math.sin(a)*38000],3*i);c.set([b,b*.97,b*(.9+azar()*.1)],3*i)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3))
    const astros=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{f:{value:0},k:{value:2}},vertexShader:'attribute vec3 color;varying vec3 c;uniform float k;void main(){c=color;gl_PointSize=k*(.6+color.r);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 c;uniform float f;void main(){gl_FragColor=vec4(c,f*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}'}))
    astros.renderOrder=-9;escena.add(astros)
    // Costas de Natural Earth ya incluidas en la versión 05.
    const mapa=lienzo(2048,1024,(g,w,h)=>{
      const o=g.createLinearGradient(0,0,0,h);o.addColorStop(0,'#143a5c');o.addColorStop(.5,'#1a5f8d');o.addColorStop(1,'#143a5c');g.fillStyle=o;g.fillRect(0,0,w,h)
      g.beginPath();for(const a of Costas){let x=720,y=360;for(let i=0;i<a.length;i+=2){x+=a[i];y-=a[i+1];const u=x*w/1440,v=y*h/720;i?g.lineTo(u,v):g.moveTo(u,v)}g.closePath()}
      g.save();g.clip('evenodd');const t=g.createLinearGradient(0,0,0,h);[[0,'#f2f6f8'],[.12,'#dfe6e4'],[.2,'#6f8561'],[.3,'#6b8a4e'],[.36,'#b39f6b'],[.42,'#a99a61'],[.47,'#4c7a3f'],[.55,'#47783e'],[.62,'#9a9357'],[.7,'#7f8a55'],[.82,'#a9b39c'],[.88,'#f2f6f8'],[1,'#f6f9fa']].forEach(([a,c])=>t.addColorStop(a,c));g.fillStyle=t;g.fillRect(0,0,w,h)
      for(let i=0;i<5200;i++){const r=3+azar()*26;g.fillStyle=['rgba(50,84,44,.10)','rgba(190,170,120,.10)','rgba(92,70,44,.08)'][i%3];g.beginPath();g.ellipse(azar()*w,azar()*h,r,r*.5,azar()*3,0,7);g.fill()}g.restore()})
    const nubes=lienzo(640,320,(g,w,h)=>{ // Ruido tridimensional sobre la esfera, sin costura. Ilustrativo.
      const dado=Float32Array.from({length:4096},azar),c=(x,y,z)=>dado[(x*73856093^y*19349663^z*83492791)&4095]
      const ruido=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=v=>v*v*(3-2*v),u=f(x-i),v=f(y-j),s=f(z-k),l=(a,b,t)=>a+(b-a)*t
        return l(l(l(c(i,j,k),c(i+1,j,k),u),l(c(i,j+1,k),c(i+1,j+1,k),u),v),l(l(c(i,j,k+1),c(i+1,j,k+1),u),l(c(i,j+1,k+1),c(i+1,j+1,k+1),u),v),s)}
      const suma=(x,y,z,n)=>{let a=.5,r=0;for(let i=0;i<n;i++){r+=a*ruido(x,y,z);x=x*2.03+7;y=y*2.03+3;z=z*2.03+5;a*=.5}return r}
      const d=g.createImageData(w,h);for(let j=0;j<h;j++){const la=Math.PI*(.5-(j+.5)/h),y=Math.sin(la),r=Math.cos(la);for(let i=0;i<w;i++){const o=2*Math.PI*i/w,x=r*Math.cos(o),z=r*Math.sin(o)
        const q=suma(x*2+9,y*3,z*2,3),v=suma(x*3.2+q*2.6,y*6+q*1.8,z*3.2+4,5),banda=.06*Math.cos(la*6),k=4*(j*w+i);d.data[k]=d.data[k+1]=d.data[k+2]=255;d.data[k+3]=235*Math.pow(Math.max(0,Math.min(1,(v+banda-.47)*4.2)),1.2)}}g.putImageData(d,0,0)})
    const globo=new T.Group();const tierra=new T.Mesh(new T.SphereGeometry(R,256,128),new T.MeshStandardMaterial({map:mapa,roughness:.75,metalness:0}));globo.add(tierra)
    const velo=new T.Mesh(new T.SphereGeometry(R+9,192,96),new T.MeshStandardMaterial({map:nubes,transparent:true,depthWrite:false,roughness:1}));globo.add(velo);escena.add(globo)
    const halo=new T.Mesh(new T.SphereGeometry(R+95,128,64),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{sol:un.sol,ojo:{value:new T.Vector3()},f:{value:1}},
      vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader:`varying vec3 w;uniform vec3 sol,ojo;uniform float f;void main(){vec3 r=normalize(w-cameraPosition),o=cameraPosition-ojo;float b=dot(o,r);float d=sqrt(max(dot(o,o)-b*b,0.));
        float h=((b>0.?length(o):d)-${R.toFixed(1)})/95.;float a=h<0.?1.:exp(-h*5.5);vec3 n=normalize(w-ojo);float l=smoothstep(-.25,.35,dot(n,sol));gl_FragColor=vec4(vec3(.26,.55,1.)*a*l*1.15*f,1.);}`}))
    escena.add(halo)
    // Base local del emplazamiento: arriba, este y norte.
    const U=new T.Vector3(),E=new T.Vector3(),Nn=new T.Vector3()
    function sitio(s){const la=s.lat*Math.PI/180,lo=s.lon*Math.PI/180;U.copy(dir(la,lo));E.set(-Math.sin(lo),0,-Math.cos(lo));Nn.crossVectors(U,E)}
    function alumbrar(d){luz.position.copy(d);un.sol.value.copy(d)}
    const traza=new T.Group();globo.add(traza);const m=new T.Matrix4(),u=new T.Vector3(),e=new T.Vector3()
    const punto=(x,y)=>new T.Vector3().addScaledVector(U,y/1000).addScaledVector(E,x/1000)
    const marca=new T.Mesh(new T.SphereGeometry(1,14,10),new T.MeshBasicMaterial({color:'#ffd27a'}));globo.add(marca)
    function trazar(serie,estado){
      traza.children.slice().forEach(k=>{traza.remove(k);k.geometry.dispose();k.material.dispose()})
      if(serie.at(-1).h<1000&&Math.max(...serie.map(s=>s.h))<5000)return
      const paso=Math.max(1,Math.floor(serie.length/420)),v=serie.filter((_,i)=>i%paso===0||i===serie.length-1).map(s=>punto(s.x,s.y))
      const k=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(v),Math.min(900,v.length*3),22,6),new T.MeshBasicMaterial({color:estado==='Órbita'?'#5ff0c6':'#ff9a6b'}));traza.add(k)
    }
    function situar(ang,h){ // vehículo en el origen, vertical local en +y y avance en +x
      const c=Math.cos(ang),s=Math.sin(ang);u.copy(U).multiplyScalar(c).addScaledVector(E,s);e.copy(E).multiplyScalar(c).addScaledVector(U,-s)
      m.makeBasis(e,u,new T.Vector3().copy(Nn).negate()).transpose();globo.quaternion.setFromRotationMatrix(m);globo.position.set(0,-(R+h/1000),0);halo.position.copy(globo.position);halo.material.uniforms.ojo.value.copy(globo.position)
    }
    function aire(h){const a=Math.exp(-h/15000);un.aire.value=a;astros.material.uniforms.f.value=Math.max(1-Math.min(1,a*1.6),.9*(1-Nucleo.suave(-.22,-.03,un.sol.value.y)));halo.material.uniforms.f.value=Math.pow(1-a,2);return a}
    return {escena,cam,globo,velo,tierra,halo,traza,marca,astros,domo,trazar,situar,aire,sitio,alumbrar,punto,R}
  }
  return {crear}
})()
