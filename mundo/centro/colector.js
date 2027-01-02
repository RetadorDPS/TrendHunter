'use strict'
// Colector solar en órbita del Sol. Cada número sale de genesis.solar/v1 o genesis.central/v1 (sesión B). Aquí solo se coloca y se dibuja.
// La distancia al Sol es real. El tamaño del panel y su lugar en la vuelta son de dibujo.
const Colector=(()=>{
  const ANCHO=3.2,ALTO=2.2,RAYOS=64,MAX=400,ADELANTO=25*Math.PI/180
  const rayos=flujo=>Math.max(1,Math.min(MAX,Math.round(RAYOS*flujo/1361)))
  // Rayo i en la ventana del panel de frente, repartidos por igual. Da en el panel si cae dentro de lo que el panel tapa al girar.
  const sitio=i=>[((.5+i*.7548776662466927)%1-.5)*ANCHO,((.5+i*.5698402909980532)%1-.5)*ALTO]
  const toca=(y,giro)=>Math.cos(giro)>1e-9&&Math.abs(y)<=ALTO/2*Math.cos(giro)
  function crear(){
    const T=THREE,{Obra}=Nucleo,grupo=new T.Group(),panel=new T.Group(),o=new Obra(),p=new Obra(),m=new T.Matrix4(),uno=new T.Vector3(1,1,1),q=new T.Quaternion(),v=new T.Vector3(),esc=new T.Vector3();grupo.visible=false
    // Cuerpo y horquilla. El panel gira sobre el eje x; el Sol queda hacia +z.
    o.caja('pintura','#dfe5e7',0,-2.35,-.1,.8,.75,.8).caja('metal','#c9a24a',0,-1.62,-.1,.5,.14,.5).barra('metal','#9aa5ab',[0,-1.5,-.1],[0,-1.3,-.1],.06,10).barra('metal','#9aa5ab',[-1.8,-1.3,-.1],[1.8,-1.3,-.1],.05,10)
    for(const s of [-1,1])o.barra('metal','#9aa5ab',[s*1.8,-1.3,-.1],[s*1.8,0,0],.05,10).barra('metal','#9aa5ab',[s*1.8,0,0],[s*1.6,0,0],.06,10);grupo.add(o.grupo({sombra:false,recibe:false}))
    p.caja('metal','#aab4b9',0,-ALTO/2,-.04,ANCHO,ALTO,.04);const a=ANCHO/8,b=ALTO/6;for(let i=0;i<8;i++)for(let j=0;j<6;j++)p.caja('pintura',(i+j)%2?'#1c3d6b':'#20457a',-ANCHO/2+a*(i+.5),-ALTO/2+b*j+.015,-.005,a-.03,b-.03,.02);panel.add(p.grupo({sombra:false,recibe:false}));grupo.add(panel)
    const luz=new T.DirectionalLight('#fff3d6',2.6),cielo=new T.HemisphereLight('#9fb6d6','#2a2f38',.9);luz.position.set(0,0,10);luz.target=panel;grupo.add(luz,cielo)
    const haz=(color,op,g)=>{const h=new T.InstancedMesh(g,new T.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,blending:T.AdditiveBlending}),MAX);h.frustumCulled=false;h.count=0;grupo.add(h);return h},lineas=haz('#ffcf6b',.34,new T.BoxGeometry(.012,.012,1)),pulsos=haz('#fff0bf',.95,new T.BoxGeometry(.03,.03,.34)),LEJOS=7,DETRAS=3.4
    let dato=null,giro=0,n=0,aciertan=0;const fin=[]
    function mostrar(r){
      dato=r;grupo.visible=!!r;if(!r)return;giro=r.entrada.inclinacion_grados*Math.PI/180;panel.rotation.x=-giro;n=rayos(r.resumen.flujo);aciertan=0;fin.length=0
      for(let i=0;i<n;i++){const [x,y]=sitio(i),da=toca(y,giro),z=da?y*Math.tan(giro):-DETRAS;fin.push(z);if(da)aciertan++;lineas.setMatrixAt(i,m.compose(v.set(x,y,(LEJOS+z)/2),q,esc.set(1,1,LEJOS-z)))}lineas.count=pulsos.count=n;lineas.instanceMatrix.needsUpdate=true;mover(0)
    }
    function mover(t){if(!dato)return;for(let i=0;i<n;i++){const [x,y]=sitio(i),largo=LEJOS-fin[i],z=LEJOS-((t*2.2+i*.618*largo)%largo);pulsos.setMatrixAt(i,m.compose(v.set(x,y,Math.max(z,fin[i]+.17)),q,uno))}pulsos.instanceMatrix.needsUpdate=true}
    return {grupo,mostrar,mover,get dato(){return dato},medir:()=>({visible:grupo.visible,rayos:n,aciertan,giro:giro*180/Math.PI,util:dato?.resumen.util??dato?.resumen.potencia_W??null,distancia:dato?.entrada.distancia_UA??null})}
  }
  return {crear,rayos,sitio,toca,ADELANTO,RAYOS}
})()
if(typeof module!=='undefined')module.exports=Colector
