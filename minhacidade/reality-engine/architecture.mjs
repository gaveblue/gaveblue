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
   if(office&&u%3===0){
    for(let f=1;f<h;f++)face(0xd2c8b8,0,.24*f,.387,.813,.039,.074)
    face(0x948575,-.192,H/2,.405,.064,H,.036)
   }
   if(office&&u%3===1){
    for(let l=-2;l<=2;l++)face(0xb59673,l*.134,H/2,.394,.019,H,.086)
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

export function residence(b,style,roof,u,night){
 for(let s of [-1,1]){
  b(0xe2dbcd,s*.173,.264,-.363,.202,.183,.017)
  b(night&&s===1?0xedc58f:0x355d70,s*.173,.264,-.375,.173,.16,.012,0,night&&s===1?2:0)
  b(0x575d60,s*.173,.264,-.384,.01,.165,.009)
  b(0xccc5b8,s*.173,.166,-.381,.218,.022,.054)
 }
 if(style===1||style===4){
  b(0x325260,-.117,.618,-.343,.335,.148,.018)
  b(0x344b55,-.336,.612,-.114,.015,.146,.316)
  b(0x495056,-.342,.616,-.117,.017,.161,.016)
 }
 const steel=0x343d40,wood=[0x87573e,0x664936,0x986d50][u%3]
 if(style===0||style===3){
  b(0x51372b,0,.451,-.07,.797,.024,.665)
  b(roof,0,.677,-.07,.39,.019,.027)
  for(let i=1;i<9;i++){
   let t=i/9
   for(let s of [-1,1])b(roof,0,.451+.225*t,-.07+s*.332*(1-t),.788-.426*t,.009,.013)
  }
  b(steel,-.22,.688,-.18,.107,.021,.117)
 }else if(style===1||style===4){
  for(let s of [-1,1]){
   b(steel,-.117+s*.234,.809,-.12,.017,.047,.472)
   b(steel,-.117,.809,-.12+s*.235,.483,.047,.016)
  }
  for(let j=-1;j<=1;j++)b(0x273c4c,-.117+j*.118,.805,-.12,.11,.012,.291,-.065)
  for(let i=-1;i<=1;i++)b(steel,-.12+i*.094,.613,.119,.012,.173,.019)
  for(let i=0;i<5;i++)b(wood,.27+i*.037,.305,.233,.018,.346,.039)
 }else{
  for(let j=1;j<7;j++)for(let s of [-1,1])b(roof,0,.66-j*.027,-.07+s*j*.046,.79,.014,.014)
 }
 for(let s of [-1,1]){
  b(steel,.215*s,.28,.256,.139,.009,.012)
  for(let i=-1;i<=1;i++)b(steel,.364*s,.28,-.09+i*.093,.012,.162,.012)
  b(0xd5cec2,.36*s,.211,-.09,.035,.021,.227)
  for(let j=0;j<3;j++)b(wood,.415*s,.103,-.238+j*.17,.014,.111,.128)
 }
 b(0xd3c6b4,0,.052,.327,.247,.034,.154)
 b(0x998e7f,0,.044,.424,.225,.019,.046)
 b(0xddd1aa,.043,.156,.246,.012,.034,.012)
}
export function storefront(b,u,night){
 let frame=0x303b42
 for(let i=-1;i<=1;i++){
  b(frame,i*.24,.342,.271,.213,.012,.015)
  b(frame,i*.24,.22,.27,.009,.22,.012)
  b(0x999288,i*.24,.082,.277,.223,.072,.043)
 }
 for(let j=0;j<3;j++){
  b(0x5d6565,.21,.761,-.272+j*.038,.134,.018,.015)
  b(frame,-.284+j*.183,.705,-.14,.164,.017,.305,-.12)
 }
 for(let side of [-1,1]){
  b(frame,side*.39,.43,.385,.014,.055,.015)
  b(frame,side*.39,.392,.357,.016,.018,.127)
 }
 if(u%2){
  b(0x665344,-.26,.126,.397,.152,.021,.089)
  for(let s of [-1,1])b(frame,-.26+.055*s,.089,.397,.012,.074,.069)
 }
}

// A paved square with a reflecting pool, timber seating and shade trees.
export function squareGarden(b,tree,x,z,u,night){
 b(0xbbb5a7,0,.017,0,.994,.04,.994)
 for(const s of [-1,1]){
  b(0x788453,s*.363,.042,0,.211,.019,.87)
  for(const t of [-1,1]){
   tree(x+s*.354,z+t*.324,.41+.09*Math.sin(u+s*t),u+3+s+2*t)
   b(0x59594d,s*.124,.08,t*.351,.022,.09,.089)
  }
  for(let i=-1;i<=1;i++)b(0x906048,0,.128,s*.355+i*.03,.32,.016,.025)
  b(0x815137,0,.178,s*.402,.321,.072,.013)
  b(0x877f73,0,.083,s*.217,.466,.098,.037)
  b(0x877f73,s*.217,.083,0,.037,.098,.406)
  b(0xf1ead9,s*.223,.132,0,.05,.014,.465)
  b(0xf1ead9,0,.132,s*.223,.407,.014,.05)
 }
 b(night?0x489ca8:0x318d93,0,.096,0,.408,.025,.41,0,night?2:0)
 b(0x655f51,0,.211,0,.087,.232,.087)
 b(0xb8b3a2,0,.319,0,.194,.028,.194)
 b(0x65b6be,0,.34,0,.17,.015,.17)
 for(let i=-1;i<=1;i++)for(let s of [-1,1]){
  b(0x99c8c4,i*.048,.224,s*.1,.021,.224,.009)
  b(0x99c8c4,s*.1,.224,i*.048,.009,.224,.021)
 }
}
