"use strict";
// Proposals are independent snapshots; editing one never alters the cash scenario.
const PROPOSALS_KEY="covre-caixa-propostas-v1";
let storedProposals=[];
try{const x=JSON.parse(LocalDB.getItem(PROPOSALS_KEY)||"[]");if(Array.isArray(x))storedProposals=x.filter(p=>p&&p.id&&Array.isArray(p.parts))}catch{}
let proposalDraft=null,proposalDirty=false;
const blankProposal=()=>({id:null,supplier:"",nf:"",due:"",company:companyName,original:0,parts:[{date:startDate(),amount:0}],notes:"",source:"",updated:""});
function proposalMeta(p){return [p.nf?"NF "+p.nf:"",p.due?(p.due.includes(",")?"Vencimentos originais: ":"Vencimento original: ")+p.due:""].filter(Boolean).join(" • ")}
function proposalTotal(p){return sum(p.parts.map(t=>Number.isSafeInteger(t.amount)?t.amount:0))}
function proposalTerms(p){const diff=proposalTotal(p)-p.original;return diff===0?"SEM ACRÉSCIMOS":diff>0?"ACRÉSCIMO: "+money(diff):"DESCONTO: "+money(-diff)}
function sortedProposalParts(p){return p.parts.slice().sort((a,b)=>(a.date||"9999").localeCompare(b.date||"9999"))}
function dueDates(value){const docs=String(value||"").split(/[,;]+/).map(s=>s.trim()).filter(Boolean);if(!docs.length)return null;const dates=docs.map(d=>sheetDate(d));return dates.every(dateValid)?dates.map(formatDate).join(", "):null}
function draftFromForm(){
 const rowEls=[...$("propParts").querySelectorAll(".proposal-part-row")];
 return {...proposalDraft,supplier:$("propSupplier").value.trim(),company:$("propCompany").value.trim(),nf:$("propNF").value.trim(),due:$("propDue").value.trim(),original:readMoney($("propOriginalAmount").value),notes:$("propNotes").value.trim(),
 parts:rowEls.map(r=>({date:r.querySelector(".prop-date").value,amount:readMoney(r.querySelector(".prop-amount").value)}))}
}
function normalizeProposal(p){
 const due=dueDates(p.due);
 if(!p.supplier)throw Error("Informe o fornecedor.");
 if(String(p.company??"").length>80)throw Error("Nome da empresa muito longo.");
 if(p.supplier.length>160||p.nf.length>160||String(p.due).length>160||p.notes.length>500)throw Error("Campos muito longos. Reduza os textos ou divida os documentos em propostas separadas.");
 if(!due)throw Error("Informe o vencimento original no formato DD/MM/AAAA (se houver vários, separe por vírgula).");
 if(!Number.isSafeInteger(p.original)||p.original<=0)throw Error("Informe o valor original da dívida.");
 if(!p.parts.length||p.parts.length>120||p.parts.some(t=>!dateValid(t.date)||!Number.isSafeInteger(t.amount)||t.amount<=0))throw Error("Preencha todos os vencimentos e valores das parcelas.");
 if(!Number.isSafeInteger(proposalTotal(p)))throw Error("O total proposto está acima do limite de cálculo.");
 return {...p,due,parts:sortedProposalParts(p)}
}
function renderSourceOptions(){
 const select=$("propSourceSelect"),old=select.value,q=$("propSourceSearch").value.trim().toLocaleLowerCase("pt-BR"),
 titles=baseTitles().filter(t=>!q||[t.name,t.id,t.nota].join(" ").toLocaleLowerCase("pt-BR").includes(q)).sort((a,b)=>a.name.localeCompare(b.name,"pt-BR")||a.date.localeCompare(b.date));
 select.innerHTML='<option value="">Selecione um título</option>'+titles.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.name+" · Fin. "+t.id+" · NF "+t.nota+" · "+money(t.amount))+'</option>').join("");
 if(titles.some(t=>t.id===old))select.value=old;
 $("propLoadSource").disabled=!select.value;
}
function createProposalFromTitles(ids){
 const titles=baseTitles().filter(t=>ids.includes(t.id));if(!titles.length)throw Error("Selecione pelo menos um título.");
 const supplier=titles[0].name;
 if(titles.some(t=>t.name.trim().toLocaleLowerCase("pt-BR")!==supplier.trim().toLocaleLowerCase("pt-BR")))throw Error("Selecione apenas títulos do mesmo fornecedor para criar a proposta.");
 const m=new Map();for(const t of titles)for(const part of planFor(t))m.set(part.date,(m.get(part.date)||0)+part.amount);
 const notes=[...new Set(titles.map(t=>String(t.nota||"")).filter(n=>n&&n!=="—"))];
 const originalDates=[...new Set(titles.map(t=>t.date))].sort().map(formatDate).join(", ");
 if(supplier.length>160||notes.join(", ").length>160||originalDates.length>160)throw Error("Há muitos documentos ou vencimentos originais. Divida em propostas separadas.");
 return {id:null,supplier,company:companyName,nf:notes.join(", "),due:originalDates,original:sum(titles.map(t=>t.amount)),parts:[...m].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,amount])=>({date,amount})),notes:"",source:"Carregado de "+state.name+" · "+titles.length+" título(s) completo(s).",updated:""}
}
function partMarkup(part,index){return '<div class="proposal-part-row"><input class="prop-date" type="date" aria-label="Vencimento da parcela '+(index+1)+'" value="'+esc(part.date||"")+'"><input class="prop-amount" type="text" data-money inputmode="numeric" aria-label="Valor da parcela '+(index+1)+'" placeholder="R$ 0,00" value="'+esc(part.amount>0?money(part.amount):"")+'"><button type="button" class="remove-part" aria-label="Excluir parcela '+(index+1)+'" data-remove-part="'+index+'">×</button></div>'}
function setProposalDraft(p){
 proposalDraft=copy(p);proposalDirty=false;
 $("propCompany").value=p.company??companyName;$("propSupplier").value=p.supplier||"";$("propNF").value=p.nf||"";$("propDue").value=p.due||"";$("propOriginalAmount").value=p.original>0?money(p.original):"";$("propNotes").value=p.notes||"";
 $("propParts").innerHTML=(p.parts.length?p.parts:[{date:startDate(),amount:0}]).map(partMarkup).join("");
 $("propSourceNote").textContent=p.source||"Ou preencha os dados manualmente abaixo.";
 $("proposalEditorTitle").textContent=p.id?"Editar proposta":"Nova proposta";
 updateProposalPreview();renderSavedProposals()
}
function maybeDiscard(){return !proposalDirty||confirm("Descartar as alterações não salvas desta proposta?")}
function renderPreviewMarkup(p){
 let parts=sortedProposalParts(p);
 const supplier=p.supplier?p.supplier.toLocaleUpperCase("pt-BR"):"NOME DO FORNECEDOR";
 return '<div class="proposal-doc-header"><div class="proposal-doc-brand">'+esc((p.company??companyName)||"FINANCEIRO")+'</div><h2>Proposta de negociação</h2><div class="proposal-doc-supplier">'+esc(supplier)+'</div><div class="proposal-doc-meta">'+esc(proposalMeta(p)||"NF e vencimento original")+'</div></div><div class="proposal-doc-inner"><div class="proposal-doc-debt"><div><span>Valor original da dívida</span><strong>'+money(Number.isSafeInteger(p.original)?p.original:0)+'</strong></div><div class="proposal-doc-terms">'+esc(Number.isSafeInteger(p.original)&&p.original>0?proposalTerms(p):"")+'</div></div><div class="proposal-doc-table"><h3>Proposta de parcelamento</h3><table><thead><tr><th>Vencimento</th><th>Valor a pagar</th></tr></thead><tbody>'+parts.map((t,i)=>'<tr class="'+(i===parts.length-1?"last-installment":"")+'"><td>'+esc(dateValid(t.date)?formatDate(t.date):"—")+'</td><td>'+money(Number.isSafeInteger(t.amount)?t.amount:0)+'</td></tr>').join("")+'<tr class="proposal-doc-total"><td>TOTAL</td><td>'+money(proposalTotal(p))+'</td></tr></tbody></table></div>'+(p.notes?'<div class="proposal-doc-notes"><strong>Observações</strong>'+esc(p.notes)+'</div>':"")+'</div>'
}
function updateProposalPreview(){
 if(!proposalDraft)return;const p=draftFromForm(),total=proposalTotal(p),original=Number.isSafeInteger(p.original)?p.original:0,diff=total-original;
 $("propTotal").textContent=money(total);
 $("propDiffLabel").textContent=diff===0?"Diferença":diff>0?"Acréscimo":"Saldo a distribuir / desconto";
 $("propDiff").textContent=money(Math.abs(diff));$("propDiff").className=diff===0?"pos":"";
 $("proposalPreview").innerHTML=renderPreviewMarkup(p);
 $("proposalSaveStatus").textContent=proposalDirty?"Não salvo":proposalDraft.id?"Salvo":"Rascunho";
 let valid=true;try{normalizeProposal(p)}catch{valid=false}
 $("saveProposal").disabled=$("downloadProposal").disabled=!valid;
 $("propCompleteBalance").disabled=original<=0||!p.parts.length;
 $("propAddPart").disabled=p.parts.length>=120;
 $("propError").textContent=valid&&diff<0?"O total é menor que a dívida original. O documento apresentará o desconto.":"";
}
function renderSavedProposals(){
 const list=storedProposals.slice().sort((a,b)=>(b.updated||"").localeCompare(a.updated||""));
 $("proposalCount").textContent=list.length+" proposta(s)";
 $("proposalList").innerHTML=list.length?list.map(p=>'<div class="proposal-saved-item '+(proposalDraft?.id===p.id?"active":"")+'"><div class="proposal-saved-info"><strong>'+esc(p.supplier)+'</strong><p>'+esc((p.nf?"NF "+p.nf+" · ":"")+p.parts.length+" parcela(s) · "+money(proposalTotal(p)))+'</p></div><div class="proposal-saved-actions"><button type="button" class="btn outline" data-proposal-open="'+esc(p.id)+'">Editar</button><button type="button" class="btn outline" data-proposal-pdf="'+esc(p.id)+'">PDF</button><button type="button" class="textbtn danger" data-proposal-delete="'+esc(p.id)+'">Excluir</button></div></div>').join(""):'<div class="empty">Nenhuma proposta salva.</div>'
}
function renderProposals(){renderSourceOptions();if(!proposalDraft)setProposalDraft(blankProposal());else{updateProposalPreview();renderSavedProposals()}}
async function commitProposals(next){try{await LocalDB.setItem(PROPOSALS_KEY,JSON.stringify(next));storedProposals=next;return true}catch{toast("Não foi possível salvar neste navegador.");return false}}
async function saveCurrentProposal(){
 try{const p=normalizeProposal(draftFromForm());p.id=p.id||uid();p.updated=new Date().toISOString();const next=storedProposals.filter(v=>v.id!==p.id).concat([p]);if(!await commitProposals(next))return;setProposalDraft(p);toast("Proposta salva.")}
 catch(err){$("propError").textContent=err.message}
}
$("propSourceSearch").oninput=renderSourceOptions;$("propSourceSelect").onchange=()=>$("propLoadSource").disabled=!$("propSourceSelect").value;
$("propLoadSource").onclick=()=>{if(!maybeDiscard())return;try{setProposalDraft(createProposalFromTitles([$("propSourceSelect").value]));proposalDirty=true;updateProposalPreview()}catch(e){toast(e.message)}};
$("bulkProposal").onclick=()=>{try{const p=createProposalFromTitles([...new Set(paymentRows().filter(t=>chosen.has(t.id)).map(t=>t.titleId))]);if(!maybeDiscard())return;tab("proposals");setProposalDraft(p);proposalDirty=true;updateProposalPreview()}catch(e){toast(e.message)}};
$("newProposal").onclick=()=>{if(maybeDiscard()){setProposalDraft(blankProposal());$("propSupplier").focus()}};
for(const id of ["propSupplier","propCompany","propNF","propDue","propOriginalAmount","propNotes"])$(id).oninput=()=>{proposalDirty=true;updateProposalPreview()};
$("propParts").addEventListener("input",()=>{proposalDirty=true;updateProposalPreview()});
$("propAddPart").onclick=()=>{const p=draftFromForm();if(p.parts.length>=120)return;const last=p.parts.at(-1);p.parts.push({date:last?.date&&dateValid(last.date)?dateAdd(last.date,30):startDate(),amount:0});$("propParts").innerHTML=p.parts.map(partMarkup).join("");proposalDirty=true;updateProposalPreview()};
$("propParts").addEventListener("click",e=>{const key=e.target.dataset.removePart;if(key===undefined)return;const p=draftFromForm();if(p.parts.length<=1){toast("Mantenha pelo menos uma parcela.");return}p.parts.splice(Number(key),1);$("propParts").innerHTML=p.parts.map(partMarkup).join("");proposalDirty=true;updateProposalPreview()});
$("propCompleteBalance").onclick=()=>{let p=draftFromForm(),rest=p.original-sum(p.parts.slice(0,-1).map(t=>Number.isSafeInteger(t.amount)?t.amount:0));if(!Number.isSafeInteger(rest)||rest<=0){toast("O valor das parcelas anteriores já supera ou iguala a dívida.");return}p.parts.at(-1).amount=rest;$("propParts").innerHTML=p.parts.map(partMarkup).join("");proposalDirty=true;updateProposalPreview()};
$("saveProposal").onclick=saveCurrentProposal;
$("downloadProposal").onclick=()=>{try{downloadProposalPDF(normalizeProposal(draftFromForm()))}catch(e){$("propError").textContent=e.message}};
$("proposalList").addEventListener("click",async e=>{
 let id=e.target.dataset.proposalOpen||e.target.dataset.proposalPdf||e.target.dataset.proposalDelete;
 const p=storedProposals.find(p=>p.id===id);if(!p)return;
 if(e.target.dataset.proposalOpen){if(maybeDiscard()){setProposalDraft(p);$("propSupplier").scrollIntoView({behavior:"smooth",block:"center"})}}
 if(e.target.dataset.proposalPdf){try{downloadProposalPDF(normalizeProposal(p))}catch(err){toast(err.message)}}
 if(e.target.dataset.proposalDelete&&confirm("Excluir esta proposta salva?")){const next=storedProposals.filter(v=>v.id!==id);if(await commitProposals(next)){if(proposalDraft?.id===id)setProposalDraft(blankProposal());else renderSavedProposals();toast("Proposta excluída.")}}
});

// PDF is rendered as native vector shapes and selectable text, not a screenshot.
function createProposalPDF(proposal){
 const p=normalizeProposal(proposal),W=842,H=595,margin=30,inner=W-2*margin;
 const color={bg:"0.941 0.957 0.969",navy:"0.078 0.184 0.271",green:"0.075 0.416 0.314",stripe:"0.204 0.710 0.541",white:"1 1 1",muted:"0.323 0.416 0.474",light:"0.835 0.914 0.945",thead:"0.918 0.941 0.953",highlight:"0.902 0.949 0.925",rule:"0.806 0.843 0.859"};
 const ctx=document.createElement("canvas").getContext("2d"),pages=[];let cmd=[];
 const measure=(s,size,bold=false)=>{ctx.font=(bold?"bold ":"")+size+"px Arial";return ctx.measureText(String(s).replace(/\u00a0/g," ")).width};
 const fit=(s,max,size,bold=false,min=10)=>{while(size>min&&measure(s,size,bold)>max)size--;return size};
 function wrap(value,max,s,bold=false){
  const lines=[];let line="";
  for(const word of String(value).split(/\s+/)){
   if(measure(word,s,bold)>max){if(line){lines.push(line);line=""}let part="";for(const c of word){if(part&&measure(part+c,s,bold)>max){lines.push(part);part=c}else part+=c}line=part}
   else if(!line||measure(line+" "+word,s,bold)<=max)line+=(line?" ":"")+word;else{lines.push(line);line=word}
  }if(line||!lines.length)lines.push(line);return lines
 }
 const fmt=n=>Number(n).toFixed(2);
 function textAt(s,x,y,size,bold=false,c=color.navy,right=false){if(right)x-=measure(s,size,bold);cmd.push("BT /"+(bold?"F2":"F1")+" "+size+" Tf "+c+" rg 1 0 0 1 "+fmt(x)+" "+fmt(H-y-size)+" Tm <"+pdfHex(s)+"> Tj ET")}
 function rect(x,y,w,h,c){cmd.push(c+" rg "+fmt(x)+" "+fmt(H-y-h)+" "+fmt(w)+" "+fmt(h)+" re f")}
 function rounded(x,y,w,h,r,c){const a=x,b=x+w,top=H-y,bot=top-h,k=r*.55228475;cmd.push(c+" rg "+fmt(a+r)+" "+fmt(top)+" m "+fmt(b-r)+" "+fmt(top)+" l "+fmt(b-r+k)+" "+fmt(top)+" "+fmt(b)+" "+fmt(top-r+k)+" "+fmt(b)+" "+fmt(top-r)+" c "+fmt(b)+" "+fmt(bot+r)+" l "+fmt(b)+" "+fmt(bot+r-k)+" "+fmt(b-r+k)+" "+fmt(bot)+" "+fmt(b-r)+" "+fmt(bot)+" c "+fmt(a+r)+" "+fmt(bot)+" l "+fmt(a+r-k)+" "+fmt(bot)+" "+fmt(a)+" "+fmt(bot+r-k)+" "+fmt(a)+" "+fmt(bot+r)+" c "+fmt(a)+" "+fmt(top-r)+" l "+fmt(a)+" "+fmt(top-r+k)+" "+fmt(a+r-k)+" "+fmt(top)+" "+fmt(a+r)+" "+fmt(top)+" c h f")}
 function rule(y,x1=margin+19,x2=W-margin-19){cmd.push(color.rule+" RG 0.65 w "+fmt(x1)+" "+fmt(H-y)+" m "+fmt(x2)+" "+fmt(H-y)+" l S")}
 const supplier=p.supplier.toLocaleUpperCase("pt-BR"),supplierSize=fit(supplier,W-78,20,true,13),supplierLines=wrap(supplier,W-78,supplierSize,true),metaLines=wrap(proposalMeta(p),W-78,13);
 // The dark header and debt card are identical on each page.
 const headerH=94+supplierLines.length*(supplierSize+4)+metaLines.length*17+15;
 const debtY=headerH+13,debtH=77,tableY=debtY+debtH+12,headRow=tableY+48,rowH=32,bottomLimit=H-32;
 const notesLines=p.notes?p.notes.split(/\r?\n/).flatMap(s=>wrap(s,inner-40,11)):[];
 const notesHeight=notesLines.length?35+notesLines.length*15:0;
 const maxRows=Math.max(1,Math.floor((bottomLimit-headRow-30-34-15)/rowH));
 function header(){
  rect(0,0,W,H,color.bg);rect(0,0,W,headerH,color.navy);rect(0,0,9,headerH,color.stripe);
  const brand=(p.company??companyName)||"FINANCEIRO";textAt(brand,38,23,fit(brand,W-78,15,true,10),true,color.light);textAt("Proposta de negociação",38,51,31,true,color.white);
  let y=94;for(const line of supplierLines){textAt(line,38,y,supplierSize,true,color.light);y+=supplierSize+4}
  for(const line of metaLines){textAt(line,38,y,13,false,color.light);y+=17}
  rounded(margin,debtY,inner,debtH,15,color.white);
  textAt("Valor original da dívida",margin+20,debtY+12,15,false,color.muted);
  textAt(money(p.original),margin+20,debtY+34,27,true);
  const terms=proposalTerms(p),termsSize=fit(terms,inner*.43,12,true,9);textAt(terms,W-margin-20,debtY+39,termsSize,true,color.green,true);
 }
 function table(rows,last){
  const tableH=48+30+rows.length*rowH+34;
  rounded(margin,tableY,inner,tableH+5,15,color.white);
  textAt("Proposta de parcelamento",margin+20,tableY+14,20,true);
  rect(margin+20,headRow,inner-40,30,color.thead);
  textAt("Vencimento",margin+33,headRow+7,14,true,color.muted);
  textAt("Valor a pagar",W-margin-33,headRow+7,14,true,color.muted,true);
  let y=headRow+30;
  for(let i=0;i<rows.length;i++){const row=rows[i],isFinal=last&&i===rows.length-1;
   if(isFinal)rect(margin+20,y,inner-40,rowH,color.highlight);
   textAt(formatDate(row.date),margin+33,y+7,16,isFinal,isFinal?color.green:color.navy);
   textAt(money(row.amount),W-margin-33,y+7,16,true,isFinal?color.green:color.navy,true);y+=rowH;rule(y);
  }
  if(last){textAt("TOTAL",margin+33,y+9,15,true);textAt(money(proposalTotal(p)),W-margin-33,y+7,17,true,color.navy,true)}
  else textAt("Continua na próxima página",margin+33,y+9,11,false,color.muted);
  return tableY+tableH+5
 }
 function notesAt(y,lines){const h=35+lines.length*15;rounded(margin,y,inner,h,12,color.white);textAt("Observações",margin+20,y+10,13,true);lines.forEach((s,i)=>textAt(s,margin+20,y+29+i*15,11,false,color.muted));return y+h}
 let chunks=[];for(let pos=0;pos<p.parts.length;pos+=maxRows)chunks.push(p.parts.slice(pos,pos+maxRows));
 for(let i=0;i<chunks.length;i++){
  cmd=[];header();let y=table(chunks[i],i===chunks.length-1)+9;if(i===chunks.length-1&&notesLines.length&&y+notesHeight<=bottomLimit){notesAt(y,notesLines);notesLines.length=0}pages.push(cmd)
 }
 // Long optional observations paginate separately rather than being clipped.
 if(notesLines.length){let pos=0;while(pos<notesLines.length){cmd=[];header();let room=Math.max(1,Math.floor((bottomLimit-tableY-35)/15)),lines=notesLines.slice(pos,pos+room);notesAt(tableY,lines);pages.push(cmd);pos+=lines.length}}
 if(pages.length>1)pages.forEach((page,i)=>{cmd=page;textAt("Página "+(i+1)+" de "+pages.length,W-margin,H-18,9,false,color.muted,true)});
 const objects=[null,"<< /Type /Catalog /Pages 2 0 R >>",null,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"],kids=[];
 for(const commands of pages){const num=objects.length,stream=commands.join("\n")+"\n";kids.push(num+" 0 R");objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+W+" "+H+"] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents "+(num+1)+" 0 R >>","<< /Length "+stream.length+" >>\nstream\n"+stream+"endstream")}
 objects[2]="<< /Type /Pages /Count "+kids.length+" /Kids ["+kids.join(" ")+"] >>";
 let output="%PDF-1.4\n",offsets=[];for(let i=1;i<objects.length;i++){offsets.push(output.length);output+=i+" 0 obj\n"+objects[i]+"\nendobj\n"}
 const xref=output.length;output+="xref\n0 "+objects.length+"\n0000000000 65535 f \n"+offsets.map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+objects.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";
 return new Blob([output],{type:"application/pdf"})
}
function downloadProposalPDF(p){
 const url=URL.createObjectURL(createProposalPDF(p)),a=document.createElement("a"),safe=p.supplier.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9_-]+/g,"_").slice(0,65);
 a.href=url;a.download="Proposta_Negociacao_"+(safe||"Fornecedor")+".pdf";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
