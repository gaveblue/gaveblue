importScripts('wasm_exec.js')
let ws,ready=false,sent=false,queue=[],ended=false
const progress=text=>postMessage({text})
function finish(body,error){if(ended)return;ended=true;postMessage({body,error});ws?.close()}
function forward(data){if(ended)return false;if(ready)ws.send(data);else queue.push(data);return true}
const base=a=>btoa(String.fromCharCode(...new Uint8Array(a)))
function connectRelay(){
 progress('Estabelecendo conexão segura com a Sefaz…')
 ws=new WebSocket('wss://wkssfugzghwifaddagfr.supabase.co/functions/v1/wedanfe-sefaz')
 ws.binaryType='arraybuffer'
 ws.onmessage=async({data})=>{
 try{
 if(ready){if(typeof data!=='string')receiveTLS(new Uint8Array(data));return}
 if(sent&&data==='ok'){ready=true;for(const b of queue)ws.send(b);queue=[];progress('Consultando a Sefaz…');return}
 if(sent||typeof data!=='string'||!/^WeDANFE:consulta:v1:[a-f0-9-]{36}$/.test(data))throw Error()
 sent=true
 const pair=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},false,['sign','verify'])
 const pub=base(await crypto.subtle.exportKey('spki',pair.publicKey))
 const sig=base(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',pair.privateKey,new TextEncoder().encode(data)))
 ws.send(JSON.stringify({pub,sig}))
 }catch{finish('','Falha ao estabelecer o canal seguro.')}}
 ws.onerror=()=>finish('','Canal de consulta indisponível. Verifique a rede ou tente novamente mais tarde.')
 ws.onclose=()=>{if(!ended){if(ready)receiveTLS(new Uint8Array());else finish('','Serviço de conexão indisponível. Tente mais tarde.')}}
}
onmessage=async({data})=>{
 try{
 progress('Preparando a leitura segura do A1…')
 const go=new Go()
 const r=await fetch('tls.bin',{integrity:'sha256-Q3a2LS3uc77Vx+yrQfHOE5nGRO+6Y7XGvLKYA+Pewfo='})
 if(!r.ok)throw Error()
 const binary=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const mod=await WebAssembly.instantiate(binary,go.importObject)
 go.run(mod.instance).catch(()=>finish('','Falha na leitura do certificado.'))
 beginTLS(data)
 }catch{finish('','Não foi possível carregar a consulta segura. Use um navegador atualizado e verifique sua internet.')}
}
