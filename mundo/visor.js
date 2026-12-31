'use strict'
// Vistas ortográficas. Las distancias entre centros solo se representan en la regla.
const Visor = (() => {
  const tau=Math.PI*2
  function crear(canvas) {
    const ctx=canvas.getContext('2d')
    const cache=new Map()
    const mapa=document.createElement('canvas')
    mapa.width=1440;mapa.height=720
    const lapiz=mapa.getContext('2d')
    lapiz.fillStyle='#fff'
    lapiz.beginPath()
    for(const pol of Costas) {
      let x=720,y=360
      for(let j=0;j<pol.length;j+=2){
        x+=pol[j];y-=pol[j+1]
        if(!j)lapiz.moveTo(x,y)
        else lapiz.lineTo(x,y)
      }
      lapiz.closePath()
    }
    lapiz.fill('evenodd')
    const tierra=lapiz.getImageData(0,0,1440,720).data
    function esfera(luna,beta) {
      const clave=luna+'-'+beta
      if(cache.has(clave))return cache.get(clave)
      if(cache.size>=4)cache.clear()
      const a=document.createElement('canvas'),N=luna?176:420
      a.width=a.height=N
      const c=a.getContext('2d'),img=c.createImageData(N,N)
      const sol=Math.cos(beta*Math.PI/180),frente=Math.sin(beta*Math.PI/180)
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){
        const x=2*(i+.5)/N-1,y=2*(j+.5)/N-1,r2=x*x+y*y
        if(r2>1)continue
        const z=Math.sqrt(1-r2),lat=Math.asin(-y),lon=Math.atan2(x,z)
        const brillo=Math.pow(Math.max(0,-x*sol+frente*z),.56)
        const borde=(1-z)**2, k=4*(j*N+i)
        let rgb
        if(!luna){
          const u=Math.floor(720+lon*1440/tau-75),v=Math.min(719,Math.floor(360-lat*1440/tau))
          const land=tierra[4*(v*1440+u)+3]>120
          const tono=land?(Math.abs(lat)<.5?[106,177,128]:[151,181,137]):[40,132,203]
          if(y<-.974 || y>.976)tono.fill(225)
          const nubes=Math.max(0,Math.sin(22*y+Math.sin(6*x)*2+Math.cos(14*z))*Math.cos(11*x+7*y)-.51)*125
          rgb=tono.map((v,l)=>[6,20,37][l]+(v+nubes)*brillo+[20,78,120][l]*borde)
        } else {
          const g=168+13*Math.cos(x*16+3*Math.sin(y*6))*Math.sin(11*y)+7*Math.cos(y*44+x*13)
          rgb=[g+6,g+5,g].map((v,l)=>[28,33,45][l]+v*brillo+borde*23)
        }
        img.data[k]=rgb[0];img.data[k+1]=rgb[1];img.data[k+2]=rgb[2];img.data[k+3]=255
      }
      c.putImageData(img,0,0)
      cache.set(clave,a)
      return a
    }
    function disco(i,x,y,r,beta) {
      const halo=ctx.createRadialGradient(x,y,r*.95,x,y,r*1.22)
      halo.addColorStop(0,i?'#c2cfea46':'#479cf884')
      halo.addColorStop(1,'#377bff00')
      ctx.fillStyle=halo;ctx.fillRect(x-1.23*r,y-1.23*r,r*2.46,r*2.46)
      ctx.drawImage(esfera(i,beta),x-r,y-r,2*r,2*r)
    }
    function trazo(x,y,r,a,b,c,g) {
      if(b<=a)return
      ctx.beginPath();ctx.arc(x,y,r,a,b);ctx.strokeStyle=c;ctx.lineWidth=g;ctx.stroke()
    }
    function texto(x,y,t,col='#d8edf8',alinear='center'){
      ctx.fillStyle=col;ctx.textAlign=alinear;ctx.font='bold 12px system-ui, sans-serif';ctx.fillText(t,x,y)
    }
    function mostrar(ensayos,ahora,regla) {
      const w=canvas.clientWidth,h=canvas.clientHeight
      if(!w||!h)return
      const ratio=Math.min(2,window.devicePixelRatio||1)
      if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)) {
        canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
      }
      ctx.setTransform(ratio,0,0,ratio,0,0)
      const fondo=ctx.createLinearGradient(0,0,w,h)
      fondo.addColorStop(0,'#102b44');fondo.addColorStop(1,'#030e1c')
      ctx.fillStyle=fondo;ctx.fillRect(0,0,w,h)
      for(let j=1;j<=148;j++) {
        ctx.fillStyle=j%4?'#a1cae04c':'#d7f0ff9a'
        ctx.fillRect(w*((j*571)%997)/997,h*((j*j*89)%787)/787,j%4?1:1.55,1.15)
      }
      const y=h*.51
      if(regla){
        const dist=Orbital.distanciaMedia, escala=(w-60)/dist
        const t=ensayos[0].o.radio*escala,l=ensayos[1].o.radio*escala
        ctx.strokeStyle='#81b0c5';ctx.lineWidth=1;ctx.beginPath()
        ctx.moveTo(30+t+4,y);ctx.lineTo(w-34-l,y);ctx.stroke()
        disco(0,30,y,t,38);disco(1,w-30,y,l,38)
        texto(12,y-27,'Tierra','#93f1d8','left')
        texto(w-12,y-27,'Luna','#93f1d8','right')
        texto(w/2,y-12,(dist/1000).toLocaleString('es-ES')+' km')
        texto(w/2,y+26,'Luz en un sentido · '+(dist/Orbital.luz).toFixed(3).replace('.',',')+' s')
        texto(w/2,h-15,'Distancia media entre centros · Escala lineal','#a7c7d7')
        return
      }
      const escala=Math.min(w*.215,h*.49-27)/(Orbital.astros.Tierra.radio+2000000)
      for(const [i,s] of ensayos.entries()){
        const {o,p}=s, x=w*(i?.75:.25),R=o.radio*escala,r=o.r*escala,a=o.mitad,q=ahora[i]
        if(p.beta===0){
          const g=ctx.createLinearGradient(x,0,x+w*.24,0)
          g.addColorStop(0,'#010812e0');g.addColorStop(1,'#01081203')
          ctx.fillStyle=g;ctx.fillRect(x,y-R,w*.24,2*R)
        }
        disco(i,x,y,R,p.beta)
        trazo(x,y,r,a,tau-a,'#ffc468',2)
        trazo(x,y,r,-a,a,'#96ade2',3)
        const u=x+r*Math.cos(q.angulo),v=y+r*Math.sin(q.angulo)
        ctx.beginPath();ctx.arc(u,v,4.2,0,tau)
        ctx.fillStyle=q.corte?'#ff6657':'#afffe9';ctx.fill()
        trazo(u,v,6.6,0,tau,q.corte?'#ff856d':'#6addc2',1)
        texto(x,19,o.nombre.toUpperCase())
        texto(x,h-12,q.fin?'Fin':q.corte?'Sin suministro':q.luz?'Con sol':'En sombra',q.corte?'#ff9787':q.luz?'#ffc468':'#b8caff')
      }
    }
    return mostrar
  }
  return {crear}
})()
