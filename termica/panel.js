'use strict'
;(()=>{
const M=Termica,C=CampanaTermica,$=id=>document.getElementById(id),K0=M.KELVIN,CLAVE='genesis.termica.v1',MAX_CADENA=6
const num=(x,d=1)=>x.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d})
const limpio=x=>Math.round(x*1e9)/1e9
function el(tag,at={},...hijos){
  const e=document.createElement(tag)
  for(const [k,v] of Object.entries(at))k.startsWith('on')?e[k]=v:k==='class'?e.className=v:k==='style'?e.style.cssText=v:e.setAttribute(k,v)
  e.append(...hijos.filter(x=>x!==null&&x!==undefined));return e
}
function s(tag,at={},texto){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(at))e.setAttribute(k,v);if(texto!==undefined)e.textContent=texto;return e}

// clave SI, nombre, unidad, mínimo, máximo, paso, factor, desplazamiento
const CAMPOS={
  principales:[['volumen_m3','Volumen','L',10,1000,10,1000,0],['T0_K','Agua al empezar','°C',1,95,1,1,-K0],['Tamb_K','Ambiente','°C',-10,45,1,1,-K0],
    ['e_m','Espesor de aislamiento','mm',0,200,5,1000,0],['duracion_s','Duración','h',1,72,1,1/3600,0]],
  electricos:[['potencia_W','Potencia pedida','W',0,5000,10,1,0],['disponible_W','Potencia disponible como máximo','W',0,1000000,1,1,0],['corteInicio_s','El corte empieza','h',0,72,.5,1/3600,0],
    ['corteFin_s','El corte termina','h',0,72,.5,1/3600,0],['Tmin_K','Temperatura mínima deseada','°C',0,99,1,1,-K0]],
  avanzados:[['k_W_mK','Conductividad del aislante','W/(m·K)',.001,500,.001,1,0],['h_W_m2K','Intercambio de la superficie','W/(m²·K)',.1,1000,.1,1,0],
    ['puentes_W_K','Puentes térmicos','W/K',0,1000,.1,1,0],['esbeltez','Altura / diámetro','',.2,10,.1,1,0],['dt_s','Paso de cálculo','s',1,3600,1,1,0]]}
const aUI=(f,v)=>limpio(v*f[6]+f[7]),aSI=(f,v)=>limpio((v-f[7])/f[6])
const campo=k=>Object.values(CAMPOS).flat().find(f=>f[0]===k)

let base={...M.BASE},tipo='aislamiento',pregunta='',hipotesis=[],origenHip='plantilla',camp=null,cadena=false,encadenadas=0,temporizador=null,par=0,par2=null,cuaderno=[],memoria=false,anim=null

/* ---------- entradas ---------- */
for(const [zona,campos] of Object.entries(CAMPOS))for(const f of campos){
  const n=el('input',{type:'number',id:f[0],min:f[3],max:f[4],step:'any'}),txt=f[1]+(f[2]?' ('+f[2]+')':'')
  const cambiar=v=>{if(v===''||!Number.isFinite(+v))return;editar(f[0],aSI(f,+v))}
  n.onchange=()=>cambiar(n.value)
  if(zona==='principales'){
    const r=el('input',{type:'range',min:f[3],max:f[4],step:f[5],'aria-label':txt,id:f[0]+'_r'});r.oninput=()=>{n.value=r.value;cambiar(r.value)}
    $(zona).append(el('label',{class:'slider'},el('span',{},txt),r,n))
  }else $(zona).append(el('label',{},txt,n))
}
function editar(k,v){
  const antes=base
  try{base=M.validar({...base,[k]:v});$('error').textContent=''}
  catch(e){base=antes;$('error').textContent='No se aplicó el cambio: '+explicar(e.message);return pintarEntradas()}
  if(origenHip==='plantilla')hipotesis=C.PLANTILLAS[tipo].crear(base)
  par2=null;pintarEntradas();pintarHipotesis();observar()
}
function explicar(m){
  const k=Object.keys(M.LIMITES).find(k=>m.startsWith(k+' '));const f=k&&campo(k)
  return f?f[1]+' admite de '+num(aUI(f,M.LIMITES[k][0]),0)+' a '+num(aUI(f,M.LIMITES[k][1]),0)+' '+f[2]+'.':m
}
function pintarEntradas(){for(const f of Object.values(CAMPOS).flat()){const v=aUI(f,base[f[0]]);$(f[0]).value=v;const r=$(f[0]+'_r');if(r)r.value=v}}
function elegir(t){
  tipo=t;const p=C.PLANTILLAS[t]
  base=M.validar({...base,...(p.base||{potencia_W:0,corteInicio_s:0,corteFin_s:0,disponible_W:1e6})});if(!base.e_m)base.e_m=.05
  pregunta=p.pregunta;hipotesis=p.crear(base);origenHip='plantilla';par=0;par2=null
  $('error').textContent='';pintarPlantillas();pintarEntradas();pintarHipotesis();observar()
}
function pintarPlantillas(){
  $('pregunta').textContent=pregunta
  $('plantillas').replaceChildren(...Object.entries(C.PLANTILLAS).map(([k,p])=>el('button',{'aria-pressed':String(k===tipo&&origenHip==='plantilla'),onclick:()=>elegir(k)},p.nombre)))
}
const umbral=h=>C.METRICAS[h.metrica].nombre.toLowerCase()+(h.op==='>='?' de al menos ':' de como máximo ')+h.umbral.toLocaleString('es-ES')+' '+C.METRICAS[h.metrica].unidad
function pintarHipotesis(){
  $('hipotesis').replaceChildren(...hipotesis.map((h,i)=>el('div',{class:'hip'},el('strong',{},'H'+(i+1)+' · '+h.texto),
    el('p',{},'Compara '+C.describir(h.prueba)+' con '+C.describir(h.ref)+'. Se cumple con una '+umbral(h)+'.'),
    el('button',{onclick:()=>{hipotesis.splice(i,1);origenHip='propia';par=0;par2=null;pintarPlantillas();pintarHipotesis();observar()}},'Quitar'))))
  if(!hipotesis.length)$('hipotesis').append(el('p',{},'No hay hipótesis. Añade una o vuelve a elegir una pregunta.'))
  const ocupada=camp&&['activa','pausada'].includes(camp.estado)
  $('iniciar').disabled=$('sola').disabled=!hipotesis.length||ocupada
  $('formHip').querySelector('button').disabled=origenHip==='propia'&&hipotesis.length>=C.MAX_HIPOTESIS
}
for(const [k,v] of Object.entries(C.VARIABLES))$('hVar').append(el('option',{value:k},v.nombre+(v.unidad?' ('+v.unidad+')':'')))
for(const [k,v] of Object.entries(C.METRICAS))$('hMetrica').append(el('option',{value:k},v.nombre+' ('+v.unidad+')'))
function sugerir(){const k=$('hVar').value,v=C.VARIABLES[k];$('hRef').value=limpio(v.de(base[k]));$('hPrueba').value=''}
$('hVar').onchange=sugerir
$('formHip').onsubmit=e=>{
  e.preventDefault()
  const k=$('hVar').value,v=C.VARIABLES[k],a=+$('hRef').value,b=+$('hPrueba').value,m=$('hMetrica').value,u=v.unidad?' '+v.unidad:''
  const h={ref:{[k]:limpio(v.a(a))},prueba:{[k]:limpio(v.a(b))},metrica:m,op:$('hOp').value,umbral:+$('hUmbral').value}
  h.texto='Cambiar '+v.nombre.toLowerCase()+' de '+a.toLocaleString('es-ES')+u+' a '+b.toLocaleString('es-ES')+u+' da una '+umbral(h)+'.'
  try{
    C.nueva({pregunta:'',base,hipotesis:[h]})
    if(origenHip!=='propia'){hipotesis=[];pregunta='¿Se cumple lo que yo creo?'}
    origenHip='propia';hipotesis.push(h);par=hipotesis.length-1;par2=null;$('error').textContent='';pintarPlantillas();pintarHipotesis();observar()
  }catch(x){$('error').textContent='No se añadió la hipótesis: '+explicar(x.message)}
}

/* ---------- campaña ---------- */
function comenzar(def,enCadena){
  try{camp=C.nueva(def)}catch(e){$('error').textContent=explicar(e.message);return}
  cadena=enCadena;par=0;par2=null;$('error').textContent='';guardar();pintarCampana();latir()
}
$('iniciar').onclick=()=>{encadenadas=1;comenzar({pregunta,base,hipotesis},false);$('resultados').scrollIntoView({behavior:'smooth',block:'start'})}
$('sola').onclick=()=>{encadenadas=1;comenzar({pregunta,base,hipotesis},true);$('resultados').scrollIntoView({behavior:'smooth',block:'start'})}
$('siguiente').onclick=()=>{const p=camp.propuesta;encadenadas=1;adoptar(p);comenzar(p,false)}
function adoptar(p){base={...p.base};hipotesis=p.hipotesis.map(h=>({...h}));pregunta=p.pregunta;origenHip='copia';pintarPlantillas();pintarEntradas();pintarHipotesis()}
function latir(){clearTimeout(temporizador);temporizador=setTimeout(()=>{
  if(!camp||camp.estado!=='activa')return
  C.avanzar(camp);guardar();pintarCampana()
  if(camp.estado==='activa')return latir()
  if(cadena&&camp.propuesta?.continuar&&encadenadas<MAX_CADENA){
    temporizador=setTimeout(()=>{if(!cadena)return;encadenadas++;const p=camp.propuesta;adoptar(p);comenzar(p,true)},1200)
  }else if(cadena){cadena=false;pintarCampana()}
},380)}
$('pausa').onclick=()=>{C.ordenar(camp,camp.estado==='activa'?'pausar':'reanudar');guardar();pintarCampana();latir()}
$('parar').onclick=()=>{
  cadena=false;clearTimeout(temporizador)
  if(['activa','pausada'].includes(camp.estado))C.ordenar(camp,'detener')
  guardar();pintarCampana()
}
const ESTADOS={activa:['En marcha','duda'],pausada:['En pausa','duda'],completa:['Terminada','ok'],detenida:['Detenida','no'],inconclusa:['Inconclusa','no']}
function pintarCampana(){
  const c=camp,ocupada=['activa','pausada'].includes(c.estado)
  $('resultados').hidden=$('diario').hidden=false
  $('tituloCampana').textContent=c.pregunta||'Campaña';$('estado').textContent=ESTADOS[c.estado][0];$('estado').className='chip '+ESTADOS[c.estado][1]
  const malos=c.ensayos.filter(e=>e.estado==='fallido').length
  $('progreso').textContent=c.ensayos.length+' de '+c.presupuesto+' ensayos'+(malos?', '+malos+(malos===1?' fallido':' fallidos'):'')+(encadenadas>1||cadena?'. Campaña '+encadenadas+' de '+MAX_CADENA+' como máximo.':'.')
  $('tiras').replaceChildren(...Array.from({length:c.presupuesto},(_,i)=>{
    const e=c.ensayos[i];if(!e)return el('div',{class:'vacio'},String(i+1))
    return el('button',{class:e.estado==='fallido'?'no':e.cumple===false?'duda':'ok','aria-label':'Ensayo '+(i+1)+', '+e.titulo+', '+e.estado,
      onclick:()=>{$('detalle').textContent='Ensayo '+e.num+' · '+e.titulo+'. '+(e.valor!==null&&e.valor!==undefined?'Resultado: '+(Math.abs(e.valor)>=.01||!e.valor?num(e.valor,2):e.valor.toExponential(2))+' '+e.unidad+'. ':'')+
        (e.por?e.por.map(x=>'H'+(x.h+1)+': '+(x.valor===null?'sin resultado':num(x.valor,1)+' '+C.METRICAS[c.hipotesis[x.h].metrica].unidad)).join(' · ')+'. ':'')+e.nota+(e.cumple===false?' La hipótesis no se cumple.':'')
        if(e.tipo==='comparacion'){par=e.h;par2={base:c.base,hipotesis:c.hipotesis};observar()}}},
      (e.estado==='fallido'?'✕ ':e.cumple===false?'≠ ':'✓ ')+(i+1))
  }))
  $('informe').textContent=c.informe?(c.informe+' '+(c.propuesta?(c.propuesta.continuar?'Queda una pregunta abierta. '+c.propuesta.pregunta:c.propuesta.motivo):'')):''
  $('siguiente').hidden=!(c.propuesta?.continuar)||cadena
  $('pausa').hidden=!ocupada;$('pausa').textContent=c.estado==='pausada'?'Reanudar':'Pausar';$('parar').hidden=!ocupada&&!cadena
  $('comprobacion').textContent=''
  $('comparacion').replaceChildren(...c.hipotesis.map((h,i)=>{
    const v=c.veredictos[i],e=c.ensayos.find(x=>x.tipo==='comparacion'&&x.h===i),m=C.METRICAS[h.metrica]
    const estado=v?v.estado:e?(e.valor===null?'no evaluable':e.cumple?'respaldada':'refutada'):'pendiente'
    const d=el('div',{class:'hip'},el('div',{class:'row'},el('span',{class:'chip '+({respaldada:'ok',refutada:'no'}[estado]||'duda')},({respaldada:'✓ Respaldada',refutada:'✕ Refutada',pendiente:'Pendiente'})[estado]||'Sin evaluar'),
      v&&v.solidez!=='sin examinar'?el('span',{class:'chip '+(v.solidez==='frágil'?'duda':'')},v.solidez==='frágil'?'Frágil':'Estable'):null),el('strong',{},'H'+(i+1)+' · '+h.texto))
    if(e&&e.valor!==null&&e.valor!==undefined){
      d.append(el('p',{},'Previsto: '+(h.op==='>='?'al menos ':'como máximo ')+h.umbral.toLocaleString('es-ES')+' '+m.unidad+'. Calculado: '+num(e.valor,m.d)+' '+m.unidad+'.'+
        (h.metrica==='reduccion_pct'&&e.valor<0?' La prueba pierde '+num(1-e.valor/100,1)+' veces lo que pierde la referencia.':'')+
        (v&&v.pruebas?' Al variar los supuestos queda entre '+num(v.minimo,m.d)+' y '+num(v.maximo,m.d)+' '+m.unidad+'.':'')+(v?.cambianCon.length?' Cambia de veredicto con: '+v.cambianCon.join(', ').toLowerCase()+'.':'')))
      d.append(rango(h,e.valor,v,m))
    }else if(e)d.append(el('p',{},e.nota))
    d.append(el('button',{onclick:()=>{par=i;par2={base:c.base,hipotesis:c.hipotesis};observar();$('t3').scrollIntoView({behavior:'smooth',block:'start'})}},'Ver los dos depósitos'))
    return d
  }))
  $('decisiones').replaceChildren(...c.decisiones.slice().reverse().map(d=>el('li',{},el('b',{},d.rol+' · '),d.texto)))
  par2={base:c.base,hipotesis:c.hipotesis};if(par>=c.hipotesis.length)par=0
  observar();pintarHipotesis();pintarCuaderno()
}
function rango(h,valor,v,m){
  const a=Math.min(valor,h.umbral,v?.minimo??valor),b=Math.max(valor,h.umbral,v?.maximo??valor),ex=(b-a||1)*.12,X=x=>10+300*(x-a+ex)/(b-a+2*ex)
  const g=s('svg',{viewBox:'0 0 320 46',role:'img','aria-label':'Umbral '+h.umbral+', resultado '+num(valor,m.d)+' '+m.unidad,style:'width:100%;max-width:520px;display:block'})
  g.append(s('line',{x1:10,x2:310,y1:16,y2:16,stroke:'#385366','stroke-width':1}))
  if(v&&v.pruebas)g.append(s('line',{x1:X(v.minimo),x2:X(v.maximo),y1:16,y2:16,stroke:'#5d8fbf','stroke-width':6,'stroke-linecap':'round'}))
  g.append(s('line',{x1:X(h.umbral),x2:X(h.umbral),y1:4,y2:28,stroke:'#ffce85','stroke-width':2}),s('circle',{cx:X(valor),cy:16,r:6,fill:'#338ced',stroke:'#0c1e29','stroke-width':2}))
  const ancla=x=>x<50?'start':x>270?'end':'middle'
  g.append(s('text',{x:X(h.umbral),y:42,'text-anchor':ancla(X(h.umbral))},'umbral'))
  if(Math.abs(X(valor)-X(h.umbral))>72)g.append(s('text',{x:X(valor),y:42,'text-anchor':ancla(X(valor)),class:'fuerte'},'resultado'))
  return g
}

/* ---------- observación ---------- */
let vista=null
function observar(){
  const f=par2||{base,hipotesis},h=f.hipotesis[par]||{ref:{},prueba:{},texto:'Condiciones actuales'}
  $('pares').replaceChildren(...f.hipotesis.map((_,i)=>el('button',{role:'tab','aria-selected':String(i===par),onclick:()=>{par=i;observar()}},'H'+(i+1))))
  $('parTexto').textContent='Referencia: '+C.describir(h.ref)+'. Prueba: '+C.describir(h.prueba)+'.'
  try{vista=[h.ref,h.prueba].map(o=>M.simular({...f.base,...o}))}
  catch(e){vista=null;$('parTexto').textContent='Esta comparación no se puede calcular. '+explicar(e.message);for(const x of ['depositos','gT','gQ','tabla','serie'])$(x).replaceChildren();$('uniforme').hidden=true;return}
  const [r,p]=vista,fila=(n,g)=>el('tr',{},el('td',{},n),...vista.map(x=>el('td',{},g(x))))
  $('tabla').replaceChildren(el('tr',{},el('th',{},'Al terminar'),el('th',{},'Referencia'),el('th',{},'Prueba')),
    fila('Energía perdida',x=>num(x.metricas.perdida_J/3.6e6,3)+' kWh'),fila('Temperatura final',x=>num(x.metricas.T_final_K-K0,2)+' °C'),
    fila('Energía recibida / pedida',x=>num(x.metricas.recibida_J/3.6e6,3)+' / '+num(x.metricas.solicitada_J/3.6e6,3)+' kWh'),
    fila('Tiempo bajo '+num(r.parametros.Tmin_K-K0,0)+' °C',x=>num(x.metricas.bajoMinimo_s/60,1)+' min'),
    fila('Fuga total (UA)',x=>num(x.derivados.UA_W_K,2)+' W/K'),fila('Número de Biot',x=>num(x.derivados.biot,3)),
    fila('Error frente a la solución exacta',x=>x.control.errorTemperatura_K.toExponential(1)+' K'),fila('Energía sin explicar',x=>x.control.residuo_J.toExponential(1)+' J'))
  const mal=vista.map((x,i)=>x.derivados.uniforme?'':['la referencia','la prueba'][i]).filter(Boolean)
  $('uniforme').hidden=!mal.length
  if(mal.length)$('uniforme').textContent='El número de Biot supera 0,1 en '+mal.join(' y en ')+'. Con tanta fuga, el agua real puede no tener una temperatura uniforme y el resultado es solo orientativo.'
  const paso=Math.ceil(r.serie.length/48)
  $('serie').replaceChildren(el('tr',{},...['Hora','Ref. °C','Prueba °C','Ref. kWh perdidos','Prueba kWh perdidos'].map(x=>el('th',{},x))),...r.serie.map((_,i)=>i).filter(i=>(i+1)%paso===0||i===r.serie.length-1).map(i=>{
    const q=x=>x.serie.slice(0,i+1).reduce((a,b)=>a+b.losses_J,0)/3.6e6
    return el('tr',{},...[reloj(r.serie[i].tStart_s+r.serie[i].dt_s),num(r.serie[i].temperature_K-K0,2),num(p.serie[i].temperature_K-K0,2),num(q(r),3),num(q(p),3)].map(x=>el('td',{},x)))}))
  for(const x of vista){let q=0;x.T=[[0,x.parametros.T0_K-K0]];x.Q=[[0,0]];for(const k of x.serie){const t=k.tStart_s+k.dt_s;x.T.push([t,k.temperature_K-K0]);x.Q.push([t,q+=k.losses_J/3.6e6])}}
  grafica('gT','T',1);grafica('gQ','Q',2);dibujar()
}
const reloj=t=>Math.floor(t/3600)+' h '+String(Math.round(t%3600/60)).padStart(2,'0')
function bonito(a,b,n=4){const r=(b-a||1)/n,m=10**Math.floor(Math.log10(r)),p=[1,2,2.5,5,10].find(x=>x*m>=r)*m,t=[];for(let x=Math.floor(a/p)*p;x<b+p*.999;x+=p)t.push(limpio(x));return t}
const escalas={}
function grafica(id,k,dec){
  const g=$(id),W=Math.max(300,g.parentNode.clientWidth||520),H=190,L=46,R=14,A=12,B=26,fin=vista[0].parametros.duracion_s
  const ys=vista.flatMap(x=>x[k].map(y=>y[1])),ty=bonito(Math.min(...ys),Math.max(...ys)),y0=ty[0],y1=ty.at(-1)
  const X=t=>L+t/fin*(W-L-R),Y=y=>A+(y1-y)/(y1-y0||1)*(H-A-B)
  g.setAttribute('viewBox','0 0 '+W+' '+H);g.setAttribute('height',H);g.replaceChildren()
  for(const y of ty)g.append(s('line',{x1:L,x2:W-R,y1:Y(y),y2:Y(y),stroke:'#213a49'}),s('text',{x:L-7,y:Y(y)+4,'text-anchor':'end'},y.toLocaleString('es-ES',{maximumFractionDigits:2})))
  const th=bonito(0,fin/3600,W<420?4:6).filter(x=>x<=fin/3600+1e-9);for(const t of th)g.append(s('text',{x:X(t*3600),y:H-7,'text-anchor':'middle'},t.toLocaleString('es-ES')+' h'))
  const {corteInicio_s:ci,corteFin_s:cf,potencia_W:pw}=vista[0].parametros
  if(pw&&cf>ci&&ci<fin)g.append(s('rect',{x:X(ci),y:A,width:X(Math.min(cf,fin))-X(ci),height:H-A-B,fill:'#ffce85',opacity:.09}),s('text',{x:X(ci)+5,y:A+13},'sin electricidad'))
  if(k==='T'){const m=vista[0].parametros.Tmin_K-K0;if(m>y0&&m<y1)g.append(s('line',{x1:L,x2:W-R,y1:Y(m),y2:Y(m),stroke:'#ffce85','stroke-dasharray':'4 4'}),s('text',{x:W-R,y:Y(m)-5,'text-anchor':'end'},'mínimo'))}
  vista.forEach((x,i)=>{g.append(s('path',{d:x[k].map((q,j)=>(j?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join(''),fill:'none',stroke:['var(--ref)','var(--prueba)'][i],'stroke-width':2,'stroke-linejoin':'round'}))})
  const c=s('line',{y1:A,y2:H-B,stroke:'#aac2cd','stroke-width':1}),pts=vista.map((_,i)=>s('circle',{r:4.5,fill:['var(--ref)','var(--prueba)'][i],stroke:'#102430','stroke-width':2}));g.append(c,...pts)
  escalas[id]={X,Y,k,c,pts,fin,L,R,W,dec}
  const mover=e=>{const b=g.getBoundingClientRect(),x=(e.clientX-b.left)*W/b.width,t=Math.max(0,Math.min(1,(x-L)/(W-L-R)));pararAnim();$('reloj').value=Math.round(t*1000);dibujar(g,e.clientX-b.left,b.width)}
  g.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)mover(e)};g.onpointerdown=mover;g.onpointerleave=()=>$('globo').hidden=true
}
const enT=(q,t)=>{const d=q[1][0]-q[0][0],i=Math.min(q.length-2,Math.floor(t/d)),[a,b]=[q[i],q[i+1]];return a[1]+(t-a[0])/(b[0]-a[0])*(b[1]-a[1])}
function dibujar(g,px,ancho){
  if(!vista)return
  const t=$('reloj').value/1000*vista[0].parametros.duracion_s
  $('hora').textContent=reloj(t)
  for(const e of Object.values(escalas)){const x=e.X(t);e.c.setAttribute('x1',x);e.c.setAttribute('x2',x);e.pts.forEach((p,i)=>{p.setAttribute('cx',x);p.setAttribute('cy',e.Y(enT(vista[i][e.k],t)))})}
  if(g){
    const b=$('globo');g.parentNode.append(b);b.hidden=false
    b.replaceChildren(reloj(t),...vista.flatMap((x,i)=>[el('br'),['Referencia ','Prueba '][i]+num(enT(x.T,t),2)+' °C · '+num(enT(x.Q,t),3)+' kWh']))
    b.style.top='6px';b.style.left=Math.max(0,Math.min(ancho-b.offsetWidth,px>ancho/2?px-b.offsetWidth-14:px+14))+'px'
  }
  const G=$('depositos');G.replaceChildren()
  const dim=vista.map(x=>({D:x.derivados.diametro_m,H:x.derivados.altura_m,e:x.parametros.e_m}))
  const esc=Math.min(178/Math.max(...dim.map(d=>d.D+2*d.e)),196/Math.max(...dim.map(d=>d.H+2*d.e)))
  vista.forEach((x,i)=>{
    const d=dim[i],cx=[105,315][i],w=d.D*esc,h=d.H*esc,e=d.e*esc,y=232-e,T=enT(x.T,t),f=Math.max(0,Math.min(1,T/90))
    const color='rgb('+[[35,231],[112,102],[205,36]].map(([a,b])=>Math.round(a+(b-a)*f)).join()+')'
    if(e)G.append(s('rect',{x:cx-w/2-e,y:y-h-e,width:w+2*e,height:h+2*e,rx:5+e/2,fill:'#54636b',stroke:'#8fa3ad'}))
    G.append(s('rect',{x:cx-w/2,y:y-h,width:w,height:h,rx:4,fill:color,stroke:'#e7f0f2','stroke-width':1.5}))
    G.append(s('rect',{x:cx-34,y:y-h/2-14,width:68,height:26,rx:6,fill:'#08151e',opacity:.82}),s('text',{x:cx,y:y-h/2+4,'text-anchor':'middle',class:'fuerte'},num(T,1)+' °C'))
    const W=x.derivados.UA_W_K*(T+K0-x.parametros.Tamb_K)
    G.append(s('rect',{x:cx-62,y:247,width:12,height:3,rx:1,fill:['#e76624','#338ced'][i]}),s('text',{x:cx-44,y:253,class:'fuerte'},['Referencia','Prueba'][i]),
      s('text',{x:cx,y:271,'text-anchor':'middle'},(W<0?'gana ':'pierde ')+num(Math.abs(W),0)+' W'),
      s('text',{x:cx,y:288,'text-anchor':'middle'},'Ø '+num(d.D*100,0)+' × '+num(d.H*100,0)+' cm, +'+num(d.e*1000,0)+' mm'))
  })
}
function pararAnim(){if(anim){cancelAnimationFrame(anim);anim=null;$('reproducir').textContent='Reproducir'}}
$('reloj').oninput=()=>{pararAnim();dibujar()}
$('reproducir').onclick=()=>{
  if(anim)return pararAnim()
  let ini=null,v0=+$('reloj').value>=1000?0:+$('reloj').value;$('reproducir').textContent='Parar'
  const f=ts=>{ini??=ts;const v=Math.min(1000,v0+(ts-ini)/8);$('reloj').value=v;dibujar();if(v>=1000)return pararAnim();anim=requestAnimationFrame(f)}
  anim=requestAnimationFrame(f)
}

/* ---------- cuaderno: nada se borra ---------- */
function cargar(){
  try{cuaderno=JSON.parse(localStorage.getItem(CLAVE)||'[]');if(!Array.isArray(cuaderno))throw Error()}
  catch{try{const roto=localStorage.getItem(CLAVE);if(roto)localStorage.setItem(CLAVE+'.dañado.'+Date.now(),roto)}catch{memoria=true}cuaderno=[]}
  for(const c of cuaderno)if(c.estado==='activa'){c.estado='pausada';c.decisiones.push({en:new Date().toISOString(),rol:'Minerva',texto:'La página se cerró durante la campaña. Se conserva lo hecho y se puede reanudar.'})}
}
function escribir(){try{localStorage.setItem(CLAVE,JSON.stringify(cuaderno));memoria=false}catch{memoria=true}}
function guardar(){const i=cuaderno.findIndex(c=>c.id===camp.id),x=C.ligera(camp);i<0?cuaderno.unshift(x):cuaderno[i]=x;escribir()}
function abrir(x){
  if(camp&&camp.estado==='activa')return void($('error').textContent='Pausa o detén la campaña en marcha antes de abrir otra.')
  $('error').textContent='';clearTimeout(temporizador);cadena=false;encadenadas=1;camp=structuredClone(x);adoptar(camp);par=0;pintarCampana();$('resultados').scrollIntoView({behavior:'smooth',block:'start'})
}
function pintarCuaderno(){
  $('almacen').textContent=memoria?'El navegador no permite guardar más aquí. Exporta el cuaderno antes de cerrar.':'Se guarda en este navegador, también lo fallido y lo detenido. Exporta una copia antes de cambiar de equipo o borrar datos.'
  $('cuaderno').replaceChildren(...cuaderno.map(c=>c.formato==='genesis.termica.contraste'?
    el('div',{class:'card'},el('span',{class:'chip '+(c.compatible?'ok':'no')},c.compatible?'Compatible':'Discrepa'),' ',el('strong',{},'Contraste con mediciones'),el('p',{class:'fino'},c.fuente+' · '+c.n+' mediciones · error máximo '+num(c.maximo_K,2)+' °C')):
    el('div',{class:'card'},el('span',{class:'chip '+ESTADOS[c.estado][1]},ESTADOS[c.estado][0]),' ',el('strong',{},c.pregunta||'Campaña'),
      el('p',{class:'fino'},new Date(c.creada).toLocaleString('es-ES')+' · '+c.ensayos.length+' ensayos · '+(c.informe||'Sin terminar.')),el('button',{onclick:()=>abrir(c)},c.estado==='pausada'?'Abrir para reanudar':'Abrir'))))
  if(!cuaderno.length)$('cuaderno').append(el('p',{},'Todavía no hay campañas.'))
}
function bajar(nombre,x){const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(x,null,1)],{type:'application/json'})),download:nombre});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
$('exportar').onclick=()=>{const v=C.verificar(camp);bajar('genesis-termica-'+camp.id+'.json',C.exportar(v.ok?{...camp,ensayos:v.rehecha.ensayos.map((e,i)=>({...e,en:camp.ensayos[i].en}))}:camp))}
$('exportarTodo').onclick=()=>bajar('genesis-termica-cuaderno.json',{formato:'genesis.termica.cuaderno',version:C.VERSION,exportado:new Date().toISOString(),entradas:cuaderno})
$('verificar').onclick=()=>{const v=C.verificar(camp);$('comprobacion').textContent=v.ok?'Reproducido: '+v.ensayos+' ensayos repetidos desde las entradas dan los mismos resultados.':'No se pudo reproducir. '+v.motivo+'.'}
$('formMed').onsubmit=async e=>{
  e.preventDefault()
  try{
    const r=ContrasteTermico.comparar({parametros:base,medidas:ContrasteTermico.leerCSV(await $('mArchivo').files[0].text()),tolerancia_K:+$('mTol').value,fuente:$('mFuente').value})
    r.id='M-'+Date.now().toString(36);r.creada=new Date().toISOString();cuaderno.unshift(r);escribir();pintarCuaderno()
    $('mResultado').textContent=(r.compatible?'Compatible con la tolerancia declarada.':'Discrepa: supera la tolerancia declarada.')+' Error máximo '+num(r.maximo_K,2)+' °C, medio cuadrático '+num(r.rmse_K,2)+' °C, desviación media '+num(r.sesgo_K,2)+' °C en '+r.n+' mediciones. '+r.limite
  }catch(x){$('mResultado').textContent='No se pudo comparar. '+explicar(x.message)}
}
$('fugaReal').onclick=()=>editar('puentes_W_K',EvidenciaTermica.FUGA_REAL)
{const R=EvidenciaTermica,v=R.evaluar(),fila=(t,...c)=>el('tr',{},...c.map(x=>el(t,{},x)))
  $('realidad').textContent='Contraste parcial con un depósito real: con los valores de partida, el modelo calcula una fuga de '+num(v.ideal,2)+' W/K y la medida fue de '+num(v.medida,2)+'. Se queda corto un '+num(-100*v.desvio,0)+' %. Al añadir los '+num(v.falta,1)+' W/K que faltan, la temperatura calculada cae dentro de lo medido. No es una validación.'
  $('tablaReal').replaceChildren(fila('th','Tiempo','Medido, abajo y arriba','Modelo ideal','Con la fuga medida'),...v.defecto.map((x,i)=>fila('td',x.h+' h',num(x.abajo)+' a '+num(x.arriba)+' °C',num(x.modelo)+' °C '+(x.dentro?'✓':'✕'),num(v.conMedida[i].modelo)+' °C '+(v.conMedida[i].dentro?'✓':'✕'))))
  $('fuenteReal').append(R.MEDIDO.descripcion+' El agua llegó a diferir '+num(v.salto)+' °C entre arriba y abajo, así que la temperatura uniforme de este modelo solo describe la media. Los valores medidos ya se conocían al escribir los criterios. ',el('a',{href:R.MEDIDO.url,target:'_blank',rel:'noopener'},R.MEDIDO.fuente),'.')}
let ancho=innerWidth;addEventListener('resize',()=>{if(innerWidth!==ancho){ancho=innerWidth;observar()}})
$('version').textContent=M.VERSION
cargar();elegir('aislamiento');sugerir();pintarCuaderno()
const pendiente=cuaderno.find(c=>c.estado==='pausada');if(pendiente)$('error').textContent='Hay una campaña interrumpida en el cuaderno. Puedes reanudarla.'
})()
