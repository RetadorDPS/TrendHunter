'use strict'
// Termo real en la sala térmica. Temperaturas medidas por la Universidad de Stellenbosch; serie y predicción de TermoGenesis (sesión B). Aquí solo se dibuja.
const TermoReal=(()=>{
  const LUGAR=[98.75,56.4],D=.45,LARGO=.15/(Math.PI*D*D/4),EJE=1.32,REPASO=48,MIN=20,MAX=52 // D es un supuesto: el diámetro no está publicado.
  const obstaculos={cajas:[[LUGAR[0]-1.1,LUGAR[0]+1.1,LUGAR[1]-.42,LUGAR[1]+.34,Infinity]],discos:[]}
  const num=(v,d=1)=>v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d})
  let horas=64,panel=null,pred=null,ajeno=null
  // Ensayo mostrado: enfriamiento hasta una hora, o el gasto medido en otro ensayo del mismo termo.
  function mostrar(o){if(o&&o.horas&&o.horas!==horas){horas=o.horas;pred=null}ajeno=o}
  const datos=()=>TermoGenesis.serie,prediccion=()=>pred??=TermoGenesis.predecir(horas),fin=()=>datos().at(-1)[0]
  const entre=(l,h)=>{const i=Math.max(1,l.findIndex(x=>x[0]>=h)),a=l[i-1],b=l[i],f=Math.max(0,Math.min(1,(h-a[0])/(b[0]-a[0])));return a.map((v,k)=>v+(b[k]-v)*f)}
  // Lo medido en un instante y, pasadas las horas de medida, lo que predice el modelo.
  function lectura(h){
    h=Math.max(datos()[0][0],Math.min(fin(),h));const [,media,arriba,abajo,sala]=entre(datos(),h),p=prediccion(),modelo=h>p.horas?entre(p.serie,h)[1]:null
    return {h,media,arriba,abajo,sala,modelo,error:modelo===null?null:modelo-media,fuga:p.fuga_W_K,horas:p.horas,errorMaximo:Math.abs(p.errorMaximo_K),registrada:p.registrada}
  }
  function crear(){
    const T=THREE,{Obra,cartel}=Nucleo,grupo=new T.Group(),o=new Obra(),[X,Z]=LUGAR,R=D/2,gris='#59656d',naranja='#f08a24';grupo.position.set(X,0,Z)
    for(const s of [-1,1]){o.caja('pintura','#1d4a63',s*.38,.07,0,.07,.92,.5).caja('pintura','#1d4a63',s*.38,.99,0,.07,.09,.3).caja('metal',gris,s*1,0,-.3,.07,2.9,.07).caja('metal',gris,s*1,0,-.3,.3,.04,.24)}o.caja('pintura','#1d4a63',0,.07,0,.9,.08,.5)
    o.barra('metal','#b9c2c7',[.3,EJE-R-.03,0],[.3,.3,0],.022).barra('metal','#b9c2c7',[-.3,EJE-R-.03,0],[-.3,.3,0],.022).caja('pintura','#f3f6f7',LARGO/2+.13,EJE-.11,0,.1,.22,.2).caja('pintura','#39434a',LARGO/2+.185,EJE-.03,0,.012,.06,.08)
    for(let i=0;i<9;i++)o.esfera('pintura','#151b1f',LARGO/2-.09,EJE+R*(8-2*i)/9,Math.sqrt(R*R-(R*(8-2*i)/9)**2)+.004,.012,10);grupo.add(o.grupo())
    const c=cartel(2.1,.24,'UN TERMO DE VERDAD · 150 L',{fondo:'#14394b'});c.position.set(0,2.96,-.25);grupo.add(c)
    // Agua en tres franjas: arriba, media y abajo. Cada color es una temperatura medida.
    const franja=(a,b)=>{const N=12,borde=[];for(let i=0;i<=N;i++){const y=a+(b-a)*i/N;borde.push([y,Math.sqrt(Math.max(0,R*R-y*y))])}const cara=[...borde,...[...borde].reverse().map(([y,z])=>[y,-z])],v=[],tri=(p,q,r)=>v.push(...p,...q,...r),L=LARGO/2
      for(let i=0;i<cara.length;i++){const p=cara[i],q=cara[(i+1)%cara.length];tri([-L,...p],[L,...p],[L,...q]);tri([-L,...p],[L,...q],[-L,...q]);if(i&&i<cara.length-1)for(const s of [-1,1])tri(...(s>0?[[L,...cara[0]],[L,...p],[L,...q]]:[[-L,...cara[0]],[-L,...q],[-L,...p]]))}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.35,side:T.DoubleSide}));m.position.y=EJE;grupo.add(m);return m.material}
    const agua=[franja(R/3,R),franja(-R/3,R/3),franja(-R,-R/3)]
    const tubo=(r,mat,l)=>{const m=new T.Mesh(new T.CylinderGeometry(r,r,l,44,1,true,1.15,2*Math.PI-2.05),mat);m.rotation.z=Math.PI/2;m.position.y=EJE;m.castShadow=true;grupo.add(m)},chapa=new T.MeshStandardMaterial({color:'#eef1f2',roughness:.4,side:T.DoubleSide}),espuma=new T.MeshStandardMaterial({color:'#e5c46a',roughness:1,side:T.DoubleSide})
    for(const r of [R+.012,R+.022,R+.032])tubo(r,espuma,LARGO+.04);tubo(R+.042,chapa,LARGO+.06);for(const s of [-1,1]){const t=new T.Mesh(new T.CylinderGeometry(R+.042,R+.03,.05,44),chapa);t.rotation.z=-s*Math.PI/2;t.position.set(s*(LARGO/2+.05),EJE,0);t.castShadow=true;grupo.add(t)}
    const lona=document.createElement('canvas');lona.width=1100;lona.height=600;const tex=new T.CanvasTexture(lona);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;const caja=new T.Mesh(new T.BoxGeometry(2.1,1.18,.06),new T.MeshStandardMaterial({color:'#151b1f'}));caja.position.set(0,2.2,-.3);const pantalla=new T.Mesh(new T.PlaneGeometry(2.02,1.1),new T.MeshBasicMaterial({map:tex}));pantalla.position.set(0,2.2,-.265);grupo.add(caja,pantalla);const g=lona.getContext('2d')
    const frio=new T.Color('#2e7fd0'),tibio=new T.Color('#e8b04a'),cal=new T.Color('#e2472f'),color=(k,v)=>{const f=Math.max(0,Math.min(1,(v-MIN)/(MAX-MIN)));return f<.5?k.copy(frio).lerp(tibio,f*2):k.copy(tibio).lerp(cal,f*2-1)}
    let hora=0,ultimo=-1,t0=null
    function pintar(l){
      const tx=(s,x,y,t,c='#e9f2f4',p=500)=>{g.fillStyle=c;g.font=p+' '+t+'px system-ui,sans-serif';g.fillText(s,x,y)},S=datos(),x0=70,x1=700,y0=470,y1=110,X_=h=>x0+(x1-x0)*h/fin(),Y=v=>y0-(y0-y1)*(v-20)/35;g.fillStyle='#071c26';g.fillRect(0,0,1100,600)
      tx('Medidas reales · apagado, sin gastar agua',30,52,32,'#fff',650);g.strokeStyle='#24434f';g.lineWidth=1.5;for(const v of [20,30,40,50]){g.beginPath();g.moveTo(x0,Y(v));g.lineTo(x1,Y(v));g.stroke();tx(v+'°',18,Y(v)+8,24,'#a5bfc7')}for(const d of [0,2,4,6])tx(d?'día '+d:'0',X_(d*24),y0+34,24,'#a5bfc7')
      const linea=(s,c,guion)=>{g.strokeStyle=c;g.lineWidth=5;g.setLineDash(guion);g.beginPath();s.forEach((p,i)=>i?g.lineTo(X_(p[0]),Y(p[1])):g.moveTo(X_(p[0]),Y(p[1])));g.stroke();g.setLineDash([])};const hasta=s=>ajeno?s.filter(p=>p[0]<=l.h+1e-6):s;linea(hasta(S),'#3987e5',[]);linea(hasta(prediccion().serie),'#d95926',[16,12])
      g.strokeStyle='#e9f2f4';g.lineWidth=2;g.setLineDash([4,6]);g.beginPath();g.moveTo(X_(l.horas),y1);g.lineTo(X_(l.horas),y0);g.stroke();g.setLineDash([]);g.beginPath();g.arc(X_(l.h),Y(l.media),9,0,7);g.fillStyle='#fff';g.fill()
      tx('Día '+num(l.h/24)+(l.modelo===null?' · midiendo la fuga':' · prediciendo'),730,120,27,'#fff',600);[['Arriba',l.arriba],['Media',l.media],['Abajo',l.abajo],['Sala',l.sala]].forEach(([n,v],i)=>{tx(n,730,172+i*44,27,'#a5bfc7');tx(num(v)+' °C',870,172+i*44,31,'#fff',600)})
      tx('Modelo',730,358,27,'#a5bfc7');tx(l.modelo===null?'—':num(l.modelo)+' °C',870,358,31,'#fff',600);tx('Error máximo: '+(ajeno&&l.h<fin()-.1?'al acabar':num(l.errorMaximo)+' °C'),730,410,27,'#fff',600);tx(l.registrada?'Registrado sin ver los datos':'Exploración, no es prueba',730,448,24,l.registrada?'#5fe3ba':'#ffb454')
      g.fillStyle='#3987e5';g.fillRect(30,536,34,6);tx('medido',74,546,24,'#a5bfc7');g.fillStyle='#d95926';g.fillRect(190,536,13,6);g.fillRect(211,536,13,6);tx('modelo, con '+num(l.horas,0)+' h de medida',234,546,24,'#a5bfc7');tx('Stellenbosch, doi 10.17632/ddmv4w434g, CC BY 4.0',30,584,22,'#a5bfc7');tx('Diámetro supuesto: 45 cm',730,584,22,'#a5bfc7');tex.needsUpdate=true
    }
    function gasto(q){
      const tx=(s,x,y,t,c='#e9f2f4',p=500)=>{g.fillStyle=c;g.font=p+' '+t+'px system-ui,sans-serif';g.fillText(s,x,y)},w=v=>v*q.avance*850/8;g.fillStyle='#071c26';g.fillRect(0,0,1100,600);tx('Mantener caliente, sin abrir el grifo',30,56,36,'#fff',650);tx(q.titulo,30,104,30,'#a5bfc7')
      if(q.medida===null){tx('El contador no registró la electricidad.',30,260,40,'#ffb454',650);tx('Sin esa medida no se puede juzgar la predicción.',30,316,30)}
      else for(const [n,v,c,y] of [['Medido',q.medida,'#3987e5',170],['Previsto',q.prevista,'#d95926',320]]){tx(n,30,y+30,30,'#a5bfc7');g.fillStyle=c;g.fillRect(30,y+46,Math.max(4,w(v)),56);tx(num(v*q.avance)+' kWh',44+Math.max(4,w(v)),y+86,34,'#fff',650)}
      tx('Stellenbosch, doi 10.17632/ddmv4w434g, CC BY 4.0',30,584,22,'#a5bfc7');tex.needsUpdate=true
    }
    function actualizar(t,cerca){
      if(ajeno){if(ajeno.gasto){for(const m of agua)color(m.color,ajeno.gasto.agua);ultimo=-1;gasto({...ajeno.gasto,avance:ajeno.avance});return}hora=fin()*ajeno.avance;const l=lectura(hora);[l.arriba,l.media,l.abajo].forEach((v,i)=>color(agua[i].color,v));if(t-ultimo>.1||t<ultimo){ultimo=t;pintar(l)}t0=null;return}
      if(panel){const h=panel.leer().horas;if(h!==prediccion().horas){horas=Math.round(h);pred=null;ultimo=-1}}if(!cerca)return;t0??=t;hora=fin()*Math.min(1,((t-t0)%(REPASO+6))/REPASO)
      if(t-ultimo>.25||t<ultimo||ultimo<0){ultimo=t;const l=lectura(hora);[l.arriba,l.media,l.abajo].forEach((v,i)=>color(agua[i].color,v));pintar(l)}
    }
    return {grupo,actualizar,get lectura(){return lectura(hora)},colores:()=>agua.map(m=>m.color.getHex())}
  }
  function montar(c){const p=TermoGenesis.montar(c);panel=p;return {desmontar(){if(panel===p)panel=null;p.desmontar()}}}
  return {LUGAR,LARGO,D,obstaculos,lectura,crear,montar,mostrar}
})()
if(typeof module!=='undefined')module.exports=TermoReal
