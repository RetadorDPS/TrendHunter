'use strict'
// Materiales, texturas propias y acumulador de geometría. Cada obra se funde en pocas llamadas de dibujo.
const Nucleo=(()=>{
  const T=THREE
  const lienzo=(w,h,f,repite)=>{
    const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h)
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
    if(repite){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...repite)}
    return t
  }
  let semilla=71
  const azar=()=>(semilla=semilla*48271%2147483647)/2147483647
  const grano=(g,w,h,n,a)=>{for(let i=0;i<n;i++){g.fillStyle=(azar()>.5?'rgba(255,255,255,':'rgba(0,0,0,')+azar()*a+')';const s=1+azar()*3;g.fillRect(azar()*w,azar()*h,s,s)}}
  const estandar=(o)=>new T.MeshStandardMaterial({vertexColors:true,...o})
  const mat={
    mate:estandar({roughness:.88,metalness:0}),
    pintura:estandar({roughness:.38,metalness:.05}),
    metal:estandar({roughness:.34,metalness:.85}),
    ventana:estandar({roughness:.16,metalness:.55,emissive:new T.Color('#ffd08a'),emissiveIntensity:0}),
    luz:new T.MeshBasicMaterial({vertexColors:true}),
    vidrio:new T.MeshStandardMaterial({color:0x7fb4c8,roughness:.08,metalness:.3,transparent:true,opacity:.34,depthWrite:false})
  }
  const q=new T.Quaternion(),e=new T.Euler(),m4=new T.Matrix4(),p=new T.Vector3(),s1=new T.Vector3(1,1,1),c1=new T.Color()
  class Obra{
    constructor(){this.capas={}}
    poner(mat,color,g,x=0,y=0,z=0,rx=0,ry=0,rz=0){
      e.set(rx,ry,rz);q.setFromEuler(e);m4.compose(p.set(x,y,z),q,s1);g.applyMatrix4(m4)
      const n=g.attributes.position.count,c=new Float32Array(n*3);c1.set(color)
      for(let i=0;i<n;i++){c[3*i]=c1.r;c[3*i+1]=c1.g;c[3*i+2]=c1.b}
      g.setAttribute('color',new T.BufferAttribute(c,3));(this.capas[mat]??=[]).push(g);return this
    }
    // Las cajas y cilindros se colocan por su base.
    caja(mat,color,x,y,z,w,h,d,rx,ry,rz){return this.poner(mat,color,new T.BoxGeometry(w,h,d),x,y+h/2,z,rx,ry,rz)}
    cil(mat,color,x,y,z,r,h,r2=r,n=20){return this.poner(mat,color,new T.CylinderGeometry(r2,r,h,n),x,y+h/2,z)}
    // Barra entre dos puntos.
    barra(mat,color,a,b,r=.05,n=8){
      const u=new T.Vector3(...a),v=new T.Vector3(...b),L=u.distanceTo(v),g=new T.CylinderGeometry(r,r,L,n)
      const k=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().sub(u).normalize())
      g.applyQuaternion(k);return this.poner(mat,color,g,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
    }
    plano(mat,color,x,y,z,w,h,rx=0,ry=0){return this.poner(mat,color,new T.PlaneGeometry(w,h),x,y,z,rx,ry,0)}
    esfera(mat,color,x,y,z,r,n=20,corte=Math.PI){return this.poner(mat,color,new T.SphereGeometry(r,n,Math.ceil(n/2),0,2*Math.PI,0,corte),x,y,z)}
    // Viga de celosía horizontal o vertical.
    celosia(color,a,b,ancho=.5,tramos=8,r=.045){
      const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],vertical=Math.abs(d[1])>Math.abs(d[0])+Math.abs(d[2]),k=ancho/2
      const lados=vertical?[[k,0,k],[k,0,-k],[-k,0,-k],[-k,0,k]]:Math.abs(d[0])>Math.abs(d[2])?[[0,k,k],[0,k,-k],[0,-k,-k],[0,-k,k]]:[[k,k,0],[k,-k,0],[-k,-k,0],[-k,k,0]]
      const en=(l,f)=>[a[0]+d[0]*f+l[0],a[1]+d[1]*f+l[1],a[2]+d[2]*f+l[2]]
      lados.forEach((l,i)=>{
        this.barra('metal',color,en(l,0),en(l,1),r*1.3,6);const o=lados[(i+1)%4]
        for(let j=0;j<tramos;j++)this.barra('metal',color,en(j%2?l:o,j/tramos),en(j%2?o:l,(j+1)/tramos),r*.7,4)
      });return this
    }
    grupo({sombra=true,recibe=true}={}){
      const g=new T.Group()
      for(const k in this.capas){
        const o=new T.Mesh(T.mergeGeometries(this.capas[k]),mat[k])
        this.capas[k].forEach(x=>x.dispose());o.castShadow=sombra&&k!=='luz'&&k!=='vidrio';o.receiveShadow=recibe&&k!=='luz';g.add(o)
      }
      this.capas={};return g
    }
  }
  const cartel=(w,h,texto,{fondo='#123040',color='#fff',alto=.55,px=128,brillo=false}={})=>{
    const t=lienzo(Math.round(w*px),Math.round(h*px),(g,W,H)=>{
      if(fondo){g.fillStyle=fondo;g.fillRect(0,0,W,H)}
      g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';let k=H*alto
      g.font='700 '+k+'px system-ui,sans-serif';const m=g.measureText(texto).width;if(m>W*.92){k*=W*.92/m;g.font='700 '+k+'px system-ui,sans-serif'}
      g.fillText(texto,W/2,H/2+k*.04)})
    return new T.Mesh(new T.PlaneGeometry(w,h),brillo?new T.MeshBasicMaterial({map:t,transparent:!fondo}):new T.MeshStandardMaterial({map:t,roughness:.6,transparent:!fondo}))
  }
  const limitar=(v,a,b)=>Math.max(a,Math.min(b,v)),mezcla=(a,b,f)=>a+(b-a)*f,suave=(a,b,v)=>{const f=limitar((v-a)/(b-a),0,1);return f*f*(3-2*f)}
  return {Obra,mat,lienzo,cartel,azar,grano,limitar,mezcla,suave}
})()
