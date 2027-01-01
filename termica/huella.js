'use strict'
// SHA-256 (FIPS 180-4) y JSON canónico. Funciona igual en Node y en un HTML abierto como archivo.
const Huella=(()=>{
  const primos=[];for(let n=2;primos.length<64;n++)if(primos.every(p=>n%p))primos.push(n)
  const frac=x=>((x-Math.floor(x))*4294967296)|0
  const K=primos.map(p=>frac(Math.cbrt(p))),H0=primos.slice(0,8).map(p=>frac(Math.sqrt(p)))
  function sha256(texto){
    const b=new TextEncoder().encode(texto),n=((b.length+9+63)>>6)<<6,m=new Uint8Array(n),v=new DataView(m.buffer)
    m.set(b);m[b.length]=128;v.setUint32(n-8,Math.floor(b.length/536870912));v.setUint32(n-4,b.length*8>>>0)
    const h=H0.slice(),w=new Int32Array(64),r=(x,k)=>x>>>k|x<<32-k
    for(let o=0;o<n;o+=64){
      for(let i=0;i<64;i++)w[i]=i<16?v.getInt32(o+4*i):
        w[i-16]+(r(w[i-15],7)^r(w[i-15],18)^w[i-15]>>>3)+w[i-7]+(r(w[i-2],17)^r(w[i-2],19)^w[i-2]>>>10)|0
      let [a,c,d,e,f,g,k,l]=h
      for(let i=0;i<64;i++){
        const x=l+(r(f,6)^r(f,11)^r(f,25))+(f&g^~f&k)+K[i]+w[i]|0,y=(r(a,2)^r(a,13)^r(a,22))+(a&c^a&d^c&d)|0
        l=k;k=g;g=f;f=e+x|0;e=d;d=c;c=a;a=x+y|0
      }
      ;[a,c,d,e,f,g,k,l].forEach((x,i)=>h[i]=h[i]+x|0)
    }
    return h.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')
  }
  function canonico(x){
    if(Array.isArray(x))return '['+x.map(canonico).join(',')+']'
    if(x&&typeof x==='object')return '{'+Object.keys(x).filter(k=>x[k]!==undefined).sort().map(k=>JSON.stringify(k)+':'+canonico(x[k])).join(',')+'}'
    if(typeof x==='number'&&!Number.isFinite(x))throw Error('Número no finito')
    return JSON.stringify(x)
  }
  return {sha256,canonico,de:x=>sha256(canonico(x))}
})()
if(typeof module==='object')module.exports=Huella
