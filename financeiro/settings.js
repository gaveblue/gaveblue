"use strict";
// Lucide icons are bundled locally; no third-party scripts or data requests.
document.querySelectorAll("[data-icon]").forEach(el=>{el.innerHTML=icon(el.dataset.icon)});
const actionIcons=[
 ["[data-launch]","plus"],["[data-import]","upload"],["[data-report][data-action=pdf]","file-text"],["[data-report][data-action=print]","printer"],
 ["#newTop,#saveScenario,#newProposal,#propAddPart,#newBlank","plus"],["#exportFlow,#templateDownload,#backupDownload,#downloadProposal,#exportScenarioText,#transferDownload","download"],
 ["#saveProposal","file-check"],["#bulkProposal","file-text"],["#bulkDate,#bulkBusiness,#businessAll","calendar-days"],["#openReset,#resetExecute","trash-2"],
 ["[for=backupRestore],#importScenarioText,#transferImportApply","upload"],["#backupText,#transferCopy","file-text"],["#baseSetupForm button","circle-check"]
];
for(const [selector,glyph] of actionIcons)document.querySelectorAll(selector).forEach(el=>{const old=el.innerHTML;if(!el.querySelector("svg"))el.innerHTML=icon(glyph)+old.replace(/^\s*[+＋]\s*/,"")});
document.querySelectorAll(".iconbtn").forEach(el=>{el.innerHTML=icon("x")});
function renderBaseSettings(){const o=fresh();$("baseStart").value=o.start;$("baseEnd").value=o.end;$("baseOpeningInput").value=money(o.opening);$("companyName").value=companyName;$("baseSetupError").textContent=""}
const renderDataWithoutSettings=renderDataPage;
renderDataPage=function(){renderDataWithoutSettings();renderBaseSettings()};
$("openBaseSetup").onclick=()=>{tab("data");$("baseSetupPanel").scrollIntoView({behavior:"smooth",block:"center"})};
$("baseSetupForm").onsubmit=async e=>{
 e.preventDefault();const start=$("baseStart").value,end=$("baseEnd").value,opening=readMoney($("baseOpeningInput").value),company=$("companyName").value.trim(),button=e.submitter||$("baseSetupForm").querySelector("button");
 const o=fresh();try{
  if(!dateValid(start)||!dateValid(end)||end<start||end>dateAdd(start,730)||!Number.isSafeInteger(opening))throw Error("Informe intervalo de até dois anos e saldo inicial válido.");
  const dates=[...o.base.map(t=>t.date),...Object.keys(o.receipts)];if(dates.some(d=>d<start))throw Error("Existem pagamentos ou recebimentos antes da data inicial. Escolha uma data anterior.");
  if(company.length>80)throw Error("O nome da empresa deve ter até 80 caracteres.");
  button.disabled=true;companyName=company;await LocalDB.setItem("financeiro-company-v1",company);
  originalBase={...o,start,end,opening,openingBaseline:opening};if(isOriginal())state=fresh();if(!await persist())throw Error("Não foi possível salvar a base Original.");if(activeTab==="data")render();toast("Configurações atualizadas.")
 }catch(err){$("baseSetupError").textContent=err.message}finally{button.disabled=false}
};
$("openReset").onclick=()=>{$("resetConfirm").value="";$("resetError").textContent="";$("resetExecute").disabled=true;$("resetDialog").showModal()};
$("resetConfirm").oninput=()=>{$("resetExecute").disabled=$("resetConfirm").value.trim()!=="LIMPAR"};
$("resetForm").onsubmit=async e=>{
 e.preventDefault();if($("resetConfirm").value.trim()!=="LIMPAR")return;
 $("resetExecute").disabled=true;try{const blank=emptyOriginal();await LocalDB.replaceAll({[KEY]:JSON.stringify({original:blank,current:blank,saved:[]}),[HOLIDAY_KEY]:"[]",[PROPOSALS_KEY]:"[]","financeiro-company-v1":""});location.reload()}catch(err){$("resetError").textContent="Não foi possível limpar os dados. Tente novamente.";$("resetExecute").disabled=false}
};
function makeBackup(){return {format:"gaveblue-financeiro",version:1,exportedAt:new Date().toISOString(),original:copy(originalBase),current:copy(state),saved:copy(saved),holidays:copy(extraHolidays),proposals:copy(storedProposals),company:companyName}}
$("backupDownload").onclick=()=>{const blob=new Blob([JSON.stringify(makeBackup(),null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="financeiro-backup-"+todayISO()+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)};
// Validate the backup before writing any record. Restoring uses one exclusive IDB transaction.
function validatedBackup(b){
 const bad=()=>{throw Error("Backup inválido ou incompatível com este sistema.")},obj=x=>x&&typeof x==="object"&&!Array.isArray(x),str=(v,max)=>typeof v==="string"&&v.length<=max,amt=v=>Number.isSafeInteger(v)&&v>=0&&v<=9999999999999;
 function screen(x,original=false){
  if(!obj(x)||!str(x.id,120)||invalidId(x.id)||!str(x.name,160)||!dateValid(x.start)||!dateValid(x.end)||x.end<x.start||x.end>dateAdd(x.start,730)||!Number.isSafeInteger(x.opening)||!Number.isSafeInteger(x.openingBaseline)||!Array.isArray(x.base)||x.base.length>5000||!obj(x.receipts)||!obj(x.receiptBaseline)||!obj(x.changes))bad();
  if(original!== (x.id==="original"))bad();
  const seen=new Set(),base=x.base.map(t=>{if(!obj(t)||!str(t.id,120)||!t.id||invalidId(t.id)||seen.has(t.id)||!str(t.name,160)||!t.name||!str(t.nota,60)||!str(t.type,60)||!dateValid(t.date)||t.date<x.start||!amt(t.amount)||t.amount<=0)bad();seen.add(t.id);return {id:t.id,name:t.name,nota:t.nota,type:t.type,date:t.date,amount:t.amount,source:str(t.source,30)?t.source:"",company:str(t.company,60)?t.company:"",status:str(t.status,60)?t.status:"",provision:str(t.provision,30)?t.provision:""}});
  const receipts=v=>{const out={};for(const [key,value] of Object.entries(v)){if(!dateValid(key)||key<x.start||!amt(value))bad();out[key]=value}return out};
  const changes={};for(const [id,val] of Object.entries(x.changes)){if(original||!seen.has(id)||!obj(val)||!Array.isArray(val.parts)||!val.parts.length||val.parts.length>1000)bad();const parts=val.parts.map(p=>{if(!obj(p)||!dateValid(p.date)||p.date<x.start||!amt(p.amount)||p.amount<=0)bad();return{date:p.date,amount:p.amount}});changes[id]={parts}}
  return {id:x.id,name:x.name,start:x.start,end:x.end,opening:x.opening,openingBaseline:x.openingBaseline,base,receipts:receipts(x.receipts),receiptBaseline:receipts(x.receiptBaseline),changes}
 }
 if(!obj(b)||b.format!=="gaveblue-financeiro"||b.version!==1||!Array.isArray(b.saved)||!Array.isArray(b.holidays)||!Array.isArray(b.proposals)||!str(b.company,80)||b.saved.length>200||b.proposals.length>2000||b.holidays.length>1000||b.holidays.some(d=>!dateValid(d)))bad();
 const original=screen(b.original,true),saved=b.saved.map(x=>screen(x)),current=screen(b.current,b.current?.id==="original");if(new Set(saved.map(s=>s.id)).size!==saved.length||current.id!=="original"&&!saved.some(s=>s.id===current.id))bad();
 const proposals=b.proposals.map(p=>{if(!obj(p)||!str(p.id,120)||!p.id||!str(p.supplier,160)||!str(p.nf,160)||!str(p.due,160)||!str(p.notes,500)||!str(p.company??b.company,80)||!Array.isArray(p.parts)||p.parts.length>120||p.parts.some(t=>!obj(t)))bad();try{return normalizeProposal({id:p.id,supplier:p.supplier,nf:p.nf,due:p.due,notes:p.notes,company:p.company??b.company,original:p.original,parts:p.parts.map(t=>({date:t.date,amount:t.amount})),source:str(p.source,220)?p.source:"",updated:str(p.updated,40)?p.updated:""})}catch{bad()}});
 return {[KEY]:JSON.stringify({original,current,saved}),[HOLIDAY_KEY]:JSON.stringify(b.holidays),[PROPOSALS_KEY]:JSON.stringify(proposals),"financeiro-company-v1":b.company}
}
$("backupRestore").onchange=async e=>{
 const file=e.target.files[0];if(!file)return;$("backupError").textContent="";
 try{if(file.size>40*1024*1024)throw Error("Backup maior que 40 MB.");const entries=validatedBackup(JSON.parse(await file.text()));if(!confirm("Restaurar este backup? Todos os dados financeiros atuais deste navegador serão substituídos."))return;await LocalDB.replaceAll(entries);location.reload()}catch(err){$("backupError").textContent=err.message||"Backup inválido."}finally{e.target.value=""}
};
if(activeTab==="data")renderBaseSettings();

// Transfer a single scenario without deleting or exporting unrelated simulations.
function makeScenarioPackage(s=state){return {format:"gaveblue-financeiro-scenario",version:1,exportedAt:new Date().toISOString(),scenario:copy(s)}}
function validatedScenarioPackage(b){
 if(!b||b.version!==1||!["gaveblue-financeiro-scenario","gaveblue-financeiro"].includes(b.format))throw Error("Arquivo de cenário incompatível.");
 const data=b.format==="gaveblue-financeiro-scenario"?b.scenario:b.current;
 if(!data||typeof data!=="object"||typeof data.name!=="string")throw Error("Cenário inválido.");
 const candidate={...data,id:"transfer-scenario",name:data.name.trim()||"Cenário importado"};
 const baseline={...candidate,id:"original",name:"Original",opening:candidate.openingBaseline,receipts:copy(candidate.receiptBaseline||{}),changes:{}};
 const checked=validatedBackup({format:"gaveblue-financeiro",version:1,original:baseline,current:candidate,saved:[candidate],holidays:[],proposals:[],company:""});
 return JSON.parse(checked[KEY]).current;
}
let transferFilename="cenario.json";
function openTransferExport(payload,title,note,filename){
 transferFilename=filename;$("transferExportTitle").textContent=title;$("transferExportNote").textContent=note;
 $("transferExportText").value=JSON.stringify(payload);$("transferExportStatus").textContent="";$("transferExportDialog").showModal();
}
function downloadTransfer(content,filename){const url=URL.createObjectURL(new Blob([content],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
$("exportScenarioText").onclick=()=>openTransferExport(makeScenarioPackage(),"Exportar cenário · "+state.name,"Inclui a base, saldo inicial, recebimentos e pagamentos renegociados deste cenário.",("cenario-"+state.name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9_-]+/g,"_").slice(0,60)+".json"));
$("backupText").onclick=()=>openTransferExport(makeBackup(),"Backup completo em texto","Inclui todas as simulações, base original, propostas, feriados e configurações do navegador.","financeiro-backup-"+todayISO()+".json");
$("transferSelect").onclick=()=>{$("transferExportText").focus();$("transferExportText").select();$("transferExportStatus").textContent="Texto selecionado. Pressione Ctrl+C."};
$("transferCopy").onclick=async()=>{
 const content=$("transferExportText").value;
 try{await navigator.clipboard.writeText(content);$("transferExportStatus").textContent="Texto copiado."}
 catch{$("transferExportText").focus();$("transferExportText").select();let copied=false;try{copied=document.execCommand("copy")}catch{}$("transferExportStatus").textContent=copied?"Texto copiado.":"Texto selecionado. Pressione Ctrl+C para copiar."}
};
$("transferDownload").onclick=()=>downloadTransfer($("transferExportText").value,transferFilename);
$("importScenarioText").onclick=()=>{$("transferImportText").value="";$("transferImportFile").value="";$("transferImportError").textContent="";$("transferImportDialog").showModal()};
$("transferImportFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>40*1024*1024)throw Error("Arquivo maior que 40 MB.");$("transferImportText").value=await file.text();$("transferImportError").textContent=""}catch(err){$("transferImportError").textContent=err.message}};
$("transferImportApply").onclick=async()=>{
 const button=$("transferImportApply"),originalState=copy(state),originalSaved=copy(saved);button.disabled=true;
 try{const raw=$("transferImportText").value.trim();if(!raw||raw.length>40*1024*1024)throw Error("Cole um JSON válido, de até 40 MB.");
  const imported=validatedScenarioPackage(JSON.parse(raw));if(saved.length>=200)throw Error("Limite de 200 cenários atingido. Exporte e remova algum antes de importar.");
  let base=imported.name==="Original"?"Original importado":imported.name.slice(0,140),name=base,n=2;while(saved.some(s=>s.name.toLocaleLowerCase("pt-BR")===name.toLocaleLowerCase("pt-BR")))name=base+" ("+(n++)+")";
  state={...imported,id:uid(),name};chosen.clear();if(!await persist()){state=originalState;saved=originalSaved;throw Error("Não foi possível salvar o cenário importado.");}
  $("transferImportDialog").close();tab("dashboard");toast("Cenário importado sem alterar os demais.")
 }catch(err){$("transferImportError").textContent=err instanceof SyntaxError?"O texto não contém um JSON válido.":err.message}finally{button.disabled=false}
};
