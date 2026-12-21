'use strict'
const assert=require('node:assert/strict')
const {completo,perfil,bloques}=require('./investigar')

// Control independiente para suministro exacto. Los cambios se expresan del lado
// de la batería. Hace falta cubrir la peor caída desde un máximo previo y la
// peor caída desde la carga inicial. No utiliza el simulador ni su búsqueda.
function cota(p,excluir=[]){
  const serie=perfil(p)
  const eta=p.eficiencia/100,f=p.inicial/100
  let c=0,n=0
  for(const grupo of bloques(p).filter(b=>!b.prueba)){
    for(let i=grupo.desde;i<=grupo.hasta-p.duracion;i++){
      if(excluir.some(a=>i<a.fin&&i+p.duracion>a.desde))continue
      n++
      let acumulado=0,maximo=0
      for(let j=i;j<i+p.duracion;j++){
        const [g,d]=serie[j]
        if(d-g>p.potencia)return null
        acumulado+=g>=d?Math.min(g-d,p.potencia)*eta:(g-d)/eta
        maximo=Math.max(maximo,acumulado)
        if(f===0&&acumulado<0)return null
        c=Math.max(c,maximo-acumulado,f?-acumulado/f:0)
      }
    }
  }
  return n?c:null
}
function verificar(c){
  if(c.tipo==='contraste-1'){
    assert.deepEqual(require('./contraste').repetir(c),c,'No se reproducen los errores medidos')
    return {resultado:c.resultado,fuera:c.fuera,mae:c.mae,rmse:c.rmse}
  }
  assert.equal(c.estado,'completa','Se necesita una campaña completa')
  assert.deepEqual(completo(c.p),c,'El informe no se reproduce con esta versión y estos datos')
  return {minimo:c.minimo,cotaExacta:cota(c.p),...(c.sensibilidad?{
    minimoExploratorio:c.sensibilidad.minimo,cotaExploratoria:cota(c.p,c.alertas)}:{})}
}
if(require.main===module){
  const archivo=JSON.parse(require('node:fs').readFileSync(process.argv[2],'utf8'))
  console.log(verificar(archivo))
  console.log('Informe reproducido. La cota independiente exige déficit cero. No certifica el origen de la serie.')
}
module.exports={cota,verificar}
