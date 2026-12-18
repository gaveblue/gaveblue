"use strict";
// The only persistent store is IndexedDB. Legacy keys are migrated transactionally.
const LocalDB=(()=>{
 let db,cache=new Map(),queue=Promise.resolve(),locked=false;
 const keys=["covre-caixa-20261217-v1","covre-caixa-20261217-v1-holidays","covre-caixa-propostas-v1","financeiro-company-v1"];
 const store="records",marker="migrated-v1";
 function status(text,error=false){const node=document.getElementById("storageStatus");if(node){node.textContent=text;node.classList.toggle("storage-error",error)}}
 function transaction(work){return new Promise((resolve,reject)=>{const tx=db.transaction(store,"readwrite");try{work(tx.objectStore(store))}catch(e){tx.abort();reject(e);return}tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error||Error("Falha ao gravar os dados."));tx.onabort=()=>reject(tx.error||Error("Gravação cancelada."))})}
 function enqueue(work){const result=queue.then(work);queue=result.catch(()=>{});return result}
 async function init(){
  db=await new Promise((resolve,reject)=>{const req=indexedDB.open("gaveblue-financeiro-v1",1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(store))req.result.createObjectStore(store)};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(Error("Feche outras abas do financeiro e recarregue."))});
  db.onversionchange=()=>{db.close();locked=true;status("Reabra o sistema para continuar.",true)};
  cache=await new Promise((resolve,reject)=>{const tx=db.transaction(store,"readonly"),map=new Map(),r=tx.objectStore(store).openCursor();r.onsuccess=()=>{const cur=r.result;if(cur){map.set(cur.key,cur.value);cur.continue()}};tx.oncomplete=()=>resolve(map);tx.onerror=()=>reject(tx.error)});
  if(!cache.has(marker)){
   const old=new Map();for(const key of keys){try{const value=localStorage.getItem(key);if(value!==null)old.set(key,value)}catch{}}
   await transaction(s=>{for(const [key,value] of old)if(!cache.has(key))s.put(value,key);s.put(true,marker)});
   for(const [key,value] of old)if(!cache.has(key))cache.set(key,value);cache.set(marker,true);
   for(const key of old.keys())try{localStorage.removeItem(key)}catch{}
  }
  status("Dados locais • IndexedDB");
 }
 function setItem(key,value){
  if(locked)return Promise.reject(Error("Banco de dados indisponível."));
  status("Salvando…");
  return enqueue(async()=>{await transaction(s=>s.put(value,key));cache.set(key,value);status("Dados salvos neste navegador")}).catch(err=>{status("Falha ao salvar • tente novamente",true);throw err})
 }
 async function replaceAll(entries){
  locked=true;status("Salvando…");
  try{await enqueue(()=>transaction(s=>{s.clear();s.put(true,marker);for(const [key,value] of Object.entries(entries))s.put(value,key)}));cache=new Map([[marker,true],...Object.entries(entries)]);for(const key of keys)try{localStorage.removeItem(key)}catch{};status("Dados salvos neste navegador")}catch(err){locked=false;status("Falha ao salvar",true);throw err}
 }
 return {init,getItem:key=>cache.get(key)??null,setItem,replaceAll,flush:()=>queue,status};
})();
async function bootFinanceiro(){
 try{await LocalDB.init();for(const src of ["icons.js","data.js","analysis.js","charts.js","dashboard.js","app.js","report.js","import.js","proposal.js","settings.js"])await new Promise((ok,fail)=>{const script=document.createElement("script");script.src=src+"?v=15";script.onload=ok;script.onerror=()=>fail(Error("Falha ao carregar "+src));document.body.appendChild(script)});document.body.classList.remove("booting")}
 catch(err){console.error(err);document.getElementById("bootMessage").textContent="Não foi possível abrir o armazenamento local. Habilite o IndexedDB, feche outras abas do sistema e recarregue a página."}
}
bootFinanceiro();
