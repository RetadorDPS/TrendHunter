'use strict'
// Deflate64 y MATLAB 5 contra muestras hechas con otros programas (inflate64 y SciPy), más archivos rotos.
const assert=require('node:assert/strict'),zlib=require('node:zlib'),{inflar64}=require('./deflate64'),{leerMat}=require('./mat5'),m=require('./muestras-lectores.json'),z=Buffer.from(m.z,'base64'),o=inflar64(z,m.bytes)
assert.equal(o.length,m.bytes);assert.equal(zlib.crc32(o),m.crc);assert.throws(()=>inflar64(z,m.bytes-1),/más grande/);assert.throws(()=>inflar64(z.subarray(0,z.length>>1),m.bytes),/Deflate64 dañado/)
let rotos=0;for(let i=0;i<300;i++){const r=Buffer.from(z);r[(i*97)%r.length]^=1<<i%8;try{const x=inflar64(r,m.bytes);if(zlib.crc32(x)!==m.crc)rotos++}catch(e){assert.equal(e.codigo,'zip',e.stack);rotos++}}assert.ok(rotos>=299)
const t=Buffer.from('hola '.repeat(40)+'fin');for(const [level,strategy] of [[9,zlib.constants.Z_FIXED],[0,0]])assert.ok(inflar64(zlib.deflateRawSync(t,{level,strategy}),t.length).equals(t))
const d=leerMat(Buffer.from(m.mat,'base64'));assert.deepEqual([...d.data.Step],[1,2,300]);assert.deepEqual(d.data.Status,['CHA  ','DCH  ','PAU  ']);assert.deepEqual([...d.data.V],[4.2,3.5,2.5]);assert.deepEqual([...d.data.x],[-1,2,3]);assert.equal(d.n[0],7.5);assert.deepEqual(Object.keys(leerMat(Buffer.from(m.mat,'base64'),['V']).data),['V']);assert.throws(()=>leerMat(Buffer.alloc(200)),/MATLAB/)
console.log('OK · lectores: Deflate64 con ventana de 64 K, 300 archivos alterados sin bloqueo, MATLAB 5 con textos y estructuras')
