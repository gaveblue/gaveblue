window.tripTest=()=>{
 mode='zero';worldKey='qa';rate=0;init(false)
 Object.assign(s.map,{'-9,1':'Aterro','-8,-1':'Polícia','-7,1':'Bombeiros','-6,-1':'Hospital','-2,1':'Casa','-1,1':'Loja','0,1':'Casa'})
 refresh();resetActors()
 const results={}
 for(const service of ['Aterro','Polícia','Bombeiros','Carga','Hospital','Civil']){
  resetActors();time=0;nextEntry=1e6;unitClock=1e6
  const med=service==='Hospital',car=service==='Civil'
  const a=car?actors[0]:cityUnits.find(q=>q.service===service)
  const g=med?ambulance:a.g
  s.calls=[];s.safety.open=[];s.beds=[];delete s.barriers['-4,0']
  if(med)s.calls.push({k:'-2,0',injured:1})
  else if(car)nextEntry=0
  else{
   let home=service==='Aterro'?'-9,0':service==='Polícia'?'-8,0':service==='Bombeiros'?'-7,0':'-6,0'
   let job={base:home.replace(',0',service==='Polícia'||service==='Carga'?',-1':',1')}
   let path=route(home,'-2,0')
   if(service==='Aterro'){
    job.bag=bags.find(b=>b.k==='-2,1')
    let trip=collectionPath(home,job.bag);path=trip.path;job.back=trip.back
   }else if(service!=='Carga'){
    job.event={fire:service==='Bombeiros',street:'-2,0',k:'-2,1',day:1}
    s.safety.open.push(job.event)
   }
   if(!launchUnit(a,home,path,job))throw Error('launch '+service)
  }
  let max=0,stopped=0,prev=null,done=false
  for(let i=0;i<1800;i++){
   if(i===45){s.barriers['-4,0']=5;planWaste()}
   if(i===320){delete s.barriers['-4,0'];planWaste();unitClock=1e6}
   if(i===45)unitClock=1e6
   time+=1/30;move(1/30)
   if(!g.visible&&prev){
    if(car?g.position.x>-23:med?s.beds.length!==1:g.position.distanceTo(new V(...[parseInt(a.k),0,0]))>1.1||!a.returning&&Math.abs(g.position.z)<.8)throw Error('early exit '+service+' '+i+' '+g.position.toArray())
    done=true;break
   }
   if(!g.visible)continue
   if(prev)max=Math.max(max,prev.distanceTo(g.position))
   if(a?.working||med&&s.calls[0]?.index===s.calls[0]?.pickup&&s.calls[0]?.loading>0){
    if(Math.abs(g.position.x+2)>.05)throw Error('wrong stop')
    if(prev&&prev.distanceTo(g.position)<.0001)stopped++
   }
   prev=g.position.clone()
  }
  results[service]={done,max,stopped,solved:s.safety.open.length===0,removed:clearedBags.size,k:a?.k,goal:a?.goal}
 }
 return results
}
window.busTest=()=>{
 resetActors();time=0;unitClock=nextEntry=1e6
 Object.assign(s.map,{'-9,-1':'Terminal de ônibus','-1,-1':'Ponto de ônibus'})
 s.ages=[22,33,47];refresh();unitClock=1e6
 const a=actors.find(q=>q.bus)
 let stopped=false,returned=false,prev=null,max=0
 for(let i=0;i<1300;i++){
  time+=1/30;move(1/30)
  if(prev&&!a.g.visible)throw Error('bus hidden')
  if(a.g.visible){
   if(prev)max=Math.max(max,prev.distanceTo(a.g.position))
   prev=a.g.position.clone()
   if(a.k==='-1,0'&&a.wait>0)stopped=true
   if(stopped&&a.k==='-9,0'&&a.wait>0){returned=true;break}
  }
 }
 return {stopped,returned,max}
}
window.testAir=()=>{
 resetActors();mode='zero';init(false);time=0;rate=0
 Object.assign(s.map,{'-9,1':'Polícia','-8,-1':'Hospital','-7,1':'Bombeiros','-2,1':'Casa','-1,1':'Loja'})
 refresh()
 if(pads.size)throw Error('level1')
 Object.assign(s.levels,{'-9,1':2,'-8,-1':2,'-7,1':2})
 refresh()
 if(pads.size!==3)throw Error('pads '+pads.size)
 s.calls=[{k:'0,0',injured:2}]
 s.safety.open=[{k:'-2,1',street:'-2,0',day:1,fire:false},{k:'-1,1',street:'-1,0',day:1,fire:true}]
 let local={},arrived={},complete
 for(let i=0;i<285;i++){
  time+=1/30;move(1/30)
  if(i===0&&Object.keys(s.airFlights).length!==3)throw Error('dispatch')
  if(cityUnits.some(a=>a.event)||ambulance.visible)throw Error('duplicate')
  if(i===25){s=JSON.parse(JSON.stringify(s));refresh()}
  if(i===40||i===90){drawActors();drawCity();if(airHull.count!==6)throw Error('meshes')}
  for(let f of Object.values(s.airFlights))if(f.stage==='local'){local[f.type]=(local[f.type]||0)+1;arrived[f.type]??=time}
  if(!Object.keys(s.airFlights).length){complete=time;break}
 }
 if(!complete||s.safety.solved!==2||s.calls.length||s.beds.length!==1||s.beds[0].count!==2||Object.keys(local).length!==3)throw Error(JSON.stringify([s.airFlights,s.beds,s.safety]))
 s.calls=[{k:'0,0',injured:1},{k:'-1,0',injured:1}]
 airClock=dispatchAfter=0;move(1/30)
 if(!ambulance.visible||s.calls.filter(q=>q.air).length!==1)throw Error('overflow')
 return {arrived,local,complete}
}
