// Local effects. Audio is unlocked only by an explicit interaction.
export function soundscape(){
 let ctx,out,noise,bed,traffic,engine,work,siren,patrol,fireHorn,accent,preview,until=0,next=0,step=0,bird=0,hammer=0
 const prefs={volume:45,muted:false},key='gb.city.audio.1'
 try{const v=JSON.parse(localStorage.getItem(key));if(v&&Number.isFinite(v.volume)){prefs.volume=Math.max(0,Math.min(v.volume,100));prefs.muted=!!v.muted}}catch{}
 function adjust(){
 if(out)out.gain.setTargetAtTime(prefs.muted||document.hidden?0:(prefs.volume/100)**1.5,ctx.currentTime,.018)
 }
 function save(){adjust();try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
 function source(type,hz,target){
 let src
 if(type==='noise'){
 src=ctx.createBufferSource();src.buffer=noise;src.loop=true
 let filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.74
 src.connect(filter);filter.connect(target)
 }else{src=ctx.createOscillator();src.type=type;src.frequency.value=hz;src.connect(target)}
 return src
 }
 function layer(type,hz){
 let gain=ctx.createGain();gain.gain.value=0;gain.connect(out)
 let src=source(type,hz,gain);src.start()
 return {src,set(level){gain.gain.setTargetAtTime(level,ctx.currentTime,.095)}}
 }
 function wake(){
 if(document.hidden)return
 try{
 if(!ctx){
 const Audio=window.AudioContext||window.webkitAudioContext
 if(!Audio)return
 ctx=new Audio();out=ctx.createGain();out.gain.value=0;out.connect(ctx.destination)
 noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
 let data=noise.getChannelData(0)
 for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
 bed=layer('noise',530);traffic=layer('noise',1150);engine=layer('triangle',96);work=layer('sawtooth',57);siren=layer('sine',660);patrol=layer('triangle',780);fireHorn=layer('triangle',480);accent=layer('sine',960)
 adjust()
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }catch{ctx=null;out=null}
 }
 function hit(type,from,to,duration,level,delay=0){
 if(!ctx||!out||prefs.muted||!prefs.volume||document.hidden)return
 let t=ctx.currentTime+delay,g=ctx.createGain(),src=source(type,from,g)
 g.connect(out);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 if(src.frequency){src.frequency.setValueAtTime(from,t);src.frequency.exponentialRampToValueAtTime(to,t+duration)}
 src.start(t);src.stop(t+duration+.01);src.onended=()=>{src.disconnect();g.disconnect()}
 }
 function effect(name){
 if(name==='demolish'||name==='crash'){
 hit('triangle',138,34,.62,.29);hit('noise',580,0,.88,.86);hit('noise',2300,0,.43,.26,.11)
 }else if(name==='build'){
 hit('triangle',240,72,.24,.28);hit('noise',1550,0,.13,.24);hit('sine',685,1100,.25,.10,.11)
 }else if(name==='done'){
 hit('sine',670,920,.19,.12);hit('sine',1280,1400,.35,.09,.09)
 }else if(name==='cancel')hit('sine',510,225,.12,.10)
 else hit('sine',740,480,.078,.095)
 }
 function tick(active,scene){
 if(!ctx||ctx.state!=='running')return
 let t=ctx.currentTime
 if(t<next&&active)return
 if(t>=until)preview=null
 next=t+.085
 if((!active&&!preview)||prefs.muted||!prefs.volume){
 for(let l of [bed,traffic,engine,work,siren,patrol,fireHorn,accent])l.set(0)
 return
 }
 let {cars,people,site,rescue,police,fire,night}=scene()
 if(preview){cars=people=site=0;rescue=+(preview==='Ambulância');police=+(preview==='Polícia');fire=+(preview==='Bombeiros')}
 bed.set(night?.035:.06);traffic.set(cars*.145);engine.set(cars*.036)
 engine.src.frequency.setTargetAtTime(86+cars*43+6*Math.sin(t*2.3),t,.12)
 work.set(site*(.033+.008*Math.sin(t*24)));work.src.frequency.setTargetAtTime(62+7*Math.sin(t*4),t,.055)
 // Fast yelp, alternating two-tone and a slow rising/falling wail.
 let yelp=1020+390*Math.sin(t*13),hiLo=t%1.1<.55?940:690,wail=730-300*Math.cos(t*2.6)
 let mix=1/Math.sqrt(Math.max(1,fire+police+rescue))
 patrol.set(police*.245*mix);patrol.src.frequency.setTargetAtTime(yelp,t,.024)
 siren.set(rescue*.205*mix);siren.src.frequency.setTargetAtTime(hiLo,t,.016)
 fireHorn.set(fire*.26*mix);fireHorn.src.frequency.setTargetAtTime(wail,t,.035)
 accent.set(fire*.063*mix);accent.src.frequency.setTargetAtTime(wail*2,t,.035)
 if(site&&t>hammer){hammer=t+.32+Math.random()*.38;hit('noise',960,0,.19,.36*site);hit('triangle',190,86,.16,.14*site)}
 if(people&&t>step){step=t+.32+Math.random()*.12;hit('noise',720+Math.random()*580,0,.115,.23*people)}
 if(t>bird&&!night){bird=t+7+Math.random()*12;hit('sine',2200,3200,.14,.019);hit('sine',2900,1950,.16,.015,.16)}
 }
 for(let event of ['pointerdown','pointerup','touchend','pageshow','focus'])window.addEventListener(event,wake,{capture:true,passive:true})
 window.addEventListener('keydown',wake)
 document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b||b.id==='accept'||b.id==='muteCity')return
 wake();effect(b.id==='decline'||b.classList.contains('close')?'cancel':'tap')},true)
 document.addEventListener('visibilitychange',()=>{
 adjust();if(!ctx)return
 if(document.hidden){preview=null;ctx.suspend().catch(()=>{})}else wake()
 })
 function settings(btn,add){
 add('<label for="cityVolume">Volume do jogo <b id="volumePct"></b></label><input id="cityVolume" type="range" min="0" max="100" step="1">')
 let slider=document.getElementById('cityVolume')
 let toggle=btn('',()=>{prefs.muted=!prefs.muted;if(!prefs.muted&&!prefs.volume)prefs.volume=45;paint();save();effect('tap')})
 toggle.id='muteCity'
 function paint(){
 slider.value=prefs.volume;document.getElementById('volumePct').textContent=prefs.volume+'%'
 toggle.textContent=prefs.muted||!prefs.volume?'Ativar som':'Silenciar'
 }
 slider.oninput=()=>{prefs.volume=+slider.value;prefs.muted=!prefs.volume;paint();save()}
 slider.onchange=()=>effect('tap')
 paint()
 add('<p>Testar sirenes</p>')
 for(let name of ['Polícia','Bombeiros','Ambulância'])btn(name,()=>{
  wake()
  if(!ctx||prefs.muted||!prefs.volume){toggle.textContent='Ativar som';return}
  preview=name;until=ctx.currentTime+2.6;next=0
 })
 add('<hr>')
 }
 return {effect,tick,settings}
}
