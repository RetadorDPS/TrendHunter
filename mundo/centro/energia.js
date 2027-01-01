'use strict'
// Centro de energía: dos bancos iguales ante el mismo apagón. Todo lo calcula mundo/apagon.js, el motor de la 06, sin copiarlo.
const Energia=(()=>{
  const A=typeof module!=='undefined'?require('../apagon'):Apagon
  const X0=-118,X1=-100,Z0=8,Z1=19,ALTO=4.4,PUERTA=[-110.5,-107.5],BANCOS=[[-113.6,10],[-106.4,10]],MESA=[-102.2,15],CLAVE='genesis.apagones.06',MAXIMO=24,REPASO=24,COLOR=['#e76624','#338ced']
  const obstaculos={cajas:[[X0,X1,Z0-.15,Z0+.15,Infinity],[X0-.15,X0+.15,Z0,Z1,Infinity],[X1-.15,X1+.15,Z0,Z1,Infinity],[X0,PUERTA[0],Z1-.15,Z1+.15,Infinity],[PUERTA[1],X1,Z1-.15,Z1+.15,Infinity],...BANCOS.map(([x,z])=>[x-2.1,x+2.1,z-.5,z+.5,Infinity]),[MESA[0]-.5,MESA[0]+.5,MESA[1]-1.3,MESA[1]+1.3,Infinity]],discos:[[-104.6,17.3,.3]]}
  const num=(v,d=0)=>v.toLocaleString('es-ES',{maximumFractionDigits:d}),reloj=m=>Math.floor(m/60)+' h '+String(Math.floor(m%60)).padStart(2,'0')+' min'
  // --- Cuaderno compartido con la 06: misma clave y mismo formato. Lo ilegible se aparta, no se borra.
  function leerCuaderno(texto){
    let l;try{l=JSON.parse(texto||'[]');if(!Array.isArray(l))throw 0}catch{return {lista:[],crudo:null}}
    const lista=[];for(const d of l)try{if(!Number.isFinite(Date.parse(d.fecha)))throw 0;lista.push({fecha:d.fecha,informe:A.replicar(d.informe)})}catch{}
    return {lista,crudo:l}
  }
  function anadir(texto,informe,fecha=new Date().toISOString()){const {crudo}=leerCuaderno(texto);return {texto:JSON.stringify([{fecha,informe},...(crudo||[])].slice(0,MAXIMO)),apartar:crudo===null?texto:null}}
  // Qué enseña el segundo banco. El primero siempre tiene todo encendido.
  function casos(r){return [r.plan&&!r.control.supera&&{titulo:'Plan de reserva',caso:r.plan},{titulo:r.plan&&!r.control.supera?'Plan con un 10 % más de consumo':'Todo encendido con un 10 % más',caso:r.estres},r.margen&&!r.estres.supera&&{titulo:'Plan corregido para ese 10 %',caso:r.margen}].filter(Boolean)}
  function desenlace(c){return c.excede?'No arranca: '+num(c.potencia)+' W superan el límite':c.corte!==null&&!c.supera?'Se apaga a las '+reloj(c.corte):'Cubre todo el corte'+(c.saldo>=0?', sobran '+num(c.saldo,1)+' Wh':'')}
  let informe=A.investigar(A.ejemplo),origen='Ejemplo ilustrativo',cual=0,cambio=0
  function cargar(r,de){informe=r;origen=de;cual=0;cambio++}

  function crear(){
    const T=THREE,{Obra,cartel,lienzo,grano}=Nucleo,grupo=new T.Group(),o=new Obra(),claro='#e9eef0',azul='#1d4a63',naranja='#f08a24',gris='#59656d',cx=(X0+X1)/2,cz=(Z0+Z1)/2
    const suelo=new T.Mesh(new T.PlaneGeometry(X1-X0,Z1-Z0),new T.MeshStandardMaterial({roughness:.55,map:lienzo(720,440,(g,w,h)=>{g.fillStyle='#8c9a92';g.fillRect(0,0,w,h);grano(g,w,h,5000,.06);g.strokeStyle='#f2b632';g.lineWidth=5;const u=w/18;for(const [x,z] of BANCOS)g.strokeRect((x-X0-2.5)*u,(z-Z0-1)*u,5*u,2.3*u)})}));suelo.rotation.x=-Math.PI/2;suelo.position.set(cx,.07,cz);suelo.receiveShadow=true;grupo.add(suelo)
    const acera=new T.Mesh(new T.PlaneGeometry(5,19),new T.MeshStandardMaterial({color:'#b9c0c0',roughness:.9}));acera.rotation.x=-Math.PI/2;acera.position.set(-109,.045,28.5);acera.receiveShadow=true;grupo.add(acera)
    o.caja('mate',claro,cx,0,Z0,X1-X0+.28,ALTO,.28);for(const x of [X0,X1])o.caja('mate',claro,x,0,cz,.28,ALTO,Z1-Z0)
    for(const [a,b] of [[X0,PUERTA[0]],[PUERTA[1],X1]]){const w=b-a,x=(a+b)/2;o.caja('mate',claro,x,0,Z1,w,.95,.28).caja('mate',claro,x,3.2,Z1,w,ALTO-3.2,.28).caja('vidrio','#9cc4d2',x,.95,Z1,w,2.25,.05);for(let i=0;i<=3;i++)o.caja('pintura',azul,a+w*i/3,.95,Z1,.12,2.25,.2)}
    o.caja('mate',claro,-109,2.75,Z1,3,ALTO-2.75,.28);for(const x of PUERTA)o.caja('pintura',naranja,x,0,Z1,.16,2.75,.34);o.caja('pintura',naranja,-109,2.66,Z1,3.1,.14,.34).caja('pintura',azul,-109,3,Z1+1,4,.14,2)
    o.caja('pintura',azul,cx,ALTO,cz,X1-X0+1.2,.32,Z1-Z0+1.2).caja('mate','#dfe6e8',cx,ALTO-.06,cz,X1-X0-.3,.05,Z1-Z0-.3);for(const x of [-114,-109,-104])for(const z of [11.5,15.5])o.caja('luz','#fff6df',x,ALTO-.12,z,2.2,.05,.32)
    // Conexión con los contenedores de baterías del campus, al norte.
    for(const x of [-113.6,-106.4])o.caja('metal','#9aa6ad',x,0,3.6,.35,.16,8.6)
    for(const [x,z] of BANCOS){o.caja('pintura','#f3f6f7',x,.82,z,4.1,.06,.95);for(const a of [-1.95,1.95])o.caja('metal',gris,x+a,0,z,.07,.82,.85);o.caja('metal',gris,x,.3,z,3.9,.04,.7)
      o.caja('pintura','#22303a',x-1.5,.88,z,.62,.5,.4).caja('metal','#c9d2d6',x-1.62,1.38,z,.07,.05,.07).caja('pintura',naranja,x-1.38,1.38,z,.07,.05,.07) // batería
      o.caja('pintura','#dfe5e8',x-.72,.88,z,.42,.3,.3).caja('pintura','#151b1f',x-.72,1,z+.151,.26,.1,.01) // inversor
      o.cil('metal',gris,x+.05,.88,z,.11,.03).cil('metal',gris,x+.05,.9,z,.015,.5) // lámpara
      o.caja('pintura','#151b1f',x+.68,.88,z,.34,.07,.22).cil('pintura','#151b1f',x+.55,.95,z-.08,.012,.24).cil('pintura','#151b1f',x+.81,.95,z-.08,.012,.24) // router
      o.cil('pintura','#f3f6f7',x+1.45,.88,z,.15,.04).cil('metal','#c9d2d6',x+1.45,.9,z,.02,.42) // ventilador
      for(const [a,b] of [[-1.2,-.93],[-.51,.05],[.05,.55],[.85,1.32]])o.barra('mate','#20272c',[x+a,.9,z+.22],[x+b,.9,z+.22],.012,5)}
    o.caja('pintura','#f3f6f7',MESA[0],.8,MESA[1],.95,.06,2.6);for(const a of [-1.2,1.2])o.caja('metal',gris,MESA[0],0,MESA[1]+a,.8,.8,.07);o.caja('pintura','#151b1f',MESA[0]+.25,1.04,MESA[1],.05,.5,.86).caja('luz','#1f7d86',MESA[0]+.22,1.07,MESA[1],.01,.44,.8).caja('pintura','#20272c',MESA[0]-.2,.86,MESA[1],.24,.025,.8);grupo.add(o.grupo())
    for(const [w,h,t,x,y,z] of [[8,.9,'CENTRO DE ENERGÍA',-113.9,3.8,Z1+.17]]){const c=cartel(w,h,t,{fondo:'#14394b'});c.position.set(x,y,z);grupo.add(c)}
    const pantalla=(w,h,px,x,y,z)=>{const c=document.createElement('canvas');c.width=w*px;c.height=h*px;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));m.position.set(x,y,z);grupo.add(m);return {g:c.getContext('2d'),t,W:c.width,H:c.height}}
    const mural=pantalla(11,2.1,140,-110,3.15,Z0+.2)
    // Partes que cambian con el cálculo: nivel de batería, lámpara, router y ventilador.
    const aspas=(()=>{const g=[];for(let i=0;i<4;i++)g.push(new T.BoxGeometry(.09,.24,.012).translate(0,.15,0).rotateY(.35).rotateZ(i*Math.PI/2));g.push(new T.CylinderGeometry(.04,.04,.05,14).rotateX(Math.PI/2));return T.mergeGeometries(g)})(),jaula=new T.TorusGeometry(.3,.012,8,36)
    const equipos=BANCOS.map(([x,z])=>{const pon=(g,m,a,b,c)=>{const q=new T.Mesh(g,m);q.position.set(a,b,c);grupo.add(q);return q},leds=Array.from({length:10},(_,i)=>pon(new T.BoxGeometry(.38,.03,.01),new T.MeshBasicMaterial(),x-1.5,.92+i*.043,z+.206))
      const bombilla=pon(new T.SphereGeometry(.1,20,14),new T.MeshBasicMaterial(),x+.05,1.47,z),halo=pon(new T.CircleGeometry(.55,32),new T.MeshBasicMaterial({color:'#ffd98a',transparent:true,opacity:.35,depthWrite:false}),x+.05,.885,z);halo.rotation.x=-Math.PI/2;halo.scale.set(1,.75,1)
      const wifi=[0,1,2].map(i=>pon(new T.BoxGeometry(.03,.02,.01),new T.MeshBasicMaterial(),x+.6+i*.07,.91,z+.112));pon(jaula,new T.MeshStandardMaterial({color:'#c9d2d6',metalness:.7,roughness:.3}),x+1.45,1.5,z+.03);const helice=pon(aspas,new T.MeshStandardMaterial({color:'#3f93d8',roughness:.5}),x+1.45,1.5,z)
      return {leds,bombilla,halo,wifi,helice,ficha:pantalla(2.3,.5,200,x+.35,.56,z+.5)}})
    let ultimo=-1,visto=-1,fase=null,t0=0,lecturas=[null,null]
    const pareja=()=>{const c=casos(informe);return [{titulo:'Todo encendido',caso:informe.control},c[cual%c.length]]}
    function pintar(min,dos){
      const g=mural.g,W=mural.W,H=mural.H,p=informe.entrada,T_=p.horas*60,tx=(s,x,y,tam,c='#e9f2f4',peso=500,ancho=0)=>{g.fillStyle=c;g.font=peso+' '+tam+'px system-ui,sans-serif';if(ancho)while(g.measureText(s).width>ancho&&s.length>4)s=s.slice(0,-2).trimEnd()+'…';g.fillText(s,x,y)};g.textAlign='left';g.fillStyle='#071c26';g.fillRect(0,0,W,H)
      tx(origen+' · corte de '+p.horas+' h · batería de '+num(p.bateria)+' Wh al '+p.carga+' % · '+[['luz',p.luz],['router',p.router],['ventilador',p.ventilador]].filter(x=>x[1]).map(x=>x[0]+' '+x[1]+' W').join(', '),28,38,24,'#a5bfc7',500,W-56)
      const x0=110,x1=900,y0=H-36,y1=70,tope=Math.max(1,...dos.map(d=>d.caso.util)),X=m=>x0+(x1-x0)*m/T_,Y=e=>y0-(y0-y1)*e/tope;g.strokeStyle='#24434f';g.lineWidth=1.5;for(let i=0;i<=2;i++){const e=tope*i/2;g.beginPath();g.moveTo(x0,Y(e));g.lineTo(x1,Y(e));g.stroke();tx(num(e)+' Wh',16,Y(e)+7,20,'#a5bfc7')}for(let i=0;i<=4;i++)tx(num(p.horas*i/4,1)+' h',X(T_*i/4)-14,H-8,20,'#a5bfc7')
      dos.forEach((d,i)=>{if(d.caso.excede)return;g.strokeStyle=COLOR[i];g.lineWidth=5;g.beginPath();for(let k=0;k<=160;k++){const m=T_*k/160,e=A.instante(p,d.caso,m).util;k?g.lineTo(X(m),Y(e)):g.moveTo(X(m),Y(e))}g.stroke()});g.strokeStyle='#e9f2f4';g.lineWidth=2;g.beginPath();g.moveTo(X(min),y1);g.lineTo(X(min),y0);g.stroke()
      tx('Han pasado '+reloj(min),940,84,26,'#fff',650);dos.forEach((d,i)=>{const y=126+i*84;g.fillStyle=COLOR[i];g.fillRect(940,y-16,26,7);tx(d.titulo,976,y-4,24,'#a5bfc7',600,540);tx((d.caso.supera?'✓ ':'✕ ')+desenlace(d.caso),940,y+30,28,d.caso.supera?'#5fe3ba':'#ff9377',650,580)});tx('Simulación con potencias constantes. Sin arranques ni envejecimiento.',940,H-14,18,'#a5bfc7',500,580);mural.t.needsUpdate=true
      dos.forEach((d,i)=>{const f=equipos[i].ficha,c=f.g,l=lecturas[i];c.fillStyle='#071c26';c.fillRect(0,0,f.W,f.H);c.fillStyle=COLOR[i];c.fillRect(0,0,f.W,7);c.fillStyle='#a5bfc7';c.font='600 23px system-ui';c.fillText(d.titulo,12,38);c.fillStyle='#fff';c.font='700 36px system-ui';c.fillText(l.util===null?'Exceso de potencia':num(l.util,1)+' Wh · '+num(l.potencia)+' W',12,82);f.t.needsUpdate=true})
    }
    function actualizar(t,cerca){
      if(visto!==cambio){visto=cambio;fase=null;ultimo=-1}if(fase===null)fase=t;const T_=informe.entrada.horas*60,m=T_*Math.min(1,((t-fase)%(REPASO+5))/REPASO),dos=pareja();api.minuto=m;lecturas=dos.map(d=>A.instante(informe.entrada,d.caso,m));if(!cerca)return
      const dt=Math.min(.1,Math.max(0,t-t0));t0=t
      equipos.forEach((e,i)=>{const l=lecturas[i],n=Math.ceil(l.fraccion*10-1e-9);e.leds.forEach((q,k)=>q.material.color.set(k<n&&l.activo?n<=2?'#ffb454':'#5fe3ba':k<n?'#8a5a3a':'#24343c'));e.bombilla.material.color.set(l.luz?'#ffd24a':'#56646b');e.halo.visible=l.luz;e.wifi.forEach((q,k)=>q.material.color.set(l.router&&(k||Math.sin(t*9)>-.3)?'#5fe3ba':'#33434b'));if(l.fan)e.helice.rotation.z+=dt*14})
      if(t-ultimo>.25||t<ultimo){ultimo=t;pintar(m,dos)}
    }
    const api={grupo,minuto:0,actualizar,pareja,siguiente(){cual=(cual+1)%casos(informe).length;cambio++},proximo(){const c=casos(informe);return c[(cual+1)%c.length].titulo},lecturas:()=>lecturas}
    return api
  }

  // --- Panel nativo. Mismos datos, límites y cuaderno que la 06.
  const CAMPOS={horas:['Duración del corte','h'],bateria:['Batería','Wh'],carga:['Carga al empezar','%'],rendimiento:['Rendimiento','%'],limite:['Potencia máxima','W'],luz:['Luz','W'],router:['Router','W'],ventilador:['Ventilador','W']}
  function montar(caja){
    const el=(t,a={},...h)=>{const e=document.createElement(t);for(const [k,v] of Object.entries(a))k.startsWith('on')?e[k]=v:k==='class'?e.className=v:e.setAttribute(k,v);e.append(...h.flat().filter(x=>x!==null));return e}
    const aviso=el('p',{role:'status'}),error=el('p',{role:'alert',class:'mal'}),entradas={},salida=el('div'),libro=el('div',{class:'lista'}),archivo=el('input',{type:'file',accept:'.json,application/json',hidden:''})
    const leerTexto=()=>{try{return localStorage.getItem(CLAVE)||''}catch{return ''}}
    const probar=e=>{e?.preventDefault();try{cargar(A.investigar(Object.fromEntries(Object.entries(entradas).map(([k,i])=>[k,i.valueAsNumber]))),'Tus datos');error.textContent='';pintar()}catch(x){error.textContent=x.message.replace(/Revisa (\w+)/,(_,k)=>'Revisa «'+(CAMPOS[k]?.[0]||k)+'»')}}
    function guardar(r,nota){try{const a=anadir(leerTexto(),r);if(a.apartar)localStorage.setItem(CLAVE+'.dañado.'+Date.now(),a.apartar);localStorage.setItem(CLAVE,a.texto);aviso.textContent=nota}catch{aviso.textContent='Este navegador no permite guardar. Exporta el informe.'}pintarLibro()}
    function pintarLibro(){const {lista,crudo}=leerCuaderno(leerTexto()),malos=crudo?crudo.length-lista.length:0
      libro.replaceChildren(...lista.map(d=>{const r=d.informe,p=r.entrada;return el('button',{onclick:()=>{cargar(r,'Ensayo del cuaderno');error.textContent='';pintar();caja.scrollTop=0}},new Date(d.fecha).toLocaleString('es-ES')+' · corte de '+p.horas+' h, '+num(p.bateria)+' Wh. '+desenlace(r.control)+(r.contraste?'. Medido: '+num(r.contraste.observado)+' min':''))}))
      if(!lista.length)libro.append(el('p',{class:'fino'},'Todavía no hay ensayos guardados.'));if(malos||crudo===null)libro.append(el('p',{class:'fino'},crudo===null?'El cuaderno no se puede leer. Se apartará sin borrarlo al guardar.':malos+' sin reproducir, conservados tal cual.'))}
    function pintar(){
      const r=informe,p=r.entrada;for(const k in entradas)entradas[k].value=p[k]
      const linea=(t,c)=>el('tr',{},el('td',{},t),el('td',{},c.m===p.horas*60?'Todo':reloj(c.m)),el('td',{},num(c.potencia)+' W'),el('td',{},(c.supera?'✓ ':'✕ ')+desenlace(c)))
      const medido=el('input',{type:'number',min:1,step:1,value:r.contraste?.observado??'','aria-label':'Duración medida en minutos'});medido.onchange=()=>{try{const v=medido.value===''?null:medido.valueAsNumber;cargar(A.investigar(p,v),origen);error.textContent='';pintar()}catch(x){error.textContent=x.message}}
      salida.replaceChildren(el('h3',{},r.control.supera?'La batería cubre todo el corte':r.plan?'No llega con todo encendido, pero hay un plan':'No hay plan que cubra el corte'),
        el('p',{},r.plan&&!r.control.supera&&p.ventilador?r.plan.m?'Con el ventilador solo '+reloj(r.plan.m)+', la luz y el router aguantan las '+p.horas+' h.':'Sin ventilador, la luz y el router aguantan las '+p.horas+' h.':r.control.excede?'Los aparatos piden más potencia de la que da el equipo.':''),
        el('div',{class:'tabla'},el('table',{},el('tr',{},...['Ensayo','Ventilador','Potencia inicial','Resultado'].map(x=>el('th',{},x))),linea('Todo encendido',r.control),...casos(r).map(c=>linea(c.titulo,c.caso)))),
        el('p',{class:'fino'},(r.minimoWh!==null&&!r.control.supera?'Para mantener todo harían falta al menos '+num(r.minimoWh)+' Wh. ':'')+'Hipótesis: '+r.hipotesis+' '+r.intentos.length+' ensayos, también los fallidos. '+r.alcance),
        el('label',{class:'pareja'},el('span',{},'¿Lo has medido con todo encendido? Minutos hasta apagarse'),medido),
        r.contraste?el('p',{},'Previsto '+num(r.contraste.previsto)+' min, medido '+num(r.contraste.observado)+'. Error del '+num(r.contraste.errorPorcentaje,1)+' %. '+r.contraste.fuente+'.'):null)
    }
    const formulario=el('form',{onsubmit:probar},el('div',{class:'pareja'},Object.entries(CAMPOS).map(([k,[t,u]])=>el('label',{},t+' ('+u+')',entradas[k]=el('input',{type:'number',step:1,name:k})))),el('button',{class:'principal',id:'probarEnergia'},'Probar estos datos'))
    archivo.onchange=async()=>{const f=archivo.files[0];archivo.value='';if(!f)return;try{if(f.size>150000)throw Error('El archivo supera 150 kB.');const r=A.replicar(JSON.parse(await f.text()));cargar(r,'Informe importado');pintar();guardar(r,'Importado y reproducido. Comprueba los cálculos, no la autoría.')}catch(x){error.textContent=x instanceof SyntaxError?'El archivo no es un JSON.':x.message}}
    const bajar=()=>{const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(informe,null,2)],{type:'application/json'})),download:'genesis-apagon-'+Date.now()+'.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
    caja.append(el('p',{},'¿Cuánto aguantan la luz, el router y el ventilador cuando se va la electricidad? Lo que pruebes aquí mueve los dos bancos de la sala.'),error,el('div',{class:'dosColumnas'},el('div',{},el('h3',{},'Tu equipo'),formulario),salida),
      el('p',{class:'fila'},el('button',{id:'guardarEnergia',onclick:()=>guardar(informe,'Guardado en el cuaderno.')},'Guardar'),el('button',{onclick:bajar},'Exportar'),el('button',{onclick:()=>archivo.click()},'Importar'),el('button',{onclick:()=>{cargar(A.investigar(A.ejemplo),'Ejemplo ilustrativo');error.textContent='';pintar()}},'Ejemplo')),aviso,archivo,el('h3',{},'Cuaderno'),el('p',{class:'fino'},'El mismo de la versión 06. Guarda los últimos '+MAXIMO+' ensayos en este navegador.'),libro)
    pintar();pintarLibro();return {desmontar(){caja.replaceChildren()}}
  }
  return {X0,X1,Z0,Z1,BANCOS,MESA,CLAVE,MAXIMO,obstaculos,leerCuaderno,anadir,casos,desenlace,cargar,crear,montar,get informe(){return informe},get origen(){return origen}}
})()
if(typeof module!=='undefined')module.exports=Energia
