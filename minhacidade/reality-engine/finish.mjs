import * as T from 'three'

// All distances are scene units. Orthographic depth is linear.
// One reusable target; keep the direct path for large overviews and WebGL 1.
export function cityRenderer(renderer,scene,camera,enabled=()=>true){
 const pixel=new T.Vector2()
 let target,screen,pass
 const lens=new T.OrthographicCamera(-1,1,1,-1,0,2)
 function setup(w,h){
  target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h),samples:0})
  target.texture.colorSpace=T.SRGBColorSpace
  screen=new T.Scene()
  pass=new T.ShaderMaterial({
   uniforms:{frame:{value:target.texture},depthMap:{value:target.depthTexture},texel:{value:new T.Vector2()},range:{value:camera.far-camera.near},meters:{value:1}},
   depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`
   varying vec2 v;
   uniform highp sampler2D frame,depthMap;
   uniform vec2 texel;
   uniform float range,meters;
   float depthAt(ivec2 pixel){
     return texelFetch(depthMap,clamp(pixel,ivec2(0),textureSize(depthMap,0)-1),0).x*range;
   }
   float pairShade(vec2 delta,float z,float radius){
    ivec2 center=ivec2(gl_FragCoord.xy),offsetPx=ivec2(round(delta));
    vec2 diff=z-vec2(depthAt(center+offsetPx),depthAt(center-offsetPx));
    vec2 weight=smoothstep(vec2(radius*.28),vec2(radius*1.2),diff)*(1.-smoothstep(vec2(.13),vec2(.64),diff));
    return dot(weight,vec2(1.))*smoothstep(.0015+radius*.15,.0015+radius*.9,diff.x+diff.y);
   }
   void main(){
    vec3 base=texture2D(frame,v).rgb;
    float z=depthAt(ivec2(gl_FragCoord.xy)),ao=0.;
    for(int i=0;i<6;i++){
     float a=float(i)*1.94161;
     float r=max(1.4*meters,.011+float(i*i)*.004);
     ao+=pairShade((r/meters)*vec2(cos(a),sin(a)),z,r);
    }
    vec3 c=base*(1.-min(.48,ao*.108));
    float haze=smoothstep(36.,46.,z)*.14;
    c=mix(c,vec3(.46,.56,.63)*min(1.,length(base)),haze);
    c*=1.-.21*dot(v-.5,v-.5);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
  })
  let quad=new T.Mesh(new T.PlaneGeometry(2,2),pass)
  quad.frustumCulled=false;screen.add(quad)
 }
 return ()=>{
  renderer.getDrawingBufferSize(pixel)
  let w=pixel.x,h=pixel.y,span=camera.top-camera.bottom
  if(!enabled()||!renderer.capabilities.isWebGL2||span>15||w*h>3200000||!w||!h){renderer.render(scene,camera);renderer.userDataCity={...renderer.info.render};return}
  if(!target)setup(w,h)
  if(target.width!==w||target.height!==h)target.setSize(w,h)
  pass.uniforms.texel.value.set(1/w,1/h);pass.uniforms.meters.value=span/h
  renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.userDataCity={...renderer.info.render};renderer.setRenderTarget(null);renderer.render(screen,lens)
 }
}
