'use strict'
// Mesa en el lateral oeste del laboratorio. El visor y el campus comparten la malla.
const Banco=(()=>{
  const {color}=typeof module!=='undefined'?require('./camara'):Camara
  const vista={x:-8.91,z:3.55,giro:-Math.PI/2,inclina:-.135,nombre:'Banco de apagones'}
  function construir({caras,caja,cartel}){
    const x=-11.2,z=vista.z,azul='153040',claro='d5e7eb',marfil='f6ecda',oro='ffa746'
    function bloque(u,y,v,w,h,d,c,solido=false){
      const i=caras.length
      caja(x-v,y,z+u,d,h,w,c,solido)
      return caras.slice(i)
    }
    function cara(puntos,c){
      const cara={v:puntos.flatMap(([u,y,v])=>[x-v,y,z+u]),c:color(c)}
      caras.push(cara)
      return cara
    }
    const tau=Math.PI*2
    function aro(u,y,v,r,ancho,c,n=32){
      const punto=(a,t)=>[u+Math.cos(a)*t,y+Math.sin(a)*t,v]
      for(let i=0;i<n;i++){
        const a=tau*i/n,b=tau*(i+1)/n
        cara([punto(a,r),punto(b,r),punto(b,r-ancho),punto(a,r-ancho)],c)
      }
    }
    const leds=[]
    function luz(partes,clave,activo,apagado='344755'){
      leds.push({partes,clave,on:color(activo),off:color(apagado)})
    }
    bloque(0,.04,.05,3.98,.83,1.04,'203846',true)
    bloque(0,.87,.05,4.07,.08,1.12,claro)
    bloque(0,.76,-.48,3.98,.06,.02,oro)
    bloque(0,.91,.61,4.98,2.14,.11,'182e43')
    for(let i=-9;i<=9;i++)bloque(i*.26,1,.54,.008,1.99,.01,'284158')
    for(let i=0;i<8;i++)bloque(0,1.05+i*.26,.54,4.97,.008,.01,'284158')
    cartel(x-.46,2.34,z,'03   AUTONOMÍA',.13,5,'#ffcf85')
    // Batería, asa, bornes y filas de carga.
    bloque(-1.41,.95,0,.81,.68,.57,'344e65')
    bloque(-1.41,1.59,0,.84,.105,.59,oro)
    for(const i of [-1,1]){
      bloque(-1.41+i*.19,1.68,0,.052,.15,.08,azul)
      bloque(-1.41+i*.327,1.68,-.1,.07,.07,.09,i<0?'dc6448':azul)
    }
    bloque(-1.41,1.801,0,.426,.055,.09,azul)
    bloque(-1.41,1.13,-.29,.65,.31,.025,'071a26')
    for(let i=0;i<8;i++)luz(bloque(-1.682+i*.078,1.19,-.31,.053,.18,.012,azul),s=>s.fraccion>i/8,'69f3bf')
    // Lámpara de trabajo.
    bloque(-.48,.95,0,.47,.06,.4,marfil)
    bloque(-.48,1,.1,.047,.79,.07,claro)
    bloque(-.48,1.76,0,.16,.09,.26,oro)
    bloque(-.48,1.64,-.03,.44,.145,.32,oro)
    luz(bloque(-.48,1.55,-.03,.34,.1,.27,claro),s=>s.luz,'fffad2','738897')
    luz(bloque(-.48,.954,-.09,.55,.005,.54,claro),s=>s.luz,'ffe69b','cedce2')
    // Router.
    bloque(.32,.95,-.09,.65,.19,.38,marfil)
    for(const i of [-1,1])bloque(.32+i*.26,1.13,.043,.036,.42,.045,claro)
    for(let i=0;i<4;i++)luz(bloque(.13+.076*i,1.02,-.286,.04,.041,.018,azul),s=>s.router,'1fb983')
    for(let i=1;i<=3;i++)for(let j=0;j<12;j++){
      const p=(j,r)=>[.32+r*Math.cos((6+j)*tau/48),1.52+r*Math.sin((6+j)*tau/48),.12]
      const r=i*.096
      luz([cara([p(j,r),p(j+1,r),p(j+1,r-.024),p(j,r-.024)],claro)],s=>s.router,'69f3bf')
    }
    // Ventilador de sobremesa. El giro ilustra el estado, sin estimar caudal ni rpm.
    const u=1.335,y=1.59,aspas=[]
    bloque(u,.95,0,.65,.058,.44,claro)
    bloque(u,1,.087,.086,.59,.09,claro)
    aro(u,y,0,.47,.47,'102434')
    aro(u,y,-.09,.475,.038,claro)
    aro(u,y,-.12,.105,.105,oro)
    for(let i=0;i<5;i++){
      const pala=cara([[0,0,0],[0,0,0],[0,0,0],[0,0,0]],claro)
      pala.movil=true
      aspas.push(pala)
      luz([pala],s=>s.fan,'7af4d3','516b80')
    }
    luz(bloque(u, .966,-.229,.09,.019,.02,azul),s=>s.fan,'1fb983')
    function actualizar(s){
      s??={fraccion:0}
      for(const {partes,clave,on,off} of leds){
        const c=clave(s)?on:off
        for(const cara of partes)cara.c=c
      }
      aspas.forEach((p,i)=>{
        const a=tau*i/5+(s.fan?s.minuto*.075:0)
        const punto=(b,r)=>[x+.055,y+r*Math.sin(a+b),z+u+r*Math.cos(a+b)]
        p.v=[...punto(0,.06),...punto(.05,.4),...punto(.53,.373),...punto(.55,.09)]
      })
    }
    return actualizar
  }
  return {vista,construir}
})()
if(typeof module!=='undefined')module.exports=Banco
