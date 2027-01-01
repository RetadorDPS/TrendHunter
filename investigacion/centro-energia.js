'use strict'
// Parte 5 de PROTOCOLO_G09.md: qué factor deja antes sin luz a la casa, y qué hace una reserva. Simulación. No lee baterías medidas.
const {BASE,corte}=require('./reserva'),{SERIE,inicios}=require('./acople.campana')
const FACTORES={'Capacidad −20 %':{capacidad:24.1*.8},'Pérdidas 90 % por sentido':{eficiencia:90},'Equipo 50 W':{equipo_kW:.05},'Empezar al 50 %':{inicial:50},'Sol −20 %':{sol:.8}}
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
