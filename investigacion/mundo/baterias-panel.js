'use strict'
// Panel «Baterías reales». Solo dibuja genesis.baterias/v1. Sin datos medidos dice que no hay resultado; no inventa nada.
const PanelBaterias=(()=>{
  const num=(x,d=1)=>x===null||x===undefined?'—':x.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}),pct=(x,d=0)=>x===null||x===undefined?'—':num(100*x,d)+' %'
  const el=(tag,at={},...h)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(at))if(v!==undefined&&v!==false)k.startsWith('on')?e[k]=v:k==='class'?e.className=v:e.setAttribute(k,v===true?'':v);e.append(...h.flat().filter(x=>x!==null&&x!==undefined));return e}
  const svg=(tag,at={},t)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in at)e.setAttribute(k,at[k]);if(t!==undefined)e.textContent=t;return e}
  const CSS=`.muestra{border:2px solid var(--acento,#ffb454);border-radius:9px;padding:10px 12px;color:var(--acento,#ffb454);font-weight:650;margin:8px 0}.graf{position:relative}.graf svg{height:auto;cursor:default}.graf figcaption{margin-bottom:4px}figure{margin:22px 0 0}.leyenda{display:flex;flex-wrap:wrap;gap:4px 18px;font-size:13px;color:var(--suave,#a5bfc7);margin:6px 0}.leyenda svg{width:22px;height:12px;display:inline-block;vertical-align:middle;margin-right:6px}.nota{position:absolute;pointer-events:none;background:#071a23;border:1px solid var(--suave,#a5bfc7);border-radius:7px;padding:6px 9px;font-size:13px;color:#e9f2f4;white-space:pre-line;max-width:230px;z-index:2}.dato{fill:#3987e5;stroke:var(--panel,#102833);stroke-width:2}.dato.duda{fill:var(--panel,#102833);stroke:#3987e5}.serie{fill:none;stroke:#3987e5;stroke-width:2;opacity:.55}.mod{stroke:#d95926;stroke-width:2;stroke-dasharray:6 4;fill:none}.banda{fill:#d95926;opacity:.13}.rej{stroke:var(--linea,#2a4b58)}.zona{fill:transparent}.g:hover .serie,.g:focus .serie{opacity:1;stroke-width:3}.g:focus{outline:none}.g:focus .dato{stroke:#e9f2f4}svg .fuerte{fill:var(--texto,#e9f2f4)}`
  const VER={true:['✓ Se cumple','ok'],false:['✕ No se cumple','no'],null:['Sin datos suficientes','duda']}
  // Ejes comunes. X e Y devuelven la posición; las marcas ya vienen elegidas.
  function lienzo(W,H,{x,y,xs,ys,fx,fy,tx,ty,L=46}){
    const R=24,A=22,B=38,s=svg('svg',{viewBox:'0 0 '+W+' '+H}),X=v=>L+(v-x[0])/(x[1]-x[0])*(W-L-R),Y=v=>H-B-(v-y[0])/(y[1]-y[0])*(H-A-B)
    for(const v of ys)s.append(svg('line',{class:'rej',x1:L,x2:W-R,y1:Y(v),y2:Y(v)}),svg('text',{x:L-7,y:Y(v)+4,'text-anchor':'end'},fy(v)))
    for(const v of xs)s.append(svg('text',{x:X(v),y:H-B+17,'text-anchor':'middle'},fx(v)))
    s.append(svg('text',{x:(L+W-R)/2,y:H-4,'text-anchor':'middle'},tx),svg('text',{x:2,y:12},ty));return {s,X,Y}
  }
  const marcas=(a,b,n=5)=>{const p0=(b-a)/n,e=10**Math.floor(Math.log10(p0)),p=[1,2,5,10].map(k=>k*e).find(k=>k>=p0),l=[];for(let v=Math.ceil(a/p-1e-9)*p;v<=b+p*1e-6;v+=p)l.push(+v.toFixed(8));return l}
  function figura(titulo,frase,s,leyenda,tabla){
    const nota=el('div',{class:'nota',hidden:true}),caja=el('div',{class:'graf'},s,nota);s.setAttribute('role','img');s.setAttribute('aria-label',titulo+'. '+frase)
    const ver=g=>{const a=caja.getBoundingClientRect(),b=g.querySelector('.dato').getBoundingClientRect();nota.textContent=g.dataset.nota;nota.hidden=false;nota.style.left=Math.max(0,Math.min(a.width-nota.offsetWidth,b.left-a.left+12))+'px';nota.style.top=Math.max(0,b.top-a.top-nota.offsetHeight-8)+'px'}
    for(const g of s.querySelectorAll('.g')){g.addEventListener('pointerenter',()=>ver(g));g.addEventListener('pointerleave',()=>nota.hidden=true);g.addEventListener('focus',()=>ver(g));g.addEventListener('blur',()=>nota.hidden=true)}
    return el('figure',{},el('figcaption',{},el('h3',{style:'margin:0'},titulo),el('p',{class:'fino'},frase)),el('div',{class:'leyenda'},leyenda),caja,el('details',{},el('summary',{},'Ver los números'),el('div',{class:'tabla'},el('table',{},el('tr',{},tabla[0].map(t=>el('th',{},t))),tabla.slice(1).map(f=>el('tr',{},f.map(t=>el('td',{},t))))))))
  }
  const clave=(t,...h)=>{const s=svg('svg',{viewBox:'0 0 22 12','aria-hidden':'true'});s.append(...h);return el('span',{},s,t)},punto=(c='dato')=>svg('circle',{class:c,cx:11,cy:6,r:5}),raya=()=>svg('line',{class:'mod',x1:0,x2:22,y1:6,y2:6})
  const grupo=(nota,...h)=>{const g=svg('g',{class:'g',tabindex:0});g.dataset.nota=nota;g.setAttribute('aria-label',nota.replaceAll('\n','. '));g.append(...h);return g},nombre=s=>'Batería '+s.id+' ('+s.quimica+')'
  function capacidad(d,W){
    const l=d.sistemas.filter(s=>s.medido.capacidad.length),t=l.flatMap(s=>s.medido.capacidad.map(c=>[c.anios,c.kWh/s.util_kWh]));if(!t.length)return null
    const x=[0,Math.ceil(Math.max(...t.map(p=>p[0])))],y=[Math.min(.6,Math.floor(Math.min(...t.map(p=>p[1]))*10)/10),Math.max(1.1,Math.ceil(Math.max(...t.map(p=>p[1]))*10)/10)],{s,X,Y}=lienzo(W,300,{x,y,xs:marcas(...x,6),ys:marcas(...y,5),fx:v=>num(v,0),fy:v=>pct(v),tx:'Años desde la instalación',ty:'Capacidad medida / capacidad de catálogo'})
    s.append(svg('line',{class:'mod',x1:X(0),x2:X(x[1]),y1:Y(1),y2:Y(1)}))
    for(const q of l){const p=q.medido.capacidad.map(c=>[X(c.anios),Y(c.kWh/q.util_kWh)]);s.append(grupo(nombre(q)+'\n'+q.medido.capacidad.map(c=>num(c.anios)+' años: '+num(c.kWh,2)+' kWh').join('\n'),svg('path',{class:'serie',d:'M'+p.map(a=>a.map(v=>v.toFixed(1)).join(' ')).join('L')}),...p.map(([a,b])=>svg('circle',{class:'dato',cx:a,cy:b,r:5})),...p.map(([a,b])=>svg('circle',{class:'zona',cx:a,cy:b,r:13}))))}
    return figura('¿Cuánta energía guardan con los años?','Cada línea es una batería. Cada punto, una descarga completa medida.',s,[clave('Medida',punto()),clave('Modelo de Génesis: no envejece',raya())],[['Batería','Catálogo, kWh','Primera prueba, kWh','Última prueba, kWh'],...l.map(q=>{const c=q.medido.capacidad;return [nombre(q),num(q.util_kWh,2),num(c[0].kWh,2)+' a los '+num(c[0].anios)+' años',c.length>1?num(c.at(-1).kWh,2)+' a los '+num(c.at(-1).anios)+' años':'—']})])
  }
  function rendimiento(d,W){
    const L=W<480?84:104;
    const l=d.sistemas.filter(s=>s.medido.rendimiento!==null).sort((a,b)=>b.medido.rendimiento-a.medido.rendimiento);if(!l.length)return null
    const v=l.map(s=>s.medido.rendimiento),x=[Math.min(.8,Math.floor(Math.min(...v)*20)/20),Math.max(1,Math.ceil(Math.max(...v)*20)/20)],H=60+l.length*19,{s,X}=lienzo(W,H,{x,y:[0,1],xs:marcas(...x,5),ys:[],fx:v=>pct(v),fy:String,tx:'Energía que devuelve de la que recibe, en continua',ty:'',L}),m=d.modelo.rendimiento
    s.append(svg('rect',{class:'banda',x:X(m-.05),width:X(m+.05)-X(m-.05),y:12,height:H-50}),svg('line',{class:'mod',x1:X(m),x2:X(m),y1:12,y2:H-38}))
    l.forEach((q,i)=>{const y=22+i*19,r=q.medido.rendimiento;s.append(svg('text',{class:'fuerte',x:0,y:y+4},'Batería '+q.id),svg('line',{class:'rej',x1:L,x2:W-24,y1:y,y2:y}),grupo(nombre(q)+'\n'+pct(r,1)+' en '+q.medido.mesesValidos+' meses'+(q.estimado.sensorDudoso?'\nSensor de corriente dudoso':''),svg('circle',{class:'dato'+(q.estimado.sensorDudoso?' duda':''),cx:X(r),cy:y,r:5}),svg('rect',{class:'zona',x:L,width:W-24-L,y:y-9,height:19})))})
    return figura('¿Cuánta energía devuelven?','Suma de todos los meses con medidas casi completas. No incluye lo que pierde el inversor.',s,[clave('Medida',punto()),clave('Medida con sensor dudoso',punto('dato duda')),clave('Modelo y margen registrado, ±5 puntos',raya())],[['Batería','Devuelve','Meses usados','Sensor'],...l.map(q=>[nombre(q),pct(q.medido.rendimiento,1),q.medido.mesesValidos+' de '+q.medido.meses,q.estimado.sensorDudoso?'dudoso':'coherente'])])
  }
  function autonomia(d,W){
    const l=d.sistemas.flatMap(s=>s.medido.autonomia_h.map((r,i)=>({s,r,m:s.modelo.autonomia_h[i]})));if(!l.length)return null
    const a=[0,Math.ceil(Math.max(...l.flatMap(p=>[p.r,p.m])))],k=marcas(...a,5),{s,X,Y}=lienzo(W,360,{x:a,y:a,xs:k,ys:k,fx:v=>num(v,0),fy:v=>num(v,0)+' h',tx:'Horas que preveía el modelo',ty:'Horas que duró'})
    s.append(svg('path',{class:'banda',d:'M'+[[0,0],[a[1],a[1]/1.1],[a[1],a[1]],[a[1]*.9,a[1]]].map(([x,y])=>X(x)+' '+Y(y)).join('L')+'Z'}),svg('line',{class:'mod',x1:X(0),y1:Y(0),x2:X(a[1]),y2:Y(a[1])}))
    for(const p of l)s.append(grupo(nombre(p.s)+'\nPrevisto: '+num(p.m)+' h\nReal: '+num(p.r)+' h\nError: '+pct(p.m/p.r-1),svg('circle',{class:'dato',cx:X(p.m),cy:Y(p.r),r:5}),svg('circle',{class:'zona',cx:X(p.m),cy:Y(p.r),r:12})))
    return figura('¿Duran lo que dice el modelo?','Previsión hecha con la primera prueba de cada batería. Por debajo de la línea, duró menos de lo previsto.',s,[clave('Medida',punto()),clave('Modelo y margen de ±10 %',raya())],[['Batería','Previsto, h','Real, h','Error'],...l.map(p=>[nombre(p.s),num(p.m),num(p.r),pct(p.m/p.r-1)])])
  }
  function montar(contenedor,{datos=DATOS_BATERIAS}={}){
    if(datos)EvidenciaBaterias.validar(datos)
    const casa=el('div',{class:'ciencia-genesis'}),raiz=casa.attachShadow({mode:'open'});for(const t of ['keydown','keyup'])raiz.addEventListener(t,e=>{if(e.key!=='Escape')e.stopPropagation()});raiz.append(el('style',{},CSS_PANEL+CSS))
    const pregunta=p=>el('div',{class:'caja'},el('p',{},el('strong',{},p.texto)),el('p',{class:'fino'},p.criterio),datos?el('p',{},el('span',{class:'chip '+VER[p.cumple][1]},VER[p.cumple][0]),p.mediana===null?'':' '+({P1:'Mediana medida: ',P2:'Cambio mediano: ',P3:'Error mediano: '}[p.id])+pct(p.mediana,1)+', '+p.n+' baterías'+(p.id==='P1'?', '+datos.sistemas.filter(s=>s.estimado.sensorDudoso).length+' con sensor dudoso':'')):el('p',{},el('span',{class:'chip duda'},'Sin evaluar')))
    if(!datos)raiz.append(el('p',{},'Génesis compara su modelo de batería con 21 baterías medidas en viviendas durante años. ',el('strong',{},'Todavía no hay resultado: '),'no se mira ninguno hasta procesar los 21 sistemas. Estas son las predicciones, registradas antes de abrir los datos.'),...EvidenciaBaterias.PREGUNTAS.map(pregunta))
    else{
      const W=(contenedor.clientWidth||560)<520?360:560 // en el móvil, menos ancho de dibujo para que la letra se lea
      raiz.append(datos.procedencia==='muestra'?el('div',{class:'muestra',role:'note'},datos.rotulo):el('p',{},datos.rotulo+'. '+datos.fuente.titulo+', doi '+datos.fuente.doi+', '+datos.fuente.licencia+'.'))
      if(datos.parcial)raiz.append(el('p',{},el('strong',{},'Resultado parcial. '),'Faltan las baterías '+datos.faltan.join(', ')+'.'))
      raiz.append(el('div',{class:'dos'},el('div',{},el('h3',{},'Predicciones registradas antes de mirar'),datos.predicciones.map(pregunta),el('p',{class:'fino'},datos.modelo.nota)),el('div',{},capacidad(datos,W))),el('div',{class:'dos'},rendimiento(datos,W),autonomia(datos,W)),el('p',{class:'fino'},'Son 21 baterías concretas, no una muestra de todas las que existen. No sirven para recomendar una compra.'))
    }
    const c=datos?.correccion;if(c)raiz.append(el('div',{class:'caja',id:'arreglo'},el('h3',{style:'margin-top:0'},c.entra?'Un arreglo que pasó la prueba':'Un arreglo que no pasó la prueba'),el('p',{},'Génesis probó a restar un '+pct(c.pierdePorAnio,1)+' de capacidad al año. Lo ajustó con '+c.ajustadas+' baterías y lo probó en otras '+c.evaluadas+'.'),el('p',{},'Acertó más que «no envejece» en '+c.mejoran+' de '+c.evaluadas+'. Su error mediano fue del '+pct(c.errorMediano,1)+', frente al '+pct(c.errorSinArreglo,1)+' sin arreglo. El límite, fijado antes, era el '+pct(c.limite)+'.'),el('p',{},el('strong',{},c.entra?'Puede entrar en Génesis.':'No entra en Génesis. Hacen falta otras baterías para volver a probarlo.'))))
    contenedor.append(casa);return {elemento:casa,leer:()=>datos,desmontar(){casa.remove()}}
  }
  return {montar}
})()
