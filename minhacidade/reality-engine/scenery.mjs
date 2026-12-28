import * as T from 'three'
export function terrain(scene,ground,ocean){
 let pixels=new Uint8Array(256*256*4)
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  let a=i*Math.PI/128,b=j*Math.PI/128
  let v=226+10*Math.sin(a*3+b*2+2*Math.sin(b*4))+8*Math.sin(b*5+Math.cos(a*4))+7*Math.sin(a-b*3)+12*Math.cos(i*321+j*113+i*j)
  pixels.set([Math.min(255,v-5),Math.min(255,v),Math.min(255,v-2),255],4*(i+j*256))
 }
 let texture=new T.DataTexture(pixels,256,256)
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true
 texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.repeat.set(3,3);texture.needsUpdate=true
 ground.material.map=texture
 let water=ocean.material;water.roughness=.23;water.metalness=.29
 let timer={value:0}
 water.onBeforeCompile=shader=>{
  shader.uniforms.tide=timer
  shader.vertexShader='varying vec3 shore;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  vec4 current=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  current=instanceMatrix*current;
  #endif
  shore=(modelMatrix*current).xyz;`)
  shader.fragmentShader='uniform float tide;varying vec3 shore;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 p=shore.xz;
  float swell=sin(dot(p,vec2(2.7,4.1))+tide*.66)+.44*sin(p.x*9.6-tide);
  float wave=sin(p.y*41.+p.x*11.+swell*3.+tide*2.)*.53+sin(p.x*17.-p.y*57.+swell*5.-tide*1.5)*.29+.18*cos(p.y*77.+p.x*3.+tide);
  float depth=smoothstep(-1.6,1.6,swell+sin(p.y*1.63+p.x*.65));
  diffuseColor.rgb=mix(vec3(.012,.063,.077),vec3(.044,.183,.154),depth)*(.94+.19*wave);
  diffuseColor.rgb+=vec3(.09,.12,.13)*smoothstep(.83,1.,wave);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  vec2 ripple=vec2(cos(shore.x*19.+shore.z*8.+tide),sin(shore.z*25.-shore.x*7.-tide*1.3));
  normal=normalize(normal+mat3(viewMatrix)*vec3(ripple.x*.11,0.,ripple.y*.11));
  `)
 }
 const ridge=new T.PlaneGeometry(78,78,100,100).rotateX(-Math.PI/2),v=ridge.attributes.position,colors=[]
 for(let i=0;i<v.count;i++){
  let x=v.getX(i),z=v.getZ(i),edge=Math.max(Math.abs(x),Math.abs(z)),r=Math.hypot(x,z)
  let y=Math.min(1,Math.max(0,(edge-22)/7))*(3.6+1.7*Math.sin(x*.6+z*.3)+1.4*Math.cos(z*.7-x*.1)+Math.sin(r*2.15)*.57+Math.sin(x*.34-z*.68)*.64)-.6
  if(x<0&&Math.abs(z)<2)y=-1
  v.setY(i,y)
  colors.push(...new T.Color(y>4?0xa3ac97:y>2?0x597e64:0x558659).toArray())
 }
 ridge.setAttribute('color',new T.Float32BufferAttribute(colors,3));ridge.computeVertexNormals()
 let mesh=new T.Mesh(ridge,new T.MeshLambertMaterial({vertexColors:true,flatShading:false}));scene.add(mesh)
 return {timer,water}
}
export function premises(n,r,block,u,night){
 let field=r&&!r[0]&&r[6]&&n!=='Pesqueiro'
 block(field?0xa47846:0xbcbeb3,0,.02,0,.986,.046,.986)
 if(field){
  for(let j=0;j<6;j++){
   let x=-.415+.098*j
   block(j%2?0x8da43e:0x739539,x,.068,0,.073,.06,.91)
   if(n==='Pomar'||n==='Silvicultura'||n==='Cafezal'){
    if(j%2===0)for(let l=-1;l<=1;l++){
     block(0x8f5b3d,x,.14,l*.275,.033,.22,.033)
     block(n==='Pomar'?0x9cb74a:0x348256,x,.29,l*.275,.201,.34,.212,0,n==='Silvicultura'?1:3)
    }
   }else block(n==='Lavoura'?0xe2b752:n==='Algodoal'?0xfff6dc:0x93b765,x,.109,0,.042,.034,.87)
  }
  block(0xb24e35,.291,.207,.14,.33,.33,.45)
  block(0x405063,.291,.366,.14,.378,.14,.51,0,5)
  block(0xffe9c8,.291,.154,.371,.164,.222,.019)
  block(0x9eafae,.302,.267,-.263,.19,.45,.19)
  block(0xeae5d5,.302,.55,-.263,.235,.16,.235,0,1)
 }else{
  let color=[0xb75c47,0x448f9a,0x568ca5,0xdf9440][u%4]
  block(0xe2dac8,0,.274,-.098,.87,.46,.665)
  block(color,0,.517,-.098,.915,.074,.724)
  for(let j of [-1,0,1]){
   block(0x586879,j*.266,.178,.24,.21,.26,.019)
   block(night?0xffd484:0x336580,j*.266,.409,.24,.21,.098,.021,0,night?2:0)
   block(0xfbd16a,j*.266,.052,.363,.014,.01,.178)
  }
  if(r&&r[0])for(let i=0;i<4;i++)block(i%2?0xf6e8ce:0xb44938,.28,.612+i*.126,-.215,.094,.128,.094)
  else for(let j=0;j<3;j++)block(j===1?0xbd613c:0x387e8d,-.23+j*.23,.634,-.227,.192,.161,.31)
 }
}

// One shared world-space irradiance map for the whole street network.
export function streetLightMap(materials){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.flipY=false
 const power={value:0},surface=materialAtlas()
 for(const material of materials)material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{surfaceAtlas:{value:surface},streetPower:power,lightAtlas:{value:map}})
  shader.vertexShader='varying vec3 cityPos;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vec4 cityPoint=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    cityPoint=instanceMatrix*cityPoint;
   #endif
   cityPos=(modelMatrix*cityPoint).xyz;`)
  shader.fragmentShader='uniform sampler2D surfaceAtlas;uniform float streetPower;uniform sampler2D lightAtlas; varying vec3 cityPos;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float grain=fract(52.982*fract(dot(floor(cityPos.xz*143.+cityPos.y*99.),vec2(.06711,.005838))));
   float lux=texture2D(lightAtlas,cityPos.xz/42.+.5).r*streetPower;
   outgoingLight+=lux*vec3(1.,.69,.36)*(diffuseColor.rgb+.045)*(1.-smoothstep(.12,.64,cityPos.y));
   outgoingLight*=.92+.16*grain;
   #ifdef USE_INSTANCING
    vec3 basePaint=diffuseColor.rgb;
    vec3 wn=inverseTransformDirection(normal,viewMatrix);
    vec2 facade=vec2(dot(cityPos.xz,abs(wn.zx)),cityPos.y);
    vec3 finish=texture2D(surfaceAtlas,mix(facade,cityPos.xz,step(.55,abs(wn.y)))*1.38).rgb;
    if(wn.y>.93 && cityPos.y<.052){
     outgoingLight*=.57+.69*finish.r;
     if(cityPos.y>.031 && basePaint.r>.37){
      vec2 edge=abs(fract(cityPos.xz*4.)-.5);
      outgoingLight*=.85+.15*smoothstep(.0,.022,.5-max(edge.x,edge.y));
     }
    }else if(abs(wn.y)<.14&&basePaint.r>.23&&basePaint.r>1.22*basePaint.g){
     outgoingLight*=.25+.98*finish.g;
    }else outgoingLight*=.76+.36*finish.b;
    if(cityPos.y>.071 && basePaint.b>basePaint.r*1.9 && basePaint.g>basePaint.r*1.65 && basePaint.b<.255 && abs(wn.y)<.22){
     vec3 ref=reflect(-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]),wn);
     float across=dot(cityPos.xz,abs(wn.zx));
     float tile=floor((across+ref.x*.25+ref.z*.12)*4.);
     float skyline=.33+1.31*fract(sin(tile*42.)*371.);
     float sky=smoothstep(skyline-.028,skyline+.028,cityPos.y);
     vec3 color=mix(vec3(.019,.033,.039),vec3(.31,.456,.56),sky);
     outgoingLight=mix(outgoingLight,color*(1.-streetPower*.48),.57);
    }
    if(cityPos.y>.36 && wn.y>.48 && wn.y<.994 && basePaint.r>basePaint.g*1.65){
     float row=fract(cityPos.y*42.);
     float ridges=cos((cityPos.x*abs(wn.z)+cityPos.z*abs(wn.x))*152.);
     outgoingLight*=.73+.26*smoothstep(.0,.24,row)+.105*ridges;
    }
    if(cityPos.y>.064 && abs(wn.y)<.3) outgoingLight*=.76+.24*smoothstep(.06,.34,cityPos.y);
   #endif
   #include <opaque_fragment>`)
 }
 return {
  begin(night,dusk){power.value=night?1.85:dusk?.44:0;ctx.fillStyle='black';ctx.fillRect(0,0,1024,1024);map.needsUpdate=true},
  add(x,z){
   let u=(x/42+.5)*1024,v=(z/42+.5)*1024
   let fade=ctx.createRadialGradient(u,v,0,u,v,23)
   fade.addColorStop(0,'white');fade.addColorStop(.48,'rgba(255,255,255,.46)');fade.addColorStop(1,'transparent')
   ctx.fillStyle=fade;ctx.fillRect(u-24,v-24,48,48)
  }
 }
}

// Repeatable asphalt aggregate, plaster and brick relief packed into one atlas.
function materialAtlas(){
 const N=512,pixels=new Uint8Array(N*N*4)
 let seed=781
 function noise(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 let bricks=Array.from({length:512},()=>noise())
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let row=y>>4,tx=(x+16*(row%2))%N,i=(y*N+x)*4
  let grit=noise(),stone=noise(),seam=tx%32<2||y%16<2
  pixels[i]=Math.min(255,69+grit*136+stone*40)
  pixels[i+1]=seam?85:131+bricks[row*16+(tx>>5)]*72+grit*31
  pixels[i+2]=73+stone*118+grit*55
  pixels[i+3]=255
 }
 let t=new T.DataTexture(pixels,N,N)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=true;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return t
}
