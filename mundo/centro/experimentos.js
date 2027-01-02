'use strict'
// Experimentos para cualquiera: pregunta, predicción propia, ensayo en la escena, resultado y cuaderno. Todo vive en el cajón, junto al mundo.
// No calcula ciencia: pide cada resultado a Catalogo y mueve la escena con lo que devuelve.
const Experimentos=(()=>{
  const $=id=>document.getElementById(id),CLAVE='genesis.experimentos.v1',TOPE=80,DURA=14,DURA_QUIETO=5,COLOR=['','#3987e5','#d95926']
  const num=(v,d=0)=>v.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}),NS='http'+'://www.w3.org/2000/svg'
  const el=(t,a={},...h)=>{const e=document.createElement(t);for(const k in a)if(a[k]!==undefined&&a[k]!==false)k.startsWith('on')?e[k]=a[k]:e.setAttribute(k,a[k]===true?'':a[k]);e.append(...h.filter(x=>x!==null&&x!==undefined));return e}
  const sv=(t,a,...h)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);e.append(...h);return e}
  const raiz=$('ensayo');let escena=null,abierto=false,f=null,v={},apuesta=null,paso='catalogo',r=null,anterior=null,avance=0,pausa=false,ultimo=0,trazo=null,vivos=null
  const filtros={texto:'',tema:'',clase:'',estado:''}
  // --- Cuaderno local. Se guarda todo lo que se ejecuta, también lo que sale mal.
  const leer=()=>{try{const l=JSON.parse(localStorage.getItem(CLAVE)||'[]');return Array.isArray(l)?l.filter(x=>x&&typeof x.pregunta==='string'):[]}catch{return []}}
  let guarda=true;const escribir=l=>{try{localStorage.setItem(CLAVE,JSON.stringify(l.slice(-TOPE)));guarda=true}catch{guarda=false}}
  const bajar=()=>{const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify({contrato:'genesis.experimentos/v1',nota:'Ensayos ejecutados en este navegador. Las preguntas propias son hipótesis sin comprobar.',registros:leer()},null,1)],{type:'application/json'})),download:'genesis-mis-experimentos.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}

  // --- Gráfico: un eje por magnitud, unidades visibles y los mismos colores siempre. Este ensayo, azul; la comparación, naranja a trazos.
  const valorEn=(p,x)=>{if(!p.length||x<p[0][0]-1e-6||x>p.at(-1)[0]+1e-6)return null;let i=p.findIndex(q=>q[0]>=x-1e-9);if(i<1)i=Math.min(1,p.length-1);const a=p[i-1]||p[0],b=p[i];return b[0]===a[0]?b[1]:a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,(x-a[0])/(b[0]-a[0])))}
  const muestra=(serie,discontinua)=>{const s=sv('svg',{width:26,height:10,'aria-hidden':'true'});s.append(sv('line',{x1:1,x2:25,y1:5,y2:5,stroke:COLOR[serie],'stroke-width':3,'stroke-dasharray':discontinua?'7 4':''}));return s}
  function grafico(g,ancho){
    if(g.tipo==='barras'){
      const W=Math.max(240,ancho),F=g.filas.some(q=>q.a!==undefined)?60:48,alto=14+g.filas.length*F,s=sv('svg',{viewBox:'0 0 '+W+' '+alto,width:W,height:alto,role:'img','aria-label':g.filas.map(q=>q.nombre+' '+num(q.valor,g.d)+' '+g.u).join('. ')}),b=g.filas.map((q,i)=>{const y=8+i*F,t=sv('text',{x:0,y:y+12,class:'eje'});t.textContent=q.nombre;const m=sv('path',{fill:COLOR[q.serie]}),n=sv('text',{y:y+33,class:'dato'});s.append(t,m,n);return {q,m,n,y}})
      for(const c of b)if(c.q.a!==undefined){const X=v=>(W-86)*v/g.max,yy=c.y+44;c.r=sv('g',{},sv('line',{x1:X(c.q.de),x2:X(c.q.a),y1:yy,y2:yy,stroke:'#c9d8dd','stroke-width':2}),...[c.q.de,c.q.a].map(v=>sv('line',{x1:X(v),x2:X(v),y1:yy-4,y2:yy+4,stroke:'#c9d8dd','stroke-width':2})));s.append(c.r)}
      const poner=k=>b.forEach(({q,m,n,y,r})=>{const v=g.tope?Math.min(q.valor,g.tope*k):q.valor*k,w=Math.max(.5,(W-86)*v/g.max),e=Math.min(4,w);if(r)r.style.display=k>=1?'':'none';m.setAttribute('d','M0 '+(y+18)+'h'+(w-e)+'q'+e+' 0 '+e+' '+e+'v'+(20-2*e)+'q0 '+e+' -'+e+' '+e+'h-'+(w-e)+'z');n.setAttribute('x',w+8);n.textContent=(g.tope&&v>=g.tope?'más de ':'')+num(v,g.d)+' '+g.u});poner(0);return {nodo:el('div',{class:'grafico'},g.titulo?el('p',{class:'tituloG'},g.titulo):null,s,g.nota?el('p',{class:'fino'},g.nota):null),poner}
    }
    const W=Math.max(250,ancho),H=innerHeight<520?158:196,x0=38,x1=W-10,y0=H-36,y1=12,X=x=>x0+(x1-x0)*(x-g.x.min)/(g.x.max-g.x.min),Y=y=>y0-(y0-y1)*(y-g.y.min)/(g.y.max-g.y.min),id='c'+Math.random().toString(36).slice(2),s=sv('svg',{viewBox:'0 0 '+W+' '+H,width:W,height:H,role:'img','aria-label':g.y.titulo+' según '+g.x.titulo.toLowerCase()+'. Los valores están en la tabla.'})
    const tx=(t,a)=>{const e=sv('text',{class:'eje',...a});e.textContent=t;return e}
    for(const z of g.zonas||[])s.append(sv('rect',{x:X(z.de),y:y1,width:X(z.a)-X(z.de),height:y0-y1,fill:'#081a24'}),tx(z.texto,{x:(X(z.de)+X(z.a))/2,y:y1+13,'text-anchor':'middle'}))
    for(const m of g.y.marcas)s.append(sv('line',{x1:x0,x2:x1,y1:Y(m),y2:Y(m),class:'rejillaG'}),tx(num(m,m%1?1:0),{x:x0-5,y:Y(m)+4,'text-anchor':'end'}))
    let u=-99;for(const m of g.x.marcas){const t=g.x.f(m),w=t.length*6.6;if(X(m)-w/2<u+5)continue;const c=Math.min(X(m),W-w/2-1);u=c+w/2;s.append(tx(t,{x:c,y:y0+15,'text-anchor':'middle'}))}
    s.append(tx(g.x.titulo,{x:(x0+x1)/2,y:H-4,'text-anchor':'middle'}))
    const ventana=sv('rect',{x:x0,y:y1-2,width:0,height:y0-y1+4}),capa=sv('g',{'clip-path':'url(#'+id+')'});s.append(sv('defs',{},sv('clipPath',{id},ventana)))
    for(const q of g.series)capa.append(sv('path',{d:q.puntos.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join(''),fill:'none',stroke:COLOR[q.serie],'stroke-width':q.serie===1?3:2.5,'stroke-dasharray':q.serie===2?'7 4':'','stroke-linejoin':'round'}))
    if(g.horizontal)s.append(sv('line',{x1:x0,x2:x1,y1:Y(g.horizontal.y),y2:Y(g.horizontal.y),class:'guia'}),tx(g.horizontal.texto,{x:x1,y:Y(g.horizontal.y)-5,'text-anchor':'end',class:'eje nota'}))
    s.append(capa);let marca=null;if(g.vertical){const x=X(g.vertical.x),der=x>(x0+x1)/2;marca=sv('g',{},sv('line',{x1:x,x2:x,y1,y2:y0,class:'guia'}),tx(g.vertical.texto,{x:x+(der?-5:5),y:y1+10,'text-anchor':der?'end':'start',class:'eje nota'}));s.append(marca)}
    const cursor=sv('line',{x1:x0,x2:x0,y1,y2:y0,class:'cursorG'}),puntos=g.series.map(q=>sv('circle',{r:5,fill:COLOR[q.serie],class:'puntoG'}));s.append(cursor,...puntos)
    const lee=el('output',{class:'lectura1'}),leyenda=el('p',{class:'leyenda'},...g.series.map(q=>el('span',{},muestra(q.serie,q.serie===2),q.nombre)));let ahora=0,quieto=null
    function marcar(x,dice){cursor.setAttribute('x1',X(x));cursor.setAttribute('x2',X(x));g.series.forEach((q,i)=>{const y=valorEn(q.puntos,x),c=puntos[i],ve=y!==null&&y>=g.y.min-1e-6&&y<=g.y.max+1e-6;c.style.display=ve?'':'none';if(ve){c.setAttribute('cx',X(x));c.setAttribute('cy',Y(y))}});lee.textContent=dice?g.x.f(x)+(g.x.u?' '+g.x.u:'')+' → '+g.series.map(q=>{const y=valorEn(q.puntos,x);return q.nombre+': '+(y===null?'—':num(y,g.y.d)+' '+g.y.u)}).join(' · '):''}
    const poner=k=>{ahora=k*g.hasta;ventana.setAttribute('width',Math.max(0,X(k>=1?g.x.max:g.x.min+ahora)-x0));if(marca)marca.style.display=k>=1||g.vertical.x<=ahora?'':'none';if(quieto===null)marcar(Math.min(ahora,g.x.max),false)}
    const mover=e=>{const b=s.getBoundingClientRect(),x=g.x.min+((e.clientX-b.left)*W/b.width-x0)/(x1-x0)*(g.x.max-g.x.min);quieto=Math.max(g.x.min,Math.min(avance>=1?g.x.max:ahora,x));marcar(quieto,true)};s.addEventListener('pointermove',mover);s.addEventListener('pointerdown',mover);s.addEventListener('pointerleave',()=>{quieto=null;marcar(ahora,false)})
    poner(0);return {nodo:el('div',{class:'grafico'},el('p',{class:'tituloG'},g.y.titulo),leyenda,s,lee),poner}
  }
  function tabla(g){
    if(g.tipo==='barras')return null;const xs=Array.from({length:9},(_,i)=>g.x.min+(g.x.max-g.x.min)*i/8)
    return el('details',{},el('summary',{},'Ver los números del gráfico'),el('div',{class:'tabla'},el('table',{},el('tr',{},el('th',{},g.x.titulo),...g.series.map(q=>el('th',{},q.nombre+(g.y.u?', '+g.y.u:'')))),...xs.map(x=>el('tr',{},el('td',{},g.x.f(x)),...g.series.map(q=>{const y=valorEn(q.puntos,x);return el('td',{},y===null?'—':num(y,g.y.d))}))))))
  }
  // --- Piezas comunes.
  const cabeza=(atras,alAtras)=>el('div',{class:'cabezaE'},atras?el('button',{onclick:alAtras},'‹ '+atras):el('button',{id:'miCuaderno',onclick:cuaderno},'Mi cuaderno'+(n=>n?' ('+n+')':'')(leer().length)),el('button',{id:'salirEnsayo',onclick:salir},'Volver al mundo'))
  const sello=q=>el('span',{class:'sello '+q.clase},/medid.*simulad|sin comprobar/.test(q.evidencia)?q.evidencia[0].toUpperCase()+q.evidencia.slice(1):Catalogo.EVIDENCIA[q.clase]),pie=(...b)=>el('div',{class:'pieE'},...b),pintar=(...n)=>{raiz.replaceChildren(...n.filter(Boolean));raiz.parentElement.scrollTop=0}
  const elegido=(c,x)=>c.tipo==='opciones'?(typeof c.opciones==='function'?c.opciones():c.opciones).find(o=>o.valor===x)?.texto:num(x,x%1?1:0)+(c.unidad==='%'?' %':' '+c.unidad)
  const cifra=n=>n.valor===null||n.sinFallo?'No llega a faltar':num(n.valor,n.d??(n.valor%1&&Math.abs(n.valor)<100?1:0))+(n.unidad==='°'?'°':' '+n.unidad)

  const partida=n=>{const t=cifra(n),i=t.search(/[ °]/);return n.valor===null||n.sinFallo||i<0?[t]:[t.slice(0,i),el('span',{},t.slice(i))]}
  // Lista, cuaderno y preguntas abiertas no mueven la escena: se devuelve a como estaba.
  const suelta=()=>{const habia=f&&paso!=='catalogo'&&paso!=='cuaderno'&&paso!=='abierta';f=r=trazo=vivos=null;if(habia)escena.salir(true,false)}
  function catalogo(){
    suelta();paso='catalogo';const lista=el('div',{class:'lista'}),cuantas=el('p',{class:'fino',role:'status'})
    const pone=(k,t,l)=>{const s=el('select',{name:k,onchange:()=>{filtros[k]=s.value;dibuja()}},el('option',{value:''},'Todo'),...l.map(([a,b])=>el('option',{value:a},b)));s.value=filtros[k];return el('label',{},t,s)}
    const busca=el('input',{type:'search',name:'busca','aria-label':'Buscar una pregunta',placeholder:'Buscar: luz, termo, Luna…',oninput:()=>{filtros.texto=busca.value;dibuja()}});busca.value=filtros.texto
    function dibuja(){const l=Catalogo.buscar(filtros);cuantas.textContent=l.length?l.length+(l.length===1?' pregunta':' preguntas'):'Ninguna pregunta coincide. Puedes apuntar la tuya en el cuaderno.';lista.replaceChildren(...l.map(q=>el('button',{class:'ficha','data-ensayo-id':q.id,onclick:()=>abrir(q.id)},el('b',{},q.pregunta),el('span',{},q.importa),el('span',{class:'pies'},sello(q),q.estado==='listo'?null:el('span',{class:'sello '+q.estado},Catalogo.ESTADOS[q.estado])))))}
    pintar(cabeza(),el('h1',{},'¿Qué quieres saber?'),el('p',{class:'entrada'},'Elige una pregunta, di qué crees que pasará y míralo.'),busca,el('details',{open:!!(filtros.tema||filtros.clase||filtros.estado)},el('summary',{},'Filtrar'),el('div',{class:'filtros'},pone('tema','Tema',Catalogo.temas.map(t=>[t,t])),pone('clase','Cómo se sabe',Object.entries(Catalogo.EVIDENCIA)),pone('estado','Estado',Object.entries(Catalogo.ESTADOS)))),cuantas,lista);dibuja()
  }
  function abrir(id){
    const q=Catalogo.una(id);if(!abierto)entrar();if(q.mesa){salir(true);escena.sala(q.sala);return}
    if(q.estado==='abierto'){suelta();f=q;return pendiente()}f=q;v=Catalogo.inicio(q);anterior=null;elegir();escena.preparar(f.correr(v));escena.avanzar(0)
  }
  function elegir(){
    paso='elegir';r=trazo=vivos=null;apuesta=null;avance=0;pausa=false;const A=f.apuesta,pregunta=el('p',{class:'apuestaP'}),dice=el('output',{},'Sin predicción'),empezar=el('button',{class:'principal grande',id:'empezarEnsayo',onclick:()=>correr()},'Empezar sin predecir')
    const texto=()=>{pregunta.textContent=typeof A.texto==='function'?A.texto(v):A.texto},apuesto=x=>{apuesta=x;empezar.textContent='Empezar';if(A.tipo==='numero')dice.textContent=num(x,x%1?A.d||1:0)+' '+A.unidad},cambia=()=>{texto();escena.preparar(f.correr(v));escena.avanzar(0)}
    const controles=f.controles.map(c=>{
      if(c.tipo==='opciones'){const l=typeof c.opciones==='function'?c.opciones():c.opciones,s=el('select',{name:c.clave,onchange:()=>{v[c.clave]=s.value;cambia()}},...l.map(o=>el('option',{value:o.valor},o.texto)));s.value=v[c.clave];return el('label',{},c.etiqueta,s)}
      const o=el('output',{},elegido(c,v[c.clave])),i=el('input',{type:'range',name:c.clave,min:c.min,max:c.max,step:c.paso}),pon=x=>{v[c.clave]=x;i.value=x;o.textContent=elegido(c,x)};i.value=v[c.clave];i.oninput=()=>pon(i.valueAsNumber);i.onchange=cambia
      return el('div',{},el('label',{},c.etiqueta+' ',o,i),c.referencias?el('div',{class:'refs','aria-label':'Valores medidos'},...c.referencias.map(q=>el('button',{onclick:()=>{pon(q.valor);cambia()}},q.texto+': '+elegido(c,q.valor)))):null)})
    const bet=A.tipo==='opciones'?el('div',{class:'refs',role:'radiogroup'},...A.opciones.map(([x,t])=>el('button',{role:'radio','aria-checked':'false','data-apuesta':x,onclick:e=>{apuesto(x);for(const b of e.target.parentElement.children)b.setAttribute('aria-checked',b===e.target)}},t))):(()=>{const i=el('input',{type:'range',name:'apuesta',min:A.min,max:A.max,step:A.paso,'aria-label':'Mi predicción'});i.value=A.inicio;i.oninput=()=>apuesto(i.valueAsNumber);i.onpointerup=()=>apuesto(i.valueAsNumber);return el('label',{},'Mi predicción ',dice,i)})()
    texto();pintar(cabeza('Preguntas',catalogo),el('h1',{},f.pregunta),el('p',{class:'entrada'},f.importa),el('p',{},sello(f)),anterior?el('p',{class:'aviso'},el('b',{},'Antes'),anterior.r.frase):null,el('h2',{},'Así empieza'),...controles,el('h2',{},'¿Qué crees que pasará?'),pregunta,bet,pie(empezar))
  }
  function correr(){
    r=f.correr(v);paso='corre';avance=0;pausa=false;ultimo=0;vivos=el('div',{class:'vivos'});const ancho=raiz.clientWidth-2;trazo=r.grafico?grafico(r.grafico,ancho):null
    const pausar=el('button',{id:'pausarEnsayo',onclick:alternar},'Pausar');pintar(cabeza('Preguntas',catalogo),el('h1',{class:'menor'},f.pregunta),vivos,trazo?.nodo,r.nota?el('p',{class:'fino',id:'notaEnsayo'},r.nota):null,pie(pausar,el('button',{class:'principal',id:'alResultado',onclick:()=>acabar()},'Ver el resultado')))
    escena.preparar(r);escena.avanzar(0);escena.pausar(false);refrescar(true);if(!r.grafico)acabar()
  }
  function refrescar(ya){
    if(!r)return;const t=performance.now();if(!ya&&t-ultimo<90)return;ultimo=t;trazo?.poner(avance);const d=r.instante(avance);escena.tablero(d)
    if(vivos?.isConnected){while(vivos.children.length<d.length)vivos.append(el('div',{},el('small'),el('b')));d.forEach(([a,b,c=''],i)=>{const [x,y]=vivos.children[i].children;if(x.textContent!==a)x.textContent=a;if(y.textContent!==b)y.textContent=b;if(y.className!==c)y.className=c})}
  }
  function acabar(){
    avance=1;paso='resultado';escena.avanzar(1);escena.acabar();const j=Catalogo.juzgar(f,r,v,apuesta),F=f.fuente,V=f.veredictos,T=r.tabla||f.tabla?.(),ancho=raiz.clientWidth-2
    const reg={cuando:new Date().toISOString(),ficha:f.id,pregunta:f.pregunta,valores:Object.fromEntries(f.controles.map(c=>[c.etiqueta,elegido(c,v[c.clave])])),apuesta:apuesta===null?null:f.apuesta.tipo==='opciones'?f.apuesta.opciones.find(o=>o[0]===apuesta)[1]:num(apuesta,apuesta%1?1:0)+' '+f.apuesta.unidad,juicio:j?.texto||null,frase:r.frase,numeros:r.numeros.map(n=>({etiqueta:n.etiqueta,valor:n.valor,unidad:n.unidad})),comparacion:r.comparacion,evidencia:f.evidencia,limite:f.limite};escribir([...leer(),reg])
    trazo=r.grafico?grafico(r.grafico,ancho):null
    const todo=[f.pregunta,f.importa,r.frase,r.comparacion,...r.numeros.map(n=>n.etiqueta+' '+n.unidad),r.grafico?.y?.titulo||'',f.evidencia,f.limite,f.incertidumbre].join(' '),voc=Catalogo.palabras(todo),enlace=F.doi?'https://doi.org/'+F.doi:F.url
    const lado=anterior?el('div',{},el('h2',{},'Antes y ahora'),el('div',{class:'tabla'},el('table',{id:'antesAhora'},el('tr',{},el('th',{}),el('th',{},'Antes'),el('th',{},'Ahora')),...f.controles.map(c=>[c.etiqueta,elegido(c,anterior.v[c.clave]),elegido(c,v[c.clave])]).filter(x=>x[1]!==x[2]).map(x=>el('tr',{class:'cambia'},...x.map(t=>el('td',{},t)))),...[...new Set([...anterior.r.numeros,...r.numeros].map(n=>n.etiqueta))].map(e=>{const a=anterior.r.numeros.find(n=>n.etiqueta===e),b=r.numeros.find(n=>n.etiqueta===e);return el('tr',{},el('td',{},e),el('td',{},a?cifra(a):'—'),el('td',{},b?cifra(b):'—'))})))):null
    pintar(cabeza('Preguntas',catalogo),el('p',{class:'entrada preguntaR'},f.pregunta),el('h1',{class:'frase',id:'fraseEnsayo',role:'status'},r.frase),r.numeros.length?el('div',{class:'numeros'},...r.numeros.slice(0,2).map(n=>el('div',{},el('b',{},...partida(n)),el('small',{},n.etiqueta)))):null,j?el('p',{class:'aviso '+(j.real===null?'':j.acierta?'bien':''),id:'juicio'},el('b',{},'Tu predicción'),j.texto):null,el('p',{},r.comparacion),trazo?.nodo,r.grafico?tabla(r.grafico):null,lado,
      T?el('div',{},el('h2',{},T.titulo),el('div',{class:'tabla'},el('table',{},el('tr',{},...T.cabeza.map(t=>el('th',{},t))),...T.filas.map(q=>el('tr',{},...q.map(t=>el('td',{},t))))))):null,
      el('p',{class:'fino'},el('b',{},'No lo olvides. '),f.limite),
      el('details',{id:'comoSeSabe'},el('summary',{},'Cómo se sabe'),el('p',{},sello(f)),el('p',{},el('b',{},'Se compara con: '),f.control+'.'),el('p',{},el('b',{},'Cuánto puede fallar: '),f.incertidumbre),V?el('p',{},el('b',{},'Predicciones escritas antes de mirar: '),'se cumplen '+V.seCumplen.length+' y fallan '+V.fallan.length+(V.sinVeredicto?.length?'. Sin veredicto, '+V.sinVeredicto.length:'')+'.'):el('p',{},'No hay un contraste con datos de fuera para esta pregunta.'),el('p',{},el('b',{},'Fuente: '),enlace?el('a',{href:enlace,target:'_blank',rel:'noopener noreferrer'},F.titulo):F.titulo,...(F.otros||[]).flatMap(x=>[' y ',el('a',{href:/^http/.test(x)?x:'https://doi.org/'+x,target:'_blank',rel:'noopener noreferrer'},'segunda fuente')]),F.licencia?', '+F.licencia:'','.'),el('p',{class:'fino'},'Método: '+f.protocolo),f.sala?el('button',{onclick:()=>{const s=f.sala;salir(true);escena.sala(s)}},'Abrir la mesa completa'):null),
      voc.length?el('details',{id:'palabras'},el('summary',{},'Qué significan las palabras'),el('dl',{},...voc.flatMap(([a,b])=>[el('dt',{},a),el('dd',{},b)]))):null,
      el('p',{class:'fino'},guarda?'Guardado en tu cuaderno, en este navegador.':'Este navegador no deja guardar el cuaderno.'),
      pie(el('button',{id:'otraVez',onclick:()=>{const a=apuesta;correr();apuesta=a}},'Ver otra vez'),el('button',{class:'principal',id:'repetirEnsayo',onclick:()=>{anterior={v:{...v},r};elegir()}},'Cambiar algo y repetir')));refrescar(true);escena.avisar(r.frase)
  }
  function pendiente(){paso='abierta';const F=f.fuente;pintar(cabeza('Preguntas',catalogo),el('h1',{},f.pregunta),el('p',{class:'entrada'},f.importa),el('p',{class:'aviso'},el('b',{},'Sin respuesta todavía'),f.respuesta),el('h2',{},'Por qué'),el('p',{},f.porque),el('h2',{},'Qué falta'),el('p',{},f.falta),el('details',{},el('summary',{},'Cómo se sabe'),el('p',{},el('b',{},'Fuente: '),el('a',{href:'https://doi.org/'+F.doi,target:'_blank',rel:'noopener noreferrer'},F.titulo),', '+F.licencia+'.'),el('p',{class:'fino'},'Método: '+f.protocolo)),pie(el('button',{class:'principal',onclick:catalogo},'Ver otras preguntas')))}
  function cuaderno(){
    suelta();paso='cuaderno';const l=leer(),t=el('input',{type:'text',name:'hipotesis',maxlength:200,placeholder:'¿Y si…?'}),borrar=el('button',{onclick:()=>{if(borrar.dataset.ya){escribir([]);cuaderno()}else{borrar.dataset.ya=1;borrar.textContent='Pulsa otra vez para borrar todo'}}},'Borrar el cuaderno')
    pintar(cabeza('Preguntas',catalogo),el('h1',{},'Mi cuaderno'),el('p',{class:'entrada'},'Está solo en este navegador. Guarda todos los ensayos, también los que no salen como esperabas.'),el('label',{},'Una pregunta mía',t),el('button',{class:'ancha',id:'apuntar',onclick:()=>{const x=t.value.trim();if(!x)return t.focus();escribir([...leer(),{tipo:'hipotesis',cuando:new Date().toISOString(),pregunta:x,estado:'Sin comprobar'}]);cuaderno()}},'Apuntarla como hipótesis'),
      l.length?el('ol',{class:'cuaderno'},...[...l].reverse().map(x=>el('li',{},el('small',{},new Date(x.cuando).toLocaleString('es-ES',{dateStyle:'short',timeStyle:'short'})),el('b',{},x.pregunta),x.tipo==='hipotesis'?el('span',{class:'sello abierto'},'Hipótesis sin comprobar'):el('span',{},x.frase),x.valores?el('span',{class:'fino'},Object.entries(x.valores).map(([a,b])=>a+': '+b).join(' · ')):null,x.juicio?el('span',{class:'fino'},x.juicio):null))):el('p',{},'Aún no has hecho ningún ensayo.'),
      l.length?pie(borrar,el('button',{class:'principal',id:'exportarCuaderno',onclick:bajar},'Exportar')):null)
  }
  // --- Entrada, salida y reloj.
  function entrar(){if(typeof Equipo!=='undefined')Equipo.cerrar();abierto=true;document.body.classList.add('ensayo');raiz.hidden=false;if(Interfaz.estado==='explorar')Interfaz.modo('experimento')}
  function cerrar(){if(!abierto)return;abierto=false;f=r=trazo=null;paso='catalogo';document.body.classList.remove('ensayo');raiz.hidden=true;raiz.replaceChildren();portada()}
  function salir(seguir){const habia=!!f;cerrar();escena.salir(habia,seguir===true)}
  function alternar(){if(paso==='resultado'){const a=apuesta;correr();apuesta=a;return}if(paso==='elegir')return correr();if(paso!=='corre')return;pausa=!pausa;escena.pausar(pausa);if(pausa)refrescar(true);const b=$('pausarEnsayo');if(b)b.textContent=pausa?'Seguir':'Pausar'}
  function ir(k){if(!r)return;avance=Math.max(0,Math.min(1,k));escena.avanzar(avance);refrescar(true)}
  // La escena con reloj propio manda sobre el ensayo; si no lo tiene, manda el ensayo.
  function cuadro(dt){
    if(!r||!abierto||paso!=='corre'&&paso!=='resultado')return;const suyo=escena.reloj();if(suyo!==null){avance=suyo;refrescar();if(paso==='corre'&&avance>=1)acabar();return}
    if(paso!=='corre'||pausa)return;avance=Math.min(1,avance+dt/(Interfaz.quieto()?Math.max(DURA_QUIETO,(r.dura||0)/2):r.dura||DURA));escena.avanzar(avance);refrescar();if(avance>=1)acabar()
  }
  // Tres preguntas a la vista mientras nadie haya hecho un ensayo; después, un solo botón.
  function portada(){const n=leer().filter(x=>x.ficha).length,c=$('portada'),b=(id,t)=>el('button',{'data-ensayo':id,onclick:()=>abrir(id)},t);c.replaceChildren(...n?[el('button',{class:'ancha',id:'verExperimentos',onclick:()=>{entrar();catalogo()}},'Experimentos: ¿qué quieres saber?')]:[el('h2',{},'¿Qué quieres saber?'),el('div',{class:'lista'},b('apagon-reserva','¿Cuánto aguanta la luz en un apagón?'),b('termo-real','¿Cuánto tarda en enfriarse un termo?'),b('noche','¿Qué puedo ver esta noche?'),el('button',{class:'principal',id:'verExperimentos',onclick:()=>{entrar();catalogo()}},'Ver todas las preguntas'))])}
  addEventListener('resize',()=>{if(trazo&&r?.grafico){const n=grafico(r.grafico,raiz.clientWidth-2);trazo.nodo.replaceWith(n.nodo);trazo=n;trazo.poner(avance)}})
  return {montar(e){escena=e;portada()},abrir,catalogo(){if(!abierto)entrar();catalogo()},cerrar,salir,cuadro,alternar,ir,CLAVE,get abierto(){return abierto},get activo(){return !!f&&f.estado!=='abierto'},get estado(){return {abierto,paso,ficha:f?.id||null,avance,pausa,valores:{...v},apuesta,frase:r?.frase||null}}}
})()
