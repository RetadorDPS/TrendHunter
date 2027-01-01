'use strict'
// Traslado del vehículo vacío, de pie, de la nave a la plataforma. Unidades SI. Protocolo en PROTOCOLO_TRASLADO.md.
const Traslado=(()=>{
  const M=typeof module==='object'?require('./montaje'):Montaje,G=9.80665,rad=Math.PI/180
  const S=Object.freeze({rho:1.2,Cd:.8,D:2.4,alfa:.14,masaCarro:30000,zCarro:1,frenada:.3,inclinacion:.5,margen:1.5,apoyo:1.25*Math.SQRT1_2,areaCarro:12,CdCarro:1.2})
  // Medias medidas del transportador respecto al eje del vehículo: lados, morro abierto y cola con la viga.
  const CARRO=Object.freeze({via:2.25,ancho:2.75,morro:2.7,cola:4.7,brazo:1.3})
  const BASE=M.SOPORTE,MESA=3.2,PAD=[330,-70],MONTICULO=2.1,RAMPA=[-61.5,-35.5],H=M.alturaTotal
  const masa=M.piezas.reduce((s,p)=>s+p.masa,0),zCM=M.piezas.reduce((s,p)=>s+p.masa*(p.base-BASE+p.alto/2),0)/masa
  const suelo=(x,z)=>Math.abs(x-PAD[0])>8.5||z<PAD[1]-8.5||z>RAMPA[1]?0:z<=RAMPA[0]?MONTICULO:MONTICULO*(RAMPA[1]-z)/(RAMPA[1]-RAMPA[0])
  // Momento del viento sobre un cilindro entre z0 y z0+H respecto a la altura p, para racha 1 m/s a 10 m.
  function momento1(z0,p,s=S,h=H){const e=2*s.alfa,I=(z,n)=>z**(e+n)/(e+n);return .5*s.rho*s.Cd*s.D*10**-e*(I(z0+h,2)-I(z0,2)-p*(I(z0+h,1)-I(z0,1)))}
  // suelo: altura del terreno bajo el transportador. rel: altura de la base del vehículo sobre ese terreno.
  function cargas({suelo:y=0,rel,brazos=true},s=S){
    const k=s.frenada/G+Math.tan(s.inclinacion*rad)
    if(!brazos)return {sujeta:masa*G*s.apoyo,inercia:masa*G*zCM*k,viento1:momento1(y+rel,y+rel,s)}
    const v1=((y+1)/10)**(2*s.alfa)
    return {sujeta:(masa+s.masaCarro)*G*CARRO.via,inercia:G*k*(masa*(rel+zCM)+s.masaCarro*s.zCarro),viento1:momento1(y+rel,y,s)+.5*s.rho*s.CdCarro*s.areaCarro*v1}
  }
  const margen=(q,racha,s=S)=>{const c=cargas(q,s);return c.sujeta/(c.inercia+c.viento1*racha*racha)}
  const limite=(q,f=S.margen,s=S)=>{const c=cargas(q,s);return Math.sqrt(Math.max(0,c.sujeta/f-c.inercia)/c.viento1)}
  // Momento que deben sostener los cierres, lo que el peso propio no compensa.
  const cierres=(q,racha,s=S)=>{const c=cargas({...q,brazos:false},s);return Math.max(0,c.inercia+c.viento1*racha*racha-c.sujeta)}
  // --- Maniobra: cada etapa lleva un solo conjunto de mandos de un valor a otro con arranque y frenada suaves.
  const ALTA=3,VIAJE=1.4,acel=.05
  const guion=[
    ['plataforma','Sube la plataforma de trabajo',{plat:26.1},.06],
    ['entrar','El transportador abraza el soporte',{z:0},.3],
    ['cerrar','Se cierran los brazos',{brazos:1},60],
    ['elevar','Los gatos levantan el vehículo',{rel:ALTA},.02],
    ['salir','Sale de la nave',{z:38},.3],
    ['bajar','Baja el vehículo para viajar',{rel:VIAJE},.02],
    ['girar','Giran las ruedas, no el vehículo',{rueda:90},20],
    ['carretera','Carretera hacia la plataforma',{x:326},.8],
    ['girar','Giran las ruedas, no el vehículo',{rueda:0},20],
    ['recinto','Entra en el recinto',{z:-18},.8],
    ['girar','Giran las ruedas, no el vehículo',{rueda:-45},20],
    ['alinear','Se alinea con la mesa',{x:330,z:-22},.3],
    ['girar','Giran las ruedas, no el vehículo',{rueda:0},20],
    ['elevar','Los gatos levantan el vehículo',{rel:ALTA},.02],
    ['rampa','Sube la rampa nivelado',{z:-70},.3],
    ['posar','Posa el vehículo en la mesa',{rel:MESA-MONTICULO},.02],
    ['abrir','Se abren los brazos',{brazos:0},60],
    ['retirar','El transportador se retira',{z:-22},.4],
    ['retirar','El transportador se retira',{x:326,z:-18},.4],
    ['retirar','El transportador se retira',{z:4},.8]]
  function planificar(){
    let a={x:0,z:27,rel:BASE,plat:19.05,brazos:0,rueda:0},t=0,camino=0;const etapas=[]
    for(const [id,nombre,cambio,v] of guion){
      const b={...a,...cambio},avance=Math.hypot(b.x-a.x,b.z-a.z),L=avance||Math.abs((b.rel-a.rel)||(b.plat-a.plat)),fijo=!L,vm=fijo?0:Math.min(v,Math.sqrt(L*acel)),dur=fijo?v:L/vm+vm/acel
      etapas.push({id,nombre,a,b,L,vm,dur,inicio:t,fin:t+dur,camino,avance});camino+=avance;t+=dur;a=b
    }
    const i=etapas.findIndex(e=>e.id==='elevar'),j=etapas.findIndex(e=>e.id==='posar')
    return {etapas,duracion:t,cargado:[etapas[i].inicio,etapas[j].fin],viaje:etapas[j].camino-etapas[i].camino}
  }
  function estado(plan,t){
    t=Math.max(0,Math.min(plan.duracion,t));const e=plan.etapas.find(k=>t<k.fin)||plan.etapas.at(-1),u=t-e.inicio,{a,b,L,vm,dur}=e
    let f,v=0
    if(!L){const k=u/dur;f=k*k*(3-2*k)}else{const r=vm/acel,w=Math.min(u,dur-u);v=Math.min(vm,acel*w);f=(u<r?acel*u*u/2:u>dur-r?L-acel*(dur-u)**2/2:vm*(u-r/2))/L}
    const q={t,indice:plan.etapas.indexOf(e),etapa:e.id,nombre:e.nombre,v:e.avance?v:0,camino:e.camino+e.avance*f};for(const k in a)q[k]=a[k]+(b[k]-a[k])*f
    q.suelo=suelo(q.x,q.z);q.cargado=t>=plan.cargado[0]&&t<plan.cargado[1];q.fuera=q.cargado&&(q.x>1||q.z>11);q.terminado=t>=plan.duracion
    q.vehiculo=t<plan.cargado[0]?[0,BASE,0]:t>=plan.cargado[1]?[PAD[0],MESA,PAD[1]]:[q.x,q.suelo+q.rel,q.z]
    return q
  }
  return Object.freeze({version:'traslado-1.0',SUPUESTOS:S,CARRO,PAD,MESA,BASE,MONTICULO,RAMPA,ALTA,VIAJE,H,masa,zCM,suelo,momento1,cargas,margen,limite,cierres,planificar,estado})
})()
if(typeof module==='object')module.exports=Traslado
