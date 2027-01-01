'use strict'
// Lector mínimo de archivos MATLAB 5: números, textos y estructuras de un solo elemento. Lo demás se salta y queda como null.
const zlib=require('node:zlib'),N={1:['readInt8',1],2:['readUInt8',1],3:['readInt16LE',2],4:['readUInt16LE',2],5:['readInt32LE',4],6:['readUInt32LE',4],7:['readFloatLE',4],9:['readDoubleLE',8]}
function* trozos(b){let p=0;while(p+8<=b.length){const c=b.readUInt16LE(p+2);if(c){yield [b.readUInt16LE(p),b.subarray(p+4,p+4+c)];p+=8;continue}const t=b.readUInt32LE(p),n=b.readUInt32LE(p+4);if(p+8+n>b.length)throw Error('MAT dañado: un dato se sale del archivo');yield [t,b.subarray(p+8,p+8+n)];p+=8+n+(t===15?0:(8-n%8)%8)}}
const numeros=(t,b)=>{const k=N[t];if(!k)return null;const o=new Float64Array(b.length/k[1]|0);for(let i=0;i<o.length;i++)o[i]=b[k[0]](i*k[1]);return o}
function matriz(b,solo){
  const p=[...trozos(b)],clase=p[0][1][0],d=numeros(5,p[1][1]),nombre=p[2][1].toString('latin1')
  if(clase===2){const n=p[3][1].readInt32LE(0),l=p[4][1],c=[];for(let i=0;i<l.length;i+=n)c.push(l.toString('latin1',i,i+n).replace(/\0.*$/,''));if(d.some(x=>x!==1))return {nombre,valor:null};const v={};c.forEach((k,i)=>{if(!solo||solo.includes(k))v[k]=matriz(p[5+i][1]).valor});return {nombre,valor:v}}
  if(clase===4){const v=p[3],s=v[0]===16||v[0]===1||v[0]===2?v[1].toString('utf8'):String.fromCharCode(...numeros(4,v[1]).slice(0,1e5)),f=d[0];return {nombre,valor:f<=1?s:Array.from({length:f},(_,i)=>{let t='';for(let j=i;j<s.length;j+=f)t+=s[j];return t})}}
  return {nombre,valor:clase>=6&&clase<=13&&p[3]?numeros(...p[3]):null}
}
// «solo» limita los campos de las estructuras, para no gastar memoria.
function leerMat(b,solo){if(!/^MATLAB 5/.test(b.toString('latin1',0,8))||b.toString('latin1',126,128)!=='IM')throw Error('No es un MATLAB 5 legible');const o={};for(const [t,x] of trozos(b.subarray(128))){let m=[t,x];if(t===15)m=[...trozos(zlib.inflateSync(x,{maxOutputLength:400e6}))][0];if(m[0]!==14)continue;const r=matriz(m[1],solo);o[r.nombre]=r.valor}return o}
module.exports={leerMat}
