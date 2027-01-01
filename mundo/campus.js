'use strict'
const Campus=(()=>{
  const {color,limitar}=typeof module!=='undefined'?require('./camara'):Camara
  const mesa=typeof module!=='undefined'?require('./banco'):Banco
  const destinos={
    banco:mesa.vista,
    plaza:{x:0,z:-17,giro:0,inclina:.085,nombre:'Plaza central'},
    energia:{x:-7,z:3,giro:0,inclina:0,nombre:'Laboratorio de energía'},
    observatorio:{x:7,z:3,giro:0,inclina:0,nombre:'Observatorio'},
    campo:{x:-12,z:-10.5,giro:-.85,inclina:-.06,nombre:'Campo solar'}
  }
  function construir() {
    const caras=[],obstaculos=[],letreros=[],indicadores=[]
    const pol=(v,c,k)=>caras.push({v,c:color(c,k)})
    const tope=(x,z,w,d)=>obstaculos.push([x-w/2,z-d/2,x+w/2,z+d/2])
    const cartel=(x,y,z,t,tam=.43,max=38,col='#e9ffff',destino)=>letreros.push({pos:[x,y,z],tam,max,destino,
      texto:typeof t==='string'?()=>t:t,tono:typeof col==='string'?()=>col:col})
    function suelo(x,y,z,w,d,c) {
      const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2
      pol([l,y,a,r,y,a,r,y,b,l,y,b],c)
    }
    function caja(x,y,z,w,h,d,c,solido=false) {
      const l=x-w/2,r=x+w/2,a=z-d/2,b=z+d/2,t=y+h
      if(solido)tope(x,z,w,d)
      pol([l,y,a,r,y,a,r,t,a,l,t,a],c,.96)
      pol([l,y,b,r,y,b,r,t,b,l,t,b],c,.72)
      pol([l,y,a,l,y,b,l,t,b,l,t,a],c,.69)
      pol([r,y,a,r,y,b,r,t,b,r,t,a],c,.84)
      pol([l,t,a,r,t,a,r,t,b,l,t,b],c,1.08)
      if(y>.06)pol([l,y,a,r,y,a,r,y,b,l,y,b],c,.58)
    }
    const tau=2*Math.PI
    function cilindro(x,y,z,r,h,fin,c,n=12){
      for(let j=0;j<n;j++){
        const a=tau*j/n,b=tau*(j+1)/n
        const punto=(ang,radio,altura)=>[x+radio*Math.cos(ang),altura,z+radio*Math.sin(ang)]
        pol([...punto(a,r,y),...punto(b,r,y),...punto(b,fin,y+h),...punto(a,fin,y+h)],c,.84+.18*Math.cos(a+1.23))
        if(fin>0)pol([...punto(a,fin,y+h),...punto(b,fin,y+h),x,y+h,z],c)
      }
    }
    let seed=305
    const azar=()=>((seed=seed*16807%2147483647)/2147483647)
    // Perfil lejano sintético. Las montañas no representan una ubicación real.
    for(const [radio,altura,paleta] of [[145,47,['91aec0','7798b2','b5c9d1']],[94,20,['52818b','618d94','406c79']]]){
      const cresta=[]
      for(let j=0;j<68;j++){
        const a=tau*j/68
        cresta.push([radio*Math.sin(a),altura*(.23+azar()*.65),radio*Math.cos(a)])
      }
      cresta.forEach(([x,y,z],j)=>{
        const [u,v,w]=cresta[(j+1)%cresta.length]
        pol([x,-2,z,u,-2,w,x,y,z],paleta[j%3])
        pol([x,y,z,u,v,w,u,-2,w],paleta[(j+1)%3])
        if(y>30)pol([x,y+.01,z,(x*.74+u*.26)*.999,y*.67,(z*.74+w*.26)*.999,x*.999,y*.73,z*.999],'e6f3f5')
      })
    }
    suelo(0,-.02,0,205,205,'7fa989')
    suelo(0,0,0,32,55,'b8c5c6')
    for(let i=-14;i<=14;i+=2)suelo(i,.003,0,.026,54,'92a9ad')
    for(let z=-26;z<28;z+=2)suelo(0,.004,z,32,.028,'92a9ad')
    for(const x of [-7,7]){
      suelo(x,.006,-4,3.8,13,'dde0d8')
      for(const i of [-1,1])suelo(x+i*1.82,.008,-4,.09,13,'eeae55')
    }
    suelo(0,.009,-11,32,3,'d9dfdb')
    suelo(0,.009,-17,3.8,10,'d9dfdb')
    for(const x of [-1.76,1.76])suelo(x,.011,-17,.08,10,'f1a749')
    function pino(x,z,h){
      const verde=azar()>.5?'296c60':'317060'
      caja(x,0,z,.17,h*.45,.17,'754b3c')
      cilindro(x,h*.19,z,h*.23,h*.48,0,verde,7)
      cilindro(x,h*.42,z,h*.19,h*.55,0,'41816d',7)
      if(Math.abs(x)<25&&Math.abs(z)<25)tope(x,z,.85,.85)
    }
    for(let i=0;i<106;i++){
      const a=i/106*tau,r=30+azar()*25
      pino(r*Math.sin(a),r*Math.cos(a),3+azar()*9)
    }
    // Mantener libres las dos diagonales que unen la plaza con las puertas.
    for(const lado of [-1,1])for(const [distancia,z] of [[11,-17],[11,-7],[4,-17],[2.65,-4.8]]){
      const x=lado*distancia
      suelo(x+.24,.013,z+.3,2.7,3.6,'829b96')
      caja(x,0,z,2.25,.36,2.9,'e4e6d9',true)
      caja(x,.36,z,2.03,.12,2.68,'44846a')
      if(Math.abs(x)>5 || z<-8)pino(x,z,3+azar()*1.7)
      for(let i=0;i<7;i++)cilindro(x+azar()*1.6-.8,.46,z+azar()*2-1,.25,.3,.14,'96bf69',6)
    }
    function tecnico(x,z,ropa,piel,pelo) {
      tope(x,z,.47,.38)
      suelo(x+.1,.017,z+.06,.57,.45,'72858b')
      for(const d of [-.115,.115]){
        caja(x+d,.02,z,.18,.77,.21,'2a455b')
        caja(x+d,.02,z-.045,.19,.1,.33,'263440')
        caja(x+2.35*d,.91,z,.16,.46,.24,ropa)
        caja(x+2.35*d,.78,z-.025,.135,.16,.18,piel)
      }
      caja(x,.68,z,.45,.72,.31,ropa)
      caja(x,1.4,z,.15,.13,.16,piel)
      caja(x,1.47,z,.315,.32,.305,piel)
      caja(x,1.72,z,.34,.11,.34,pelo)
      caja(x,1.62,z+.11,.34,.14,.12,pelo)
      for(const d of [-.08,.08])caja(x+d,1.595,z-.155,.055,.036,.014,'18273a')
      caja(x,1.59,z-.16,.32,.071,.016,'23323f')
      caja(x,.69,z-.16,.048,.71,.012,'1d7284')
      caja(x-.128,1.21,z-.16,.099,.085,.014,'ffa340')
      caja(x+.14,1,z-.26,.36,.25,.04,'152738')
      caja(x+.14,1.03,z-.29,.30,.18,.02,'47869e')
    }
    const cal='e2e8e7',mar='193946',vidrio='2a6073',naranja='ffac41',aqua='55e9c2'
    for(const x of [-7,7]){
      const iz=x<0,acento=iz?naranja:aqua
      // Planta de 11 × 10 m. Huecos transitables de 3 m.
      suelo(x+.68,.015,5.6,12.7,11.4,'768c92')
      suelo(x,.023,5.5,11,10.8,'8da6b1')
      for(const i of [-1,1]){
        caja(x+i*5.4,0,5.4,.22,4.4,10.6,cal,true)
        caja(x+i*3.5,0,.2,4,4.3,.28,cal,true)
        caja(x+i*3.5,.9,.03,3.85,2.15,.11,vidrio)
        caja(x+i*3.5,2.4,-.038,3.85,.54,.04,'467f94')
        for(let l=-1;l<=1;l++)caja(x+i*3.5+l,.89,-.06,.08,2.21,.13,mar)
        caja(x+i*3.5,.1,-.06,4,.65,.13,mar)
        caja(x+i*1.54,.02,-.05,.2,3.52,.62,acento,true)
        caja(x+i*5.38,.02,-.73,.27,4.38,.38,mar,true)
        caja(x+i*3,3.96,5.4,1.4,.15,7,'e1fbff')
        caja(x+i*2.7,.04,5.3,.1,.02,8,acento)
      }
      caja(x,0,10.6,11,4.4,.26,mar,true)
      caja(x,3.3,.2,3.1,1,.29,cal)
      caja(x,4.26,4.89,11.9,.45,11.84,mar)
      caja(x,4.7,4.89,12,.17,11.99,acento)
      caja(x,4.87,4.89,12,.25,11.99,cal)
      caja(x,3.1,-.36,8.8,.89,.54,mar)
      for(const i of [-1,1])caja(x+i*4.12,3.25,-.65,.18,.55,.09,acento)
      cartel(x,3.55,-.68,iz?'01   ENERGÍA':'02   OBSERVATORIO',.55,32,iz?'#ffcd79':'#81ffe3',iz?'energia':'observatorio')
      caja(x,.025,7.8,4,.93,1.25,'304c5d',true)
      caja(x,.96,7.8,4.22,.13,1.52,cal)
      for(const i of [-1,1]){
        caja(x+i*.98,1.09,7.74,.22,.33,.2,mar)
        caja(x+i*.98,1.32,7.74,1.59,.78,.14,mar)
        caja(x+i*.98,1.36,7.66,1.49,.7,.04,'144360')
        for(let j=0;j<10;j++){
          indicadores.push({cara:caras.length,indice:i<0?0:1,umbral:j/10})
          caja(x+i*.98-.63+j*.14,1.51,7.63,.095,.34,.02,acento)
        }
        cartel(x+i*.98,1.17,7.52,i<0?'Tierra':'Luna',.115,5)
      }
      caja(x,1.34,10.38,7,2.58,.1,'0e2638')
      caja(x,3.92,10.28,7,.05,.13,acento)
      cartel(x,3.22,10.27,iz?'FARADAY  /  RESERVA':'KEPLER  /  TELEMETRÍA',.245,10)
      cartel(x,2.50,10.22,d=>d.map((s,i)=>(i?'Luna':'Tierra')+' '+(iz?
        Math.round(s.carga)+' Wh':s.luz?'Sol':'Sombra')).join('  ·  '),.195,9,
        d=>d.some(s=>s.corte)?'#ffa28f':'#91f7dd')
      tecnico(x-2.65,6,cal,iz?'bc7956':'e4a77a',iz?'342733':'593433')
      cartel(x-2.65,2.2,6,iz?'Faraday':'Kepler',.19,7)
      if(iz){
        for(let k=0;k<4;k++){
          const z=2.7+k*1.8
          caja(x+4.57,.04,z,1.06,2.3,1.27,mar,true)
          for(let l=0;l<5;l++){
            caja(x+4,.24+l*.4,z,.12,.32,1.15,'acc1c5')
            caja(x+3.915,.29+l*.4,z-.37,.07,.07,.23,aqua)
          }
        }
        for(const z of [1.6,3.8,6,8.2]) {
          caja(x,5.15,z,9,.24,1.86,'1d3858')
          for(let k=-4;k<=4;k++)caja(x+k,5.39,z,.91,.05,1.68,'386299')
        }
        for(let j=0;j<3;j++){
          cilindro(x-3.6+j*1.3,5.19,5,.54,1.96,.54,'9eb4bf')
          cilindro(x-3.6+j*1.3,6.6,5,.55,.24,.55,naranja)
        }
      } else {
        cilindro(x,5,5,4.3,.85,4.3,mar,28)
        cilindro(x,5.74,5,4.34,.19,4.34,acento,28)
        for(let i=0;i<9;i++){
          const a=Math.PI*i/18,b=Math.PI*(i+1)/18
          cilindro(x,5.93+4.27*Math.sin(a),5,4.27*Math.cos(a),4.27*(Math.sin(b)-Math.sin(a)),4.27*Math.cos(b),i%3===0?'c1d1d8':'f2f6f7',28)
        }
        // Ranura meridiana de la cúpula y telescopio inclinado.
        for(let i=0;i<14;i++){
          const a=i*Math.PI/28,b=a+Math.PI/28
          const v=(ang,dx)=>[x+dx,5.93+4.31*Math.sin(ang),5-4.31*Math.cos(ang)]
          pol([...v(a,-.75),...v(a,.75),...v(b,.75),...v(b,-.75)],mar)
        }
        for(let i=0;i<16;i++){
          const a=i*tau/16,b=(i+1)*tau/16
          const v=(t,ang,r)=>[x+r*Math.cos(ang),6+t*.67+r*Math.sin(ang)*.74,5-t*.74+r*Math.sin(ang)*.67]
          for(const [s,t,r,c] of [[4,7,.58,mar],[6.8,7.2,.69,cal],[7.2,7.32,.66,'37768b']]){
            pol([...v(s,a,r),...v(s,b,r),...v(t,b,r),...v(t,a,r)],c,.8+.19*Math.sin(a))
          }
          pol([...v(7.32,a,.66),...v(7.32,b,.66),...v(7.32,0,0)],'10293e')
        }
        for(const side of [-1,1]){
          cilindro(x+side*4,0,5,.76,1.22,.42,'31536a')
          cilindro(x+side*4,1.22,5,.46,.48,.62,cal)
          cilindro(x+side*4,1.7,5,.62,.18,.62,aqua)
          tope(x+side*4,5,1.55,1.55)
        }
      }
    }
    for(const x of [-20,-15,15,20])for(const z of [-6,-1,4,9]){
      tope(x,z,4.4,2.5)
      caja(x,.02,z,.29,1.50,.29,mar)
      suelo(x+.36,.02,z+.51,4.51,2.8,'557c73')
      const a=(u,v)=>[x+u,1.6+v*.45,z+v]
      pol([...a(-2.2,-1.23),...a(2.2,-1.23),...a(2.2,1.23),...a(-2.2,1.23)],'b6d6d7')
      for(let i=0;i<6;i++)for(let j=0;j<3;j++){
        const b=(u,v)=>{const p=a(-2.18+i*.725+u,-1.21+j*.81+v);p[1]+=.015;return p}
        pol([...b(0,0),...b(.7,0),...b(.7,.78),...b(0,.78)],(i+j)%3?'204b85':'285e96')
      }
    }
    for(const s of [-1,1]) {
      for(const z of [-3,-13,15]){
        caja(13*s,0,z,.14,4.06,.14,mar,true)
        caja(13*s,4,z,1.33,.16,.39,mar)
        caja(13*s,3.93,z,1.19,.08,.29,'ffeda9')
      }
      for(const z of [-21,18])for(const x of [3,8,14,20])pino(x*s,z,3+azar()*3)
    }
    tecnico(1.95,-1.7,'f99d37','bb734e','252d35')
    cartel(1.95,2.25,-1.7,'Minerva',.2,7)
    const refrescar=mesa.construir({caras,caja,cartel})
    function actualizar(datos,estadoBanco){
      refrescar(estadoBanco)
      for(const {cara,indice,umbral} of indicadores){
        const d=datos[indice]
        const rgb=color(d.corte?'fb755f':d.fraccion>umbral?'5ce3bf':'28526b')
        for(let j=0;j<6;j++)caras[cara+j].c=rgb
      }
    }
    return {caras,obstaculos,letreros,actualizar}
  }
  function zona(p) {
    if(p.x>-10.68&&p.x<-7.3&&Math.abs(p.z-mesa.vista.z)<1.76&&Math.sin(p.giro)<-.48)return 'banco'
    if(p.z>.34&&p.z<10.5 && Math.abs(Math.abs(p.x)-7)<5.4)return p.x<0?'energia':'observatorio'
    if(Math.abs(p.x)>12 && p.z<12 && p.z>-12)return 'campo'
    return 'plaza'
  }
  function mover(p,mundo,lateral,frente) {
    const pasos=Math.max(1,Math.ceil(Math.hypot(lateral,frente)/.12))
    const dx=(Math.cos(p.giro)*lateral+Math.sin(p.giro)*frente)/pasos
    const dz=(Math.cos(p.giro)*frente-Math.sin(p.giro)*lateral)/pasos
    const libre=(x,z)=>transitable(mundo,x,z)
    for(let j=0;j<pasos;j++) {
      if(libre(p.x+dx,p.z))p.x+=dx
      if(libre(p.x,p.z+dz))p.z+=dz
    }
  }
  function transitable(mundo,x,z){
    return Math.abs(x)<24&&Math.abs(z)<24&&!mundo.obstaculos.some(([l,a,r,b])=>
      x>l-.28&&x<r+.28&&z>a-.28&&z<b+.28)
  }
  // Tramos rectos por los pasillos. Se comprueba cada tramo antes de salir.
  function ruta(p,mundo,nombre){
    if(!['energia','observatorio'].includes(nombre)||p.z>=0)return []
    const {x,z}=destinos[nombre],puerta={x,z:-1.55},fin={x,z}
    function libre(a,b){
      const pasos=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.06)
      for(let j=1;j<=pasos;j++){
        if(!transitable(mundo,a.x+(b.x-a.x)*j/pasos,a.z+(b.z-a.z)*j/pasos))return false
      }
      return true
    }
    const caminos=[[],[{x,z:-11}],[{x:0,z:-11}],[{x:p.x,z:-11},{x,z:-11}],
      [{x:0,z:-11},{x,z:-11}],[{x:0,z:-17}]]
    for(const vertices of caminos){
      const puntos=[...vertices,puerta,fin]
      if(puntos.every((v,i)=>libre(i?puntos[i-1]:p,v)))return puntos
    }
    return []
  }
  return {destinos,construir,zona,mover,ruta}
})()
if(typeof module!=='undefined')module.exports=Campus
