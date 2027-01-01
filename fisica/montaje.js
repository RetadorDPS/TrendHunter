'use strict'
// Planificador determinista del montaje virtual. Tiempos en segundos simulados, posiciones en metros.
// Las duraciones salen de recorridos, velocidades, uniones y puntos de control declarados.
// El azar de las inspecciones usa una semilla visible. Los trabajadores siguen reglas, no IA.
const Montaje=(()=>{
  const version='fisica/montaje 1.0'
  const SOPORTE=2,RECOGIDA=[-7,0],CARRO=1.6,GANCHO=30,CARRIL_ROBOT=-9.4
  const V=typeof module!=='undefined'?require('./ascenso'):Ascenso
  const ve=V.vehiculo
  const piezas=[
    {id:'motores',nombre:'Sección de motores',alto:2.2,masa:1500,previo:'soldadura'},
    {id:'tanque1',nombre:'Depósito inferior',alto:5,masa:900,previo:'soldadura'},
    {id:'tanque2',nombre:'Depósito superior',alto:5,masa:900,previo:'soldadura'},
    {id:'interetapa',nombre:'Interetapa',alto:1.8,masa:500,previo:'soldadura'},
    {id:'etapa2',nombre:'Segunda etapa',alto:4.2,masa:950,previo:'soldadura'},
    {id:'satelite',nombre:'Satélite y adaptador',alto:2.6,masa:400,previo:'ensayo'},
    {id:'cofia',nombre:'Cofia',alto:4.6,masa:250,previo:'limpieza'}
  ]
  // El satélite queda dentro de la cofia: ambos se apoyan en la segunda etapa.
  let y=SOPORTE
  piezas.forEach((p,i)=>{p.base=y;p.ranura=[-32+3.3*i,-6];if(p.id!=='satelite')y+=p.alto})
  const alturaTotal=y-SOPORTE
  const supuestos={
    velocidadSoldadura:.005,cordones:2,velocidadCarro:.4,cargaCarro:420,velocidadGancho:.06,velocidadPuente:.25,
    enganche:360,soltar:240,uniones:48,porUnion:75,puntos:24,porPunto:45,correccion:2400,tolerancia_mm:.6,
    desvioMedio_mm:.35,desvioTipico_mm:.2
  }
  const plantilla=[['grúa',2],['logística',2],['soldadura',2],['montaje',4],['inspección',2]]
  const equipo=plantilla.flatMap(([rol,n])=>Array.from({length:n},(_,i)=>({rol,nombre:'Técnico '+rol+' '+(i+1)})))
  equipo.forEach((e,i)=>e.id=i)
  const deRol=rol=>equipo.filter(e=>e.rol===rol).map(e=>e.id)
  function fasesIzado(p){
    const s=supuestos,arriba=p.base+1+CARRO*0
    const sube=Math.max(0,arriba-CARRO),baja=1
    const lado=Math.abs(RECOGIDA[0])
    return [['regreso',lado/s.velocidadPuente],['enganche',s.enganche],['subida',sube/s.velocidadGancho],
      ['traslado',lado/s.velocidadPuente],['bajada',baja/s.velocidadGancho*3],['soltar',s.soltar]]
  }
  const suma=f=>f.reduce((a,[,d])=>a+d,0)
  function planificar({semilla=3,carga=400,empuje=1}={}){
    if(!Number.isInteger(semilla)||semilla<1||semilla>9999)throw Error('Semilla entre 1 y 9999')
    let n=semilla*48271%2147483647
    const azar=()=>(n=n*48271%2147483647)/2147483647
    azar();azar()
    const normal=()=>Math.sqrt(-2*Math.log(azar()||1e-9))*Math.cos(2*Math.PI*azar())
    const s=supuestos,tareas=[],libre={},gente=equipo.map(()=>0)
    function tarea(tipo,pieza,dur,recursos,roles,tras,extra={}){
      const personal=roles.flatMap(([rol,k])=>deRol(rol).sort((a,b)=>gente[a]-gente[b]||a-b).slice(0,k))
      const inicio=Math.max(0,...tras.map(t=>t.fin),...recursos.map(r=>libre[r]||0),...personal.map(i=>gente[i]))
      const t={id:tareas.length,tipo,pieza,inicio,fin:inicio+dur,recursos,personal,tras:tras.map(x=>x.id),...extra}
      for(const r of recursos)libre[r]=t.fin
      for(const i of personal)gente[i]=t.fin
      tareas.push(t);return t
    }
    const masas=piezas.map(p=>p.id==='satelite'?carga:p.masa)
    const previos=[]
    let anteriorIzado=null,anteriorOK=null
    const perimetro=Math.PI*ve.diametro
    piezas.forEach((p,i)=>{
      const pre=p.previo==='soldadura'
        ?tarea('soldadura',i,perimetro*s.cordones/s.velocidadSoldadura*(p.alto>4?1.5:1),['robot'],[['soldadura',1]],[],{nombre:'Soldar refuerzos'})
        :p.previo==='ensayo'?tarea('ensayo',i,5400,[],[['inspección',1]],[],{nombre:'Ensayo funcional'})
        :tarea('limpieza',i,3600,[],[['soldadura',1]],[],{nombre:'Limpieza y revisión'})
      previos.push(pre)
      const camino=Math.abs(p.ranura[1])+Math.abs(p.ranura[0]-RECOGIDA[0])
      const mover=tarea('transporte',i,2*camino/s.velocidadCarro+s.cargaCarro,['carro'],[['logística',2]],
        [pre,...(anteriorIzado?[anteriorIzado]:[])],{nombre:'Transportar a la grúa'})
      const fases=fasesIzado(p)
      const izar=tarea('izado',i,suma(fases),['puente'],[['grúa',2]],[mover,...(anteriorOK?[anteriorOK]:[])],{nombre:'Izar y posicionar',fases})
      anteriorIzado=izar
      const unir=tarea('union',i,s.uniones*s.porUnion/4,['plataforma'],[['montaje',4]],[izar],{nombre:'Apretar '+s.uniones+' uniones'})
      let medida=Math.abs(s.desvioMedio_mm+normal()*s.desvioTipico_mm),intento=1,previo=unir
      for(;;){
        const ok=medida<=s.tolerancia_mm
        const ins=tarea('inspeccion',i,s.puntos*s.porPunto,['plataforma'],[['inspección',1]],[previo],
          {nombre:'Inspeccionar alineación',medida_mm:medida,ok,intento})
        if(ok){anteriorOK=ins;break}
        previo=tarea('correccion',i,s.correccion,['plataforma'],[['montaje',2]],[ins],{nombre:'Corregir alineación'})
        medida*=.4;intento++
      }
    })
    // Pesaje final. Masa y centro de gravedad en seco a partir de las piezas colocadas.
    const masa=masas.reduce((a,m)=>a+m,0)
    const cg=piezas.reduce((a,p,i)=>a+masas[i]*(p.base-SOPORTE+p.alto/2),0)/masa
    const e1=ve.e1,e2=ve.e2,total=masa+e1.propelente+e2.propelente
    const arriba=e2.seca+e2.propelente+ve.cofia+carga
    const dv=e1.isp*V.G0*Math.log(total/(total-e1.propelente))+e2.isp*V.G0*Math.log(arriba/(arriba-e2.propelente))
    const relacion=empuje*e1.empujeMar/(total*V.G0)
    tarea('final',null,2700,['plataforma'],[['inspección',2]],[anteriorOK],{nombre:'Pesaje y revisión final',
      resultado:{masaSeca_kg:masa,centroGravedad_m:cg,masaDespegue_kg:total,deltaV_ms:dv,empujePeso:relacion}})
    const duracion=Math.max(...tareas.map(t=>t.fin))
    const eventos=tareas.flatMap(t=>{
      const q=t.pieza===null?'Vehículo':piezas[t.pieza].nombre
      const fin=t.tipo==='inspeccion'?(t.ok?'Aprobada: ':'Rechazada: ')+t.medida_mm.toFixed(2).replace('.',',')+' mm (límite '+String(s.tolerancia_mm).replace('.',',')+' mm)':'Terminado: '+t.nombre.toLowerCase()
      return [{t:t.inicio,tarea:t.id,texto:q+' · '+t.nombre},{t:t.fin,tarea:t.id,texto:q+' · '+fin,rechazo:t.ok===false}]
    }).sort((a,b)=>a.t-b.t||a.tarea-b.tarea)
    return {version,semilla,carga,empuje,tareas,eventos,duracion,supuestos,masas}
  }
  const mezcla=(a,b,f)=>a+(b-a)*Math.max(0,Math.min(1,f))
  // Estado completo de piezas y máquinas en un instante. Función pura.
  function estado(plan,t){
    const act=plan.tareas.filter(k=>t>=k.inicio&&t<k.fin)
    const de=(tipo,i)=>plan.tareas.find(k=>k.tipo===tipo&&k.pieza===i)
    const frac=k=>Math.max(0,Math.min(1,(t-k.inicio)/(k.fin-k.inicio)))
    const r={t,activas:act,piezas:[],grua:{x:0,gancho:GANCHO,pieza:null,activa:false},
      carro:{x:RECOGIDA[0]-3,z:-2.4,pieza:null,activo:false},robot:{x:-24,pieza:null,f:0,activo:false},
      plataforma:{y:0,activa:false}}
    let altura=0
    piezas.forEach((p,i)=>{
      const pre=plan.tareas.find(k=>k.pieza===i),mov=de('transporte',i),izq=de('izado',i),uni=de('union',i)
      const ins=plan.tareas.filter(k=>k.tipo==='inspeccion'&&k.pieza===i)
      const q={modo:'almacen',x:p.ranura[0],y:CARRO,z:p.ranura[1],previo:frac(pre),union:frac(uni),inspeccion:'pendiente'}
      for(const k of ins)if(t>=k.fin)q.inspeccion=k.ok?'aprobada':'rechazada'
      if(pre.tipo==='soldadura'&&t>=pre.inicio){
        r.robot.x=p.ranura[0]
        if(t<pre.fin){const antes=i?piezas[i-1].ranura[0]:-24
          r.robot={x:mezcla(antes,p.ranura[0],frac(pre)/.08),pieza:i,f:Math.max(0,(frac(pre)-.1)/.9),activo:frac(pre)>.1}}
      }
      if(t>=mov.inicio){
        // Carro: va vacío, carga, sale de la ranura y lleva la pieza a la grúa.
        const s=plan.supuestos,ida=(mov.fin-mov.inicio-s.cargaCarro)/2,u=t-mov.inicio
        const sx=p.ranura[0],sz=p.ranura[1],px=RECOGIDA[0],pz=RECOGIDA[1],dz=Math.abs(sz-pz),dx=Math.abs(sx-px),L=dx+dz
        const punto=d=>d<dz?[sx,sz+d]:[sx+(px-sx)*Math.min(1,(d-dz)/dx),pz]
        let pos,con=false
        if(u<ida)pos=punto(L*(1-u/ida))
        else if(u<ida+s.cargaCarro){pos=[sx,sz];con=u>ida+s.cargaCarro*.8}
        else{pos=punto(L*Math.min(1,(u-ida-s.cargaCarro)/ida));con=true}
        r.carro={x:pos[0],z:pos[1],pieza:con?i:null,activo:t<mov.fin}
        if(con){q.modo='transporte';q.x=pos[0];q.z=pos[1]}
      }
      if(t>=izq.inicio){
        let u=Math.min(t,izq.fin)-izq.inicio,f={}
        for(const [n,d] of izq.fases){f[n]=Math.max(0,Math.min(1,u/d));u-=d}
        const arriba=p.base+1,cable=p.alto+1.6
        r.grua.activa=t<izq.fin
        const sujeta=f.enganche>=1&&f.soltar<.5
        let b=CARRO
        if(f.enganche>=1){q.modo='gancho';b=mezcla(CARRO,arriba,f.subida);b=mezcla(b,p.base,f.bajada);q.x=mezcla(RECOGIDA[0],0,f.traslado);q.z=0;q.y=b}
        r.grua.x=f.enganche<1?mezcla(0,RECOGIDA[0],f.regreso):q.x
        // Gancho: baja al enganchar, acompaña a la pieza y vuelve arriba al soltar.
        r.grua.gancho=f.enganche<1?mezcla(GANCHO,CARRO+cable,f.enganche*1.4):sujeta?q.y+cable:mezcla(p.base+cable,GANCHO,(f.soltar-.5)*2)
        r.grua.pieza=sujeta?i:null
        if(f.soltar>=.5)q.modo='colocado'
        if(r.carro.pieza===i||f.enganche>=1)r.carro.pieza=f.enganche>=1?(r.carro.pieza===i?null:r.carro.pieza):i
        altura=mezcla(altura,p.base-1.15,(t-izq.inicio)/(izq.fin-izq.inicio)*1.6)
      }
      r.piezas.push(q)
    })
    r.plataforma.y=Math.max(0,altura)
    r.plataforma.activa=act.some(k=>k.recursos.includes('plataforma'))
    r.colocadas=r.piezas.filter(q=>q.modo==='colocado').length
    r.terminado=t>=plan.duracion
    r.rechazos=plan.tareas.filter(k=>k.ok===false&&t>=k.fin).length
    r.hechas=plan.tareas.filter(k=>t>=k.fin).length
    return r
  }
  function comprobar(plan){
    const e=[]
    for(const k of plan.tareas){
      if(!(k.fin>k.inicio))e.push('Duración '+k.id)
      for(const a of k.tras)if(plan.tareas[a].fin>k.inicio+1e-6)e.push('Dependencia '+k.id)
    }
    const solapan=(f)=>{const por={}
      for(const k of plan.tareas)for(const r of f(k))(por[r]??=[]).push(k)
      for(const r in por){por[r].sort((a,b)=>a.inicio-b.inicio)
        for(let i=1;i<por[r].length;i++)if(por[r][i].inicio<por[r][i-1].fin-1e-6)e.push('Solape '+r)}}
    solapan(k=>k.recursos);solapan(k=>k.personal)
    return e
  }
  return {version,piezas,equipo,supuestos,alturaTotal,SOPORTE,RECOGIDA,CARRO,GANCHO,CARRIL_ROBOT,planificar,estado,comprobar}
})()
if(typeof module!=='undefined')module.exports=Montaje
