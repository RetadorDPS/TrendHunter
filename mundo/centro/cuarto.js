'use strict'
// Cuarto sellado a escala real. Solo está mientras dura su experimento. El CO₂ no se ve: lo cuentan la pantalla y la columna, no el color del aire.
const Cuarto=(()=>{
  const LUGAR=[18,104],ALTO=2.5,TOPE=40000,LIMITE=5000
  // Con 2,5 m de techo, el suelo sale del volumen elegido.
  const planta=V=>{const s=V/ALTO,a=Math.sqrt(s*1.5);return [a,s/a]}
  function crear(){
    const T=THREE,{Obra}=Nucleo,I=Identidades,grupo=new T.Group(),mat=new T.MeshStandardMaterial({color:'#a9c8d4',transparent:true,opacity:.2,roughness:.15,side:T.DoubleSide,depthWrite:false});grupo.position.set(LUGAR[0],0,LUGAR[1]);grupo.visible=false
    const suelo=new T.Mesh(new T.BoxGeometry(1,.12,1),new T.MeshStandardMaterial({color:'#7d8f98',roughness:.7})),caja=new T.Mesh(new T.BoxGeometry(1,1,1),mat),marco=Array.from({length:12},()=>{const m=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:'#1d4a63',roughness:.5}));m.castShadow=true;return m});suelo.receiveShadow=true;grupo.add(suelo,caja,...marco)
    const P=Object.keys(I.PELO).filter(k=>k!=='casco'),R=Object.keys(I.ROPA),C=Object.keys(I.TINTE),gente=Personal.crear(Array.from({length:8},(_,i)=>({rol:'visita',aspecto:{pelo:P[i%P.length],tinte:C[(i*2)%C.length],piel:(i*3)%5,prenda:'chaqueta',ropa:R[(i*5)%R.length],alto:.94+.02*(i%5)}})));grupo.add(gente.grupo)
    const o=new Obra();o.caja('metal','#59656d',0,0,0,.1,1.5,.1).caja('pintura','#151b1f',0,1.25,-.06,2.9,1.7,.12);const poste=o.grupo();grupo.add(poste)
    const c=document.createElement('canvas');c.width=840;c.height=480;const g=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const pantalla=new T.Mesh(new T.PlaneGeometry(2.8,1.6),new T.MeshBasicMaterial({map:tex}));pantalla.position.set(0,2.1,.02);poste.add(pantalla)
    let dato=null,firma=''
    function mostrar(e){
      dato=e;firma='';grupo.visible=!!e;if(!e)return;const [a,b]=planta(e.metros),x=a/2,z=b/2;suelo.scale.set(a+.3,1,b+.3);suelo.position.y=.06;caja.scale.set(a,ALTO,b);caja.position.y=.12+ALTO/2
      let i=0;for(const y of [.12,.12+ALTO]){for(const s of [-1,1]){marco[i].scale.set(a+.08,.08,.08);marco[i++].position.set(0,y,s*z);marco[i].scale.set(.08,.08,b+.08);marco[i++].position.set(s*x,y,0)}}for(const s of [-1,1])for(const t of [-1,1]){marco[i].scale.set(.08,ALTO,.08);marco[i++].position.set(s*x,.12+ALTO/2,t*z)}
      // Reparto de las personas dentro, sin tocar las paredes.
      const n=e.personas,col=Math.max(1,Math.min(n,Math.round(Math.sqrt(n*a/b)))),fil=Math.ceil(n/col);gente.lista.forEach((p,i)=>{const f=Math.floor(i/col),k=i%col,en=f===fil-1?n-col*(fil-1):col;Object.assign(p,i<n?{x:(k+.5)/en*a-x,z:(f+.5)/fil*b-z,y:.12,giro:Math.PI+(i%3-1)*.5}:{x:0,z:0,y:-60});p.accion='esperar'})
      poste.position.set(-x-1.9,0,z-.2);poste.rotation.y=.25
    }
    function actualizar(t){
      if(!dato)return;gente.dibujar(t);const v=dato.ppm(dato.hora),h=Math.floor(dato.hora*10)/10,f=h+'|'+Math.round(v/50);if(f===firma)return;firma=f
      const tx=(s,x,y,n,k='#e9f2f4',p=500)=>{g.fillStyle=k;g.font=p+' '+n+'px system-ui,sans-serif';g.fillText(s,x,y)},num=(x,d=0)=>x.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}),mal=v>=LIMITE
      g.fillStyle='#071c26';g.fillRect(0,0,840,480);tx('Cuarto sellado · '+dato.metros+' m³',30,56,34,'#a5bfc7');tx(num(h,1)+' h',30,150,70,'#fff',700);tx(v>=TOPE?'Más de 40.000 ppm':num(Math.round(v/50)*50)+' ppm',30,246,66,mal?'#ffb454':'#5fe3ba',700);tx('de CO₂',30,292,30,'#a5bfc7')
      g.fillStyle='#173642';g.fillRect(30,330,780,44);g.fillStyle=mal?'#d95926':'#3987e5';g.fillRect(30,330,780*Math.min(1,v/TOPE),44);const u=30+780*LIMITE/TOPE;g.fillStyle='#fff';g.fillRect(u-1.5,320,3,64);tx('5.000, límite de una jornada',u+10,412,26);tx('Calculado, sin comprobar con medidas',30,458,26,'#a5bfc7');tex.needsUpdate=true
    }
    return {grupo,mostrar,actualizar,medir:()=>({visible:grupo.visible,volumen:caja.scale.x*caja.scale.y*caja.scale.z,dentro:gente.lista.filter(p=>p.y>-1).length,cabe:gente.lista.filter(p=>p.y>-1).every(p=>Math.abs(p.x)<caja.scale.x/2-.2&&Math.abs(p.z)<caja.scale.z/2-.2)})}
  }
  return {crear,planta,LUGAR,ALTO,TOPE,LIMITE}
})()
if(typeof module!=='undefined')module.exports=Cuarto
