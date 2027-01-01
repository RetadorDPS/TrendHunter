'use strict'
// Ascenso plano de un vehículo civil genérico de dos etapas. Unidades SI.
// Masa puntual, Tierra esférica sin rotación, atmósfera estándar y guiado por reglas.
// Parámetros ilustrativos: no describen un vehículo real ni sirven para fabricar nada.
const Ascenso=(()=>{
  const version='fisica/ascenso 1.1'
  const MU=3.98600435507e14, R=6371008.4, G0=9.80665
  const nominal={carga:400,empuje:1,altura:300000,fallo:0}
  const limites={carga:[50,4000],empuje:[.5,1.1],altura:[200000,600000],fallo:[0,400]}
  const vehiculo={
    diametro:2.4,cd:.35,
    e1:{seca:3800,propelente:42000,empujeMar:760000,empujeVacio:840000,isp:311},
    e2:{seca:950,propelente:9000,empujeMar:0,empujeVacio:95000,isp:343},
    cofia:250
  }
  // U.S. Standard Atmosphere 1976, siete capas hasta 86 km. Por encima, caída exponencial.
  const capas=[[0,288.15,-.0065],[11000,216.65,0],[20000,216.65,.001],[32000,228.65,.0028],
    [47000,270.65,0],[51000,270.65,-.0028],[71000,214.65,-.002]]
  const gas=287.05287,radioGeo=6356766
  const presiones=[101325]
  const presionCapa=(i,H)=>{
    const [base,T,k]=capas[i],P=presiones[i]
    return k?P*Math.pow(T/(T+k*(H-base)),G0/(gas*k)):P*Math.exp(-G0*(H-base)/(gas*T))
  }
  for(let i=0;i<6;i++)presiones.push(presionCapa(i,capas[i+1][0]))
  function atmosfera(h){
    if(h>=86000){
      const b=atmosfera(85999),f=Math.exp(-(h-85999)/6500)
      return {presion:b.presion*f,densidad:b.densidad*f,temperatura:b.temperatura}
    }
    const H=radioGeo*Math.max(0,h)/(radioGeo+Math.max(0,h))
    let i=6;while(H<capas[i][0])i--
    const T=capas[i][1]+capas[i][2]*(H-capas[i][0]),P=presionCapa(i,H)
    return {presion:P,densidad:P/(gas*T),temperatura:T}
  }
  function validar(p){
    const r={...nominal,...p}
    for(const k of Object.keys(limites)){
      if(!Number.isFinite(r[k])||r[k]<limites[k][0]||r[k]>limites[k][1])
        throw Error('Parámetro fuera del dominio: '+k)
    }
    return {carga:r.carga,empuje:r.empuje,altura:r.altura,fallo:r.fallo}
  }
  function orbita(x,y,vx,vy){
    const r=Math.hypot(x,y),v2=vx*vx+vy*vy,energia=v2/2-MU/r,momento=y*vx-x*vy
    const a=-MU/(2*energia),e=Math.sqrt(Math.max(0,1+2*energia*momento*momento/(MU*MU)))
    return {energia,momento,a,e,perigeo:a*(1-e)-R,apogeo:a*(1+e)-R,periodo:a>0?2*Math.PI*Math.sqrt(a**3/MU):NaN}
  }
  // Un paso de Runge-Kutta 4. El empuje mantiene su dirección durante el paso.
  function paso(s,dt,f){
    const d=q=>{
      const r=Math.hypot(q[0],q[1]),v=Math.hypot(q[2],q[3]),g=-MU/(r*r*r)
      const aire=f.area?atmosfera(r-R):{densidad:0,presion:0}
      const T=f.motor?f.k*(f.motor.empujeVacio-(f.motor.empujeVacio-f.motor.empujeMar)*Math.min(1,aire.presion/101325)):0
      const roce=.5*aire.densidad*v*f.area
      return [q[2],q[3],g*q[0]+(T*f.ux-roce*q[2])/q[4],g*q[1]+(T*f.uy-roce*q[3])/q[4],
        f.motor?-f.k*f.motor.empujeVacio/(f.motor.isp*G0):0]
    }
    const suma=(k,c)=>s.map((v,i)=>v+k[i]*c)
    const a=d(s),b=d(suma(a,dt/2)),c=d(suma(b,dt/2)),e=d(suma(c,dt))
    return s.map((v,i)=>v+dt*(a[i]+2*b[i]+2*c[i]+e[i])/6)
  }
  const altura=s=>Math.hypot(s[0],s[1])-R
  function volar(entrada={},opciones={}){
    const p=validar(entrada),dt=opciones.dt??.1
    if(!(dt>=.01&&dt<=.25))throw Error('Paso fuera del dominio')
    const V=vehiculo,area=V.cd*Math.PI*V.diametro**2/4
    let s=[0,R,0,0,V.e1.seca+V.e1.propelente+V.e2.seca+V.e2.propelente+V.cofia+p.carga]
    let t=0,fase='Encendido',p1=V.e1.propelente,p2=V.e2.propelente,cabeceo=Math.PI/2
    let maxQ={q:0,t:0},maxA=0,cofia=true,n=0,cima=0
    const serie=[],eventos=[]
    const evento=(tipo,texto)=>eventos.push({t,tipo,texto,h:altura(s),v:Math.hypot(s[2],s[3])})
    const fuerza=(motor,ux=0,uy=1,k=1)=>({motor,k,ux,uy,area})
    function guardar(f){
      const r=Math.hypot(s[0],s[1]),h=Math.max(0,r-R),v=Math.hypot(s[2],s[3]),aire=atmosfera(h)
      const T=f.motor?f.k*(f.motor.empujeVacio-(f.motor.empujeVacio-f.motor.empujeMar)*Math.min(1,aire.presion/101325)):0
      const q=.5*aire.densidad*v*v,D=q*area
      const ax=(T*f.ux-(v?D*s[2]/v:0))/s[4],ay=(T*f.uy-(v?D*s[3]/v:0))/s[4]
      const vr=(s[0]*s[2]+s[1]*s[3])/r,vh=(s[1]*s[2]-s[0]*s[3])/r
      const a=fase==='Encendido'||fase==='Abortado'?G0:Math.hypot(ax,ay)
      if(f.motor&&q>maxQ.q)maxQ={q,t}
      if(f.motor&&a>maxA)maxA=a
      cima=Math.max(cima,h)
      // La distancia se acumula: sin esto saltaba una vuelta entera al pasar media Tierra.
      const vuelta=2*Math.PI*R,arco=R*Math.atan2(s[0],s[1]),recorrido=arco+Math.round(((serie.at(-1)?.s??0)-arco)/vuelta)*vuelta
      const fila={t,h,s:recorrido,v,vr,vh,a,q,m:s[4],p1,p2,T,D,cabeceo,fase,x:s[0],y:s[1],vx:s[2],vy:s[3]}
      if(serie.length&&t-serie.at(-1).t<1e-9)serie[serie.length-1]=fila
      else serie.push(fila)
    }
    const fin=(estado,motivo,extra={})=>({version,modelo:'orbital',p,dt,estado,motivo,t,max:cima,maxQ,maxA,serie,eventos,...extra})
    // Liberación: con menos empuje que peso, los anclajes no se sueltan.
    const empuje0=p.empuje*V.e1.empujeMar,peso0=s[4]*MU/(R*R)
    evento('encendido','Encendido de la primera etapa')
    guardar(fuerza(V.e1,0,1,p.empuje))
    if(empuje0<=peso0){
      for(let i=1;i<=12;i++){
        t=i*.25
        const gasto=p.empuje*V.e1.empujeVacio/(V.e1.isp*G0)*.25
        p1-=gasto;s[4]-=gasto
        guardar(fuerza(V.e1,0,1,p.empuje))
      }
      fase='Abortado';evento('aborto','Empuje menor que el peso. Motores apagados, anclajes cerrados')
      for(let i=1;i<=20;i++){t=3+i*.5;guardar(fuerza(null))}
      return fin('Sin despegue','Relación empuje-peso '+(empuje0/peso0).toFixed(2).replace('.',',')+'. Hace falta más de 1.')
    }
    fase='Ascenso vertical';evento('despegue','Despegue')
    // --- Primera etapa: vertical, inclinación breve y giro por gravedad.
    const avance=(f,paso1,usar)=>{
      const m0=s[4];s=paso(s,paso1,f);t+=paso1
      if(usar===1)p1=Math.max(0,p1-(m0-s[4]))
      if(usar===2)p2=Math.max(0,p2-(m0-s[4]))
      n++
    }
    const flujo1=p.empuje*V.e1.empujeVacio/(V.e1.isp*G0),inclina=opciones.inclina??2*Math.PI/180
    let giro=false
    while(p1>1e-6){
      const r=Math.hypot(s[0],s[1]),v=Math.hypot(s[2],s[3]),vx=s[2],vy=s[3]
      if(fase==='Ascenso vertical'&&v>=55){fase='Giro por gravedad';evento('giro','Inicio de la inclinación')}
      let ux=s[0]/r,uy=s[1]/r
      if(fase==='Giro por gravedad'){
        if(!giro&&Math.atan2(vx,vy)>=inclina*.92)giro=true
        if(giro){ux=vx/v;uy=vy/v}else{ux=Math.sin(inclina*1.6);uy=Math.cos(inclina*1.6)}
      }
      cabeceo=Math.atan2((ux*s[0]+uy*s[1])/r,(ux*s[1]-uy*s[0])/r)
      const f=fuerza(V.e1,ux,uy,p.empuje)
      if(n%5===0)guardar(f)
      avance(f,Math.min(dt,p1/flujo1),1)
      if(altura(s)<-1)throw Error('Cálculo inconsistente')
    }
    p1=0
    guardar(fuerza(null));evento('meco','Fin de combustión de la primera etapa')
    fase='Separación'
    for(let i=0;i<Math.round(3/dt);i++){avance(fuerza(null),dt);if(i%5===4)guardar(fuerza(null))}
    s[4]-=V.e1.seca
    evento('separacion','Separación de etapas')
    const suelta=caida([...s.slice(0,4),V.e1.seca],t,area*2.2)
    for(let i=0;i<Math.round(2/dt);i++){avance(fuerza(null),dt);if(i%5===4)guardar(fuerza(null))}
    // --- Segunda etapa: perfil vertical cuadrático hacia la altura objetivo.
    fase='Segunda etapa';evento('ses','Encendido de la segunda etapa')
    const t2=t,flujo2=V.e2.empujeVacio/(V.e2.isp*G0),ve=V.e2.isp*G0,rT=R+p.altura,vT=Math.sqrt(MU/rT)
    let corte='propelente',pedido=0
    while(p2>1e-6){
      const r=Math.hypot(s[0],s[1]),vr=(s[0]*s[2]+s[1]*s[3])/r,vh=(s[1]*s[2]-s[0]*s[3])/r
      if(cofia&&r-R>=110000){cofia=false;s[4]-=V.cofia;evento('cofia','Apertura de la cofia')}
      if(r<R)break
      const falta=Math.max(0,vT-vh),aT=V.e2.empujeVacio/s[4]
      const tgo=Math.max(1,s[4]/flujo2*(1-Math.exp(-falta/ve))*1.06)
      if(tgo>12)pedido=6*(rT-r)/(tgo*tgo)-4*vr/tgo
      else pedido=-vr/Math.max(4,tgo)
      const seno=Math.max(-.5,Math.min(.9,(pedido+MU/(r*r)-vh*vh/r)/aT)),coseno=Math.sqrt(1-seno*seno)
      cabeceo=Math.asin(seno)
      const f=fuerza(V.e2,coseno*s[1]/r+seno*s[0]/r,-coseno*s[0]/r+seno*s[1]/r)
      if(n%10===0)guardar(f)
      let h=Math.min(dt,p2/flujo2)
      if(p.fallo&&t+h>=t2+p.fallo){h=Math.max(0,t2+p.fallo-t);corte='fallo'}
      // Ajusta el último tramo para cortar al alcanzar la velocidad circular local.
      const rapido=q=>{const z=Math.hypot(q[0],q[1]);return (q[1]*q[2]-q[0]*q[3])/z>=Math.sqrt(MU/z)}
      if(corte!=='fallo'&&rapido(paso(s,h,f))){
        let a=0,b=h
        for(let i=0;i<40;i++){const c=(a+b)/2;if(rapido(paso(s,c,f)))b=c;else a=c}
        h=b;corte='velocidad'
      }
      avance(f,h,2)
      if(corte!=='propelente')break
    }
    if(p2<1e-6)p2=0
    fase='Vuelo libre'
    guardar(fuerza(null))
    evento('seco',corte==='fallo'?'Parada prematura de la segunda etapa (fallo impuesto)':
      corte==='velocidad'?'Corte: velocidad circular alcanzada':'Propelente agotado antes de alcanzar la velocidad')
    const o=orbita(...s.slice(0,4)),enOrbita=o.perigeo>=140000
    if(enOrbita){
      evento('carga','Separación de la carga útil. Órbita alcanzada')
      const tFin=t+o.periodo,inicio={...o}
      let i=0
      while(t<tFin-1e-6){avance({...fuerza(null),area:0},Math.min(1,tFin-t));if(++i%10===0||t>=tFin-1e-6)guardar(fuerza(null))}
      const f=orbita(...s.slice(0,4))
      return fin('Órbita','Perigeo '+(o.perigeo/1000).toFixed(1).replace('.',',')+' km, por encima del criterio de 140 km',
        {orbita:o,suelta,margen:p2,deriva:Math.abs(f.energia/inicio.energia-1)})
    }
    let i=0
    while(altura(s)>0&&t<20000){
      const denso=altura(s)<130000
      const r=Math.hypot(s[0],s[1]);cabeceo=Math.atan2((s[0]*s[2]+s[1]*s[3])/r,(s[1]*s[2]-s[0]*s[3])/r)
      const previo=s,tp=t
      avance(fuerza(null),denso?dt:1)
      if(altura(s)<=0){
        let a=0,b=denso?dt:1
        for(let j=0;j<40;j++){const c=(a+b)/2;if(altura(paso(previo,c,fuerza(null)))<=0)b=c;else a=c}
        s=paso(previo,b,fuerza(null));t=tp+b
      }
      if(++i%10===0||altura(s)<=0)guardar(fuerza(null))
    }
    guardar(fuerza(null));evento('impacto','Caída al mar. Carga útil perdida')
    return fin('Suborbital',(corte==='fallo'?'Parada prematura':'Propelente insuficiente')+
      '. Perigeo calculado '+(o.perigeo/1000).toFixed(0)+' km',{orbita:o,suelta,margen:p2})
  }
  // Trayectoria balística de la primera etapa vacía tras separarse.
  function caida(s,t,area){
    const serie=[]
    for(let i=0;i<40000;i++){
      if(i%10===0)serie.push({t,h:altura(s),s:R*Math.atan2(s[0],s[1]),v:Math.hypot(s[2],s[3]),x:s[0],y:s[1],vx:s[2],vy:s[3]})
      if(altura(s)<=0)break
      s=paso(s,.1,{motor:null,ux:0,uy:1,k:1,area});t+=.1
    }
    return serie
  }
  // Vuelo vertical 1D ya existente en motor.js, con el mismo formato de telemetría.
  function referencia(caso=0,motor){
    const simular=motor||(typeof module!=='undefined'?require('../motor'):{estudio})
    const r=simular.estudio(2)[caso]
    if(!r)throw Error('Caso inexistente')
    const p=r.p,corte=p.carga/p.flujo
    const serie=r.serie.map(({t,h,v,combustible},i,todo)=>{
      const on=t<corte&&combustible>0,m=p.seca+combustible,D=.5*p.rho*Math.exp(-h/8500)*p.cdA*v*v
      const T=on?p.empuje:0,quieto=r.estado==='Sin despegue'||(i===0&&T<=m*9.81)
      return {t,h,s:0,v,vr:v,vh:0,a:quieto?9.81:Math.abs(T-D)/m,q:.5*p.rho*Math.exp(-h/8500)*v*v,m,p1:combustible,p2:0,T,D,
        cabeceo:Math.PI/2,fase:r.estado==='Sin despegue'?'En la plataforma':on?'Empuje':'Ascenso sin empuje',x:0,y:R+h,vx:0,vy:v}
    })
    const eventos=[{t:0,tipo:'encendido',texto:'Encendido',h:0,v:0}]
    if(r.estado!=='Sin despegue'){
      const c=serie.find(f=>f.t>=corte)||serie.at(-1)
      eventos.push({t:corte,tipo:'meco',texto:'Fin del empuje',h:c.h,v:c.v})
      eventos.push({t:r.t,tipo:'apogeo',texto:'Punto más alto. El modelo termina aquí',h:r.max,v:0})
    }else eventos.push({t:r.t,tipo:'aborto',texto:'Propelente agotado sin despegar',h:0,v:0})
    let q=0,tq=0;for(const f of serie)if(f.q>q){q=f.q;tq=f.t}
    return {version:'motor.js 0.1',modelo:'vertical',p:{...p,caso},dt:.02,estado:r.estado,
      motivo:r.estado==='Sin despegue'?'Empuje de '+p.empuje+' N frente a un peso de '+((p.seca+p.carga)*9.81).toFixed(0)+' N':
        r.nombre+'. Altura máxima '+r.max.toFixed(2).replace('.',',')+' m',t:r.t,max:r.max,maxQ:{q,t:tq},maxA:Math.max(...serie.map(f=>f.a)),
      serie,eventos,control_m:r.diferencia_m}
  }
  // Interpolación de Hermite en posición. Escalares lineales. Nunca extrapola.
  function en(serie,t){
    const u=serie.at(-1)
    if(t<=serie[0].t)return {...serie[0],i:0}
    if(t>=u.t)return {...u,i:serie.length-1}
    let a=0,b=serie.length-1
    while(b-a>1){const c=(a+b)>>1;if(serie[c].t<=t)a=c;else b=c}
    const p=serie[a],q=serie[b],d=q.t-p.t,f=(t-p.t)/d,r={...p,i:a,t}
    for(const k of ['v','vr','vh','a','q','m','p1','p2','T','D','cabeceo'])if(k in p)r[k]=p[k]+(q[k]-p[k])*f
    const h=(x0,v0,x1,v1)=>{const f2=f*f,f3=f2*f
      return (2*f3-3*f2+1)*x0+(f3-2*f2+f)*d*v0+(3*f2-2*f3)*x1+(f3-f2)*d*v1}
    r.x=h(p.x,p.vx,q.x,q.vx);r.y=h(p.y,p.vy,q.y,q.vy)
    r.h=Math.max(0,Math.hypot(r.x,r.y)-R);r.s=p.s+(q.s-p.s)*f
    if(Math.abs(q.s-p.s)<1e5){let ang=Math.atan2(r.x,r.y)*R;const vuelta=2*Math.PI*R
      ang+=Math.round((r.s-ang)/vuelta)*vuelta;r.s=ang}
    return r
  }
  function exportar(r){
    return {contrato:'genesis.telemetria/v1',runId:[r.version,...Object.values(r.p),r.dt].join('|'),modelVersion:r.version,
      unidades:{t:'s',h:'m',s:'m',v:'m/s',a:'m/s2',q:'Pa',m:'kg',T:'N',D:'N'},
      marco:'Plano orbital, origen en el centro de la Tierra, sin rotación terrestre. s es distancia sobre la superficie',
      epoca:'t = 0 en el encendido. Sin fecha civil',procedencia:'Simulación determinista. No hay medición experimental',
      parametros:r.p,paso_s:r.dt,estado:r.estado,motivo:r.motivo,orbita:r.orbita||null,eventos:r.eventos,
      muestras:r.serie.map((f,i)=>({stepIndex:i,tStart_s:f.t,dt_s:i+1<r.serie.length?r.serie[i+1].t-f.t:null,h_m:f.h,s_m:f.s,v_ms:f.v,
        vr_ms:f.vr,vh_ms:f.vh,a_ms2:f.a,q_Pa:f.q,m_kg:f.m,empuje_N:f.T,arrastre_N:f.D,fase:f.fase}))}
  }
  return {version,MU,R,G0,nominal,limites,vehiculo,atmosfera,orbita,paso,volar,referencia,en,exportar,validar}
})()
if(typeof module!=='undefined')module.exports=Ascenso
