/* Original low-poly geometry; no external model downloads. */
(function(root){'use strict';
function factory(T){
const mats=new Map,geos=new Map;
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.9,flatShading:true}));return mats.get(c)}
function shape(g,k,a,x,y,z,c,ry=0){let key=k+':'+a.join(',');if(!geos.has(key)){let C={box:T.BoxGeometry,cone:T.ConeGeometry,cyl:T.CylinderGeometry}[k];geos.set(key,new C(...a))}let m=new T.Mesh(geos.get(key),mat(c));m.position.set(x,y,z);m.rotation.y=ry;g.add(m);return m}
const box=(g,w,h,d,x,y,z,c)=>shape(g,'box',[w,h,d],x,y,z,c);
const cyl=(g,a,b,h,x,y,z,c,n=12)=>shape(g,'cyl',[a,b,h,n],x,y,z,c);
const cone=(g,r,h,x,y,z,c,n=4,ry=0)=>shape(g,'cone',[r,h,n],x,y,z,c,ry);
function tree(g,x,z,s=1){cyl(g,.035*s,.05*s,.23*s,x,.115*s,z,0x8f7450,5);cone(g,.18*s,.42*s,x,.36*s,z,0x427c4f,6);cone(g,.13*s,.30*s,x,.57*s,z,0x6da45d,6)}
function pad(g,c=0xa6b7a0){box(g,.94,.045,.94,0,.025,0,c)}
function window(g,x,y,z,w=.12,h=.12){box(g,w,h,.012,x,y,z,0x42667b)}
function house(g,i){pad(g,0x91b87a);let walls=[0xf4e1bd,0xe4d7be,0xe9c6a5,0xd8e1dc],roofs=[0xb05e48,0x597481,0x93644f,0x7a8990];box(g,.63,.40,.58,-.04,.24,-.05,walls[i%4]);let roof=cone(g,.50,.27,-.04,.575,-.05,roofs[i%4],4,Math.PI/4);roof.scale.z=.94;box(g,.11,.16,.11,.14,.54,-.20,0x9a8173);window(g,-.22,.28,.247);window(g,.12,.28,.247);box(g,.105,.21,.018,-.04,.15,.25,0x745844);box(g,.13,.02,.22,-.04,.056,.36,0xd6d1b8);tree(g,.35,-.31,.65)}
function office(g,i){pad(g,0xa2b6ad);let h=[.53,.70,.60][i%3];box(g,.69,h,.68,0,h/2+.05,-.04,0xe2d9c6);box(g,.75,.055,.73,0,h+.065,-.04,0x547b90);for(let y=.25;y<h;y+=.18)for(let x=-.22;x<=.23;x+=.22)window(g,x,y,.306,.14,.105);box(g,.56,.085,.12,0,.37,.35,0x5fa6c3);box(g,.48,.20,.015,0,.15,.308,0x567780);box(g,.55,.025,.13,0,.06,.41,0xd9d8cb)}
function industrial(g){pad(g,0xaaa99a);box(g,.74,.35,.67,-.03,.22,-.07,0xb5b4a9);box(g,.78,.07,.71,-.03,.425,-.07,0x717d83);for(let x=-.25;x<.25;x+=.23)box(g,.15,.22,.015,x,.17,.273,0x6d7a7e);cyl(g,.065,.09,.67,.28,.39,-.28,0x947c6e);cyl(g,.074,.074,.08,.28,.66,-.28,0xe8c2aa);box(g,.19,.10,.21,-.23,.49,-.15,0x7a8b90)}
function civic(g,t){let c={police:0x527da9,fire:0xc25d4d,hospital:0xe0e7e2,school:0xd8af69}[t];pad(g,0xb2b9ab);box(g,.72,.42,.64,0,.26,-.04,0xe9e5d5);box(g,.77,.085,.69,0,.52,-.04,c);for(let x=-.25;x<=.25;x+=.25)window(g,x,.32,.288,.15,.115);box(g,.18,.23,.015,0,.16,.29,0x446779);
if(t==='hospital'){box(g,.065,.24,.02,0,.43,.325,0xce514d);box(g,.22,.065,.022,0,.43,.327,0xce514d)}
if(t==='fire'){for(let x of [-.18,.18])box(g,.27,.23,.025,x,.17,.302,0xb84f43);box(g,.13,.26,.13,.25,.60,-.23,0xa65049)}
if(t==='police'){box(g,.40,.08,.025,0,.43,.318,0x385f96);box(g,.18,.04,.07,0,.59,0,0x6ba5e0)}
if(t==='school'){box(g,.17,.15,.19,0,.61,-.03,0xb68153);tree(g,.36,.35,.55)}}
function utility(g,t){pad(g,0xa4b5ae);if(t==='water'){for(let x of [-.18,.18])for(let z of [-.18,.18])cyl(g,.025,.028,.55,x,.30,z,0x637e8e,6);cyl(g,.25,.24,.30,0,.69,0,0x75bfd9);cone(g,.26,.13,0,.90,0,0xc3e0e7,12)}
if(t==='power'){box(g,.55,.26,.63,-.14,.18,0,0xb5b7af);box(g,.59,.05,.67,-.14,.34,0,0x636e75);for(let z of [-.2,.20]){cyl(g,.07,.10,.62,.29,.36,z,0x777d7e);cyl(g,.078,.078,.065,.29,.65,z,0xe7af85)}}
if(t==='sewage'){for(let x of [-.22,.22]){cyl(g,.18,.18,.16,x,.13,-.12,0x879fa4);cyl(g,.155,.155,.025,x,.22,-.12,0x548a8c)}box(g,.55,.22,.25,0,.16,.27,0xb8c1b6)}
if(t==='waste'){box(g,.62,.25,.43,0,.18,-.20,0xa3b4a4);box(g,.67,.07,.47,0,.34,-.20,0x637d65);for(let x of [-.22,0,.22]){box(g,.16,.18,.20,x,.14,.23,0x61856f);box(g,.18,.035,.22,x,.245,.23,0x3e6658)}}}
function park(g){pad(g,0x82b86c);box(g,.13,.015,.88,0,.052,0,0xd3c5a5);box(g,.88,.015,.13,0,.052,0,0xd3c5a5);for(let x of [-.26,.26])for(let z of [-.26,.26])tree(g,x,z,.8)}
function road(g,links){box(g,1,.035,1,0,.019,0,0xa5aaa5);box(g,.64,.04,.64,0,.042,0,0x535e66);for(let [dx,dz] of links){box(g,dx?.50:.64,.04,dz?.50:.64,dx*.25,.043,dz*.25,0x535e66);if(links.length<=2)box(g,dx?.15:.025,.005,dz?.15:.025,dx*.37,.069,dz*.37,0xe6d4a1)}}
function build(t,level,i,links=[]){let g=new T.Group();if(t==='road'){road(g,links);return g}if(!level){pad(g,{residential:0x77b96d,commercial:0x61a8d8,industrial:0xe2af59}[t]);for(let x of [-.35,.35])box(g,.035,.012,.73,x,.055,0,0xf0f0df);for(let z of [-.35,.35])box(g,.73,.012,.035,0,.055,z,0xf0f0df);return g}if(t==='house'||t==='residential')house(g,i);else if(t==='commercial')office(g,i);else if(t==='industrial')industrial(g);else if(t==='park')park(g);else if(['water','power','sewage','waste'].includes(t))utility(g,t);else civic(g,t);return g}
function nature(i){let g=new T.Group();tree(g,0,0,.75+(i%4)*.12);return g}
return {build,nature,dispose(){for(let g of geos.values())g.dispose();for(let m of mats.values())m.dispose()}}}
root.ZeroModels={factory};})(globalThis);