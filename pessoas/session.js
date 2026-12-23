"use strict";
/* Session policy follows WeFrotas: active users receive a new window;
   an unanswered inactivity warning ends only this authenticated session. */
const PessoasSession=(()=>{
 const defaults=Object.freeze({duration:10,idle:5,grace:30});
 let policy={...defaults},key="",active=false,lastActivity=0,deadline=0,timer=null,warning=false,previousFocus=null,onExpire=null,onState=null,lastPublished="";
 const getNode=id=>document.getElementById(id);
 const storageGet=s=>{try{return localStorage.getItem(key+s);}catch{return null;}};
 const storageSet=(s,v)=>{try{localStorage.setItem(key+s,String(v));return true;}catch{return false;}};
 const valid=p=>Number.isInteger(p?.duration)&&p.duration>=2&&p.duration<=60&&Number.isInteger(p.idle)&&p.idle>=1&&p.idle<p.duration&&Number.isInteger(p.grace)&&p.grace>=10&&p.grace<=120;
 const readPolicy=()=>{try{const p=JSON.parse(storageGet(":policy"));return valid(p)?p:{...defaults};}catch{return {...defaults};}};
 const settings=()=>({...policy});
 const snapshot=()=>active?{activity:Math.max(lastActivity,readTime(":activity")),deadline}:null;
 function publish(){const state=snapshot();if(!state)return;const fingerprint=JSON.stringify(state);if(fingerprint!==lastPublished){lastPublished=fingerprint;onState?.(state);}}
 const elapsed=()=>Math.max(0,Date.now()-Math.max(lastActivity,readTime(":activity")));
 const readTime=s=>{const n=Number(storageGet(s)),now=Date.now();return Number.isFinite(n)&&n>0&&n<=now+(s===":deadline"?policy.duration*60000+1000:1000)?n:0;};
 const touch=()=>{lastActivity=Date.now();storageSet(":activity",lastActivity);};
 const updateDeadline=()=>{deadline=Date.now()+policy.duration*60000;storageSet(":deadline",deadline);};
 function controls(show){const el=getNode("session-controls");if(el)el.hidden=!show;}
 function dismissWarning(restore=true){
  const box=getNode("session-warning");if(box?.open)box.close();
  if(warning&&restore&&previousFocus?.isConnected)try{previousFocus.focus({preventScroll:true});}catch{}
  warning=false;previousFocus=null;
 }
 function stop(){clearTimeout(timer);timer=null;active=false;dismissWarning(false);controls(false);lastActivity=0;deadline=0;key="";onExpire=null;onState=null;lastPublished="";}
 function expire(){if(!active)return;const cb=onExpire,p={...policy};stop();cb?.(p);}
 function showWarning(seconds){
  const box=getNode("session-warning");if(!box)return;
  if(!warning){warning=true;previousFocus=document.activeElement;getNode("session-idle-description").textContent=policy.idle===1?"Já se passou 1 minuto sem atividade. Para continuar, renove sua sessão.":"Já se passaram "+policy.idle+" minutos sem atividade. Para continuar, renove sua sessão.";if(!box.open)box.showModal();getNode("session-continue").focus({preventScroll:true});}
  getNode("session-idle-countdown").textContent=String(seconds);
  getNode("session-idle-unit").textContent=seconds===1?"segundo.":"segundos.";
 }
 function check(){
  clearTimeout(timer);timer=null;if(!active)return false;
  const now=Date.now(),inactive=elapsed(),idleMs=policy.idle*60000,limit=idleMs+policy.grace*1000;
  if(inactive>=limit){expire();return false;}
  deadline=Math.max(deadline,readTime(":deadline"));
  if(inactive>=idleMs)showWarning(Math.max(1,Math.ceil((limit-inactive)/1000)));
  else {dismissWarning();if(now>=deadline)updateDeadline();}
  const secs=Math.max(0,Math.ceil((deadline-now)/1000)),clock=getNode("session-clock");
  if(clock){const value=String(Math.floor(secs/60)).padStart(2,"0")+":"+String(secs%60).padStart(2,"0");if(clock.textContent!==value)clock.textContent=value;}
  controls(true);publish();
  timer=setTimeout(check,Math.max(1,Math.min(1000,limit-inactive,inactive<idleMs?idleMs-inactive:1000)));
  return true;
 }
 function renew(){
  if(!active||elapsed()>=policy.idle*60000+policy.grace*1000){if(active)expire();return false;}
  touch();updateDeadline();dismissWarning();return check();
 }
 function start(userId,expireCallback,resume=null,stateCallback=null){
  stop();key="pessoas:session:v1:"+String(userId);policy=readPolicy();active=true;onExpire=expireCallback;onState=stateCallback;
  if(resume!==null){
   const now=Date.now();
   if(!Number.isSafeInteger(resume?.activity)||resume.activity<=0||resume.activity>now+1000||!Number.isSafeInteger(resume?.deadline)||resume.deadline<=0||resume.deadline>now+60*60000+1000){expire();return false;}
   lastActivity=resume.activity;deadline=resume.deadline;
  }else{touch();updateDeadline();}
  return check();
 }
 function activity(event){
  if(!active||!event.isTrusted||document.hidden)return;
  // Reload shortcuts and modifier keys are not activity. User scrolling is
  // tracked by wheel/touch/pointer/keys, not scroll restoration on navigation.
  if(event.type==="keydown"&&(["F5","Control","Meta","Alt","Shift"].includes(event.key)||((event.ctrlKey||event.metaKey)&&String(event.key).toLowerCase()==="r")))return;
  // Check absolute timestamps before accepting an event after a suspended tab.
  const inactive=elapsed();if(inactive>=policy.idle*60000){check();return;}
  if(warning)return;
  if(Date.now()-lastActivity>=1000){touch();check();}
 }
 function save(next){
  if(!active||!valid(next))throw Error("Escolha uma sessão de 2 a 60 minutos, aviso de 1 a 59 minutos (menor que a sessão) e tolerância de 10 a 120 segundos.");
  if(!check()||warning)throw Error("Renove a sessão antes de modificar os tempos.");
  policy={...next};const saved=storageSet(":policy",JSON.stringify(policy));touch();updateDeadline();check();return saved;
 }
 for(const name of ["pointerdown","keydown","wheel","touchstart"])window.addEventListener(name,activity,{capture:true,passive:true});
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&active)check();});
 window.addEventListener("pageshow",()=>{if(active)check();});
 window.addEventListener("storage",event=>{
  if(!active||!event.key?.startsWith(key+":"))return;
  if(event.key===key+":policy"){policy=readPolicy();deadline=readTime(":deadline")||Date.now()+policy.duration*60000;}
  if(event.key===key+":deadline")deadline=readTime(":deadline")||deadline;
  check();
 });
 getNode("session-renew").addEventListener("click",renew);
 getNode("session-continue").addEventListener("click",renew);
 getNode("session-warning").addEventListener("cancel",event=>event.preventDefault());
 return {start,stop,check,renew,settings,save,defaults,snapshot,isActive:()=>active};
})();
