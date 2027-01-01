'use strict'
// Electricidad y agua caliente en la sala térmica. Cada número sale de CasosGenesis y AcopleGenesis (sesión B). Aquí solo se dibuja y se compara.
const Instalacion=(()=>{
  const X=88.6,Z=61.72,ANCHO=7.3,REPASO=54,DIA=86400,COLOR=['#a5bfc7','#338ced'] // sin cambios, con cambios
  const obstaculos={cajas:[[X-ANCHO/2,X+ANCHO/2,60.75,62,Infinity]],discos:[]}
  const PUESTOS={bateria:[X+1.2,61.2],horario:[X-.2,61.2],aislante:[X-1.62,61.2],casa:[X-2.85,61.2]}
  const CAMBIOS={aislante:{nombre:'Más aislante',ahora:'5 cm de aislante',luego:'10 cm de aislante'},bateria:{nombre:'Más batería',ahora:'Batería de 24,1 kWh',luego:'Batería de 28,9 kWh'},horario:{nombre:'Calentar con lo que sobra',ahora:'Calienta cuando el agua se enfría',luego:'Calienta también cuando sobra sol'}}
  const num=(v,d=1)=>v.toLocaleString('es-ES',{maximumFractionDigits:d,minimumFractionDigits:d}),kWh=j=>j/3.6e6
  const reloj=t=>'día '+Math.min(3,Math.floor(t/DIA)+1)+', '+String(Math.floor(t>=3*DIA?24:t%DIA/3600)).padStart(2,'0')+':'+String(Math.floor(t%3600/60)).padStart(2,'0')
  let cambios={aislante:false,bateria:false,horario:false},version=0,caso='enero';const guardadas={},IDS=['enero','febrero','julio'],nombreCaso=()=>CasosGenesis.CASOS.find(c=>c.id===caso).nombre
  const llave=c=>Object.keys(CAMBIOS).map(k=>c[k]?1:0).join('')
  function correr(c=cambios){return guardadas[caso+llave(c)]??=CasosGenesis.correr(caso,{...c})}
  function elegir(id){if(!IDS.includes(id))throw Error('Caso desconocido');caso=id;version++}
  function cambiar(k,v=!cambios[k]){if(!(k in CAMBIOS))throw Error('Cambio desconocido');cambios={...cambios,[k]:!!v};version++}
  // Lectura en un instante: energía y temperatura interpoladas dentro del paso, potencias medias del paso.
  function lectura(r,t){
    const s=r.serie,i=Math.max(0,Math.min(s.length-1,Math.floor(t/s[0].dt_s))),x=s[i],f=Math.max(0,Math.min(1,(t-x.t_s)/x.dt_s)),W=k=>x[k]/x.dt_s
    return {T_C:x.T0_K+(x.T_K-x.T0_K)*f-273.15,bateria_J:x.bateria0_J+(x.bateria_J-x.bateria0_J)*f,sol_W:W('generacion_J'),casa_W:W('casa_J'),falta_W:W('casaFalta_J'),pedida_W:W('pedida_J'),calor_W:W('recibida_J'),descarga_W:Math.max(0,(x.bateria0_J-x.bateria_J)/x.dt_s)}
  }
  const vacia=r=>r.serie.find(x=>x.bateria_J<=1)
  const METRICAS=[['Agua por debajo de 50 °C',r=>num(r.bajo_s/3600)+' h'],['Electricidad que le falta a la casa',r=>num(kWh(r.casaFalta_J))+' kWh'],['Calor que llega al agua',r=>num(kWh(r.calor_J),2)+' kWh'],['Agua al final',r=>num(r.T_final_K-273.15)+' °C'],['Sol desperdiciado',r=>num(kWh(r.vertido_J))+' kWh'],['La batería se vacía',r=>{const x=vacia(r);return x?reloj(x.t_s+x.dt_s):'No'}]]
  // Frases calculadas a partir de las corridas. No se recomienda ningún cambio.
  function avisos(c=cambios){
    const r=correr(c),base=correr({}),l=[]
    if(!r.serie.some(x=>x.generacion_J>x.casa_J))l.push(c.horario?'Calentar con lo que sobra no cambia nada aquí: en estos tres días el sol nunca da más de lo que gasta la casa.':'En estos tres días el sol nunca da más de lo que gasta la casa.')
    else if(c.horario){
      const o=correr({...c,horario:false}),h=(o.bajo_s-r.bajo_s)/3600,k=kWh(r.casaFalta_J-o.casaFalta_J),v=kWh(o.vertido_J-r.vertido_J)
      if(r.casaFalta_J===0&&o.casaFalta_J===0)l.push('No falta nada. Al calentar con lo que sobra, el agua acaba a '+num(r.T_final_K-273.15)+' °C en lugar de '+num(o.T_final_K-273.15)+' °C'+(v>.05?' y se desperdician '+num(v)+' kWh menos de sol.':'.'))
      else if(Math.abs(h)<.05&&Math.abs(k)<.005)l.push('Sobra sol a ratos, pero calentar con él no cambia nada en estos tres días.')
      else l.push('Calentar con lo que sobra: el agua pasa '+num(Math.abs(h))+' h '+(h>=0?'menos':'más')+' por debajo de 50 °C y a la casa le faltan '+num(Math.abs(k),2)+' kWh '+(k>=0?'más':'menos')+'.'+(k>0?' Lo que calienta el agua ya no carga la batería.':''))
    }else if(r.casaFalta_J===0)l.push('No falta nada en estos tres días.')
    if(c.aislante&&!r.calor_J&&r.bajo_s>base.bajo_s)l.push('Con más aislante el agua se enfría más despacio, pero el calentador no llega a encenderse antes de que la batería se vacíe. Pasa más horas por debajo de 50 °C.')
    if(r.casaFalta_J>0)l.push('La casa va primero. Cuando la batería se vacía, el calentador se queda sin nada.')
    return l
  }

  function crear(){
    const T=THREE,{Obra,cartel}=Nucleo,grupo=new T.Group(),o=new Obra(),gris='#59656d',azul='#1d4a63',naranja='#f08a24';grupo.position.set(X,0,Z);grupo.rotation.y=Math.PI
    const SOL=-3.05,BAT=-1.95,CUA=-.45,AGUA=.85,CASA=2.85
    o.caja('mate','#dfe6e8',0,0,-.02,ANCHO,4.35,.12).caja('pintura',azul,0,0,.35,ANCHO,.08,.8)
    // Panel solar en su soporte, cuadro eléctrico y peana de la casa.
    o.barra('metal',gris,[SOL,.08,.3],[SOL,1.1,.3],.03).caja('metal','#c9d2d6',SOL,1.02,.34,.8,.04,.62,.7).caja('pintura','#17365e',SOL,1.05,.355,.74,.02,.56,.7)
    o.caja('pintura','#dfe5e8',CUA,.55,.14,.72,1.1,.22).caja('pintura',naranja,CUA,1.65,.14,.72,.05,.24);for(let i=0;i<4;i++)o.caja('pintura','#22303a',CUA-.21+i*.14,.72,.255,.09,.16,.02)
    o.caja('mate','#9aa6ad',CASA,.08,.38,1.1,.62,.62).caja('pintura','#f3f6f7',CASA,.7,.38,.82,.5,.46).caja('pintura','#7d4a35',CASA,.7,.615,.13,.27,.01);for(const s of [-1,1])o.caja('pintura',azul,CASA+s*.22,1.27,.38,.54,.04,.56,0,0,-s*.5)
    o.cil('mate','#4a555c',AGUA,.08,.42,.36,.1)
    // Canalizaciones por encima de los equipos. Los pulsos siguen estas mismas líneas.
    const rutas={sol:[[SOL,1.3],[SOL,1.9],[CUA-.2,1.9],[CUA-.2,1.7]],descarga:[[BAT,1.56],[BAT,1.8],[CUA-.05,1.8],[CUA-.05,1.7]],calor:[[CUA+.1,1.7],[CUA+.1,1.8],[AGUA,1.8],[AGUA,1.6]],casa:[[CUA+.25,1.7],[CUA+.25,1.9],[CASA,1.9],[CASA,1.45]]}
    for(const r of Object.values(rutas))for(let i=1;i<r.length;i++)o.barra('metal','#8a979f',[...r[i-1],.12],[...r[i],.12],.014,6)
    grupo.add(o.grupo())
    const malla=(g,m,x,y,z)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=true;grupo.add(q);return q},std=(color,x={})=>new T.MeshStandardMaterial({color,roughness:.5,...x}),liso=color=>new T.MeshBasicMaterial({color})
    // Batería: cinco módulos iguales y un sexto que solo existe con el cambio. Un 20 % más es justo un módulo.
    const modulos=Array.from({length:6},(_,i)=>{const y=.12+i*.235,g=new T.Group();g.position.set(BAT,y,.36);const c=new T.Mesh(new T.BoxGeometry(.72,.215,.44).translate(0,.11,0),std('#22303a'));c.castShadow=true;const b=new T.Mesh(new T.BoxGeometry(.6,.07,.01).translate(.3,0,0),liso('#5fe3ba'));b.position.set(-.3,.11,.226);const f=new T.Mesh(new T.BoxGeometry(.62,.09,.006),liso('#0c171d'));f.position.set(0,.11,.222);g.add(c,f,b);grupo.add(g);return {g,b}})
    const d=Termica.derivar(AcopleGenesis.CASA.deposito),R=d.diametro_m/2,H=d.altura_m,agua=std('#e8b04a',{roughness:.42}),chapa=std('#dfe5e8',{roughness:.35,metalness:.3,side:T.DoubleSide}),lana=std('#e5c46a',{roughness:1,side:T.DoubleSide})
    malla(new T.CylinderGeometry(R,R,H,40),agua,AGUA,.2+H/2,.42)
    const fundas=[.05,.1].map(e=>{const g=new T.Group(),a=.95,b=2*Math.PI-1.5;g.position.set(AGUA,.2+H/2,.42);g.add(new T.Mesh(new T.CylinderGeometry(R+e,R+e,H+.04,48,1,true,a,b),chapa));for(const s of [-1,1]){const q=new T.Mesh(new T.RingGeometry(R,R+e,48,1,a-Math.PI/2,b),lana);q.rotation.x=-Math.PI/2;q.position.y=s*(H/2+.02);g.add(q)}for(const q of [a,a+b]){const p=new T.Mesh(new T.PlaneGeometry(e,H+.04),lana);p.position.set(Math.sin(q)*(R+e/2),0,Math.cos(q)*(R+e/2));p.rotation.y=q-Math.PI/2;g.add(p)}grupo.add(g);return g})
    const resistencia=malla(new T.BoxGeometry(.16,.12,.05),liso('#33434b'),AGUA+.02,.34,.42+R),ventanas=[-.25,.25].map(x=>malla(new T.BoxGeometry(.15,.16,.01),liso('#ffd98a'),CASA+x,1,.616))
    const interruptores=Object.fromEntries(Object.keys(CAMBIOS).map((k,i)=>{const x=X-PUESTOS[k][0],b=malla(new T.BoxGeometry(.3,.42,.08),std('#f3f6f7'),x,1.2,.08),p=new T.Group();p.position.set(x,1.16,.13);const m=new T.Mesh(new T.BoxGeometry(.05,.19,.04).translate(0,.09,0),std(naranja));p.add(m);grupo.add(p);const l=malla(new T.SphereGeometry(.025,12,8),liso('#33434b'),x+.1,1.35,.125),c=cartel(.5,.13,['AISLANTE','BATERÍA','HORARIO'][i],{fondo:'#14394b'});c.position.set(x,1.5,.13);grupo.add(c);return [k,{p,l}]}))
    const pulsos=Object.fromEntries(Object.entries(rutas).map(([k,r])=>{const tramo=r.slice(1).map((p,i)=>Math.hypot(p[0]-r[i][0],p[1]-r[i][1])),largo=tramo.reduce((a,b)=>a+b);return [k,{largo,en(f){let s=f*largo,i=0;while(i<tramo.length-1&&s>tramo[i])s-=tramo[i++];const q=s/tramo[i];return [r[i][0]+(r[i+1][0]-r[i][0])*q,r[i][1]+(r[i+1][1]-r[i][1])*q]},bolas:Array.from({length:Math.ceil(largo/.45)},()=>malla(new T.SphereGeometry(.03,10,8),liso(k==='calor'?'#ff7a4d':'#ffd24a'),0,0,.14))}]}))
    const pantalla=(w,h,px,y)=>{const c=document.createElement('canvas');c.width=w*px;c.height=h*px;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(w,h),liso('#ffffff'));m.material.map=t;m.position.set(0,y,.05);grupo.add(m);return {g:c.getContext('2d'),t,W:c.width,H:c.height}}
    const mural=pantalla(7.1,1.95,190,3.32),tira=pantalla(7.1,.32,190,2.15)
    const tx=(g,s,x,y,tam,c='#e9f2f4',peso=500,lado='left',ancho=0)=>{g.fillStyle=c;g.textAlign=lado;g.font=peso+' '+tam+'px system-ui,sans-serif';if(ancho)while(g.measureText(s).width>ancho&&s.length>4)s=s.slice(0,-2).trimEnd()+'…';g.fillText(s,x,y)}
    let t0=0,fase=null,visto=-1,ultimo=-1,lec=null
    function pintar(t){
      const g=mural.g,W=mural.W,H_=mural.H,base=correr({}),r=correr(),activos=Object.keys(CAMBIOS).filter(k=>cambios[k]),dos=activos.length?[base,r]:[base],fin=3*DIA;g.fillStyle='#071c26';g.fillRect(0,0,W,H_)
      tx(g,nombreCaso()+'. Simulación con supuestos, sin validar',24,36,25,'#a5bfc7',500,'left',860);tx(g,reloj(t),900,36,28,'#fff',650)
      const x0=96,x1=860,SX=s=>x0+(x1-x0)*s/fin,graf=(y1,y0,a,b,marcas,u,valor,ini)=>{const Y=v=>y0-(y0-y1)*(v-a)/(b-a);for(const v of marcas){g.strokeStyle=v===50?'#b98a3a':'#24434f';g.lineWidth=1.5;g.beginPath();g.moveTo(x0,Y(v));g.lineTo(x1,Y(v));g.stroke();tx(g,v+' '+u,x0-10,Y(v)+7,19,'#a5bfc7',500,'right')}
        dos.forEach((k,i)=>{g.strokeStyle=dos.length===1?COLOR[1]:COLOR[i];g.lineWidth=4;g.beginPath();g.moveTo(x0,Y(ini(k)));k.serie.forEach((s,j)=>{if(j%4===3)g.lineTo(SX(s.t_s+s.dt_s),Y(valor(s)))});g.stroke()})}
      graf(66,182,0,30,[0,10,20,30],'kWh',s=>kWh(s.bateria_J),k=>kWh(k.serie[0].bateria0_J));graf(212,318,...(caso==='julio'?[45,70,[50,60]]:[35,65,[40,50,60]]),'°C',s=>s.T_K-273.15,k=>k.serie[0].T0_K-273.15)
      tx(g,'Batería',x1-8,86,21,'#e9f2f4',600,'right');tx(g,'Agua',x1-8,232,21,'#e9f2f4',600,'right');for(let i=0;i<=3;i++)tx(g,i*24+' h',SX(i*DIA),H_-10,18,'#a5bfc7',500,i===3?'right':i?'center':'left')
      g.strokeStyle='#e9f2f4';g.lineWidth=2;g.beginPath();g.moveTo(SX(t),62);g.lineTo(SX(t),322);g.stroke()
      const c1=1000,c2=1325;if(dos.length===2){g.fillStyle=COLOR[0];g.fillRect(900,60,22,7);tx(g,'Sin cambios',930,70,21,'#a5bfc7');g.fillStyle=COLOR[1];g.fillRect(1080,60,22,7)}tx(g,dos.length===2?activos.map(k=>({aislante:'aislante',bateria:'batería',horario:'horario'}[k])).join(' + '):'Equipo de partida, sin cambios',dos.length===2?1110:900,70,21,'#a5bfc7',500,'left',dos.length===2?225:430)
      METRICAS.forEach(([n,f],i)=>{const y=98+i*45;tx(g,n,900,y,18,'#a5bfc7');const a=f(base),b=f(r);tx(g,dos.length===2?a+'  →  '+b+(a===b?'  (igual)':''):a,900,y+22,22,'#fff',650,'left',430)});mural.t.needsUpdate=true
      const k=tira.g,l=lec,col=[[SOL,'Sol',num(l.sol_W/1000,2)+' kW'],[BAT,'Batería',num(kWh(l.bateria_J))+' kWh'],[CUA,'Calentador',l.calor_W>1?num(l.calor_W/1000,2)+' kW':l.pedida_W>1?'pide y no hay':'apagado'],[AGUA,'Agua',num(l.T_C)+' °C'],[CASA,'Casa',l.falta_W>1?'faltan '+num(l.falta_W/1000,2)+' kW':num(l.casa_W/1000,2)+' kW']]
      k.fillStyle='#0d2c39';k.fillRect(0,0,tira.W,tira.H);for(const [x,n,v] of col){const u=Math.max(95,Math.min(tira.W-105,tira.W*(x/7.1+.5)));tx(k,n,u,22,19,'#a5bfc7',500,'center');tx(k,v,u,50,25,/falta|pide/.test(v)?'#ffb454':'#fff',650,'center')}tira.t.needsUpdate=true
    }
    const frio=new T.Color('#2e7fd0'),tibio=new T.Color('#e8b04a'),cal=new T.Color('#e2472f'),api={grupo,t:0,actualizar,get lectura(){return lec},estado:()=>({modulos:modulos.filter(m=>m.g.visible).length,llenos:modulos.reduce((a,m)=>a+(m.g.visible&&m.b.visible?m.b.scale.x:0),0),funda:fundas.findIndex(f=>f.visible),ventanas:ventanas[0].material.color.getHexString(),pulsos:Object.fromEntries(Object.entries(pulsos).map(([k,p])=>[k,p.bolas[0].visible]))})}
    function actualizar(t,cerca){
      if(visto!==version){if(visto<0)fase=null;visto=version;ultimo=-1;const r=correr();fundas.forEach((f,i)=>f.visible=i===(cambios.aislante?1:0));for(const [k,i] of Object.entries(interruptores)){i.p.rotation.z=cambios[k]?-.75:.75;i.l.material.color.set(cambios[k]?'#5fe3ba':'#33434b')}}
      if(fase===null)fase=t;const s=3*DIA*Math.min(1,((t-fase)%(REPASO+5))/REPASO);api.t=s;lec=lectura(correr(),s);grupo.visible=cerca;if(!cerca)return
      const cap=AcopleGenesis.CASA.bateria.capacidad*3.6e6/5;modulos.forEach((m,i)=>{m.g.visible=i<5||cambios.bateria;const f=Math.max(0,Math.min(1,lec.bateria_J/cap-i));m.b.visible=f>.002;m.b.scale.x=Math.max(.002,f);m.b.material.color.set(lec.bateria_J<cap?'#ffb454':'#5fe3ba')})
      const q=Math.max(0,Math.min(1,lec.T_C/80));if(q<.5)agua.color.copy(frio).lerp(tibio,q*2);else agua.color.copy(tibio).lerp(cal,q*2-1)
      resistencia.material.color.set(lec.calor_W>1?'#ff5a2c':lec.pedida_W>1?'#ffb454':'#33434b');const luz=1-lec.falta_W/Math.max(1,lec.casa_W);ventanas.forEach(v=>v.material.color.set('#2b3940').lerp(tibio,luz))
      const flujo={sol:lec.sol_W,descarga:lec.descarga_W,calor:lec.calor_W,casa:lec.casa_W-lec.falta_W};for(const [k,p] of Object.entries(pulsos))p.bolas.forEach((b,i)=>{b.visible=flujo[k]>1;if(!b.visible)return;const [x,y]=p.en((t*.45/p.largo+i/p.bolas.length)%1);b.position.x=x;b.position.y=y;b.scale.setScalar(Math.min(1.5,.55+Math.sqrt(flujo[k]/1500)))})
      if(t-ultimo>.25||t<ultimo){ultimo=t;pintar(s)}
    }
    return api
  }

  function montar(caja){
    const el=(t,a={},...h)=>{const e=document.createElement(t);for(const [k,v] of Object.entries(a))k.startsWith('on')?e[k]=v:k==='class'?e.className=v:e.setAttribute(k,v);e.append(...h.flat());return e}
    const salida=el('div',{'aria-live':'polite'}),lista=el('select',{name:'caso'},IDS.map(i=>{const o=el('option',{value:i},CasosGenesis.CASOS.find(c=>c.id===i).nombre);o.selected=i===caso;return o})),casillas=Object.entries(CAMBIOS).map(([k,c])=>{const i=el('input',{type:'checkbox',name:k});i.checked=cambios[k];i.onchange=()=>{cambiar(k,i.checked);pintar()};return el('label',{class:'casilla'},i,el('span',{},c.nombre+'. '+c.ahora+' → '+c.luego[0].toLowerCase()+c.luego.slice(1)))})
    lista.onchange=()=>{elegir(lista.value);pintar()}
    function pintar(){
      const a=correr({}),b=correr();salida.replaceChildren(el('div',{class:'tabla'},el('table',{},el('tr',{},...['En tres días','Sin cambios','Con lo marcado'].map(x=>el('th',{},x))),...METRICAS.map(([n,f])=>el('tr',{},el('td',{},n),el('td',{},f(a)),el('td',{},f(b)))))),...avisos().map(x=>el('p',{},x)))
    }
    const bajar=()=>{const a=el('a',{href:URL.createObjectURL(new Blob([JSON.stringify({cambios,...correr()},null,1)],{type:'application/json'})),download:'genesis-electricidad-calor-'+caso+'-'+llave(cambios)+'.json'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
    caja.append(el('p',{},'Tres días sin red. La misma batería alimenta la casa y calienta el agua. Cada cambio se ve en la instalación de la sala.'),el('div',{class:'dosColumnas'},el('div',{},el('h3',{},'Elige el sol'),el('label',{},el('span',{class:'oculto'},'Caso'),lista),el('h3',{},'Prueba un cambio'),...casillas,el('p',{class:'fila'},el('button',{onclick:bajar},'Exportar la serie'))),salida),el('p',{class:'fino'},'Simulación con supuestos, sin validar. Casa, batería y depósito de referencia, con el sol de un año típico a 45° N. Ningún cambio se presenta como el mejor: depende de la casa y del tiempo.'))
    pintar();return {desmontar(){caja.replaceChildren()}}
  }
  return {X,Z,PUESTOS,CAMBIOS,METRICAS,obstaculos,correr,cambiar,elegir,IDS,lectura,avisos,crear,montar,get cambios(){return cambios},get caso(){return caso}}
})()
if(typeof module!=='undefined')module.exports=Instalacion
