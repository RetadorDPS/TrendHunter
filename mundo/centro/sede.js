'use strict'
// Centro de control transitable: control, cálculo, revisión y biblioteca. Todo lo que se mueve sale de genesis.campus/v1 (sesión B).
const Sede=(()=>{
  if(typeof module!=='undefined')globalThis.Identidades??=require('./identidades')
  const X0=43,X1=77,Z0=84.5,Z1=99.5,ALTO=4.6,PUERTA=[58.5,61.5],TABIQUES=[51,66,71.5],FONDO=94.5
  // Puesto fijo de cada científico. Newton está en el laboratorio térmico.
  const PUESTOS=Object.freeze({Atlas:[62.1,90.3,0],Euler:[68.75,88.2,0],Sócrates:[74.25,91.35,0],Minerva:[47.4,88.4,.5],Vega:[6.6,10.2,0],Curie:[321.5,-11,.3]})
  const ESTADO={espera:'En espera',trabajando:'Trabajando',revisando:'Revisando',fallo:'Anota un fallo'},EQUIPO={parada:'En espera',investigando:'Investigando',pausada:'En pausa',agotada:'Sin más preguntas que calcular'}
  const TONO={completa:'#3f93d8',inconclusa:'#ffb454',cancelada:'#8f9aa1',error:'#ff7a5c'},NIVELES=3,PASO=.17,OESTE=46,NORTE=40,CABEN=NIVELES*(OESTE+NORTE)
  // Resumen puro de la instantánea, comprobable sin pantalla.
  function resumir(c){
    if(!c)return {estado:null,activo:null,encargo:null,cuenta:{},volumenes:[],calculo:[],revision:[],total:0}
    const fin=c.tareas.filter(t=>TONO[t.estado]),cuenta={};for(const t of c.tareas)cuenta[t.estado]=(cuenta[t.estado]||0)+1
    const activo=c.trabajadores.find(w=>w.estado!=='espera')||null
    return {estado:c.estado,motivo:c.motivo,activo,encargo:c.tareas.find(t=>t.estado==='activa')||null,cuenta,total:fin.length,volumenes:fin.slice(-CABEN).map(t=>({id:t.id,estado:t.estado})),
      calculo:c.tareas.filter(t=>t.sala==='Sala de cálculo'&&t.estado!=='pendiente').slice(-4).reverse(),revision:fin.filter(t=>t.estado!=='completa'||t.fallos>0).slice(-4).reverse()}
  }
  const obstaculos={cajas:[[X0,X1,Z0-.2,Z0+.2,Infinity],[X0-.2,X0+.2,Z0,Z1,Infinity],[X1-.2,X1+.2,Z0,Z1,Infinity],[X0,PUERTA[0],Z1-.2,Z1+.2,Infinity],[PUERTA[1],X1,Z1-.2,Z1+.2,Infinity],...TABIQUES.map(x=>[x-.08,x+.08,Z0,FONDO,Infinity]),
    [54,63,88.7,89.7,Infinity],[66.9,70.6,86.5,87.5,Infinity],[X0,43.75,86,94.1,Infinity],[43.8,51,Z0,85.3,Infinity]],discos:[[74.25,89.6,1.3],...Object.values(PUESTOS).map(([x,z])=>[x,z,.3])]}
  function crear(){
    const T=THREE,{Obra,cartel,lienzo,grano}=Nucleo,grupo=new T.Group(),o=new Obra(),claro='#e9eef0',azul='#1d4a63',naranja='#f08a24',gris='#59656d',madera='#a9825a',cx=(X0+X1)/2,cz=(Z0+Z1)/2
    const suelo=new T.Mesh(new T.PlaneGeometry(X1-X0,Z1-Z0),new T.MeshStandardMaterial({roughness:.6,map:lienzo(1088,480,(g,w,h)=>{const u=w/34;g.fillStyle='#8d9ca2';g.fillRect(0,0,w,h);g.fillStyle='#a88c6c';g.fillRect(0,0,8*u,10*u);g.fillStyle='#4d6875';g.fillRect(8*u,0,15*u,10*u);g.fillStyle='#7d8f8a';g.fillRect(23*u,0,5.5*u,10*u);g.fillStyle='#8a8396';g.fillRect(28.5*u,0,5.5*u,10*u);grano(g,w,h,9000,.06);g.strokeStyle='rgba(30,45,52,.18)';for(let i=0;i<34;i++){g.beginPath();g.moveTo(i*u,10*u);g.lineTo(i*u,h);g.stroke()}})}))
    suelo.rotation.x=-Math.PI/2;suelo.position.set(cx,.07,cz);suelo.receiveShadow=true;grupo.add(suelo)
    const acera=new T.Mesh(new T.PlaneGeometry(9,14),new T.MeshStandardMaterial({color:'#b9c0c0',roughness:.9}));acera.rotation.x=-Math.PI/2;acera.position.set(60,.05,106.5);acera.receiveShadow=true;grupo.add(acera)
    // Envolvente: muro norte ciego, ventanal al sur y a los lados, puerta central.
    o.caja('mate',claro,cx,0,Z0,X1-X0,5,.3)
    const ventanal=(a,b)=>{const w=b-a,x=(a+b)/2,n=Math.round(w/2.6);o.caja('mate',claro,x,0,Z1,w,.8,.3).caja('mate',claro,x,3.9,Z1,w,1.1,.3).caja('vidrio','#9cc4d2',x,.8,Z1,w,3.1,.05);for(let i=0;i<=n;i++)o.caja('pintura',azul,a+w*i/n,.8,Z1,.12,3.1,.22)}
    ventanal(X0,PUERTA[0]);ventanal(PUERTA[1],X1);o.caja('mate',claro,60,3.1,Z1,3,1.9,.3);for(const x of PUERTA)o.caja('pintura',naranja,x,0,Z1,.16,3.1,.36);o.caja('pintura',naranja,60,3.02,Z1,3.1,.14,.36).caja('pintura',azul,60,3.4,Z1+1.1,5,.16,2.2)
    for(const x of [X0,X1]){o.caja('mate',claro,x,0,cz,.3,.8,Z1-Z0).caja('mate',claro,x,3.9,cz,.3,1.1,Z1-Z0).caja('mate',claro,x,.8,(Z0+FONDO)/2,.3,3.1,FONDO-Z0).caja('vidrio','#9cc4d2',x,.8,(FONDO+Z1)/2,.05,3.1,Z1-FONDO)}
    o.caja('mate','#dfe6e8',cx,ALTO,cz,X1-X0-.3,.05,Z1-Z0-.3);for(const x of [47,54.5,62.5,68.75,74.25])for(const z of [88,92])o.caja('luz','#fff6df',x,ALTO-.06,z,2.4,.05,.3);for(let x=46;x<76;x+=5)o.caja('luz','#fff6df',x,ALTO-.06,97,2,.05,.25)
    // Tabiques de vidrio, abiertos hacia el pasillo.
    for(const x of TABIQUES){o.caja('vidrio','#9cc4d2',x,0,(Z0+FONDO)/2,.05,2.9,FONDO-Z0).caja('pintura',azul,x,2.9,(Z0+FONDO)/2,.12,.14,FONDO-Z0);for(let z=Z0+.3;z<=FONDO+.01;z+=(FONDO-Z0-.3)/4)o.caja('pintura',azul,x,0,z,.1,2.9,.1)}
    // Control: mesa larga con seis monitores. Cálculo: mesa. Revisión: mesa redonda. Biblioteca: estanterías.
    const monitor=(x,z,a=0)=>o.caja('pintura','#151b1f',x,1.02,z,.84,.5,.05,-.06,a).caja('luz','#1f7d86',x,1.045,z+.035,.78,.44,.01,-.06,a).caja('metal',gris,x,.84,z-.02,.07,.22,.05)
    const mesa=(x,z,w)=>{o.caja('pintura','#f3f6f7',x,.78,z,w,.06,.9);for(const s of [-1,1])o.caja('metal',gris,x+s*(w/2-.1),0,z,.07,.78,.8)}
    mesa(58.5,89.2,9);for(const a of [-3.6,-2.4,-.55,.55,2.4,3.6])monitor(58.5+a,89);for(const a of [-3,-.4]){o.cil('mate','#27323a',58.5+a,.45,90.35,.26,.08).cil('metal',gris,58.5+a,.05,90.35,.04,.42).caja('mate','#27323a',58.5+a,.6,90.58,.46,.5,.07)}
    mesa(68.75,87,3.7);monitor(68.25,86.85);monitor(69.25,86.85);o.caja('mate','#f7f4e8',70.1,.84,87,.3,.05,.4).cil('pintura',naranja,67.3,.84,87,.05,.11)
    o.cil('pintura','#f3f6f7',74.25,.74,89.6,1.2,.06,1.2,40).cil('metal',gris,74.25,0,89.6,.08,.74).cil('metal',gris,74.25,0,89.6,.5,.05);for(const a of [.4,2,3.6])o.caja('mate','#f7f4e8',74.25+Math.cos(a)*.7,.8,89.6+Math.sin(a)*.7,.22,.015,.3,0,-a);for(const a of [0,2.1,4.2])o.cil('mate','#27323a',74.25+Math.cos(a+.5)*1.75,0,89.6+Math.sin(a+.5)*1.75*.8,.22,.46)
    const estante=(x,z,w,giro)=>{const d=.42,[a,b]=giro?[d,w]:[w,d];for(let k=0;k<=NIVELES;k++)o.caja('mate',madera,x,.1+k*.62,z,a,.04,b);for(const s of [-1,0,1])o.caja('mate',madera,x+(giro?0:s*w/2),.07,z+(giro?s*w/2:0),giro?d:.05,1.9,giro?.05:d)}
    estante(43.42,90.05,OESTE*PASO+.1,true);estante(47.35,Z0+.44,NORTE*PASO+.1,false);grupo.add(o.grupo())
    for(const [w,h,t,x,y,z,ry] of [[7,.5,'CONTROL',58.5,4.32,Z0+.18,0],[2.6,.34,'BIBLIOTECA',47,3.25,FONDO-.02,0],[2.8,.34,'CÁLCULO',68.75,3.25,FONDO-.02,0],[2.8,.34,'REVISIÓN',74.25,3.25,FONDO-.02,0]]){const c=cartel(w,h,t,{fondo:'#14394b'});c.position.set(x,y,z);c.rotation.y=ry;grupo.add(c)}
    // Volúmenes de la biblioteca: uno por investigación terminada, con el color de su desenlace.
    const libros=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.75}),CABEN),m=new T.Matrix4(),color=new T.Color();libros.count=0;libros.castShadow=true;libros.frustumCulled=false;grupo.add(libros)
    function ordenar(v){v.forEach((l,i)=>{const fila=OESTE+NORTE,k=Math.floor(i/fila),j=i%fila,h=.4+.12*((i*7)%5)/4,y=.14+(NIVELES-1-k)*.62+h/2;if(j<NORTE)m.makeScale(.12,h,.3).setPosition(47.35-NORTE*PASO/2+(j+.5)*PASO,y,Z0+.46);else m.makeScale(.3,h,.12).setPosition(43.44,y,90.05-OESTE*PASO/2+(j-NORTE+.5)*PASO);libros.setMatrixAt(i,m);libros.setColorAt(i,color.set(TONO[l.estado]))});libros.count=v.length;libros.instanceMatrix.needsUpdate=true;if(libros.instanceColor)libros.instanceColor.needsUpdate=true}
    const pantalla=(w,h,px,x,y,z)=>{const c=document.createElement('canvas');c.width=w*px;c.height=h*px;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const q=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));q.position.set(x,y,z);grupo.add(q);return {g:c.getContext('2d'),t,W:c.width,H:c.height}}
    const mural=pantalla(10,2.5,150,58.5,2.78,Z0+.2),calculo=pantalla(4.8,2.2,170,68.75,2.75,Z0+.2),revision=pantalla(4.8,2.2,170,74.25,2.75,Z0+.2),archivo=pantalla(5.6,1.5,170,47.35,3.1,Z0+.2)
    const sitios={...PUESTOS,...Object.fromEntries(Identidades.LISTA.filter(p=>p.puesto).map(p=>[p.id,p.puesto]))},nombres=Object.keys(sitios),gente=Personal.crear(nombres.map(n=>({rol:'ciencia',x:sitios[n][0],z:sitios[n][1],giro:sitios[n][2],aspecto:Identidades.una(n).aspecto})));grupo.add(gente.grupo)
    const aro=new T.Mesh(new T.RingGeometry(.42,.52,40),new T.MeshBasicMaterial({color:'#5fe3ba'}));aro.rotation.x=-Math.PI/2;aro.visible=false;grupo.add(aro)
    const texto=(g,s,x,y,tam,c='#e9f2f4',peso=500,ancho=0,lineas=1)=>{g.fillStyle=c;g.font=peso+' '+tam+'px system-ui,sans-serif';if(!ancho){g.fillText(s,x,y);return 1}
      const sal=[''];for(const p of String(s).split(' ')){const a=(sal.at(-1)+' '+p).trim();if(g.measureText(a).width<=ancho)sal[sal.length-1]=a;else if(sal.length<lineas)sal.push(p);else{let u=sal.at(-1);while(g.measureText(u+'…').width>ancho&&u)u=u.slice(0,-1);sal[sal.length-1]=u+'…';break}}sal.forEach((l,i)=>g.fillText(l,x,y+i*tam*1.25));return sal.length}
    const limpiar=(p,t)=>{const g=p.g;g.fillStyle='#071c26';g.fillRect(0,0,p.W,p.H);g.textAlign='left';g.textBaseline='alphabetic';texto(g,t,24,42,27,'#a5bfc7',600);return g}
    const ESTADOS={activa:'En marcha',completa:'Terminada',inconclusa:'Inconclusa',cancelada:'Descartada',error:'Error',pendiente:'Pendiente'}
    function lista(p,titulo,tareas,vacio){const g=limpiar(p,titulo);let y=86;if(!tareas.length)texto(g,vacio,24,y,26,'#e9f2f4',500,p.W-48,3);for(const t of tareas){if(y>p.H-50)break;g.fillStyle=TONO[t.estado]||'#5fe3ba';g.fillRect(24,y-20,8,26);y+=texto(g,ESTADOS[t.estado]+' · '+t.titulo,44,y,25,'#fff',600,p.W-68,2)*31;y+=texto(g,(t.resultado||'Ensayo '+t.progreso.hechos+' de '+t.progreso.limite)+(t.fallos?' Fallos conservados: '+t.fallos+'.':''),44,y,21,'#a5bfc7',500,p.W-68,2)*27+16}p.t.needsUpdate=true}
    function pintar(c,r){
      const g=limpiar(mural,'Equipo de investigación por reglas, sin IA. Actúa un solo papel cada vez.')
      if(!c){texto(g,'Memoria científica no disponible en este navegador.',24,120,36,'#ffb454',650);mural.t.needsUpdate=true}
      else{
        texto(g,EQUIPO[r.estado]||r.estado,24,98,46,r.estado==='investigando'?'#5fe3ba':'#fff',700);texto(g,c.motivo||'',24,136,22,'#a5bfc7',500,610,2)
        c.trabajadores.forEach((w,i)=>{const y=190+i*Math.min(25,168/(c.trabajadores.length-1)),a=w.estado!=='espera';g.fillStyle=a?'#5fe3ba':'#3a525c';g.beginPath();g.arc(32,y-7,6,0,7);g.fill();texto(g,w.nombre+' · '+w.sala,50,y,20,a?'#fff':'#a5bfc7',a?700:500);texto(g,ESTADO[w.estado],430,y,20,a?'#5fe3ba':'#7f979f',600)})
        g.fillStyle='#1c3b47';g.fillRect(668,66,2,290);const e=r.encargo;texto(g,'Encargo en curso',694,92,22,'#a5bfc7',600)
        if(e){const n=texto(g,e.titulo,694,126,28,'#fff',650,780,2);const y=126+n*35;texto(g,e.responsable+' · '+e.laboratorio+' · '+e.sala,694,y,21,'#a5bfc7');g.fillStyle='#1c3b47';g.fillRect(694,y+14,780,14);g.fillStyle='#5fe3ba';g.fillRect(694,y+14,780*e.progreso.hechos/e.progreso.limite,14);texto(g,'Ensayo '+e.progreso.hechos+' de '+e.progreso.limite,694,y+54,21);if(r.activo?.tarea)texto(g,r.activo.nombre+': '+r.activo.tarea,694,y+86,21,'#e9f2f4',500,780,2)}
        else texto(g,'Ninguno. Abre la agenda para empezar.',694,126,28,'#fff',650)
        const k=r.cuenta;[['Terminadas',k.completa],['Inconclusas',k.inconclusa],['Errores',k.error],['Pendientes',k.pendiente]].forEach(([t,v],i)=>{texto(g,t,694+i*198,322,19,'#a5bfc7');texto(g,String(v||0),694+i*198,358,34,'#fff',700)});mural.t.needsUpdate=true
      }
      lista(calculo,'Incertidumbre combinada',r.calculo,'Todavía no hay estudios de incertidumbre.');lista(revision,'Fallos e inconclusas',r.revision,'No hay fallos ni resultados inconclusos en la memoria.')
      const a=limpiar(archivo,'Archivo científico · cada volumen es una investigación terminada');texto(a,String(r.total),24,112,60,'#fff',700);if(r.total>CABEN)texto(a,'Se ven las últimas '+CABEN,24,150,20,'#a5bfc7');let x=24;for(const [e,t] of Object.entries({completa:'Terminada',inconclusa:'Inconclusa',cancelada:'Descartada',error:'Error'})){a.fillStyle=TONO[e];a.fillRect(x,186,22,22);texto(a,t+' '+(r.cuenta[e]||0),x+32,205,23);x+=222}archivo.t.needsUpdate=true
    }
    let dato=null,resumen=resumir(null),firma='',revisado=-9
    // «leer» devuelve una instantánea o null. Se consulta como mucho dos veces por segundo.
    function actualizar(t,leer,cerca){
      if(t-revisado>.5||t<revisado){revisado=t;const c=leer(),f=c?c.secuencia+'|'+c.motivo:'nada';if(f!==firma){firma=f;dato=c;const antes=resumen.volumenes;resumen=resumir(c);pintar(c,resumen);if(antes.length!==resumen.volumenes.length||antes.at(-1)?.id!==resumen.volumenes.at(-1)?.id)ordenar(resumen.volumenes)}}
      gente.grupo.visible=aro.visible=cerca;if(!cerca)return
      nombres.forEach((n,i)=>{const a=resumen.activo?.nombre===n;gente.lista[i].accion=a?{Atlas:'teclear',Euler:'teclear',Sócrates:'senalar'}[n]||'tableta':'esperar'});gente.dibujar(t)
      const k=nombres.indexOf(resumen.activo?.nombre),w=gente.lista[k];aro.visible=!!w;if(w)aro.position.set(w.x,(w.y||0)+.09,w.z)
    }
    return {grupo,actualizar,persona:n=>gente.lista[nombres.indexOf(n)]||null,gente,get dato(){return dato},get resumen(){return resumen},libros:()=>libros.count,acciones:()=>Object.fromEntries(nombres.map((n,i)=>[n,gente.lista[i].accion])),trabajador:n=>dato?.trabajadores.find(w=>w.nombre===n)||null}
  }
  return {X0,X1,Z0,Z1,PUESTOS,ESTADO,EQUIPO,CABEN,obstaculos,resumir,crear}
})()
if(typeof module!=='undefined')module.exports=Sede
