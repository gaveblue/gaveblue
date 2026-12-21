importScripts('wasm-v3.js')
let session,loaded=false,busy=false,unlockedState=false
const progress=text=>postMessage({text})
function unlocked(name,error){busy=false;unlockedState=!error;postMessage({unlocked:!error,name,error})}
function finish(body,error){const s=session;session=null;busy=false;try{s?.ws.close()}catch{};postMessage({body,error})}
function forward(data){let s=session;if(!s||s.closed)return false;if(s.ready)s.ws.send(data);else s.queue.push(data);return true}
const base=a=>btoa(String.fromCharCode(...new Uint8Array(a)))
function connectRelay(){
 progress('Estabelecendo conexão segura com a Sefaz…')
 const ws=new WebSocket('wss://wkssfugzghwifaddagfr.supabase.co/functions/v1/wedanfe-sefaz')
 const s=session={ws,ready:false,sent:false,queue:[],closed:false}
 ws.binaryType='arraybuffer'
 ws.onmessage=async({data})=>{
 if(session!==s)return
 try{
 if(s.ready){if(typeof data!=='string')receiveTLS(new Uint8Array(data));return}
 if(s.sent&&data==='ok'){s.ready=true;for(const b of s.queue)ws.send(b);s.queue=[];progress('Consultando a Sefaz…');return}
 if(s.sent||typeof data!=='string'||!/^WeDANFE:consulta:v1:[a-f0-9-]{36}$/.test(data))throw Error()
 s.sent=true
 const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},false,['sign','verify'])
 const pub=base(await crypto.subtle.exportKey('spki',pair.publicKey))
 const sig=base(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,new TextEncoder().encode(data)))
 if(session===s)ws.send(JSON.stringify({pub,sig}))
 }catch{try{ws.close()}catch{}}}
 ws.onerror=()=>{try{ws.close()}catch{}}
 ws.onclose=()=>{if(session===s&&!s.closed){s.closed=true;receiveTLS(new Uint8Array())}}
}
onmessage=async({data})=>{
 if(busy)return
 busy=true
 try{
 if(data.type==='unlock'){
 if(!loaded){
 progress('Preparando a leitura segura do A1…')
 const go=new Go()
 const r=await fetch('tls-v3.bin',{integrity:'sha256-C1Ttdclg7A7SlYiisZc4UCW9A1N9KPHnDPGBVpmzQQI='})
 if(!r.ok)throw Error()
 const binary=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const mod=await WebAssembly.instantiate(binary,go.importObject)
 go.run(mod.instance).catch(()=>postMessage({fatal:true,error:'Falha na leitura do certificado.'}))
 loaded=true
 }
 unlockA1(data)
 }else if(data.type==='query'&&unlockedState){beginTLS(data)}
 else{busy=false;postMessage({error:'Desbloqueie o certificado.'})}
 }catch{busy=false;postMessage({fatal:true,error:'Não foi possível iniciar a operação segura. Atualize o navegador.'})}
}
