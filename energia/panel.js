'use strict'
const el=id=>document.getElementById(id)
const escribir=(id,v)=>el(id).textContent=v
const campos=['capacidad','potencia','inicial','eficiencia']
const fmt=n=>n.toLocaleString('es-ES',{maximumFractionDigits:3})
let horas,informe,lectura=0
function invalidar(){
  informe=null;el('output').hidden=true
  escribir('msg','Ejecuta de nuevo para calcular con estos datos.')
}
function ejemploUI(){
  const p=ejemplo();lectura++;horas=p.horas;el('file').value=''
  for(const k of [...campos,'fuente'])el(k).value=p[k]
  ejecutar()
}
function ejecutar(){
  invalidar()
  try{
    if(!horas)throw Error('Selecciona un CSV válido o recupera el ejemplo.')
    const p={horas,fuente:el('fuente').value}
    for(const k of campos)p[k]=el(k).valueAsNumber
    informe=investigar(p)
    const {balance:r,minimo,causa}=informe.casos[0]
    escribir('msg','');el('output').hidden=false
    escribir('source',p.fuente+' · '+horas.length+' h')
    escribir('result',informe.conclusion)
    escribir('first',r.primera===null?'Ninguno':'Hora '+r.primera)
    escribir('loss',fmt(r.deficit)+' kWh')
    escribir('minimum',minimo===null?'Sin solución':fmt(minimo)+' kWh')
    escribir('reason',causa||'Capacidad para este periodo con carga inicial del '+fmt(p.inicial)+' %.')
    el('apply').disabled=minimo===null
    const tabla=document.querySelector('tbody');tabla.replaceChildren()
    for(const {balance:b,minimo:m} of informe.casos){
      const tr=tabla.insertRow()
      for(const v of [Math.round(b.factor*100)+' %',b.horasFallo,fmt(b.deficit),m===null?'—':fmt(m)])tr.insertCell().textContent=v
    }
    escribir('audit','Pérdidas de batería '+fmt(r.perdidas)+' kWh · Excedente '+fmt(r.vertido)+' kWh · Residuo del balance '+r.residuo.toExponential(2)+' kWh.')
    el('cursor').max=horas.length-1;el('cursor').value=r.primera??0
    dibujar()
  }catch(e){escribir('msg',e.message)}
}
function dibujar(){
  if(!informe)return
  const r=informe.casos[0].balance,n=r.serie.length,i=+el('cursor').value,h=r.serie[i]
  escribir('hour','Hora '+i+' · Generación '+fmt(h.g)+' · Demanda '+fmt(h.d)+' · Saldo final '+fmt(h.bateria)+' · Déficit '+fmt(h.falta)+' kWh')
  const c=document.querySelector('canvas'),x=c.getContext('2d'),w=c.clientWidth,H=c.clientHeight
  c.width=w*2;c.height=H*2;x.scale(2,2)
  const max=Math.max(.1,informe.parametros.capacidad),X=j=>52+(w-64)*j/n,Y=v=>H-24-(H-44)*v/max
  x.font='11px monospace'
  for(let k=0;k<=4;k++){
    const v=max*k/4
    x.fillStyle='#bdd4e0';x.fillText(fmt(v),1,Y(v)+4,48)
    x.fillStyle='#2d4857';x.fillRect(52,Y(v),w-64,1)
  }
  x.fillStyle='#fa8777'
  for(const a of r.serie)if(a.falta>1e-8)x.fillRect(X(a.hora),H-20,Math.max(1,X(1)-X(0)),5)
  x.strokeStyle='#87efd0';x.lineWidth=2;x.beginPath();x.moveTo(X(0),Y(r.inicio))
  for(const a of r.serie)x.lineTo(X(a.hora+1),Y(a.bateria))
  x.stroke();x.fillStyle='#ffd28c';x.fillRect(X(i+1)-1,12,2,H-33)
}
function guardar(nombre,data,tipo){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([data],{type:tipo}));a.download=nombre;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
el('form').oninput=invalidar
el('form').onsubmit=e=>{e.preventDefault();ejecutar()}
el('file').onchange=async()=>{
  invalidar();horas=null
  const id=++lectura,f=el('file').files[0]
  try{
    if(!f||f.size>1000000)throw Error('Selecciona un archivo de hasta 1 MB.')
    const texto=await f.text()
    if(id!==lectura)return
    horas=leerCSV(texto);el('fuente').value='';escribir('msg',horas.length+' horas cargadas. Indica la procedencia.')
  }catch(e){if(id===lectura)escribir('msg',e.message)}
}
el('reset').onclick=ejemploUI
el('apply').onclick=()=>{el('capacidad').value=informe.casos[0].minimo;ejecutar()}
el('sample').onclick=()=>guardar('plantilla.csv','hora,generacion_kWh,demanda_kWh\n'+ejemplo().horas.map(([g,d],i)=>[i,+g.toFixed(5),d].join(',')).join('\n'),'text/csv')
el('export').onclick=()=>guardar('balance.json',JSON.stringify(informe),'application/json')
el('csv').onclick=()=>{
  const filas=informe.casos[0].balance.serie
  guardar('serie.csv','hora,generacion_kWh,demanda_kWh,bateria_final_kWh,entrada_kWh,salida_kWh,deficit_kWh,excedente_kWh,perdida_kWh\n'+filas.map(a=>Object.values(a).join(',')).join('\n'),'text/csv')
}
el('cursor').oninput=dibujar
window.onresize=dibujar
ejemploUI()
