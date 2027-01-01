'use strict'
const assert=require('node:assert/strict')
const Campus=require('./campus'),Marcha=require('./marcha')
const mundo=Campus.construir()
function prueba(giro=0,entorno={obstaculos:[]}){
  const p={x:0,z:0,giro,inclina:0}
  const marcha=Marcha.crear(p,entorno,Campus.mover)
  function ir(x,z,n=60,fps=60){
    for(let i=0;i<n;i++)marcha.paso(x,z,1/fps)
  }
  return {p,marcha,ir}
}
const cerca=(x,y,tol=1e-6)=>assert(Math.abs(x-y)<tol,x+' ≠ '+y)
for(const fps of [20,30,60,120])for(const angulo of [0,.5,Math.PI/2,Math.PI,-3]){
  for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1],[1,.5],[-1,1]]){
    const {p,ir}=prueba(angulo)
    ir(x,z,2*fps,fps)
    const rumbo=angulo+Math.atan2(x,z)
    const distancia=Math.hypot(p.x,p.z)
    assert(distancia>5.8&&distancia<=6)
    cerca(p.x,distancia*Math.sin(rumbo));cerca(p.z,distancia*Math.cos(rumbo))
    cerca(Math.sin(p.giro),Math.sin(rumbo));cerca(Math.cos(p.giro),Math.cos(rumbo))
  }
}
for(const lado of [-1,1]){
  const {p,ir,marcha}=prueba()
  ir(0,1);marcha.mirar(lado*Math.PI/2,.2);ir(0,1)
  cerca(p.x,0);cerca(p.giro,lado*Math.PI/2);cerca(p.inclina,.2)
  marcha.parar();const z=p.z
  ir(0,1);cerca(p.z,z);assert(p.x*lado>2.8)
  const v={...Campus.destinos.plaza}
  const control=Marcha.crear(v,mundo,Campus.mover)
  for(let i=0;i<500;i++)control.paso(lado*7,17,1/60)
  assert.equal(Campus.zona(v),lado>0?'observatorio':'energia')
  assert(v.z<6.9)
}
assert.deepEqual(Marcha.palanca(2,-1,30),[0,0])
for(const [x,y] of [[35,1],[-45,3],[1,-40],[-2,56]]){
  const [dx,dz]=Marcha.palanca(x,y,30)
  cerca(dx,Math.abs(x)>30?Math.sign(x):0)
  cerca(dz,Math.abs(y)>30?-Math.sign(y):0)
}
console.log('OK · 120 trayectos, giros, mirada independiente, zona muerta y acceso diagonal a ambas salas')
for(const lugar of ['energia','observatorio']){
  for(const origen of [Campus.destinos.plaza,{x:0,z:-8,giro:.2,inclina:.2},{x:7,z:-11,giro:1,inclina:-.8}]){
    const p={...origen},ruta=Campus.ruta(p,mundo,lugar)
    assert(ruta.length>0)
    const control=Marcha.crear(p,mundo,Campus.mover)
    for(let i=0;ruta.length&&i<1200;i++)control.guiar(ruta,1/60)
    assert.equal(ruta.length,0)
    assert.equal(Campus.zona(p),lugar)
    cerca(p.x,Campus.destinos[lugar].x,.03)
    cerca(p.z,3,.03)
    cerca(p.giro,0,.01)
  }
}
assert.deepEqual(Campus.ruta(Campus.destinos.plaza,mundo,'campo'),[])
console.log('OK · seis rutas guiadas con colisiones y giro hacia la mesa')
