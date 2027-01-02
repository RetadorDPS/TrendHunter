'use strict'
// Refugio aislado, 40 m² a escala real y vacío: nadie vive en él. Todo lo que cambia sale de las series genesis.habitat/v1 de la sesión B.
// Las luces y las barras cuentan las últimas 24 horas, para que treinta días no pasen en parpadeos.
const Refugio=(()=>{
  const LUGAR=[-140,46],ANCHO=8,FONDO=5,ALTO=2.5,VENTANA=24,num=(x,d=0)=>x.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d})
  const CX=LUGAR[0],CZ=LUGAR[1],obstaculos={cajas:[[CX-4.2,CX+4.2,CZ-2.7,CZ+2.7,Infinity],[CX+5,CX+9.2,CZ-.4,CZ+.4,Infinity],[CX+4.2,CX+5.1,CZ-2.2,CZ-1.2,Infinity],...Array.from({length:5},(_,i)=>[CX-17.4,CX-5.6,CZ+1.2-3.6*i,CZ+2.6-3.6*i,Infinity])],discos:[]}
  // Lectura pura en la hora h: estado de ese instante y cuentas de las últimas 24 horas.
  function lectura(c,h){
    const s=c.series,n=s.hora.length,x=Math.max(0,Math.min(n,h)),i=Math.min(n-1,Math.floor(x)),f=x-i,en=(k,ini)=>{const a=i?s[k][i-1]:ini;return a+(s[k][i]-a)*f},suma=(k,a,b)=>{let t=0;for(let j=Math.max(0,Math.floor(a));j<n&&j<b;j++)t+=s[k][j]*(Math.min(b,j+1)-Math.max(a,j));return t}
    const b=Math.max(x,1),a=Math.max(0,b-VENTANA),v=k=>suma(k,a,b),parte=(todo,falta)=>{const t=v(todo);return t?1-v(falta)/t:1}
    return {h:x,dia:Math.min(Math.ceil(n/24),Math.floor(x/24)+1),T_C:en('T_C',c.inicio.T_C),bateria_kWh:en('bateria_kWh',c.inicio.bateria_kWh),fuera_C:v('fuera_C')/(b-a),sol:v('generacion_kWh'),tirado:v('vertido_kWh'),esencial:v('esencial_kWh')-v('esencialFalta_kWh'),resto:v('resto_kWh')-v('restoFalta_kWh'),calor:v('calefactor_kWh'),sirveEsencial:parte('esencial_kWh','esencialFalta_kWh'),sirveResto:parte('resto_kWh','restoFalta_kWh'),fallo:suma('fallo_h',0,x)}
  }
  const porDia=c=>Array.from({length:c.series.hora.length/24},(_,d)=>{let t=0;for(let j=0;j<24;j++)t+=c.series.fallo_h[d*24+j];return t})
  function crear(){
    const T=THREE,{Obra,cartel}=Nucleo,grupo=new T.Group(),o=new Obra(),claro='#e9eef0',azul='#1d4a63',naranja='#f08a24',gris='#59656d',B=.14;grupo.position.set(CX,0,CZ)
    // Envolvente gruesa, frente de cristal y patas.
    o.caja('mate','#aeb7b9',0,0,0,ANCHO+.9,B,FONDO+.9).caja('mate','#c9b08a',0,B,0,ANCHO,.02,FONDO).caja('mate',claro,0,B,-FONDO/2-.12,ANCHO+.5,ALTO,.24)
    for(const s of [-1,1])o.caja('mate',claro,s*(ANCHO/2+.12),B,0,.24,ALTO,FONDO).caja('pintura',naranja,s*(ANCHO/2+.12),B,FONDO/2+.05,.26,ALTO,.12)
    o.caja('pintura',azul,0,B+ALTO,0,ANCHO+.9,.26,FONDO+.7).caja('vidrio','#9cc4d2',0,B,FONDO/2,ANCHO,ALTO,.05);for(const x of [-2,0,2])o.caja('pintura',azul,x,B,FONDO/2,.07,ALTO,.1)
    for(const x of [-2.6,0,2.6])o.caja('luz','#fff6df',x,B+ALTO-.06,0,1.7,.04,.2)
    // Lo que gasta, de izquierda a derecha: batería, imprescindible, aparatos y calefacción.
    o.caja('pintura','#22303a',-3.2,B,-2.05,1,2,.6)
    o.caja('pintura','#dfe6e9',-1.75,B,-2.05,.6,1.55,.6).caja('metal','#8a979f',-1.53,B+.7,-1.73,.03,.5,.03).caja('mate','#a8763f',-.85,B,-2.1,.9,.8,.5).caja('pintura','#151b1f',-.95,B+.8,-2.1,.4,.08,.26).cil('pintura','#151b1f',-1.08,B+.86,-2.18,.012,.26,.012,8).caja('pintura','#39434a',-.58,B+.8,-2.1,.26,.34,.2)
    o.caja('pintura','#f3f6f7',.85,B,-2.05,.62,.85,.6).poner('metal','#8a979f',new T.TorusGeometry(.19,.03,8,26),.85,B+.42,-1.74).caja('mate','#a8763f',1.7,B,-2.1,.95,.5,.45).caja('pintura','#151b1f',1.7,B+.5,-2.12,.95,.56,.05)
    for(let i=0;i<9;i++)o.caja('pintura','#dfe5e7',2.75+i*.11,B+.15,-2.25,.08,.75,.16)
    // Pizarra de control, fuera, a un lado.
    o.caja('metal',gris,5.6,0,0,.12,1,.12).caja('metal',gris,8.6,0,0,.12,1,.12).caja('pintura','#151b1f',7.1,.78,-.08,4.1,2.9,.14);grupo.add(o.grupo())
    for(const [w,t,x] of [[1,'BATERÍA',-3.2],[1.7,'IMPRESCINDIBLE',-1.25],[1.1,'APARATOS',1.3],[1.35,'CALEFACCIÓN',3.15]]){const c=cartel(w,.2,t,{fondo:null,color:'#14394b',alto:.8});c.position.set(x,B+2.19,-2.48);grupo.add(c)}
    const plana=(w,h,d,x,y,z,k='#24343c')=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:k}));m.position.set(x,y,z);grupo.add(m);return m}
    const N=14,celdas=new T.InstancedMesh(new T.BoxGeometry(.78,.1,.02),new T.MeshBasicMaterial(),N),m4=new T.Matrix4(),color=new T.Color();for(let i=0;i<N;i++){celdas.setMatrixAt(i,m4.makeTranslation(-3.2,B+.13+i*.132,-1.74));celdas.setColorAt(i,color.set('#33444d'))}grupo.add(celdas)
    const pilotos=[plana(1.5,.1,.03,-1.25,B+2,-2.46),plana(1.5,.1,.03,1.3,B+2,-2.46)],tele=plana(.88,.48,.01,1.7,B+.78,-2.09,'#0b1216'),brasa=plana(.96,.62,.02,3.19,B+.53,-2.16)
    // Termómetro de pared, de 0 a 30 °C, con la raya de contar en 15.
    plana(.2,1.5,.03,0,B+1.15,-2.46,'#f3f6f7');plana(.3,.014,.04,0,B+.4+1.5*.5,-2.45,'#14394b');const mercurio=plana(.07,1,.05,0,0,-2.44,'#5fe3ba')
    const exterior=new T.Group(),u=new Obra();u.caja('pintura','#dfe5e7',4.7,.12,-1.7,.5,.9,.95).poner('metal','#39434a',new T.CylinderGeometry(.34,.34,.04,26).rotateZ(Math.PI/2),4.97,.57,-1.7);exterior.add(u.grupo());grupo.add(exterior)
    // Placas a 60° hacia el sur: tantas como pide la potencia del caso, a 420 W cada una. Son de dibujo; el cálculo usa la potencia.
    const MAX=60,placas=new T.InstancedMesh(new T.BoxGeometry(1.06,1.7,.04),new T.MeshStandardMaterial({color:'#1d3f6e',roughness:.2,metalness:.4}),MAX),q=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/6,0,0)),uno=new T.Vector3(1,1,1);placas.castShadow=true;placas.receiveShadow=true;grupo.add(placas)
    for(let i=0;i<MAX;i++)placas.setMatrixAt(i,m4.compose(new T.Vector3(-6.2-(i%10)*1.12,1.05,1.9-Math.floor(i/10)*3.6),q,uno));placas.count=20;placas.computeBoundingSphere()
    const lona=document.createElement('canvas');lona.width=1120;lona.height=780;const tex=new T.CanvasTexture(lona);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;const mural=new T.Mesh(new T.PlaneGeometry(3.96,2.758),new T.MeshBasicMaterial({map:tex}));mural.position.set(7.1,2.23,.03);grupo.add(mural);const g=lona.getContext('2d')
    const tx=(s,x,y,t,c='#e9f2f4',p=500)=>{g.fillStyle=c;g.font=p+' '+t+'px system-ui,sans-serif';g.fillText(s,x,y)};let dato=null,dias=null,firma='',ahora=null
    function pizarra(l){
      g.fillStyle='#071c26';g.fillRect(0,0,1120,780)
      if(!l){tx('Refugio aislado',40,90,52,'#fff',700);tx('40 m², sin nadie dentro y sin ensayo en marcha.',40,150,32,'#a5bfc7');tx('¿Qué apagas primero cuando no hay sol?',40,240,40);tx('Acércate y haz el experimento.',40,296,32,'#a5bfc7');tx('Simulación con supuestos. Nadie vive ahí: no sirve para decidir sobre personas.',40,740,26,'#a5bfc7');tex.needsUpdate=true;return}
      const c=dato.caso,cap=c.entrada.bateria_kWh;tx(dato.titulo,40,50,30,'#a5bfc7');tx('Día '+l.dia+' de '+dias[0].length,40,128,62,'#fff',700);tx('Sala '+num(l.T_C)+' °C',430,128,62,l.T_C<c.referencia_C?'#ffb454':'#5fe3ba',700);tx('Fuera '+num(l.fuera_C)+' °C',830,128,38,'#a5bfc7',600)
      const barra=(n,x,y,v,tope,k)=>{tx(n,40,y+25,27,'#e9f2f4');g.fillStyle='#173642';g.fillRect(x,y,500,32);g.fillStyle=k;g.fillRect(x,y,500*Math.min(1,v/tope),32);tx(num(v,v<10?1:0)+' kWh',x+516,y+26,27,'#fff',600)},tope=dato.tope
      tx('Últimas 24 horas',40,188,25,'#a5bfc7',600);barra('Da el sol',330,204,l.sol,tope,'#f2b632');barra('Sol que se tira',330,246,l.tirado,tope,'#7c6a3a');barra('Gasta lo imprescindible',330,288,l.esencial,tope,'#5fe3ba');barra('Gastan los aparatos',330,330,l.resto,tope,'#3f93d8');barra('Gasta la calefacción',330,372,l.calor,tope,'#ff8a5c')
      tx('Batería',40,446,27,'#e9f2f4');g.fillStyle='#173642';g.fillRect(330,420,500,32);g.fillStyle='#e9f2f4';g.fillRect(330,420,500*l.bateria_kWh/cap,32);tx(num(l.bateria_kWh)+' de '+num(cap)+' kWh',846,446,27,'#fff',600)
      tx('Horas de fallo cada día: falta lo imprescindible o la sala baja de '+c.referencia_C+' °C',40,510,25,'#a5bfc7',600)
      dias.forEach((fila,i)=>{const y=530+i*92;tx(dato.nombres[i]+': '+num(i?lectura(dato.control,l.h).fallo:l.fallo)+' h',40,y+26,27,'#fff',600);fila.forEach((v,d)=>{const x=40+d*35,pasa=d<l.dia-1||l.h>=720;g.fillStyle=!pasa?'#173642':v<.01?'#2c7a63':v<8?'#b9772a':'#d9532c';g.fillRect(x,y+38,31,34);if(pasa&&v>=.5)tx(num(v),x+(v<9.5?10:3),y+62,20,'#fff',650)})})
      tx(c.rotulo,40,748,25,'#a5bfc7');tex.needsUpdate=true
    }
    function mostrar(e){
      dato=e;firma='';ahora=null;exterior.visible=e?.caso.caso.calor==='bomba';placas.count=e?Math.min(MAX,Math.round(e.caso.entrada.placas_kW/.42)):20;if(e){dias=[porDia(e.caso),porDia(e.control)];e.tope=Math.max(1,...Array.from({length:30},(_,d)=>lectura(e.caso,24*(d+1)).sol))}pintar()
    }
    function pintar(){
      const l=ahora=dato?lectura(dato.caso,dato.hora):null,f=l?l.h.toFixed(1)+'|'+dato.titulo:'vacío';if(f===firma)return;firma=f
      const n=l?Math.ceil(l.bateria_kWh/dato.caso.entrada.bateria_kWh*N-1e-9):0;for(let i=0;i<N;i++)celdas.setColorAt(i,color.set(i<n?'#5fe3ba':'#33444d'));celdas.instanceColor.needsUpdate=true
      pilotos[0].material.color.set('#24343c').lerp(color.set('#5fe3ba'),l?l.sirveEsencial:0);pilotos[1].material.color.set('#24343c').lerp(color.set('#3f93d8'),l?l.sirveResto:0);tele.material.color.set('#0b1216').lerp(color.set('#6fb7e6'),l?l.sirveResto:0);brasa.material.color.set('#3a4146').lerp(color.set('#ff7a3c'),l?Math.min(1,l.calor/(.5*24*dato.caso.entrada.calefactor_W/1000)):0)
      const T_C=l?l.T_C:0,alto=Math.max(.01,1.5*Math.min(1,Math.max(0,T_C/30)));mercurio.visible=!!l;mercurio.scale.y=alto;mercurio.position.y=B+.4+alto/2;if(l)mercurio.material.color.set(T_C<dato.caso.referencia_C?'#ffb454':'#35b48d');pizarra(l)
    }
    pintar();exterior.visible=false
    let ultimo=-9;return {grupo,mostrar,actualizar(t,cerca){if(!dato||!cerca||t-ultimo<.1&&t>=ultimo)return;ultimo=t;pintar()},get lectura(){return ahora},medir:()=>({activo:!!dato,placas:placas.count,bomba:exterior.visible,termometro:mercurio.visible?mercurio.scale.y/1.5*30:null,titulo:dato?.titulo||null})}
  }
  return {crear,lectura,porDia,LUGAR,ANCHO,FONDO,ALTO,VENTANA,obstaculos}
})()
if(typeof module!=='undefined')module.exports=Refugio
