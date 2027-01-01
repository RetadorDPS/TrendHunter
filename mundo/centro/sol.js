'use strict'
// Sol del campus: dirección, arco del día y brújula. Todo sale de fisica/geo.js. Colores ilustrativos.
const SolCampus=(()=>{
  const T=THREE,{suave,limitar,cartel}=Nucleo,INCLINACION=.45*180/Math.PI,AREA=64*8.6*4.2,RENDIMIENTO=.2
  const vector=p=>new T.Vector3(...Geo.aCampus(p.enu))
  const frio=new T.Color('#8fa6d6'),claro=new T.Color('#cfe6f5'),baja=new T.Color('#ff8c42'),alta=new T.Color('#fff0d8'),nieblas=['#0a111b','#b98a6c','#a9c6d2'].map(c=>new T.Color(c))
  // Luz visible para un seno de altura solar y una altitud. La depresión del horizonte crece con la altitud.
  function luz(y,h=0){
    const caida=Math.acos(Ascenso.R/(Ascenso.R+Math.max(0,h))),e=Math.sin(Math.min(Math.PI/2,Math.asin(limitar(y,-1,1))+caida)),dia=suave(-.13,.17,e)
    return {dia,directa:suave(-.015,.13,e),color:baja.clone().lerp(alta,suave(0,.36,e)),cielo:frio.clone().lerp(claro,dia),niebla:y<.02?nieblas[0].clone().lerp(nieblas[1],suave(-.2,.02,y)):nieblas[1].clone().lerp(nieblas[2],suave(.02,.24,y))}
  }
  function crear(centro=[70,0,0],radio=165){
    const grupo=new T.Group(),arco=new T.Group(),c=new T.Vector3(...centro),ambar=new T.MeshBasicMaterial({color:'#ffb454',fog:false}),bajo=new T.MeshBasicMaterial({color:'#5f7c8c',fog:false,transparent:true,opacity:.55})
    const marca=new T.Mesh(new T.SphereGeometry(5,24,16),new T.MeshBasicMaterial({color:'#ffe08a',fog:false}));grupo.add(arco,marca)
    for(const [t,x,z] of [['N',0,-1],['S',0,1],['E',1,0],['O',-1,0]]){const k=cartel(13,13,t,{fondo:null,color:'#fff',alto:.9,px:10,brillo:true});k.rotation.x=-Math.PI/2;k.position.set(c.x+x*radio*1.07,.5,c.z+z*radio*1.07);k.material.fog=k.material.depthWrite=false;k.renderOrder=3;grupo.add(k)}
    const aro=new T.Mesh(new T.TorusGeometry(radio,.35,6,140),new T.MeshBasicMaterial({color:'#e9f2f4',fog:false,transparent:true,opacity:.6}));aro.rotation.x=Math.PI/2;aro.position.set(c.x,.35,c.z);grupo.add(aro)
    function trazar(inicio,sitio){
      arco.children.slice().forEach(k=>{arco.remove(k);k.geometry.dispose()})
      const v=[];for(let m=0;m<=1440;m+=12)v.push(vector(Geo.sol(inicio+m*60000,sitio)).multiplyScalar(radio).add(c))
      arco.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(v.slice(0,-1),true),240,.7,6,true),ambar))
      for(let h=0;h<24;h++){const p=vector(Geo.sol(inicio+h*3600000,sitio));if(p.y<0)continue;const k=new T.Mesh(new T.SphereGeometry(h%6?1.5:2.6,12,8),ambar);k.position.copy(p).multiplyScalar(radio).add(c);arco.add(k)}
    }
    return {grupo,trazar,poner(d){marca.position.copy(d).multiplyScalar(radio).add(c);marca.material.color.set(d.y>0?'#ffe08a':'#5f7c8c')}}
  }
  const campo=p=>{const G=Geo.enPanel(p,INCLINACION,180);return {irradiancia:G,potencia:G*AREA*RENDIMIENTO}}
  return {crear,vector,luz,campo,INCLINACION,AREA,RENDIMIENTO}
})()
