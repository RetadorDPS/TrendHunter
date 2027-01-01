'use strict'
// Observatorio visitable. La cúpula y el telescopio apuntan a donde dice Noche; la pantalla dibuja la fase calculada.
const Observatorio=(()=>{
  const CX=-96,CZ=72,R=6.4,MURO=3.1,PIVOTE=2.75,VEL=14,CONSOLA=[-99.4,70.4],VISOR=[CX+3.9,CZ+3.1],COLOR={luna:'#e8e6dc',mercurio:'#b9aea0',venus:'#f4e6bd',marte:'#d9754a',jupiter:'#dcc4a0',saturno:'#e2cf9c'}
  // Muro circular con puerta al norte, pilar y consola.
  const obstaculos={cajas:[[CONSOLA[0]-.75,CONSOLA[0]+.75,CONSOLA[1]-.4,CONSOLA[1]+.4,Infinity]],discos:[[CX,CZ,.75],[-100.75,70.9,.3],...Array.from({length:84},(_,i)=>i*Math.PI/42).filter(a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))>.2).map(a=>[CX+Math.sin(a)*R,CZ-Math.cos(a)*R,.2])]}
  const num=(v,d=0)=>v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}),hora=ms=>new Date(ms).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'}),zona=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'local'
  let objeto='luna',version=0
  function elegir(k){if(!Noche.ASTROS.includes(k))throw Error('Astro desconocido');objeto=k;version++}
  const siguiente=()=>elegir(Noche.ASTROS[(Noche.ASTROS.indexOf(objeto)+1)%Noche.ASTROS.length])
  function frase(a){return a.ventana?a.nombre+' se ve de '+hora(a.ventana[0])+' a '+hora(a.ventana[1])+'. Lo mejor, a las '+hora(a.mejor.ms)+': hacia el '+Noche.rumbo(a.mejor.azimut)+', a '+num(a.mejor.altura)+'° de altura.':a.nombre+' no se ve esta noche.'+(a.elongacion<18?' Está demasiado cerca del Sol.':'')}
  // Disco con su fase y, en Saturno, los anillos. Brillo y color ilustrativos.
  function dibujar(g,v,c,x,y,r){
    const rad=Math.PI/180;g.save();g.translate(x,y)
    const anillo=(a,b)=>{const B=Math.abs(Math.sin(v.anillos*rad)),u=r/60268;g.save();g.rotate(v.eje*rad);g.beginPath();g.ellipse(0,0,136780*u,Math.max(.6,136780*u*B),0,a,b);g.ellipse(0,0,74500*u,Math.max(.3,74500*u*B),0,b,a,true);g.closePath();g.fillStyle='#b9a77d';g.fill();g.restore()}
    if(c==='saturno')v.anillos>0?anillo(Math.PI,2*Math.PI):anillo(0,Math.PI)
    g.rotate(v.luz*rad);g.beginPath();g.arc(0,0,r,0,7);g.fillStyle='#1a2126';g.fill();const k=1-2*v.iluminada;g.beginPath();g.arc(0,0,r,Math.PI,0);g.ellipse(0,0,r,r*Math.abs(k),0,0,Math.PI,k>0);g.closePath();g.fillStyle=COLOR[c];g.fill();g.rotate(-v.luz*rad)
    if(c==='saturno')v.anillos>0?anillo(0,Math.PI):anillo(Math.PI,2*Math.PI);g.restore()
  }
  function crear(S){
    const T=THREE,{Obra,cartel}=Nucleo,grupo=new T.Group(),o=new Obra(),claro='#eef1f2',gris='#59656d',naranja='#f08a24',azul='#1d4a63';grupo.position.set(CX,0,CZ)
    const doble=c=>new T.MeshStandardMaterial({color:c,roughness:.6,side:T.DoubleSide}),pon=(p,g,m)=>{const q=new T.Mesh(g,m);q.castShadow=q.receiveShadow=true;p.add(q);return q},hueco=.19
    pon(grupo,new T.CylinderGeometry(R,R,MURO,72,1,true,Math.PI+hueco,2*Math.PI-2*hueco).translate(0,MURO/2,0),doble(claro));pon(grupo,new T.CylinderGeometry(R,R,MURO-2.5,8,1,true,Math.PI-hueco,2*hueco).translate(0,2.5+(MURO-2.5)/2,0),doble(claro))
    const piso=pon(grupo,new T.CircleGeometry(R,56).rotateX(-Math.PI/2).translate(0,.07,0),new T.MeshStandardMaterial({color:'#5b6a72',roughness:.85}));piso.castShadow=false
    for(const s of [-1,1])o.caja('pintura',naranja,s*1.24,0,-R+.1,.14,2.55,.4);o.caja('pintura',naranja,0,2.5,-R+.08,2.6,.14,.4).caja('mate','#b9c0c0',0,0,-R-2,3,.05,4)
    o.poner('pintura',azul,new T.TorusGeometry(R,.13,8,72),0,MURO,0,Math.PI/2).cil('mate','#a3abab',0,0,0,.72,1.5,.55,28).cil('pintura',gris,0,1.5,0,.5,.18,.5,28)
    const a=CONSOLA[0]-CX,b=CONSOLA[1]-CZ;o.caja('pintura',claro,a,0,b,1.4,.86,.6).caja('pintura','#151b1f',a,.86,b-.1,1.1,.5,.06,-.25).caja('luz','#1f7d86',a,.9,b-.055,1,.42,.01,-.25)
    const visor=new T.Group(),w=new Obra();w.caja('pintura','#151b1f',0,.5,.09,5.3,2.35,.14);for(const x of [-2,2])w.caja('metal',gris,x,0,.09,.12,.6,.12);visor.add(w.grupo());visor.position.set(VISOR[0]-CX,0,VISOR[1]-CZ);visor.rotation.y=Math.atan2(CX-VISOR[0],CZ-VISOR[1])+Math.PI;grupo.add(visor)
    for(let i=0;i<8;i++){const t=.5+i*.75;o.caja('luz','#c8452e',Math.sin(t)*(R-.08),.35,-Math.cos(t)*(R-.08),.16,.07,.16,0,-t)}grupo.add(o.grupo())
    const c=cartel(3.4,.42,'OBSERVATORIO',{fondo:'#14394b'});c.position.set(0,2.84,-R-.16);c.rotation.y=Math.PI;grupo.add(c)
    // Cúpula: casquetes a los lados de una abertura de ancho constante que pasa del cenit.
    const cupula=new T.Group(),casco=doble('#f2f5f6'),L=.95,parte=(x0,x1,f0,f1,n,m)=>{const v=[],ix=[];for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const x=x0+(x1-x0)*i/n,f=f0+(f1-f0)*j/m,q=Math.sqrt(Math.max(0,R*R-x*x));v.push(x,q*Math.sin(f),-q*Math.cos(f))}for(let i=0;i<n;i++)for(let j=0;j<m;j++){const p=i*(m+1)+j,q=p+m+1;ix.push(p,q,p+1,p+1,q,q+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3));g.setIndex(ix);g.computeVertexNormals();pon(cupula,g,casco)}
    parte(-R,-L,0,Math.PI,22,40);parte(L,R,0,Math.PI,22,40);parte(-L,L,.6*Math.PI,Math.PI,6,20)
    const d=new Obra();for(const s of [-1,1]){const q=Math.sqrt(R*R-L*L);for(let i=0;i<24;i++){const f=i*Math.PI/24,h=(i+1)*Math.PI/24;d.barra('pintura',naranja,[s*L,q*Math.sin(f),-q*Math.cos(f)],[s*L,q*Math.sin(h),-q*Math.cos(h)],.07,6)}}d.poner('pintura','#8fa0a9',new T.TorusGeometry(R,.1,8,72),0,.08,0,Math.PI/2);cupula.add(d.grupo());cupula.position.y=MURO;grupo.add(cupula)
    // Montura altacimutal y tubo abierto.
    const horquilla=new T.Group(),h=new Obra();h.caja('pintura',azul,0,1.68,0,1.5,.2,.7);for(const s of [-1,1])h.caja('pintura',azul,s*.66,1.8,0,.16,1.2,.5).poner('metal','#c9d2d6',new T.CylinderGeometry(.2,.2,.2,20),s*.66,PIVOTE,0,0,0,Math.PI/2);horquilla.add(h.grupo())
    const tubo=new T.Group(),u=new Obra();u.poner('pintura',claro,new T.CylinderGeometry(.5,.5,1,32,1),0,0,.55,Math.PI/2).poner('pintura',naranja,new T.TorusGeometry(.5,.05,8,36),0,0,.05).poner('pintura',claro,new T.TorusGeometry(.48,.06,8,36),0,0,-1.9).poner('pintura','#151b1f',new T.CylinderGeometry(.16,.16,.3,20),0,0,-1.9,Math.PI/2).poner('metal','#9fc3d6',new T.CircleGeometry(.44,32),0,0,.04,0,Math.PI)
    for(let i=0;i<8;i++){const p=i*Math.PI/4,q=(i+1)*Math.PI/4;u.barra('metal','#8a979f',[Math.cos(p)*.47,Math.sin(p)*.47,.05],[Math.cos(q)*.47,Math.sin(q)*.47,-1.9],.025,6)}for(let i=0;i<2;i++)u.caja('metal','#39434a',0,-.01,-1.9,i?.02:.9,i?.9:.02,.03);u.cil('pintura','#151b1f',0,-.02,1.05,.12,.35,.12,16);tubo.add(u.grupo());tubo.position.y=PIVOTE;horquilla.add(tubo);grupo.add(horquilla)
    const lona=document.createElement('canvas');lona.width=1250;lona.height=530;const tex=new T.CanvasTexture(lona);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;const pantalla=new T.Mesh(new T.PlaneGeometry(5,2.12),new T.MeshBasicMaterial({map:tex}));pantalla.position.set(0,1.68,0);pantalla.rotation.y=Math.PI;visor.add(pantalla);const g=lona.getContext('2d')
    let az=0,alt=30,cup=0,t0=0,llave='',tabla=null,ahora=null
    function calcular(ms,sitio){const k=Noche.mediodia(ms,sitio)+'|'+sitio.lat+'|'+sitio.lon;if(k!==llave){llave=k;try{tabla=Noche.noche(S,ms,sitio)}catch{tabla=null}}return tabla}
    function pintar(ms,sitio){
      const tx=(s,x,y,t,c='#e9f2f4',p=500)=>{g.fillStyle=c;g.font=p+' '+t+'px system-ui,sans-serif';g.fillText(s,x,y)};g.fillStyle='#04121a';g.fillRect(0,0,1250,530);if(!ahora||!tabla){tx('Solo hay cálculo de 2025 a 2028',60,270,40);return}
      const v=ahora.vista;g.fillStyle='#000';g.beginPath();g.arc(215,250,185,0,7);g.fill();g.save();g.clip();dibujar(g,v,objeto,215,250,objeto==='saturno'?70:125);g.restore();g.strokeStyle='#35606d';g.lineWidth=4;g.stroke()
      const e=tabla.astros.find(a=>a.astro===objeto);tx(Noche.NOMBRE[objeto],440,72,46,'#fff',700);tx((ahora.altura>0?'Ahora a '+num(ahora.altura)+'° de altura, hacia el '+Noche.rumbo(ahora.azimut):'Ahora bajo el horizonte')+(ahora.sol>-6?'. Es de día o hay claridad.':'.'),440,116,26,'#a5bfc7')
      const filas=[['Iluminada',num(v.iluminada*100)+' %'],['Tamaño',v.diametro_seg>120?num(v.diametro_seg/60,1)+"′":num(v.diametro_seg,1)+'″'],['Distancia',v.distancia_km>2e6?num(v.distancia_km/1e6)+' millones de km':num(v.distancia_km)+' km'],['Esta noche',e.ventana?hora(e.ventana[0])+' a '+hora(e.ventana[1]):'No se ve'],['Mejor hora',e.mejor?hora(e.mejor.ms)+', '+Noche.rumbo(e.mejor.azimut)+', '+num(e.mejor.altura)+'°':'—']];if(v.anillos!==undefined)filas.push(['Anillos',num(Math.abs(v.anillos),1)+'°, cara '+(v.anillos>0?'norte':'sur')])
      filas.forEach(([n,t],i)=>{const y=176+i*50;tx(n,440,y,26,'#a5bfc7');tx(t,640,y,28,'#fff',600)});tx('Arriba es el cenit. Horas de tu dispositivo. Color ilustrativo.',60,505,22,'#a5bfc7');tex.needsUpdate=true
    }
    let ultimo=-1,visto=-1
    function actualizar(t,ms,sitio,cerca){
      const dt=Math.min(.1,Math.max(0,t-t0));t0=t;if(!cerca)return;if(visto!==version){visto=version;ultimo=-1}
      if(t-ultimo>.25||t<ultimo){ultimo=t;calcular(ms,sitio);if(ms>=Astros.DESDE_ms+36e5&&ms<=Astros.HASTA_ms-36e5){const c=Astros.cielo(S,objeto,ms,sitio,Geo);ahora={objeto,altura:c.altura,azimut:c.azimut,sol:Astros.cielo(S,'sol',ms,sitio,Geo).altura,vista:Noche.vista(S,objeto,ms,sitio)}}else ahora=null;pintar(ms,sitio)}
      // Bajo el horizonte, el tubo espera en la dirección del astro a 3° de altura.
      if(ahora){const va=(a,b)=>{let d=((b-a+540)%360)-180;return (a+Math.sign(d)*Math.min(Math.abs(d),VEL*dt)+360)%360},q=Math.max(3,Math.min(88,ahora.altura));az=va(az,ahora.azimut);cup=va(cup,ahora.azimut);alt+=Math.sign(q-alt)*Math.min(Math.abs(q-alt),VEL*dt)}
      horquilla.rotation.y=-az*Math.PI/180;tubo.rotation.x=alt*Math.PI/180;cupula.rotation.y=-cup*Math.PI/180
    }
    return {grupo,actualizar,calcular,get ahora(){return ahora},medir:()=>{const q=new T.Vector3(0,0,-1).applyQuaternion(tubo.getWorldQuaternion(new T.Quaternion()));return {apunta:q.toArray(),cupula:cup,azimut:az,altura:alt}}}
  }
  // Panel: la noche completa para el lugar del campus. contexto() da {ms, sitio, noche, mover, ahora}.
  function montar(caja,ctx){
    const el=(t,a={},...h)=>{const e=document.createElement(t);for(const k in a)k.startsWith('on')?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...h);return e},salida=el('div',{'aria-live':'polite'}),aviso=el('p',{role:'status',class:'fino'}),lat=el('input',{type:'number',min:-90,max:90,step:.1,name:'latNoche'}),lon=el('input',{type:'number',min:-180,max:180,step:.1,name:'lonNoche'})
    const aplicar=(a,b)=>{ctx.mover(a,b);pintar()},cambia=()=>{if(lat.value!==''&&lon.value!==''&&lat.checkValidity()&&lon.checkValidity())aplicar(+lat.value,+lon.value)};lat.onchange=lon.onchange=cambia
    const aqui=()=>{if(!navigator.geolocation){aviso.textContent='Este navegador no da la ubicación. Escribe latitud y longitud.';return}aviso.textContent='Buscando tu ubicación…';navigator.geolocation.getCurrentPosition(p=>{aviso.textContent='Ubicación redondeada a una décima de grado. No sale de este navegador.';aplicar(+p.coords.latitude.toFixed(1),+p.coords.longitude.toFixed(1))},()=>aviso.textContent='No se pudo usar tu ubicación. Escribe latitud y longitud.',{timeout:15000})}
    function pintar(){
      const c=ctx.leer(),n=c.noche;lat.value=c.sitio.lat;lon.value=c.sitio.lon;if(!n){salida.replaceChildren(el('p',{},'Solo hay cálculo de 2025 a 2028. Cambia la fecha.'));return}
      const fila=a=>el('tr',{},el('td',{},el('button',{'aria-pressed':a.astro===objeto,onclick:()=>{elegir(a.astro);pintar()}},a.nombre)),el('td',{},a.ventana?hora(a.ventana[0])+' a '+hora(a.ventana[1]):'No se ve'),el('td',{},a.mejor?hora(a.mejor.ms):'—'),el('td',{},a.mejor?Noche.rumbo(a.mejor.azimut)+', '+num(a.mejor.altura)+'°':'—'),el('td',{},num(a.iluminada*100)+' %'))
      salida.replaceChildren(el('h3',{},'Noche del '+new Date(n.inicio).toLocaleDateString('es-ES',{day:'numeric',month:'long',year:'numeric'})),el('p',{},n.anochece?'Está lo bastante oscuro desde las '+hora(n.anochece)+(n.amanece?' hasta las '+hora(n.amanece):'')+'. ':'El Sol no baja lo suficiente o no sale en esta fecha. ',frase(n.astros.find(a=>a.astro===objeto))),el('div',{class:'tabla'},el('table',{},el('tr',{},...['Astro','Se ve','Mejor hora','Hacia dónde','Iluminada'].map(x=>el('th',{},x))),...n.astros.map(fila))))
    }
    const bajar=()=>{const n=ctx.leer().noche;if(!n)return;const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify({contrato:'genesis.noche/v1',unidades:{tiempo:'ms UTC desde 1970',angulos:'grados'},...n},null,1)],{type:'application/json'})),download:'genesis-noche.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
    caja.append(el('p',{},'Qué se ve esta noche a simple vista y hacia dónde mirar. Puedes comprobarlo saliendo a la calle. Elige un astro y el telescopio gira hacia él.'),el('div',{class:'dosColumnas'},el('div',{},el('h3',{},'Desde dónde'),el('div',{class:'pareja'},el('label',{},'Latitud',lat),el('label',{},'Longitud',lon)),el('p',{class:'fila'},el('button',{class:'principal',onclick:aqui},'Usar mi ubicación'),el('button',{onclick:()=>{ctx.hoy();pintar()}},'Esta noche'),el('button',{onclick:bajar},'Exportar')),aviso),salida),
      el('p',{class:'fino'},'Horas de tu dispositivo ('+zona()+'). Cuenta como visible con el Sol a 6° bajo el horizonte y el astro a 10° o más de altura. No sabe de nubes, montañas ni luces, y Mercurio cuesta aunque aparezca. Comprobado con Astronomy Engine en 252 casos: menos de 0,02° y de 6 segundos de diferencia.'));pintar();return {desmontar(){caja.replaceChildren()}}
  }
  return {CX,CZ,R,CONSOLA,VISOR,obstaculos,crear,montar,elegir,siguiente,frase,get objeto(){return objeto}}
})()
if(typeof module!=='undefined')module.exports=Observatorio
