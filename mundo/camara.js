'use strict'
// Proyección en perspectiva con recorte cerca del ojo y profundidad por píxel.
// Coordenadas locales en metros. Se dibuja bajo demanda, sin GPU ni dependencias.
const Camara = (() => {
  const limitar=(v,a,b)=>Math.max(a,Math.min(v,b))
  function color(hex,k=1) {
    const n=parseInt(hex,16)
    return (255<<24)|(Math.min(255,(n&255)*k)<<16)|(Math.min(255,((n>>8)&255)*k)<<8)|Math.min(255,(n>>16)*k)
  }
  function mezclar(c,d,f) {
    const g=1-f
    return (255<<24)|(((c>>>16&255)*g+(d>>>16&255)*f)<<16)|
      (((c>>>8&255)*g+(d>>>8&255)*f)<<8)|((c&255)*g+(d&255)*f)
  }
  // Agrupa la geometría fija en celdas. La esfera que encierra cada grupo
  // permite omitir objetos que quedan completamente fuera del campo visual.
  function agrupar(caras){
    const celdas=new Map()
    for(const cara of caras){
      const v=cara.v
      if(cara.movil)continue
      const x=Math.floor(v[0]/4)*4+2,z=Math.floor(v[2]/4)*4+2
      const id=x+','+z
      if(!celdas.has(id))celdas.set(id,{x,z,r:0})
      const grupo=celdas.get(id)
      for(let i=0;i<v.length;i+=3)grupo.r=Math.max(grupo.r,Math.hypot(v[i]-x,v[i+1]-2,v[i+2]-z))
      cara.grupo=grupo
    }
    return [...celdas.values()]
  }
  function crear(canvas) {
    const ctx=canvas.getContext('2d',{alpha:false})
    let W,H,imagen,pix,zbuf,F,C,S,A,B,x0,y0,z0
    const plano=.06
    function cam(x,y,z) {
      const dx=x-x0,dz=z-z0,dy=y-y0,d=dx*S+dz*C
      return [dx*C-dz*S,dy*A-d*B,dy*B+d*A]
    }
    function proyectar(p) {
      return [W/2+F*p[0]/p[2],H/2-F*p[1]/p[2],1/p[2]]
    }
    function borde(p,q) {
      const f=(plano-p[2])/(q[2]-p[2])
      return [p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,plano]
    }
    // Dos aristas lineales por fila. 1/z varía linealmente en la pantalla.
    function triangulo(a,b,c,rgb) {
      if (a[1]>b[1]) {const s=a;a=b;b=s}
      if (b[1]>c[1]) {const s=b;b=c;c=s}
      if (a[1]>b[1]) {const s=a;a=b;b=s}
      const top=Math.max(0,Math.ceil(a[1]-.5)), end=Math.min(H,Math.ceil(c[1]-.5))
      if (end<=top) return
      const dx=(c[0]-a[0])/(c[1]-a[1]),dq=(c[2]-a[2])/(c[1]-a[1])
      const ancho=b[0]-a[0]-(b[1]-a[1])*dx
      if (Math.abs(ancho)<1e-8) return
      const paso=(b[2]-a[2]-(b[1]-a[1])*dq)/ancho
      for (let y=top;y<end;y++) {
        const yy=y+.5
        const inf=yy<b[1],p=inf?a:b,q=inf?b:c
        const left=a[0]+(yy-a[1])*dx, right=p[0]+(yy-p[1])*(q[0]-p[0])/(q[1]-p[1])
        const lo=Math.max(0,Math.ceil(Math.min(left,right)-.5)),hi=Math.min(W,Math.ceil(Math.max(left,right)-.5))
        let prof=a[2]+(yy-a[1])*dq+(lo+.5-left)*paso
        for(let i=y*W+lo,fin=y*W+hi;i<fin;i++,prof+=paso) {
          if (prof>zbuf[i]) {zbuf[i]=prof;pix[i]=rgb}
        }
      }
    }
    function cara(malla) {
      const v=malla.v
      let ar=0,ab=0,iz=0,de=0,dentro=0
      const puntos=[]
      for(let j=0;j<v.length;j+=3) {
        const p=cam(v[j],v[j+1],v[j+2])
        puntos.push(p)
        if(p[2]>=plano)dentro++
        if(p[0]*F < -W*.5*p[2])iz++
        if(p[0]*F > W*.5*p[2])de++
        if(p[1]*F < -H*.5*p[2])ab++
        if(p[1]*F > H*.5*p[2])ar++
      }
      if(!dentro || Math.max(ar,ab,iz,de)===puntos.length)return
      const pol=[]
      let p=puntos.at(-1)
      for (const q of puntos) {
        if ((q[2]>=plano)!==(p[2]>=plano)) pol.push(proyectar(borde(p,q)))
        if(q[2]>=plano)pol.push(proyectar(q))
        p=q
      }
      for(let i=2;i<pol.length;i++)triangulo(pol[0],pol[i-1],pol[i],malla.c)
    }
    function dibujar(mundo,persona,datos,estadoBanco) {
      if(W!==canvas.width || H!==canvas.height){
        W=canvas.width;H=canvas.height
        imagen=ctx.createImageData(W,H)
        pix=new Uint32Array(imagen.data.buffer)
        zbuf=new Float32Array(W*H)
      } else zbuf.fill(0)
      C=Math.cos(persona.giro);S=Math.sin(persona.giro)
      A=Math.cos(persona.inclina);B=Math.sin(persona.inclina)
      x0=persona.x;z0=persona.z;y0=1.65
      F=Math.min(W*.78,H*.94)
      const cielo=color('3787c2'),claro=color('bde4f2'),horizonte=color('ffe4bd')
      for (let y=0;y<H;y++) {
        const alt=(H/2-y)*A/F+B
        pix.fill(alt>.1?mezclar(claro,cielo,limitar((alt-.1)*1.95,0,1)):mezclar(horizonte,claro,limitar(alt*10,0,1)),y*W,(y+1)*W)
      }
      mundo.actualizar(datos,estadoBanco)
      const lado=Math.hypot(F,W/2),alto=Math.hypot(F,H/2)
      mundo.celdas??=agrupar(mundo.caras)
      for(const grupo of mundo.celdas){
        const [x,y,z]=cam(grupo.x,2,grupo.z)
        grupo.oculto=z+grupo.r<plano||Math.abs(x)*F>z*W/2+grupo.r*lado||
          Math.abs(y)*F>z*H/2+grupo.r*alto
      }
      for(const m of mundo.caras)if(!m.grupo?.oculto)cara(m)
      ctx.putImageData(imagen,0,0)
      const etiquetas=[],entradas=[]
      for(const punto of mundo.letreros) {
        const v=cam(...punto.pos)
        if(v[2]<.5 || v[2]>punto.max)continue
        const [x,y,q]=proyectar(v)
        if(x<0||x>=W||y<0||y>=H||zbuf[(y|0)*W+(x|0)]>q*1.03)continue
        const piso=Math.min(W*.035,12*W/(canvas.clientWidth||W))
        const tam=limitar(F*punto.tam*q,Math.max(12,piso),Math.min(W*.040,28))
        const cadena=punto.texto(datos)
        ctx.font='bold '+tam+'px DejaVu Sans, sans-serif'
        const w=ctx.measureText(cadena).width+tam*1.5,h=tam*1.95
        const xx=Math.max(w/2+2,Math.min(W-w/2-2,x))
        if(y<h/2 || w>W-4 || etiquetas.some(e=>Math.abs(xx-e.x)<(w+e.w)/2+4 && Math.abs(y-e.y)<(h+e.h)/2+4))continue
        etiquetas.push({x:xx,y,w,h})
        ctx.fillStyle='rgba(6,23,36,.94)'
        ctx.beginPath()
        if (ctx.roundRect) ctx.roundRect(xx-w/2,y-h/2,w,h,tam*.38)
        else ctx.rect(xx-w/2,y-h/2,w,h)
        ctx.fill()
        ctx.fillStyle=punto.tono(datos)
        ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.fillText(cadena,xx,y)
        if(punto.destino&&persona.z<-.65){
          const pie=cam(punto.pos[0],0,punto.pos[2])
          const [px,py]=pie[2]>plano?proyectar(pie):[x,y+h]
          entradas.push({nombre:punto.destino,x:xx,y,w,h,px,py,ancho:1.55*F*q})
        }
      }
      return entradas
    }
    return dibujar
  }
  return {crear,color,limitar}
})()
if(typeof module!=='undefined')module.exports=Camara
