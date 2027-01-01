// Solo lo que usa el centro. Regenerar: npx esbuild entrada.js --bundle --minify --format=iife --global-name=THREE --outfile=three.js
export {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,InstancedMesh,Points,Object3D,Color,Vector3,Matrix4,Quaternion,Euler,
  BufferGeometry,BufferAttribute,BoxGeometry,CylinderGeometry,SphereGeometry,CapsuleGeometry,LatheGeometry,PlaneGeometry,CircleGeometry,
  RingGeometry,TorusGeometry,ConeGeometry,TubeGeometry,CatmullRomCurve3,Vector2,MeshStandardMaterial,MeshBasicMaterial,ShaderMaterial,
  CanvasTexture,DirectionalLight,HemisphereLight,PointLight,PMREMGenerator,Fog,RepeatWrapping,SRGBColorSpace,ACESFilmicToneMapping,
  PCFShadowMap,Sphere,DataTexture,FloatType,MeshDepthMaterial,AdditiveBlending,BackSide,DoubleSide,FrontSide,DynamicDrawUsage,REVISION} from 'three'
export {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
export {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
export {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
