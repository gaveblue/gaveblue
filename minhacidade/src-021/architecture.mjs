// All dimensions are in lot units. Geometry joins the existing instance batches.
export function tower(block,h,u,office,night,dusk){
 const H=.24*h,stone=[0xc1b9ad,0xb1ada5,0x96877c,0xd7cec1][u%4],iron=0x394047
 block(0x9e9d92,0,.028,0,.99,.056,.99)
 block(office?iron:stone,0,H/2,0,.694,H,.694)
 for(let side of [-1,1]){
  for(let axis of [0,1]){
   function face(color,v,y,r,w,l,t,lit=false){
    if(axis)block(color,side*r,y,v,t,l,w,0,lit?2:0)
    else block(color,v,y,side*r,w,l,t,0,lit?2:0)
   }
   let base=office?0x35576b:0x375060
   face(base,0,.142,.352,.636,.171,.02)
   for(let f=1;f<h;f++){
    let y=.12+.24*f
    face(office?[0x35576b,0x41595b,0x3f525f][u%3]:base,0,y,.351,office?.681:.618,office?.21:.154,.019)
    if(night||dusk)for(let j=-2;j<2;j++){
     let light=Math.abs(Math.sin((u*67+axis*7+side*31+f*13+j)*42.68))
     if(light<(night?(office?.43:.71):.21))face(light<.21?0xffd598:light<.38?0xebe6d5:0xc98e58,(j+.5)*.134,y,.362,.114,office?.176:.131,.005,true)
    }
    if(office)face(iron,0,y-.105,.361,.712,.025,.026)
    else{
     face(stone,0,y-.099,.369,.719,.038,.078)
     if(axis===(u%2)&&f%3!==0){
      let x=(u%3-1)*.116
      face(0xb2aaa0,x,y-.096,.419,.38,.024,.137)
      face(0x53686a,x,y-.043,.479,.372,.088,.012)
      face(iron,x,y+.002,.48,.38,.009,.015)
     }
    }
   }
   for(let j=-2;j<=2;j++)face(office?iron:stone,j*.134,H/2,.365,office?(u%3===1?.025:.012):.023,H,.021)
   for(let j of [-1,1])face(office&&u%2?0x987358:stone,j*.345,H/2,.366,.04,H,.048)
   face(stone,0,H+.027,.36,.759,.064,.031)
  }
  block(0x596042,side*.33,.094,.42,.16,.085,.088,0,3)
 }
 block(0x545c5e,0,H+.007,0,.7,.014,.7)
 block(stone,-.139,H+.092,-.114,.283,.18,.31)
 block(iron,-.139,H+.187,-.114,.305,.016,.33)
 for(let i=0;i<2;i++){
  block(0x969b9a,.163,H+.052,i*.19-.129,.16,.087,.147)
  block(iron,.163,H+.098,i*.19-.129,.102,.009,.099,0,3)
 }
 if(office&&u%3===2){
  for(let side of [-1,1])block(0x928575,side*.216,H/2,.381,.045,H+.085,.058)
  block(0x505658,0,H+.103,0,.422,.194,.439)
  block(0x393b3b,.128,H+.323,0,.014,.264,.014)
 }
 block(iron,0,.224,.415,.44,.024,.155)
 block(0x272d32,0,.133,.38,.151,.167,.02)
 block(0xa6a49d,0,.061,.438,.276,.028,.122)
}
export function bank(part,x,z,a,b,seed){
 for(let i=0;i<8;i++){
  let t=(i-3.5)/8,r=.492-.065*(1+Math.sin(i*1.77+seed))*.5
  let X=x+a*r+b*t,Z=z+b*r+a*t
  part([0x888273,0x655f51,0x9f9983,0x888675][(seed+i)%4],X,.023,Z,.205,.054+.044*Math.sin(seed+i),.18,i*3,3)
  if((seed+i)%3===0){
   for(let j=-1;j<=1;j++)part(j===0?0x727339:0x52623b,X-a*.053+j*.019,.064,Z-b*.053,.022,.112+.051*Math.cos(seed+i+j),.019,j,1)
  }
 }
}
