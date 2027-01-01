'use strict'
// Panel «Medir la fuga de mi depósito». Calcula con termica/fuga.js y, si se pide, lleva el resultado al borrador del laboratorio.
const PanelFuga=(()=>{
  const K0=273.15,CLAVE='genesis.fuga.v1',num=(x,d=1)=>x.toLocaleString('es-ES',{minimumFractionDigits:d,maximumFractionDigits:d})
  const el=(tag,at={},...h)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(at))if(v!==undefined&&v!==false)k.startsWith('on')?e[k]=v:k==='class'?e.className=v:e.setAttribute(k,v===true?'':v);e.append(...h.flat().filter(x=>x!==null&&x!==undefined));return e}
  const CAMPOS=[['volumen','Volumen del depósito (L)'],['diametro','Diámetro interior aproximado (cm)'],['inicio','Primera lectura del agua (°C)'],['fin','Segunda lectura del agua (°C)'],['sala','Temperatura media de la sala (°C)'],['horas','Horas entre las dos lecturas']]
  const EJEMPLO={volumen:152.5,diametro:34,inicio:80,fin:66.4,sala:23.2,horas:24,sonda:'arriba'}
  const aSI=x=>({volumen_m3:x.volumen/1000,diametro_m:x.diametro/100,inicio_K:x.inicio+K0,fin_K:x.fin+K0,Tamb_K:x.sala+K0,duracion_s:Math.round(x.horas*3600),sonda:x.sonda})
  function montar(contenedor,{servicio=null,alAbrir=()=>{}}={}){
    const casa=el('div',{class:'ciencia-genesis'}),raiz=casa.attachShadow({mode:'open'}),$=id=>raiz.getElementById(id),entradas={};let r=null,deEjemplo=false
    for(const t of ['keydown','keyup'])raiz.addEventListener(t,e=>{if(e.key!=='Escape')e.stopPropagation()})
    const sonda=el('select',{'aria-label':'Dónde mide la sonda',onchange:()=>cambio()},el('option',{value:'arriba'},'Arriba'),el('option',{value:'mezclada'},'Mezclada'))
    raiz.append(el('style',{},CSS_PANEL),el('div',{class:'dos'},el('div',{},
      el('h3',{},'Cómo medir'),el('ol',{},...['Calienta el agua, apaga el calentador y espera unas 6 horas. Recién calentada, el agua de arriba se enfría más deprisa y la fuga parece mayor.','Anota la temperatura y la hora.','No uses agua caliente. Lo mejor es una noche: más horas, menos error.','Anota otra vez la temperatura y la hora. No hace falta desmontar nada.'].map(t=>el('li',{},el('p',{},t)))),
      el('h3',{},'Tus lecturas'),...CAMPOS.map(([k,t])=>el('label',{class:'campo corto'},el('span',{},t),entradas[k]=el('input',{type:'number',step:'any','aria-label':t,oninput:()=>cambio()}))),el('label',{class:'campo corto'},el('span',{},'Dónde mide la sonda'),sonda),
      el('p',{class:'error',id:'error',role:'alert'}),el('div',{class:'fila'},el('button',{class:'pri',id:'calcular',onclick:()=>calcular()},'Calcular la fuga'),el('button',{id:'ejemplo',onclick:()=>{poner(EJEMPLO);deEjemplo=true;calcular()}},'Ver con un depósito publicado'))),
      el('div',{id:'salida',hidden:true,'aria-live':'polite'})))
    contenedor.append(casa)
    const leer=()=>Object.fromEntries([...CAMPOS.map(([k])=>[k,entradas[k].value.trim()===''?NaN:+entradas[k].value]),['sonda',sonda.value]]),poner=x=>{for(const [k] of CAMPOS)entradas[k].value=Number.isFinite(x[k])?x[k]:'';sonda.value=x.sonda==='mezclada'?'mezclada':'arriba'}
    const cambio=()=>{r=null;deEjemplo=false;$('salida').hidden=true;$('error').textContent=''}
    function calcular(){
      const x=leer();$('error').textContent='';$('salida').hidden=true;r=null
      const falta=CAMPOS.find(([k])=>!Number.isFinite(x[k]));if(falta){$('error').textContent='Falta: '+falta[1].toLowerCase()+'.';entradas[falta[0]].focus();return}
      try{r=FugaTermica.estimar(aSI(x))}catch(e){$('error').textContent=e.message;return}
      if(!deEjemplo)try{localStorage.setItem(CLAVE,JSON.stringify({version:1,en:new Date().toISOString(),lecturas:x,fuga_W_K:r.fuga_W_K,rango_W_K:r.rango_W_K}))}catch{}
      const [a,b]=r.rango_W_K,base=servicio?.borrador().base||Termica.BASE,l=FugaTermica.enLaboratorio(r,base),dia=K=>K*((x.inicio+x.fin)/2-x.sala)*24/1000
      $('salida').replaceChildren(el('h3',{},deEjemplo?'Depósito publicado de Fan y Furbo (2009)':'Tu depósito'),
        el('div',{class:'caja'},el('p',{},el('strong',{style:'font-size:24px',id:'rango'},'Entre '+num(a)+' y '+num(b)+' W/K')),el('p',{},'Valor central: '+num(r.fuga_W_K,2)+' W/K. A esas temperaturas son de '+num(dia(a))+' a '+num(dia(b))+' kWh al día.')),
        el('p',{},l.cuadra?'Un depósito ideal con '+num(base.e_m*1000,0)+' mm de aislante perdería '+num(l.ideal_W_K,2)+' W/K. Al tuyo le sobran unos '+num(l.puentes_W_K,2)+' W/K de tuberías, juntas y soportes.':'Pierde menos que un depósito ideal con '+num(base.e_m*1000,0)+' mm de aislante ('+num(l.ideal_W_K,2)+' W/K). Revisa en el laboratorio el espesor del aislante antes de usar este dato.'),
        r.precisa?null:el('p',{class:'fino'},'Intervalo ancho. Repite la medida con más horas o con más diferencia de temperatura.'),
        el('p',{class:'fino'},'El intervalo incluye ±0,5 °C del termómetro, ±1 °C de la sala, ±5 % del volumen y no saber por dónde pierde. En el depósito publicado el valor central quedó un 13–15 % por debajo de lo medido y el intervalo sí lo contenía. En un termo de 150 L medido durante 8 días, el intervalo acertó en todas las medidas que empezaron 6 horas o más después de apagarlo.'),
        servicio?el('button',{class:'pri ancho',id:'usar',disabled:!l.cuadra,onclick:()=>usar(l,base)},'Investigar con esta fuga'):null);$('salida').hidden=false
    }
    function usar(l){const p=r.parametros,o=servicio.editar({base:{volumen_m3:p.volumen_m3,esbeltez:r.altura_m/p.diametro_m,T0_K:p.inicio_K,Tamb_K:p.Tamb_K,puentes_W_K:l.puentes_W_K}});if(!o.ok){$('error').textContent=o.motivo;return}alAbrir('termica')}
    try{const g=JSON.parse(localStorage.getItem(CLAVE));if(g?.version===1)poner(g.lecturas)}catch{}
    return {elemento:casa,leer:()=>r&&{...r,ejemplo:deEjemplo},desmontar(){casa.remove()}}
  }
  return {montar}
})()
