import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RGBELoader} from 'three/examples/jsm/loaders/RGBELoader.js'
export const presets={
 'Baixo':{ratio:.7,shadow:512,ao:false,trees:true,detail:true},
 'Médio':{ratio:1,shadow:1024,ao:false,trees:true,detail:true},
 'Alto':{ratio:1.35,shadow:2048,ao:true,trees:true,detail:true},
 'Ultra':{ratio:1.75,shadow:2048,ao:true,trees:true,detail:true}
}
const KEY='gb.reality22.graphics'
export function qualityController(r,sun,change){
 let requested='Automático',tier=innerWidth<760||navigator.hardwareConcurrency<=4?'Médio':'Alto',slow=0,fast=0,last=performance.now(),frames=0
 try{let saved=localStorage.getItem(KEY);if(saved==='Automático'||presets[saved])requested=saved}catch{}
 function apply(name){
  tier=name;let p=presets[tier]
  r.shadowMap.enabled=name!=='Baixo';r.setPixelRatio(Math.min(devicePixelRatio||1,p.ratio));if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
  sun.shadow.mapSize.setScalar(Math.min(r.capabilities.maxTextureSize,p.shadow));r.shadowMap.needsUpdate=true
  change?.(p)
 }
 let controller={
  get tier(){return tier},get requested(){return requested},get preset(){return presets[tier]},get fps(){return controller.measured||0},measured:0,
  choose(name){if(!presets[name]&&name!=='Automático')return;requested=name;try{localStorage.setItem(KEY,name)}catch{};apply(name==='Automático'?(innerWidth<760?'Médio':'Alto'):name)},
  frame(now,active){if(!active){last=now;frames=0;return};frames++;if(now-last<2500)return;controller.measured=Math.round(1000*frames/(now-last));last=now;frames=0;if(requested!=='Automático')return;let i=Object.keys(presets).indexOf(tier);slow=controller.measured<24?slow+1:0;fast=controller.measured>50?fast+1:0;if(slow>=2&&i>0){slow=fast=0;apply(Object.keys(presets)[i-1])}else if(fast>=4&&i<2){slow=fast=0;apply(Object.keys(presets)[i+1])}}
 }
 apply(presets[requested]?requested:tier);return controller
}
const pack=globalThis.REALITY_EMBED||{}
function source(name){return pack[name]||'./assets/'+name}
export async function loadReality(renderer,scene,models,meadow,matte,pavement,water){
 const textures={}
 const tl=new T.TextureLoader()
 const maps=['asphalt','asphalt-normal','roof','roof-normal','brick','concrete','grass','leaves','bark']
 await Promise.all(maps.map(async n=>{
  let tex=await tl.loadAsync(source(n+'.webp'));if(n==='leaves')tex.flipY=false;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());if(!n.endsWith('normal'))tex.colorSpace=T.SRGBColorSpace;textures[n]=tex
 }))
 meadow.material.map=textures.grass.clone();meadow.material.map.repeat.set(19,19);meadow.material.map.needsUpdate=true
 meadow.material.color.set(0xc0c6ae);meadow.material.roughness=.98;meadow.material.needsUpdate=true
 // Actual HDR equirectangular radiance, prefiltered for physically based reflections.
 const hdr=await new RGBELoader().loadAsync(source('sky.hdr'))
 const pmrem=new T.PMREMGenerator(renderer),environment=pmrem.fromEquirectangular(hdr)
 scene.environment=environment.texture;hdr.dispose();pmrem.dispose()
 const pbrMaterials=new Set([meadow.material,matte,pavement,water])
 let all=['home0','home1','home2','retail','office','apartments','factory','tree0','tree1']
 let loader=new GLTFLoader()
 await Promise.all(all.map(async name=>{
  let gltf=await loader.loadAsync(source(name+'.glb'))
  gltf.scene.traverse(o=>{
   if(!o.isMesh)return;let m=o.material,n=m.name
   let tex={Grass:'grass',Brick:'brick',Roof:'roof',Concrete:'concrete',Plaster:'concrete'}[n]
   if(tex){m.map=textures[tex];m.color.set(n==='Plaster'?0xd4d1c5:n==='Grass'?0xc6d3a8:0xffffff)}
   if(n==='Roof'){m.normalMap=textures['roof-normal'];m.normalScale.setScalar(.62)}
   if(n==='Glass'||n==='LitGlass'){m.color.set(0x8ba2ae);m.metalness=.62;m.roughness=.20}
   if(n==='Bark'){m.map=textures.bark;m.color.set(0xb4a28a)}
   if(n.startsWith('Leaf')){m.side=T.DoubleSide;m.map=textures.leaves;m.color.set(0x9bac78);m.alphaTest=.43;m.roughness=.91}
   if(n==='DarkRoof'){m.map=textures.roof;m.color.set(0x555f67);m.normalMap=textures['roof-normal'];m.normalScale.setScalar(.43)}
   m.envMapIntensity=.52;m.needsUpdate=true;pbrMaterials.add(m)
  })
  models['reality-'+name]=gltf.scene;gltf.scene.updateMatrixWorld(true)
 }))
 // World-space asphalt textures keep consistent detail on straight and curved roads.
 for(let mat of [matte,pavement]){
  const prev=mat.onBeforeCompile
  mat.onBeforeCompile=shader=>{
   prev?.(shader)
   shader.uniforms.realAsphalt={value:textures.asphalt};shader.uniforms.realNormal={value:textures['asphalt-normal']}
   if(mat===pavement){
    shader.vertexShader='varying vec3 cityPos;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ncityPos=(modelMatrix*vec4(transformed,1.)).xyz;')
    shader.fragmentShader='varying vec3 cityPos;\n'+shader.fragmentShader
   }
   shader.fragmentShader='uniform sampler2D realAsphalt;uniform sampler2D realNormal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float asphaltMask=step(.030,cityPos.y)*(1.-step(.052,cityPos.y))*(1.-step(.16,diffuseColor.r))*step(.043,diffuseColor.r)*(1.-step(.12,abs(diffuseColor.r-diffuseColor.b)));
    vec3 aggregate=texture2D(realAsphalt,cityPos.xz*1.46).rgb;
    diffuseColor.rgb=mix(diffuseColor.rgb,aggregate*.86,asphaltMask*.8);`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    if(asphaltMask>.5){
     vec3 detail=texture2D(realNormal,cityPos.xz*1.46).xyz*2.-1.;
     normal=normalize(normal+mat3(viewMatrix)*vec3(detail.x,0.,detail.y)*.21);
    }`)
  }
  mat.customProgramCacheKey=()=> 'reality-asphalt-'+(mat===pavement?'p':'m');mat.needsUpdate=true
 }
 return {
  day(night,dusk){
   for(let mat of pbrMaterials){mat.envMapIntensity=night?.075:dusk?.34:.66
    if(mat.name==='LitGlass'){mat.emissive.set(night?0xffc075:dusk?0x8a633a:0x000000);mat.emissiveIntensity=night?.6:dusk?.16:0}
   }
  },
  textures
 }
}
