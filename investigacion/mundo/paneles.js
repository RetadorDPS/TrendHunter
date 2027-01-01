'use strict'
// Paneles nativos para el mundo. Se montan en un contenedor ajeno y se retiran sin dejar rastro.
// Solo leen del servicio y le envían órdenes: aquí no se calcula ni se guarda nada.
const PanelesCiencia=(()=>{
  const nodo=typeof module==='object',M=nodo?require('../../termica/modelo'):Termica,C=nodo?require('../../termica/campana'):CampanaTermica,E=nodo?require('../../termica/evidencia'):EvidenciaTermica,I=nodo?require('../incertidumbre'):Incertidumbre,Lu=nodo?require('./lugares'):LugaresCiencia
  const K0=M.KELVIN,num=(x,d=1)=>x.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d}),limpio=x=>Math.round(x*1e9)/1e9,hora=t=>Math.floor(t/3600+1e-9)+' h '+String(Math.floor(t%3600/60+1e-9)).padStart(2,'0')
  const el=(tag,at={},...h)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(at))if(v!==undefined&&v!==false)k.startsWith('on')?e[k]=v:k==='class'?e.className=v:e.setAttribute(k,v===true?'':v);e.append(...h.flat().filter(x=>x!==null&&x!==undefined));return e}
  const svg=(tag,at={},t)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in at)e.setAttribute(k,at[k]);if(t!==undefined)e.textContent=t;return e}
  const CSS=`:host{all:initial;display:block;color:var(--texto,#e9f2f4);font:15px/1.45 "Segoe UI",Roboto,system-ui,sans-serif;font-variant-numeric:tabular-nums;--ref:#e76624;--pru:#338ced;container-type:inline-size}
*{box-sizing:border-box}[hidden]{display:none!important}h2{font-size:20px;line-height:1.2;margin:0 0 6px}h3{font-size:15px;margin:22px 0 8px}p{margin:6px 0;color:var(--suave,#a5bfc7);overflow-wrap:anywhere}p strong,li strong{color:var(--texto,#e9f2f4)}.fino{font-size:13px}
button,select,input[type=number],input[type=text]{font:inherit;color:var(--texto,#e9f2f4);background:var(--alto,#173642);border:1px solid var(--linea,#2a4b58);border-radius:7px;padding:8px 12px;min-height:44px;max-width:100%}button{cursor:pointer;text-align:left}button:disabled{opacity:.45;cursor:default}button:hover:enabled{border-color:var(--suave,#a5bfc7)}:focus-visible{outline:2px solid var(--acento,#ffb454);outline-offset:2px}
button[aria-pressed=true],button[aria-selected=true]{background:#e9f2f4;color:#0c1f29;border-color:#e9f2f4}.pri{background:var(--acento,#ffb454);border-color:var(--acento,#ffb454);color:#1d1606;font-weight:650;text-align:center}.ancho{width:100%}
.fila{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.col{display:grid;gap:7px}.campo{display:grid;grid-template-columns:1fr 84px;gap:2px 10px;align-items:center;margin:8px 0}.campo span{grid-column:1/-1;font-size:14px}.campo input{min-width:0}.campo input[type=number]{padding:6px 8px;text-align:right}input[type=range]{width:100%;height:44px;margin:0;accent-color:var(--acento,#ffb454)}.corto{grid-template-columns:1fr 110px}.corto span{grid-column:auto}
.caja{border:1px solid var(--linea,#2a4b58);border-radius:9px;padding:10px 12px;background:var(--alto,#173642);margin:8px 0}.caja p:first-child{margin-top:0}.caja p:last-child{margin-bottom:0}.chip{display:inline-block;border-radius:99px;padding:1px 9px;font-size:13px;border:1px solid var(--suave,#a5bfc7);color:var(--texto,#e9f2f4);white-space:nowrap}.ok{border-color:var(--bien,#5fe3ba)}.no{border-color:var(--mal,#ff9377)}.duda{border-color:var(--acento,#ffb454)}
.avance{display:grid;grid-template-columns:repeat(12,1fr);gap:3px;margin:8px 0}.avance i{height:10px;border-radius:3px;background:var(--linea,#2a4b58)}.avance .ok{background:var(--bien,#5fe3ba)}.avance .no{background:var(--mal,#ff9377)}.avance .duda{background:var(--acento,#ffb454)}
.error{color:var(--mal,#ff9377);font-weight:600}.error:empty{display:none}details{border-top:1px solid var(--linea,#2a4b58);padding:4px 0}summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}summary::before{content:"▸";color:var(--suave,#a5bfc7)}details[open]>summary::before{content:"▾"}
table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:right;padding:6px 0 6px 8px;border-bottom:1px solid var(--linea,#2a4b58);font-weight:400}th:first-child,td:first-child{text-align:left;padding-left:0;color:var(--suave,#a5bfc7)}.tabla{overflow-x:auto}th i{display:inline-block;width:12px;height:3px;border-radius:1px;margin-right:6px;vertical-align:middle}
ul,ol{margin:0;padding:0;list-style:none}li{padding:8px 0;border-top:1px solid var(--linea,#2a4b58)}li:first-child{border-top:0}li p{margin:3px 0;font-size:14px}ol.diario li{font-size:14px;color:var(--suave,#a5bfc7);padding:5px 0}ol.diario b{color:var(--texto,#e9f2f4)}
svg{display:block;width:100%;height:150px;touch-action:pan-y;cursor:crosshair}svg text{fill:var(--suave,#a5bfc7);font:12px "Segoe UI",Roboto,system-ui,sans-serif}.equipo{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:7px}.equipo div{border:1px solid var(--linea,#2a4b58);border-radius:8px;padding:7px 10px;font-size:13px;color:var(--suave,#a5bfc7)}.equipo b{display:block;color:var(--texto,#e9f2f4);font-size:14px}.equipo .activo{border-color:var(--acento,#ffb454);box-shadow:inset 0 0 0 1px var(--acento,#ffb454)}
@container (min-width:720px){.dos{display:grid;grid-template-columns:1fr 1fr;gap:0 28px;align-items:start}}`
  // clave SI, nombre, unidad, mínimo, máximo, paso, factor, desplazamiento
  const CAMPOS={
    principales:[['volumen_m3','Volumen','L',10,1000,10,1000,0],['T0_K','Agua al empezar','°C',1,95,1,1,-K0],['Tamb_K','Ambiente','°C',-10,45,1,1,-K0],['e_m','Espesor de aislamiento','mm',0,200,5,1000,0],['duracion_s','Duración','h',1,72,1,1/3600,0]],
    corte:[['potencia_W','Potencia pedida','W',0,5000,10,1,0],['corteInicio_s','El corte empieza','h',0,72,.5,1/3600,0],['corteFin_s','El corte termina','h',0,72,.5,1/3600,0],['Tmin_K','Temperatura mínima deseada','°C',0,99,1,1,-K0]],
    material:[['k_W_mK','Conductividad del aislante','W/(m·K)',.001,500,.001,1,0],['h_W_m2K','Intercambio de la superficie','W/(m²·K)',.1,1000,.1,1,0],['puentes_W_K','Fuga por tuberías y soportes','W/K',0,1000,.1,1,0],['esbeltez','Altura / diámetro','',.2,10,.1,1,0]]}
  const aUI=(f,v)=>limpio(v*f[6]+f[7]),aSI=(f,v)=>limpio((v-f[7])/f[6]),TODOS=Object.values(CAMPOS).flat()
  const explicar=t=>{const k=Object.keys(M.LIMITES).find(k=>t.startsWith(k+' ')),f=k&&TODOS.find(f=>f[0]===k);return f?f[1]+' admite de '+num(aUI(f,M.LIMITES[k][0]),0)+' a '+num(aUI(f,M.LIMITES[k][1]),0)+' '+f[2]+'.':t}
  const CHIP={completa:['Terminado','ok'],inconclusa:['Inconcluso','duda'],cancelada:['Descartado','no'],error:['Error','no'],pendiente:['Pendiente',''],activa:['En marcha','duda']},VER={respaldada:['✓ Se cumple','ok'],refutada:['✕ No se cumple','no'],resistente:['✓ Resiste','ok'],indecisa:['Depende','duda'],descartada:['✕ No resiste','no']}
  const chip=([t,c])=>el('span',{class:'chip '+c},t),bajar=(nombre,x)=>{const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify(x,null,1)],{type:'application/json'})),download:nombre});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}

  // Anfitrión aislado. Todo lo que se abre aquí se cierra en desmontar().
  function marco(contenedor,servicio,construir){
    if(!contenedor?.append||!servicio?.suscribir)throw Error('Hacen falta un contenedor y un servicio de ciencia')
    const casa=document.createElement('div'),raiz=casa.attachShadow({mode:'open'}),limpiar=[];casa.className='ciencia-genesis';raiz.append(el('style',{},CSS))
    const cuerpo=el('div');raiz.append(cuerpo);contenedor.append(casa);let vivo=true
    // Fuera del panel, las teclas mueven al visitante. Lo que se escribe aquí no debe llegar a la escena; Escape sí, para cerrar.
    for(const t of ['keydown','keyup'])raiz.addEventListener(t,e=>{if(e.key!=='Escape')e.stopPropagation()})
    const ctx={raiz,cuerpo,servicio,$:id=>raiz.getElementById(id),alCerrar:f=>limpiar.push(f),vivo:()=>vivo}
    const api=construir(ctx)
    limpiar.push(servicio.suscribir(a=>vivo&&api.cambio(a)))
    return {...api.publico,elemento:casa,desmontar(){if(!vivo)return;vivo=false;for(const f of limpiar.splice(0))f();casa.remove()}}
  }

  /* ================= laboratorio térmico ================= */
  const montarTermico=(contenedor,{servicio,alAbrirInvestigacion}={})=>marco(contenedor,servicio,({cuerpo,$,alCerrar,vivo})=>{
    const entradas={},campo=f=>{
      const txt=f[1]+(f[2]?' ('+f[2]+')':''),n=el('input',{type:'number',min:f[3],max:f[4],step:'any','aria-label':txt}),r=CAMPOS.principales.includes(f)?el('input',{type:'range',min:f[3],max:f[4],step:f[5],'aria-label':txt}):null
      const poner=v=>{if(v===''||!Number.isFinite(+v))return pintarEntradas();decir(servicio.editar({base:{[f[0]]:aSI(f,+v)}}))};n.onchange=()=>poner(n.value);if(r){r.oninput=()=>{n.value=r.value};r.onchange=()=>poner(r.value)}
      entradas[f[0]]=[f,n,r];return el('label',{class:'campo'+(r?'':' corto')},el('span',{},txt),r,n)}
    const decir=r=>{$('error').textContent=r.ok?'':explicar(r.motivo);if(!r.ok)pintarEntradas();return r}
    const mandar=async(o,b)=>{if(b)b.disabled=true;const r=await servicio.enviar(o);if(!vivo())return r;if(b)b.disabled=false;$('error').textContent=r.ok?'':explicar(r.motivo);$('aviso').textContent=r.ok&&['ya_hecho','en_cola','reproducido','descartado'].includes(r.codigo)?r.motivo:'';pintar();return r}
    const serie=(id,t)=>el('figure',{style:'margin:10px 0 0'},el('figcaption',{class:'fino'},t),svg('svg',{id,role:'img','aria-label':t}))
    cuerpo.append(el('h2',{},'Laboratorio térmico'),el('p',{id:'pregunta'}),el('p',{id:'error',class:'error',role:'alert'}),
      el('div',{class:'dos'},el('div',{},
        el('div',{class:'col',id:'plantillas',role:'group','aria-label':'Pregunta'}),el('h3',{},'Condiciones'),CAMPOS.principales.map(campo),
        el('details',{id:'dCorte'},el('summary',{},'Calefacción y corte de electricidad'),CAMPOS.corte.map(campo)),
        el('details',{id:'dMaterial'},el('summary',{},'Materiales y fugas'),CAMPOS.material.map(campo),el('button',{id:'fugaReal',onclick:()=>decir(servicio.editar({base:{puentes_W_K:E.FUGA_REAL}}))},'Usar la fuga de un depósito real'),el('p',{class:'fino',id:'realidad'})),
        el('h3',{},'Hipótesis, antes de calcular'),el('ul',{id:'hipotesis'}),el('details',{id:'dPropia'},el('summary',{},'Escribir mi hipótesis'),el('form',{id:'formHip'},
          el('label',{class:'campo corto'},el('span',{},'Cambio una sola cosa'),el('select',{id:'hVar'},Object.entries(C.VARIABLES).map(([k,v])=>el('option',{value:k},v.nombre+(v.unidad?' ('+v.unidad+')':''))))),
          el('label',{class:'campo corto'},el('span',{},'Valor de referencia'),el('input',{id:'hRef',type:'number',step:'any',required:true})),el('label',{class:'campo corto'},el('span',{},'Valor de prueba'),el('input',{id:'hPrueba',type:'number',step:'any',required:true})),
          el('label',{class:'campo corto'},el('span',{},'Lo que mido'),el('select',{id:'hMetrica'},Object.entries(C.METRICAS).map(([k,v])=>el('option',{value:k},v.nombre+' ('+v.unidad+')')))),
          el('label',{class:'campo corto'},el('span',{},'Se cumple si es'),el('select',{id:'hOp'},el('option',{value:'>='},'al menos'),el('option',{value:'<='},'como máximo'))),el('label',{class:'campo corto'},el('span',{},'Umbral'),el('input',{id:'hUmbral',type:'number',step:'any',required:true})),el('button',{},'Añadir hipótesis'))),
        el('button',{id:'ejecutar',class:'pri ancho',onclick:async e=>{if((await mandar({tipo:'ensayar'},e.currentTarget)).ok&&vivo())$('marcha').scrollIntoView({behavior:'smooth',block:'nearest'})}},'Ejecutar el ensayo')),
      el('div',{},el('section',{id:'marcha',hidden:true},el('h3',{id:'tituloE'}),el('div',{class:'fila'},el('span',{id:'estadoE'}),el('code',{id:'runId',class:'fino'})),el('div',{class:'avance',id:'avance','aria-hidden':'true'}),el('p',{class:'fino',id:'progreso'}),el('p',{id:'ultima'}),
          el('div',{class:'fila'},el('button',{id:'pausa'}),el('button',{id:'descartar',onclick:()=>mandar({tipo:'cancelar',runId:servicio.observacion().runId})},'Descartar'),el('button',{id:'repetir',onclick:e=>mandar({tipo:'repetir',runId:servicio.observacion().runId},e.currentTarget)},'Repetir y comprobar'),el('button',{id:'exportar',onclick:()=>{const id=servicio.observacion().runId;bajar('genesis-'+id+'.json',servicio.exportarEnsayo(id))}},'Exportar'))),
        el('p',{id:'aviso',role:'status'}),el('div',{id:'veredictos'}),el('button',{id:'siguiente',class:'ancho',hidden:true,onclick:async()=>{const id=servicio.observacion().runId;if(decir(servicio.editar({desde:id,propuesta:true})).ok)await mandar({tipo:'ensayar'})}}),
        el('h3',{},'Los dos depósitos'),el('div',{class:'fila',id:'pares',role:'tablist','aria-label':'Hipótesis observada'}),el('p',{id:'nota',class:'fino'}),
        el('div',{class:'fila'},el('button',{id:'play',onclick:()=>servicio.reproducir(!servicio.observacion().reproduciendo)}),el('output',{id:'hora'})),el('input',{type:'range',id:'reloj',min:0,max:1000,'aria-label':'Instante del ensayo',oninput:e=>{const o=servicio.observacion();if(o.reproduciendo)servicio.reproducir(false);servicio.observar({t_s:e.target.value/1000*o.duracion_s})}}),
        el('div',{class:'tabla'},el('table',{id:'lectura'})),serie('gT','Temperatura del agua (°C)'),serie('gQ','Energía perdida (kWh)'),
        el('h3',{},'Ensayos guardados'),el('ul',{id:'lista'}),el('button',{id:'mas',hidden:true,onclick:()=>{cuantos+=12;pintarLista()}},'Ver más'),alAbrirInvestigacion&&el('button',{onclick:()=>alAbrirInvestigacion()},'Ir al centro de investigación'),
        el('p',{class:'fino'},'Agua con temperatura uniforme en un cilindro. Son predicciones del modelo, no mediciones. Contraste parcial con un depósito real, sin validar.'))))
    {const v=E.evaluar();$('realidad').textContent='En un depósito real de 152 L la fuga medida fue de '+num(v.medida,2)+' W/K y el modelo ideal calcula '+num(v.ideal,2)+': se queda corto un '+num(-100*v.desvio,0)+' %. Este botón añade lo que falta. Sale de un solo depósito (Fan y Furbo, 2009).'}
    const sugerir=()=>{const v=C.VARIABLES[$('hVar').value];$('hRef').value=limpio(v.de(servicio.borrador().base[$('hVar').value]))};$('hVar').onchange=sugerir
    const umbral=h=>C.METRICAS[h.metrica].nombre.toLowerCase()+(h.op==='>='?' de al menos ':' de como máximo ')+h.umbral.toLocaleString('es-ES')+' '+C.METRICAS[h.metrica].unidad
    $('formHip').onsubmit=e=>{
      e.preventDefault();const b=servicio.borrador(),k=$('hVar').value,v=C.VARIABLES[k],a=+$('hRef').value,z=+$('hPrueba').value,u=v.unidad?' '+v.unidad:'',h={ref:{[k]:limpio(v.a(a))},prueba:{[k]:limpio(v.a(z))},metrica:$('hMetrica').value,op:$('hOp').value,umbral:+$('hUmbral').value}
      h.texto='Cambiar '+v.nombre.toLowerCase()+' de '+a.toLocaleString('es-ES')+u+' a '+z.toLocaleString('es-ES')+u+' da una '+umbral(h)+'.';decir(servicio.editar({hipotesis:[...(b.plantilla?[]:b.hipotesis),h]}))}
    let visto={runId:undefined,h:-1},cuantos=6,pareja=null,llavePareja='',trama=null
    function pintarEntradas(){const b=servicio.borrador().base;for(const [f,n,r] of Object.values(entradas)){const v=aUI(f,b[f[0]]);n.value=v;if(r)r.value=v}}
    function pintarBorrador(){
      const b=servicio.borrador();$('pregunta').textContent=b.pregunta;$('plantillas').replaceChildren(...Object.entries(C.PLANTILLAS).map(([k,p])=>el('button',{'aria-pressed':String(k===b.plantilla),onclick:()=>decir(servicio.editar({plantilla:k}))},p.nombre)))
      $('hipotesis').replaceChildren(...b.hipotesis.map((h,i)=>el('li',{},el('strong',{},'H'+(i+1)+' · '+h.texto),el('p',{},'Compara '+C.describir(h.prueba)+' con '+C.describir(h.ref)+'.'),b.hipotesis.length>1&&!b.plantilla?el('button',{onclick:()=>decir(servicio.editar({hipotesis:b.hipotesis.filter((_,j)=>j!==i),pregunta:b.pregunta}))},'Quitar'):null)));pintarEntradas()
    }
    function pintarEnsayo(){
      const o=servicio.observacion(),d=o.runId&&servicio.detalle(o.runId),s=servicio.instantanea(),c=d?.campana,viva=d&&['activa','pendiente'].includes(d.estado);$('marcha').hidden=!d;if(s.averia)$('error').textContent=s.averia
      $('veredictos').replaceChildren();$('siguiente').hidden=true;if(!d)return
      const enPausa=s.estado==='pausada';$('tituloE').textContent=d.titulo;$('estadoE').replaceChildren(chip(enPausa&&viva?['En pausa','duda']:CHIP[d.estado]));$('runId').textContent=d.runId
      $('avance').replaceChildren(...Array.from({length:c?.presupuesto||12},(_,i)=>{const e=c?.ensayos[i];return el('i',{class:!e?'':e.estado==='fallido'?'no':e.cumple===false?'duda':'ok'})}))
      const malos=c?.ensayos.filter(e=>e.estado==='fallido').length||0;$('progreso').textContent=d.ensayos+' de '+(c?.presupuesto||12)+' ensayos'+(malos?', '+malos+' fallidos y conservados':'')+'. '+d.condiciones+'.'
      const u=c?.decisiones.at(-1);$('ultima').textContent=viva?u?u.rol+': '+u.texto:'Esperando turno.':c?.informe||d.errores.at(-1)?.mensaje||'Descartado antes de terminar.'
      $('pausa').hidden=!viva||!['investigando','pausada'].includes(s.estado);$('pausa').textContent=enPausa?'Reanudar':'Pausar';$('pausa').onclick=()=>mandar({tipo:enPausa?'reanudar':'pausar'});$('descartar').hidden=!viva;$('repetir').hidden=$('exportar').hidden=viva||!c
      if(c&&d.lab==='termico')$('veredictos').append(...c.hipotesis.map((h,i)=>{const v=c.veredictos[i],e=c.ensayos.find(x=>x.tipo==='comparacion'&&x.h===i),m=C.METRICAS[h.metrica],valor=v?.valor??e?.valor??null,est=v?.estado||(e?valor===null?'':e.cumple?'respaldada':'refutada':'')
        return el('div',{class:'caja'},el('div',{class:'fila'},chip(VER[est]||[v||e?'Sin evaluar':'Pendiente','duda']),v?.solidez==='frágil'?chip(['Frágil','duda']):null),el('p',{},el('strong',{},'H'+(i+1)+' · '+h.texto)),
          valor!==null?el('p',{class:'fino'},'Previsto: '+(h.op==='>='?'al menos ':'como máximo ')+h.umbral.toLocaleString('es-ES')+' '+m.unidad+'. Calculado: '+num(valor,m.d)+' '+m.unidad+'.'+(v?.pruebas?' Al variar los supuestos, entre '+num(v.minimo,m.d)+' y '+num(v.maximo,m.d)+'.':'')+(v?.cambianCon.length?' Cambia con: '+v.cambianCon.join(', ').toLowerCase()+'.':'')):v?.motivo||e?.nota?el('p',{class:'fino'},v?.motivo||e.nota):null)}))
      const p=c?.propuesta;if(p?.continuar){$('siguiente').hidden=false;$('siguiente').textContent='Investigar lo que queda abierto: '+p.pregunta}
    }
    function pintarPares(){
      const o=servicio.observacion(),d=o.runId?servicio.detalle(o.runId).entrada:servicio.borrador(),hs=Array.isArray(d.hipotesis)?d.hipotesis:[d.hipotesis];llavePareja=''
      $('pares').replaceChildren(...hs.map((_,i)=>el('button',{role:'tab','aria-selected':String(i===o.h),onclick:()=>servicio.observar({h:i})},'H'+(i+1))),...(o.runId?[el('button',{onclick:()=>servicio.observar({runId:null})},'Volver a mis condiciones')]:[]))
      $('nota').textContent=(o.runId?'Ensayo '+o.runId+'. ':'Vista previa de tus condiciones, sin guardar. ')+(o.motivo?'No se puede calcular: '+explicar(o.motivo):'Referencia: '+C.describir(hs[o.h].ref)+'. Prueba: '+C.describir(hs[o.h].prueba)+'.')
    }
    function grafica(id,k){
      const g=$(id),W=Math.max(260,g.clientWidth||320),H=150,L=44,R=10,A=10,B=22,fin=pareja.fin,ys=pareja.curvas.flatMap(c=>c[k].map(p=>p[1]));let a=Math.min(...ys),b=Math.max(...ys);const r=(b-a||1)/3,m=10**Math.floor(Math.log10(r)),p=[1,2,2.5,5,10].find(x=>x*m>=r)*m;a=Math.floor(a/p+1e-9)*p;b=Math.max(a+p,Math.ceil(b/p-1e-9)*p)
      const X=t=>L+t/fin*(W-L-R),Y=y=>A+(b-y)/(b-a)*(H-A-B);g.setAttribute('viewBox','0 0 '+W+' '+H);g.replaceChildren()
      for(let y=a;y<=b+p/2;y+=p)g.append(svg('line',{x1:L,x2:W-R,y1:Y(y),y2:Y(y),stroke:'var(--linea,#2a4b58)'}),svg('text',{x:L-6,y:Y(y)+4,'text-anchor':'end'},limpio(y).toLocaleString('es-ES',{maximumFractionDigits:2})))
      for(const f of [0,.5,1])g.append(svg('text',{x:X(fin*f),y:H-5,'text-anchor':['start','middle','end'][f*2]},(fin*f/3600).toLocaleString('es-ES',{maximumFractionDigits:1})+' h'))
      pareja.curvas.forEach((c,i)=>g.append(svg('path',{d:c[k].map((q,j)=>(j?'L':'M')+X(q[0]).toFixed(1)+' '+Y(q[1]).toFixed(1)).join(''),fill:'none',stroke:['var(--ref)','var(--pru)'][i],'stroke-width':2})))
      const l=svg('line',{y1:A,y2:H-B,stroke:'var(--texto,#e9f2f4)'}),ps=[0,1].map(i=>svg('circle',{r:4.5,fill:['var(--ref)','var(--pru)'][i],stroke:'var(--panel,#102833)','stroke-width':2}));g.append(l,...ps)
      const mover=e=>{const q=g.getBoundingClientRect();servicio.observar({t_s:Math.max(0,Math.min(1,((e.clientX-q.left)*W/q.width-L)/(W-L-R)))*fin})};g.onpointerdown=e=>{if(servicio.observacion().reproduciendo)servicio.reproducir(false);mover(e)};g.onpointermove=e=>{if(e.buttons)mover(e)}
      return (t,v)=>{l.setAttribute('x1',X(t));l.setAttribute('x2',X(t));ps.forEach((c,i)=>{c.setAttribute('cx',X(t));c.setAttribute('cy',Y(v[i]))})}
    }
    function pintarInstante(){
      const o=servicio.observacion(),hay=o.equipos.length===2;for(const id of ['gT','gQ','lectura','reloj','play'])$(id).toggleAttribute('hidden',!hay);$('hora').textContent=hay?hora(o.t_s)+' de '+hora(o.duracion_s):'';if(!hay)return o
      const llave=[o.runId,o.h,$('gT').clientWidth,JSON.stringify(o.equipos.map(e=>e.parametros))].join('|')
      if(llave!==llavePareja){llavePareja=llave;const eq=servicio.equipos(o.runId,o.h),n=Math.max(1,Math.floor(eq[0].telemetria.length/160));pareja={fin:o.duracion_s,curvas:eq.map(x=>{let q=0;const T=[[0,x.parametros.T0_K-K0]],Q=[[0,0]];x.telemetria.forEach((k,i)=>{q+=k.losses_J;if((i+1)%n===0||i===x.telemetria.length-1){const t=k.tStart_s+k.dt_s;T.push([t,k.temperature_K-K0]);Q.push([t,q/3.6e6])}});return {T,Q}}),T:null,Q:null};pareja.T=grafica('gT','T');pareja.Q=grafica('gQ','Q')}
      const l=o.equipos.map(e=>e.lectura);pareja.T(o.t_s,l.map(x=>x.temperatura_C));pareja.Q(o.t_s,l.map(x=>x.perdida_J/3.6e6))
      const fila=(n,f)=>el('tr',{},el('td',{},n),o.equipos.map(e=>el('td',{},f(e.lectura,e))))
      $('lectura').replaceChildren(el('tr',{},el('th',{}),el('th',{},el('i',{style:'background:var(--ref)'}),'Referencia'),el('th',{},el('i',{style:'background:var(--pru)'}),'Prueba')),fila('Agua',x=>num(x.temperatura_C)+' °C'),fila('Pierde ahora',x=>num(x.perdida_W,0)+' W'),fila('Recibe ahora',x=>x.corte?'corte':num(x.recibida_W,0)+' W'),fila('Perdido',x=>num(x.perdida_J/3.6e6,3)+' kWh'),
        fila('Medidas',(_,e)=>'Ø '+num(e.dimensiones.diametro_m*100,0)+' × '+num(e.dimensiones.altura_m*100,0)+' cm'),fila('Aislante',(_,e)=>num(e.dimensiones.aislamiento_m*1000,0)+' mm'))
      if($('reloj').getRootNode().activeElement!==$('reloj')||o.reproduciendo)$('reloj').value=Math.round(o.t_s/o.duracion_s*1000);$('play').textContent=o.reproduciendo?'Parar':'Reproducir';return o
    }
    const cuadro=()=>{trama=null;if(!vivo())return;if(pintarInstante().reproduciendo)trama=requestAnimationFrame(cuadro)};const mover=()=>{if(trama===null)trama=requestAnimationFrame(cuadro)};alCerrar(()=>{if(trama!==null)cancelAnimationFrame(trama)})
    function pintarLista(){
      const r=servicio.resultados({lab:'termico',limite:cuantos});$('mas').hidden=r.siguiente===null;$('lista').replaceChildren(...(r.elementos.length?r.elementos.map(t=>el('li',{},el('div',{class:'fila'},chip(CHIP[t.estado]),el('strong',{},t.titulo||'Ensayo')),el('p',{},t.condiciones+(t.veredictos.length?'. Se cumplen '+t.veredictos.filter(v=>v==='respaldada').length+' de '+t.veredictos.length+'.':'.')),el('button',{onclick:()=>servicio.observar({runId:t.runId})},'Ver'))):[el('li',{},el('p',{},'Todavía no hay ensayos.'))]))
    }
    const pintar=()=>{pintarEnsayo();pintarPares();mover()}
    if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(mover);ro.observe($('gT').parentNode);alCerrar(()=>ro.disconnect())}
    pintarBorrador();sugerir();pintarLista();pintar()
    return {cambio(a){if(a.tipo==='borrador'){pintarBorrador();pintar()}else if(a.tipo==='observacion'){if(a.runId!==visto.runId||servicio.observacion().h!==visto.h){visto={runId:a.runId,h:servicio.observacion().h};pintar()}else mover()}else{pintarEnsayo();if(a.sucesos.some(x=>x!=='avance')||a.tipo==='estado')pintarLista()}},publico:{abrir:runId=>servicio.observar({runId})}}
  })

  /* ================= centro de investigación ================= */
  const montarInvestigacion=(contenedor,{servicio,alAbrirEnsayo}={})=>marco(contenedor,servicio,({cuerpo,$,vivo})=>{
    const NOMBRE={parada:'En espera',investigando:'Investigando',pausada:'En pausa',agotada:'Solo queda medir'};let cuantos=10
    const mandar=async(o,b)=>{if(b)b.disabled=true;const r=await servicio.enviar(o);if(!vivo())return r;if(b)b.disabled=false;$('error').textContent=r.ok?'':r.motivo;return r}
    cuerpo.append(el('h2',{},'Centro de investigación'),el('p',{},'El equipo decide qué estudiar a partir de lo que falló antes, no repite encargos y para cuando solo queda medir.'),el('p',{id:'error',class:'error',role:'alert'}),el('div',{class:'dos'},el('div',{},
        el('h3',{id:'estado'}),el('p',{id:'motivo'}),el('div',{class:'fila'},el('label',{id:'etLimite',class:'fila fino'},'Investigaciones',el('select',{id:'limite'},[6,12,30,60].map(n=>el('option',{selected:n===12},String(n))))),el('button',{id:'empezar',class:'pri',onclick:e=>mandar({tipo:'investigar',limite:+$('limite').value},e.currentTarget)},'Empezar a investigar'),el('button',{id:'pausa'})),
        el('div',{id:'ahora',class:'caja',hidden:true},el('p',{},el('strong',{id:'titulo'})),el('p',{class:'fino',id:'porque'}),el('div',{class:'avance',id:'avance','aria-hidden':'true'}),el('p',{id:'ultima'}),el('div',{class:'fila'},el('button',{id:'verAhora'},'Ver en el laboratorio'),el('button',{id:'descartar'},'Descartar'))),
        el('h3',{},'Quién hace qué'),el('div',{class:'equipo',id:'equipo'}),el('p',{class:'fino'},'Cada nombre es un papel que ejecuta reglas escritas, uno a la vez. No hay inteligencia artificial conectada.'),
        el('h3',{},'Lo que se sostiene y lo que no'),el('ul',{id:'general'}),el('h3',{},'Lo que habría que medir'),el('ul',{id:'medir'}),el('p',{class:'fino',id:'real'})),
      el('div',{},el('h3',{},'Investigaciones'),el('select',{id:'filtro',class:'ancho','aria-label':'Filtrar investigaciones',onchange:()=>{cuantos=10;pintarLista()}},[['','Todas'],['refutadas','Con hipótesis refutadas'],['fallos','Con fallos o descartadas'],['pendiente','Pendientes']].map(([v,t])=>el('option',{value:v},t))),el('p',{class:'fino',id:'cuantas'}),el('div',{id:'lista'}),el('button',{id:'mas',hidden:true,onclick:()=>{cuantos+=20;pintarLista()}},'Ver más'),
        el('h3',{},'Memoria'),el('p',{id:'memoria'}),el('p',{class:'fino',id:'modo'}),el('div',{class:'fila'},el('button',{id:'exportar',onclick:async()=>bajar('genesis-memoria-'+servicio.instantanea().secuencia+'.json',await servicio.exportar())},'Exportar copia'),el('button',{onclick:()=>$('archivo').click()},'Cargar una copia'),el('button',{id:'traer',onclick:async e=>{let c=[];try{c=JSON.parse(localStorage.getItem('genesis.termica.v1')||'[]')}catch{}$('resultado').textContent=(await mandar({tipo:'traerCuaderno',entradas:Array.isArray(c)?c:[]},e.currentTarget)).motivo}},'Traer mi cuaderno térmico antiguo')),
        el('input',{type:'file',id:'archivo',accept:'.json,application/json',hidden:true,onchange:async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let copia;try{if(f.size>6e7)throw 0;copia=JSON.parse(await f.text())}catch{$('resultado').textContent='Ese archivo no se puede leer como copia de la memoria.';return}$('resultado').textContent=(await mandar({tipo:'importar',copia})).motivo}}),el('p',{id:'resultado',role:'status'}))))
    {const v=E.evaluar(I.RANGOS);$('real').textContent='Contrastado con un depósito real de 152 L: el modelo ideal perdía '+num(v.ideal,2)+' W/K y el real, '+num(v.medida,2)+'. Es una comparación parcial, no una validación.'}
    function pintarEstado(){
      const s=servicio.instantanea(),a=s.activo,libre=['parada','agotada'].includes(s.estado);if(s.averia)$('error').textContent=s.averia
      $('estado').textContent=NOMBRE[s.estado]+(s.estado==='investigando'&&!s.ronda.soloEncargos?' · '+s.ronda.hechas+' de '+s.ronda.limite:'');$('motivo').textContent=s.motivo;$('empezar').hidden=$('etLimite').hidden=!libre;$('empezar').textContent=s.ronda?'Seguir investigando':'Empezar a investigar';$('pausa').hidden=libre;$('pausa').textContent=s.estado==='pausada'?'Reanudar':'Pausar';$('pausa').onclick=e=>mandar({tipo:s.estado==='pausada'?'reanudar':'pausar'},e.currentTarget)
      $('ahora').hidden=!a;if(a){$('titulo').textContent=a.titulo;$('porque').textContent=a.runId+' · '+Lu.lugares[a.lugar]+'. '+a.propuesto+' lo propuso. '+a.motivo;$('avance').replaceChildren(...Array.from({length:a.progreso.limite},(_,i)=>el('i',{class:i<a.progreso.hechos?'ok':''})));$('ultima').textContent=a.ultimo?a.ultimo.rol+': '+a.ultimo.texto:'';$('verAhora').hidden=a.lab!=='termico'||!alAbrirEnsayo;$('verAhora').onclick=()=>{servicio.observar({runId:a.runId});alAbrirEnsayo(a.runId)};$('descartar').onclick=()=>mandar({tipo:'cancelar',runId:a.runId})}
      $('equipo').replaceChildren(...s.agentes.map(w=>el('div',{class:w.estado==='espera'?'':'activo','data-agente':w.id},el('b',{},w.nombre),w.funcion+' · '+Lu.lugares[w.lugar],el('br'),{espera:'En espera',trabajando:'Trabajando',revisando:'Revisando',fallo:'Anota un fallo'}[w.estado])))
      const t=s.totales;$('memoria').textContent=s.secuencia.toLocaleString('es-ES')+' anotaciones encadenadas, '+t.encargos+' investigaciones y '+t.conclusiones+' conclusiones.'+(t.rechazos?' '+t.rechazos+' encargos rechazados, también anotados.':'');$('modo').textContent=s.ejecucion.aviso
    }
    function pintarConclusiones(){
      const {generalizaciones:g,necesidades:n}=servicio.conclusiones()
      $('general').replaceChildren(...(g.length?g.map(f=>{const si=f.si.length,t=si+f.no.length;return el('li',{},el('strong',{},f.enunciado),el('p',{},si===t?'Se cumple en los '+t+' depósitos probados.':!si?'Falla en los '+t+' depósitos probados.':'Se cumple en '+si+' de '+t+'.'),f.examinadas?el('p',{},'Al variar todos los supuestos a la vez, resiste en '+f.resisten+' de '+f.examinadas+'. En el peor caso se cumple en el '+num(100*f.peor.fraccion)+' % de las combinaciones.'):null)}):[el('li',{},el('p',{},'Todavía no hay conclusiones repetidas en varios depósitos.'))]))
      $('medir').replaceChildren(...(n.length?n.map(x=>el('li',{},el('strong',{},x.nombre),el('p',{},x.trabajos.length+(x.trabajos.length===1?' conclusión depende':' conclusiones dependen')+' sobre todo de este dato. Conviene medir '+x.medir+'.'))):[el('li',{},el('p',{},'Nada por ahora.'))]))
    }
    function pintarLista(){
      const r=servicio.resultados({limite:Math.min(50,cuantos),estado:$('filtro').value||undefined}),abiertas=new Set([...$('lista').querySelectorAll('details[open]')].map(d=>d.dataset.id));$('cuantas').textContent=r.total+(r.total===1?' investigación.':' investigaciones.');$('mas').hidden=r.siguiente===null||cuantos>=50
      $('lista').replaceChildren(...r.elementos.map(t=>{
        const d=el('details',{'data-id':t.runId},el('summary',{},chip(CHIP[t.estado]),el('span',{},t.titulo||t.runId),el('span',{class:'fino'},t.condiciones)))
        const llenar=()=>{if(d.childElementCount>1)return;const x=servicio.detalle(t.runId),c=x.campana;d.append(el('p',{class:'fino'},x.runId+' · '+Lu.lugares[x.lugar]+'. '+x.propuesto+' la propuso. '+x.motivo));if(c){d.append(el('p',{},c.informe||'Sin terminar.'));if(x.lab==='termico')d.append(el('ul',{},c.veredictos.map(v=>el('li',{},chip(VER[v.estado]||['Sin evaluar','duda']),el('p',{},c.hipotesis[v.h].texto+(v.valor!==null?' Resultado: '+num(v.valor)+' '+C.METRICAS[c.hipotesis[v.h].metrica].unidad+'.':' '+v.motivo))))));d.append(el('ol',{class:'diario'},c.decisiones.map(y=>el('li',{},el('b',{},y.rol+' · '),y.texto))))}
          for(const e of x.errores)d.append(el('p',{},'Error conservado: '+e.mensaje));const aviso=el('p',{class:'fino',role:'status'});d.append(el('div',{class:'fila'},x.lab==='termico'&&alAbrirEnsayo?el('button',{onclick:()=>{servicio.observar({runId:x.runId});alAbrirEnsayo(x.runId)}},'Ver en el laboratorio'):null,c&&!['activa','pendiente'].includes(x.estado)?el('button',{onclick:async e=>{aviso.textContent=(await mandar({tipo:'repetir',runId:x.runId},e.currentTarget)).motivo}},'Repetir y comprobar'):null),aviso)}
        d.ontoggle=()=>d.open&&llenar();if(abiertas.has(t.runId)){d.open=true;llenar()}return d}))
    }
    pintarEstado();pintarConclusiones();pintarLista()
    return {cambio(a){if(a.tipo!=='memoria'&&a.tipo!=='estado')return;pintarEstado();if(a.sucesos.some(x=>x!=='avance')){pintarConclusiones();pintarLista()}},publico:{}}
  })
  return {montarTermico,montarInvestigacion}
})()
if(typeof module==='object')module.exports=PanelesCiencia
