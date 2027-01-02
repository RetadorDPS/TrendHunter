'use strict'
// Aspecto y coste del dibujo: desgaste de los materiales, follaje, qué no merece dibujarse y calidad automática. No toca ningún cálculo.
const Detalle=(()=>{
  // --- Calidad automática. Función pura: recibe lo que tarda cada imagen y decide el escalón.
  const ESCALONES=[{nombre:'ligera',densidad:.8,sombra:0},{nombre:'ligera',densidad:1.1,sombra:0},{nombre:'media',densidad:1.25,sombra:1024},{nombre:'media',densidad:1.6,sombra:1024},{nombre:'alta',densidad:2,sombra:2048}]
  const VENTANA=1.2,LENTO=1/28,RAPIDO=1/50
  function automatica(inicio){
    let n=inicio,t=0,k=0,mal=0,bien=0,espera=.6,reloj=0;const veto=ESCALONES.map(()=>({hasta:0,veces:0}))
    return {get escalon(){return n},
      // Devuelve el escalón nuevo, o null si no cambia. Las pausas largas no cuentan: la página estaba parada.
      anota(dt){
        if(!(dt>0)||dt>.5)return null;reloj+=dt;if(espera>0){espera-=dt;return null}t+=dt;k++;if(t<VENTANA)return null
        const media=t/k;t=k=0;mal=media>LENTO?mal+1:0;bien=media<RAPIDO?bien+1:0
        if(mal>=2&&n>0){const v=veto[n];v.veces++;v.hasta=reloj+60*2**v.veces;n--;mal=bien=0;espera=1;return n}
        if(bien>=5&&n<ESCALONES.length-1&&veto[n+1].hasta<=reloj){n++;mal=bien=0;espera=1;return n}
        return null
      }}
  }
  // ¿Se ve? Radio y distancia en metros; foco es la altura de la imagen en puntos dividida entre 2·tan(fov/2).
  const seVe=(radio,distancia,foco,minimo)=>distancia<=radio&&minimo<Infinity||radio*foco/distancia>=minimo
  if(typeof THREE==='undefined')return {ESCALONES,automatica,seVe}

  const T=THREE,{lienzo,mat}=Nucleo
  // Ruido propio que se repite sin costuras: suma de ondas en celdas enteras.
  let s=9241;const azar=()=>(s=s*48271%2147483647)/2147483647
  function ruido(){
    const N=256,v=new Float32Array(N*N);let peso=0
    for(const [c,a] of [[4,1],[8,.6],[16,.4],[32,.28],[64,.18]]){const g=Array.from({length:c*c},azar),u=x=>x*x*(3-2*x);peso+=a
      for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x*c/N,Y=y*c/N,i=X|0,j=Y|0,f=u(X-i),h=u(Y-j),q=(i,j)=>g[(j%c)*c+i%c];v[y*N+x]+=a*((q(i,j)*(1-f)+q(i+1,j)*f)*(1-h)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*h)}}
    const t=lienzo(N,N,g=>{const d=g.createImageData(N,N);for(let i=0;i<N*N;i++){const k=255*Math.min(1,Math.max(0,(v[i]/peso-.5)*2.2+.5));d.data.set([k,k,k,255],i*4)}g.putImageData(d,0,0)},[1,1]);t.colorSpace='';t.anisotropy=1;return t
  }
  const mancha={value:ruido()},rico={value:1},comun=new T.MeshStandardMaterial().customProgramCacheKey(),desgastados=[]
  // En el escalón más ligero estos materiales usan el programa corriente: ni se prepara ni se calcula nada de más.
  const riqueza=v=>{const n=v?1:0;if(n===rico.value)return;rico.value=n;for(const m of desgastados)m.needsUpdate=true}
  // Manchas y chorretones en paredes, cemento y pintura. Van pegados a la pieza, no al mundo.
  function gastar(m,fuerza,chorro){
    m.onBeforeCompile=sh=>{sh.uniforms.mancha=mancha;sh.uniforms.gasto={value:[fuerza,chorro]};if(!rico.value)return
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSitio;varying vec3 vCara;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSitio=position;vCara=abs(normal);')
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vSitio;varying vec3 vCara;uniform sampler2D mancha;uniform vec2 gasto;').replace('#include <color_fragment>',`#include <color_fragment>
{bool plana=vCara.y>max(vCara.x,vCara.z);vec2 u=plana?vSitio.xz:vCara.x>vCara.z?vSitio.zy:vSitio.xy;
float a=texture2D(mancha,u*.06).r;float c=plana?.5:texture2D(mancha,vec2(u.x*.21,u.y*.012)).r;
diffuseColor.rgb*=1.+gasto.x*(a-.5)*2.-gasto.y*max(0.,c-.5)*2.;}`)}
    m.customProgramCacheKey=()=>rico.value?'gastado':comun;desgastados.push(m)
  }
  gastar(mat.mate,.17,.16);gastar(mat.pintura,.06,.09)
  // Suelos con textura propia: la mancha grande rompe la repetición. La hierba además se seca a ratos.
  function suelo(m,escala,fuerza,seco){
    m.onBeforeCompile=sh=>{sh.uniforms.mancha=mancha;sh.uniforms.ajuste={value:[escala,fuerza,seco||0]};if(!rico.value)return;sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D mancha;uniform vec3 ajuste;').replace('#include <map_fragment>',`#include <map_fragment>
{float a=texture2D(mancha,vMapUv*ajuste.x).r,b=a;if(ajuste.z>0.)a=a*.5+.5*texture2D(mancha,mat2(.8,.6,-.6,.8)*vMapUv*ajuste.x*.283).r;float k=a*.6+b*.4;
diffuseColor.rgb*=1.+ajuste.y*(k-.5)*2.;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.27,.13),smoothstep(.47,.78,a*.6+b*.4)*ajuste.z);}`)}
    m.customProgramCacheKey=()=>rico.value?'suelo':comun;desgastados.push(m)
  }
  // --- Árbol: láminas de hojas alrededor de la copa. Las normales salen del centro para que la luz la redondee.
  function arbol(){
    const hojas=[];for(let i=0;i<190;i++){const a=azar()*6.283,r=Math.sqrt(azar())*104;hojas.push([128+Math.cos(a)*r,128+Math.sin(a)*r,7+azar()*9,azar()*3.14,azar()])}
    const pinta=(fondo,tono)=>lienzo(256,256,g=>{g.fillStyle=fondo;g.fillRect(0,0,256,256);for(const [x,y,r,a,k] of hojas){g.fillStyle=tono(k);g.beginPath();g.ellipse(x,y,r,r*.52,a,0,7);g.fill()}})
    const m=new T.MeshStandardMaterial({map:pinta('#9a9a9a',k=>{const v=120+k*125|0;return 'rgb('+v+','+v+','+(v*.86|0)+')'}),alphaMap:pinta('#000',()=>'#fff'),alphaTest:.34,side:T.DoubleSide,roughness:.95})
    m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')};m.customProgramCacheKey=()=>'follaje'
    const l=[],C=new T.Vector3(0,4.1,0),v=new T.Vector3()
    for(let i=0;i<13;i++){const y=1-2*(i+.5)/13,a=i*2.39996,r=Math.sqrt(1-y*y),d=new T.Vector3(Math.cos(a)*r*1.35,y*1.15,Math.sin(a)*r*1.35),g=new T.PlaneGeometry(2.5,2.3);g.rotateX(-.5+azar());g.rotateY(a+azar()*1.2);g.translate(C.x+d.x,C.y+d.y,C.z+d.z)
      const p=g.attributes.position,n=g.attributes.normal;for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j).sub(C);v.y+=.9;v.normalize();n.setXYZ(j,v.x,v.y,v.z)}l.push(g)}
    return {geometria:T.mergeGeometries(l),material:m}
  }
  // --- Lo que no llega a verse, no se dibuja. Usa las capas para no pisar lo que cada módulo esconde por su cuenta.
  function criba(grupos){
    const esfera=new T.Sphere();let ocultas=0
    const ver=(o,en,foco,minimo)=>{
      if(!o.visible)return;if(o.userData.sala)minimo*=o.userData.sala(en)
      if(o.isMesh&&!o.isInstancedMesh&&o.frustumCulled){const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();esfera.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);const si=seVe(esfera.radius,esfera.center.distanceTo(en),foco,minimo);o.layers.set(si?0:1);if(!si)ocultas++}
      else if(o.userData.lejos)o.layers.set(minimo<Infinity&&o.boundingSphere.center.clone().applyMatrix4(o.matrixWorld).distanceTo(en)-o.boundingSphere.radius<o.userData.lejos?0:1)
      for(const c of o.children)ver(c,en,foco,minimo)}
    return {pasar(camara,alto,minimo){ocultas=0;const foco=alto/2/Math.tan(camara.fov*Math.PI/360);for(const g of grupos)ver(g,camara.position,foco,minimo);return ocultas}}
  }
  return {ESCALONES,automatica,seVe,riqueza,gastar,suelo,arbol,criba}
})()
if(typeof module!=='undefined')module.exports=Detalle
