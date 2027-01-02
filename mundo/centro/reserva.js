'use strict'
// Casa seccionada en el centro de energía: qué se apaga y cuándo en un apagón de tres días. Cada número sale de ApagonGenesis (sesión B).
const Reserva=(()=>{
  const LUGAR=[-117.82,14.2],PUESTOS={reserva:[-116.6,16.9],carga:[-116.6,11.6]},PASO=2,UMBRALES=[0,15,30,50],CARGAS=[90,70,50],COLOR=['#e76624','#338ced']
  const obstaculos={cajas:[[-117.9,-116.85,10.9,17.6,Infinity]],discos:[]}
  const num=(v,d=1)=>v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}),guardadas={}
  let caso='febrero',datos={inicial:90,umbral:30,imprescindible:.4},version=0,ajeno=null
  // Ensayo mostrado: dos resultados con nombre y la hora. Nada se dibuja antes de que ocurra.
  function mostrar(o){ajeno=o;version++}
  const correr=(cambios={})=>{const c={...datos,...cambios};return guardadas[caso+JSON.stringify(c)]??=ApagonGenesis.correr(caso,c)}
  function poner(c){const n={...datos};for(const k in c)if(k==='caso'){if(!ApagonGenesis.CASOS.some(x=>x.id===c.caso))throw Error('Caso desconocido')}else if(k in datos)n[k]=c[k];else throw Error('Dato desconocido: '+k);ApagonGenesis.correr(c.caso||caso,n);caso=c.caso||caso;datos=n;version++}
  const siguiente=(k,l)=>{const i=l.findIndex(x=>x===datos[k]);poner({[k]:l[(i+1)%l.length]})}
  const primeraResto=r=>{const i=r.serie.findIndex(s=>s.faltaResto_kWh>1e-8);return i<0?null:i}
  // Estado al empezar la hora h. Fracción atendida de cada grupo durante esa hora.
  function lectura(r,h){const s=r.serie[Math.min(r.serie.length-1,Math.max(0,Math.floor(h)))],f=Math.min(1,Math.max(0,h-s.hora));return {hora:s.hora,bateria:s.bateria0_kWh+(s.bateria_kWh-s.bateria0_kWh)*f,imprescindible:s.imprescindible_kWh?1-s.faltaImprescindible_kWh/s.imprescindible_kWh:1,resto:s.resto_kWh?1-s.faltaResto_kWh/s.resto_kWh:1,recorta:s.recorta}}
  const cuando=h=>h===null?'No falta':'A las '+h+' h',METRICAS=[['Empieza a faltar lo imprescindible',r=>cuando(r.primeraImprescindible)],['Empieza a faltar el resto',r=>cuando(primeraResto(r))],['Falta de lo imprescindible',r=>num(r.imprescindible)+' kWh'],['Falta del resto',r=>num(r.resto)+' kWh'],['Falta total',r=>num(r.falta)+' kWh']]
  function aviso(a=correr({umbral:0}),b=correr()){
    if(a.falta<1e-8&&b.falta<1e-8)return 'Con este sol no falta nada. La reserva no cambia el resultado.'
    if(!datos.umbral)return 'Sin reserva, todo comparte la misma batería y '+(a.primeraImprescindible===null?'lo imprescindible no llega a faltar.':'lo imprescindible empieza a faltar a las '+a.primeraImprescindible+' h.')
    const gana=a.imprescindible-b.imprescindible,mas=b.resto-a.resto,ra=primeraResto(a),rb=primeraResto(b),l=[]
    if(a.primeraImprescindible===null)l.push('Lo imprescindible no falta en ningún caso.');else if(b.primeraImprescindible===null)l.push('Con la reserva, lo imprescindible no falta en los tres días.');else l.push('La reserva da '+(b.primeraImprescindible-a.primeraImprescindible)+' h más a lo imprescindible.')
    if(ra!==null&&rb!==null&&ra>rb)l.push('A cambio, el resto empieza a faltar '+(ra-rb)+' h antes.');else if(ra===null&&rb!==null)l.push('A cambio, el resto sí llega a faltar.')
    l.push('Salva '+num(gana)+' kWh de lo imprescindible y quita '+num(mas)+' kWh al resto.');return l.join(' ')
  }

  function crear(){
    const T=THREE,{Obra,cartel}=Nucleo,grupo=new T.Group(),o=new Obra(),azul='#1d4a63',gris='#59656d',claro='#eef1f2'
    grupo.position.set(LUGAR[0],0,LUGAR[1]);grupo.rotation.y=Math.PI/2
    const X=[-1.35,-.05,1.25],Y=[.56,1.58],HUECO=1.24,ALTO=.94 // Arriba lo imprescindible, abajo el resto.
    o.caja('pintura',azul,0,0,.45,6.5,.08,1).caja('mate','#c9d0d3',-.05,.08,.4,4.1,.44,.7)
    for(const y of [.5,1.52,2.54])o.caja('pintura',claro,-.05,y,.4,4.12,.06,.72);for(const x of [-2.06,-.7,.6,1.96])o.caja('pintura',claro,x,.5,.4,.06,2.06,.72)
    const aparatos=[[['nevera',(x,y)=>o.caja('pintura','#dfe6e9',x+.15,y,.3,.4,.8,.36).caja('metal','#8a979f',x+.3,y+.35,.49,.02,.3,.02)],['luz',(x,y)=>o.cil('metal',gris,x,y+.62,.4,.012,.32,.012,8).poner('pintura','#f2b632',new T.ConeGeometry(.17,.14,20,1,true),x,y+.6,.4).caja('mate','#a8763f',x,y,.4,.7,.3,.3)],['router',(x,y)=>o.caja('mate','#a8763f',x,y,.35,.8,.34,.34).caja('pintura','#151b1f',x,y+.34,.38,.32,.06,.2).cil('pintura','#151b1f',x-.12,y+.4,.34,.01,.2,.01,8).cil('pintura','#151b1f',x+.12,y+.4,.34,.01,.2,.01,8)]],
      [['lavadora',(x,y)=>o.caja('pintura','#f3f6f7',x,y,.35,.56,.66,.44).poner('metal','#8a979f',new T.TorusGeometry(.17,.025,8,26),x,y+.31,.58)],['horno',(x,y)=>o.caja('pintura','#39434a',x,y,.35,.62,.66,.44).caja('metal','#c9d2d6',x,y+.52,.58,.46,.025,.03)],['tele',(x,y)=>o.caja('mate','#a8763f',x,y,.3,.9,.24,.3).caja('pintura','#151b1f',x,y+.3,.28,.86,.5,.04)]]]
    aparatos.forEach((fila,i)=>fila.forEach(([,f],j)=>f(X[j],Y[1-i])))
    // Batería con su marca de reserva, palancas y conducciones.
    o.caja('pintura','#22303a',-2.75,.08,.4,.72,2.2,.6).caja('metal',gris,-2.75,2.28,.4,.5,.1,.4).barra('metal','#8a979f',[-2.4,2.1,.4],[-2.06,2.1,.4],.03,8).barra('metal','#8a979f',[-2.4,1.1,.4],[-2.06,1.1,.4],.03,8);grupo.add(o.grupo())
    for(const [w,t,x,y] of [[1.9,'IMPRESCINDIBLE',-1.08,2.74],[1.1,'EL RESTO',-1.48,.34]]){const c=cartel(w,.2,t,{fondo:null,color:'#14394b',alto:.8});c.position.set(x,y,.78);grupo.add(c)}
    const caja=(w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial());m.position.set(x,y,z);grupo.add(m);return m}
    const N=14,celdas=Array.from({length:N},(_,i)=>caja(.5,.1,.02,-2.75,.24+i*.142,.71)),marca=caja(.72,.03,.04,-2.75,.2,.73);marca.material.color.set('#ffb454')
    const cuartos=[1,0].map(f=>X.map(x=>caja(HUECO,ALTO,.02,x,Y[f]+ALTO/2+.01,.07))),pilotos=[caja(.07,.07,.02,X[2]+.02,Y[1]+.44,.49),caja(.78,.42,.012,X[2],Y[0]+.55,.306)]
    const lona=document.createElement('canvas');lona.width=1400;lona.height=290;const tex=new T.CanvasTexture(lona);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;const mural=new T.Mesh(new T.PlaneGeometry(6.3,1.305),new T.MeshBasicMaterial({map:tex}));mural.position.set(0,3.72,.06);grupo.add(mural);const g=lona.getContext('2d')
    const calido=new T.Color('#ffd58a'),noche=new T.Color('#1b2830');let visto=-1,t0=0,ultimo=-1,ahora=null,hora=0
    function pintar(a,b,l,o){
      const U=b.parametros.umbral,N=o?[o.nombres[1],o.nombres[0]]:['Sin reserva','Reserva del '+U+' %'],hay=o||U,tope=o?hora:72,fin=!o||hora>71.9,CO=o?['#d95926','#3987e5']:COLOR
      const W=1400,tx=(s,x,y,t,c='#e9f2f4',p=500)=>{g.fillStyle=c;g.font=p+' '+t+'px system-ui,sans-serif';g.fillText(s,x,y)};g.fillStyle='#071c26';g.fillRect(0,0,W,290)
      tx('Apagón de tres días · '+ApagonGenesis.CASOS.find(c=>c.id===b.caso).nombre+' · batería de '+num(b.parametros.capacidad)+' kWh al '+b.parametros.inicial+' %',20,34,24,'#a5bfc7')
      const x0=90,x1=850,y0=246,y1=60,C=Math.max(a.parametros.capacidad,b.parametros.capacidad),X=h=>x0+(x1-x0)*h/72,Y=e=>y0-(y0-y1)*e/C;g.lineWidth=1.5
      for(const p of [0,50,100]){g.strokeStyle='#24434f';g.beginPath();g.moveTo(x0,Y(C*p/100));g.lineTo(x1,Y(C*p/100));g.stroke();tx(p+' %',16,Y(C*p/100)+7,20,'#a5bfc7')}for(const h of [0,24,48,72])tx(h+' h',X(h)-12,276,20,'#a5bfc7')
      if(U){const u=Y(b.parametros.capacidad*U/100);g.strokeStyle='#ffb454';g.setLineDash([10,8]);g.beginPath();g.moveTo(x0,u);g.lineTo(x1,u);g.stroke();g.setLineDash([])}
      ;(hay?[a,b]:[a]).forEach((r,i)=>{g.strokeStyle=CO[i];g.lineWidth=4;g.beginPath();g.moveTo(X(0),Y(r.serie[0].bateria0_kWh));for(const s of r.serie){if(s.hora>=tope)break;const f=Math.min(1,tope-s.hora);g.lineTo(X(s.hora+f),Y(s.bateria0_kWh+(s.bateria_kWh-s.bateria0_kWh)*f))}g.stroke()});g.strokeStyle='#fff';g.lineWidth=2;g.beginPath();g.moveTo(X(hora),y1);g.lineTo(X(hora),y0);g.stroke()
      tx('Han pasado '+Math.floor(hora)+' h'+(l.recorta?' · reserva activa':''),890,76,26,'#fff',650);(hay?[[N[0],a],[N[1],b]]:[[N[0],a]]).forEach(([t,r],i)=>{const y=114+i*80;g.fillStyle=CO[i];g.fillRect(890,y-14,24,6);tx(t,924,y-4,22,'#a5bfc7',600);const di=h=>h!==null&&h<=hora?'hasta las '+h+' h':fin?h===null?'aguanta los tres días':'hasta las '+h+' h':'funciona';tx('Imprescindible '+di(r.primeraImprescindible),924,y+21,21,'#fff',600);tx('Resto '+di(primeraResto(r)),924,y+45,21,'#fff',600)});tx('Simulación con supuestos, sin validar',890,280,18,'#a5bfc7');tex.needsUpdate=true
    }
    // Cien casas: solo se sabe cuánto dura lo imprescindible en la casa de en medio. La batería y el resto quedan sin dibujar.
    function pintarCasas(h,[a,c]){
      const W=1400,tx=(s,x,y,t,k='#e9f2f4',p=500)=>{g.fillStyle=k;g.font=p+' '+t+'px system-ui,sans-serif';g.fillText(s,x,y)},di=x=>h>=x&&x<72?'sin luz a las '+Math.round(x)+' h':h>71.9?'aguanta los tres días':'funciona';g.fillStyle='#071c26';g.fillRect(0,0,W,290);tx('Cien casas medidas, corte simulado · la casa de en medio',20,42,28,'#a5bfc7');tx('Han pasado '+Math.floor(h+.001)+' h',1080,42,28,'#fff',650)
      ;[['Lo que has elegido',a,'#3987e5'],['Un 40 % y sin preparar nada',c,'#d95926']].forEach(([n,x,k],i)=>{const y=86+i*92;tx(n+': '+di(x),20,y+20,28,'#fff',600);g.fillStyle='#173642';g.fillRect(20,y+32,1360,26);g.fillStyle=k;g.fillRect(20,y+32,1360*Math.min(h,x)/72,26)});tx('No se muestra la batería ni el resto: aquí no se han calculado.',20,278,22,'#a5bfc7');tex.needsUpdate=true
    }
    // Apagón real medido en otra instalación: la columna enseña la carga medida y nada más.
    function pintarReal(h,q){
      const tx=(s,x,y,t,k='#e9f2f4',p=500)=>{g.fillStyle=k;g.font=p+' '+t+'px system-ui,sans-serif';g.fillText(s,x,y)};g.fillStyle='#071c26';g.fillRect(0,0,1400,290);tx('Apagón real en Myanmar · instalación de 50 kW, no esta casa',20,42,28,'#a5bfc7');tx(q.tiempo(h),1060,42,28,'#fff',650)
      ;[['Medido',q.medido(h),'#3987e5'],['Génesis',q.previsto(h),'#d95926']].forEach(([n,x,k],i)=>{const y=86+i*92;tx(n+': batería al '+Math.round(x)+' %',20,y+20,28,'#fff',600);g.fillStyle='#173642';g.fillRect(20,y+32,1360,26);g.fillStyle=k;g.fillRect(20,y+32,1360*x/100,26)});tx('Los cuartos no se encienden: no se midió qué aparatos funcionaban.',20,278,22,'#a5bfc7');tex.needsUpdate=true
    }
    // Mi ciudad: cien cortes, uno por cuadro. Ni batería ni cuartos, porque no hay una serie por horas.
    function pintarCortes(f,q){
      const tx=(s,x,y,t,k='#e9f2f4',p=500)=>{g.fillStyle=k;g.font=p+' '+t+'px system-ui,sans-serif';g.fillText(s,x,y)},n=Math.floor(f*100+1e-6),si=Math.round(q.pasa);g.fillStyle='#071c26';g.fillRect(0,0,1400,290);tx('Cien cortes de dos semanas en invierno · '+q.nombre+', '+q.elegido,20,42,28,'#a5bfc7')
      for(let i=0;i<100;i++){const x=20+(i%25)*33,y=64+Math.floor(i/25)*46,va=Math.floor((i+1)*si/100)>Math.floor(i*si/100);g.fillStyle=i>=n?'#173642':va?'#3f93d8':'#d95926';g.fillRect(x,y,28,40);if(i<n&&!va){g.fillStyle='#071c26';g.fillRect(x+5,y+18,18,4)}}
      const van=Array.from({length:n},(_,i)=>Math.floor((i+1)*si/100)>Math.floor(i*si/100)).filter(Boolean).length;tx('Los pasa: '+van,900,118,44,'#fff',700);tx('Se queda sin luz: '+(n-van),900,176,34,'#ffb199',650);tx('El orden de los cuadros es de dibujo.',900,228,22,'#a5bfc7');tx('Simulado con sol de satélite y un consumo de 2 kWh al día, sin calefacción.',20,278,22,'#a5bfc7');tex.needsUpdate=true
    }
    function actualizar(t,cerca){
      if(ajeno?.cortes){hora=ajeno.hora;ahora=null;if(!cerca||t-ultimo<.1&&t>=ultimo)return;ultimo=t;celdas.forEach(c=>c.material.color.set('#33444d'));marca.visible=false;cuartos.forEach(f=>f.forEach(c=>c.material.color.copy(noche)));for(const p of pilotos)p.material.color.set('#24343c');pintarCortes(hora/72,ajeno.cortes);return}
      if(ajeno?.real){const q=ajeno.real;hora=ajeno.hora/72*q.fin;ahora=null;if(!cerca||t-ultimo<.1&&t>=ultimo)return;ultimo=t;const n=q.medido(hora)/100*celdas.length;celdas.forEach((c,i)=>c.material.color.set(i<n?'#7fd6c0':'#1b2a33'));marca.visible=false;cuartos.forEach(f=>f.forEach(c=>c.material.color.copy(noche)));for(const p of pilotos)p.material.color.set('#24343c');pintarReal(hora,q);return}
      if(ajeno?.duran){hora=Math.min(72,ajeno.hora);ahora=null;if(!cerca||t-ultimo<.1&&t>=ultimo)return;ultimo=t;const va=hora<ajeno.duran[0]||ajeno.duran[0]>=72;celdas.forEach(c=>c.material.color.set('#33444d'));marca.visible=false;cuartos.forEach((fila,i)=>fila.forEach(q=>q.material.color.copy(i?noche:va?calido:noche)));pilotos[0].material.color.set(va?'#5fe3ba':'#24343c');pilotos[1].material.color.set('#0b1216');pintarCasas(hora,ajeno.duran);return}
      if(visto!==version){visto=version;t0=t;ultimo=-1}const o=ajeno;hora=o?Math.min(71.999,o.hora):Math.min(71.999,((t-t0)*PASO)%(72+10));const a=o?o.control:correr({umbral:0}),b=o?o.resultado:correr(),U=b.parametros.umbral,l=ahora=lectura(b,hora);if(!cerca||t-ultimo<.2&&t>=ultimo)return;ultimo=t
      const f=l.bateria/b.parametros.capacidad,n=Math.ceil(f*N-1e-9);celdas.forEach((c,i)=>c.material.color.set(i<n?(i+1)/N<=U/100?'#ffb454':'#5fe3ba':'#33444d'));marca.visible=U>0;marca.position.y=.175+N*.142*U/100
      cuartos.forEach((fila,i)=>fila.forEach(q=>q.material.color.copy(noche).lerp(calido,i?l.resto:l.imprescindible)));pilotos[0].material.color.set(l.imprescindible>0?'#5fe3ba':'#24343c');pilotos[1].material.color.set(l.resto>.02?'#3f93d8':'#0b1216');pintar(a,b,l,o)
    }
    return {grupo,actualizar,get lectura(){return ahora},get hora(){return hora}}
  }

  function montar(caja){
    const el=(t,a={},...h)=>{const e=document.createElement(t);for(const k in a)k.startsWith('on')?e[k]=a[k]:e.setAttribute(k,a[k]);e.append(...h);return e},salida=el('div',{'aria-live':'polite'}),lista=el('select',{name:'casoReserva'},...ApagonGenesis.CASOS.map(c=>{const o=el('option',{value:c.id},c.nombre);o.selected=c.id===caso;return o}))
    const campo=(k,texto,escala)=>{const [,,a,b,p]=ApagonGenesis.CAMPOS[k],s=el('output',{}),i=el('input',{type:'range',name:k,min:a*escala,max:b*escala,step:p*escala});i.value=datos[k]*escala;s.textContent=i.value+' %';i.oninput=()=>{s.textContent=i.value+' %';poner({[k]:i.valueAsNumber/escala});pintar()};return el('label',{},texto+' ',s,i)}
    lista.onchange=()=>{poner({caso:lista.value});pintar()}
    function pintar(){const a=correr({umbral:0}),b=correr();salida.replaceChildren(el('div',{class:'tabla'},el('table',{},el('tr',{},el('th',{},'En tres días'),el('th',{},'Sin reserva'),el('th',{},'Con '+datos.umbral+' %')),...METRICAS.map(([n,f])=>el('tr',{},el('td',{},n),el('td',{},f(a)),el('td',{},f(b)))))),el('p',{},aviso(a,b)))}
    const bajar=()=>{const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(correr(),null,1)],{type:'application/json'})),download:'genesis-apagon-reserva-'+caso+'.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
    caja.append(el('p',{},'Se va la luz y no sabes cuánto durará. ¿Cuánta batería guardas para la nevera, una luz y el router? La casa de la sala enseña qué se apaga y cuándo.'),el('div',{class:'dosColumnas'},el('div',{},el('label',{},'Sol de esos días ',lista),campo('umbral','Reserva para lo imprescindible',1),campo('inicial','Batería al empezar',1),campo('imprescindible','Parte del consumo que es imprescindible',100),el('p',{class:'fila'},el('button',{onclick:bajar},'Exportar la serie'))),salida),
      el('p',{class:'fino'},'Simulación por horas con supuestos, sin validar. Batería de '+num(ApagonGenesis.BASE.capacidad)+' kWh y 25 m² de paneles, con el sol de un año típico a 45° N. Los aparatos dibujados son ejemplos: el cálculo solo reparte el consumo en dos grupos. Ninguna reserva es la mejor para todos: guardar más para unos aparatos es quitárselo a otros.'));pintar();return {desmontar(){caja.replaceChildren()}}
  }
  return {crear,montar,mostrar,correr,poner,siguiente,lectura,aviso,primeraResto,METRICAS,LUGAR,PUESTOS,UMBRALES,CARGAS,obstaculos,get datos(){return {...datos,caso}}}
})()
if(typeof module!=='undefined')module.exports=Reserva
