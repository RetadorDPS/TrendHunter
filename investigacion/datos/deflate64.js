'use strict'
// Descompresor Deflate64, el método 9 de los ZIP que Windows crea con archivos grandes. Node no lo trae.
// Solo descomprime, con un tamaño máximo obligatorio. Quien llama comprueba el CRC.
const ORDEN=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15],BITS=15
const LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,3],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,16]
const DB=[],DE=[];for(let i=0,b=1;i<32;i++){DE[i]=i<4?0:(i>>1)-1;DB[i]=b;b+=2**DE[i]}
const mal=t=>Object.assign(Error('Deflate64 dañado: '+t),{codigo:'zip'})
// Tabla directa de 15 bits: símbolo·16 + longitud.
function tabla(L){const n=new Uint16Array(BITS+1),s=new Uint16Array(BITS+2);for(const l of L)n[l]++;n[0]=0;let c=0,libre=1<<BITS;for(let l=1;l<=BITS;l++){c=(c+n[l-1])<<1;s[l]=c;libre-=n[l]<<BITS-l}if(libre<0)throw mal('códigos de más');const t=new Uint16Array(1<<BITS);L.forEach((l,k)=>{if(!l)return;let x=s[l]++,r=0;for(let i=0;i<l;i++){r=r<<1|x&1;x>>=1}for(let i=r;i<1<<BITS;i+=1<<l)t[i]=k<<4|l});return t}
let FIJAS=null
function inflar64(e,max){
  const o=Buffer.allocUnsafe(max);let p=0,b=0,n=0,w=0
  const bits=k=>{while(n<k){if(p>=e.length)throw mal('acaba antes de tiempo');b|=e[p++]<<n;n+=8}const v=b&(1<<k)-1;b>>>=k;n-=k;return v}
  const lee=t=>{while(n<BITS&&p<e.length){b|=e[p++]<<n;n+=8}const x=t[b&(1<<BITS)-1],l=x&15;if(!l||l>n)throw mal('código no válido');b>>>=l;n-=l;return x>>4}
  for(let fin=0;!fin;){
    fin=bits(1);const tipo=bits(2);if(tipo===3)throw mal('bloque desconocido')
    if(tipo===0){bits(n%8);const l=bits(16);if((l^bits(16))!==65535)throw mal('longitud');if(w+l>max)throw mal('más grande de lo declarado');for(let i=0;i<l;i++)o[w++]=bits(8);continue}
    let L,D;if(tipo===1){FIJAS??=[tabla(Array.from({length:288},(_,i)=>i<144?8:i<256?9:i<280?7:8)),tabla(Array(32).fill(5))];[L,D]=FIJAS}
    else{const nl=bits(5)+257,nd=bits(5)+1,nc=bits(4)+4,c=Array(19).fill(0);for(let i=0;i<nc;i++)c[ORDEN[i]]=bits(3);const t=tabla(c),a=[];while(a.length<nl+nd){const s=lee(t);if(s<16)a.push(s);else{if(s===16&&!a.length)throw mal('repetición sin anterior');const v=s===16?a.at(-1):0,k=s===16?3+bits(2):s===17?3+bits(3):11+bits(7);for(let i=0;i<k;i++)a.push(v)}}if(a.length>nl+nd)throw mal('tablas');L=tabla(a.slice(0,nl));D=tabla(a.slice(nl))}
    for(;;){const s=lee(L);if(s<256){if(w>=max)throw mal('más grande de lo declarado');o[w++]=s;continue}if(s===256)break;if(s>285)throw mal('longitud');const k=LB[s-257]+bits(LE[s-257]),d=lee(D),r=DB[d]+bits(DE[d]);if(r>w)throw mal('mira antes del principio');if(w+k>max)throw mal('más grande de lo declarado');if(r>=k){o.copy(o,w,w-r,w-r+k);w+=k}else for(let i=0;i<k;i++,w++)o[w]=o[w-r]}
  }
  return o.subarray(0,w)
}
module.exports={inflar64}
