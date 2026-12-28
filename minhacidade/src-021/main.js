import {cityRenderer} from './finish.mjs'
import {squareGarden,residence,storefront,tower,bank as shoreline} from './architecture.mjs'
import {catalog} from './catalog.mjs'
import {terrain,premises,streetLightMap} from './scenery.mjs'
import {rules,policy,unlock,rank,advance} from './balance.mjs'
import {migrate,setting,population,factor,fiscal,settle,debt} from './finance.mjs'
import {recipes,facilities,geography,sync,slots,marketDay} from './industry.mjs'
import {collect,routed} from './roads.mjs'
import {dashboard} from './dashboard.mjs'
let ticks=0,difficulty='Normal'
import {soundscape} from './sounds.js'
const audioCity=soundscape()
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import data from './assets.json'
const $=s=>document.querySelector(s),scene=new T.Scene,cam=new T.OrthographicCamera(-1,1,1,-1,.1,160),r=createRenderer(),c=r.domElement
function createRenderer(){
 try{return new T.WebGLRenderer({antialias:true})}
 catch(error){
  $('#info').textContent='O navegador não conseguiu iniciar o WebGL. Ative a aceleração gráfica ou abra em outro navegador compatível. As partidas salvas neste navegador permanecem intactas.'
  let b=document.createElement('button');b.textContent='Tentar novamente';b.onclick=()=>location.reload()
  $('#choices').append(b)
  throw error
 }
}
document.body.append(c)
const drawCity=cityRenderer(r,scene,cam)
scene.background=new T.Color(0xffdfb8);scene.fog=new T.Fog(0xffdfb8,39,62)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
const sun=new T.DirectionalLight(0xffdfae,2.45)
sun.position.set(-10,7,-4);sun.castShadow=true;sun.shadow.mapSize.setScalar(Math.min(r.capabilities.maxTextureSize,innerWidth<700?1024:2048))
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,far:60})
sun.shadow.normalBias=.004
scene.add(sun,new T.HemisphereLight(0xfffaff,0xffcead,1.9))
const cube=new T.BoxGeometry
function box(parent,color,w,h,d,x,y,z){
 let o=new T.Mesh(cube,new T.MeshStandardMaterial({color}));o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o
}
const sky=scene.children[1],V=T.Vector3,M=T.Matrix4,clamp=T.MathUtils.clamp,fmt=n=>n.toLocaleString('pt-BR')
const meadow=box(scene,0x719b57,41,.55,41,0,-.279,0)
const ocean=box(scene,0x185652,200,.1,200,0,-.25,0)
let dusk=true;let angle=.67,size=10,tilt=.72,focus=new V,mode='',tool='Mover',rate=1,elapsed=0,time=0,night=false,auto=false
let dirtyView=true
const financePanels=new Set(['Finanças','Tributos','Empresas','Orçamento','Mercado','Rodovias','Metas','Bancos'])
function view(){
 dirtyView=true
 const w=innerWidth,h=innerHeight,v=size/2
 if(c.style.width!==w+'px'||c.style.height!==h+'px'){r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(w,h)}
 Object.assign(cam,{left:-v*w/h,right:v*w/h,top:v,bottom:-v});cam.updateProjectionMatrix()
 cam.position.set(36*Math.sin(angle)*Math.cos(tilt),36*Math.sin(tilt),36*Math.cos(angle)*Math.cos(tilt)).add(focus);cam.lookAt(focus);cam.updateMatrixWorld()
 for(let mesh of layer.children)if(mesh.userData.foliage)mesh.geometry=size>18?farLeaf:leaf
}
function home(){size=innerWidth<600?9:7.6;angle=.55;tilt=.61;focus.set(mode==='zero'?-2:0,0,0);if(mode==='zero'){angle=.58;tilt=.63;size=innerWidth<600?8:7}view()}
window.onresize=view
const ambient=new T.AmbientLight(0xffb88c,.16)
scene.add(ambient)
const biome=terrain(scene,meadow,ocean)
let models={},layer=new T.Group
scene.add(layer);home()
let loader=new GLTFLoader(new T.LoadingManager().setURLModifier(()=> 'data:image/png;base64,'+data.tex))
const key=(x,z)=>x+','+z,pos=k=>k.split(',').map(Number),dirs=[[1,0],[0,1],[-1,0],[0,-1]],neighbors=k=>{let [x,z]=pos(k);return dirs.map(([a,b])=>key(x+a,z+b))}
const services={Hospital:{color:0xd44e4e,r:5,cost:10},Escola:{color:0xe6a32d,r:4,cost:6},Polícia:{color:0x356aa6,r:5,cost:8},Bombeiros:{color:0xc83f24,r:6,cost:8}}
const costs={Prefeitura:0,Banco:500,'Rua com vagas':40,Terra:10,Hospital:1100,Escola:650,Polícia:800,Bombeiros:850,Rua:25,Avenida:60,'Avenida 3×3':90,Casa:250,Loja:500,Prédio:1200,Fábrica:900,Escritório:1500,Praça:150,Bosque:30,Residencial:75,Comercial:100,Industrial:150,Empresarial:200,Demolir:0}
const civicExtra={'Universidade':{color:0x7359bb,r:7,cost:12},'Biblioteca':{color:0xc78040,r:6,cost:3},'Centro de pesquisa':{color:0x32aaa8,r:7,cost:15},'Terminal de ônibus':{color:0xe7ad28,r:3,cost:5},'Ponto de ônibus':{color:0x32a9b6,r:2,cost:1}}
Object.assign(services,civicExtra)
Object.assign(costs,{'Universidade':1400,'Biblioteca':400,'Centro de pesquisa':1700,'Terminal de ônibus':600,'Ponto de ônibus':60,'Parque':250})
const zones={Residencial:'Casa',Comercial:'Loja',Industrial:'Fábrica',Empresarial:'Escritório'},colors={Residencial:0x58d491,Comercial:0x559ded,Industrial:0xffca53,Empresarial:0xb482f7}
const utilities={
 Solar:[650,2,24,0,'Energia limpa · 24 unidades'],
 Eólica:[1200,4,56,0,'Energia limpa · 56 unidades'],
 Térmica:[750,8,95,6,'95 de energia · fumaça num raio de 6 lotes'],
 Poço:[350,2,35,0,'35 de água · sensível à poluição'],
 'Estação de água':[950,5,120,0,'120 de água filtrada'],
 'Tratamento de esgoto':[450,3,80,0,'Saneamento para 80 moradores'],
 Aterro:[400,2,15,5,'15 resíduos/dia · armazena 450 · polui até 5 lotes'],
 Reciclagem:[950,5,10,0,'Processa 10/dia e recupera espaço no aterro'],
 Incinerador:[1350,8,35,4,'35 resíduos/dia · polui até 4 lotes']
}
for(let [n,v] of Object.entries(utilities))costs[n]=v[0]
for(let [n,r] of Object.entries(recipes))costs[n]=r[0]?550+r[4]*50:250+r[4]*40
Object.assign(costs,facilities,{'Pedágio':260,'Free Flow':460,'Vender terreno':0})
function supply(homes,pop,jobs){
 s.grace??=s.day+30;s.waste??=0;s.buried??=0;s.works??={};s.grown??={};s.crashes??=0;s.controls??={};s.zebra??={}
 let power=10,water=10,sewer=10,storage=0,collection=0,recycle=2,burn=0,bill=0,dirty=0,offline=0
 let active=[],sources=[]
 for(let [k,n] of Object.entries(s.map)){
 let u=utilities[n]
 if(!s.off[k]&&(n==='Fábrica'||recipes[n]?.[0])&&near(k))sources.push([...pos(k),4])
 if(!u||s.off[k])continue
 if(!neighbors(k).some(t=>connected.has(t))){offline++;continue}
 active.push([k,n,u]);bill+=u[1]
 if(u[3])sources.push([...pos(k),u[3]])
 }
 function exposure([x,z]){return Math.min(1,sources.reduce((t,[i,j,r])=>t+Math.max(0,1-Math.hypot(x-i,z-j)/r),0))}
 for(let [k,n,u] of active){
 let v=Math.floor(u[2]*factor(s,"Redes"))
 if(['Solar','Eólica','Térmica'].includes(n))power+=v
 if(n==='Poço'){let d=exposure(pos(k));water+=Math.round(v*(1-d*.75));dirty+=d*v}
 if(n==='Estação de água')water+=v
 if(n==='Tratamento de esgoto')sewer+=v
 if(n==='Reciclagem')recycle+=v
 if(n==='Incinerador')burn+=v
 if(n==='Aterro'){storage+=450;collection+=v}
 }
 let temporary=s.day<s.grace?Math.max(0,s.grace-s.day):0
 if(temporary){let limit=Math.ceil(32*temporary/90);power+=Math.min(limit,pop+jobs);water+=Math.min(limit,pop);sewer+=Math.min(limit,pop);recycle+=Math.min(limit,pop)}
 if(s.ec.loose)power=water=sewer=recycle=100000
 let need=pop+Math.ceil(Math.min(jobs,pop*2)/2),loss=Math.min(1,power/Math.max(1,need))
 water=Math.floor(water*loss);sewer=Math.floor(sewer*loss)
 let generated=Math.ceil(pop/5)+Math.floor(jobs/25)
 let pollution=Math.round(100*homes.reduce((v,h)=>v+exposure(h),0)/Math.max(1,homes.length))
 let sanitation=Math.min(1,sewer/Math.max(1,pop)),wet=Math.min(1,water/Math.max(1,pop))
 let illness=Math.round((1-wet)*30+(1-sanitation)*20+pollution*.35+Math.min(25,s.waste*1.5)+Math.min(24,dirty/Math.max(1,water)*24))
 return {temporary,power,water,sewer,need,loss,wet,storage,collection,recycle,burn,generated,pollution,illness,bill,dirty,offline}
}
function processDay(u){
 let pending=s.waste+u.generated
 let recovered=Math.min(pending,u.recycle);pending-=recovered
 let fired=Math.min(pending,u.burn);pending-=fired
 s.buried=Math.max(0,s.buried-(u.recycle-recovered)-(u.burn-fired))
 let bury=Math.min(pending,u.collection,Math.max(0,u.storage-s.buried))
 s.buried+=bury;s.waste=pending-bury
}
// The original 1x1 grid stays intact. Each newly zoned block contains either
// a large parcel or four compact parcels. Old buildings keep their old size.
let transit={stops:[],terminal:null},zoneInspect='',editing='',coverageType='',coverageAt='',buildingState=new Map
const privateTypes=['Casa','Prédio','Loja','Fábrica','Escritório']
const isPrivate=n=>privateTypes.includes(n)||!!zones[n]
const unitCapacity={Casa:3,Loja:3,Fábrica:5,Escritório:4,Prédio:10}
const building=n=>!!n&&!road(n)&&!lake(n)&&!zones[n]&&!['Mata','Anexo'].includes(n)
const levelAt=k=>s.levels[k]||1
const upgradeFactor=k=>[1,1,2,3,5,8][levelAt(k)]
const editableFields=['plots','works','grown','levels','rotations','facings','variants','banks','wings','barriers','off','firms']
let draft=null,draftDrag=null,holdTimer=0,buildingVisuals=new Map,visualFacings=new Map
const upgradeCost=k=>free()?0:Math.round((costs[s.map[k]]||250)*.55*levelAt(k)*Math.max(1,s.plots[k]?.count||1))
const buildingHeight=k=>levelAt(k)>1&&privateTypes.includes(s.map[k])?.42+levelAt(k)*.46:s.map[k]==='Escritório'?2.75:s.map[k]==='Prédio'?1.85:doubleLot(s.map[k])?1.5+(levelAt(k)-1)*.245:1.2
function utilityKind(n){return ['Solar','Eólica','Térmica'].includes(n)?'Energia':['Poço','Estação de água'].includes(n)?'Água':n==='Tratamento de esgoto'?'Esgoto':['Aterro','Reciclagem','Incinerador'].includes(n)?'Lixo':null}
function coverageFor(kind,at=null){
 let type=utilityKind(kind)||kind, service=services[kind], sources=Object.keys(s.map).filter(k=>!s.off[k]&&s.map[k]===kind&&frontage(k).length)
 if(at&&near(at))sources.push(at)
 let reach=k=>near(k)||!!s.wings[k]&&near(s.wings[k])
 if(service)return k=>reach(k)&&sources.length>0
 let u=stats.u,bonus=at&&near(at)&&utilities[kind]?utilities[kind][2]:0
 let ratio=type==='Energia'?Math.min(1,(u.power+bonus)/Math.max(1,u.need)):type==='Água'?Math.min(1,(u.water+bonus*u.loss)/Math.max(1,stats.pop)):type==='Esgoto'?Math.min(1,(u.sewer+bonus*u.loss)/Math.max(1,stats.pop)):Math.min(1,(Math.min(u.collection,Math.max(0,u.storage-s.buried))+u.recycle+u.burn+bonus)/Math.max(1,u.generated+s.waste))
 if(ratio>=1)return reach
 // Stable order independent of camera, day or distance to a supplier.
 const ranked=[]
 for(let k in s.map){
  let n=s.map[k]
  if(!building(n)||utilities[n]||['Prefeitura','Bosque','Praça','Parque'].includes(n)||!reach(k))continue
  if((type==='Lixo'||type==='Esgoto')&&!privateTypes.includes(n))continue
  let [x,z]=pos(k),seed=Math.imul(x+21,73856093)^Math.imul(z+21,19349663)^Math.imul(type.charCodeAt(1),83492791)
  ranked.push({k,rank:(emergencyTypes.includes(n)?1:0),order:Math.imul(seed^(seed>>>16),0x45d9f3b)>>>0})
 }
 ranked.sort((a,b)=>a.rank-b.rank||a.order-b.order)
 let missed=Math.ceil((1-ratio)*ranked.length-1e-8)
 let shortage=new Set(ranked.slice(0,missed).map(b=>b.k))
 return k=>reach(k)&&!shortage.has(k)
}
let needs=new Map
function assessBuildings(){
 let power=coverageFor('Solar'),water=coverageFor('Poço'),sewer=coverageFor('Tratamento de esgoto'),waste=coverageFor('Aterro');buildingState=new Map;needs=new Map
 for(let [k,n] of Object.entries(s.map))if(building(n)&&!['Bosque','Praça','Parque'].includes(n)){
 let missing=s.off[k]?["Suspenso"]:[];if(!frontage(k).length)missing.push('Acesso viário')
 if(!missing.length&&!utilities[n]&&n!=='Prefeitura'){if(!power(k))missing.push('Energia');if(!water(k))missing.push('Água')}
 if(missing.length)buildingState.set(k,missing)
 let alerts=missing.slice()
 if(privateTypes.includes(n)&&frontage(k).length){
  if(stats.pop&&!sewer(k))alerts.push('Esgoto')
  if(stats.u.generated+s.waste&&!waste(k))alerts.push('Lixo')
  if((n==='Casa'||n==='Prédio')&&stats.pop>=policy.school&&!stats.cover.Escola)alerts.push('Escola')
 }
 if(alerts.length)needs.set(k,alerts)
 }
}
function snapshotEdit(keys){return {old:[...new Set(keys)].map(k=>[k,s.map[k]]),layout:Object.fromEntries(editableFields.map(f=>[f,structuredClone(s[f])])),price:0}}
function square(k){let [x,z]=pos(k);return [k,key(x+1,z),key(x,z+1),key(x+1,z+1)]}
function estate(k){return s.plots?.[k]?.big?square(k):[k,s.wings?.[k]].filter(Boolean)}
function buildingOwner(k){
 if(s.map[k]==='Anexo'){
 let [x,z]=pos(k)
 for(let q of [key(x-1,z),key(x,z-1),key(x-1,z-1)])if(s.plots[q]?.big)return q
 }
 return s.map[k]==='Anexo'?Object.keys(s.wings).find(q=>s.wings[q]===k)||k:k}
function upgradeBuilding(k){
 let n=s.map[k],level=levelAt(k)
 if(!canUpgrade(n)||level>=5||s.works[k])return tip('Edifício indisponível para aprimorar')
 if(!free()&&(buildingState.has(k)||stats.u.loss<.8||stats.u.wet<.8))return tip('Regularize o acesso, energia e água primeiro')
 let price=upgradeCost(k)
 confirmWork('Aprimorar · nível '+(level+1)+(emergencyTypes.includes(n)&&level===1?' · Helicóptero '+airNames[n]:''),price,[k],()=>{let item=snapshotEdit([k]);item.price=price;history.push(item);s.coins-=price;s.levels[k]=level+1;commit();openPanel('Edifício')})
}
// Transform the existing instanced models for the preview only. The city data
// stays untouched until the single final confirmation.
const turn4=n=>((n%4)+4)%4
const quarter=a=>turn4(Math.round(a/(Math.PI/2)))
function rememberVisual(k,mesh,i,matrix){
 if(!k)return
 if(!buildingVisuals.has(k))buildingVisuals.set(k,[])
 buildingVisuals.get(k).push({mesh,i,matrix})
}
function draftLots(){
 if(!draft)return []
 if(s.plots[draft.origin]?.big)return square(draft.dest)
 let {origin,dest,turn}=draft,wing=s.wings[origin],out=[dest]
 if(wing){
 let [x,z]=pos(origin),[a,b]=pos(wing),[u,v]=pos(dest),dx=a-x,dz=b-z
 for(let i=0;i<turn;i++)[dx,dz]=[dz,-dx]
 out.push(key(u+dx,v+dz))
 }
 return out
}
function draftError(){
 if(!draft||!building(s.map[draft.origin]))return 'Imóvel indisponível'
 let old=estate(draft.origin)
 return draftLots().some(q=>pos(q).some(v=>Math.abs(v)>s.limit)||spanAt(q)||closures.has(q)||(!old.includes(q)&&s.map[q]&&s.map[q]!=='Mata'))?'Terreno ocupado ou fora da área':''
}
function transformDraft(restore=false){
 if(!draft)return
 let [x,z]=pos(draft.origin),[u,v]=pos(draft.dest),t=new M().makeTranslation(u,0,v).multiply(new M().makeRotationY(draft.turn*Math.PI/2)).multiply(new M().makeTranslation(-x,0,-z))
 let changed=new Set
 if(s.plots[draft.origin]?.big)t.makeTranslation(u+.5,0,v+.5).multiply(new M().makeRotationY(draft.turn*Math.PI/2)).multiply(new M().makeTranslation(-x-.5,0,-z-.5))
 for(let {mesh,i,matrix} of buildingVisuals.get(draft.origin)||[]){
 mesh.setMatrixAt(i,restore?matrix:t.clone().multiply(matrix));changed.add(mesh)
 }
 for(let mesh of changed){mesh.instanceMatrix.needsUpdate=true;mesh.frustumCulled=restore}
 r.shadowMap.needsUpdate=true
}
function updateDraft(){
 if(!draft)return
 transformDraft();let err=draftError(),lots=draftLots()
 // Only the footprint outline, so the user's actual 3D model stays visible.
 let color=new T.Color(err?0xff6662:0x45e6b1),i=0
 for(let k of lots){let [x,z]=pos(k);for(let side of [-1,1]){
 preview.setMatrixAt(i,new M().makeScale(.98,.014,.038).setPosition(x,.085,z+side*.48));preview.setColorAt(i++,color)
 preview.setMatrixAt(i,new M().makeScale(.038,.014,.98).setPosition(x+side*.48,.085,z));preview.setColorAt(i++,color)
 }}
 preview.count=i;preview.instanceMatrix.needsUpdate=true;if(preview.instanceColor)preview.instanceColor.needsUpdate=true
 $('#editName').textContent=s.map[draft.origin]
 $('#editStatus').textContent=err||'Arraste para mudar de lugar'
 $('#editStatus').classList.toggle('invalid',!!err)
 $('#editConfirm').disabled=!!err
 $('#editAngle').textContent=(draft.turn*90)+'°'
}
function beginDraft(k){
 if(!mode||founding()||quote.open||!building(s.map[k]))return false
 if(draft)cancelDraft()
 close();clearPreview();tool='Mover';current='Mover';editing=k
 draft={origin:k,dest:k,turn:0,face:visualFacings.get(k)??0,variant:s.variants[k]??Math.abs(pos(k)[0]*13+pos(k)[1]*7)}
 $('main').classList.add('editingBuilding');$('#editBar').hidden=false;activeBar();updateDraft()
 return true
}
function cancelDraft(){
 if(!draft)return
 transformDraft(true);draft=null;draftDrag=null;preview.count=0
 $('main').classList.remove('editingBuilding');$('#editBar').hidden=true;activeBar()
}
function moveDraft(k){if(!draft||k===draft.dest)return;draft.dest=k;updateDraft()}
function rotateDraft(){if(draft){draft.turn=turn4(draft.turn+1);updateDraft()}}
function confirmDraft(){
 if(!draft||draftError())return
 let {origin,dest,turn,face,variant}=draft,old=estate(origin),target=draftLots()
 if(origin===dest&&!turn){cancelDraft();return}
 history.push(snapshotEdit([...old,...target]))
 if(s.ec.loans[origin]&&origin!==dest){s.ec.loans[dest]=s.ec.loans[origin];delete s.ec.loans[origin]}
 let n=s.map[origin],data=Object.fromEntries(editableFields.filter(f=>f!=='wings'&&f!=='barriers').map(f=>[f,s[f][origin]]))
 // Restore the temporary matrices before rebuilding the confirmed city.
 cancelDraft()
 for(let q of old){delete s.map[q];for(let f of editableFields)delete s[f][q]}
 for(let e of s.safety.open)if(e.k===origin)e.k=dest
 s.map[dest]=n;for(let [f,val] of Object.entries(data))if(val!==undefined)s[f][dest]=val
 if(old.length===4)for(let q of target.slice(1))s.map[q]="Anexo"
 if(old.length===2){s.map[target[1]]='Anexo';s.wings[dest]=target[1]}
 s.rotations[dest]=turn4((data.rotations||0)+turn)
 s.facings[dest]=turn4(face+turn);s.variants[dest]=variant
 if(s.ec.loans[dest]||s.firms[dest])history=[];editing=dest;commit();tip('Posição do imóvel salva')
}
function editLocation(k,dest,rotate=false,draw=false){
 if(!draft&&!beginDraft(k))return
 moveDraft(dest);if(rotate&&!draw)rotateDraft()
}

const activeCivic=n=>Object.keys(s.map).filter(k=>s.map[k]===n&&frontage(k).length).length
function demandFor(a){
 let pending=Object.values(s.works||{}),housing=pending.filter(w=>w.next==='Casa'||w.next==='Prédio').length*3
 let employment=pending.filter(w=>w.next!=='Casa'&&w.next!=='Prédio').length*3
 let h=clamp(100-(a.cap-a.pop+housing)*4,0,100)
 let sector=(n,f)=>clamp(100+(Math.max(5,a.adult*f)-(a.sectors?.[n]||0))*5,0,100)
 return {Residencial:Math.round(h),Comercial:Math.round(sector('Loja',.5)),Industrial:Math.round(sector('Fábrica',.6)),Empresarial:Math.round((a.education||0)<15?0:Math.min(sector('Escritório',.4),40+a.education))}
}
function zoneReason(k){
 if(s.works[k])return 'Em construção · '+Math.ceil(s.works[k].left??3)+' s'
 if(!near(k))return 'Sem acesso à rede viária'
 return buildingState.get(k)?.join?.(' · ')||'Lote construído'
}
let zoneQueue=[]
function develop(){
 s.works??={};s.plots??={};s.lamps??={}
 zoneQueue=[]
 for(let k in s.map){
  let z=s.map[k]
  if(!zones[z]){if(s.works[k])delete s.works[k];continue}
  s.plots[k]={zone:z,max:1,count:0}
  let left=s.works[k]?.left
  s.works[k]={age:0,base:z,next:zones[z],left:Number.isFinite(left)?left:3}
  zoneQueue.push(k)
 }
 zoneQueue.sort((a,b)=>pos(a)[1]-pos(b)[1]||pos(a)[0]-pos(b)[0])
}
function buildZones(dt){
 if(!dt||!zoneQueue.length)return
 let done=false
 for(let k of zoneQueue)if(s.works[k])s.works[k].left-=dt
 for(let k of zoneQueue){
  let w=s.works[k]
  if(!w||s.map[k]!==w.base)continue
  if(w.left>0)continue
  let big=w.next==='Casa'&&square(k).every(q=>s.map[q]==='Residencial'&&s.works[q]?.left<=0)
  if(big)for(let q of square(k).slice(1)){s.map[q]='Anexo';delete s.works[q];delete s.plots[q]}
  s.map[k]=w.next;s.grown[k]=s.day;s.plots[k]={zone:w.base,max:1,count:1,big};delete s.works[k];done=true
 }
 if(done){history=[];commit()}
}
const lake=n=>n==='Rio'||n==='Lago'
const advanced=['Diagonal','Mão única','Rotatória','Ponte','Viaduto','Estacionamento','Rio','Lago']
Object.assign(costs,{'Diagonal':40,'Mão única':30,'Rotatória':120,'Ponte':95,'Viaduto':135,'Estacionamento':240,'Rio':12,'Lago':10})
const instructions={'Interdição':'Arraste sobre a pista para colocar cones por 3 dias. Repita para retirar.','Transferir imóvel':'Toque em um lote livre para transferir o imóvel.',
 'Semáforo':'Toque no cruzamento para instalar ou retirar o semáforo.',
 'PARE':'Toque no lado por onde chegam os carros para colocar ou retirar a placa.',
 'Sem sinalização':'Toque no cruzamento para retirar placas e semáforos.',
 'Hospital':'Hospital · Arraste para orientar os dois lotes.',
 'Bombeiros':'Bombeiros · Arraste para orientar os dois lotes.',
 'Polícia':'Polícia · Arraste para orientar os dois lotes.',
 'Rio':'Arraste para desenhar o curso do rio.',
 'Lago':'Arraste do centro até a margem. Raio máximo de 4 lotes.',
 'Ponte':'Ligue duas margens em linha reta, passando sobre a água.',
 'Viaduto':'Arraste em linha reta sobre uma via. Mínimo de 5 lotes.',
 'Diagonal':'Arraste em 45° a partir de um lote ou rua.',
 'Mão única':'Arraste em linha reta no sentido do tráfego. Garanta uma via de retorno.',
 'Rotatória':'Toque num cruzamento de 3 ou 4 braços para colocar ou retirar a ilha.',
 'Estacionamento':'Construa junto a uma rua conectada. Quatro vagas por lote.'
}
let extra={},routable=new Set
function segmentKeys(a,b){
 let [x,z]=pos(a),[u,v]=pos(b),n=Math.max(Math.abs(x-u),Math.abs(z-v))
 return Array.from({length:n+1},(_,j)=>key(x+j*Math.sign(u-x),z+j*Math.sign(v-z)))
}
function spanAt(k){return s.spans.find(([a,b])=>segmentKeys(a,b).includes(k))}
function network(){
 s.spans??=[];s.one??={};s.circles??={};s.diag??=[]
 extra={}
 function connect(a,b){(extra[a]??=[]).push(b);(extra[b]??=[]).push(a)}
 for(let [a,b] of [...s.diag,...s.spans])if(road(s.map[a])&&road(s.map[b]))connect(a,b)
}
function adjacent(k){return neighbors(k).concat(extra[k]||[])}

function canDrive(a,b){return s.one[b]!==a&&!s.barriers?.[b]}
function destinations7(){
 function reach(back){
 let visited=new Set(['-20,0'])
 for(let k of visited)for(let b of adjacent(k))if(connected.has(b)&&(back?canDrive(b,k):canDrive(k,b)))visited.add(b)
 return visited}
 let a=reach(false),b=reach(true)
 routable=new Set([...a].filter(k=>b.has(k)))
}
function demoCity(){
 for(let z=-20;z<=20;z++){
 let x=11+Math.round(Math.sin(z*.27)*1.6)
 for(let i=0;i<3;i++)s.map[key(x+i,z)]='Rio'
 }
 for(let i=-4;i<=4;i++)for(let j=-3;j<=3;j++)if(i*i/16+j*j/9<=1)s.map[key(i-1,j+13)]='Lago'
 for(let x=9;x<=14;x++)s.map[key(x,0)]=x>10&&x<14?'Rio':'Avenida'
 s.circles['0,0']=true;s.circles['4,4']=true
 s.spans=[['10,0','14,0','Ponte'],['-2,4','2,4','Viaduto']]
 for(let x=-2;x<=2;x++)if(x)delete s.map[key(x,4)]
 for(let x of [-2,2])s.map[key(x,4)]='Rua'
 for(let i=0;i<5;i++){
 let a=key(-8-i,4+i),b=key(-9-i,5+i)
 s.map[b]='Rua';s.diag.push([a,b])
 }
 for(let z=1;z<=4;z++)s.one[key(4,z-1)]=key(4,z)
 for(let k of ['-1,1','3,-1','-5,-3'])s.map[k]='Estacionamento'
}
function customUndo(item){
 if(!item.layout)return false
 for(let [k,n] of item.old)if(n)s.map[k]=n;else delete s.map[k]
 Object.assign(s,item.layout);s.coins+=item.price;return true
}
function layoutSnapshot(){
 return structuredClone({one:s.one,diag:s.diag,circles:s.circles,spans:s.spans,levels:s.levels,rotations:s.rotations,facings:s.facings,variants:s.variants,barriers:s.barriers,lamps:s.lamps})
}
const quote=$('#quote'),money=n=>'R$ '+fmt(n)
function confirmWork(name,price,lots,apply){
 if(quote.open||uiModal.open)return
 const short=price>0&&price>s.coins
 const demolition=name==='Demolir'
 $('#quoteTitle').textContent=name.startsWith('Desapropriação')?'Confirmar desapropriação?':demolition?'Confirmar demolição?':name==='Expandir'?'Confirmar expansão?':name.startsWith('Mover')?'Confirmar mudança?':name.startsWith('Girar')?'Confirmar rotação?':name.startsWith('Aprimorar')?'Confirmar aprimoramento?':name.startsWith('Interdição')?'Interditar a via?':name==='Retirar cones'?'Liberar a via?':'Confirmar construção?'
 $('#quoteItem').textContent=(demolition?'Remover':name)+(lots.length?' · '+fmt(lots.length)+(lots.length===1?' lote':' lotes'):'')
 $('#quoteCost').textContent=money(price)
 $('#quoteCash').textContent=free()?'R$ ∞':money(s.coins)
 $('#quoteAfter').textContent=free()?'R$ ∞':money(s.coins-price)
 $('#quoteNote').textContent=name.startsWith('Desapropriação')?'Os imóveis no traçado serão demolidos. '+(short?'Saldo insuficiente.':free()?'Sem cobrança no modo Livre.':'O custo inclui indenização.'):short?'Faltam '+money(price-s.coins):free()?'Modo Livre · Sem cobrança':price===0?'Sem custo':''
 $('#accept').disabled=short
 quote.classList.toggle('danger',demolition||name.startsWith('Desapropriação'));$('#quoteMark').innerHTML=glyph(demolition?'trash':name.startsWith('Desapropriação')?'warning':'check');$('#accept').textContent=demolition?'Demolir':'Confirmar'
 $('#accept').onclick=()=>{
 if(!quote.open||short)return
 quote.close();clearPreview();apply();audioCity.effect(demolition?'demolish':'build')
 }
 $('#decline').onclick=()=>{quote.close();clearPreview()}
 quote.oncancel=()=>clearPreview()
 preview.count=Math.min(lots.length,1681)
 lots.slice(0,1681).forEach((k,i)=>{let [x,z]=pos(k);preview.setMatrixAt(i,new M().makeScale(.96,.03,.96).setPosition(x,.095,z));preview.setColorAt(i,new T.Color(demolition||short?0xff755f:0x52fdc9))})
 preview.instanceMatrix.needsUpdate=true
 if(preview.instanceColor)preview.instanceColor.needsUpdate=true
 $('#tip').style.opacity=0
 quote.showModal()
}
function construct(e,draw){
 let start=cell(down),end=cell(e),[x,z]=pos(start),[u,v]=pos(end),dx=u-x,dz=v-z
 let type=tool,bridge=type==='Ponte'||type==='Viaduto',round=type==='Rotatória',direction=type==='Mão única',diagonal=type==='Diagonal'
 let list=[],err='',paid=0,changes={},layout=layoutSnapshot(),n=Math.max(Math.abs(dx),Math.abs(dz))
 if(round){
 list=[end]
 if(!s.circles[end]&&!(links[end]?.length>=3))err='Escolha uma interseção de três ou quatro braços'
 else if(!s.circles[end])paid=1
 }else if(type==='Lago'){
 let radius=Math.min(4,Math.round(Math.hypot(dx,dz)))
 for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++)if(i*i+j*j<=radius*radius)list.push(key(x+i,z+j))
 }else if(type==='Rio'){
 list=[start]
 for(let t=1;t<=n;t++){
 let a=x+Math.round(dx*t/n),b=z+Math.round(dz*t/n)
 if(pos(list.at(-1))[0]!==a&&pos(list.at(-1))[1]!==b)list.push(key(a,pos(list.at(-1))[1]))
 list.push(key(a,b))
 }
 }else if(diagonal){
 n=Math.min(Math.abs(dx),Math.abs(dz))
 list=segmentKeys(start,key(x+n*Math.sign(dx),z+n*Math.sign(dz)))
 if(!n)err='Arraste na diagonal'
 }else{
 if(Math.abs(dx)>Math.abs(dz))v=z;else u=x
 end=key(u,v);list=segmentKeys(start,end)
 if(direction&&n<1)err='Arraste no sentido desejado'
 if(bridge&&n<(type==='Ponte'?2:4))err=instructions[type]
 }
 if(!round)for(let [j,k] of list.entries()){
 let [a,b]=pos(k),m=s.map[k],middle=j>0&&j<list.length-1
 if(Math.max(Math.abs(a),Math.abs(b))>s.limit){err='Fora do terreno disponível';break}
 if(spanAt(k)&&!((direction||diagonal)&&!middle&&road(m)&&spanAt(k).slice(0,2).includes(k))){err='Há uma ponte ou viaduto nesse trecho';break}
 if(lake(type)){
 if(m&&m!=='Mata'&&!lake(m)){err='Escolha uma área livre';break}
 if(!lake(m))changes[k]=type
 }else if(bridge&&middle){
 if(type==='Ponte'&&!lake(m)){err='O vão da ponte deve passar só sobre água';break}
 if(type==='Viaduto'&&m&&m!=='Mata'&&!road(m)){err='Libere o espaço sob o viaduto';break}
 if(type==='Viaduto'&&road(m)&&(j===1||j===list.length-2)){err='Deixe uma área livre em cada rampa';break}
 if(type==='Viaduto'&&m==='Mata')changes[k]=null
 }else{
 if(m&&m!=='Mata'&&!road(m)&&!(diagonal&&isPrivate(m))){err='Lote ocupado';break}
 if(direction&&b===0&&(mode!=='zero'||a<=-6)&&z===v){err='Entrada externa protegida';break}
 if(!road(m))changes[k]='Rua'
 }}
 if(type==='Viaduto'&&!list.slice(2,-2).some(k=>road(s.map[k])))err='Passe sobre uma rua, com dois lotes de rampa de cada lado'
 if(!round)paid=lake(type)?Object.keys(changes).length:list.length
 if(diagonal&&n&&list.slice(1).every((b,i)=>extra[list[i]]?.includes(b)))err='Diagonal já construída'
 if(direction&&list.slice(1).length&&list.slice(1).every((b,i)=>s.one[list[i]]===b))err='Sentido já aplicado'
 if(list.some(k=>closures.has(k)))err='Trecho em obras'
 if(Object.keys(changes).some(k=>s.plots[buildingOwner(k)]?.big))err='Demolir a casa 2 × 2 primeiro'
 let displaced=diagonal?Object.keys(changes).filter(k=>isPrivate(s.map[k])):[];let price=free()?0:paid*costs[type]+displaced.reduce((v,k)=>v+(zones[s.map[k]]?0:Math.round(costs[s.map[k]]*.25)),0)
 if(draw&&price>s.coins&&price>0)err='Saldo insuficiente · '+money(price)
 if(draw){
 preview.count=Math.min(1681,list.length)
 list.slice(0,1681).forEach((k,i)=>{let [x,z]=pos(k);preview.setMatrixAt(i,new M().makeScale(.96,.04,.96).setPosition(x,bridge?.72:.1,z));preview.setColorAt(i,new T.Color(err?0xfa6f59:lake(type)?0x36c6ff:0x62ffe0))})
 preview.instanceMatrix.needsUpdate=true;preview.instanceColor.needsUpdate=true;tip(err||type+' · '+money(price));return
 }
 if(err)return tip(err)
 return confirmWork(displaced.length?'Desapropriação · '+type:round&&s.circles[end]?'Demolir':type,price,list,()=>{
 if(round)s.circles[end]=!s.circles[end]
 if(bridge)s.spans.push([start,end,type])
 if(direction||diagonal)for(let j=1;j<list.length;j++){
 let a=list[j-1],b=list[j]
 if(direction){if(s.one[b]===a)delete s.one[b];s.one[a]=b}
 else if(!extra[a]?.includes(b))s.diag.push([a,b])
 }
 let old=Object.keys(changes).map(k=>[k,s.map[k]]);layout.plots={...s.plots};layout.works={...s.works};layout.grown={...s.grown}
 for(let [k,val] of Object.entries(changes)){delete s.plots[k];delete s.works[k];delete s.grown[k];delete s.levels[k];delete s.rotations[k];delete s.facings[k];delete s.variants[k];delete s.barriers[k];if(val)s.map[k]=val;else delete s.map[k]}
 history.push({old,layout,price});if(history.length>40)history.shift()
 if(diagonal||direction&&old.length)startRoad(old,price,type,diagonal?list:old.map(o=>o[0]))
 s.coins-=price;commit()
 tip(direction&&!routable.has(end)?'Mão única criada · Conecte uma rota de volta':type+' · '+money(price))
 })
}

function elevation(d,n,h){return h*Math.min(1,d/(h>.5?1.5:1),(n-d)/(h>.5?1.5:1))}
function circle(k){return !!s.circles[k]&&links[k]?.length>=3}
let s,roads,stats,history=[],panel='',current='',blocked=false
const free=()=>mode==='livre',road=n=>['Rua','Rua com vagas','Terra','Avenida','Avenida 3×3'].includes(n),near=k=>estate(k).some(q=>neighbors(q).some(a=>connected.has(a))),slot=()=>worldKey
let worldKey=''
function founding(){return !!s?.founding}
function townHall(x,z){
 let owner=key(x,z),wing=key(x+1,z)
 s.map[owner]='Prefeitura';s.map[wing]='Anexo';s.wings[owner]=wing
}
function init(f){
 s={founding:false,wings:{},one:{},circles:{},spans:[],diag:[],grace:0,map:{},coins:5000,ages:Array.from({length:f?140:4},(_,i)=>f?i%76:22+i),day:1,limit:f?20:5,tax:10,debt:0,births:0,deaths:0,incoming:0,left:0,log:[],name:f?'Porto Azul':'Vila Nova',names:{},best:f?140:4}
 resetActors()
 if(mode==='zero'){
 s.grace=91;s.ages=[];s.best=0;s.name='Nova Cidade'
 for(let x=-20;x<=-6;x++)s.map[key(x,0)]='Avenida'
 for(let x=-5;x<=0;x++)s.map[key(x,0)]='Rua'
 townHall(-3,-1)
 return
 }
 s.grace=91;let seed=8,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let x=-20;x<=20;x++)for(let z=-20;z<=20;z++){
 let d=Math.max(Math.abs(x),Math.abs(z)),k=key(x,z)
 if(!z||f&&d<=8&&(x%4===0||z%4===0))s.map[k]=!z?'Avenida':'Rua'
 else if(f&&d<8){let u=rand();s.map[k]=x%2===0&&z%2===0?'Praça':u<.2?'Bosque':u<.55?'Casa':u<.72?'Loja':u<.86?'Prédio':'Escritório'}
 else if(d>4&&rand()<.23)s.map[k]='Mata'
 }
 if(f)for(let [i,n] of ['Eólica','Térmica','Térmica','Estação de água','Estação de água','Tratamento de esgoto','Tratamento de esgoto','Reciclagem','Incinerador','Aterro','Eólica','Eólica','Reciclagem','Solar','Térmica'].entries())s.map[key(i-7,-9)]=n
 if(f){demoCity();s.controls={'-4,0':true,'4,0':true,'0,-4':true};s.stop={'-4,4:1':true}}
 if(!f)for(let [x,z] of [[-3,2],[3,-3],[-3,-3],[-4,-2],[2,3],[3,3],[4,2]])s.map[key(x,z)]='Mata'
 if(!f)Object.assign(s.map,{'0,1':'Casa','1,1':'Praça','-1,-1':'Bosque','0,-1':'Loja'})
 townHall(1,-1)
}
function save(){
 if(!mode)return
 try{s.savedAt=Date.now();localStorage.setItem(slot(),JSON.stringify(s));$('#saved').textContent='✓ Salvo';blocked=false}
 catch{$('#saved').textContent='Erro';if(!blocked)modalAsk('Armazenamento indisponível. Exporte a partida no menu.',{title:'Não foi possível salvar',notice:true});blocked=true}
}
let connected=new Set,stops=[]
const doubleLot=n=>['Prefeitura','Hospital','Polícia','Bombeiros'].includes(n)
function frontage(k){return [...new Set(estate(k).flatMap(neighbors).filter(h=>connected.has(h)))]}
import fleet from './fleet.json'
{
 let pts=[],paints=[]
 function panel(x,y,z,w,h,d,paint){
  let idx=[],att=cube.attributes.position
  for(let j of cube.index.array){idx.push(pts.length/3);pts.push(x+w*att.getX(j),y+h*att.getY(j),z+d*att.getZ(j))}
  paints.push([paint,idx])
 }
 panel(0,86,0,420,32,139,'303d48')
 panel(-65,178,0,285,161,153,'*')
 panel(-65,256,0,291,14,159,'e0e8da')
 panel(143,141,0,124,102,146,'f5ac32')
 panel(146,184,0,123,52,149,'284d65')
 panel(143,217,0,132,19,153,'ffcf72')
 for(let d of [-1,1]){
  panel(-65,167,d*77,275,25,4,'e6f4e7')
  panel(210,119,d*55,7,21,26,'fff4b2')
  for(let x of [-151,-73,146])panel(x,76,d*72,59,62,18,'213242')
 }
 fleet.cargo=[pts,paints]
}
const vehicleModels=new Map,bodyPaint=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.29,metalness:.14})
function vehicleModel(name,color=0xffffff){
 let id=name+color
 if(!vehicleModels.has(id)){
  let [coords,parts]=fleet[name],positions=[],colors=[]
  for(let [paint,indices] of parts){
   let c=new T.Color(paint==='*'?color:parseInt(paint,16))
   for(let n of indices){positions.push(coords[n*3]*.001,coords[n*3+1]*.001,coords[n*3+2]*.001);colors.push(c.r,c.g,c.b)}
  }
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  let batch=new T.InstancedMesh(geo,bodyPaint,48)
  batch.receiveShadow=true;batch.frustumCulled=false;batch.count=0;scene.add(batch);vehicleModels.set(id,batch)
 }
 return vehicleModels.get(id)
}
function lightbar(g,x,y){
 return [-1,1].map((side,i)=>box(g,i?0x168aff:0xff1824,.033,.026,.049,x,y,side*.027))
}
const headlights={value:0}
bodyPaint.onBeforeCompile=shader=>{
 shader.uniforms.headlights=headlights
 shader.fragmentShader='uniform float headlights;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  vec3 paint=diffuseColor.rgb;
  float sheen=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
  outgoingLight+=vec3(.29,.36,.44)*(.18+sheen)*smoothstep(.025,.12,paint.b)*(1.-headlights*.8);
  if(distance(paint,vec3(1.,.888,.497))<.035||distance(paint,vec3(1.,.038,.018))<.014)outgoingLight+=paint*headlights;
  #include <opaque_fragment>`)
}
const ambulance=new T.Group
scene.add(ambulance);ambulance.visible=false
const ambulanceBody=new T.Mesh(vehicleModel('ambulance').geometry,bodyPaint)
ambulance.add(ambulanceBody)
const ambulanceLights=lightbar(ambulance,.116,.242)
let dispatchAfter=0
function crash(k){
 if(incident||!mode)return
 audioCity.effect('crash');incident={k,until:time+6};s.crashes++
 let injured=Math.random()<.28?2:1
 s.calls.push({k,injured});s.injured+=injured
 dispatchAfter=0;update();save()
 tip('Acidente · '+injured+' ferido(s) · Veja o atendimento em Gestão')
}
function hospitals(){return Object.keys(s.map).filter(k=>!s.off[k]&&s.map[k]==='Hospital'&&frontage(k).length)}
// Flight records are plain save data. Scene objects stay in shared batches.
const pads=new Map(),airNames={'Hospital':'SAMU','Polícia':'Polícia','Bombeiros':'Bombeiros'}
let airClock=0
function helipad(k,x,z,a,f,h,block){
 const u=-.46*f,v=-.085,y=h+.09
 block(0x394d54,u,y,v,.69,.07,.68)
 for(let i of [-1,1]){
  block(0xffffff,u+i*.087,y+.04,v,.04,.012,.26)
  for(let j of [-1,1])block(0xffce52,u+i*.299,y+.045,v+j*.3,.042,.023,.042,0,2)
 }
 block(0xffffff,u,y+.04,v,.19,.012,.039)
 pads.set(k,{x:x+u*Math.cos(a)+v*Math.sin(a),z:z+v*Math.cos(a)-u*Math.sin(a),y:y+.13,type:s.map[k],a})
}
function airState(k){
  const f=s.airFlights?.[k]
  return !airReady(k)?'Indisponível':!f?'Disponível':f.stage==='ida'?'Em voo':f.stage==='local'?'Em atendimento':'Voltando à base'
 }
function airReady(k){return pads.has(k)&&!s.off[k]&&levelAt(k)>=2&&s.map[k]===pads.get(k).type}
function airJobs(){return [...s.calls,...s.safety.open]}
function syncAir(){
 s.airFlights??={}
 airClock=0
 for(let job of airJobs())if(job.air&&!s.airFlights[job.air])delete job.air
}
function dispatchAir(){
 if(!pads.size||time<airClock)return
 airClock=time+.25
 for(let job of airJobs()){
  if(job.air||job.path||cityUnits.some(a=>a.event===job))continue
  let type=job.injured?'Hospital':job.fire?'Bombeiros':'Polícia'
  let [x,z]=pos(job.k)
  if(s.plots[job.k]?.big){x+=.5;z+=.5}
  let base=null,best=Infinity
  for(let [k,p] of pads){
   if(p.type!==type||!airReady(k)||s.airFlights[k])continue
   let d=Math.hypot(x-p.x,z-p.z)
   if(d<best){best=d;base=k}
  }
  if(!base)continue
  let p=pads.get(base)
  job.air=base
  s.airFlights[base]={type,x,z,y:job.injured?.55:buildingHeight(job.k)+.54,stage:'ida',t:0,origin:{...p},duration:.68+best/5.6}
  tip('Helicóptero · '+airNames[type]+' a caminho')
  if(job.injured)update()
 }
}
function flightPoint(f){
 if(f.stage==='local')return new V(f.x,f.y,f.z)
 const p=f.origin,t=f.stage==='ida'?f.t:1-f.t
 const ramp=Math.min(.32,.44/f.duration),u=clamp((t-ramp)/(1-2*ramp),0,1)
 const top=Math.max(3.65,f.y+.55,p.y+.6)
 return new V(p.x+(f.x-p.x)*u,t<ramp?p.y+(top-p.y)*t/ramp:t>1-ramp?f.y+(top-f.y)*(1-t)/ramp:top,p.z+(f.z-p.z)*u)
}
function airStep(dt){
 if(!mode)return
 dispatchAir()
 for(let k in s.airFlights){
  let f=s.airFlights[k],med=f.type==='Hospital'
  let job=(med?s.calls:s.safety.open).find(j=>j.air===k)
  if(!airReady(k)||pads.get(k).type!==f.type){
   if(job)delete job.air
   delete s.airFlights[k];continue
  }
  if(!job&&f.stage!=='volta'){f.t=f.stage==='ida'?1-f.t:0;f.stage='volta'}
  f.t=Math.min(1,f.t+dt/(f.stage==='local'?(med?1.05:f.type==='Polícia'?1.25:1.65):f.duration))
  if(f.t<1)continue
  f.t=0
  if(f.stage==='ida'){f.stage='local';continue}
  if(f.stage==='local'){
   f.stage='volta'
   if(!med&&job)resolveEvent(job)
   continue
  }
  delete s.airFlights[k]
  if(med&&job){
   s.calls.splice(s.calls.indexOf(job),1)
   s.beds.push({count:job.injured,release:s.day+(levelAt(k)>=3?1:2)})
   tip('SAMU · '+job.injured+' paciente(s) no hospital')
   update();save()
  }
 }
}
const airPaint=new T.MeshStandardMaterial({roughness:.54,flatShading:true})
function airBatch(geometry,n){
 let b=new T.InstancedMesh(geometry,airPaint,n)
 b.count=0;b.frustumCulled=false;scene.add(b);return b
}
const airHull=airBatch(new T.SphereGeometry(1,10,7),32),airParts=airBatch(cube,320)
function drawAir(){
 airHull.count=airParts.count=0
 if(!s?.airFlights||!pads.size)return
 let root=new M(),tmp=new M(),color=new T.Color(),scale=new V()
 function part(batch,c,x,y,z,w,h,d,a=0,tilt=0){
  if(batch.count===batch.instanceMatrix.count){
   let n=batch.count*2,mat=new T.InstancedBufferAttribute(new Float32Array(n*16),16),paint=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
   mat.array.set(batch.instanceMatrix.array);paint.array.set(batch.instanceColor.array)
   batch.dispose();batch.instanceMatrix=mat;batch.instanceColor=paint
  }
  tmp.makeRotationFromEuler(new T.Euler(0,a,tilt)).scale(scale.set(w,h,d)).setPosition(x,y,z).premultiply(root)
  batch.setMatrixAt(batch.count,tmp);batch.setColorAt(batch.count++,color.set(c))
 }
 for(let [k,p] of pads){
  let f=s.airFlights[k],v=f?flightPoint(f):p
  let yaw=f?-Math.atan2(f.z-f.origin.z,f.x-f.origin.x)+(f.stage==='volta'?Math.PI:0):p.a
  let med=p.type==='Hospital',fire=p.type==='Bombeiros',paint=med?0xf7f7ef:fire?0xd72821:0x134284,accent=med?0xf52b1a:fire?0xffcf28:0xf3f6fe
  root.makeRotationY(yaw).setPosition(v.x,v.y+.048,v.z)
  let b=(...args)=>part(airParts,...args)
  part(airHull,paint,.035,0,0,.193,.108,.105)
  part(airHull,0x193346,.125,.018,0,.112,.085,.094)
  b(paint,-.221,.025,0,.31,.046,.046,0,-.13)
  b(accent,-.352,.087,0,.054,.133,.024,0,-.32)
  b(0x273039,0,.115,0,.026,.075,.026)
  for(let i of [-1,1]){
   b(0x222930,.03,-.12,i*.075,.305,.018,.016)
   b(0x363e43,.02,-.09,i*.075,.018,.064,.016)
   b(accent,.02,0,i*.104,.121,.03,.009)
   if(med)b(accent,.02,0,i*.105,.03,.101,.009)
   b(0x202833,-.35,.082,.03,.155,.014,.012,0,(f?time*22:0)+i*.785)
   b(0x232b32,0,.151,0,.686,.011,.029,(f?time*18:0)+i*.785)
  }
  b(f&&Math.floor(time*6)%2?0xff2311:accent,-.074,.1,0,.04,.029,.049)
  if(f?.stage==='local'&&fire)for(let i=0;i<8;i++){
   let t=(time*1.8+i/8)%1
   b(0x88defb,.09*Math.sin(i*4),-.11-t*.63,.1*Math.cos(i*4),.042,.1,.042)
  }
 }
 for(let b of [airParts,airHull])if(b.count){b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=true}
}

function dispatch(){
 let hospitalsOpen=hospitals()
 for(let call of s.calls){
 if(call.air)continue
 let best=null
 for(let hospital of hospitalsOpen){
 for(let h of frontage(hospital)){
 let destination=connected.has(call.k)?call.k:neighbors(call.k).find(k=>connected.has(k))
 if(!destination)continue
 let out=route(h,destination),back=route(destination,h)
 if(destination!==h&&(!out.length||!back.length))continue
 let path=[h,...out,...back]
 let fast=Math.hypot(pos(h)[0]-pos(destination)[0],pos(h)[1]-pos(destination)[1])<=fastRadius(hospital),score=path.length/(fast?1.5:1)
 if(!best||score<best.score)best={hospital,path,index:0,pickup:out.length,t:0,loading:1.6/Math.sqrt(levelAt(hospital)),fast,score}
 }}
 if(best){Object.assign(call,best);s.calls.splice(s.calls.indexOf(call),1);s.calls.unshift(call);return}
 }
}
function rescue(dt){
 let call=s.calls.find(c=>!c.air)
 if(!call||!mode){ambulance.visible=false;return}
 if(!call.path){
  if(time<dispatchAfter)return
  dispatchAfter=time+2;dispatch();call=s.calls.find(c=>!c.air)
  if(!call.path)return
  call.depart=0;update()
 }
 let at=call.path[call.index],[x,z]=pos(at)
 ambulance.visible=true
 ambulanceLights.forEach((o,i)=>{o.material.emissive.copy(o.material.color);o.material.emissiveIntensity=Math.floor(time*7)%2===i?3:.05})
 if(!call.loc)call.loc=[x,.018,z+.16]
 ambulance.position.fromArray(call.loc)
 if(call.depart<1){
  call.depart=Math.min(1,call.depart+dt)
  let from=garage(call.hospital,at)
  ambulance.position.lerpVectors(from,new V(...call.loc),call.depart)
  ambulance.rotation.y=-Math.atan2(call.loc[2]-from.z,call.loc[0]-from.x)
  return
 }
 if(call.index===call.pickup&&call.loading>0){
  call.loading=Math.max(0,call.loading-dt);return
 }
 let next=call.path[call.index+1],home=call.path.at(-1)
 if(!call.t&&(s.map[call.hospital]!=='Hospital'||s.off[call.hospital]||!frontage(call.hospital).includes(home)||next&&(!traversable(next)||!canDrive(at,next)||!adjacent(at).includes(next)))){
  if(time<dispatchAfter)return
  dispatchAfter=time+1
  let loaded=call.index>=call.pickup,dest=loaded?at:call.path[call.pickup]
  let out=route(at,dest)
  if(at!==dest&&!out.length)return
  let changed=false
  for(let h of hospitals()){
   for(let door of frontage(h)){
    let back=route(dest,door)
    if(door!==dest&&!back.length)continue
    Object.assign(call,{hospital:h,path:[at,...out,...back],index:0,pickup:out.length,arrive:0})
    changed=true;break
   }
   if(changed)break
  }
  return
 }
 if(!next){
  let end=garage(call.hospital,at)
  call.arrive=Math.min(1,(call.arrive||0)+dt/1.25)
  ambulance.rotation.y=-Math.atan2(end.z-call.loc[2],end.x-call.loc[0])
  ambulance.position.lerp(end,call.arrive)
  if(call.arrive<1)return
  s.calls.splice(s.calls.indexOf(call),1);s.beds.push({count:call.injured,release:s.day+(levelAt(call.hospital)>=3?1:2)});ambulance.visible=false
  tip('Hospital · '+call.injured+' paciente(s) em tratamento')
  dispatchAfter=0;update();save();return
 }
 let [u,v]=pos(next),dx=u-x,dz=v-z,d=Math.hypot(dx,dz)
 let shoulder=call.index+1===call.pickup?.31:.15
 let end=new V(u-dz*shoulder/d,.018,v+dx*shoulder/d)
 let span=s.spans.find(b=>b.slice(0,2).includes(at)&&b.slice(0,2).includes(next))
 call.t=Math.min(1,call.t+dt*(call.fast?2.3:1.8)/Math.max(.3,end.distanceTo(ambulance.position)))
 ambulance.rotation.y=-Math.atan2(end.z-ambulance.position.z,end.x-ambulance.position.x)
 ambulance.position.lerp(end,call.t)
 if(span)ambulance.position.y+=elevation(call.t*d,d,span[2]==='Ponte'?.23:.91)
 if(call.t===1){call.index++;call.t=0;call.loc=end.toArray()}
}
function emergencyPanel(row,add){
 let c=s.calls[0],pending=s.calls.reduce((t,q)=>t+q.injured,0)
 row('Hospitais conectados',hospitals().length)
 row('Feridos acumulados',s.injured)
 row('Aguardando ou em transporte',pending)
 row('Em tratamento',s.beds.reduce((t,q)=>t+q.count,0));row('Altas',s.recovered)
 if(c?.air)add('<p>SAMU · '+airState(c.air)+'</p>')
 else if(c)add('<p>'+(c.path?(c.index<c.pickup?'Ambulância a caminho':c.index===c.pickup&&c.loading>0?'Socorro no local':'Transporte ao hospital'):'Aguardando hospital com uma rota de ida e volta')+'</p>')
}

const palette={Azul:0x2962ce,Verde:0x018969,Roxo:0x843fc9,Vermelho:0xd43846,Laranja:0xf57923,Amarelo:0xf2bc26,Preto:0x243348,Rosa:0xe0448a}
let bankColor='Azul'
function tradingPaths(){
 const cache=new Map()
 function roadTo(k){return k==null?'-20,0':frontage(k).find(h=>routable.has(h)&&!s.barriers[h])}
 return (from,to)=>{
  if(from==='grid')return !s.barriers['-20,0']&&connected.size>1
  let x=roadTo(from),y=roadTo(to)
  if(!x||!y||s.barriers[x]||s.barriers[y])return null
  let id=x+'>'+y
  if(!cache.has(id)){let path=route(x,y,null,2);cache.set(id,path.length||x===y?[x,...path]:null)}
  return cache.get(id)
 }
}
function calculate(){
 s.safety??={open:[],fires:0,crimes:0,solved:0,missed:0}
 s.safety.open=s.safety.open.filter(e=>privateTypes.includes(s.map[e.k]))
 s.levels??={};s.rotations??={};s.facings??={};s.variants??={};s.barriers??={};s.plots??={};s.knowledge??=0;s.passengers??=0;s.fares??=0;s.ridesToday??=0;s.sites??=[];closures=new Map()
 for(let job of s.sites)for(let k of job.keys)closures.set(k,job)
 s.banks??={}
 migrate(s,free()?'Criativo':difficulty);sync(s)
 for(let k in s.off)if(!s.map[k]||road(s.map[k]))delete s.off[k]
 for(let k in s.gates)if(!road(s.map[k]))delete s.gates[k]
 const bills=[]
 for(let [k,g] of Object.entries(s.gates))if(!g.concession)bills.push([k,g.name,'Vias',g.name==='Pedágio'?2:1])
 for(let [k,n] of Object.entries(s.map)){
  if(services[n])bills.push([k,n,['Escola','Biblioteca','Universidade','Centro de pesquisa'].includes(n)?'Educação':n==='Hospital'?'Saúde':['Polícia','Bombeiros'].includes(n)?'Segurança':'Mobilidade',services[n].cost*(1+.18*(levelAt(k)-1))])
  if(utilities[n])bills.push([k,n,'Redes',utilities[n][1]])
  if(['Praça','Parque','Estacionamento'].includes(n))bills.push([k,n,'Lazer',n==='Parque'?2:1])
  if(road(n)&&!(pos(k)[1]===0&&(mode!=='zero'||pos(k)[0]<=-6)))bills.push([k,n,'Vias',n==='Terra'?.06:n==='Rua'?.14:n==='Rua com vagas'?.22:.36])
 }
 s.wings??={};s.stop??={};s.calls??=[];s.beds??=[];s.injured??=0;s.recovered??=0;s.grid??=false
 
 network();connected=new Set(['-20,0'])
 for(let k of connected)for(let h of adjacent(k))if(road(s.map[h])&&!closures.has(h))connected.add(h)
 destinations7()
 
 let homes=[],civic=[],sectors={},cap=0,jobs=0,parks=0,cost=0,adult=0,shops=0,missing=0
 roads=new Set
 for(let [k,n] of Object.entries(s.map)){
 if(closures.has(k)||s.off[k])continue
 if(road(n)){roads.add(k);continue}
 if(services[n]){if(frontage(k).length){civic.push([n,...pos(k)]);jobs+=4}else missing++;continue}
 if(n==='Praça'||n==='Parque'){parks+=n==='Parque'?2:1;continue}
 if(!near(k)){if(['Casa','Prédio','Loja','Fábrica','Escritório'].includes(n))missing++;continue}
 if(recipes[n]||facilities[n]){jobs+=slots(s.firms[k]);continue}
 if(n==='Casa'||n==='Prédio')homes.push(pos(k))
 let plot=s.plots[k],compact=plot?.max===4
 let f=upgradeFactor(k)
 cap+=f*(compact?(n==='Casa'||n==='Prédio'?plot.count*unitCapacity[n]:0):({Casa:plot?.big?16:6,Prédio:25}[n]||0))
 let privateJobs=f*(compact?(n==='Casa'||n==='Prédio'?0:(unitCapacity[n]||0)*plot.count):({Loja:6,Fábrica:20,Escritório:16}[n]||0))
 jobs+=privateJobs;sectors[n]=(sectors[n]||0)+privateJobs
 if(n==='Loja')shops+=compact?plot.count:1
 }
 let pop=s.ages.length,old=0
 for(let a of s.ages){if(a>=18&&a<60)adult++;if(a>=60)old++}
 let education=clamp(Math.round((civic.filter(t=>t[0]==='Escola').length*12+civic.filter(t=>t[0]==='Universidade').length*35+civic.filter(t=>t[0]==='Biblioteca').length*8)/Math.max(1,pop)*100),0,100)
 let research=civic.filter(t=>t[0]==='Centro de pesquisa').length
 let tech=Math.min(5,Math.floor(s.knowledge/100))
 jobs+=policy.minimumJobs;let employed=Math.min(jobs,adult),health=clamp(Math.round(76+Math.min(12,parks*3*factor(s,"Lazer"))-(s.tax-10)*3-30*(adult-employed)/Math.max(1,adult)-Math.max(0,pop-cap)*3),0,100)
 let cover={}
 for(let type of Object.keys(services)){
 let list=civic.filter(t=>t[0]===type)
 cover[type]=list.length?100:0
 }
 health=Math.min(100,health+Math.round(Object.values(cover).reduce((a,b)=>a+b,0)/20))
 let income=0,expenses=0
 let u=supply(homes,pop,jobs)
 let life=clamp(88+Math.round(cover.Hospital*.12)-u.illness,0,100)
 health=clamp(health-Math.round((1-u.loss)*32+(88-Math.min(88,life))*.5),0,100)
 education=Math.floor(education*factor(s,'Educação'))
 life=Math.round(life*(.8+.2*factor(s,'Saúde')))
 if(pop>=policy.school&&!cover.Escola)health=Math.max(0,health-6)
 if(pop>=120&&!cover.Hospital)health=Math.max(0,health-6)
 if(s.ec.loose)health=life=100
 life=Math.max(0,life-Math.min(30,s.calls.reduce((t,c)=>t+c.injured,0)*3))
 stats={sectors,education,research,tech,life,u,cover,pop,adult,old,employed,jobs,privateJobs:Math.max(0,jobs-civic.length*4-policy.minimumJobs),cap,health,income,expenses,net:income-expenses,missing}
 stats.parks=parks;stats.services=bills
 Object.assign(stats,fiscal(s,stats))
 rebuildTransit();assessBuildings()
}
function cycle(){
 let a=stats,expired=false,claims=s.ec.claimed.length
 let market=marketDay(s,a,tradingPaths())
 for(let l of market.loads)if(l.road.length>1&&fleetLoads.length<24)fleetLoads.push({road:l.road,base:l.from})
 processDay(a.u);let damage=safetyDay()||0
 settle(s,a,market,damage)
 if(!free()&&s.ec.claimed.length>claims)tip('Meta alcançada · +'+money(s.ec.records.at(-1).revenue.Missões))
 else if(!free()&&s.coins<0&&s.day-s.ec.aidDay>=180&&s.day%5===0)tip('Caixa negativo · Gestão → Bancos → Recuperação')
 else if(!free()&&[60,80,89].includes(s.day))tip('Apoio inicial termina no dia 90 · Confira Redes')
 if(a.u.loss>=.8&&a.u.wet>=.8)s.knowledge+=Math.floor(a.education*a.research/20)
 population(s,a)
 s.best=Math.max(s.best,s.ages.length);s.day++
 for(let k in s.barriers)if(s.barriers[k]<=s.day){delete s.barriers[k];expired=true}
 s.beds=s.beds.filter(b=>{if(b.release>s.day)return true;s.recovered+=b.count;return false})
 if(history.some(item=>item.layout?.firms||item.restore?.firms||item.old?.some(([k])=>s.firms[k])))history=[]
 let changed=false,prior=[...buildingState.keys()].join('|');if(!changed&&!expired){calculate();if(prior!==[...buildingState.keys()].join('|'))changed=true}
 if(changed||expired){history=[];refresh()}
 if(coverageType){let t=coverageType,k=coverageAt;hideCoverage();showCoverage(t,k||null)}
 update();save()
}
function update(){
 $('#found').hidden=!founding()
 $('#found').textContent=tool==='Prefeitura'?'Prefeitura grátis · Toque em um lote livre':'Selecionar a Prefeitura · Grátis'
 $('#rescue').hidden=!s.calls.length&&!s.beds.length
 $('#rescue').textContent=s.calls.some(c=>c.air)?'SAMU em missão':s.calls.length?(s.calls[0].path?'Ambulância em rota':'Socorro pendente'):'Em tratamento'
 $('#net').textContent=[stats.u.loss<1?'Energia −'+fmt(stats.u.need-stats.u.power):null,stats.u.wet<1?'Água':null,stats.u.sewer<stats.pop?'Esgoto':null,s.waste?'Lixo':null,stats.life<60?'Saúde':null].filter(Boolean).join(' · ')||'Redes'
 $('#net').className=$('#net').textContent==='Redes'?'':'alert'
 $('#balance b').textContent=free()?'R$ ∞':money(s.coins)
 $('#pop span').textContent=fmt(stats.pop);$('#pop').setAttribute('aria-label','População, '+fmt(stats.pop)+' habitantes')
 $('#clock label').textContent='Dia '+s.day
 $('#speed').textContent=rate?rate+'×':'▶'
 if(mode==='zero'&&!stats.pop&&tool==='Mover'&&!panel&&!s.calls.length&&!s.sites.length)guide()
 if(['Bancos','Gestão','População','Redes','Socorro','Urbanismo','Ciência','Transporte público'].includes(panel)&&document.activeElement.type!=='range')openPanel(panel)
}
const hipRoof=new T.BufferGeometry()
{
 const v=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[-.23,1,0],[.23,1,0]]
 hipRoof.setAttribute('position',new T.Float32BufferAttribute([0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0,0,1,2,0,2,3].flatMap(i=>v[i]),3))
 hipRoof.computeVertexNormals()
}
const leaf=new T.IcosahedronGeometry(.5,1),farLeaf=new T.OctahedronGeometry(.5,0)
const canopy=leaf.attributes.position
for(let i=0;i<canopy.count;i++){
 let x=canopy.getX(i),y=canopy.getY(i),z=canopy.getZ(i),f=1+.13*Math.sin(x*71+y*31+z*54)
 canopy.setXYZ(i,x*f,y*f,z*f)
}
leaf.computeVertexNormals()
const matte=new T.MeshStandardMaterial({roughness:.92}),glow=new T.MeshBasicMaterial(),cone=new T.ConeGeometry(.5,1,7),axes=new V(0,1,0)
const pavement=new T.MeshStandardMaterial({vertexColors:true,roughness:1})
const stopCanvas=document.createElement('canvas')
stopCanvas.width=stopCanvas.height=128
const ctx=stopCanvas.getContext('2d')
ctx.beginPath()
for(let i=0;i<8;i++){let t=(i+.5)*Math.PI/4;ctx.lineTo(64+63*Math.sin(t),64+63*Math.cos(t))}
ctx.closePath();ctx.fillStyle='#c81724';ctx.fill();ctx.strokeStyle='#ffffff';ctx.lineWidth=6;ctx.stroke()
ctx.fillStyle='white';ctx.textAlign='center';ctx.font='bold 34px Arial';ctx.fillText('PARE',64,76)
const signTex=new T.CanvasTexture(stopCanvas);signTex.colorSpace=T.SRGBColorSpace
const signGeo=new T.PlaneGeometry(.226,.226),signMat=new T.MeshBasicMaterial({map:signTex,alphaTest:.4})
let links={},lights=[],heat=false,signalFrame=-1
function laneCount(n){return n==='Avenida 3×3'?3:n==='Avenida'?2:1}
let factories=[],cranes=[],debris=[]
let windRotors=[],windMesh=null,windLast=-1
const windScale=new V(.048,.59,.066),windEuler=new T.Euler(0,0,0,'YXZ')
function windAngle(rotor,j){return j*Math.PI*2/3+rotor.phase+time*1.8}
function animateWind(){
 if(!windMesh||windLast===time)return
 windLast=time
 for(let rotor of windRotors){
  for(let j=0;j<3;j++){
   let t=windAngle(rotor,j),z=.31*Math.sin(t),matrix=rotor.blades[j],a=rotor.a
   matrix.makeRotationFromEuler(windEuler.set(t,a,0,'YXZ')).scale(windScale).setPosition(rotor.x+.16*Math.cos(a)+z*Math.sin(a),1.32+.31*Math.cos(t),rotor.z+z*Math.cos(a)-.16*Math.sin(a))
   windMesh.setMatrixAt(rotor.start+j,matrix)
  }
 }
 windMesh.instanceMatrix.needsUpdate=true
}
const equipment=new T.InstancedMesh(cube,matte,500),particles=new T.InstancedMesh(leaf,new T.MeshLambertMaterial({transparent:true,opacity:.55,depthWrite:false}),500)
for(let mesh of [equipment,particles]){mesh.count=0;mesh.frustumCulled=false;scene.add(mesh)}
let closures=new Map()
const machines=new T.InstancedMesh(cube,matte,1800)
machines.frustumCulled=false;machines.count=0;scene.add(machines)
function startRoad(old,price,type,keys=old.map(a=>a[0])){
 if(!keys.length)return
 const id=Date.now()+'-'+Math.random()
 let duration=Math.max(5.5,Math.min(15,keys.length*.85))
 let task={id,keys,type,duration,remain:duration}
 s.sites.push(task);history.at(-1).site=id
 for(let a of actors){
 if(!a.g.visible)continue
 if(!a.walk)continue // Finish the current edge. Replan at the node when the road closes.
 if(a.walk){
 if(keys.includes(footGraph.get(a.node)?.k)||keys.includes(a.steps?.[0]?.node.k)){a.g.visible=false;a.waiting=a.crossing=null}
 }
 }
}
function runRoads(dt){
 machines.count=0
 let status=$('#buildStatus')
 if(!mode||!s.sites.length){status.hidden=true;return}
 let done=false
 for(let task of s.sites){
 if(!task.begun){task.begun=true;continue}
 task.remain-=dt
 if(task.remain<=0)done=true
 }
 if(done){audioCity.effect('done');s.sites=s.sites.filter(t=>t.remain>0);commit();if(!s.sites.length){status.hidden=true;tip('Via liberada');return}}
 let matrix=new M(),col=new T.Color()
 function put(x,y,z,w,h,d,color,a=0){
 if(machines.count>=1800)return
 machines.setMatrixAt(machines.count,matrix.makeRotationY(a).scale(new V(w,h,d)).setPosition(x,y,z))
 machines.setColorAt(machines.count++,col.set(color))
 }
 for(let task of s.sites){
 let {keys,type,duration,remain}=task,f=1-remain/duration
 let teams=2
 for(let team=0;team<teams;team++){
 let first=0,end=keys.length
 let pass=f<.45?f/.45:f<.62?1-(f-.45)/.17:(f-.62)/.38
 let at=.32+(team?1-pass:pass)*(keys.length-.64),i=Math.min(end-1,Math.floor(at)),k=keys[i]
 let [x,z]=pos(k),[nx,nz]=pos(keys[i+1]||keys[i-1]||k)
 let vx=nx-x,vz=nz-z
 if(!keys[i+1]){vx=-vx;vz=-vz}
 if(!vx&&!vz){vx=neighbors(k).some((q,j)=>j%2===0&&road(s.map[q]))?1:0;vz=1-vx}
 let angle=Math.atan2(vz,vx),dx=Math.cos(angle),dz=Math.sin(angle)
 let t=at-i-.5
 let side=team?.169:-.169
 x+=dx*t-dz*side;z+=dz*t+dx*side
 function piece(u,y,v,w,h,d,c){put(x+dx*u-dz*v,y,z+dz*u+dx*v,w,h,d,c,-angle)}
 for(let sign of [-1,1]){
 piece(-.1,.137,sign*.105,.14,.124,.048,0x233339)
 piece(.1,.122,sign*.105,.102,.105,.045,0x29363a)
 }
 piece(0,.184,0,.33,.105,.2,0xffb522)
 piece(-.063,.294,0,.142,.144,.174,0x214956)
 piece(-.063,.37,0,.176,.03,.21,0xffc22e)
 if(team){
 piece(.137,.133,0,.154,.138,.25,0x545b60)
 piece(-.063,.37,0,.182,.04,.216,0xf57528)
 piece(-.157,.195,0,.05,.136,.202,0xf57528)
 }else piece(.205,.131+.018*Math.sin(20*f),0,.055,.116,.284,0xeb9b1e)
 piece(.055,.29,.069,.025,.128,.025,0x3f4848)
 piece(-.065,.415,0,.045,.049,.045,Math.sin(f*65)>0?0xfffc96:0xed760c)
 // A marshal and a road worker stay outside the vehicle tracks.
 let [wx,wz]=pos(keys[team?keys.length-1:0])
 let q=team?1:-1,beat=Math.sin(f*34+team),stride=.147*Math.sin(f*12+team)
 let along=keys.length===1?dx:Math.abs(pos(keys[team?keys.length-2:1])[0]-wx)
 let ax=along?1:0,az=along?0:1
 wx+=ax*stride-az*q*.355;wz+=az*stride+ax*q*.355
 function worker(u,y,v,w,h,d,c){put(wx+ax*u-az*v,y,wz+az*u+ax*v,w,h,d,c,-Math.atan2(az,ax))}
 for(let leg of [-1,1]){
 worker(.014*leg*beat,.119,leg*.022,.038,.092,.034,0x25394b)
 worker(leg*.055,.219+leg*.029*beat,-q*.029,.029,.078,.029,0xd79a6a)
 }
 worker(0,.208,0,.086,.098,.074,0xff6815)
 worker(0,.207,0,.091,.021,.08,0xffef66)
 worker(0,.291,0,.064,.068,.064,0xcc885b)
 worker(0,.332,0,.096,.03,.098,0xffbd12)
 worker(0,.352,0,.074,.025,.074,0xffd442)
 worker(.057,.197+.025*beat,-q*.069,.014,.19,.014,0x654c37)
 if(team)worker(.057,.304+.025*beat,-q*.069,.072,.069,.019,0xe94428)
 else worker(.057,.099+.025*beat,-q*.069,.058,.049,.026,0x53636e)
 }
 for(let j=0;j<keys.length;j++){
 let [x,z]=pos(keys[j]),progress=clamp((f-.56)/.44*keys.length-j,0,1)
 if(progress>0&&type!=='Terra')put(x,.06,z,.79,.023,.79*progress,0x545961)
 }
 }
 machines.instanceMatrix.needsUpdate=true;if(machines.instanceColor)machines.instanceColor.needsUpdate=true
 let job=s.sites[0],stage=job.remain>job.duration*.45?'Terraplenagem':job.type==='Terra'?'Compactação':job.type.startsWith('Avenida')?'Ampliação':'Asfaltamento'
 status.hidden=false;status.textContent=stage+' · '+Math.ceil(job.remain)+' s'+(s.sites.length>1?' +'+(s.sites.length-1):'')
}
const emergencyTypes=['Polícia','Bombeiros','Hospital']
const canUpgrade=n=>privateTypes.includes(n)||emergencyTypes.includes(n)
const fastRadius=k=>4+3*levelAt(k)
const cityUnits=[],clearedBags=new Map
let bags=[],depots=[],wasteCursor=0,unitClock=0
function stations(type){return Object.keys(s.map).filter(k=>!s.off[k]&&s.map[k]===type&&frontage(k).length)}
function nearbyBase(type,street){
 let [x,z]=pos(street),best=null
 for(let k of stations(type))for(let home of frontage(k)){
  let [u,v]=pos(home),d=Math.hypot(x-u,z-v),fast=d<=fastRadius(k)
  if(!best||d/(fast?2:1)<best.score)best={home,k,fast,score:d/(fast?2:1)}
 }
 return best
}
function safetyDay(){
 let c=s.safety,damage=0
 for(let e of [...c.open]){
  if(!privateTypes.includes(s.map[e.k])){c.open.splice(c.open.indexOf(e),1);continue}
  if(!e.air&&s.day-e.day>=8&&!cityUnits.some(a=>a.event===e&&(a.working||time-a.progressAt<12))){
   c.open.splice(c.open.indexOf(e),1);c.missed++
   let loss=e.fire?250:95
   if(!free())damage+=loss
   tip((e.fire?'Danos de incêndio':'Roubo sem atendimento')+(free()?'':' · −'+money(loss)))
  }
 }
 if(!stats.pop||c.open.length>=6||stats.pop<policy.firstFire||s.day<30)return damage
 let lots=bags.filter(b=>!c.open.some(e=>e.k===b.k))
 if(!lots.length)return damage
 let rate=Math.min(.28,.008+stats.pop/3500)*setting(s).risk*(s.day<=90?policy.graceRisk:1)/factor(s,"Segurança")
 for(let fire of [false,true]){
  if(!fire&&stats.pop<policy.firstCrime)continue
  let weighted=[],total=0
  for(let b of lots){
   let lit=[b.street,...neighbors(b.street)].some(q=>lampSide(q))
   let patrol=cityUnits.some(a=>a.service==='Polícia'&&a.g.visible&&a.g.position.distanceToSquared(new V(b.x,0,b.z))<9)
   let risk=fire?(s.map[b.k]==='Fábrica'?2.5:1):(lit?.25:1)*(patrol?.4:1)
   total+=risk;weighted.push([total,b])
  }
  if(Math.random()>=rate*(fire?.48:1)*total/lots.length)continue
  let roll=Math.random()*total,b=weighted.find(([v])=>v>roll)[1]
  c.open.push({k:b.k,street:b.street,fire,day:s.day});if(fire)c.fires++;else c.crimes++
  tip((fire?'Incêndio':'Roubo')+' · '+s.map[b.k]+' · '+b.k)
  break
 }
 return damage
}
function planWaste(){
 bags=[];depots=[]
 for(let k in s.map){
  let n=s.map[k]
  if(!privateTypes.includes(n)&&n!=='Aterro')continue
  let street=frontage(k).find(h=>!s.barriers[h])
  if(!street)continue
  if(n==='Aterro'){if(s.off[k])continue;depots.push(street);continue}
  let [u,v]=pos(street),[x,z]=pos(estate(k).find(q=>neighbors(q).includes(street))||k)
  bags.push({k,street,x:u+(x-u)*.46,z:v+(z-v)*.46,sideX:x-u,sideZ:z-v})
 }
 for(let e of s.safety.open){let b=bags.find(b=>b.k===e.k);if(b)e.street=b.street}
 for(let a of cityUnits)if(a.g.visible){
  // A map refresh must never recycle a dispatched vehicle.
  a.retry=0
  if(a.bag){
   let b=bags.find(b=>b.k===a.bag.k)
   if(b&&b.street===a.bag.street)a.bag=b
  }
 }
 unitClock=0
}
function retire(a){
 a.g.visible=false;a.path=[];a.segment=null;a.back=a.bag=a.event=a.through=a.base=null;a.wait=0;a.prev=null;a.returning=false;a.dock=null;a.working=false;a.speed=0;a.retry=0
 for(let [k,v] of locks)if(v===a)locks.delete(k)
}
function launchUnit(a,home,path,job){
 if(!home||!traversable(home)||s.barriers[home]||(!path.length&&!job.event)||actors.some(b=>!b.walk&&b.g.visible&&(b.k===home&&(!b.segment||b.t<.46)||b.segment?.next===home&&b.t>.54)))return false
 let [x,z]=pos(home),[u,v]=pos(path[0]||home),dx=u-x,dz=v-z,L=Math.hypot(dx,dz)||1
 Object.assign(a,{k:home,path,goal:path.at(-1)||home,home,wait:0,t:0,prev:null,segment:null,finish:null,returning:false},job)
 a.g.position.set(x-dz*.155/L,0,z+dx*.155/L);a.g.rotation.y=-Math.atan2(dz,dx);a.g.visible=true
 a.progressAt=time;a.speed=0;a.retry=0;a.working=false
 if(a.base){
  const entry=a.g.position.clone()
  a.g.position.copy(garage(a.base,home))
  a.dock={from:a.g.position.clone(),to:entry,t:0}
 }
 return true
}
function collectionPath(home,b){
 let [x,z]=pos(b.street),before=key(x-b.sideZ,z+b.sideX),after=key(x+b.sideZ,z-b.sideX)
 if(!connected.has(before)||!connected.has(after)||!canDrive(before,b.street)||!canDrive(b.street,after)||s.barriers[before]||circle(b.street))return
 let out=route(home,before)
 if(home!==before&&!out.length)return
 let back=route(after,home,b.street)
 if(after!==home&&!back.length){
  // On a cul-de-sac keep going to the end or next intersection before turning.
  let last=b.street,at=after,forward=[]
  for(let i=0;i<45&&at!==home;i++){
   let choices=adjacent(at).filter(n=>n!==last&&connected.has(n)&&canDrive(at,n))
   if(choices.length!==1)break
   last=at;at=choices[0]
   if(at===after||at===b.street)return
   forward.push(at)
  }
  let tail=route(at,home)
  if(at!==home&&!tail.length)return
  back=forward.concat(tail)
 }
 if(after!==home&&!back.length)return
 // Through the collection point in the right-hand lane. Turn only farther down the street.
 if(out.at(-2)===b.street||out.length===1&&home===b.street)return
 return {path:[...out,b.street],back:[after,...back]}
}
function scheduleUnits(){
 if(!mode||time<unitClock)return
 unitClock=time+1
 for(let a of cityUnits){
  if(a.g.visible)continue
  if(a.service==='Carga'){
   let l=fleetLoads[0]
   if(l){
    let base=l.base&&s.map[l.base]?l.base:null
    let home=base?l.road[0]:'-24,0',out=route(home,l.road.at(-1),null,2)
    if(!out.length){fleetLoads.push(fleetLoads.shift());continue}
    if(launchUnit(a,home,out,{base}))fleetLoads.shift()
   }
   continue
  }
  if(a.service==='Aterro'){
   let home=depots[a.slot]
   if(!home||s.buried>=stats.u.storage||!bags.length)continue
   for(let j=0;j<Math.min(12,bags.length);j++){
    let b=bags[wasteCursor++%bags.length]
    if(clearedBags.get(b.k)>time||cityUnits.some(t=>t.bag?.k===b.k))continue
    let trip=collectionPath(home,b)
    if(!trip)continue
    if(launchUnit(a,home,trip.path,{bag:b,back:trip.back,base:stations('Aterro').find(k=>frontage(k).includes(home))}))break
   }
   continue
  }
  let fire=a.service==='Bombeiros'
  for(let e of s.safety.open){
   if(e.air||e.fire!==fire||cityUnits.some(t=>t.event===e)||!connected.has(e.street))continue
   let base=nearbyBase(a.service,e.street)
   if(!base||a.slot>=levelAt(base.k))continue
   let path=route(base.home,e.street)
   if(base.home!==e.street&&(!path.length||!route(e.street,base.home).length))continue
   if(launchUnit(a,base.home,path,{event:e,base:base.k,fast:base.fast}))break
  }
  if(fire||a.g.visible||a.slot!==3)continue
  let bases=stations('Polícia')
  if(!bases.length||!bags.length)continue
  let base=bases[Math.floor(Math.random()*bases.length)],home=frontage(base)[0]
  let dest=bags[Math.floor(Math.random()*bags.length)].street
  launchUnit(a,home,route(home,dest),{base,fast:false})
 }
}
function resolveEvent(e){
 let c=s.safety,i=c.open.indexOf(e)
 if(i<0)return
 c.open.splice(i,1);c.solved++;tip(e.fire?'Incêndio controlado':'Roubo atendido pela polícia');save()
}
function garage(base,street){
 let [x,z]=pos(street),[u,v]=pos(estate(base).find(k=>neighbors(k).includes(street))||base)
 return new V(x+(u-x)*.91,0,z+(v-z)*.91)
}
function dockStep(g,d,dt){
 d.t=Math.min(1,d.t+dt/1.15)
 const t=d.t
 g.position.lerpVectors(d.from,d.to,t*t*(3-2*t))
 g.rotation.y=-Math.atan2(d.to.z-d.from.z,d.to.x-d.from.x)
 return t===1
}
function serviceRoute(a){
 if(time<a.retry)return
 a.retry=time+1
 let path
 if(a.bag&&!a.returning){
  const trip=collectionPath(a.k,a.bag)
  if(!trip)return
  path=trip.path;a.back=trip.back
 }else path=route(a.k,a.goal,null,a.service==='Carga'?2:0)
 if(path.length){a.path=path;a.retry=0}
}
function goBack(a){
 a.goal=a.home;a.returning=true;a.working=false;a.wait=0;a.retry=0
 a.event=null;a.bag=null;a.path=a.back||[];a.back=null
 if(!a.path.length&&a.k!==a.goal)serviceRoute(a)
}
function serviceStop(a,dt){
 if(!a.g.visible)return true
 if(a.dock){
  if(dockStep(a.g,a.dock,dt)){
   if(a.dock.inside)retire(a)
   else a.dock=null
  }
  return true
 }
 if(a.segment)return false
 if(a.base&&(!s.map[a.base]||a.service!=='Carga'&&s.map[a.base]!==a.service||!neighbors(a.home).some(k=>estate(a.base).includes(k)))){
  a.base=null;a.home='-24,0';a.back=null
  if(a.returning)goBack(a)
 }
 if(a.returning&&a.goal!=='-24,0'&&!road(s.map[a.goal])&&!closures.has(a.goal)){a.base=null;a.home='-24,0';goBack(a)}
 if(!a.returning&&!traversable(a.goal)&&!closures.has(a.goal)&&!road(s.map[a.goal])){
  a.back=null;goBack(a)
 }
 if(!a.returning&&(a.event&&!s.safety.open.includes(a.event)||a.bag&&(!privateTypes.includes(s.map[a.bag.k])||!estate(a.bag.k).some(q=>neighbors(q).includes(a.goal))))){
  a.back=null;goBack(a)
 }
 if(a.path.length)return false
 if(a.k!==a.goal){serviceRoute(a);return true}
 a.speed=0
 if(a.returning){
  if(a.k==='-24,0'){retire(a);return true}
  if(!a.base){a.home='-24,0';goBack(a);return true}
  a.dock={from:a.g.position.clone(),to:garage(a.base,a.home),t:0,inside:true}
  return true
 }
 if(!a.working){
  a.working=true
  a.wait=a.bag?1.35:a.event?Math.max(1,4.4-levelAt(a.base)*.55):a.service==='Carga'?2:1.2
  return true
 }
 a.wait=Math.max(0,a.wait-dt)
 if(a.wait>0)return true
 if(a.bag)clearedBags.set(a.bag.k,time+25)
 if(a.event)resolveEvent(a.event)
 goBack(a)
 return true
}
function drawWaste(put){
 for(let e of s.safety.open){
  let [x,z]=pos(e.k),h=buildingHeight(e.k);if(s.plots[e.k]?.big){x+=.5;z+=.5}
  if(e.fire){
   for(let i=0;i<6;i++){
    let p=(time*1.7+i/6)%1
    put(equipment,x+.19*Math.sin(i*7),h*.54+p*.63,z+.21*Math.cos(i*7),.21*(1-p),.34*(1-p),.23*(1-p),i%2?0xff5b13:0xffbd29,i)
    put(particles,x+p*.34,h*.7+p*1.3,z,.21+p*.34,.27+p*.28,.23+p*.3,0x49464a,p*3)
   }
  }else{
   let y=h+.23+.06*Math.sin(time*5)
   put(equipment,x,y,z,.078,.22,.078,0xff3527);put(equipment,x,y-.17,z,.078,.07,.078,0xff3527)
  }
 }
 for(let a of cityUnits)if(a.g.visible&&a.bag&&a.wait>0){
  let b=a.bag,p=1-a.wait/1.35,v=a.g.position
  put(particles,b.x+(v.x-b.x)*p,.1+.23*Math.sin(p*Math.PI),b.z+(v.z-b.z)*p,.11,.12,.11,0x384347)
 }
 let count=0
 for(let b of bags){
  if(count>=52)break
  if(Math.hypot(b.x-focus.x,b.z-focus.z)>size||clearedBags.get(b.k)>time||cityUnits.some(t=>t.bag?.k===b.k&&t.wait>0))continue
  put(particles,b.x,.105,b.z,.11,.135,.105,0x354146);put(equipment,b.x,.17,b.z,.045,.04,.045,0x242d33);count++
 }
}
function animateSites(){
 let m=new M(),tint=new T.Color()
 function put(mesh,x,y,z,w,h,d,c,a=0){
 if(mesh.count>=500)return
 m.makeRotationY(a).scale(new V(w,h,d)).setPosition(x,y,z)
 mesh.setMatrixAt(mesh.count,m);mesh.setColorAt(mesh.count++,tint.set(c))
 }
 equipment.count=particles.count=0;drawWaste(put)
 for(let [x,z,h] of cranes.filter(([x,z])=>Math.hypot(x-focus.x,z-focus.z)<Math.max(8,size)).slice(0,80)){
 let a=.55*Math.sin(time*.65+x),dx=Math.cos(a),dz=-Math.sin(a),lift=.16+(.5+.5*Math.sin(time*2+z))*(1.22-h)
 put(equipment,x+.31*dx,1.51,z+.31*dz,1.17,.06,.067,0xffb421,a)
 put(equipment,x-.18*dx,1.47,z-.18*dz,.16,.13,.115,0x445668,a)
 put(equipment,x+.63*dx,1.49-lift/2,z+.63*dz,.014,lift,.014,0x273745)
 put(equipment,x+.63*dx,1.49-lift,z+.63*dz,.17,.09,.12,0xef8530,a)
 }
 for(let [x,z,height=1.04,scale=1] of factories.filter(([x,z])=>Math.hypot(x-focus.x,z-focus.z)<Math.max(8,size)).slice(0,80))for(let j=0;j<5;j++){
 let u=(time*.47+j*.2+Math.abs(x))%1,w=(.115+.23*Math.sin(u*Math.PI)-.1*u)*scale
 put(particles,x+u*u*.45,height+u*.91*scale,z+.05*Math.sin(u*5),w,w,w,night?0x657280:0xc4c2b9,u*5)
 }
 debris=debris.filter(([x,z,t])=>time-t<1.35)
 for(let [x,z,t] of debris)for(let j=0;j<14;j++){
 let u=(time-t)/1.35,d=.15+u*.45,a=j*2.4,w=(1-u)*(.13+j%3*.04)
 put(equipment,x+d*Math.cos(a),.055+Math.max(0,(.5+j%4*.42)*u-2.9*u*u),z+d*Math.sin(a),w,w*.74,w*.8,j%2?0xae8266:0x746c65,a+u*6)
 let r=.48*Math.sin(Math.PI*u)
 put(particles,x+d*Math.cos(a),.08+.48*u,z+d*Math.sin(a),r,r,r,0xdcc5a3)
 }
 for(let mesh of [equipment,particles])if(mesh.count){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
}

const poolGeometry=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64
const lc=glowCanvas.getContext('2d'),fadePool=lc.createRadialGradient(32,32,0,32,32,32)
fadePool.addColorStop(0,'rgba(255,214,153,.52)');fadePool.addColorStop(1,'rgba(255,188,104,0)');lc.fillStyle=fadePool;lc.fillRect(0,0,64,64)
const poolMaterial=new T.MeshBasicMaterial({map:new T.CanvasTexture(glowCanvas),transparent:true,depthWrite:false,blending:T.AdditiveBlending})
// Integrated LEDs, staggered by block. Keep the corners clear of signal heads.
function lampSide(k){
 if(!road(s.map[k])||closures.has(k)||spanAt(k))return 0
 let [x,z]=pos(k),[e,n,w,b]=neighbors(k).map(q=>road(s.map[q]))
 if((e||w)&&(n||b))return 0
 return (e||w?1:2)*((e||w?x:z)%2?-1:1)
}
function streetLamp(k,part){
 let side=lampSide(k)
 if(!side)return
 let [x,z]=pos(k),a=(Math.abs(side)===1?-Math.PI/2:0)+(side<0?Math.PI:0)
 const on=night||dusk
 function piece(c,r,y,w,h,d,g=0){part(c,x+r*Math.cos(a),y,z-r*Math.sin(a),w,h,d,a,g)}
 piece(0x263641,.456,.284,.014,.506,.014)
 piece(0x394550,.456,.08,.026,.093,.026)
 piece(0x263641,.396,.535,.132,.013,.016)
 piece(0x33434a,.314,.535,.096,.019,.034)
 piece(on?0xfff3d7:0xcbd3d1,.31,.522,.082,.009,.029,on?2:0)
 if(on){
  atlas.add(x+.18*Math.cos(a),z-.18*Math.sin(a))
  piece(0xffedd1,.31,.519,.19,1,.16,7)
 }
}
const atlas=streetLightMap([matte,meadow.material])
const shadeMat=new T.MeshBasicMaterial({map:poolMaterial.map,transparent:true,depthWrite:false})
function refresh(){
 atlas.begin(night,dusk)
 dirtyView=true
 develop()
 factories=[];cranes=[];windRotors=[];windMesh=null;windLast=-1;buildingVisuals=new Map;visualFacings=new Map
 calculate();planWaste();pads.clear();syncAir()
 locks.clear();queued.clear();layer.children.forEach(o=>o.isInstancedMesh?o.dispose():o.geometry.dispose());layer.clear()
 let vertices=[],tints=[]
 function quad(a,b,c,d,color){
 let col=new T.Color(color)
 let points=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0?[a,b,c,a,c,d]:[a,c,b,a,d,c]
 for(let v of points){vertices.push(...v);tints.push(col.r,col.g,col.b)}
 }
 let ponds=[];let houseScale=null,signs=[],groups={},parts=Array.from({length:9},()=>[]),gray=false,lotTag=null;links={};lights=[];signalFrame=-1
 function part(color,x,y,z,w,h,d,a=0,g=0,pitch=0){let m=new M().makeRotationFromEuler(new T.Euler(pitch,a,0,'YXZ')).scale(new V(w,h,d)).setPosition(x,y,z);if(houseScale)m.premultiply(houseScale);parts[g].push([m,gray?new T.Color(color).lerp(new T.Color(0x92979b),.8):color,lotTag])}
 function tree(x,z,h,seed=Math.abs(Math.round(x*17+z*31))){
 part(0x172618,x,.009,z,h*1.67,1,h*1.52,seed,8);let kind=seed%5, shade=(seed*7+Math.floor(seed/5))%6
 part(0x61452f,x,h*.24,z,.04,h*.48,.04)
 for(let i=0;i<5;i++){
   let phi=seed*3.4+i*2.4,R=h*(kind===1?.136:.246)
   part([0x416038,0x547238,0x597a42,0x7b9049,0x6a8344][i],x+R*Math.sin(phi),h*(.45+i*.094),z+R*Math.cos(phi),h*.36,h*.34,h*.37,phi,3)
 }
 if(kind===0){
  part(0x355330,x,h*.49,z,h*.61,h*.62,h*.61,seed,3)
  part(0x546e35,x,h*.79,z,h*.47,h*.63,h*.47,seed,3)
 }else{
  let w=h*(kind===1?.39:kind===2?.82:.66),c=[0x6c8c40,0x427156,0x849651,0x617b43,0x476a39,0x758749][shade]
  part([0x457939,0x286e50,0x729337,0x345033,0x347946,0x528637][shade],x,h*.54,z,w,h*.57,w,seed,3)
  part(c,x+w*.09,h*.76,z-w*.06,w*.9,h*(kind===1?.82:.56),w*.91,seed+.8,3)
  if(kind!==1&&h>.32){
   part(c,x-w*.28,h*.68,z+w*.14,w*.66,h*.41,w*.63,seed+2,3)
   part(c,x+w*.27,h*.6,z+w*.19,w*.56,h*.37,w*.57,seed-1,3)
  }
 }}
 function model(n,x,z,a){(groups[n]??=[]).push([new M().makeRotationY(a).setPosition(x,.002,z),gray,lotTag])}
 if(mode==='zero'){
 const clear=new Set([...s.spans,...s.diag].flatMap(([a,b])=>segmentKeys(a,b)))
 for(let [x,z] of [[-4,-1],[-4,-2],[-3,-2],[-1,-2],[0,-2],[1,-3],[-5,2],[-4,3],[0,3],[1,3],[2,2],[-2,-4],[-3,-4]]){
  let k=key(x,z)
  if(s.map[k]||clear.has(k)||s.zones?.[k])continue
  let seed=Math.abs(x*31+z*17)
  tree(x,z,.65+seed%4*.088,seed)
  tree(x+.27,z-.22,.36,seed+8)
 }
 }
 // Soft forest edges on empty lots only. No occupancy or bulldozing costs.
 const protectedLots=new Set([...s.spans,...s.diag].flatMap(([a,b])=>segmentKeys(a,b)))
 for(let j=1;j<=940;j++){
  let x=Math.sin(738*j)*1301%19.8,z=Math.sin(j*151)*754%19.8
  let k=key(Math.round(x),Math.round(z))
  if(s.map[k]||protectedLots.has(k)||s.zones?.[k]||s.works[k]||Math.abs(z)<.9||Math.hypot(x+2,z)<3)continue
  if(Math.sin(.87*x+z*.42)+Math.cos(.77*z-.23*x)<.53)continue
  tree(x,z,.38+j%13*.052,j)
 }
 if(s.grid){
 let length=s.limit*2+1
 for(let j=0;j<=length;j++){
 let q=j-length/2
 part(0xc6e29f,q,.006,0,.017,.009,length)
 part(0xc6e29f,0,.006,q,length,.009,.017)
 }}
 for(let [k,n] of Object.entries(s.map)){
 let [x,z]=pos(k),u=s.variants[k]??Math.abs(x*13+z*7),adj=neighbors(k).map(a=>roads.has(a)),i=adj.indexOf(true),a=i<0?0:(1-i)*Math.PI/2
 houseScale=null
 if(s.plots[k]?.big){
  houseScale=new M().makeScale(2,1.36,2).setPosition(.5-x,0,.5-z)
  let side=dirs.findIndex(([dx,dz])=>square(k).some(q=>{let [u,v]=pos(q);return roads.has(key(u+dx,v+dz))}))
  if(side>=0)a=(1-side)*Math.PI/2
 }
 lotTag=building(n)?k:null;gray=buildingState.has(k);a+=(s.rotations[k]||0)*Math.PI/2;if(s.facings[k]!=null)a=s.facings[k]*Math.PI/2;if(lotTag)visualFacings.set(k,quarter(a))
 function block(color,X,Y,Z,w,h,d,p=0,g=0){part(color,x+X*Math.cos(a)+Z*Math.sin(a),Y,z+Z*Math.cos(a)-X*Math.sin(a),w,h,d,a,g,p)}
 if(!n)continue
  if(n==='Anexo')continue
 if(closures.has(k)){
 part(0xb9824c,x,.02,z,.99,.052,.99)
 for(let d of [-1,1]){
 part(0xc59562,x+.16*d,.05,z,.083,.008,.98)
 for(let t of [-1,1]){
 part(0xff6a16,x+.421*d,.117,z+.421*t,.095,.18,.095,0,1)
 part(0xfff4d9,x+.421*d,.112,z+.421*t,.061,.029,.061)
 }
 }
 for(let j=0;j<4;j++){
 let [dx,dz]=dirs[j],q=neighbors(k)[j]
 if(closures.has(q))continue
 for(let d of [-1,1])part(0x414b52,x+dx*.46+dz*d*.245,.098,z+dz*.46+dx*d*.245,.035,.18,.035)
 for(let t=-2;t<=2;t++)part(t%2?0xfffaf0:0xf46918,x+dx*.46+dz*t*.13,.149,z+dz*.46+dx*t*.13,dx?.045:.13,.105,dx?.13:.045)
 }
 continue
 }
 if(doubleLot(n)&&(n!=='Prefeitura'||s.wings[k])){
 let fire=n==='Bombeiros',med=n==='Hospital',tone=med?0x129a9d:fire?0xc34330:0x214879
 let wing=s.wings[k],f=wing?1:.48
 if(wing){
 let [b,d]=pos(wing)
 let theta=Math.atan2(z-d,b-x)
 let sides=[theta,theta+Math.PI]
 a=sides.find(t=>[k,wing].some(id=>{let [q,w]=pos(id);return roads.has(key(q+Math.round(Math.sin(t)),w+Math.round(Math.cos(t))))}))??theta
 x=(x+b)/2;z=(z+d)/2
 }
 if(s.facings[k]!=null)a=s.facings[k]*Math.PI/2;visualFacings.set(k,quarter(a))
 function piece(col,X,Y,Z,W,H,D,lit=false){block(col,X*f,Y,Z,W*f,H,D,0,lit?2:0)}
 piece(0xcacbc1,0,.034,0,1.99,.07,.99)
 if(n==='Prefeitura'){
 let wall=0xfff1da,trim=0xf5dfbc,roof=0x205768,glass=night?0xffd58c:0x284c63
 for(let side of [-1,1]){
  block(wall,.55*side,.372,-.09,.64,.61,.566)
  block(roof,.55*side,.68,-.09,.692,.052,.624)
  block(0x337678,.55*side,.7,-.09,.69,.178,.623,0,5)
  for(let h of [.253,.496]){
   for(let j=0;j<3;j++)for(let d of [-1,1])block(glass,side*(.383+j*.17),h,-.09+d*.288,.101,.147,.023,0,night?2:0)
   for(let j=-1;j<=1;j++)block(glass,.875*side,h,-.09+j*.165,.021,.14,.098,0,night?2:0)
  }
  block(0x619450,.638*side,.125,.33,.54,.125,.194)
  for(let j of [-1,1])block(0x40805b,side*.64+j*.175,.205,.326,.16,.205,.16,0,3)
 }
 block(wall,0,.44,-.051,.626,.77,.651)
 block(roof,0,.839,-.051,.68,.083,.702)
 block(glass,0,.31,.281,.295,.427,.042)
 for(let j=0;j<3;j++)block(trim,0,.082+.037*j,.405-.044*j,.65-.04*j,.052,.163)
 for(let j of [-3,-1,1,3])block(0xfffaf0,j*.089,.427,.358,.054,.54,.06)
 block(trim,0,.716,.347,.686,.077,.204)
 block(roof,0,.751,.334,.724,.148,.24,0,5)
 block(wall,0,1.013,-.048,.373,.302,.367)
 block(0xffdf9a,0,1.017,.143,.21,.208,.025,0,night||dusk?2:0)
 block(trim,0,1.145,-.048,.41,.037,.407)
 for(let j of [-3,-1,1,3]){
  block(trim,j*.089,.171,.358,.071,.058,.079)
  block(trim,j*.089,.665,.358,.073,.054,.079)
 }
 if(night)block(0xffde95,0,.31,.306,.258,.36,.024,0,2)
 block(roof,0,1.055,.161,.017,.087,.018);block(roof,.036,1.015,.16,.081,.016,.018)
 block(roof,0,1.165,-.048,.49,.218,.483,0,5)
 block(trim,0,1.46,-.05,.018,.255,.018)
 for(let side of [-1,1]){
  block(0xfff9e9,side*.64,.112,.435,.51,.076,.042)
  for(let j=-2;j<=2;j++)block(j%2?0xe85573:0xffb541,side*.64+j*.085,.208,.403,.065,.064,.068,0,3)
  block(0x1a3543,side*.353,.265,.421,.018,.43,.018)
  block(0xffe2a5,side*.353,.49,.421,.066,.085,.066,0,night||dusk?2:0)
  if(night||dusk)block(0xffc179,side*.349,.092,.389,.47,1,.35,0,7)
 }
 block(0x159556,.113,1.534,-.05,.223,.121,.018)
 block(0xffce55,.112,1.536,-.036,.074,.072,.018)
 continue
 }
 let white=0xf7f0db,glass=night?0xffcf83:0x295569,h=(med?1.2:fire?.77:1.03)+(levelAt(k)-1)*.245
 if(levelAt(k)>1){
 for(let i=1;i<levelAt(k);i++)piece(0xffca65,-.76+i*.12,h+.07,.237,.078,.075,.05,true)
 if(levelAt(k)>=2)helipad(k,x,z,a,f,h,block)
 }
 piece(white,-.46,h/2,-.085,.87,h,.68)
 piece(tone,-.46,h,-.085,.96,.084,.74)
 if(levelAt(k)<2)piece(0x9caeaf,-.56,h+.106,-.08,.39,.14,.31)
 for(let level=.44;level<h-.06;level+=.24){
 for(let j=-2;j<=2;j++){
 piece(glass,-.46+j*.153,level,.26,.125,.145,.019,night)
 piece(glass,-.46+j*.153,level,-.432,.12,.14,.019,night)
 }
 piece(0xe5ded4,-.46,level-.092,.275,.84,.028,.055)
 }
 piece(tone,-.46,.321,.337,.88,.052,.23)
 piece(0x365067,-.46,.17,.268,.31,.23,.036)
 for(let j of [-1,1])piece(white,-.46+j*.35,.18,.411,.042,.28,.042)
 piece(tone,.46,.323,-.067,.87,.57,.674)
 piece(white,.46,.64,-.061,.94,.065,.72)
 if(med){
 piece(0xf6fbf8,.46,.407,.281,.8,.372,.038)
 for(let j of [-1,1])piece(glass,.46+j*.27,.38,.311,.182,.213,.028,night)
 piece(0xd7363c,.46,.414,.315,.24,.065,.034)
 piece(0xd7363c,.46,.414,.316,.068,.239,.034)
 piece(0xfffaf3,.46,.71,-.04,.41,.07,.41)
 for(let j of [-1,1])piece(tone,.46+j*.096,.75,-.04,.046,.012,.25)
 piece(tone,.46,.75,-.04,.18,.012,.05)
 }else{
 for(let j of [-1,1]){
 piece(0x263848,.46+j*.199,.244,.289,.354,.345,.027)
 for(let i=0;i<5;i++)piece(fire?0xe26342:0x8fa6b5,.46+j*.199,.114+i*.061,.304,.32,.044,.02)
 }
 if(fire){
 piece(0xb43726,.738,.925,-.234,.253,.57,.25)
 piece(0xffebcd,.74,1.22,-.23,.327,.078,.319)
 for(let l=0;l<5;l++)piece(white,.736,.764+l*.083,-.101,.156,.021,.021)
 }else{
 piece(0x475665,.63,.97,-.18,.023,.67,.023)
 for(let j of [-1,1])piece(0x6a7e8d,.63,1.09+j*.104,-.18,.37,.018,.024)
 piece(0xf5bd42,.46,.5,.297,.17,.117,.024)
 }
 }
 continue
 }
 if(lake(n)){
 ponds.push(new M().makeScale(1.002,.019,1.002).setPosition(x,.006,z))
 for(let j=0;j<4;j++){
 let [a,b]=dirs[j]
 if(!lake(s.map[key(x+a,z+b)])){
 shoreline(part,x,z,a,b,u+j)
 }}
 continue
 }
 if(n==='Estacionamento'){
 part(0x53606a,x,.023,z,.99,.045,.99)
 for(let side of [-1,1])for(let j of [-1,0,1])block(0xffefd5,side*.31,.052,j*.32,.34,.009,.014)
 block(0x204a87,.39,.33,.42,.18,.19,.04)
 block(0xd6d8c8,.39,.15,.42,.018,.29,.018)
 block(0xffffff,.35,.33,.445,.018,.13,.012);block(0xffffff,.39,.395,.445,.095,.018,.012)
 block(0xffffff,.43,.36,.445,.018,.07,.012);block(0xffffff,.39,.33,.445,.095,.018,.012)
 continue
 }
 if(privateTypes.includes(n)&&levelAt(k)>1){
 let lv=levelAt(k),compact=false,num=1
 block(0xc4cbc1,0,.025,0,.98,.05,.98)
 for(let q=0;q<num;q++){
 let X=compact?(q%2-.5)*.5:0,Z=compact?(Math.floor(q/2)-.5)*.5:0,w=compact?.39:.82,floors=lv*2-(compact?1:0),h=floors*.22,base=n==='Fábrica'?0x847e77:n==='Loja'?0xd8af78:n==='Escritório'?0x4c8294:0xe5d8bc
 block(base,X,h/2+.05,Z,w,h,w)
 for(let f=0;f<floors;f++){
 let y=.17+f*.22;block(0xdce4dc,X,y+.095,Z,w+.02,.026,w+.02)
 for(let sign of [-1,1]){
 let lit=!gray&&(night?(u+sign+f)%3!==0:dusk&&(u+sign+f)%5===0),glass=lit?(f%2?0xffcf85:0xffe6b2):0x345d72
 block(glass,X,y,Z+sign*w/2,w*.7,.11,.016,0,lit?2:0)
 block(glass,X+sign*w/2,y,Z,.016,.11,w*.7,0,lit?2:0)
 if(n==='Casa'||n==='Prédio')block(0xfff6e2,X,y-.07,Z+sign*(w/2+.025),w*.79,.035,.072)
 }
 }
 block(0x526c72,X,h+.09,Z,w*.7,.07,w*.7)
 if(n==='Fábrica'){block(0xba6350,X+w*.28,h+.33,Z-w*.24,.075,.55,.075);if(!gray)factories.push([x+(X+w*.28)*Math.cos(a)+(Z-w*.24)*Math.sin(a),z+(Z-w*.24)*Math.cos(a)-(X+w*.28)*Math.sin(a),h+.62,.54])}
 }
 continue
 }
 if(s.works[k]){
 let h=.48
 block(0xb5aea3,0,.04,0,.98,.08,.98)
 for(let j of [-1,1])for(let l of [-1,1])block(0x7a7267,.31*j,h/2,.31*l,.065,h,.065)
 for(let y=.25;y<h;y+=.28)block(0xd9d3c9,0,y,0,.76,.055,.76)
 block(0xffb122,-.4,.78,-.35,.067,1.56,.067)
 cranes.push([x-.4*Math.cos(a)-.35*Math.sin(a),z-.35*Math.cos(a)+.4*Math.sin(a),h])
 continue
 }
 if(recipes[n]||facilities[n]){
 premises(n,recipes[n],block,u,night&&!gray)
 if(recipes[n]?.[0]&&!gray)factories.push([x+.28*Math.cos(a)-.215*Math.sin(a),z-.215*Math.cos(a)-.28*Math.sin(a),1.06,.5])
 continue
 }
 if(utilities[n]){
 block(0xbdbdad,0,.03,0,.98,.06,.98)
 if(n==='Solar'){
 for(let j of [-1,0,1])for(let l of [-1,0,1]){
 block(0x303d49,j*.297,.16,l*.292,.03,.24,.03)
 block(0x204e7b,j*.297,.27,l*.292,.282,.037,.26,.36)
 block(0x8fbed9,j*.297,.29,l*.292,.009,.012,.26,.36)}
 }else if(n==='Eólica'){
 block(0xf2f5ed,0,.68,0,.067,1.36,.067)
 block(0xfaf5e3,0,1.32,0,.25,.12,.145)
 block(0xe8ece7,.16,1.32,0,.09,.104,.104)
 let rotor={x,z,a,phase:(u%17)*.37,start:parts[4].length,blades:[]}
 for(let j=0;j<3;j++){
  let t=windAngle(rotor,j);block(0xffffff,.16,1.32+.31*Math.cos(t),.31*Math.sin(t),.048,.59,.066,t,4)
  rotor.blades.push(parts[4].at(-1)[0])
 }
 windRotors.push(rotor)
 }else if(n==='Aterro'){
 block(0x865940,0,.08,0,.86,.07,.86)
 for(let j=0;j<14;j++)block([0x837e67,0x61615a,0xb69c73][j%3],Math.sin(j*57)*.31,.14+.07*Math.cos(j),Math.cos(j*7)*.3,.22,.24,.23,0,3)
 }else if(n==='Poço'||n.includes('água')||n.includes('esgoto')){
 for(let sign of [-1,1]){block(0x538f9f,sign*.21,.25,-.1,.36,.42,.47);block(0xe1f2ee,sign*.21,.47,-.1,.38,.05,.5)}
 block(n.includes('esgoto')?0x776e4f:0x48bccc,0,.11,.29,.79,.16,.26)
 }else{
 block(n==='Reciclagem'?0x419570:0x936351,0,.26,0,.77,.44,.7)
 block(0xe5dfc9,0,.49,0,.81,.05,.74)
 if(n!=='Reciclagem')for(let j of [-1,1]){
 block(0x975242,j*.23,.78,-.14,.14,.85,.14)
 block(0xf4ebe2,j*.23,1.1,-.14,.15,.12,.15)
 if(!gray)factories.push([x+j*.23*Math.cos(a)-.14*Math.sin(a),z-.14*Math.cos(a)-j*.23*Math.sin(a),1.21,.85])
 }else for(let j of [-1,0,1])block([0x2688c1,0xeeb731,0xce6146][j+1],j*.23,.17,.39,.17,.22,.15)
 }
 continue
 }

 if(road(n)){
 let lanes=laneCount(n),avenue=lanes>1,dirt=n==='Terra',bay=n==='Rua com vagas',w=lanes===3?.84:avenue?.76:bay?.794:dirt?.59:.57
 links[k]=neighbors(k).filter(b=>roads.has(b))
 if(!dirt&&links[k].length===2&&((adj[0]&&adj[2])||(adj[1]&&adj[3]))){
 for(let side of [-1,1]){
  let edge=side*(w*.5+.031)
  for(let t of [-.25,0,.25]){
   let c=side*(w*.25+.25)
   part(0x878987,x+(adj[1]?c:t),.0355,z+(adj[1]?t:c),adj[1]?.48-w*.5:.007,.002,adj[1]?.007:.48-w*.5)
  }
  part(0xbec4bf,x+(adj[1]?edge:0),.038,z+(adj[1]?0:edge),adj[1]?.033:.985,.009,adj[1]?.985:.033)
 }
 }
 let asphalt=heat?((traffic[k]||0)>=2?0xdb6140:traffic[k]?0xe59f46:0x439e7c):dirt?0xb88351:0x3e454c
 const paving=dirt?0x99b86b:0xb6b6af,curb=dirt?0xc39864:0xeee3ca
 if(links[k].length===2&&(adj[0]||adj[2])&&(adj[1]||adj[3])){
 let sx=adj[0]?1:-1,sz=adj[1]?1:-1
 if(s.grid){
 let half=bay?.284:w/2
 if(!dirt)part(paving,x,.015,z,1,.04,1)
 for(let j of [0,1]){
 let d=(.5-half)/2,l=.5+half
 part(asphalt,x+(j?0:sx*d),.037,z+(j?sz*d:0),j?half*2:l,.012,j?l:half*2)
 for(let lane=1;lane<lanes;lane++)for(let sign of [-1,1]){
 let off=sign*(.022+lane*(half-.022)/lanes)
 part(0xf3f1e9,x+(j?off:sx*.36),.048,z+(j?sz*.36:off),j?.011:.18,.004,j?.18:.011)
 }
 if(!dirt)part(0xffda84,x+(j?0:sx*.25),.047,z+(j?sz*.25:0),j?.018:.27,.006,j?.27:.018)
 }
 continue
 }
 function arc(inner,outer,h,color,a=0,b=1){
 const pt=(radius,t)=>[x+sx*(.5-radius*Math.cos(t*Math.PI/2)),h,z+sz*(.5-radius*Math.sin(t*Math.PI/2))]
 let N=Math.ceil(32*(b-a))
 for(let j=0;j<N;j++){
 let t=a+(b-a)*j/N,e=a+(b-a)*(j+1)/N
 quad(pt(inner,t),pt(inner,e),pt(outer,e),pt(outer,t),color)
 }}
 let half=(bay?.57:w)*.5
 if(!dirt){arc(0,.5-half,.036,paving);arc(.5+half,1,.036,paving)}
 arc(.5-half,.5+half,.043,asphalt)
 for(let j=1;j<lanes;j++)for(let side of [-1,1]){
 let radius=.5+side*(.022+j*(half-.022)/lanes)
 for(let q=0;q<4;q++)arc(radius-.006,radius+.006,.048,0xfffbee,q/4,(q+.6)/4)
 }
 for(let sign of [-1,1]){
 let v=.5+sign*(half-.009)
 arc(v-.009,v+.009,.046,curb)
 if(dirt)arc(.5+sign*.139-.022,.5+sign*.139+.022,.047,0xce9e67)
 }
 if(!dirt)for(let j=0;j<3;j++)arc(.491,.509,.048, .0+0xffd777,(j+.19)/3,(j+.8)/3)
 continue
 }
 if(!dirt)part(paving,x,.015,z,1,.04,1)
 let degree=links[k].length,straight=degree===2||degree===1
 if(straight&&degree===2){
 let h=adj[0]
 part(asphalt,x,.037,z,h?1:w,.012,h?w:1)
 if(!dirt&&!avenue&&!bay&&u%3===0){
  let side=u%2?1:-1
  let X=x+(h?-.275:.396*side),Z=z+(h?.396*side:-.275)
  part(0x606458,X,.039,Z,.148,.014,.148)
  tree(X,Z,.453+.052*(u%4),u)
 }
 for(let side of [-1,1]){
 let d=side*(w/2-.009)
 part(curb,x+(h?0:d),.045,z+(h?d:0),h?1:.018,.005,h?.018:1)
 if(dirt)part(0xce9e67,x+(h?0:side*.14),.045,z+(h?side*.14:0),h?1:.045,.005,h?.045:1)
 }
 if(!dirt)for(let q of [-.25,.25])part(0xffda84,x+(h?q:0),.045,z+(h?0:q),h?.26:.016,.005,h?.016:.26)
 if(avenue)for(let j=1;j<lanes;j++)for(let side of [-1,1])for(let q of [-.25,.25]){
 let d=side*(.022+j*(w/2-.022)/lanes)
 part(0xf3f1e9,x+(h?q:d),.048,z+(h?d:q),h?.255:.011,.004,h?.011:.255)
 }
 if(avenue&&!s.zebra[k])part(0x89a459,x,.052,z,h?.98:.046,.018,h?.046:.98)
 }else{
 part(asphalt,x,.037,z,w,.012,w)
 adj.forEach((yes,j)=>{
 if(!yes&&!(k==='-20,0'&&j===2))return
 let [dx,dz]=dirs[j],len=(1-w)/2+.004,t=.5-len/2
 part(asphalt,x+dx*t,.037,z+dz*t,dx?len:w,.012,dz?len:w)
 })
 }
 if(degree>2&&!circle(k))adj.forEach((yes,j)=>{
 if(!yes||!controlled(k)&&!hasStop(k,j)||s.one[k]===neighbors(k)[j])return
 let [dx,dz]=dirs[j],rx=dz,rz=-dx
 // Face each approach. The mast and the stop bar are on the incoming lane.
 let px=x+dx*.58+rx*.44,pz=z+dz*.58+rz*.44
 part(0x293442,px,.255,pz,.027,.51,.027)
 let bar=[0,.242,.35,.39][laneCount(s.map[neighbors(k)[j]])],cx=x+dx*.58+rx*(bar/2+.027),cz=z+dz*.58+rz*(bar/2+.027)
 part(0xfff6dc,cx,.065,cz,dx?.034:bar,.008,dx?bar:.034)
 if(controlled(k)){
 part(0x243343,(px+cx)/2,.50,(pz+cz)/2,dx?.023:.31,.025,dx?.31:.023)
 part(0x151e28,cx,.48,cz,dx?.075:.13,.315,dx?.13:.075)
 for(let q=0;q<3;q++)lights.push([cx+dx*.045,.578-q*.098,cz+dz*.045,j%2,q,dx,dz,cx,cz,bar])
 }else{
 for(let side of [1,-1])signs.push(new M().makeRotationY(Math.atan2(dx*side,dz*side)).setPosition(px+side*dx*.018,.455,pz+side*dz*.018))
 }
 })
 streetLamp(k,part)
 }else if(n==='Prefeitura'){
 let ivory=0xfff1d4,blue=0x245366,gold=0xe9aa36
 block(0xc9bba4,0,.035,0,.99,.065,.99)
 block(ivory,0,.36,-.09,.85,.56,.59)
 block(blue,0,.66,-.09,.93,.1,.67)
 for(let side of [-1,1]){
 for(let j=0;j<2;j++){
 block(blue,.316*side,.24+j*.248,.213,.127,.153,.014)
 for(let l=-1;l<2;l++)block(blue,.431*side,.24+j*.248,-.085+l*.18,.015,.14,.115)
 }
 block(0x51985d,side*.366,.135,.37,.17,.147,.14,0,3)
 }
 for(let j=0;j<3;j++)block(ivory,0,.08+j*.037,.388-j*.049,.51,.04,.2)
 block(blue,0,.298,.217,.17,.31,.03)
 for(let j of [-3,-1,1,3])block(ivory,j*.071,.398,.36,.052,.505,.061)
 block(gold,0,.63,.33,.572,.056,.22)
 block(blue,0,.696,.33,.59,.085,.22)
 block(ivory,0,.83,-.04,.31,.32,.3)
 block(blue,0,1,-.04,.37,.07,.365)
 block(gold,0,.836,.119,.153,.152,.018)
 block(blue,0,.866,.135,.018,.074,.015);block(blue,.03,.832,.135,.071,.018,.015)
 block(0xf0ebd2,0,1.191,-.042,.018,.322,.018)
 block(0x28af84,.108,1.281,-.042,.219,.128,.019)
 block(0xffcc44,.11,1.281,-.027,.074,.071,.012)
 }else if(n==='Banco'){
 let color=palette[s.banks[k].color],stone=0xf4efdf,glass=night?0xffda86:0x295067
 block(0xc9c4b8,0,.02,0,.98,.04,.98)
 block(stone,0,.34,-.09,.82,.6,.63)
 block(color,0,.63,-.06,.9,.12,.75)
 block(0xd0d7d9,0,.7,-.06,.82,.03,.7)
 block(glass,0,.29,.235,.74,.45,.025,0,night?2:0)
 for(let sign of [-1,1]){
 block(stone,0,.065,.34,.88,.05,.29)
 block(color,sign*.412,.33,-.08,.025,.44,.52)
 for(let j of [1,3])block(stone,sign*j*.116,.32,.32,.058,.48,.065)
 for(let j of [-1,0,1])block(glass,sign*.434,.34,j*.16-.08,.018,.29,.11)
 }
 block(0xffd56a,0,.63,.325,.16,.16,.03,0,2)
 block(color,0,.63,.346,.062,.065,.02)
 block(stone,0,.3,.255,.016,.41,.018)
 }else if(n==='Casa'){
 block(0x758558,0,.016,0,.99,.034,.99);block(0xe7dcc0,0,.038,.31,.18,.014,.38)
 let style=u%5,roof=[0x934b35,0x414751,0xa0684b,0x684437][u%4],glass=night?0xffcf72:0x355d70
 residence(block,style,roof,u,night)
 block([0xcbb9a6,0xe2ded4,0xa5b5ad,0xc8a78e][u%4],0,.246,-.07,.7,.42,.57)
 if(style===0||style===3){
  block(roof,0,.45,-.07,.79,.225,.66,0,5)
  block(0x9e5137,-.22,.55,-.18,.085,.26,.093)
 }else if(style===1||style===4){
  block(0xfff7e7,0,.468,-.07,.76,.05,.62)
  block(0xcc9261,-.117,.62,-.12,.425,.27,.433)
  block(glass,-.12,.623,.103,.34,.16,.018,0,night?2:0)
  block(roof,-.117,.766,-.12,.49,.045,.49)
 }else{
  for(let sign of [-1,1])block(roof,0,.534,-.07+sign*.16,.79,.055,.38,sign*.56)
  block(0xf9e6c6,0,.51,-.07,.69,.13,.27)
 }
 for(let sign of [-1,1]){
  block(0xfff4dc,.215*sign,.28,.224,.172,.164,.018)
  block(0xeee7da,.215*sign,.197,.248,.192,.023,.057)
  block(0xebe6d8,.215*sign,.28,.252,.009,.14,.01)
  block(glass,.215*sign,.28,.239,.134,.13,.018,0,night?2:0)
  block(0x437b43,.32*sign,.09,.44,.31,.128,.086)
  block(glass,.353*sign,.28,-.09,.012,.14,.205)
  block(0xfff8e5,.128*sign,.19,.34,.027,.31,.027)
 }
 if(style===3){
  block(0xf9dfbb,-.24,.303,.074,.32,.52,.57)
  block(roof,-.24,.557,.074,.38,.17,.625,0,5)
  block(glass,-.24,.295,.363,.212,.185,.015)
 }else if(style===4){
  block(0xe8d7bd,.256,.409,-.044,.263,.73,.56)
  block(roof,.256,.79,-.044,.302,.045,.602)
  block(glass,.256,.61,.247,.19,.165,.018)
 }
 block(roof,0,.36,.294,.32,.035,.191,.12)
 for(let side of [-1,1]){
   block(0x443b32,.355*side,.395,-.07,.022,.029,.61)
   block(0x534b45,.352*side,.22,-.325,.021,.369,.022)
   for(let q=0;q<4;q++)block(0x6c7548,side*.421,.1,-.32+.148*q,.116,.17+.044*Math.sin(q+u),.166,q,3)
  }
  block(0x89533b,0,.16,.225,.123,.255,.025)
 block(0xf9ecce,0,.414,-.07,.727,.036,.59)
 for(let side of [-1,1]){
  block(0xfff1d7,side*.285,.075,.47,.375,.078,.028)
  block(0xfff6da,side*.113,.112,.47,.036,.154,.036)
  block(0x448356,side*.279,.099,.414,.306,.114,.076)
  block(u%2?0xf96e70:0xfab449,side*.191,.162,.42,.078,.067,.069,0,3)
 }
 if(style===1||style===4){
  block(0xfff7e5,-.12,.536,.184,.48,.028,.177)
  block(0x477181,-.12,.596,.263,.47,.103,.019)
  block(0xf7ead6,-.12,.655,.263,.48,.015,.021)
 }
 if(!gray&&(night||dusk)){
  block(0xffcf73,.086,.286,.244,.032,.049,.028,0,2)
  block(0xffd086,0,.051,.344,.36,1,.28,0,7)
 }
 tree(x+.395*Math.cos(a)+.126*Math.sin(a),z+.126*Math.cos(a)-.395*Math.sin(a),.29,u)
 }else if(['Universidade','Biblioteca','Centro de pesquisa','Terminal de ônibus','Ponto de ônibus','Parque'].includes(n)){
 let color=services[n]?.color||0x70ab69
 block(0xccccb5,0,.028,0,.99,.055,.99)
 if(n==='Parque'){
 block(0x8fbc72,0,.045,0,.92,.03,.92);block(0xddd3b8,0,.065,0,.18,.018,.91);block(0xddd3b8,0,.065,0,.91,.018,.18)
 for(let q of [-1,1])for(let l of [-1,1])tree(x+q*.3,z+l*.3,.43)
 }else if(n==='Ponto de ônibus'||n==='Terminal de ônibus'){
 for(let q of [-1,1])block(color,q*.29,.22,.11,.04,.37,.04)
 block(0x305970,0,.22,-.035,.66,.36,.028)
 block(color,0,.43,.11,.8,.055,.42)
 block(0x946e42,0,.145,.06,.56,.05,.12)
 block(0xeac75a,.39,.25,.22,.09,.25,.04)
 if(n==='Terminal de ônibus'){block(0x465560,0,.062,-.28,.86,.025,.37);for(let q of [-1,0,1])block(0xffffff,q*.28,.08,-.28,.014,.008,.32)}
 }else{
 block(0xe2dfcc,0,.39,-.065,.83,.67,.67)
 block(color,0,.755,-.065,.89,.08,.73)
 for(let q=-1;q<=1;q++)for(let y of [.22,.51])block(0x37627b,q*.23,y,.28,.17,.17,.026)
 for(let q of [-1,1])block(color,q*.32,.39,.33,.065,.67,.08)
 block(0x47768a,0,.29,.31,.16,.3,.025)
 if(n==='Centro de pesquisa'){block(0x7b989c,.16,.85,-.13,.33,.16,.32);block(0x446b7a,.16,1.02,-.13,.07,.22,.07);block(0xcedadd,.16,1.13,-.13,.25,.06,.24,0,3)}
 else if(n==='Universidade'){block(color,0,.9,-.08,.27,.26,.28);block(0xffd16b,0,1.09,-.08,.32,.12,.32)}
 }
 }else if(n==='Loja'||services[n]){
 let color=services[n]?.color||[0x874536,0x305d58,0xb48848,0x405470][u%4]
 block(0xd6ceb8,0,.024,0,.99,.054,.99)
 block(0xf1e5cd,0,.34,-.08,.78,.59,.65)
 block(0x435461,0,.65,-.08,.84,.04,.71)
 block(0xc7c4b8,.21,.708,-.23,.18,.09,.15)
 for(let j=-1;j<=1;j++){
 block(night?0xffca79:0x396175,j*.24,.24,.254,.202,.31,.018,0,night?2:0)
 block(0x496a78,j*.24,.32,-.415,.15,.18,.01)
 }
 block(color,0,.535,.27,.82,.147,.068)
 if(n==='Loja'){
  storefront(block,u,night)
  for(let side of [-1,1]){
   block(0x8e918e,side*.395,.687,-.08,.033,.081,.7)
   block(0x8e918e,0,.687,side*.333-.08,.812,.081,.032)
   block(0x333a3c,side*.117,.242,.276,.019,.345,.035)
   for(let q=0;q<3;q++)block(0x515a5e,side*.391,.298,-.314+q*.19,.018,.258,.157)
  }
  for(let side of [-1,1]){
   block(0xc57b48,side*.381,.126,.371,.094,.14,.116)
   block(0x429351,side*.381,.243,.371,.135,.177,.135,0,3)
  }
  if(!gray&&(night||dusk))block(0xffcb7a,0,.057,.35,.73,1,.28,0,7)
 }
 for(let j=-4;j<=4;j++)block(j%2===0?color:0xfff6dc,j*.089,.43,.333,.09,.033,.17,.28)
 if(n==='Hospital'){block(0xffffff,0,.54,.31,.12,.042,.014);block(0xffffff,0,.54,.31,.042,.12,.014)}
 else for(let j=-2;j<=2;j++)block(0xfff6e0,j*.057,.54,.31,.034,.062,.014)
 if(services[n]){block(color,0,.84,-.08,.75,.36,.65);for(let j=-2;j<=2;j++)block(0x476175,j*.135,.84,.25,.093,.17,.021);block(0xe6dbc8,0,1.04,-.08,.81,.06,.7)}
 tree(x-.37,z+.33,.42)
 }else if(n==='Praça'){squareGarden(block,tree,x,z,u,night)
 }else if(n==='Bosque'){
  block(0x596f48,0,.005,0,.982,.02,.982)
  for(let j=0;j<4;j++)tree(x+(j%2-.5)*.44,z+(Math.floor(j/2)-.5)*.47,.49+.24*Math.sin(u+j*13),u+3*j+1)
 }else if(n==='Mata'){tree(x+.085*Math.cos(u),z+.085*Math.sin(u),.61+u%6*.08,u);if(u%2)tree(x-.28,z+.28,.45)}
 else if(n==='Fábrica'){
 block(0x85898a,0,.032,0,.98,.061,.98)
 block([0xb36549,0x967160,0xb7794d][u%3],0,.285,-.075,.86,.45,.68)
 for(let j of [-1,0,1]){
  block(0x445661,0,.56,-.075+j*.218,.89,.033,.25,-.44)
  block(0x87bdc5,0,.56,.035+j*.218,.86,.105,.017)
  block(0x3e525d,j*.267,.31,.275,.222,.31,.025)
  block(0xf2b942,j*.267,.457,.297,.245,.039,.084)
 }
 for(let sign of [-1,1]){
  let X=sign*.305,H=sign<0?.92:1.18
  block(0x974735,X,H/2,-.28,.125,H,.125)
  for(let y of [H-.22,H-.08])block(0xf6ead8,X,y,-.28,.13,.065,.13)
  block(0x384750,X,H,-.28,.15,.048,.15)
  if(!gray)factories.push([x+X*Math.cos(a)-.28*Math.sin(a),z-.28*Math.cos(a)-X*Math.sin(a),H+.02,.78])
 }
 block(0xc09254,-.31,.135,.37,.18,.145,.15)
 }else if(n==='Escritório'||n==='Prédio'){
 let h=n==='Escritório'?6+u%6:4+u%3
 tower(block,h,u,n==='Escritório',night,dusk)
 }else if(colors[n])part(colors[n],x,.017,z,.94,.04,.94)
 else model(n==='Loja'?'building-small-d':n==='Praça'?'pavement-fountain':'grass-trees',x,z,a)
 }
 houseScale=null;gray=false;lotTag=null
 for(let k in s.barriers){
 let [x,z]=pos(k);let ns=neighbors(k),horizontal=road(s.map[ns[0]])||road(s.map[ns[2]])
 for(let side of [-1,1])for(let j=-2;j<=2;j++){
 let X=x+(horizontal?side*.39:j*.135),Z=z+(horizontal?j*.135:side*.39)
 part(0xf77d22,X,.13,Z,.098,.18,.098,0,1);part(0xfff5dc,X,.11,Z,.073,.025,.073)
 }
 part(0xe97524,x,.075,z,horizontal?.07:.6,.045,horizontal?.6:.07)
 }
 // Acesso externo em ponte até o túnel
 part(0x65707a,-22.75,-.06,0,4.5,.18,1)
 part(0x424a54,-22.75,.037,0,4.5,.012,.78)
 for(let sign of [-1,1]){
 part(0xe2d6bb,-22.75,.064,sign*.45,4.5,.1,.075)
 part(0x5f7955,-24.4,.12,sign*.98,2,1.6,1.5,0,3)
 part(0x7a7772,-24,.29,sign*.515,1,.62,.11)
 }
 part(0x59794a,-25,1.05,0,3.6,1.22,3.3,0,3)
 for(let j=-3;j<=3;j++){
 let h=3.9-Math.abs(j)*.73
 part([0x608354,0x74935c,0x506f4f][(j+3)%3],-26-Math.cos(j),h*.3,j*1.18,4.6,h,3.2,j*.46,3)
 if(j)part(0x759357,-24,.24,j*1.2,2.2,1.4,1.36,j*.41,3)
 }
 for(let side of [-1,1]){
 part(0xcac6b9,-23.45,.31,.53*side,.18,.62,.16)
 part(0xffcd77,-23.34,.41,.53*side,.05,.105,.078,0,2)
 for(let j=0;j<5;j++)part(0xf5efe1,-20.8-j*.56,.049,.2*side,.3,.005,.012)
 }
 part(0xcac6b9,-23.45,.64,0,.2,.13,1.28)
 part(0x34373b,-24.58,.27,0,.12,.56,1)
 part(0x93908a,-24,.59,0,1,.19,1.18)
 for(let j=0;j<8;j++)part(0xffdc87,-20.7-j*.45,.049,0,.21,.01,.022)
 if(mode==='zero'&&!roads.has('-5,0')){
 for(let side of [-1,1])part(0xffc755,-5.94,.082,side*.08,.34,.025,.062,side*.55,2)
 }
 for(let [a,b] of s.diag){
 let [x,z]=pos(a),[u,v]=pos(b),rot=-Math.atan2(v-z,u-x)
 part(0xc9bdac,(x+u)/2,.042,(z+v)/2,1.42,.017,.79,rot)
 part(0x3e454c,(x+u)/2,.052,(z+v)/2,1.42,.014,.56,rot)
 for(let p of [.25,.5,.75])part(0xffda84,x+(u-x)*p,.064,z+(v-z)*p,.17,.006,.016,rot)
 }
 for(let [a,b,t] of s.spans){
 let [x,z]=pos(a),[u,v]=pos(b),dx=Math.sign(u-x),dz=Math.sign(v-z),N=Math.max(Math.abs(u-x),Math.abs(v-z))
 let height=t==='Ponte'?.23:.91
 for(let j=0;j<N;j++){
 let h1=elevation(j,N,height),h2=elevation(j+1,N,height),h=(h1+h2)/2
 let slope=-Math.atan(h2-h1),rot=Math.atan2(dx,dz),L=Math.hypot(1,h2-h1)
 let X=x+dx*(j+.5),Z=z+dz*(j+.5)
 part(0x555d68,X,h+.012,Z,.74,.079,L+.005,rot,0,slope)
 for(let side of [-1,1])part(0xe5dfcc,X+dz*.35*side,h+.11,Z+dx*.35*side,.049,.125,L+.018,rot,0,slope)
 part(0xffda84,X,h+.058,Z,.019,.008,L*.47,rot,0,slope)
 if(j&&(!road(s.map[key(x+j*dx,z+j*dz)])||t==='Ponte'))part(0xa3a19a,x+dx*j,h1/2,z+dz*j,.26,h1,.25)
 }}
 for(let k of roads){
 let [x,z]=pos(k),h=s.one[k]
 if(s.gates[k]){
 let across=roads.has(key(x+1,z))||roads.has(key(x-1,z)),cab=s.gates[k].name==='Pedágio',r=across?Math.PI/2:0
 for(let j of [-1,1]){
  part(0x405263,x+(across?0:j*.44),.27,z+(across?j*.44:0),.041,.5,.041,r)
  part(0x72e69a,x+(across?0:j*.167),.468,z+(across?j*.167:0),.063,.037,.118,r,2)
 }
 part(cab?0x20887f:0x366392,x,.532,z,.97,.105,cab?.25:.11,r)
 if(cab)part(0xf8c568,x+(across?0:.436),.16,z+(across?.436:0),.118,.23,.223,r)
 }
 if(h){
 let [u,v]=pos(h),dx=u-x,dz=v-z,rot=-Math.atan2(dz,dx)
 part(0xffffed,x+dx*.5,.083,z+dz*.5,.38,.012,.045,rot)
 for(let sign of [-1,1])part(0xffffed,x+dx*.61+sign*dz*.052,.084,z+dz*.61-sign*dx*.052,.185,.013,.038,rot+sign*.65)
 }
 if(circle(k)){
 function disc(rad,height,col){
 for(let j=0;j<32;j++){let a=j*Math.PI/16,b=(j+1)*Math.PI/16
 quad([x,height,z],[x+rad*Math.cos(a),height,z+rad*Math.sin(a)],[x+rad*Math.cos(b),height,z+rad*Math.sin(b)],[x,height,z],col)}}
 disc(.426,.048,0x3e454c);disc(.196,.055,0xfff3d0);disc(.167,.063,0x78a452)
 part(0x488c51,x,.15,z,.21,.19,.21,0,3)
 for(let j=0;j<12;j++){let t=j*Math.PI/6;part(0xffde86,x+.38*Math.cos(t),.057,z+.38*Math.sin(t),.015,.01,.08,-t)}
 }}

 stops=[];let lotsSeen=new Set
 for(let k of connected){
 for(let h of neighbors(k))if(['Casa','Loja','Prédio','Escritório','Fábrica','Hospital','Escola','Praça','Universidade','Biblioteca','Centro de pesquisa','Terminal de ônibus','Ponto de ônibus'].includes(s.map[h])){
 let [x,z]=pos(k),[u,v]=pos(h)
 let dx=u-x,dz=v-z
 if(lotsSeen.has(h))continue;lotsSeen.add(h)
 stops.push({k,lot:h,dx,dz})
 }}
 if(signs.length){
 let board=new T.InstancedMesh(signGeo,signMat,signs.length)
 signs.forEach((v,i)=>board.setMatrixAt(i,v));layer.add(board)
 }
 sidewalks(part)
 for(let [k,n] of Object.entries(s.map))if(n==='Estacionamento'&&!s.off[k]){
 let j=neighbors(k).findIndex(t=>roads.has(t)),h=neighbors(k)[j]
 if(!routable.has(h))continue
 let [x,z]=pos(k),[dx,dz]=dirs[j]
 for(let l of [-1,1])for(let m of [-1,1])parking.push({k:h,lot:k+'p'+l+','+m,pub:true,dx:-dx,dz:-dz,end:new V(x+dz*.295*l+dx*.16*m,0,z+dx*.295*l+dz*.16*m)})
 }
 if(ponds.length){let cells=new T.InstancedMesh(cube,biome.water,ponds.length);ponds.forEach((m,i)=>cells.setMatrixAt(i,m));cells.receiveShadow=true;layer.add(cells)}
 if(vertices.length){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3));g.computeVertexNormals()
 let mesh=new T.Mesh(g,pavement);mesh.receiveShadow=true;layer.add(mesh)
 }
 if(s.limit<20)for(let i=-s.limit;i<=s.limit;i++)for(let sign of [-1,1]){
 part(0xffdd85,i,.067,sign*(s.limit+.5),.72,.014,.034,0,2);part(0xffdd85,sign*(s.limit+.5),.067,i,.034,.014,.72,0,2)}
 parts.forEach((list,j)=>{
 if(!list.length)return
 let m=new T.InstancedMesh(j===1?cone:j===3?leaf:j===5?hipRoof:j>=7?poolGeometry:cube,j===8?shadeMat:j===7?poolMaterial:j===2||j===6?glow:matte,list.length)
 list.forEach(([matrix,color,k],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(color));rememberVisual(k,m,i,matrix)})
 m.castShadow=m.receiveShadow=j!==2&&j!==6&&j<7;layer.add(m)
 if(j===3){m.userData.foliage=true;if(size>18)m.geometry=farLeaf}
 if(j===4){windMesh=m;m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage)}
 })
 for(let [n,list] of Object.entries(groups))models[n].traverse(o=>{if(o.isMesh){
 let m=new T.InstancedMesh(o.geometry,o.material,list.length)
 list.forEach(([mat,tint,k],i)=>{let matrix=mat.clone().multiply(o.matrixWorld);m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(tint?0x899296:0xffffff));rememberVisual(k,m,i,matrix)})
 m.castShadow=m.receiveShadow=true;layer.add(m)}})
 r.shadowMap.needsUpdate=true;if(draft)updateDraft()
}
function lighting(){
 headlights.value=night?1:dusk?.63:0
 sun.position.set(...(dusk?[-10,7,-4]:[-8,13,6]))
 sun.color.set(dusk?0xffc18a:0xfff1dd)
 ambient.intensity=dusk?.21:.05
 sky.groundColor.set(night?0x596bb3:dusk?0xffbf99:0xffdebc)
 poolMaterial.opacity=night?.93:.36
 
 sun.intensity=night?.44:dusk?3.15:2.91;sky.intensity=night?.63:dusk?1.43:1.5
 sky.color.set(night?0x849cff:dusk?0xffece8:0xfffaff);scene.fog.color.set(night?0x192948:dusk?0xffc695:0xb6ddeb);scene.background.copy(scene.fog.color)
 $('#light').innerHTML=glyph(auto?'auto':night?'moon':dusk?'dusk':'sun');$('#light').ariaLabel=auto?'Iluminação automática':night?'Noite':dusk?'Entardecer':'Dia';refresh()
}
let footGraph=new Map,parking=[],crossings=new Set,locks=new Map,queued=new Map,incident=null
const controlled=k=>!circle(k)&&s.controls[k]===true
const hasStop=(k,j)=>!circle(k)&&!controlled(k)&&s.stop[k+':'+j]===true
function sidewalks(part){
 footGraph=new Map;parking=[];crossings=new Set()
 function node(k,x,z){
 let id=k+'|'+x+'|'+z
 if(!footGraph.has(id)){let [u,v]=pos(k);footGraph.set(id,{id,k,p:new V(u+x*.426,0,v+z*.426),edges:[]})}
 return footGraph.get(id)
 }
 function join(a,b,cross=null){a.edges.push({node:b,cross});b.edges.push({node:a,cross})}
 for(let k of roads){
 let [x,z]=pos(k),ns=neighbors(k),degree=links[k]?.length||0
 let straight=degree===2&&(roads.has(ns[0])&&roads.has(ns[2])||roads.has(ns[1])&&roads.has(ns[3]))
 for(let j=0;j<4;j++){
 let [dx,dz]=dirs[j],h=ns[j],yes=roads.has(h)
 let one=node(k,dx+dz,dz+dx),two=node(k,dx-dz,dz-dx)
 if(yes&&j<2)for(let side of [-1,1])join(node(k,dx+side*dz,dz+side*dx),node(h,-dx+side*dz,-dz+side*dx))
 if(!yes){
 if(degree===2&&!straight&&!s.grid){
 let sx=roads.has(ns[0])?1:-1,sz=roads.has(ns[1])?1:-1
 let outer=node(k,-sx,-sz)
 outer.p.set(x+sx*(.5-.926/Math.SQRT2),0,z+sz*(.5-.926/Math.SQRT2))
 let endpoint=one===outer?two:one,prev=outer
 for(let l=1;l<5;l++){
 let ang=Math.PI/4+(j%2===0?-1:1)*l*(Math.PI/4-.08)/5
 let mid=node(k,10+j,l)
 mid.p.set(x+sx*(.5-.926*Math.cos(ang)),0,z+sz*(.5-.926*Math.sin(ang)))
 join(prev,mid);prev=mid
 }
 join(prev,endpoint)
 }else if(!(x===-20&&j===2))join(one,two)
 continue
 }
 let marked=degree>2?(s.zebra[k+':'+j]??true):straight&&!!s.zebra[k]&&j<2
 if(marked){
 crossings.add(k);join(one,two,k)
 for(let l=-3;l<=3;l++)part(0xfffbee,x+dx*.426+dz*l*.099,.067,z+dz*.426+dx*l*.099,dx?.098:.052,.006,dz?.098:.052)
 }
 }
 if(straight&&s.map[k]==='Rua com vagas'){
 let horizontal=roads.has(ns[0])
 for(let side of [-1,1]){
 let dx=horizontal?0:side,dz=horizontal?side:0,off=.319
 part(0x636c75,x+dx*off,.047,z+dz*off,horizontal?1:.151,.006,horizontal?.151:1)
 part(0xf4eddd,x+dx*.242,.055,z+dz*.242,horizontal?1:.012,.004,horizontal?.012:1)
 for(let shift of [-.25,.25]){
 let j=horizontal?(shift>0?0:2):(shift>0?1:3)
 if((s.zebra[k]&&j<2)||links[ns[j]]?.length>2)continue
 if(routable.has(k))parking.push({k,lot:k+':'+side+':'+shift,dx,dz,shift})
 for(let sign of [-1,1]){
 let d=shift+sign*.235
 part(0xfff6dc,x+dx*off+(horizontal?d:0),.055,z+dz*off+(horizontal?0:d),dx?.143:.012,.005,dz?.143:.012)
 }
 }
 }
 }
 }
 for(let [a,b,t] of s.spans){
 if(!roads.has(a)||!roads.has(b))continue
 let [x,z]=pos(a),[u,v]=pos(b),dx=Math.sign(u-x),dz=Math.sign(v-z),n=Math.max(Math.abs(u-x),Math.abs(v-z))
 for(let side of [-1,1]){
 let head=node(a,dx+side*dz,dz+side*dx),tail=node(b,-dx+side*dz,-dz+side*dx)
 for(let j=1;j<n;j++){
 let way=node(a,100+j,side)
 way.p.set(x+dx*j+side*dz*.308,elevation(j,n,t==='Ponte'?.23:.91),z+dz*j+side*dx*.308)
 join(head,way);head=way
 }
 join(head,tail)
 }}
 // Keep each destination on the same connected sidewalk network.
 let region=0
 for(let start of footGraph.values()){
 if(start.region)continue
 let queue=[start];start.region=++region
 for(let node of queue)for(let e of node.edges)if(!e.node.region){
 e.node.region=region;queue.push(e.node)
 }
 }
 for(let a of actors)if(a.walk){
 let start=footGraph.get(a.node),old=a.steps?.[0]
 let next=old&&start?.edges.find(e=>e.node.id===old.node.id&&e.cross===old.cross)
 a.steps=next?[next]:[]
 if(!next){a.crossing=null;a.waiting=null}
 }
}
function walkRoute(start,goal){
 let queue=[start],parent=new Map([[start,null]])
 for(let n of queue){
 if(n===goal)break
 for(let e of n.edges)if(!parent.has(e.node)){parent.set(e.node,{prev:n,...e});queue.push(e.node)}
 }
 let seq=[]
 if(parent.has(goal))for(let n=goal;n!==start;n=parent.get(n).prev)seq.push(parent.get(n))
 return seq.reverse()
}
const waves=new Map
function roadWindow(k){
 let began=waves.get(k)
 return began!=null&&time-began>=.75&&time-began<6
}
function walkPerson(a,dt,wanted){
 let g=a.g
 if(!g.visible){
 if(!wanted||!stops.length)return
 let d=stops[(a.i-vehicleLimit)%stops.length]
 a.node=d.k+'|'+(d.dx||1)+'|'+(d.dz||1)
 if(!footGraph.has(a.node))return
 let origin=footGraph.get(a.node).p
 if(actors.some(b=>b.walk&&b.g.visible&&b.g.position.distanceToSquared(origin)<.017))return
 g.position.copy(origin);a.steps=[];a.wait=.08;g.visible=true
 }
 a.legs.forEach(l=>l.rotation.z*=.65);a.arms.forEach(l=>l.rotation.z*=.65)
 if(a.wait>0){a.wait-=dt;return}
 let start=footGraph.get(a.node)
 if(!start){if(!footGraph.size)return
 start=[...footGraph.values()].reduce((x,y)=>x.p.distanceToSquared(g.position)<y.p.distanceToSquared(g.position)?x:y)
 a.node=start.id;g.position.copy(start.p);a.steps=[]}
 if(!a.steps.length){
 if(!wanted&&stops.some(d=>d.k===start.k)){g.visible=false;return}
 let goals=stops.map(d=>footGraph.get(d.k+'|'+(d.dx||-1)+'|'+(d.dz||-1))).filter(n=>n&&n!==start&&n.region===start.region)
 let goal=goals[Math.floor(Math.random()*goals.length)]||start.edges[Math.floor(Math.random()*start.edges.length)]?.node
 if(!goal)return
 a.steps=walkRoute(start,goal)
 if(!a.steps.length){a.wait=1;return}
 }
 let edge=a.steps[0]
 if(edge.cross&&!a.crossing){
 let k=edge.cross
 if(a.waiting!==k){a.waiting=k;a.since=time}
 let signal=links[k]?.length>2&&controlled(k)
 // Allow the group to start during all-red, with time to clear the road.
 if(signal&&(time%11<8||time%11>9.55))return
 if(incident?.k===k||locks.has(k))return
 if(actors.some(b=>!b.walk&&b.g.visible&&b.segment&&(b.segment.next===k||b.k===k&&b.t<.68)))return
 if(!signal){
 if(roadWindow(k)||(!waves.has(k)||time-waves.get(k)>=6)&&time-a.since<1.25&&actors.some(b=>!b.walk&&b.g.visible&&b.path?.[0]===k))return
 if(!waves.has(k)||time-waves.get(k)>=6)waves.set(k,time)
 }
 if(actors.some(b=>b!==a&&b.crossing===k&&b.node===a.node&&b.steps[0]?.node===edge.node&&time-b.started<.29))return
 a.waiting=null;a.crossing=k;a.started=time
 }
 let target=edge.node.p.clone(),dir=target.clone().sub(start.p).normalize()
 let side=edge.cross?.055:.043
 target.x-=dir.z*side;target.z+=dir.x*side
 let delta=target.clone().sub(g.position),len=delta.length()
 if(!edge.cross&&actors.some(b=>b!==a&&b.walk&&b.g.visible&&b.node===a.node&&b.steps[0]?.node===edge.node&&b.g.position.distanceToSquared(g.position)<.018&&b.g.position.distanceToSquared(target)<len*len))return
 let turn=-Math.atan2(delta.z,delta.x)-g.rotation.y
 g.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*13)
 let pace=edge.cross?.69:.53
 if(len<=dt*pace||edge.cross&&len<.077){
 g.position.copy(target);a.node=edge.node.id;a.steps.shift()
 if(edge.cross){a.crossing=null;a.waiting=null}
 if(!a.steps.length)a.wait=.4+Math.random()
 }else g.position.addScaledVector(delta,dt*pace/len)
 let stride=time*10+a.i
 a.legs.forEach((l,j)=>l.rotation.z=Math.sin(stride+j*Math.PI)*.52)
 a.arms.forEach((l,j)=>l.rotation.z=-Math.sin(stride+j*Math.PI)*.55)
 g.position.y+=.0006*Math.sin(stride)
}
function laneFor(a,k){
 let count=laneCount(s.map[k])
 return a.i%count
}
function bumperDistance(a,b){return .277+(a.bus||a.service ? .088:0)+(b.bus||b.service ? .088:0)}
function laneRoom(a,next,dx,dz){
 let p=a.g.position,room=Infinity
 for(let b of actors){
  if(b===a||b.walk||!b.g.visible||b.finish==='park'||b.segment?.park||b.wait>0&&!b.bus&&!b.service)continue
  if(!(b.k===a.k&&b.segment?.next===next||b.k===next&&b.prev===a.k))continue
  let rx=b.g.position.x-p.x,rz=b.g.position.z-p.z,gap=rx*dx+rz*dz
  if(gap<=0||Math.abs(rx*dz-rz*dx)>.11)continue
  room=Math.min(room,gap-bumperDistance(a,b))
 }
 return room
}
function blockedAhead(a,next){
 let [x,z]=pos(a.k),[u,v]=pos(next),dx=u-x,dz=v-z
 if(Math.abs(dx)+Math.abs(dz)!==1)return false
 return laneRoom(a,next,dx,dz)<.002
}
function clearReservations(){
 for(let [k,b] of locks){
  if(!b.g.visible||b.k!==k&&b.segment?.next!==k||b.k===k&&(b.segment?.park||b.wait>0||b.finish))locks.delete(k)
 }
 for(let [k,list] of queued){
  let waiting=list.filter(b=>b.g.visible&&!b.segment&&b.path?.[0]===k&&b.wait<=0&&canDrive(b.k,k)&&traversable(k))
  if(waiting.length)queued.set(k,waiting);else queued.delete(k)
 }
}
function straightAcross(a,k){
 let to=a.path[1]
 if(!to)return false
 let [x,z]=pos(k),[u,v]=pos(a.k)
 return to===key(2*x-u,2*z-v)&&laneCount(s.map[a.k])===laneCount(s.map[to])
}
function enter(a,k,dz,phase){
 if(!crossings.has(k)&&!(links[k]?.length>2))return true
 let junction=links[k]?.length>2,signal=junction&&controlled(k),axis=Number(!!dz)
 if(actors.some(b=>b.walk&&b.g.visible&&(b.crossing===k||(!signal&&!roadWindow(k)&&b.waiting===k&&time-b.since>=1.25))))return false
 if(!junction)return !locks.has(k)
 let list=(queued.get(k)||[]).filter(b=>b.g.visible&&b.path[0]===k&&!b.segment)
 if(!list.includes(a)){
 list.push(a);a.arrived=time;a.axis=axis
 a.mustStop=hasStop(k,neighbors(k).indexOf(a.k))
 a.caution=a.mustStop?.95:circle(k)?.22:.12+Math.random()*.3
 a.roll=Math.random()
 }
 queued.set(k,list)
 if(locks.has(k))return locks.get(k)===a
 if(signal&&phase!==axis)return false
 // Separate straight-through lanes can share a green, turns need a clear box.
 let busy=signal&&actors.some(b=>b!==a&&!b.walk&&b.g.visible&&b.through===k&&(b.segment?.next===k||b.k===k&&(!b.segment||b.t<.6)))
 let ready=list.filter(b=>!blockedAhead(b,k)&&(signal?b.axis===axis:time-b.arrived>=b.caution))
 if(signal)ready.sort((p,q)=>p.arrived-q.arrived);else ready.sort((p,q)=>(p.arrived+(p.mustStop?1:0)+p.caution)-(q.arrived+(q.mustStop?1:0)+q.caution))
 if(signal&&straightAcross(a,k)){
  if(busy&&actors.some(b=>b!==a&&!b.walk&&b.g.visible&&b.through===k&&b.axis!==axis&&(b.segment?.next===k||b.k===k&&(!b.segment||b.t<.6))))return false
  if(ready[0]!==a&&!straightAcross(ready[0]||a,k))return false
  list.splice(list.indexOf(a),1);a.through=k;return true
 }
 if(busy||ready[0]!==a)return false
 if(!signal&&!circle(k)&&!incident){
 let rival=list.find(b=>b!==a&&a.axis!==b.axis)
 if(rival){
 let risk=a.mustStop&&rival.mustStop?.005:a.mustStop||rival.mustStop?.025:.24
 if(a.roll<risk){a.roll=1;rival.roll=1;crash(k);return false}
 }}
 list.splice(list.indexOf(a),1)
 locks.set(k,a);return true
}

const mistCanvas=document.createElement('canvas');mistCanvas.width=mistCanvas.height=96
const ctxMist=mistCanvas.getContext('2d'),mistFade=ctxMist.createRadialGradient(48,48,0,48,48,48)
mistFade.addColorStop(0,'#fff');mistFade.addColorStop(1,'#ffffff00');ctxMist.fillStyle=mistFade;ctxMist.fillRect(0,0,96,96)
const haze=new T.SpriteMaterial({map:new T.CanvasTexture(mistCanvas),transparent:true,opacity:.37,depthWrite:false})
const clouds=Array.from({length:18},(_,j)=>{
 let puff=new T.Sprite(haze);puff.scale.set(3+j%4,1.6+j%3,1);scene.add(puff);return puff
})
const vehicleLimit=48,walkerLimit=76
const actorBatch=new T.InstancedMesh(cube,matte,(vehicleLimit+walkerLimit)*8+150)
actorBatch.castShadow=actorBatch.receiveShadow=true;actorBatch.frustumCulled=false;actorBatch.count=0;scene.add(actorBatch)
const flashBatch=new T.InstancedMesh(cube,glow,32)
flashBatch.frustumCulled=false;flashBatch.count=0;scene.add(flashBatch)
const tires=new T.InstancedMesh(poolGeometry,shadeMat,vehicleLimit+24)
tires.frustumCulled=false;tires.count=0;scene.add(tires)
const beams=new T.InstancedMesh(poolGeometry,poolMaterial,vehicleLimit+24),beamMatrix=new M()
beams.frustumCulled=false;beams.count=0;scene.add(beams)
function drawActors(){
 drawAir()
 tires.count=0
 beams.count=0
 flashBatch.count=0
 for(let batch of vehicleModels.values())batch.count=0
 let j=0
 for(let {g} of actors)if(g.visible){
  g.updateMatrixWorld(true)
  if(g.body){
   g.body.setMatrixAt(g.body.count++,g.matrixWorld)
   beamMatrix.makeScale(.456,1,.222).setPosition(0,.061,0).premultiply(g.matrixWorld)
   tires.setMatrixAt(tires.count++,beamMatrix)
   if(night||dusk){
    beamMatrix.makeScale(.53,1,.21).setPosition(.34,.067,0).premultiply(g.matrixWorld)
    beams.setMatrixAt(beams.count++,beamMatrix)
   }
   for(let o of g.children){flashBatch.setMatrixAt(flashBatch.count,o.matrixWorld);flashBatch.setColorAt(flashBatch.count++,o.material.color)}
   continue
  }
  for(let o of g.children){actorBatch.setMatrixAt(j,o.matrixWorld);actorBatch.setColorAt(j++,o.material.color)}
 }
 for(let batch of vehicleModels.values())if(batch.count)batch.instanceMatrix.needsUpdate=true
 if(tires.count)tires.instanceMatrix.needsUpdate=true
 if(beams.count)beams.instanceMatrix.needsUpdate=true; if(flashBatch.count){flashBatch.instanceMatrix.needsUpdate=true;flashBatch.instanceColor.needsUpdate=true}
 actorBatch.count=j;actorBatch.instanceMatrix.needsUpdate=true;if(actorBatch.instanceColor)actorBatch.instanceColor.needsUpdate=true
}
let actors=[],traffic={}
for(let i=0;i<vehicleLimit+walkerLimit;i++){
 let g=new T.Group,walk=i>=vehicleLimit,bus=!walk&&i>=vehicleLimit-2
 let color=[0x902e2a,0x74868c,0xe0dfda,0xaba59a,0x273845][i%5],legs=[],arms=[]
 if(!walk){
 g.body=vehicleModel(bus?'bus':['sedan','hatch','suv'][i%3],bus?0xffffff:color)
 }else{
 box(g,color,.048,.073,.057,0,.137,0);box(g,0xe5ad7d,.052,.05,.05,0,.198,0);box(g,0x493326,.055,.019,.055,0,.224,0)
 for(let q of [-1,1])arms.push(box(g,color,.023,.071,.019,0,.129,q*.039))
 box(g,i%2?0x56322a:0x352828,-.001+.064,.022,.065,0,.224,0)
 for(let q of [-1,1])legs.push(box(g,0x33445a,.022,.063,.02,0,.075,q*.016))
 }
 g.visible=false;actors.push({g,walk,legs,arms,bus,t:0,i})
}
for(let service of ['Aterro','Polícia','Bombeiros'])for(let slot=0;slot<(service==='Polícia'?5:4);slot++){
 let g=new T.Group,police=service==='Polícia',trash=service==='Aterro',color=police?0x1b4881:trash?0x208855:0xd43828,L=police?.285:.405
 g.body=vehicleModel(police?'police':trash?'garbage':'fire')
 let beacon=trash?null:lightbar(g,police?-.007:.143,police?.214:.242)
 g.visible=false
 let unit={g,service,slot,beacon,i:actors.length,walk:false,bus:false,path:[],t:0}
 actors.push(unit);cityUnits.push(unit)
}
const fleetLoads=[]
for(let i=0;i<6;i++){
 let g=new T.Group
 g.body=vehicleModel('cargo',0x328690);g.visible=false
 let unit={g,service:'Carga',i:actors.length,walk:false,bus:false,path:[],t:0}
 actors.push(unit);cityUnits.push(unit)
}
const warning=box(scene,0xff3412,.18,.22,.18,0,0,0);warning.visible=false
const lines=new T.InstancedMesh(cube,glow,7000)
lines.frustumCulled=false;scene.add(lines)
let signals=new T.InstancedMesh(new T.SphereGeometry(1,8,6),glow,22000);signals.frustumCulled=false;scene.add(signals)
function move(dt){
 haze.color.set(night?0x869cab:0xfff9ed)
 clouds.forEach((p,j)=>p.position.set(-26.6+Math.sin(j*6.9+time*.07),1.7+j%4*.52+Math.sin(time*.18+j)*.16,(j-8.5)*.52))
 const clock=time%11,phase=clock<3?0:clock>=4&&clock<7?1:2,rush=elapsed>2&&elapsed<4||elapsed>6
 let nextFrame=Math.floor(clock*2);if(signalFrame!==nextFrame){signalFrame=nextFrame
 signals.count=lights.length;lines.count=lights.length/3
 lights.forEach(([x,y,z,axis,q,dx,dz,cx,cz,bar],i)=>{
 let yellow=axis===0?clock>=3&&clock<3.5:clock>=7&&clock<7.5
 let active=phase===axis?2:yellow?1:0
 let color=active===q?[0xff3828,0xffba24,0x16fc88][q]:0x38424b
 signals.setMatrixAt(i,new M().makeScale(dx?.021:.041,.041,dz?.021:.041).setPosition(x,y,z))
 signals.setColorAt(i,new T.Color(color))
 if(q===active){
 let index=Math.floor(i/3)
 lines.setMatrixAt(index,new M().makeScale(dx?.036:bar,.009,dx?bar:.036).setPosition(cx,.074,cz));lines.setColorAt(index,new T.Color(color))
 }
 })
 lines.instanceMatrix.needsUpdate=true;if(lines.instanceColor)lines.instanceColor.needsUpdate=true;signals.instanceMatrix.needsUpdate=true;if(signals.instanceColor)signals.instanceColor.needsUpdate=true
 }
 if(incident&&incident.until<=time)incident=null
 warning.visible=!!incident
 if(incident){let [x,z]=pos(incident.k);warning.position.set(x,.35+.05*Math.sin(time*8),z)}
 traffic={}
 if(dt<=0)return
 clearReservations();airStep(dt);rescue(dt);scheduleUnits()
 let ready=mode!=='zero'||connected.has('-5,0')
 let demand=Math.min(vehicleLimit-2,ready?Math.max(1,1+Math.floor(stats.pop/11)+(rush&&stats.pop>3?2:0)-(transit.stops.length?2:0)):0)
 let people=Math.min(walkerLimit,stats.pop,Math.ceil(6+stats.pop/8))
 let destinations=stops.filter(d=>mode!=='zero'||pos(d.k)[0]>=-5)
 let mayEnter=time>=nextEntry
 for(let a of actors){
 let {walk,g,i}=a
 let publicBus=a.bus&&transit.stops.length>1&&!!transit.terminal;let wanted=walk?i-vehicleLimit<people:publicBus||(!a.bus&&i<demand)
 if(walk){walkPerson(a,dt,wanted);continue}
 if(a.service){
  if(serviceStop(a,dt))continue
  if(a.beacon)a.beacon.forEach((o,i)=>o.material.color.set((a.event||time%4<.45)&&Math.floor(time*8)%2===i?(i?0x35baff:0xff2430):(i?0x10375e:0x711622)))
 }
 if(!g.visible){
 if(!wanted)continue
 if(publicBus){
 let k=transit.stops[0]
 if(actors.some(b=>b!==a&&!b.walk&&b.g.visible&&b.k===k))continue
 let [x,z]=pos(k);a.k=k;g.position.copy(garage(transit.terminal,k))
 a.dock={from:g.position.clone(),to:new V(x,0,z),t:0};a.speed=0;a.retryTrip=false;a.trip=0;a.path=[];a.wait=0;a.segment=null;a.dest=null;a.finish=null;a.prev=null;a.stopIndex=0;a.goal=null;g.visible=true
 }else{
 if(!mayEnter||actors.some(b=>!b.walk&&b.g.visible&&b.k==="-24,0"))continue
 mayEnter=false;nextEntry=time+Math.max(.65,2.2-stats.pop*.004);a.k='-24,0';g.position.set(-24,0,.022+(a.i%2+.5)*.179);a.wait=0
 a.dest=null;a.trip=0;a.segment=null;a.path=[];a.prev=null;a.retryTrip=false;a.speed=0;g.visible=true
 }}
 if(a.bus&&a.dock){if(dockStep(g,a.dock,dt))a.dock=null;continue}
 if(!walk)traffic[a.k]=(traffic[a.k]||0)+1
 if(a.wait>0){a.speed=0;a.wait-=dt;continue}
 if(!a.segment){
 if(a.finish){
 if(a.finish==='exit'){g.visible=false;a.finish=null;continue}
 a.wait=7+Math.random()*9
 a.finish=null;a.trip++;continue
 }
 if(a.service&&!a.path.length)continue
 if(!a.path.length&&publicBus){
 if(!transit.stops.includes(a.goal)||a.k===a.goal){
 let index=transit.stops.indexOf(a.k);a.stopIndex=(index+1)%transit.stops.length
 a.goal=transit.stops[a.stopIndex]
 }
 a.dest=null;a.path=route(a.k,a.goal,null,1)
 if(!a.path.length){a.goal=null;a.wait=.6;continue}
 }
 if(!a.path.length&&a.goal&&a.goal!==a.k&&a.retryTrip){
  if(!traversable(a.goal)&&!closures.has(a.goal)){a.dest=null;a.goal='-24,0'}
  if(a.dest&&!parking.some(d=>d.lot===a.dest.lot)){a.dest=null;a.goal='-24,0'}
  a.path=route(a.k,a.goal)
  if(!a.path.length){a.wait=.7;continue}
  a.retryTrip=false
 }
 if(!a.path.length){
 let leave=!wanted||(!walk&&a.trip>=3)||!destinations.length
 let options=parking.filter(d=>d.k!==a.k&&(walk||!actors.some(b=>b!==a&&!b.walk&&b.g.visible&&b.dest?.lot===d.lot)))
 let pool=options.filter(d=>d.pub);if(!pool.length||Math.random()<.32)pool=options;let target=a.trip===0&&Math.random()<.56?pool[Math.floor(Math.random()*pool.length)]:null
 if(leave){a.goal='-24,0';a.dest=null}
 else if(target&&!a.bus){a.dest=target;a.goal=target.k}
 else{
 let candidates=[...routable].filter(k=>k!==a.k&&(mode!=='zero'||pos(k)[0]>=-5))
 a.goal=candidates[Math.floor(Math.random()*candidates.length)]||'-24,0';a.dest=null
 if(a.trip>=2)a.goal='-24,0'
 }
 a.path=route(a.k,a.goal)
 if(a.dest&&a.path.length){
 let [px,pz]=pos(a.path.at(-2)||a.k),[qx,qz]=pos(a.goal)
 let correct=parking.find(d=>d.k===a.goal&&d.dx===pz-qz&&d.dz===qx-px&&!actors.some(b=>b!==a&&b.g.visible&&b.dest?.lot===d.lot))
 a.dest=a.dest.pub?a.dest:correct||null
 }
 if(!a.path.length&&a.k===a.goal){if(a.k==='-24,0')a.finish='exit';else a.trip++;continue}
 if(!a.path.length&&a.k!==a.goal&&connected.has(a.k)){
 a.dest=null;a.trip=2;let escape=adjacent(a.k).find(b=>canDrive(a.k,b)&&routable.has(b))
 if(!escape)continue
 a.path=[escape]
 }
 if(!a.path.length&&a.k!==a.goal){
 if(s.sites.length)continue
 // Stay at the last reachable point until a legal connection exists.
 a.wait=.8;continue
 }
 }
 let next=a.path[0]
 if(next&&(!traversable(next)||!canDrive(a.k,next)||!adjacent(a.k).includes(next))){a.path=[];a.speed=0;if(a.service)serviceRoute(a);else {a.retryTrip=!publicBus;a.wait=.35}continue}
 let [x,z]=pos(a.k),end,control,bend=null,orbit=null
 if(next){
 let [u,v]=pos(next),dx=u-x,dz=v-z,dist=Math.hypot(dx,dz)||1
 dx/=dist;dz/=dist
 if(blockedAhead(a,next)){a.speed=0;continue}
 if(incident?.k===next||!enter(a,next,dz,phase)){
 a.speed=0
 // A car waiting for a second junction must not reserve both indefinitely.
 if(locks.get(a.k)===a&&locks.has(next)&&locks.get(next)!==a){
  let other=locks.get(next)
  if(!other.segment&&other.path?.[0]===a.k){
   let bypass=adjacent(a.k).find(q=>q!==next&&q!==a.prev&&canDrive(a.k,q)&&traversable(q)&&!locks.has(q)&&!blockedAhead(a,q))
   if(bypass&&!a.service){let tail=route(bypass,a.goal);if(tail.length||bypass===a.goal){a.path=[bypass,...tail];continue}}
  }
 }
 continue
 }
 let approach=links[next]?.length>=3||crossings.has(next)
 let count=dist===1||next.endsWith(',0')&&u< -20?laneCount(approach?s.map[a.k]:u< -20?'Avenida':s.map[next]):1
 let lane=a.bag?count-1:a.i%count,offset=count===1?.152:.022+(lane+.5)*((count===3?.42:.38)-.022)/count
 a.lane=lane
 if((a.service||publicBus)&&next===a.goal&&!a.returning&&!circle(next))offset=count===1?.315:count===2?.377:.401
 end=new V(u-dz*offset,0,v+dx*offset)
 control=new V(x-dz*offset,0,z+dx*offset)
 let after=a.path[1]
 if(circle(next)&&!s.spans.some(l=>l.slice(0,2).includes(next))){
 let [px,pz]=pos(after||a.k),bx=px-u,bz=pz-v,D=Math.hypot(bx,bz)||1
 bx/=D;bz/=D
 let start=Math.atan2(-dz*.26+dx*.152,-dx*.26-dz*.152)
 let stop=Math.atan2(bz*.26+bx*.152,bx*.26-bz*.152)
 let sweep=(start-stop+Math.PI*2)%(Math.PI*2)
 orbit={u,v,start,sweep}
 end.set(u+Math.cos(stop)*.301,0,v+Math.sin(stop)*.301)
 }
 if(!s.grid&&after&&dist===1&&links[next]?.length===2&&links[next].includes(after)){
 let [p,q]=pos(after),bx=p-u,bz=q-v
 if(bx*dx+bz*dz===0){
 end=new V(u+bx*.5-bz*offset,0,v+bz*.5+bx*offset)
 control=new V(u-dz*offset-bz*offset,0,v+dx*offset+bx*offset)
 bend={dx,dz,bx,bz,u,v,offset}
 }
 }
 if(!bend&&a.prev===next)control.add(new V(-dx*.58,0,-dz*.58))
 else control.lerp(end,.32)
 // Finish the approach with the front bumper just before the stop bar.
 if(after&&!bend&&!orbit&&dist===1&&links[after]?.length>2&&links[next]?.length<=2){
  let [rx,rz]=pos(after)
  if(rx-u===dx&&rz-v===dz){
   let advance=a.bus?.18:.275
   end.x+=dx*advance;end.z+=dz*advance
  }
 }
 if(!orbit&&!bend&&dist===1&&a.prev!==next){
  let from=g.position
  if(Math.abs((end.x-from.x)*dz-(end.z-from.z)*dx)<.025)control.copy(from).lerp(end,.5)
 }
 }else continue
 let over=s.spans.find(([u,v])=>u===a.k&&v===next||u===next&&v===a.k)
 let span=over?{n:Math.max(...pos(next).map((p,j)=>Math.abs(p-pos(a.k)[j]))),h:over[2]==='Ponte'?.23:.91}:null
 a.segment={end,control,from:g.position.clone(),next,bend,span,orbit};a.t=0
 }
 let m=a.segment
 g.scale.z=T.MathUtils.lerp(g.scale.z,laneCount(s.map[a.k])===3||laneCount(s.map[m.next])===3?.82:1,.25)
 let speed=m.park?.58:a.service?(a.event?(a.fast?2.28:1.68):a.bag?1.05:1.28):s.map[a.k]==='Terra'?.78:pos(a.k)[0]<-8?2.6:a.bus?1.05:1.39
 let stopping=m.park||a.path.length===1&&(a.service||publicBus||a.dest)
 let remaining=(1-a.t)*Math.max(.23,m.from.distanceTo(m.end))
 let limit=stopping?Math.min(speed,Math.sqrt(4.5*remaining)):speed
 a.speed=Math.min(limit,(a.speed??0)+dt*(a.service?1.7:2.1))
 let step=dt*a.speed/(m.orbit?1+m.orbit.sweep*.31:Math.max(.23,m.from.distanceTo(m.end)))
 if(locks.get(a.k)===a&&a.t>.60)locks.delete(a.k)
 if(!m.park&&!m.bend&&!m.orbit&&!m.span){
 let [x,z]=pos(a.k),[u,v]=pos(m.next),dx=u-x,dz=v-z
 if(Math.abs(dx)+Math.abs(dz)===1){
  let room=laneRoom(a,m.next,dx,dz)
  if(Number.isFinite(room)){
   let maxRate=2*Math.max(Math.abs((m.control.x-m.from.x)*dx+(m.control.z-m.from.z)*dz),Math.abs((m.end.x-m.control.x)*dx+(m.end.z-m.control.z)*dz),.01)
   step=Math.min(step,Math.max(0,room/maxRate))
  }
 }
 if(step<.0001){a.speed=0;continue}
 }
 let prior=a.t
 a.t=Math.min(1,a.t+step)
 let t=a.t,last=g.position.clone()
 if(m.orbit){
 let {u,v,start,sweep}=m.orbit,t0=.75/(.75+.301*sweep)
 let angle=start-sweep*Math.max(0,(t-t0)/(1-t0))
 let goal=new V(u+Math.cos(angle)*.301,0,v+Math.sin(angle)*.301)
 g.position.lerpVectors(m.from,goal,Math.min(1,t/t0))
 }else if(m.bend){
 let {dx,dz,bx,bz,u,v,offset}=m.bend
 let radius=.5-(dx*bz-dz*bx)*offset,cx=u-dx*.5+bx*.5,cz=v-dz*.5+bz*.5
 let start=new V(cx-bx*radius,0,cz-bz*radius)
 let l=start.distanceTo(m.from),t0=l/(l+radius*Math.PI/2)
 if(t<t0)g.position.lerpVectors(m.from,start,t/t0)
 else{let angle=(t-t0)/(1-t0)*Math.PI/2;g.position.set(cx+radius*(dx*Math.sin(angle)-bx*Math.cos(angle)),0,cz+radius*(dz*Math.sin(angle)-bz*Math.cos(angle)))}
 }else g.position.copy(m.from).multiplyScalar((1-t)**2).addScaledVector(m.control,2*t*(1-t)).addScaledVector(m.end,t*t)
 if(m.span){g.position.lerpVectors(m.from,m.end,t);g.position.y=elevation(t*m.span.n,m.span.n,m.span.h)}
 // Bound travel along curves as well as straight segments. Carry the
 // unfinished distance over to the next tick instead of snapping to the end.
 let distance=g.position.distanceTo(last),budget=dt*a.speed
 if(distance>budget+.00001){
  let fraction=budget/distance
  g.position.lerpVectors(last,g.position.clone(),fraction)
  a.t=t=prior+(t-prior)*fraction
 }
 let vx=g.position.x-last.x,vz=g.position.z-last.z
 if(Math.abs(vx)+Math.abs(vz)>.00001)g.rotation.y=-Math.atan2(vz,vx)
 if(walk)a.legs.forEach((l,j)=>l.rotation.z=Math.sin(time*11+i+j*Math.PI)*.55)
 if(t>=1){
 if(stopping)a.speed=0
 a.segment=null
 if(m.park){if(a.dest.pub||s.map[a.k]==='Rua com vagas')s.ec.fees.Rotativo=(s.ec.fees.Rotativo||0)+1;g.rotation.y=-Math.atan2(-a.dest.dx,a.dest.dz);a.finish='park';continue}
 if(locks.get(a.k)===a)locks.delete(a.k)
 if(a.service)a.progressAt=time
 if(a.through===a.k)a.through=null;a.prev=a.k;a.k=m.next;a.path.shift()
 if((!a.service||a.service==='Carga')&&s.gates[a.k]){collect(s,a,a.k,a.service==='Carga'?2:a.bus?1:0);if(s.gates[a.k].name==='Pedágio')a.wait=.48}
 if(!a.path.length){
 if(a.service)continue
 if(a.k==='-24,0'){a.finish='exit';continue}
 if(publicBus&&transit.stops.includes(a.k)){
 let board=Math.min(12,(stats.pop?Math.max(1,Math.floor(stats.pop/8)):0),Math.max(0,stats.pop-s.ridesToday));s.ridesToday+=board
 board=Math.floor(board*factor(s,'Mobilidade'));s.passengers+=board;s.fares+=board*2;a.wait=1.7;a.goal=null;continue
 }
 if(a.dest&&a.dest.k===a.k&&parking.some(d=>d.lot===a.dest.lot)){
 let d=a.dest,end=point(d,.319);end.x+=d.dx?0:d.shift;end.z+=d.dx?d.shift:0
 let control=g.position.clone().lerp(end,.7)
 control=end.clone();control.x-=d.dz*.15;control.z+=d.dx*.15
 if(d.pub){end=d.end;control=g.position.clone().lerp(end,.4)}
 a.segment={from:g.position.clone(),control,end,park:true};a.t=0
 }else a.trip++
 }
 }
 }
 // Keep walkers apart at turns, on converging paths and while waiting.
 let crowd=actors.filter(a=>a.walk&&a.g.visible)
 for(let pass=0;pass<12;pass++){
 let changed=false
 for(let i=0;i<crowd.length;i++)for(let j=0;j<i;j++){
 let a=crowd[i],b=crowd[j],p=a.g.position,q=b.g.position
 if(Math.abs(p.y-q.y)>.16)continue
 let dx=p.x-q.x,dz=p.z-q.z,d2=dx*dx+dz*dz
 if(d2>=.010404)continue
 let d=Math.sqrt(d2),gap=.102-d
 if(d<.00001){dx=i%2?1:-1;dz=0;d=1}
 let w=!!a.crossing===!!b.crossing?.5:a.crossing?.05:.95
 p.x+=dx/d*gap*w;p.z+=dz/d*gap*w
 q.x-=dx/d*gap*(1-w);q.z-=dz/d*gap*(1-w)
 changed=true
 }
 if(!changed)break
 }
}
let nextEntry=0
function resetActors(){fleetLoads.length=0;unitClock=0;clearedBags.clear();wasteCursor=0;for(let a of cityUnits)retire(a);debris=[];waves.clear();ambulance.visible=false;dispatchAfter=0;locks.clear();queued.clear();incident=null;nextEntry=0;for(let a of actors){a.paidUntil=0;a.dock=null;a.speed=0;a.retryTrip=false;a.g.visible=false;a.through=null;a.crossing=null;a.waiting=null;a.finish=null;a.dest=null;a.segment=null;a.path=[]}}
function point(d,offset){let [x,z]=pos(d.k);return new V(x+d.dx*offset,0,z+d.dz*offset)}
function traversable(k){let [x,z]=pos(k);return connected.has(k)||x<-20&&x>=-24&&z===0}
function rebuildTransit(){
 let terminals=Object.keys(s.map).filter(k=>!s.off[k]&&s.map[k]==='Terminal de ônibus'&&frontage(k).length)
 let terminal=terminals[0],stops=[]
 if(terminal){
 let root=frontage(terminal)[0];stops=[root]
 let candidates=Object.keys(s.map).filter(k=>!s.off[k]&&s.map[k]==='Ponto de ônibus').map(k=>frontage(k)[0]).filter(k=>k&&k!==root&&route(root,k).length&&route(k,root).length)
 while(candidates.length&&stops.length<12){
 let last=stops.at(-1);let [x,z]=pos(last);candidates.sort((a,b)=>{let [u,v]=pos(a),[m,n]=pos(b);return Math.abs(u-x)+Math.abs(v-z)-Math.abs(m-x)-Math.abs(n-z)})
 let dest=candidates.shift();if(!stops.includes(dest))stops.push(dest)
 }
 }
 transit={terminal,stops:stops.length>=2?stops:[]}
}
function route(from,to,avoidFirst=null,category=0){
 if(Object.keys(s.gates).length)return routed(from,to,adjacent,(k,h)=>traversable(h)&&canDrive(k,h),h=>s.gates[h]?s.ec.tariff[category]*.52:0,avoidFirst)

 let q=[from],prev=new Map([[from,null]])
 for(let k of q){
 if(k===to)break
 for(let h of adjacent(k))if(!(k===from&&h===avoidFirst)&&!prev.has(h)&&traversable(h)&&canDrive(k,h)){prev.set(h,k);q.push(h)}
 }
 if(!prev.has(to))return []
 let result=[]
 for(let k=to;k!==from;k=prev.get(k))result.push(k)
 return result.reverse()
}
function guide(){
 if(founding())return
 let text=!connected.has('-5,0')?'Vias → Terra · Arraste da seta amarela para o terreno':!stats.cap?'Crie uma zona residencial junto à rua':!stats.jobs?'Crie zonas comerciais ou industriais':'Aguarde os primeiros moradores'
 tip(text)
}
let fade
const p=$('#panel'),tip=t=>{let el=$('#tip');el.textContent=t;el.style.opacity=1;clearTimeout(fade);fade=setTimeout(()=>el.style.opacity=0,4200)},unlocks={...unlock,Prédio:12,Fábrica:8,Escritório:24,Empresarial:24,Industrial:8}
import thumbs from './thumbs.json'
const chosen={},symbols={'Interdição':'M3 20h18M7 19l4-16h2l4 16M9 11h6M8 15h8',Faixa:'M3 5v14m4-14v14m5-14v14m5-14v14m4-14v14',Semáforo:'M7 2h10v20H7zM12 6h.1M12 12h.1M12 18h.1',PARE:'M8 2h8l6 6v8l-6 6H8l-6-6V8zM8 12h8','Sem sinalização':'M6 6l12 12M6 18L18 6',Nomear:'M3 20l6-16 6 16M5 15h8M17 10h4v10h-4v-5h4','Mão única':'M3 12h18m-7-7 7 7-7 7',Rotatória:'M20 9A8 8 0 1 0 20 16M20 4v5h-5',Ponte:'M2 17h20M5 21V5m14 16V5M5 6q7 16 14 0',Viaduto:'M2 6h20M5 6v14M19 6v14M2 15h20',Rio:'M2 8q5-5 10 0t10 0M2 16q5-5 10 0t10 0',Lago:'M2 12a10 6 0 1 0 20 0 10 6 0 1 0-20 0'}
const menus={Infraestrutura:Object.keys(utilities),Vias:['Terra','Rua','Rua com vagas','Avenida','Avenida 3×3','Faixa','Semáforo','PARE','Sem sinalização','Nomear'],Construir:['Banco','Praça','Bosque',...Object.keys(services)],Zonas:Object.keys(zones)}
$('#found').onclick=()=>{close();select('Prefeitura','Construir')}
$('#cancel').onclick=()=>select('Mover')
function activeBar(){
 $('#cancel').hidden=tool==='Mover';$('#cancel').innerHTML=glyph('close')+'<span></span>';$('#cancel span').textContent=tool
 for(let b of $('footer').children)b.classList.toggle('on',b.title===(panel||current)||b.title==='Mais'&&['Expandir','Demolir','Gestão','Redes','População'].includes(panel||current))
}
function close(){panel='';p.style.display='none';activeBar()}
function select(t,group=t){
 if(draft)cancelDraft()
 if(founding()&&t!=='Prefeitura'&&t!=='Mover'){close();return tip('Escolha o terreno da Prefeitura primeiro')}
 if(!free()&&s.best<(unlocks[t]||0)&&!zones[t])return tip('Requer '+unlocks[t]+' habitantes')
 if(panel&&tool===t&&t!=='Mover'){t='Mover';group='Mover'}
 clearPreview();
 close();tool=t;current=group
 $('#found').textContent=t==='Prefeitura'?'Prefeitura grátis · Toque em um lote livre':'Selecionar a Prefeitura · Grátis'
 activeBar()
 if(services[t]||utilities[t])showCoverage(t,null)
 if(recipes[t]&&!recipes[t][0])deposits(t)
 if(founding())return
 tip(instructions[t]|| (t==='Faixa'?'Toque na rua ou no braço de um cruzamento para alternar a faixa':t==='Semáforo'?'Toque num cruzamento para instalar ou retirar o semáforo':services[t]?t+' · Atendimento municipal · '+money(services[t].cost)+'/dia':t==='Mover'?'Dois dedos movem a câmera com qualquer ferramenta':t==='Nomear'?'Toque em uma via para dar um nome':t+' · '+(t==='Demolir'?'Toque para remover':(free()?'Livre':money(costs[t])+' por lote')+' · Toque ou arraste')))
}
function commit(){dispatchAfter=0;hideCoverage();refresh();update();save();if(services[tool]||utilities[tool])showCoverage(tool,null);if(recipes[tool]&&!recipes[tool][0])deposits(tool)}
function undo(){
 if(draft)return cancelDraft()
 let item=history.at(-1)
 if(item?.old?.some(([k])=>s.banks[k]?.loan))return tip('Quite o empréstimo antes de desfazer o banco')
 if(item?.founded){s.founding=true;select("Prefeitura","Construir")}
 if(item?.site)s.sites=s.sites.filter(t=>t.id!==item.site)
 history.pop();if(!item)return tip('Nenhuma obra recente para desfazer')
 if(item.signs){Object.assign(s,item.signs);commit();return tip('Sinalização restaurada')}
 if(customUndo(item)){commit();return tip('Obra desfeita')}
 if(item.restore)Object.assign(s,item.restore)
 if(item.sign){let {field,id,old}=item.sign;if(old===undefined)delete s[field][id];else s[field][id]=old;commit();return tip('Sinalização restaurada')}
 if(item.meta)for(let [k,h] of item.meta){for(let [field,id,val] of h)if(val!==undefined)s[field][id]=val}
 for(let [k,v] of item.old){if(v==='Banco')s.banks[k]=item.removedBanks[k];else delete s.banks[k];if(!item.restore?.plots){delete s.works[k];delete s.grown[k];delete s.plots[k]};if(v)s.map[k]=v;else delete s.map[k]}
 s.coins+=item.price;commit();tip('Obra desfeita')
}
const uiPaths={
 close:'M6 6l12 12M18 6 6 18',back:'M15 18l-6-6 6-6',next:'M9 18l6-6-6-6',check:'M4 12l5 5L20 6',menu:'M4 6h16M4 12h16M4 18h16',coin:'M3 6h18v12H3zM7 9h.01M17 15h.01M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',user:'M20 21v-2a8 8 0 0 0-16 0v2M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8',sun:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19',moon:'M21 14a9 9 0 0 1-11-11 9 9 0 1 0 11 11z',dusk:'M3 17h18M7 14a5 5 0 0 1 10 0M12 3v3M4 8l2 2m12 0 2-2',auto:'M20 8a8 8 0 0 0-14-3L3 8m0-5v5h5m-4 8a8 8 0 0 0 14 3l3-3m0 5v-5h-5',plus:'M5 12h14M12 5v14',minus:'M5 12h14',rotate:'M20 12a8 8 0 1 1-3-6l3 3m0-6v6h-6',tilt:'M3 19l17-14v14zM3 5h17',home:'M3 11l9-8 9 8M5 10v11h14V10',undo:'M9 4l-6 6 6 6M3 10h11a7 7 0 0 1 7 7',money:'M3 6h18v12H3zM12 9v6m-2-5h3m-3 4h3',chart:'M3 3v18h18M7 16v-4m5 4V8m5 8V5',bank:'M2 8l10-5 10 5M3 9h18M5 10v9m7-9v9m7-9v9M2 21h20',shield:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM9 12l2 2 4-4',heart:'M3 10h4l2-4 4 11 2-7h6M12 21S2 15 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 7-10 13-10 13z',bus:'M5 17V5q0-2 7-2t7 2v12zM5 11h14M7 17v3m10-3v3M8 14h.1m8 0h.1',book:'M3 5h7l2 2 2-2h7v15h-7l-2 1-2-1H3zM12 7v14',factory:'M3 21V10l6 4V8l6 5V4h4l2 17zM6 18h2m4 0h2m3 0h2',box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10',network:'M12 2v10M6 6h12M12 12l-7 8m7-8 7 8M3 20h4m10 0h4',bolt:'M13 2 4 14h7l-1 8 10-12h-7z',water:'M12 2C8 8 4 11 4 15a8 8 0 0 0 16 0c0-4-4-7-8-13z',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',settings:'M4 7h16M4 17h16M8 4v6m8 4v6',expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',save:'M4 3h13l3 3v15H4zM8 3v7h8V3M8 21v-7h8v7',import:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',export:'M12 16V3m-5 5 5-5 5 5M3 16v5h18v-5',edit:'M4 20l4-1L20 7l-4-4L4 15zM14 5l4 4',warning:'M12 3l10 18H2zM12 9v5m0 3h.01',flag:'M5 22V3h14l-3 5 3 5H5',move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4',audio:'M3 9h4l5-5v16l-5-5H3zM16 8q5 4 0 8m3-11q7 7 0 14',lock:'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4',grid:'M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18',road:'M7 3 3 21M17 3l4 18M12 3v4m0 3v4m0 3v4',zone:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'
}
function glyph(name){return icon(uiPaths[name]||uiPaths.next)}
function iconFor(t){
 if(t==='População'||t==='Demografia')return 'user';if(t==='Menu')return 'settings';if(t==='Urbanismo')return 'zone';if(t==='Redes')return 'network';const groups={money:/Finanças|Receita|aplicar alíquotas|Tributos|Tarifa|Preço|quitar|crédito/i,bank:/Banco|empréstim|renegoci|financiamento/i,chart:/Gestão|Demanda|Estatística|Mercado|Histórico/i,shield:/Segurança|Polícia|Bombeiro|incêndio/i,heart:/Socorro|Hospital|Saúde/i,bus:/Transporte|Terminal|passageiro|ônibus/i,book:/Ciência|Educação|universidade|pesquisa|Biblioteca/i,factory:/Produção|Empresas|Indústria/i,box:/Estoque|Logística/i,network:/Redes|cobertura|Infraestrutura/i,road:/Rodovia|Pedágio|via|trânsito/i,settings:/Orçamento|Configuração|Suspender|Reativar/i,expand:/Expandir|Ampliar/i,trash:/Demolir|Excluir|Recomeçar/i,undo:/Desfazer/i,save:/Salvar/i,export:/Exportar/i,import:/Importar/i,edit:/Nomear|Renomear/i,move:/Mover|girar/i,flag:/Meta/i,zone:/Zonear|Zonas/i,home:/Construir/i}
 return Object.keys(groups).find(k=>groups[k].test(t))||'next'
}
const uiModal=$('#uiModal')
function modalAsk(message,{title='Confirmar operação',action='Confirmar',danger=false,value,notice=false}={}){
 if(uiModal.open)return Promise.resolve(false)
 return new Promise(resolve=>{
  const input=$('#uiInput'),cancel=$('#uiNo'),yes=$('#uiYes')
  $('#uiTitle').textContent=title;$('#uiMessage').textContent=message
  $('#uiMark').innerHTML=glyph(danger?'warning':value!==undefined?'edit':notice?'warning':'check')
  uiModal.classList.toggle('danger',danger)
  input.hidden=value===undefined;input.value=value??'';cancel.hidden=notice;yes.textContent=notice?'Entendi':action
  let answer=false
  uiModal.onclose=()=>{resolve(answer);uiModal.onclose=null}
  uiModal.oncancel=()=>{answer=false}
  yes.onclick=()=>{answer=value===undefined?true:input.value;uiModal.close()}
  cancel.onclick=()=>uiModal.close()
  input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();yes.click()}}
  uiModal.showModal();(input.hidden?(notice?yes:cancel):input).focus()
 })
}
function confirmUI(question,options={}){return modalAsk(question,options)}
function promptUI(title,value){return modalAsk('Informe o novo nome.',{title,value,action:'Salvar'})}
const panelParents={'Finanças':'Gestão','Tributos':'Gestão','Orçamento':'Gestão','Empresas':'Gestão','Mercado':'Gestão','Produção':'Gestão','Rodovias':'Gestão','Metas':'Gestão','Segurança':'Gestão','Urbanismo':'Gestão','Ciência':'Gestão','Transporte público':'Gestão','Bancos':'Gestão','Socorro':'Gestão','População':'Gestão','Redes':'Gestão','Gestão':'Mais','Expandir':'Mais','Menu':'Mais','Infraestrutura':'Construir','Cor do banco':'Construir'}
function openPanel(name){
 if(draft)cancelDraft()
 if(founding()&&['Construir','Vias','Mais','Zonas','Expandir','Bancos','Infraestrutura','Gestão','Redes'].includes(name)){close();select('Prefeitura','Construir');return tip('Primeiro, escolha o terreno da sede')}
 if(panel!==name){clearTimeout(fade);$('#tip').style.opacity=0}
 let priorScroll=panel===name?p.scrollTop:0;panel=name;p.dataset.view=name;activeBar();p.style.display='block';p.innerHTML=''
 let head=document.createElement('div');head.className='panelHead'
 let heading=document.createElement('h3');heading.textContent=name
 if(panelParents[name]){let back=document.createElement('button');back.className='panelBack';back.ariaLabel='Voltar';back.innerHTML=glyph('back');back.onclick=()=>openPanel(panelParents[name]);head.append(back)}
 head.append(heading)
 let exit=document.createElement('button');exit.className='close';exit.ariaLabel='Fechar painel';exit.innerHTML=glyph('close');exit.onclick=close;head.append(exit);p.append(head)
 let scroll=priorScroll
 function add(html){p.insertAdjacentHTML('beforeend',html)}
 function btn(t,fn){let b=document.createElement('button');b.textContent=t;b.onclick=fn;if(t){b.className='uiAction';b.prepend(Object.assign(document.createElement('i'),{innerHTML:glyph(iconFor(t))}));if(/^(Demolir|Recomeçar|Excluir)/.test(t))b.classList.add('dangerAction')}p.append(b);return b}
 function row(k,v){let d=document.createElement('div'),b=document.createElement('b'),label=document.createElement('span');d.className='dataRow';label.textContent=k;b.textContent=v;d.append(label,b);p.append(d)}
 function title(v){let h=document.createElement('h4');h.textContent=v;p.append(h)}
 let a=stats
 if(financePanels.has(name))add('<small class=paused>SIMULAÇÃO PAUSADA</small>')
 if(dashboard({name,s,a,btn,row,title,add,money,openPanel,select,tip,confirmUI,act:()=>{history=[];commit();openPanel(name)},p})){p.scrollTop=priorScroll;return}
 if(name==='Construir')return catalog({p,s,a,free:free(),costs,services,utilities,zones,unlocks,money,select,openPanel,close,icon,tool})
 if(name==='Edifício'){
 let k=editing,n=s.map[k];if(!building(n)){close();return}
 row('Imóvel',n);row('Estado',buildingState.get(k)?.join(' · ')||'Ativo');if(needs.has(k))row('Faltando',needs.get(k).join(' · '))
 if(s.plots[k])row('Ocupação',s.works[k]?'Em obras':s.plots[k].big?'Casa 2 × 2':'1 imóvel')
 if(emergencyTypes.includes(n)){row('Resposta rápida',fastRadius(k)+' blocos');row(n==='Hospital'?'Tratamento':'Equipes de resposta',n==='Hospital'?(levelAt(k)>=3?'1 dia':'2 dias'):Math.min(4,levelAt(k)))}
 if(emergencyTypes.includes(n))row('Helicóptero · '+airNames[n],levelAt(k)<2?'Libera no nível 2':airState(k))
 if(canUpgrade(n)){row('Nível',levelAt(k)+' / 5');if(levelAt(k)<5)btn('Aprimorar · '+money(upgradeCost(k)),()=>upgradeBuilding(k));if(s.works[k])row('Obra','Em andamento')}
 if(services[n]||utilities[n]||s.firms[k]||['Praça','Parque','Estacionamento'].includes(n))btn(s.off[k]?'Reativar':'Suspender operação',()=>{if(s.off[k])delete s.off[k];else s.off[k]=true;commit();openPanel(name)})
 if(s.firms[k]){let f=s.firms[k];row('Equipe',f.staff+' / '+slots(f));row('Resultado anterior',money(f.sales-f.cost-f.tax));btn('Produção e estoques',()=>openPanel('Empresas'))}
 btn('Mover ou girar',()=>beginDraft(k))
 if(n!=='Prefeitura')btn('Demolir',()=>{close();select('Demolir','Mais');let point={lotKey:k};down=point;try{plan(point,false)}finally{down=null}})
 if(n==='Banco')btn('Empréstimos',()=>openPanel('Bancos'))
 if(n==='Prefeitura')btn('Gestão municipal',()=>openPanel('Gestão'))
 if(services[n]||utilities[n])btn('Ver cobertura',()=>{select('Mover');showCoverage(n,null)})
 return
 }
 if(name==='Cor do banco'){
 add('<p>Escolha a fachada e toque em um terreno.'+(free()?'':' Construção por R$ 500. Crédito opcional de até R$ 10.000.')+'</p>')
 for(let [color,value] of Object.entries(palette)){
 let b=btn(color,()=>{bankColor=color;close();select('Banco','Construir')})
 b.style.borderLeft='18px solid #'+value.toString(16).padStart(6,'0')
 }
 btn('Voltar',()=>openPanel('Construir'));p.scrollTop=0
 return
 }
 if(name==='Urbanismo'){
 let d=demandFor(a)
 for(let [z,v] of Object.entries(d)){row(z,v+'%');add('<progress max="100" value="'+v+'" style="accent-color:#'+colors[z].toString(16)+'"></progress>')}
 row('Obras privadas',Object.keys(s.works).length);row('Vagas residenciais',Math.max(0,a.cap-a.pop));row('Vagas de emprego',Math.max(0,a.jobs-a.employed))
 btn('Zonear terrenos',()=>openPanel('Zonas'));return
 }
 if(name==='Ciência'){
 row('Educação',a.education+'%');row('Pontos de pesquisa',fmt(s.knowledge));row('Tecnologia','Nível '+a.tech+'/5');row('Centros ativos',a.research)
 add('<p>Escolas, bibliotecas e universidades ampliam a formação. Centros de pesquisa conectados geram pontos a cada dia com água e energia. A tecnologia aumenta a receita por trabalhador e a educação libera demanda empresarial.</p>')
 btn('Construir universidade',()=>select('Universidade','Construir'));btn('Centro de pesquisa',()=>select('Centro de pesquisa','Construir'));return
 }
 if(name==='Transporte público'){
 row('Linha circular',transit.stops.length?'Ativa':'Aguardando terminal e ponto');row('Paradas na linha',transit.stops.length);row('Embarques acumulados',fmt(s.passengers));row('Receita no dia',money(s.fares));row('Tarifa',money(2))
 add('<p>Construa um terminal e pontos ligados por ruas com caminho de ida e volta. Até dois ônibus percorrem a linha automática. Embarques são estimados a partir da população.</p>')
 btn('Construir terminal',()=>select('Terminal de ônibus','Construir'));btn('Construir ponto',()=>select('Ponto de ônibus','Construir'));return
 }
 if(name==='Socorro'){
 emergencyPanel(row,add)
 add('<p>A ambulância precisa de uma rota de ida e volta. O tratamento dura dois dias de jogo.</p>')
 btn('Construir hospital',()=>select('Hospital','Construir'))
 return
 }
 if(['Vias','Construir','Zonas','Infraestrutura','Mais'].includes(name)){
 const streets=name==='Vias',building=name==='Construir'||name==='Infraestrutura'
 let tabs=streets?{'Ruas':[...menus.Vias.slice(0,5),'Diagonal'],'Sinalização':['Faixa','Semáforo','PARE','Sem sinalização','Nomear','Mão única','Rotatória','Estacionamento','Interdição'],'Pontes':['Ponte','Viaduto','Rio','Lago']}:building?{'Serviços':['Banco','Hospital','Escola','Polícia','Bombeiros','Praça','Bosque','Parque'],'Educação':['Escola','Universidade','Biblioteca','Centro de pesquisa'],'Transporte':['Terminal de ônibus','Ponto de ônibus','Estacionamento'],'Redes':menus.Infraestrutura}:name==='Zonas'?{Zonas:Object.keys(zones)}:{Mais:['Gestão','Redes','População','Expandir','Menu','Desfazer','Demolir']}
 let tab=name==='Infraestrutura'?'Redes':Object.hasOwn(tabs,chosen[name])?chosen[name]:Object.keys(tabs)[0]
 const wrap=cls=>{let el=document.createElement('nav');el.className=cls;p.append(el);return el}
 if(Object.keys(tabs).length>1){
 let bar=wrap('tabbar')
 for(let t in tabs){let b=btn(t,()=>{let view=streets?'Vias':'Construir';chosen[view]=t;openPanel(view)});bar.append(b);if(t===tab)b.className='on'}
 }
 if(streets){
 let bar=wrap('switches')
 let grid=btn('Grade 90°',()=>{s.grid=!s.grid;commit();openPanel(name)})
 grid.setAttribute('aria-pressed',s.grid);bar.append(grid,btn(heat?'Ocultar trânsito':'Ver trânsito',()=>{heat=!heat;refresh();close()}))
 }
 let cards=wrap('tiles')
 for(let t of tabs[tab]){
 let lock=!free()&&!zones[t]&&s.best<(unlocks[t]||0)
 let b=btn('',()=>{
 if(name==='Mais'){close();if(t==='Desfazer')undo();else if(t==='Demolir')select(t,'Mais');else openPanel(t);return}
 if(lock){tip('Disponível com '+unlocks[t]+' habitantes');return}
 if(t==='Banco'){openPanel('Cor do banco');return}
 select(t,building?'Construir':name)
 })
 cards.append(b);b.className='tile'+(tool===t?' picked':'')
 let label=({Terra:'Terra','Rua com vagas':'Com vagas',Avenida:'Avenida 2+2','Avenida 3×3':'Avenida 3+3',Faixa:'Faixa','Sem sinalização':'Remover sinais','Nomear':'Nomear via','Tratamento de esgoto':'Esgoto','Estação de água':'Estação de água'})[t]||t
 let model=thumbs[zones[t]||t]
 let art=model?'<img alt="" src="'+model+'">':road(t)||t==='Diagonal'?'<i class="pave p'+menus.Vias.indexOf(t)+'"></i>':icon(symbols[t]||paths[3])
 if(name==='Mais')art=glyph(iconFor(t)==='next'?'settings':iconFor(t))
 if(colors[t])b.style.borderBottom='3px solid #'+colors[t].toString(16)
 let cost=lock?glyph('lock')+' '+unlocks[t]+' hab.':!free()&&costs[t]?money(costs[t]):''
 b.innerHTML=art+'<strong>'+label+'</strong>'+(cost?'<em>'+cost+'</em>':'')
 b.title=utilities[t]?.[4]||instructions[t]||label
 if(lock)b.classList.add('locked')
 }
 if(tab==='Serviços'&&!Object.values(s.map).includes('Prefeitura'))btn('Prefeitura · Grátis',()=>select('Prefeitura','Construir'))
 if(tab==='Redes')btn('Consumo e capacidade',()=>openPanel('Redes'))
 if(tab==='Pontes')btn('Vista de cima',()=>{close();select('Mover');focus.set(0,0,0);size=innerWidth<600?52:32;tilt=1.2;view()})
 if(tab==='Ruas')btn('Pedágios e concessões',()=>openPanel('Rodovias'))
 if(building)btn('Produção e logística',()=>openPanel('Produção'))
 if(tab==='Ruas')add('<p>Arraste para construir. Para melhorar, trace sobre a rua e pague a diferença.</p>')
 if(tab==='Zonas'){let d=demandFor(a);for(let b of cards.children){let z=Object.keys(zones)[Array.from(cards.children).indexOf(b)];let v=d[z];b.insertAdjacentHTML('beforeend','<progress max="100" value="'+v+'" style="accent-color:#'+colors[z].toString(16)+'"></progress><small>'+v+'% demanda</small>')}
 btn('Demanda e crescimento',()=>openPanel('Urbanismo'))
 add('<p>Arraste em retângulo. Ruas e imóveis existentes são preservados. Casas ocupam 2 × 2 blocos quando há espaço. Nas sobras, cabem casas menores. A obra começa imediatamente e leva 3 segundos em 1×. A demanda orienta a ocupação.</p>')
 }
 if(tab==='Transporte')btn('Linhas e passageiros',()=>openPanel('Transporte público'))
 if(tab==='Educação')btn('Ciência e tecnologia',()=>openPanel('Ciência'))
 p.scrollTop=0;return
 }
 if(name==='Redes'){
 for(let [label,type] of [['Energia','Solar'],['Água','Poço'],['Esgoto','Tratamento de esgoto'],['Lixo','Aterro']])btn('Mapa de '+label,()=>{select('Mover');showCoverage(type,null)})
 let u=a.u
 if(u.temporary)add('<p>Apoio temporário de infraestrutura · '+u.temporary+' dias restantes</p>')
 row('Energia · uso / oferta',u.need+' / '+u.power)
 if(u.need>u.power){
  let gap=u.need-u.power,cut=[...needs.values()].filter(v=>v.includes('Energia')).length
  let offline=Object.keys(s.map).filter(k=>utilityKind(s.map[k])==='Energia'&&!near(k)).length
  row('Déficit de energia',fmt(gap)+' un.')
  row('Imóveis afetados',fmt(cut))
  if(offline)row('Usinas sem acesso viário',fmt(offline))
  add('<p>'+(offline?'Confira a ligação das usinas à rua. ':'')+'Para cobrir o déficit atual, instale '+Math.ceil(gap/utilities['Eólica'][2])+' eólica(s) ou '+Math.ceil(gap/utilities.Solar[2])+' solar(es) com acesso viário.</p>')
 }else row('Reserva de energia',fmt(u.power-u.need)+' un.')
 row('Água · uso / oferta',a.pop+' / '+u.water)
 row('Esgoto · demanda / tratamento',a.pop+' / '+u.sewer)
 row('Resíduos por dia',u.generated)
 row('Coleta para aterro / dia',u.collection)
 row('Reciclagem + incineração / dia',u.recycle+u.burn)
 row('Aterro · ocupado / total',s.buried+' / '+u.storage)
 row('Lixo sem coleta',s.waste)
 if(u.temporary)add('<p>A oferta inclui o apoio externo temporário. O lixo também é recolhido durante a transição.</p>')
 row('Poluição residencial',u.pollution+'%')
 row('Saúde da população',a.life+'%')
 row('Estações desconectadas',u.offline)
 row('Obras',Object.keys(s.works).length)
 if(u.dirty)add('<p>Poço contaminado. Afaste a captação da indústria, da térmica e do lixo.</p>')
 if(u.storage&&u.storage<=s.buried)add('<p>Aterro lotado. Amplie a coleta ou instale reciclagem.</p>')
 add('<p>A rede externa fornece 10 unidades de energia, água e esgoto. A produção adicional depende da rede viária. Capacidade ociosa de reciclagem e incineração esvazia o aterro.</p>')
 btn('Construir infraestrutura',()=>openPanel('Infraestrutura'))
 }else if(name==='População'){
 row('Saúde da população',a.life+'%')
 row('Moradores',a.pop);row('Até 17 anos',a.pop-a.old-a.adult);row('18 a 59 anos',a.adult);row('60 anos ou mais',a.old)
 row('Nascimentos',s.births);row('Mortes',s.deaths);row('Chegadas / saídas',s.incoming+' / '+s.left)
 row('Vagas de moradia',a.cap-a.pop);row('Trabalhadores / empregos',a.employed+' / '+a.jobs)
 row('Desemprego',Math.round(100*(a.adult-a.employed)/Math.max(1,a.adult))+'%');row('Satisfação',a.health+'%')
 add('<p>Um ano a cada 120 dias. A falta de moradias e os impostos altos podem provocar saídas.</p>')
 }else if(name==='Segurança'){
 let c=s.safety
 row('Roubos',c.crimes);row('Incêndios',c.fires);row('Atendidos',c.solved);row('Sem resposta',c.missed)
 row('Polícia em serviço',cityUnits.filter(a=>a.service==='Polícia'&&a.g.visible).length)
 row('Bombeiros em serviço',cityUnits.filter(a=>a.service==='Bombeiros'&&a.g.visible).length)
 add('<p>Ilumine as ruas para reduzir roubos. Após 8 dias sem atendimento, a cidade perde R$ 95 por roubo ou R$ 250 por incêndio no modo Progresso.</p>')
 for(let e of c.open)btn((e.fire?'Incêndio':'Roubo')+' · '+e.k+' · '+(cityUnits.some(t=>t.event===e)?'Em atendimento':'Aguardando'),()=>{close();let [x,z]=pos(e.k);focus.set(x,0,z);size=6;view()})
 return
 }else if(name==='Gestão'){
 title(rank(a.pop)+' · '+s.ec.mode)
 for(let [label,items] of [['Economia',['Finanças','Tributos','Orçamento','Bancos']],['Desenvolvimento',['Empresas','Mercado','Produção','Metas','Urbanismo','Ciência']],['Serviços',['Redes','Segurança','Socorro','Transporte público','Rodovias','População']]]){
 title(label);let grid=document.createElement('nav');grid.className='manageGrid';p.append(grid)
 for(let t of items){let b=btn(t,()=>openPanel(t));grid.append(b)}
 }
 title('Resumo municipal')
 row('Dívida total',money(debt(s)))
 btn('Energia, água, lixo e saúde',()=>openPanel('Redes')).className='on'
 row('Saúde',a.life+'%');row('Acidentes',s.crashes);btn('Socorro e internações',()=>openPanel('Socorro'))
 title(s.name);row('Receita básica prevista',money(a.income));row('Manutenção prevista',money(a.expenses));row('Último resultado',money(s.log.at(-1)||0))
 add('<hr><span>Cobertura dos lotes residenciais com acesso viário</span>')
 for(let [n,v] of Object.entries(a.cover))row(n,v+'%')
 row('Lotes sem via',a.missing);row('Crédito municipal usado',money(s.debt))
 if(s.log.length){let max=Math.max(1,...s.log.map(Math.abs));add('<svg viewBox="0 0 300 52" width="100%">'+s.log.map((v,i)=>'<rect x="'+i*10+'" y="'+(v>0?26-25*v/max:26)+'" width="8" height="'+Math.abs(v)*25/max+'" fill="'+(v<0?'#ff8566':'#71e2bb')+'"/>').join('')+'</svg><span>Resultado diário · últimos '+s.log.length+' dias</span>')}
 row('Vagas de rua',parking.filter(d=>!d.pub).length);row('Vagas públicas',parking.filter(d=>d.pub).length);row('Vias sem rota de volta',connected.size-routable.size);row('Carros estacionados',actors.filter(a=>a.g.visible&&!a.walk&&a.wait>0).length)
 row('Vias ligadas à entrada',connected.size)
 btn('Demografia',()=>openPanel('População'))
 }else if(name==='Expandir'){
 let price=1000*(1+Math.floor(s.limit/5))
 row('Território', (2*s.limit+1)+' × '+(2*s.limit+1))
 if(s.limit<20)btn('Ampliar 5 lotes por lado · '+money(price),()=>confirmWork('Expandir',price,[],()=>{s.coins-=price;s.limit+=5;commit();openPanel(name)}))
 else add('<p>Você já tem acesso à ilha inteira.</p>')
 }else{
 title(s.name);row('Modo',free()?'Livre':mode==='zero'?'Progresso · Do zero':'Progresso')
 add('<p>Salvamento automático neste navegador, vários mundos por modo.</p>')
 audioCity.settings(btn,add)
 btn('Renomear cidade',async()=>{let v=await promptUI('Nome da cidade',s.name);if(v===false)return;s.name=v.trim().slice(0,30)||s.name;save();openPanel(name)})
 btn('Salvar e sair',async()=>{save();if(blocked&&!(await confirmUI('Falha ao salvar. Sair mesmo assim?',{danger:true,action:'Sair'})))return;location.reload()})
 if(localStorage.getItem('backup21.'+slot()))btn('Exportar original anterior à reforma',()=>{let b=document.createElement('a');b.href=URL.createObjectURL(new Blob([JSON.stringify({mode,s:JSON.parse(localStorage.getItem('backup21.'+slot()))})],{type:'application/json'}));b.download='MinhaCidade-original.json';b.click();setTimeout(()=>URL.revokeObjectURL(b.href),5000)})
 btn('Exportar partida',()=>{let b=document.createElement('a');b.href=URL.createObjectURL(new Blob([JSON.stringify({mode,s})],{type:'application/json'}));b.download='MinhaCidade-'+mode+'.json';b.click();setTimeout(()=>URL.revokeObjectURL(b.href),5000)})
 btn('Importar',()=>{let f=document.createElement('input');f.type='file';f.accept='.json';f.onchange=async()=>{try{
 let d=JSON.parse(await f.files[0].text());if(d.mode!==mode||!valid(d.s))throw Error()
 if(await confirmUI('A partida atual será substituída pelo arquivo selecionado.',{title:'Importar partida',danger:true,action:'Substituir'})){resetActors();s=d.s;history=[];close();select(founding()?'Prefeitura':'Mover');commit();home()}
 }catch{modalAsk('Arquivo inválido ou de outro modo.',{title:'Falha na importação',notice:true})}};f.click()})
 btn('Recomeçar',async()=>{if(await confirmUI('Todo o progresso deste mundo será perdido.',{title:'Recomeçar cidade?',danger:true,action:'Recomeçar'})){init(free());history=[];elapsed=0;home();select(founding()?'Prefeitura':'Mover','Construir');commit()}})
 add('<hr><span>Minha Cidade 0.21.0+economia · Gaveblue<br>Modelos CC0 de Kenney · Three.js</span>')
 }
 p.scrollTop=scroll
}
function checkEconomy(v,kind){
 let e=v.ec
 if((e.mode==='Criativo')!==(kind==='livre')||!Array.isArray(e.claimed)||!e.fees||!e.leave||!Number.isFinite(e.start))return false
 if(!Array.isArray(e.records)||e.records.length>90||e.records.some(h=>!h||!h.revenue||!h.expenses||!Number.isSafeInteger(h.cash)||!Number.isFinite(h.core)))return false
 if(!Array.isArray(e.tax)||e.tax.some(p=>!Number.isInteger(p)||p<3||p>28)||!Array.isArray(e.tariff)||e.tariff.length!==3||e.tariff.some(p=>!Number.isInteger(p)||p<0||p>15))return false
 if(!e.budget||Object.values(e.budget).some(n=>!(n>=.5&&n<=1)))return false
 if(!e.loans||Object.entries(e.loans).some(([k,l])=>!l||!(k==='central'?v.debt:v.banks?.[k]?.loan)||!Number.isInteger(l.due)||!Number.isInteger(l.months)||l.months<1||l.months>36||!(l.rate>=0&&l.rate<=5)))return false
 if(v.debt&&!e.loans.central||Object.entries(v.banks||{}).some(([k,b])=>b.loan&&!e.loans[k]))return false
 if(Object.entries(v.firms||{}).some(([k,f])=>!f||f.type!==v.map[k]||!Number.isSafeInteger(f.cash)||f.recipe&&!Object.hasOwn(recipes,f.recipe)||!f.stock||Object.values(f.stock).some(n=>!Number.isSafeInteger(n)||n<0)))return false
 if(e.market&&(!e.market.prices||!e.market.sold||!e.market.stock||!e.market.income||!e.market.costs))return false
 return true
}
function valid(v,kind=mode){
 if(!v||!v.map)return false
 if(v.ec&&(!checkEconomy(v,kind)||!Object.hasOwn(rules,v.ec.mode)||v.ec.schema!==1||!Array.isArray(v.ec.records)||!Array.isArray(v.ec.tax)||v.ec.tax.length!==3||!v.ec.loans||!Array.isArray(v.ec.tariff)||!v.ec.budget))return false
 if(v.safety!=null&&(!Array.isArray(v.safety.open)||v.safety.open.length>8||['crimes','fires','solved','missed'].some(n=>!Number.isSafeInteger(v.safety[n])||v.safety[n]<0)||v.safety.open.some(e=>!e||typeof e.fire!=='boolean'||typeof e.k!=='string'||typeof e.street!=='string'||!Number.isSafeInteger(e.day))))return false
 for(let [f,min,max] of [['levels',1,5],['rotations',0,3],['facings',0,3],['variants',0,400],['barriers',0,Number.MAX_SAFE_INTEGER]])if(v[f]!=null&&(typeof v[f]!=='object'||Array.isArray(v[f])||Object.entries(v[f]).some(([k,n])=>!Number.isSafeInteger(n)||n<min||n>max||!v.map[k]||(f==='barriers'?!road(v.map[k]):f==='levels'?!canUpgrade(v.map[k]):!building(v.map[k])))))return false
 if(v.plots!=null&&(typeof v.plots!=='object'||Array.isArray(v.plots)||Object.entries(v.plots).some(([k,p])=>!p||!isPrivate(v.map[k])||!zones[p.zone]||![1,4].includes(p.max)||!Number.isInteger(p.count)||p.count<0||p.count>p.max)))return false
 if(['knowledge','passengers','fares','ridesToday'].some(k=>v[k]!=null&&(!Number.isSafeInteger(v[k])||v[k]<0)))return false
 let halls=Object.values(v.map).filter(n=>n==='Prefeitura').length
 if(halls>1||v.founding&&(halls||kind==='livre'))return false
 let point=k=>typeof k==='string'&&/^-?\d+,-?\d+$/.test(k)&&pos(k).every(t=>Math.abs(t)<=20)&&road(v.map[k])
 for(let n of ['one','circles','stop','wings'])if(v[n]!=null&&(typeof v[n]!=='object'||Array.isArray(v[n])))return false
 if(v.sites!=null&&(!Array.isArray(v.sites)||v.sites.length>1681||v.sites.some(t=>!t||typeof t.id!=='string'||typeof t.type!=='string'||!Array.isArray(t.keys)||!t.keys.length||t.keys.length>90||!t.keys.every(point)||!Number.isFinite(t.duration)||!Number.isFinite(t.remain)||t.remain<=0||t.remain>t.duration||t.duration>60)))return false
 if(v.banks!=null&&(typeof v.banks!=='object'||Array.isArray(v.banks)))return false
 for(let [k,b] of Object.entries(v.banks||{}))if(v.map[k]!=='Banco'||!b||typeof b.color!=='string'||!Object.hasOwn(palette,b.color)||!Number.isInteger(b.loan)||b.loan<0||b.loan>10000)return false
 if(Object.entries(v.map).some(([k,n])=>n==='Banco'&&!v.banks?.[k]))return false
 let pointLot=k=>typeof k==='string'&&/^-?\d+,-?\d+$/.test(k)
 for(let [a,b] of Object.entries(v.wings||{}))if(!pointLot(a)||!doubleLot(v.map[a])||!neighbors(a).includes(b)||v.map[b]!=='Anexo')return false
 if(v.calls!=null&&(!Array.isArray(v.calls)||v.calls.some(c=>!c||!pointLot(c.k)||!Number.isSafeInteger(c.injured)||c.path&&(!Array.isArray(c.path)||!c.path.every(pointLot)||!Number.isFinite(c.loading)||!Number.isFinite(c.t)||!Number.isInteger(c.pickup)||!Number.isInteger(c.index)||c.index<0||c.index>=c.path.length))))return false
 if(v.beds!=null&&(!Array.isArray(v.beds)||v.beds.some(q=>!q||!Number.isSafeInteger(q.count)||!Number.isSafeInteger(q.release))))return false
 for(let [a,b] of Object.entries(v.one||{}))if(!point(a)||!point(b)||!neighbors(a).includes(b))return false
 for(let n of ['diag','spans'])if(v[n]!=null&&(!Array.isArray(v[n])||v[n].length>4000||v[n].some(l=>!Array.isArray(l)||!point(l[0])||!point(l[1])||l[0]===l[1])))return false
 for(let [a,b] of v.diag||[]){let [x,z]=pos(a),[u,w]=pos(b);if(Math.abs(x-u)!==1||Math.abs(z-w)!==1)return false}
 for(let [a,b,t] of v.spans||[]){let [x,z]=pos(a),[u,w]=pos(b);if((x!==u&&z!==w)||!['Ponte','Viaduto'].includes(t))return false}
 if(['buried','grace','waste','crashes'].some(k=>v[k]!=null&&(!Number.isSafeInteger(v[k])||v[k]<0)))return false
 for(let k of ['works','grown','controls','zebra'])if(v[k]!=null&&(typeof v[k]!=='object'||Array.isArray(v[k])))return false
 if(Object.values(v.works||{}).some(w=>!w||!Number.isInteger(w.age)||!['Casa','Loja','Prédio','Escritório','Fábrica'].includes(w.next)))return false
 return v&&typeof v.name==='string'&&v.names&&typeof v.names==='object'&&Array.isArray(v.ages)&&v.ages.length<50000&&v.ages.every(Number.isFinite)&&Array.isArray(v.log)&&v.log.length<=30&&v.log.every(Number.isFinite)&&['tax','coins','limit','day','births','deaths','incoming','left','best','debt'].every(k=>Number.isSafeInteger(v[k]))&&v.limit<=20&&v.limit>=5&&(kind==='zero'?Array.from({length:15},(_,i)=>v.map[key(i-20,0)]==='Avenida').every(Boolean):v.map['0,0']==='Avenida')&&Object.entries(v.map).every(([k,n])=>/^-?\d+,-?\d+$/.test(k)&&pos(k).every(x=>Math.abs(x)<=20)&&typeof n==='string'&&(n==='Mata'||n==='Anexo'||Object.hasOwn(costs,n)))
}

const paths=['M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4','M7 3L3 21M17 3l4 18M12 3v4m0 3v4m0 3v4','M2 11L12 3l10 8M5 10v11h14V10M10 21v-7h4v7','M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M4 20V10m8 10V3m8 17V7','M3 9V3h6M15 3h6v6M3 15v6h6m6 0h6v-6','M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4 0v7','M9 4L3 10l6 6M3 10h11q7 0 7 10']
function icon(d){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'}
;['Mover','Vias','Construir','Zonas','Mais'].forEach((t,i)=>{
 if(i===0)return
 let b=document.createElement('button');b.title=t;b.setAttribute('aria-label',t)
 b.innerHTML=icon(i===4?'M4 12h1m6.5 0h1m6.5 0h1':paths[i])+'<span>'+t+'</span>'
 b.onclick=()=>!i?select(t):panel===t?close():openPanel(t)
 $('footer').append(b)
})
for(let [sel,n,label] of [['#menu','menu','Menu da cidade'],['#cameraToggle','move','Câmera'],['aside [title="Aproximar"]','plus','Aproximar'],['aside [title="Afastar"]','minus','Afastar'],['aside [title="Girar"]','rotate','Girar'],['aside [title="Inclinar"]','tilt','Inclinar'],['aside [title="Centralizar"]','home','Centralizar'],['aside [title="Desfazer"]','undo','Desfazer']]){let b=$(sel);b.innerHTML=glyph(n);b.ariaLabel=label}
$('#pop svg').outerHTML=glyph('user')
$('#balance').prepend(Object.assign(document.createElement('i'),{innerHTML:glyph('coin')}))
$('#rescue').onclick=()=>openPanel('Socorro')
$('#net').onclick=()=>openPanel('Redes')
$('#cameraToggle').onclick=()=>{let b=$('#cameraToggle'),show=b.getAttribute('aria-expanded')!=='true'; b.setAttribute('aria-expanded',String(show));$('aside').classList.toggle('expanded',show)}
$('#menu').onclick=()=>openPanel('Menu')
$('#pop').onclick=()=>openPanel('População')
$('#balance').onclick=()=>openPanel('Gestão')
$('#speed').onclick=()=>{rate=({1:2,2:4,4:0,0:1})[rate];update()}
$('#light').onclick=()=>{if(auto){auto=night=dusk=false}else if(dusk){night=true;dusk=false}else if(night){auto=true}else dusk=true;lighting();tip(auto?'Ciclo automático':night?'Noite':dusk?'Entardecer':'Dia')}
const ray=new T.Raycaster,plane=new T.Plane(new V(0,1,0),-.05),preview=new T.InstancedMesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.55,depthTest:false}),1681)
scene.add(preview);preview.count=0;preview.renderOrder=100;preview.frustumCulled=false
const coverageMesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.38,depthWrite:false}),1681)
const coverMarkers=new T.InstancedMesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.78,depthTest:false,depthWrite:false}),1681)
for(let m of [coverageMesh,coverMarkers]){m.count=0;m.frustumCulled=false;m.renderOrder=90;scene.add(m)}
coverMarkers.renderOrder=96
function hideCoverage(){$("#coverageLegend").classList.remove("deposit");coverageMesh.count=coverMarkers.count=0;coverageType=coverageAt='';$('#coverageLegend').hidden=true}
function deposits(n){
 let i=0,m=new M(),c=new T.Color()
 for(let x=-s.limit;x<=s.limit;x++)for(let z=-s.limit;z<=s.limit;z++){
  let k=key(x,z)
  if(s.map[k]&&s.map[k]!=='Mata'||!z&&mode!=='zero')continue
  let score=geography(s,k,n)
  if(!score)continue
  let depleted=!recipes[n][6]&&s.reserves[k+'|'+recipes[n][1]]===0
  coverageMesh.setMatrixAt(i,m.makeScale(.97,.012,.97).setPosition(x,.045,z))
  coverageMesh.setColorAt(i++,c.set(depleted?0xf05751:score===1?0x3cec8c:0xffdb78))
 }
 coverageMesh.count=i;coverageMesh.instanceMatrix.needsUpdate=true
 if(coverageMesh.instanceColor)coverageMesh.instanceColor.needsUpdate=true
 $('#coverageLegend').hidden=false;$('#coverageLegend strong').textContent='Verde · 100% / amarelo · 62% / vermelho · esgotado'
 $('#coverageLegend').classList.add('deposit')
}
function paintPreview(lots,color){preview.count=Math.min(1681,lots.length);lots.slice(0,1681).forEach((k,i)=>{let [x,z]=pos(k);preview.setMatrixAt(i,new M().makeScale(.96,.03,.96).setPosition(x,.095,z));preview.setColorAt(i,new T.Color(color))});preview.instanceMatrix.needsUpdate=true;if(preview.instanceColor)preview.instanceColor.needsUpdate=true}
function showCoverage(type,at){
 if(coverageType===type&&coverageAt===(at||''))return
 coverageType=type;coverageAt=at||'';$('#coverageLegend').hidden=false;$('#coverageLegend strong').textContent=utilityKind(type)||type;let covered=coverageFor(type,at),m=new M(),col=new T.Color(),i=0,j=0
 let rapid=emergencyTypes.includes(type),bases=rapid?stations(type).flatMap(k=>frontage(k).map(h=>[...pos(h),fastRadius(k)])):[]
 if(rapid&&at&&near(at))bases.push([...pos(at),7])
 if(rapid)$('#coverageLegend strong').textContent=type+' · Verde: rápida · Azul: normal'
 for(let x=-s.limit;x<=s.limit;x++)for(let z=-s.limit;z<=s.limit;z++){
 let k=key(x,z),n=s.map[k],valid=covered(k),green=rapid&&bases.some(([u,v,r])=>(u-x)**2+(v-z)**2<=r*r)
 coverageMesh.setMatrixAt(i,m.makeScale(.99,.012,.99).setPosition(x,.076,z));coverageMesh.setColorAt(i++,col.set(building(n)&&!valid?0xf56b64:rapid&&bases.length?(green?0x60d68d:0x63b9ef):valid?0x60d68d:0xffffff))
 if(building(n)){coverMarkers.setMatrixAt(j,m.makeScale(.32,.055,.32).setPosition(x,buildingHeight(k)+.12,z));coverMarkers.setColorAt(j++,col.set(valid?rapid&&!green?0x63b9ef:0x42e889:0xe95750))}
 }
 coverageMesh.count=i;coverMarkers.count=j
 for(let q of [coverageMesh,coverMarkers]){q.instanceMatrix.needsUpdate=true;if(q.instanceColor)q.instanceColor.needsUpdate=true}
}
function ground(e){ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);return ray.ray.intersectPlane(plane,new V)}
function cell(e){if(e?.lotKey)return e.lotKey;let v=ground(e);return key(Math.round(v.x),Math.round(v.z))}
function pickBuilding(e){
 let owner=buildingOwner(cell(e)),best=Infinity,candidates=new Set
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 for(let [q,type] of Object.entries(s.map))if(building(type)||type==='Anexo'){
 let k=buildingOwner(q),[x,z]=pos(q),hit=ray.ray.intersectBox(new T.Box3(new V(x-.54,0,z-.54),new V(x+.54,buildingHeight(k)+.3,z+.54)),new V())
 if(hit)candidates.add(k)
 }
 // Refine the coarse hit against the actual pieces of each candidate model,
 // so a building behind an empty corner of a taller one is still selectable.
 for(let k of candidates)for(let {mesh,matrix} of buildingVisuals.get(k)||[]){
 let g=mesh.geometry;if(!g.boundingBox)g.computeBoundingBox()
 let local=ray.ray.clone().applyMatrix4(matrix.clone().invert())
 let hit=local.intersectBox(g.boundingBox,new V())
 if(hit){let d=hit.applyMatrix4(matrix).distanceTo(ray.ray.origin);if(d<best){owner=k;best=d}}
 }
 return building(s.map[owner])?owner:null
}
function stopHold(){clearTimeout(holdTimer);holdTimer=0}
function startDraftDrag(e,held=false){draftDrag={at:ground(e),dest:pos(draft.dest),x:e.clientX,y:e.clientY,held,moved:false}}
function dragDraft(e){
 if(!draftDrag)return
 let g=ground(e),d=draftDrag
 if(Math.hypot(e.clientX-d.x,e.clientY-d.y)>5)d.moved=true
 if(d.moved)moveDraft(key(Math.round(d.dest[0]+g.x-d.at.x),Math.round(d.dest[1]+g.z-d.at.z)))
}
$('#editRotate').onclick=rotateDraft
$('#editCancel').onclick=cancelDraft
$('#editConfirm').onclick=confirmDraft
window.addEventListener('keydown',e=>{if(!draft)return;if(e.key==='Escape')cancelDraft();if(e.key.toLowerCase()==='r')rotateDraft();if(e.key==='Enter'&&!draftError())confirmDraft()})
c.oncontextmenu=e=>e.preventDefault()

const ring=new T.Mesh(new T.RingGeometry(.985,1,96),new T.MeshBasicMaterial({color:0xffdd78,depthTest:false,transparent:true,opacity:.8,side:T.DoubleSide}))
ring.rotation.x=-Math.PI/2;ring.visible=false;ring.renderOrder=110;scene.add(ring)
function plan(e,draw){
 if(['Pedágio','Free Flow','Vender terreno'].includes(tool)){
  let k=cell(e),n=s.map[k],sale=tool==='Vender terreno'
  if(draw)return paintPreview([k],0xf6bc58)
  if(pos(k).some(x=>Math.abs(x)>s.limit))return tip('Fora da área')
  if(sale){
   if(n||!near(k)||s.sold[k]||spanAt(k)||!pos(k)[1])return tip('Escolha terreno livre junto a uma via')
   confirmUI('Vender lote '+k+' por R$ 65 a uma loja privada?',{title:'Venda de terreno',action:'Vender'}).then(ok=>{if(ok&&!s.map[k]){s.sold[k]=true;s.map[k]='Comercial';if(!free()){s.coins+=65;s.ec.receipts??={};s.ec.receipts.Terrenos=(s.ec.receipts.Terrenos||0)+65}history=[];commit()}})
   return
  }
  if(!road(n)||spanAt(k)||closures.has(k)||s.gates[k])return tip('Escolha uma via livre')
  if(Object.keys(s.gates).some(h=>Math.hypot(...pos(h).map((v,i)=>v-pos(k)[i]))<5))return tip('Mínimo de 5 quadras entre praças')
  let price=free()?0:costs[tool]
  return confirmWork(tool,price,[k],()=>{s.coins-=price;s.gates[k]={name:tool,flow:0,gross:0,concession:false};history=[];commit()})
 }
 if(tool==='Transferir imóvel')return editLocation(editing,cell(e),false,draw)
 if(tool==='Interdição'){
 let [x,z]=pos(cell(down)),[u,v]=pos(cell(e)),list=[key(x,z)]
 while(x!==u){x+=Math.sign(u-x);list.push(key(x,z))}while(z!==v){z+=Math.sign(v-z);list.push(key(x,z))}
 list=list.filter(k=>road(s.map[k])&&!closures.has(k)&&pos(k)[0]>-20&&Math.max(...pos(k).map(Math.abs))<=s.limit&&!spanAt(k))
 if(draw){paintPreview(list,0xf4a547);return}
 if(!list.length)return tip('Selecione um trecho de rua')
 let reopen=list.every(k=>s.barriers[k])
 return confirmWork(reopen?'Retirar cones':'Interdição · 3 dias',0,list,()=>{history.push(snapshotEdit(list));for(let k of list){if(reopen)delete s.barriers[k];else s.barriers[k]=s.day+3}commit();tip(reopen?'Rua liberada':'Rua interditada · Calçadas abertas')})
 }
 if(draw&&(services[tool]||utilities[tool]))showCoverage(tool,cell(e))

 if(founding()&&tool!=='Prefeitura')return tip('Construa a Prefeitura primeiro')
 if(tool==='Prefeitura'&&Object.values(s.map).includes('Prefeitura'))return tip('Esta cidade já tem Prefeitura')
 if(!zones[tool]&&closures.has(cell(e))&&!road(tool)&&tool!=='Demolir')return tip('Trecho em obras')
 if(advanced.includes(tool)&&tool!=='Estacionamento')return construct(e,draw)
 if(tool==='Demolir'&&spanAt(cell(e))){
 if(draw)return
 let span=spanAt(cell(e));return confirmWork('Demolir',0,segmentKeys(span[0],span[1]),()=>{history.push({layout:layoutSnapshot(),price:0,old:[]});s.spans=s.spans.filter(t=>t!==span);commit();tip('Travessia removida · Via inferior preservada')})}
 if(tool==='Faixa'){
 if(draw)return
 let k=cell(e),ns=links[k]
 if(!ns||ns.length<2)return tip('Escolha uma rua conectada à entrada')
 let [x,z]=pos(k),pt=ground(e),id=k,defaultOn=false
 if(ns.length>2){
 let j=dirs.map(([u,v],j)=>({j,d:ns.includes(key(x+u,z+v))?u*(pt.x-x)+v*(pt.z-z):-10})).sort((a,b)=>b.d-a.d)[0].j
 id=k+':'+j;defaultOn=true
 }else if(pos(ns[0])[0]!==pos(ns[1])[0]&&pos(ns[0])[1]!==pos(ns[1])[1])return tip('Use um trecho reto ou cruzamento')
 history.push({sign:{field:'zebra',id,old:s.zebra[id]}});s.zebra[id]=!(s.zebra[id]??defaultOn);commit();tip(s.zebra[id]?'Faixa adicionada':'Faixa removida');return
 }
 if(['Semáforo','PARE','Sem sinalização'].includes(tool)){
 if(draw)return
 let k=cell(e)
 if(circle(k))return tip('A rotatória já organiza esta interseção')
 if(!(links[k]?.length>2))return tip('Toque no centro ou na borda de um cruzamento')
 let [x,z]=pos(k),v=ground(e)
 let j=dirs.map(([a,b],i)=>({i,d:links[k].includes(key(x+a,z+b))&&s.one[k]!==key(x+a,z+b)?a*(v.x-x)+b*(v.z-z):-10})).sort((a,b)=>b.d-a.d)[0]
 if(tool==='PARE'&&j.d<.06)return tip('Toque na borda do cruzamento, na via de chegada')
 history.push({signs:{stop:{...s.stop},controls:{...s.controls}}});if(history.length>40)history.shift()
 let id=k+':'+j.i,was=hasStop(k,j.i),signal=controlled(k)
 s.controls[k]=tool==='Semáforo'&&!signal
 if(tool==='PARE'){s.stop[id]=!was}else for(let i=0;i<4;i++)delete s.stop[k+':'+i]
 commit();tip(controlled(k)?'Semáforo instalado':tool==='PARE'?was?'Placa retirada':'PARE nesta entrada':'Cruzamento sem sinalização');return
 }
 let [x,z]=pos(cell(down)),[X,Z]=pos(cell(e)),list=[key(x,z)]
 if(zones[tool]){
 list=[]
 for(let i=Math.max(-s.limit,Math.min(x,X));i<=Math.min(s.limit,Math.max(x,X));i++)for(let j=Math.max(-s.limit,Math.min(z,Z));j<=Math.min(s.limit,Math.max(z,Z));j++){
 let k=key(i,j)
 if((!s.map[k]||s.map[k]==='Mata')&&!spanAt(k)&&!closures.has(k)&&!(j===0&&(mode!=='zero'||i<=-6)))list.push(k)
 }
 }else if(road(tool)||tool==='Demolir'){
 while(x!==X){x+=Math.sign(X-x);list.push(key(x,z))}
 while(z!==Z){z+=Math.sign(Z-z);list.push(key(x,z))}
 }else if(doubleLot(tool)){
 let start=key(x,z),dirs2=dirs.slice()
 let preferred=dirs2.sort(([a,b],[c,d])=> (c-a)*(X-x)+(d-b)*(Z-z))
 let choices=preferred.map(([a,b])=>key(x+a,z+b))
 let other=choices.find(k=>pos(k).every(v=>Math.abs(v)<=s.limit)&&(!s.map[k]||s.map[k]==='Mata')&&!spanAt(k))
 list=[start,other||choices[0]]
 }else list=[cell(e)]
 if(tool==='Demolir'){
 for(let q of [...list]){let owner=buildingOwner(q);if(s.plots[owner]?.big)list.push(...square(owner))}
 for(let [a,b] of Object.entries(s.wings))if(list.includes(a)||list.includes(b))list.push(a,b)
 list=[...new Set(list)]
 }
 let err='',old=[],largeOwners=new Set
 for(let k of list){
 let n=s.map[k],[i,j]=pos(k)
 if(recipes[tool]&&(!geography(s,k,tool)||!recipes[tool][0]&&!recipes[tool][6]&&s.reserves[k+'|'+recipes[tool][1]]===0)){err='Terreno inadequado para '+tool;break}
 if(tool==='Prefeitura'&&mode==='zero'&&k==='-5,0'){err='Deixe a entrada livre para a primeira rua';break}
 if(road(tool)&&s.plots[buildingOwner(k)]?.big){largeOwners.add(buildingOwner(k));old.push([k,n]);continue}
 if(n==='Prefeitura'&&tool==='Demolir'){err='A sede da Prefeitura é permanente';break}
 if(mode==='zero'&&j===0&&i<=-6&&road(tool))continue
 if(Math.max(Math.abs(i),Math.abs(j))>s.limit){err='Fora da área · Use Expandir';break}
 if(j===0&&(mode!=='zero'||i<=-6)){if(road(tool)||tool==='Demolir'&&list.length>1)continue;err='Avenida central protegida';break}
 if(spanAt(k)){if(road(tool)&&road(n))continue;err='Remova primeiro a travessia';break}
 if(tool==='Demolir'){if(s.banks[k]?.loan){err='Quite o empréstimo antes de demolir';break}if(!n)continue}
 else if(n&&n!=='Mata'&&!(road(tool)&&isPrivate(n))){if(road(n)&&road(tool)){if(n===tool&&!s.one[k]&&!Object.values(s.one).includes(k))continue}else{err='Lote ocupado';break}}
 old.push([k,n])
 }
 if(list.some(k=>closures.has(k)))err='Trecho em obras'
 let removed=road(tool)?[...old.filter(([k,n])=>isPrivate(n)&&!largeOwners.has(k)),...Array.from(largeOwners,k=>[k,s.map[k]])]:[]
 let compensation=removed.reduce((v,[k,n])=>v+(zones[n]?0:Math.round((costs[n]||0)*.25)),0)
 let price=free()?0:road(tool)?compensation+old.reduce((sum,[k,n])=>sum+(road(n)&&costs[tool]>costs[n]?costs[tool]-costs[n]:costs[tool]),0):costs[tool]*(doubleLot(tool)?1:old.length)
 if(draw&&price>0&&price>s.coins)err='Saldo insuficiente · '+money(price)
 ring.visible=draw&&!!utilities[tool]?.[3]
 if(ring.visible){ring.position.set(X,.12,Z);ring.scale.setScalar(services[tool]?.r||utilities[tool][3]);ring.material.color.set(utilities[tool]?0xff684b:0xffdd78)}
 if(draw){
 preview.count=Math.min(1681,list.length)
 list.slice(0,1681).forEach((k,i)=>{let [a,b]=pos(k);preview.setMatrixAt(i,new M().makeScale(.96,.03,.96).setPosition(a,.09,b));preview.setColorAt(i,new T.Color(err||tool==='Demolir'?0xff6448:colors[tool]||0x55ffd8))})
 preview.instanceMatrix.needsUpdate=true;preview.instanceColor.needsUpdate=true;tip(err||tool+' · '+old.length+' lote(s) · '+money(price));return
 }
 if(err||!old.length)return tip(err||'Nenhuma alteração')
 return confirmWork(removed.length?'Desapropriação · '+tool+(largeOwners.size?' · Casa 2 × 2 inteira. Sobras serão rezoneadas.':''):tool,price,old.map(([k])=>k),()=>{
 if(tool==='Demolir'||removed.length){
 for(let [k,n] of (removed.length?removed:old))if(!road(n)&&!lake(n)&&n!=='Mata'&&!colors[n])debris.push([...pos(k),time])
 debris=debris.slice(-16)
 }
 let industryUndo=old.some(([k])=>s.firms[k]||s.off[k]||s.gates[k])?structuredClone({firms:s.firms,off:s.off,gates:s.gates}):{}
 let removedBanks={}
 for(let [k] of old){
 delete s.off[k];if(s.banks[k]){removedBanks[k]=s.banks[k];delete s.banks[k]}
 if(tool==='Banco')s.banks[k]={color:bankColor,loan:0}
 }
 let layout=Object.assign(layoutSnapshot(),industryUndo);layout.plots={...s.plots};layout.works={...s.works};layout.grown={...s.grown};layout.wings={...s.wings};layout.stop={...s.stop};let meta=old.map(([k])=>[k,[['controls',k,s.controls[k]],...['',':0',':1',':2',':3'].map(q=>['zebra',k+q,s.zebra[k+q]])]])
 let roadCells=old.map(([k])=>k)
 for(let owner of largeOwners)for(let q of square(owner))if(!roadCells.includes(q)){
  old.push([q,s.map[q]])
 }
 for(let [k] of old){delete s.one[k];for(let a in s.one)if(s.one[a]===k)delete s.one[a]
 if(tool==='Demolir'){delete s.lamps[k];delete s.wings[k];for(let i=0;i<4;i++)delete s.stop[k+':'+i];s.diag=s.diag.filter(v=>!v.includes(k));delete s.circles[k];delete s.zebra[k];delete s.controls[k];for(let j=0;j<4;j++)delete s.zebra[k+':'+j]}delete s.works[k];delete s.grown[k];delete s.plots[k];delete s.levels[k];delete s.rotations[k];delete s.facings[k];delete s.variants[k];delete s.barriers[k];if(zones[tool])s.plots[k]={zone:tool,max:1,count:0};if(tool==='Demolir')delete s.map[k];else s.map[k]=largeOwners.size&&!roadCells.includes(k)?'Residencial':tool}
 if(doubleLot(tool)){s.wings[list[0]]=list[1];s.map[list[1]]='Anexo'}
 let founded=founding()&&tool==='Prefeitura'
 if(founded)s.founding=false
 history.push({old,price,meta,removedBanks,restore:layout,founded});if(history.length>40)history.shift()
 if(road(tool))startRoad(old,price,tool,roadCells)
 s.coins-=price;commit()
 if(tool==='Prefeitura'){select('Mover');return tip(founded&&mode==='zero'?'Prefeitura pronta! Abra Vias → Terra e arraste a partir da seta.':'Prefeitura pronta! Toque na sede para abrir Gestão.')}
 if(tool==='Banco')return openPanel('Bancos');tip(tool+' · '+old.length+' lote(s) · '+money(price))
 })
}
let pts=new Map,down,moved,gesture
function zoom(f){size=clamp(size*f,2.6,52);view()}
c.onwheel=e=>zoom(Math.exp(e.deltaY*.001))
function clearPreview(){ring.visible=false;preview.count=0;hideCoverage();if(draft)updateDraft()}
function pair(){
 const [a,b]=pts.values(),dx=b.clientX-a.clientX,dy=b.clientY-a.clientY
 return {center:{clientX:(a.clientX+b.clientX)/2,clientY:(a.clientY+b.clientY)/2},distance:Math.max(8,Math.hypot(dx,dy)),rotation:Math.atan2(dy,dx)}
}
function beginPair(){
 stopHold();draftDrag=null;let p=pair()
 gesture={...p,anchor:ground(p.center),size,angle}
 down=null;clearPreview();clearTimeout(fade);$('#tip').style.opacity=0
}
function navigate(){
 let p=pair(),turn=p.rotation-gesture.rotation
 angle=gesture.angle+Math.atan2(Math.sin(turn),Math.cos(turn))
 size=clamp(gesture.size*gesture.distance/p.distance,2.6,52)
 view()
 focus.add(gesture.anchor.clone().sub(ground(p.center))).clampScalar(-20,20)
 view()
}
c.onpointerdown=e=>{
 stopHold();const dismiss=!!panel
 if(dismiss)close()
 c.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);clearPreview()
 if(pts.size>=2){beginPair();return}
 gesture=null;down=dismiss?null:e;moved=false
 if(draft){startDraftDrag(e);return}
 if(down&&mode&&!founding()){
 let start=e,owner=pickBuilding(e)
 if(owner)holdTimer=setTimeout(()=>{if(pts.size===1&&down&&!moved&&beginDraft(owner)){startDraftDrag(start,true);down=null}},420)
 }
 if(down&&!['Mover','Nomear'].includes(tool))plan(e,true)
}
c.onpointermove=e=>{
 let old=pts.get(e.pointerId);if(!old){if(e.pointerType==='mouse'&&(services[tool]||utilities[tool])&&!panel)showCoverage(tool,cell(e));if(e.pointerType==='mouse'&&(services[tool]||utilities[tool]?.[3])&&!panel){let [x,z]=pos(cell(e));ring.position.set(x,.12,z);ring.scale.setScalar(services[tool]?.r||utilities[tool][3]);ring.material.color.set(utilities[tool]?0xff684b:0xffdd78);ring.visible=true}return}
 if(pts.size>1){pts.set(e.pointerId,e);navigate();return}
 if(draft){dragDraft(e);pts.set(e.pointerId,e);return}
 if(!down)return
 if(Math.hypot(down.clientX-e.clientX,down.clientY-e.clientY)>5){moved=true;stopHold()}
 if(['Mover','Nomear'].includes(tool)){focus.add(ground(old).sub(ground(e))).clampScalar(-20,20);view()}else plan(e,true)
 pts.set(e.pointerId,e)
}
c.onpointerup=e=>{
 if(!pts.has(e.pointerId))return
 stopHold();pts.delete(e.pointerId);clearPreview()
 if(gesture){if(pts.size>=2)beginPair();else if(!pts.size)gesture=null;down=null;return}
 if(draft){if(draftDrag&&!draftDrag.held&&!draftDrag.moved)moveDraft(cell(e));draftDrag=null;down=null;return}
 if(!down)return
 if(!['Mover','Nomear'].includes(tool))plan(e,false)
 else if(!moved){
 let k=cell(e),n=s.map[k]
 if(tool==='Mover'){
 let owner=pickBuilding(e)
 if(owner){editing=owner;down=null;return openPanel('Edifício')}
 if(s.plots[k]||zones[n]){down=null;return tip(zoneReason(k))}
 }
 if(closures.has(k)){down=null;return tip('Trecho em obras')}if(s.barriers[k]){down=null;return tip('Interditada até dia '+s.barriers[k]+' · Retire em Vias')}
 if(tool==='Nomear'&&road(n)){
 promptUI('Nome da via',s.names[k]||'').then(v=>{const name=v===false?'':v.trim().slice(0,40);if(name&&road(s.map[k])){let q=[k],seen=new Set(q);for(let j of q){s.names[j]=name;for(let h of links[j]||[])if(!seen.has(h)&&(links[j]||[]).length<=2){q.push(h);seen.add(h)}}save();tip(name)}})
 }
 tip((s.works[k]?'Obra de '+s.works[k].next+' · '+Math.ceil(s.works[k].left)+' s':n||'Terreno')+' · '+k+(road(n)&&s.names[k]?' · '+s.names[k]:'')+(n&&!road(n)&&!near(k)?' · Sem acesso viário':''))
 }
 down=null
}
c.onlostpointercapture=c.onpointercancel=e=>{
 if(!pts.delete(e.pointerId))return
 stopHold();draftDrag=null;down=null;clearPreview()
 if(pts.size>=2)beginPair();else gesture=null
}
window.addEventListener('blur',()=>{stopHold();draftDrag=null;pts.clear();down=null;gesture=null;clearPreview()})
document.querySelectorAll('aside button:not(#cameraToggle)').forEach((b,i)=>b.onclick=[()=>zoom(.78),()=>zoom(1.28),()=>{angle+=Math.PI/4;view()},()=>{tilt=tilt>1.25?.43:tilt+.24;view()},home,undo][i])
let last=0
function audibleCity(){
 const zoom=Math.min(1,10/size)
 const nearSound=(x,z)=>zoom*Math.max(0,1-Math.hypot(x-focus.x,z-focus.z)/Math.max(4,size*.82))
 let cars=0,people=0,site=0
 for(let a of actors){
 if(!a.g.visible||a.wait>0)continue
 let {x,z}=a.g.position,level=nearSound(x,z)
 if(a.walk&&a.steps?.length&&!a.waiting)people=Math.max(people,level)
 else if(!a.walk&&a.segment)cars+=level*.55
 }
 for(let k of closures.keys())site=Math.max(site,nearSound(...pos(k)))
 for(let [x,z] of cranes)site=Math.max(site,.58*nearSound(x,z))
 let police=0,fire=0
 const audible=g=>.46+.54*nearSound(g.position.x,g.position.z)
 for(let a of cityUnits)if(a.event&&a.g.visible){
  if(a.service==='Bombeiros')fire=Math.max(fire,audible(a.g))
  else police=Math.max(police,audible(a.g))
 }
 let rescue=ambulance.visible?audible(ambulance):0
 return {cars:Math.min(cars,1),people,site,rescue,police,fire,night}
}
const noticeLayer=document.createElement('canvas'),noticeCtx=noticeLayer.getContext('2d'),noticePos=new V
noticeLayer.style.cssText='pointer-events:none;position:fixed;inset:0;width:100%;height:100%;z-index:1'
document.body.append(noticeLayer)
const glyphs={Suspenso:'M5 4H10V20H5Z M14 4H19V20H14Z',
 Energia:'M13 1 L4 14 H10 L8 23 L21 9 H14 L16 1 Z',
 Água:'M12 1 C10 6 4 11 4 15 A8 8 0 0 0 20 15 C20 11 14 6 12 1Z',
 Lixo:'M8 2H16V5H22V8H2V5H8Z M5 9H19L18 22H6Z',
 Esgoto:'M2 4H14V10H20V16H8V10H2Z M17 18H22V22H17Z',
 Escola:'M1 9L12 3L23 9L12 15Z M5 14L12 18L19 14V19L12 23L5 19Z',
 'Acesso viário':'M6 2H10L8 22H1Z M14 2H18L23 22H16Z'
}
for(let n in glyphs)glyphs[n]=new Path2D(glyphs[n])
const steady=matchMedia('(prefers-reduced-motion: reduce)')
let lastNotice=-100
function drawNeeds(now){
 noticeLayer.hidden=!mode||!!coverageType||!needs.size
 if(noticeLayer.hidden||now-lastNotice<45)return
 lastNotice=now
 let c=noticeCtx,w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio,2)
 if(noticeLayer.width!==Math.floor(w*r)||noticeLayer.height!==Math.floor(h*r)){noticeLayer.width=w*r;noticeLayer.height=h*r}
 c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h)
 c.lineJoin='round';c.lineWidth=2.8;c.strokeStyle='#301c26';c.fillStyle='#ff4141'
 c.globalAlpha=steady.matches?1:.74+.26*Math.cos(now*.0048)
 let used=[],scale=clamp(8/size,.56,1)
 for(let [k,alerts] of needs){
 let [x,z]=pos(k),wing=s.wings[k],large=s.plots[k]?.big
 if(wing){let [u,v]=pos(wing);x=(x+u)/2;z=(z+v)/2}
 if(large){x+=.5;z+=.5}
 let height=levelAt(k)>1?buildingHeight(k):s.map[k]==='Casa'?(large?1.19:.86):s.map[k]==='Loja'?.76:buildingHeight(k)
 let v=noticePos.set(x,height+.07,z).project(cam)
 if(Math.abs(v.x)>1.05||Math.abs(v.y)>1.05||Math.abs(v.z)>1)continue
 let X=(1+v.x)*w/2,Y=(1-v.y)*h/2-11*scale,N=Math.min(2,alerts.length)
 if(used.some(([u,b])=>Math.abs(X-u)<44*scale&&Math.abs(Y-b)<23*scale))continue
 used.push([X,Y])
 for(let i=0;i<N;i++){
 let n=alerts[(i+(alerts.length>2?2*Math.floor(now/2400):0))%alerts.length],p=glyphs[n]
 c.save();c.translate(X+(i-(N-1)/2)*23*scale,Y);c.scale(scale,scale);c.translate(-12,-12);c.stroke(p);c.fill(p);c.restore()
 }
 if(used.length>=90)break
 }
}

function loop(now){
 biome.timer.value=time
 audioCity.tick(!financePanels.has(panel)&&mode&&rate&&!quote.open&&!uiModal.open&&!draft&&!document.hidden,audibleCity)
 if(quote.open||uiModal.open||draft){noticeLayer.hidden=true;last=now;drawCity();requestAnimationFrame(loop);return}
 if(financePanels.has(panel)){
  if(dirtyView){drawCity();drawNeeds(now);dirtyView=false}
  last=now;requestAnimationFrame(loop);return
 }
 if(!mode){angle+=.00075;view()}
 
 let real=Math.max(0,(now-last)/1000),dt=document.hidden?0:Math.min(.25,real)*(mode?rate:1);last=now;runRoads(rate&&!document.hidden?Math.min(real,1):0)
 
 if(auto&&(night!==(elapsed>=5.8)||dusk!==(elapsed>=4&&elapsed<5.8))){night=elapsed>=5.8;dusk=elapsed>=4&&!night;lighting()}
 if(dt>0){
   ticks+=dt
   while(ticks>=1/30-1e-9){
    ticks-=1/30;time+=1/30;move(1/30);buildZones(1/30)
    if(mode&&!founding())elapsed=advance(elapsed,1/30,cycle)
   }
  }animateSites();animateWind();drawActors();drawCity();drawNeeds(now);requestAnimationFrame(loop)
}
let offer=null
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone
function showInstall(){
 let btn=$('#install')
 if(btn)btn.hidden=standalone()||(!offer&&localStorageSafe())||location.protocol==='file:'
}
function localStorageSafe(){try{return localStorage.getItem('city.installed')==='yes'}catch{return false}}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();offer=e;showInstall()})
window.addEventListener('appinstalled',()=>{offer=null;try{localStorage.setItem('city.installed','yes')}catch{}showInstall()})
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(console.warn)
async function installCity(){
 if(offer){let prompt=offer;offer=null;await prompt.prompt();await prompt.userChoice;showInstall();return}
 $('#info').textContent=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?'Abra no Safari, toque em Compartilhar e em Adicionar à Tela de Início.':'Abra no Chrome ou Edge e procure Instalar aplicativo ou Adicionar à tela inicial no menu do navegador.'
}

window.addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden)save();else last=performance.now()})
Promise.all(Object.entries(data.models).map(async ([name,v])=>{
 let gltf=await loader.parseAsync(Uint8Array.from(atob(v),s=>s.charCodeAt(0)).buffer,'')
 models[name]=gltf.scene;gltf.scene.updateMatrixWorld(true)
})).then(()=>{
 init(true);size=innerWidth<600?8:10;tilt=.4;lighting();requestAnimationFrame(loop)
 const menu=$('#choices'),info=$('#info'),heading=$('#start h1')
 function page(title,hint=''){
 heading.textContent=title;menu.replaceChildren();menu.scrollTop=0;info.textContent=hint
 }
 function option(label,detail,action,parent=menu){
 let button=document.createElement('button'),note=document.createElement('span')
 button.append(label);if(detail){note.textContent=detail;button.append(note)}
 button.onclick=action;parent.append(button);return button
 }
 function worlds(){
 let list=[]
 try{for(let id of Object.keys(localStorage)){
 let legacy=id.startsWith('gb.city.02.'),m=legacy?id.slice(11):id.startsWith('gb.city.09.')?id.split('.')[3]:''
 if(!['zero','livre','progresso'].includes(m))continue
 try{let d=JSON.parse(localStorage.getItem(id));if(valid(d,m))list.push({id,m,d})}catch{}
 }}catch{info.textContent='Armazenamento indisponível'}
 return list.sort((a,b)=>(b.d.savedAt||0)-(a.d.savedAt||0))
 }
 function launch(m,id,saved,name){
 worldKey=id;mode=m;difficulty=saved?.ec?.mode||(free()?'Criativo':difficulty);elapsed=0;ticks=0;resetActors();home()
 if(saved){
 if(!saved.ec){
  try{if(!localStorage.getItem('backup21.'+id))localStorage.setItem('backup21.'+id,JSON.stringify(saved))}
  catch{mode='';info.textContent='Espaço insuficiente para criar cópia de segurança. Libere espaço antes de migrar.';return}
 }
 s=saved
 }
 else {init(free());s.name=name;if(free()){size=innerWidth<600?20:16;focus.set(2,0,2);view()}}
 select(founding()?'Prefeitura':'Mover',founding()?'Construir':'Mover');commit();if(mode==='zero'&&!stats.pop)guide()
 $('#start').style.display='none';$('main').style.display='block'
 }
 function create(m){
 page('Sua cidade','Escolha um nome para identificar este mundo.')
 let field=document.createElement('input');field.maxLength=30;field.placeholder='Nome da cidade';field.value='Cidade '+(worlds().length+1);menu.append(field)
 let go=option('Criar mundo','',()=>{
 if(!field.value.trim()){field.focus();return}
 launch(m,'gb.city.09.'+m+'.'+Date.now(),null,field.value.trim())
 })
 field.onkeydown=e=>{if(e.key==='Enter')go.click()}
 option('Voltar','',newGame)
 }
 function newGame(){
 page('Novo jogo')
 option('Modo Progresso','Economia e crescimento da população',()=>{
 page('Dificuldade','Ajusta custos, imigração, crédito e riscos.')
 for(let level of ['Fácil','Normal','Difícil'])option(level,'Juros de '+rules[level].rate+'% ao mês',()=>{
 difficulty=level
 page('Progresso','Comece com a Prefeitura gratuita e R$ 5.000.')
 option('Do zero','Rua e Prefeitura prontas',()=>create('zero'))
 option('Com uma vila','Pequena cidade inicial',()=>create('progresso'))
 option('Voltar','',newGame)
 })
 option('Voltar','',newGame)
 })
 option('Criativo · Modo Livre','Recursos ilimitados · Cidade pronta',()=>create('livre'))
 option('Voltar','',initial)
 }
 function resume(){
 let list=worlds()
 page('Continuar',list.length?'Escolha um mundo para jogar.':'Nenhum mundo salvo neste navegador.')
 for(let {id,m,d} of list){
 let row=document.createElement('div');menu.append(row)
 option(d.name,(m==='livre'?'Livre':'Progresso')+' · Dia '+d.day+' · '+d.ages.length+' hab.',()=>launch(m,id,d),row)
 let del=option('Excluir','',async()=>{
 if(await confirmUI('Excluir “'+d.name+'” do dia '+d.day+'? Esta ação é permanente.',{title:'Excluir mundo?',danger:true,action:'Excluir'})){localStorage.removeItem(id);localStorage.removeItem('backup21.'+id);resume()}
 },row);del.className='delete'
 }
 option('Voltar','',initial)
 }
 function initial(){
 page('Minha Cidade','As cidades ficam salvas neste navegador.')
 option('Novo jogo','Progresso ou Livre',newGame)
 option('Continuar','Abrir meus mundos',resume)
 let install=option('Instalar aplicativo','',installCity);install.id='install';install.innerHTML=icon('M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5')+'Instalar aplicativo';showInstall()
 }
 initial()
}).catch(e=>{$('#info').textContent=e.message;console.error(e)})