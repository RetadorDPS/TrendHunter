'use strict'
// Parte 1 de PROTOCOLO_G09.md. Elige con los meses de diseño y juzga en la reserva.
const A=require('./acople'),M=require('../termica/modelo'),{simularBalance}=require('../energia/modelo'),R=require('../resiliencia/investigar'),tmy=require('../resiliencia/tmy.json')
const DIAS=[31,28,31,30,31,30,31,31,30,31,30,31],SERIE=tmy.ghi.map((g,i)=>[g*25*.16/1000,i%24>=8&&i%24<20?1.1:.65])
const {bateria,deposito}=A.CASA,base=A.CASA
const CONFIG={Base:base,Aislante:{...base,deposito:{...deposito,e_m:.1}},Batería:{...base,bateria:{...bateria,capacidad:24.1*1.2}},Horario:{...base,control:{tipo:'excedente'}}}
const inicios=(reserva,salto=7)=>{const l=[];let a=0;DIAS.forEach((d,m)=>{if((m%3===0)===reserva)for(let i=a;i<=a+d*24-72;i+=salto)l.push(i);a+=d*24});return l}
function medir(c,lista,serie=SERIE){const s={minutos:0,casa_kWh:0,cortesBajo:0,calor_kWh:0};for(const i of lista){const r=A.simular({...c,horas:serie.slice(i,i+72)});s.minutos+=r.bajo_s/60;s.casa_kWh+=r.casaFalta_J/3.6e6;s.calor_kWh+=r.calor_J/3.6e6;s.cortesBajo+=r.bajo_s>0}for(const k of ['minutos','casa_kWh','calor_kWh'])s[k]/=lista.length;return {...s,cortes:lista.length}}
const grupo=reserva=>Object.fromEntries(Object.entries(CONFIG).map(([n,c])=>[n,medir(c,inicios(reserva))]))
const mejor=g=>Object.entries(g).filter(([n])=>n!=='Base').sort((a,b)=>a[1].minutos-b[1].minutos)[0][0]
function controles(){
  const enero=SERIE.slice(96,168),nada=enero.map(()=>[0,0]),vacia={...bateria,capacidad:0},s=o=>A.simular({...base,horas:enero,...o})
  const sin=s({control:{tipo:'apagado'}}),hora=simularBalance({...bateria,fuente:'control',horas:enero}),frio=s({horas:nada,bateria:vacia}),termo=M.simular({...deposito,duracion_s:72*3600}),ideal=s({horas:nada,bateria:vacia,deposito:{...deposito,k_W_mK:0,puentes_W_K:0}})
  const a=s({guardar:true}),b=s({guardar:true,horas:enero.map((x,i)=>i<30?x:[9,0])}),n=30*12,lista=inicios(true),fino=medir({...base,dt_s:150},lista),grueso=medir(base,lista)
  const v={casaComoEstacion04_kWh:Math.abs(sin.casaFalta_J/3.6e6-hora.deficit),depositoComoLaboratorio_K:Math.abs(frio.T_final_K-termo.metricas.T_final_K),sinPerdidas_K:Math.abs(ideal.T_final_K-deposito.T0_K),pasadoIntacto:JSON.stringify(a.serie.slice(0,n))===JSON.stringify(b.serie.slice(0,n))&&a.T_final_K!==b.T_final_K,medioPaso:Math.abs(fino.minutos/grueso.minutos-1)}
  return {...v,ok:v.casaComoEstacion04_kWh<=1e-6&&v.depositoComoLaboratorio_K<=.001&&v.sinPerdidas_K<1e-9&&v.pasadoIntacto&&v.medioPaso<=.01}
}
// Exploratorio, decidido después de ver el resultado: ¿aguanta el orden al cambiar un supuesto cada vez?
const casosDe=()=>{
  const dep=o=>c=>({...c,deposito:{...c.deposito,...o}}),g=(f,k=1)=>SERIE.map(([a,b])=>[a*f,b*k]),casos={'sol −20 %':[x=>x,g(.8)],'sol +20 %':[x=>x,g(1.2)],'consumo −20 %':[x=>x,g(1,.8)],'consumo +20 %':[x=>x,g(1,1.2)],'sin fugas':[dep({puentes_W_K:0})],'fugas de 2 W/K':[dep({puentes_W_K:2})],
    'depósito de 100 L':[dep({volumen_m3:.1})],'depósito de 300 L':[dep({volumen_m3:.3})],'ambiente 10 °C':[dep({Tamb_K:M.KELVIN+10})],'calentador de 750 W':[c=>({...c,calentador_W:750})],'calentador de 3000 W':[c=>({...c,calentador_W:3000})],'inicios cada 5 h':[x=>x,SERIE,5]}
  return casos}
function sensibilidad(){
  return Object.fromEntries(Object.entries(casosDe()).map(([n,[f,serie=SERIE,salto=7]])=>{const l=inicios(true,salto),m=Object.fromEntries(Object.entries(CONFIG).map(([k,c])=>[k,medir(f(c),l,serie)]));return [n,{base_min:m.Base.minutos,...Object.fromEntries(['Aislante','Batería','Horario'].map(k=>[k,1-m[k].minutos/m.Base.minutos])),horarioCasa:m.Horario.casa_kWh/m.Base.casa_kWh-1}]}))
}
// Parte 3: fugas frente a aislante. Cada opción cambia solo el depósito.
function fugas(){
  const op={nada:{},'fugas a la mitad':{puentes_W_K:.55},'sin fugas':{puentes_W_K:0},'100 mm':{e_m:.1},'200 mm':{e_m:.2},'sin fugas y 100 mm':{puentes_W_K:0,e_m:.1}},casos={referencia:[x=>x],...casosDe()};delete casos['sin fugas'];delete casos['fugas de 2 W/K']
  const t=Object.fromEntries(Object.entries(casos).map(([n,[f,serie=SERIE,salto=7]])=>{const l=inicios(true,salto),m=Object.fromEntries(Object.entries(op).map(([k,o])=>{const c=f(base);return [k,medir({...c,deposito:{...c.deposito,...o}},l,serie)]}));return [n,{minutos:m.nada.minutos,...Object.fromEntries(Object.keys(op).slice(1).map(k=>[k,1-m[k].minutos/m.nada.minutos]))}]}))
  const r=t.referencia,gana=Object.values(t).filter(x=>x['sin fugas']>x['100 mm']).length
  return {casos:t,gana,de:Object.keys(t).length,veredictos:{F1:r['fugas a la mitad']>=r['100 mm'],F2:gana>=10,F3:r['sin fugas y 100 mm']>Math.min(1,r['sin fugas']+r['100 mm']),F4:r['200 mm']-r['100 mm']<.1}}
}
// Parte 4: cuándo sirve calentar con lo que sobra.
function excedente(){
  const K=require('./mundo/casos'),f=(c,o)=>{const r=K.correr(c,o);return {bajo_h:r.bajo_s/3600,casa_kWh:r.casaFalta_J/3.6e6,vertido_kWh:r.vertido_J/3.6e6,calor_kWh:r.calor_J/3.6e6,final_C:r.T_final_K-M.KELVIN}}
  const casos=Object.fromEntries(K.CASOS.map(c=>[c.id,{sin:f(c.id,{}),horario:f(c.id,{horario:true})}])),j=casos.julio,e=casos['enero-50'],meses=[];let a=0
  DIAS.forEach((d,m)=>{const x={mes:m+1,cortes:0,ayuda:0,quita:0,ambas:0,agua_h:0,casa_kWh:0};for(let i=a;i<=a+d*24-72;i+=7){const horas=SERIE.slice(i,i+72),s=A.simular({...CONFIG.Base,horas}),h=A.simular({...CONFIG.Horario,horas}),g=(s.bajo_s-h.bajo_s)/3600,c=(h.casaFalta_J-s.casaFalta_J)/3.6e6;x.cortes++;x.ayuda+=g>=1;x.quita+=c>=.5;x.ambas+=g>=1&&c>=.5;x.agua_h+=g;x.casa_kWh+=c}x.agua_h/=x.cortes;x.casa_kWh/=x.cortes;meses.push(x);a+=d*24})
  const t=k=>meses.reduce((n,x)=>n+x[k],0)
  return {casos,meses,total:{cortes:t('cortes'),ayuda:t('ayuda'),quita:t('quita'),ambas:t('ambas')},veredictos:{S1:j.sin.bajo_h<=1,S2:j.horario.vertido_kWh<=.9*j.sin.vertido_kWh,S3:j.horario.casa_kWh<=1.01*j.sin.casa_kWh,S4:e.horario.bajo_h<e.sin.bajo_h,S5:t('ayuda')>t('quita')}}
}
function todo(){
  const diseno=grupo(false),reserva=grupo(true),r=n=>1-reserva[n].minutos/reserva.Base.minutos
  return {diseno,reserva,controles:controles(),reduccion:{Aislante:r('Aislante'),Batería:r('Batería'),Horario:r('Horario')},elegida:mejor(diseno),
    veredictos:{G1:r('Aislante')>=.3,G2:r('Horario')>r('Batería'),G3:reserva.Horario.casa_kWh<=reserva.Base.casa_kWh*1.01,G4:mejor(diseno)===mejor(reserva)}}
}
if(require.main===module)console.log(JSON.stringify(({sensibilidad,fugas,excedente}[process.argv[2]]||todo)(),(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(5):v,1))
module.exports={CONFIG,SERIE,inicios,medir,controles,sensibilidad,fugas,excedente,todo}
