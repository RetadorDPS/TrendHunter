'use strict'
// Laboratorio térmico del campus. Los depósitos se dibujan con la serie que calcula termica/modelo.js (sesión B).
const Laboratorio=(()=>{
  const X0=83,X1=101,Z0=50,Z1=62,ALTO=4.6,DEPOSITOS=[[87.2,53.5],[91.8,53.5]],MESA=[97.6,52.2],TERMOMETRO=[94,61.2],REPASO=40
  const COLOR=['#e76624','#338ced'],NOMBRES=['Referencia','Prueba']
  const num=(v,d=1)=>v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d})
  // --- Lectura pura del cuaderno de B. No escribe ni corrige nada: lo que no cuadra se dice.
  const SIN_AVANCE_ms=5000 // B da un paso cada 0,4 s. Más de 5 s sin anotar nada es una interrupción, no trabajo.
  const callada=(d,ahora)=>d.estado==='activa'&&!(ahora-Date.parse(d.ultima?.en)<SIN_AVANCE_ms)
  function interpretar(texto,modelo,campana,quiere,ahora=Date.now(),previo=null){
    let c=null,aviso=''
    try{const l=JSON.parse(texto||'[]').filter(c=>c&&c.esquema===1&&c.base&&Array.isArray(c.hipotesis)&&c.hipotesis.length&&Array.isArray(c.ensayos)&&Array.isArray(c.decisiones))
      const hasta=c=>c.decisiones.at(-1)?.en||c.creada||'';c=l.find(c=>c.estado==='activa')||l.sort((a,b)=>hasta(a)<hasta(b)?1:-1)[0]||null
    }catch{aviso='El cuaderno no se puede leer.'}
    const ejemplo=!c,base=(c||previo)?.base||modelo.BASE,hip=(c||previo)?.hipotesis||campana.PLANTILLAS.aislamiento.crear(modelo.BASE)
    const hechas=c?c.ensayos.filter(e=>e.tipo==='comparacion'):[],h=Number.isInteger(quiere)?(quiere%hip.length+hip.length)%hip.length:c?.estado==='activa'&&hechas.length?hechas.at(-1).h:0
    const e=hechas.find(e=>e.h===h)||null,m=campana.METRICAS[hip[h].metrica],r={id:c?.id||null,ejemplo,estado:c?.estado||'sin campaña',pregunta:(c||previo)?.pregunta||campana.PLANTILLAS.aislamiento.pregunta,h,total:hip.length,hipotesis:hip[h],metrica:m,
      hechos:c?.ensayos.length||0,limite:c?.presupuesto||campana.PRESUPUESTO,ultima:c?.decisiones.at(-1)||null,veredicto:c?.veredictos?.[h]?.estado||(e?e.valor===null?'no evaluable':e.cumple?'respaldada':'refutada':'pendiente'),runId:e?e.id:null,registrado:e?.valor??null,corridas:null,valor:null,coincide:null,aviso}
    if(callada(r,ahora))r.estado='interrumpida'
    try{r.corridas=[hip[h].ref,hip[h].prueba].map((o,i)=>modelo.simular({...base,...o},{runId:(r.runId||'ejemplo')+['-ref','-prueba'][i]}));r.valor=m.calcular(...r.corridas)
      if(r.registrado!==null&&r.valor!==null)r.coincide=Math.abs(r.valor-r.registrado)<=1e-9*Math.max(1,Math.abs(r.valor))
    }catch(x){r.aviso=x.message}
    return r
  }
  // Estado de una corrida en un instante: interpolación lineal dentro de cada intervalo calculado.
  function instante(r,t){
    const s=r.serie,K0=273.15,i=Math.max(0,Math.min(s.length-1,s.findIndex(x=>t<x.tStart_s+x.dt_s)));const x=t>=r.parametros.duracion_s?s.at(-1):s[i],f=Math.max(0,Math.min(1,(t-x.tStart_s)/x.dt_s)),T=x.temperatureStart_K+(x.temperature_K-x.temperatureStart_K)*f
    let Q=0;for(const y of s){if(y===x)break;Q+=y.losses_J}
    return {T_C:T-K0,perdida_W:r.derivados.UA_W_K*(T-r.parametros.Tamb_K),perdida_J:Q+x.losses_J*f,pedida_W:x.requested_J/x.dt_s,recibida_W:x.delivered_J/x.dt_s,estado:x.state}
  }
  const obstaculos={cajas:[[X0-.15,X0+.15,Z0-.15,Z1+.15,Infinity],[X1-.15,X1+.15,Z0-.15,Z1+.15,Infinity],[X0,X1,Z0-.15,Z0+.15,Infinity],[X0,95.6,Z1-.15,Z1+.15,Infinity],[98.4,X1,Z1-.15,Z1+.15,Infinity],[MESA[0]-1.5,MESA[0]+1.5,MESA[1]-.5,MESA[1]+.5,Infinity],[X0+.1,X0+.9,55.4,60.6,Infinity],[X1-.9,X1-.1,54.5,59,Infinity],[93.45,94.55,60.9,61.6,Infinity]],discos:DEPOSITOS.map(([x,z])=>[x,z,.95])}
  function crear(){
    const T=THREE,{Obra,cartel,lienzo,grano}=Nucleo,grupo=new T.Group(),o=new Obra(),claro='#e9eef0',azul='#1d4a63',naranja='#f08a24',gris='#59656d',cx=(X0+X1)/2,cz=(Z0+Z1)/2
    const plano=(w,h,mat,x,y,z)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;grupo.add(m)}
    plano(X1-X0,Z1-Z0,new T.MeshStandardMaterial({roughness:.5,map:lienzo(1024,683,(g,w,h)=>{g.fillStyle='#a9b6ba';g.fillRect(0,0,w,h);grano(g,w,h,6000,.05);g.strokeStyle='rgba(60,78,86,.35)';g.lineWidth=2;const u=w/18;for(let i=0;i<=18;i+=1.5){g.beginPath();g.moveTo(i*u,0);g.lineTo(i*u,h);g.stroke()}for(let i=0;i<=12;i+=1.5){g.beginPath();g.moveTo(0,i*u);g.lineTo(w,i*u);g.stroke()}
      g.strokeStyle='#f2b632';g.lineWidth=6;for(const [x,z] of DEPOSITOS)g.strokeRect((x-X0-1.5)*u,(z-Z0-1.5)*u,3*u,3*u)})}),cx,.07,cz)
    plano(26,9,new T.MeshStandardMaterial({color:'#b9c0c0',roughness:.9}),92,.045,66.4)
    // Muros con zócalo, ventanal y dintel. Ventanas al sur y al este.
    o.caja('mate',claro,X0,0,cz,.28,ALTO,Z1-Z0).caja('mate',claro,cx,0,Z0,X1-X0+.28,ALTO,.28)
    const ventanal=(a,b,z)=>{o.caja('mate',claro,(a+b)/2,0,z,b-a,.95,.28).caja('mate',claro,(a+b)/2,3.3,z,b-a,ALTO-3.3,.28).caja('vidrio','#9cc4d2',(a+b)/2,.95,z,b-a,2.35,.05);for(let x=a;x<=b+.01;x+=(b-a)/Math.round((b-a)/2.1))o.caja('pintura',azul,x,.95,z,.12,2.35,.2)}
    ventanal(X0+.1,95.5,Z1);ventanal(98.5,X1-.1,Z1);o.caja('mate',claro,97,2.7,Z1,3.1,ALTO-2.7,.28)
    o.caja('mate',claro,X1,0,cz,.28,.95,Z1-Z0).caja('mate',claro,X1,3.3,cz,.28,ALTO-3.3,Z1-Z0).caja('vidrio','#9cc4d2',X1,.95,cz,.05,2.35,Z1-Z0);for(let z=Z0+.1;z<=Z1;z+=2.36)o.caja('pintura',azul,X1,.95,z,.2,2.35,.12)
    for(const x of [95.55,98.45])o.caja('pintura',naranja,x,0,Z1,.16,2.7,.34);o.caja('pintura',naranja,97,2.62,Z1,3.06,.14,.34).caja('pintura',azul,97,2.95,Z1+1,4,.14,2)
    o.caja('pintura',azul,cx,ALTO,cz,X1-X0+1.4,.34,Z1-Z0+1.4).caja('mate','#dfe6e8',cx,ALTO-.06,cz,X1-X0-.3,.05,Z1-Z0-.3);for(const x of [87,92,97])for(const z of [53.4,58.4])o.caja('luz','#fff6df',x,ALTO-.12,z,2.2,.05,.34)
    for(const [x,z] of [[86,57],[95,54]])o.caja('metal','#9aa6ad',x,ALTO+.34,z,2,1,1.6)
    // Bancadas, mesa de trabajo, almacén de aislantes y cuadro eléctrico.
    for(const [x,z] of DEPOSITOS){o.cil('mate','#4a555c',x,.07,z,.82,.14,.82,40);for(let i=0;i<3;i++){const a=i*2.094+.5;o.cil('metal','#39434a',x+Math.cos(a)*.3,.2,z+Math.sin(a)*.3,.04,.12)}
      o.barra('metal','#b9c2c7',[x-.15,.3,z-.3],[x-.15,.3,Z0+.3],.03).barra('metal','#b9c2c7',[x-.15,.3,Z0+.3],[x-.15,1.5,Z0+.3],.03);o.barra('metal',gris,[x+1.12,.07,z+1.02],[x+1.12,1.08,z+1.02],.035).cil('metal',gris,x+1.12,.07,z+1.02,.2,.03)}
    o.caja('pintura','#f3f6f7',MESA[0],.8,MESA[1],3,.06,.95);for(const a of [-1.4,1.4])o.caja('metal',gris,MESA[0]+a,0,MESA[1],.07,.8,.85)
    for(const a of [-.62,.28]){o.caja('pintura','#151b1f',MESA[0]+a,1.02,MESA[1]-.25,.84,.52,.05,-.06).caja('luz','#1f7d86',MESA[0]+a,1.045,MESA[1]-.215,.78,.46,.01,-.06).caja('metal',gris,MESA[0]+a,.86,MESA[1]-.27,.07,.2,.05)}
    o.caja('pintura','#20272c',MESA[0]-.2,.86,MESA[1]+.18,.9,.025,.26).caja('pintura',naranja,MESA[0]+1.1,.86,MESA[1],.3,.05,.4).caja('mate','#f7f4e8',MESA[0]+1.1,.91,MESA[1],.27,.015,.36)
    for(let k=0;k<3;k++)o.caja('metal','#8a979f',X0+.5,.25+k*.95,58,.75,.06,5.1);for(const z of [55.5,58,60.5])o.caja('pintura',azul,X0+.5,0,z,.75,2.4,.06)
    ;[[.05,'#e5c46a'],[.1,'#d9b65a'],[.15,'#e9d08a'],[.2,'#cfa94e']].forEach(([e,c],i)=>{for(let k=0;k<2;k++)o.poner('mate',c,new T.CylinderGeometry(.14+e,.14+e,.72,22),X0+.52,.66+k*.95,56.1+i*1.2,0,0,0)})
    o.caja('pintura','#dfe5e8',X1-.5,.0,56.7,.75,.9,4.3).caja('pintura','#f3f6f7',X1-.5,.9,56.7,.85,.05,4.4);for(let i=0;i<5;i++)o.cil(i%2?'metal':'pintura',['#9cc4d2','#8f9aa1','#f08a24'][i%3],X1-.5,.95,55+i*.8,.09,.22+i%3*.07,.07,16)
    // Puesto para medir en casa: termómetro, termo pequeño y hoja de lecturas.
    {const [x,z]=TERMOMETRO;o.caja('pintura','#f3f6f7',x,.86,z+.05,1.1,.05,.6);for(const a of [-.5,.5])o.caja('metal',gris,x+a,0,z+.05,.05,.86,.5);o.cil('pintura','#f3f6f7',x+.3,.91,z+.08,.15,.5).cil('pintura',naranja,x+.3,1.41,z+.08,.15,.03).caja('mate','#f7f4e8',x-.3,.91,z-.02,.3,.012,.4).cil('vidrio','#dfe9ec',x-.02,.91,z+.1,.03,.62).cil('pintura','#d8452f',x-.02,.92,z+.1,.016,.36).esfera('pintura','#d8452f',x-.02,.94,z+.1,.035,14)}
    o.caja('pintura','#dfe5e8',94.4,1,Z0+.28,.9,1.15,.25).caja('pintura',naranja,94.4,2.15,Z0+.28,.9,.1,.27);grupo.add(o.grupo())
    for(const [w,h,t,x,y,z] of [[8.4,.95,'LABORATORIO TÉRMICO',89.4,3.93,Z1+.17],[1.5,.24,'AISLANTES',X0+.96,2.55,58],[.8,.18,'CALEFACCIÓN',94.4,2,Z0+.42],[1.1,.17,'MIDE EN TU CASA',94,2.2,61.7]]){const c=cartel(w,h,t,{fondo:'#14394b'});c.position.set(x,y,z);if(t==='AISLANTES')c.rotation.y=Math.PI/2;if(t==='MIDE EN TU CASA')c.rotation.y=Math.PI;grupo.add(c)}
    const piloto=new T.Mesh(new T.SphereGeometry(.06,14,10),new T.MeshBasicMaterial({color:'#33434b'}));piloto.position.set(94.4,1.62,Z0+.43);grupo.add(piloto)
    // Pantallas: una por depósito y otra con las dos curvas.
    const pantalla=(w,h,px,x,y,z,rx=0)=>{const c=document.createElement('canvas');c.width=w*px;c.height=h*px;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));m.position.set(x,y,z);m.rotation.x=rx;grupo.add(m);return {g:c.getContext('2d'),t,W:c.width,H:c.height}}
    const fichas=DEPOSITOS.map(([x,z])=>pantalla(.86,.5,360,x+1.12,1.3,z+1.04,-.25)),mural=pantalla(6.4,2.5,200,89.5,3.22,Z0+.24)
    // Depósitos: cuerpo lleno con color por temperatura y aislante abierto para verlo.
    const cuerpos=DEPOSITOS.map(([x,z])=>{const g=new T.Group();g.position.set(x,.32,z);grupo.add(g);return g});let firma='',materiales=[],escala=1
    const aislante=new T.MeshStandardMaterial({color:'#e5c46a',roughness:1,side:T.DoubleSide}),chapa=new T.MeshStandardMaterial({color:'#dfe5e8',roughness:.35,metalness:.3,side:T.DoubleSide}),tapa=new T.MeshStandardMaterial({color:'#8f9aa1',roughness:.3,metalness:.8})
    function construir(r){
      escala=Math.min(1,2.35/Math.max(...r.map(k=>k.derivados.altura_m+2*k.parametros.e_m)),.8/Math.max(...r.map(k=>k.derivados.diametro_m/2+k.parametros.e_m)))
      materiales=r.map((k,i)=>{const g=cuerpos[i],R=k.derivados.diametro_m/2,H=k.derivados.altura_m,e=k.parametros.e_m;g.children.slice().forEach(m=>{g.remove(m);m.geometry.dispose()});g.scale.setScalar(escala)
        const m=new T.MeshStandardMaterial({roughness:.42,metalness:.15}),pon=(geo,mat,y,x=0,z=0,ry=0)=>{const q=new T.Mesh(geo,mat);q.position.set(x,y,z);q.rotation.y=ry;q.castShadow=q.receiveShadow=true;g.add(q)}
        pon(new T.CylinderGeometry(R,R,H,48),m,e+H/2);pon(new T.CylinderGeometry(.03,.03,.16,12),tapa,2*e+H+.06,R*.4);pon(new T.CylinderGeometry(.03,.03,.16,12),tapa,2*e+H+.06,-R*.4)
        if(e>0){const a=.95,b=2*Math.PI-1.5 // Sector retirado de 1,5 rad hacia la entrada.
          pon(new T.CylinderGeometry(R+e,R+e,H+2*e,56,1,true,a,b),chapa,e+H/2);pon(new T.CylinderGeometry(R+e*.97,R+e*.97,e,56,1,false,a,b),aislante,e/2);pon(new T.CylinderGeometry(R+e*.97,R+e*.97,e,56,1,false,a,b),aislante,1.5*e+H)
          for(const q of [a,a+b])pon(new T.PlaneGeometry(e,H+2*e),aislante,e+H/2,Math.sin(q)*(R+e/2),Math.cos(q)*(R+e/2),q-Math.PI/2)}
        return m})
    }
    const gente=Personal.crear([{rol:'ciencia',x:MESA[0]-.2,z:MESA[1]+.78,giro:0,aspecto:Identidades.una('Newton').aspecto}]);grupo.add(gente.grupo)
    const frio=new T.Color('#2e7fd0'),tibio=new T.Color('#e8b04a'),cal=new T.Color('#e2472f');const color=(c,T_C)=>{const f=Math.max(0,Math.min(1,T_C/80));return f<.5?c.copy(frio).lerp(tibio,f*2):c.copy(tibio).lerp(cal,f*2-1)}
    let crudo=null,quiere=null,dato=null,ultimo=-1,fase=0,visto='',revisado=-9
    // Relee el cuaderno compartido. La reproducción solo vuelve a empezar si cambia la campaña o la hipótesis.
    function leer(forzar){
      const c=Salas.cuaderno(),previo=c.length?null:Salas.borrador(),t=JSON.stringify(c),llave=t+JSON.stringify(previo);if(!forzar&&llave===crudo&&!callada(dato,Date.now()))return dato;crudo=llave
      let d=interpretar(t,Termica,CampanaTermica,quiere,Date.now(),previo);if(!forzar&&dato&&d.id!==dato.id&&quiere!==null){quiere=null;d=interpretar(t,Termica,CampanaTermica,null,Date.now(),previo)}dato=d
      if(d.id+'|'+d.h!==visto){visto=d.id+'|'+d.h;fase=null}ultimo=-1
      const f=d.corridas?JSON.stringify(d.corridas.map(r=>r.parametros)):'';if(f!==firma&&d.corridas){firma=f;construir(d.corridas)}return d
    }
    const reloj=t=>Math.floor(t/3600)+' h '+String(Math.floor(t%3600/60)).padStart(2,'0')+' min'
    function pintar(t){
      const d=dato,r=d.corridas,g=mural.g,W=mural.W,H=mural.H;g.fillStyle='#071c26';g.fillRect(0,0,W,H);g.textAlign='left';g.textBaseline='alphabetic'
      const texto=(s,x,y,tam,c='#e9f2f4',peso=500,ancho)=>{g.fillStyle=c;g.font=peso+' '+tam+'px system-ui,sans-serif';if(ancho)while(g.measureText(s).width>ancho&&s.length>4)s=s.slice(0,-2).trimEnd()+'…';g.fillText(s,x,y)}
      texto(d.ejemplo?'Vista previa de las condiciones elegidas, sin ensayar':'Campaña '+d.id+' · '+d.hechos+' de '+d.limite+' ensayos · '+d.estado,34,46,27,'#a5bfc7',500,W-60)
      texto('H'+(d.h+1)+' de '+d.total+'. '+d.hipotesis.texto,34,90,31,'#ffffff',650,W-60)
      if(!r){texto('No se puede calcular: '+d.aviso,34,160,28,'#ff9377');mural.t.needsUpdate=true;return}
      const fin=r[0].parametros.duracion_s,x0=92,x1=780,y0=H-52,y1=122,ys=r.flatMap(k=>[k.metricas.T_min_K,k.metricas.T_max_K]).map(v=>v-273.15);let a=Math.floor(Math.min(...ys)/5)*5,b=Math.ceil(Math.max(...ys)/5)*5;if(a===b)b+=5
      const X=s=>x0+(x1-x0)*s/fin,Y=v=>y0-(y0-y1)*(v-a)/(b-a);g.strokeStyle='#24434f';g.lineWidth=1.5;const paso=(b-a)>24?10:5;for(let v=a;v<=b;v+=paso){g.beginPath();g.moveTo(x0,Y(v));g.lineTo(x1,Y(v));g.stroke();texto(v+' °C',18,Y(v)+8,23,'#a5bfc7')}
      texto('0',x0,H-16,23,'#a5bfc7');g.textAlign='right';texto(num(fin/3600,fin%3600?1:0)+' h',x1,H-16,23,'#a5bfc7');g.textAlign='left'
      r.forEach((k,i)=>{g.strokeStyle=COLOR[i];g.lineWidth=5;g.lineJoin='round';g.beginPath();g.moveTo(X(0),Y(k.parametros.T0_K-273.15));const n=Math.max(1,Math.floor(k.serie.length/160));k.serie.forEach((s,j)=>{if(j%n===0||j===k.serie.length-1)g.lineTo(X(s.tStart_s+s.dt_s),Y(s.temperature_K-273.15))});g.stroke()})
      g.strokeStyle='#e9f2f4';g.lineWidth=2;g.beginPath();g.moveTo(X(t),y1);g.lineTo(X(t),y0);g.stroke()
      r.forEach((k,i)=>{const q=instante(k,t),y=150+i*96;g.fillStyle=COLOR[i];g.beginPath();g.arc(X(t),Y(q.T_C),8,0,7);g.fill();g.fillRect(816,y-18,26,7);texto(NOMBRES[i],852,y-6,25,'#a5bfc7');texto(num(q.T_C)+' °C',816,y+36,40,'#fff',650);texto('pierde '+num(q.perdida_J/3.6e6,3)+' kWh',985,y+34,26,'#e9f2f4')})
      texto('Instante '+reloj(t),816,352,25,'#a5bfc7');const u=d.metrica.unidad;texto((d.registrado!==null?'Registrado: '+num(d.registrado,d.metrica.d)+' '+u:'Calculado: '+(d.valor===null?'sin resultado':num(d.valor,d.metrica.d)+' '+u))+', umbral '+num(d.hipotesis.umbral,0)+' '+u,816,394,25,'#fff',600,440)
      const v={respaldada:['✓ Respaldada en el modelo','#5fe3ba'],refutada:['✕ Refutada en el modelo','#ff9377'],pendiente:['Sin ensayar todavía','#ffb454']}[d.veredicto]||['Sin evaluar','#ffb454'];texto(v[0]+(d.coincide===false?'. NO coincide al recalcular':d.coincide?'. Recalculado aquí: igual':''),816,434,25,v[1],650,440);texto('Simulación. Contraste parcial con un depósito real, no validado.',816,470,20,'#a5bfc7',500,450);mural.t.needsUpdate=true
      r.forEach((k,i)=>{const f=fichas[i],q=instante(k,t),c=f.g;c.fillStyle='#071c26';c.fillRect(0,0,f.W,f.H);c.fillStyle=COLOR[i];c.fillRect(0,0,f.W,10);c.textAlign='left';c.fillStyle='#a5bfc7';c.font='600 25px system-ui';c.fillText(NOMBRES[i]+' · '+num(k.parametros.volumen_m3*1000,0)+' L · '+num(k.parametros.e_m*1000,0)+' mm',14,44);c.fillStyle='#fff';c.font='700 60px system-ui';c.fillText(num(q.T_C)+' °C',14,108);c.font='500 25px system-ui';c.fillStyle='#e9f2f4';c.fillText((q.perdida_W<0?'gana ':'pierde ')+num(Math.abs(q.perdida_W),0)+' W · '+(escala<1?'escala '+num(escala,2):'tamaño real'),14,158);f.t.needsUpdate=true})
    }
    function actualizar(t,cerca){
      if(!dato||t-revisado>.5||t<revisado){revisado=t;leer()}if(!dato.corridas){if(t-ultimo>1){ultimo=t;pintar(0)}return}
      if(fase===null)fase=t;const fin=dato.corridas[0].parametros.duracion_s,s=fin*Math.min(1,((t-fase)%(REPASO+6))/REPASO);api.t=s
      if(!cerca)return
      dato.corridas.forEach((k,i)=>color(materiales[i].color,instante(k,s).T_C));const q=instante(dato.corridas[1],s);piloto.material.color.set(q.pedida_W<=0?'#33434b':q.estado==='full'?'#5fe3ba':q.estado==='partial'?'#ffb454':'#ff5a3c')
      const p=gente.lista[0];p.accion=dato.estado==='activa'?'teclear':'tableta';gente.dibujar(t);if(t-ultimo>.2||t<ultimo){ultimo=t;pintar(s)}
    }
    const api={grupo,actualizar,leer,t:0,get dato(){return dato},get escala(){return escala},medidas:()=>cuerpos.filter(g=>g.children.length).map(g=>{const c=g.children[0].geometry.parameters;return {radio:c.radiusTop,altura:c.height,color:g.children[0].material.color.getHex()}}),siguiente(){quiere=(dato?.h??0)+1;leer(true)},gente}
    return api
  }
  return {X0,X1,Z0,Z1,DEPOSITOS,MESA,TERMOMETRO,obstaculos,interpretar,instante,crear}
})()
if(typeof module!=='undefined')module.exports=Laboratorio
