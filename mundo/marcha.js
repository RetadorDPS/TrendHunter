'use strict'
// +x es derecha y +z es delante al salir de la plaza. Los ángulos crecen a la derecha.
const Marcha=(()=>{
  const recortar=(x,a,b)=>Math.max(a,Math.min(x,b))
  const envolver=a=>Math.atan2(Math.sin(a),Math.cos(a))
  function palanca(x,y,radio){
    const l=Math.hypot(x,y)
    if(l<=radio*.14)return [0,0]
    const fuerza=Math.min(1,(l/radio-.14)/.86)
    // Tolerancia junto a cada eje para avanzar recto con un pulgar.
    if(Math.abs(x)<.1*l)x=0
    if(Math.abs(y)<.1*l)y=0
    const f=fuerza/Math.hypot(x,y)
    return [x*f,-y*f]
  }
  function crear(persona,mundo,mover){
    let origen=null,libre=false,rapidez=0
    function parar(){
      origen=null;libre=false;rapidez=0
    }
    function mirar(derecha,arriba){
      if(!derecha&&!arriba)return
      if(origen!==null)libre=true
      persona.giro=envolver(persona.giro+derecha)
      persona.inclina=recortar(persona.inclina+arriba,-.85,.88)
    }
    function paso(dx,dz,dt,rapido=false,mirando=false){
      const modulo=Math.hypot(dx,dz)
      if(!modulo){parar();return 0}
      // La cámara sigue el rumbo. Usar su ángulo actualizado como referencia en
      // cada fotograma haría girar en círculos a quien mantiene el mando a un lado.
      origen??=persona.giro
      if(mirando)libre=true
      const objetivo=origen+Math.atan2(dx,dz)
      if(!libre){
        const diferencia=envolver(objetivo-persona.giro)
        const giro=recortar(diferencia*(1-Math.exp(-11*dt)),-5*dt,5*dt)
        persona.giro=envolver(persona.giro+giro)
      }
      const velocidad=(rapido?5.4:3)*Math.min(modulo,1)
      rapidez+= (velocidad-rapidez)*(1-Math.exp(-18*dt))
      const local=objetivo-persona.giro
      mover(persona,mundo,Math.sin(local)*rapidez*dt,Math.cos(local)*rapidez*dt)
      return envolver(persona.giro-origen)
    }
    function guiar(ruta,dt){
      const siguiente=ruta[0]
      if(!siguiente||!dt)return
      const x=siguiente.x-persona.x,z=siguiente.z-persona.z
      const distancia=Math.hypot(x,z)
      if(distancia<.025){ruta.shift();return}
      const rumbo=Math.atan2(x,z)
      const error=envolver(rumbo-persona.giro)
      persona.giro=envolver(persona.giro+recortar(error*(1-Math.exp(-9*dt)),-4*dt,4*dt))
      persona.inclina*=Math.exp(-5*dt)
      if(Math.abs(error)>1.1)return
      const local=rumbo-persona.giro,d=Math.min(dt*3,distancia)
      mover(persona,mundo,d*Math.sin(local),d*Math.cos(local))
      const restante=Math.hypot(siguiente.x-persona.x,siguiente.z-persona.z)
      if(restante>=distancia)ruta.length=0
      else if(restante<.025)ruta.shift()
    }
    return {paso,mirar,parar,guiar}
  }
  return {crear,palanca}
})()
if(typeof module!=='undefined')module.exports=Marcha
