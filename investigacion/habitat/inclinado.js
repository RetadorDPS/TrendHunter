'use strict'
// Sol sobre una placa inclinada a partir del directo y el difuso. Cielo difuso uniforme y suelo con albedo 0,2.
const R=Math.PI/180
// Posición del sol (series de Spencer). t en ms UTC. → seno de la altura y componentes este y norte.
function sol(t,lat,lon){const d=new Date(t),n=(t-Date.UTC(d.getUTCFullYear(),0,1))/864e5,g=2*Math.PI*(n-.5)/365.2425+Math.PI/365.2425,c=Math.cos,s=Math.sin
  const dec=.006918-.399912*c(g)+.070257*s(g)-.006758*c(2*g)+.000907*s(2*g)-.002697*c(3*g)+.00148*s(3*g),eq=229.18*(.000075+.001868*c(g)-.032077*s(g)-.014615*c(2*g)-.040849*s(2*g))
  const h=((t%864e5)/6e4+eq+4*lon-720)/4*R,f=lat*R;return {alto:s(f)*s(dec)+c(f)*c(dec)*c(h),este:-c(dec)*s(h),norte:c(f)*s(dec)-s(f)*c(dec)*c(h)}}
// W/m² sobre una placa que mira al ecuador. Media de la hora que empieza en t, con el sol a media hora.
function placa({ghi,dni,dif},t,lat,lon,grados,albedo=.2){const p=sol(t+18e5,lat,lon),b=grados*R,cara=Math.sign(lat)*-1,cosi=p.alto*Math.cos(b)+cara*p.norte*Math.sin(b);return (p.alto>0?dni*Math.max(0,cosi):0)+dif*(1+Math.cos(b))/2+ghi*albedo*(1-Math.cos(b))/2}
module.exports={sol,placa}
