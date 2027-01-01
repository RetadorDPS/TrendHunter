'use strict'
// Parte 5 de PROTOCOLO_G09.md: qué factor deja antes sin luz a la casa, y qué hace una reserva. Simulación. No lee baterías medidas.
const {simularBalance}=require('../energia/modelo'),{SERIE,inicios}=require('./acople.campana')
const BASE=Object.freeze({capacidad:24.1,potencia:3,inicial:90,eficiencia:95,equipo_kW:0,sol:1,umbral:0,imprescindible:.4})
const FACTORES={'Capacidad −20 %':{capacidad:24.1*.8},'Pérdidas 90 % por sentido':{eficiencia:90},'Equipo 50 W':{equipo_kW:.05},'Empezar al 50 %':{inicial:50},'Sol −20 %':{sol:.8}}
// Una hora por paso. Lo imprescindible va primero; por debajo del umbral la batería no atiende el resto.
function corte(c,horas){
  const r={falta:0,imprescindible:0,resto:0,residuo:0};let B=c.capacidad*c.inicial/100
  for(const [g0,casa] of horas){
    const g=g0*c.sol,imp=casa*c.imprescindible,resto=casa-imp,eq=c.equipo_kW,recorta=c.umbral>0&&B<c.capacidad*c.umbral/100
    // Recortado, el resto solo usa el sol que sobre tras el equipo y lo imprescindible.
    const pedidoResto=recorta?Math.min(resto,Math.max(0,g-eq-imp)):resto,d=eq+imp+pedidoResto
    const e=simularBalance({capacidad:c.capacidad,potencia:c.potencia,inicial:c.capacidad?Math.min(100,100*B/c.capacidad):0,eficiencia:c.eficiencia,fuente:'parte 5',horas:[[g,d]]},1,false)
    const f1=Math.min(pedidoResto,e.deficit),f2=Math.min(imp,e.deficit-f1);r.residuo=Math.max(r.residuo,Math.abs(e.residuo));B=e.final
    r.resto+=resto-pedidoResto+f1;r.imprescindible+=f2;r.falta+=resto-pedidoResto+f1+f2
  }
  return r
}
function medir(cambio,reserva=true,salto=7){const c={...BASE,...cambio},l=inicios(reserva,salto),s={falta:0,imprescindible:0,resto:0};for(const i of l){const r=corte(c,SERIE.slice(i,i+72));for(const k in s)s[k]+=r[k]/l.length}return {...s,cortes:l.length}}
function todo(){
  const f=res=>{const b=medir({},res);return {base:b,cambios:Object.fromEntries(Object.entries(FACTORES).map(([n,o])=>{const m=medir(o,res);return [n,{falta:m.falta,aumento:m.falta/b.falta-1}]}))}},juicio=f(true),diseno=f(false),orden=x=>Object.entries(x.cambios).sort((a,b)=>b[1].aumento-a[1].aumento).map(x=>x[0])
  const reserva=p=>Object.fromEntries([0,30,50,100].map(u=>[u,medir({umbral:u,imprescindible:p})])),r=reserva(.4),a=n=>juicio.cambios[n].aumento,baja=x=>1-x[50].imprescindible/x[0].imprescindible
  const partes={.2:reserva(.2),.6:reserva(.6)}
  return {juicio,diseno,orden:{juicio:orden(juicio),diseno:orden(diseno)},reserva:r,bajaImprescindible:{.2:baja(partes[.2]),.4:baja(r),.6:baja(partes[.6])},
    veredictos:{E1:a('Capacidad −20 %')>=.1,E2:a('Equipo 50 W')>a('Pérdidas 90 % por sentido'),E3:orden(juicio)[0]==='Empezar al 50 %',E4:orden(juicio).join()===orden(diseno).join(),R1:baja(r)>=.5,R2:r[50].resto/r[0].resto-1<.5,R3:[30,50,100].every(u=>Math.abs(r[u].falta/r[0].falta-1)<.05)}}
}
if(require.main===module)console.log(JSON.stringify(todo(),(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(5):v,1))
module.exports={BASE,FACTORES,corte,medir,todo}
