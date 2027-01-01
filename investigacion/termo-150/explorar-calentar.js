'use strict'
// EXPLORACIÓN posterior al juicio de la adenda 7. No cambia H1–H4. Uso: node explorar-calentar.js → exploracion-calentar.json
const J=require('./juzgar'),{UA,C}=require('./calentar'),E=require('./ensayos.json')
function explorar(lectura,e){
  const {s}=J.preparar(lectura,J.pesos());s.forEach((x,i)=>x.Wh=lectura.serie[i].Wh);const on=i=>s[i].Wh>0,bien=(i,j)=>{for(let k=i;k<=j;k++)if(s[k].T===null||s[k].Wh===null)return false;return true}
  const integral=(i,j)=>{let I=0;for(let k=i+1;k<=j;k++)I+=((s[k].T-s[k].amb)+(s[k-1].T-s[k-1].amb))/2*(s[k].t-s[k-1].t);return I},suma=(i,j)=>{let w=0;for(let k=i;k<=j;k++)w+=s[k].Wh;return w}
  const o={ambiente_C:e.ambiente_C,consigna_C:e.consigna_C},hayPotencia=s.some(x=>x.Wh>0)
  // 1. Por qué falla H4: cuánto de la electricidad del tramo «mantener» se quedó dentro del agua.
  if(hayPotencia){
    let b=s.findIndex((_,i)=>on(i));const a=b;while(on(b+1))b++;let z=s.length-1;while(!on(z))z--;const i=b+1,j=z+1,W=suma(i,j),alm=C*(s[j].T-s[i].T)/3600;o.mantener={horas:(s[j].t-s[i].t)/3600,electricidad_Wh:W,seQuedaEnElAgua_Wh:alm,parteQueSeQueda:alm/W,fondoAlEmpezar_C:s[i].b0[8],fondoAlAcabar_C:s[j].b0[8]}
    // 2. Calentar: el primer tramo ya gasta, así que se cuenta su mitad. Aproximado, por eso no servía para H1.
    if(a===0&&bien(0,i)){const m=s[0].Wh/2+suma(1,i),p=(C*(s[i].T-s[0].T)+UA*integral(0,i))/3600;o.calentarDesdeElPrimerTramo={medida_Wh:m,prevista_Wh:p,error:p/m-1}}
    // 3. Régimen estable: de un apagado a otro, tras 15 h, cuando el fondo ya no sube.
    const fines=[];for(let k=90;k<s.length;k++)if(!on(k)&&on(k-1))fines.push(k);if(fines.length>=2&&bien(fines[0],fines.at(-1))){const p=fines[0],q=fines.at(-1),I=integral(p,q),W=suma(p+1,q),dt=s[q].t-s[p].t;o.estable={horas:dt/3600,encendidos:fines.length-1,medida_Wh:W,fuga_W_K:(W*3600-C*(s[q].T-s[p].T))/I,kWh_dia:W/dt*86.4,mediaAgua_C:I/dt+s.slice(p,q+1).reduce((a,x)=>a+x.amb,0)/(q-p+1)};o.estable.soloConsigna_kWh_dia=UA*(e.consigna_C-e.ambiente_C)*.024}
  }
  // 4. Enfriamientos entre encendidos, tras 15 h. Solo usa temperaturas: sirve también sin medida de potencia.
  const caidas=[];for(let k=91;k<s.length;k++){if(s[k].T===null||s[k-1].T===null||s[k].T>s[k-1].T+.05)continue;let j=k;while(j+1<s.length&&s[j+1].T!==null&&s[j+1].T<=s[j].T+.05)j++;if(j-k>=18){const f=(s[k].T-s[j].T)*C/integral(k,j);caidas.push({desde_h:s[k].t/3600,horas:(s[j].t-s[k].t)/3600,baja_K:s[k].T-s[j].T,fuga_W_K:f})}k=j}
  o.caidas=caidas;const t=caidas.reduce((a,x)=>a+x.horas,0);o.fugaEntreEncendidos_W_K=t?caidas.reduce((a,x)=>a+x.fuga_W_K*x.horas,0)/t:null;return o
}
if(require.main===module){const l=E.archivos.map((e,i)=>({nombre:e.nombre,...explorar(require('../datos/entregas/termo-calentar/ensayo-'+(i+1)+'.json').lectura,e)})),red=(k,v)=>typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(4):v,d={aviso:'Exploración hecha después de ver los datos. No es una prueba.',fuga_W_K:UA,ensayos:l};require('node:fs').writeFileSync(require('node:path').join(__dirname,'exploracion-calentar.json'),JSON.stringify(d,red,1)+'\n');console.log(JSON.stringify(d,red))}
module.exports={explorar}
