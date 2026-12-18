"use strict";
const $=id=>document.getElementById(id), copy=x=>JSON.parse(JSON.stringify(x)), KEY="covre-caixa-20261217-v1";
function todayISO(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function endOfMonth(d){const [y,m]=d.split("-").map(Number);return y+"-"+String(m).padStart(2,"0")+"-"+String(new Date(y,m,0).getDate()).padStart(2,"0")}
function emptyOriginal(){const start=todayISO();return {id:"original",name:"Original",start,end:endOfMonth(start),opening:0,openingBaseline:0,base:[],receipts:{},receiptBaseline:{},changes:{}}}
function seedOriginal(){return SEED_START?{id:"original",name:"Original",start:SEED_START,end:SEED_END,opening:SEED_OPENING,openingBaseline:SEED_OPENING,base:copy(BASE),receipts:copy(SEED_RECEIPTS),receiptBaseline:copy(SEED_RECEIPTS),changes:{}}:emptyOriginal()}
let persisted;try{persisted=JSON.parse(LocalDB.getItem(KEY)||"null")}catch{}
const legacySeed=seedOriginal(),baseOpening=legacySeed.opening,originalReceipts=legacySeed.receipts,START=legacySeed.start,END=legacySeed.end;
let originalBase=persisted?.original?copy(persisted.original):seedOriginal();
const fresh=()=>copy(originalBase),uid=()=>Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,9);
function materialize(s){return {...s,start:s.start||legacySeed.start,end:s.end||legacySeed.end,base:copy(s.base??legacySeed.base),receipts:copy(s.receipts??legacySeed.receipts),receiptBaseline:copy(s.receiptBaseline??legacySeed.receipts),openingBaseline:s.openingBaseline??legacySeed.opening,changes:copy(s.changes||{})}}
let companyName=LocalDB.getItem("financeiro-company-v1")??SEED_COMPANY;
let saved=(persisted?.saved||[]).filter(s=>s.id!=="original").map(s=>materialize({...s,id:s.id||uid(),name:s.name==="Original"?"Original (anterior)":s.name}));
let state=fresh(), legacy=persisted?.current;
if(legacy?.id==="original")state=fresh();
else if(legacy?.id){state=materialize(legacy);let idx=saved.findIndex(s=>s.id===state.id);if(idx<0)saved.push(copy(state));else saved[idx]=copy(state)}
else if(legacy&&(Object.keys(legacy.changes||{}).length||legacy.opening!==baseOpening||JSON.stringify(legacy.receipts)!==JSON.stringify(originalReceipts)||legacy.name!=="Cenário atual")){
 let idx=saved.findIndex(s=>s.name===legacy.name),name=legacy.name==="Original"?"Original (anterior)":legacy.name==="Cenário atual"?"Simulação anterior":legacy.name;
 const same=idx>=0&&["opening","receipts","changes","end"].every(k=>JSON.stringify(saved[idx][k])===JSON.stringify(legacy[k]));
 if(same){state=copy(saved[idx])}else{const base=name;let n=1;while(saved.some(s=>s.name===name)){name=base+" (atual"+(n>1?" "+n:"")+")";n++}state=materialize({...legacy,name,id:uid()});saved.push(copy(state))}

}
const isOriginal=()=>state.id==="original", baseTitles=()=>state.base, startDate=()=>state.start, receiptBaseline=()=>state.receiptBaseline, openingBaseline=()=>state.openingBaseline;
function dateValid(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||d<"2000-01-01"||d>"2099-12-31")return false;const x=new Date(d+"T12:00:00Z");return !Number.isNaN(x.getTime())&&x.toISOString().slice(0,10)===d}
function syncPeriod(){for(const id of ["end","newDate","negDate","entryDate","remainderDate","dueDate","launchDate"]){const e=$(id);if(e)e.min=startDate()}if($("openingLabel"))$("openingLabel").textContent="Saldo inicial em "+formatDate(startDate())}
let chosen=new Set(), negIds=[], mode="extend", activeTab="dashboard", visibleBase=[], createTab="dashboard";
let dueIds=[],dueMode="same";
const HOLIDAY_KEY=KEY+"-holidays", fixedHolidayDates=new Set(["01-01","04-21","05-01","09-07","10-12","11-02","11-15","11-20","12-25"]);
let extraHolidays=[];try{extraHolidays=JSON.parse(LocalDB.getItem(HOLIDAY_KEY)||"[]");if(!Array.isArray(extraHolidays))extraHolidays=[]}catch{}
function businessDay(d){const day=new Date(d+"T12:00:00Z").getUTCDay();return day!==0&&day!==6&&!fixedHolidayDates.has(d.slice(5))&&!extraHolidays.includes(d)}
function nextBusiness(d){for(let i=0;i<370;i++){if(businessDay(d))return d;d=dateAdd(d,1)}throw Error("Não foi possível encontrar um dia útil.")}
function combineParts(parts){let grouped={};for(const p of parts)grouped[p.date]=(grouped[p.date]||0)+p.amount;return Object.entries(grouped).sort().map(([date,amount])=>({date,amount}))}
function manualConfig(t,parts){return {parts,config:{mode:"values",manualFee:sum(parts.map(p=>p.amount))-t.amount,manualRows:parts,remainderDate:parts.at(-1).date}}}

const money=c=>(c/100).toLocaleString("pt-BR",{style:"currency",currency:"BRL"}), formatDate=d=>d.split("-").reverse().join("/"), esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// Currency fields store integer cents; displayed input is always BRL.
function readMoney(value){const str=String(value??"").trim(),digits=str.replace(/\D/g,"");if(!digits)return NaN;const n=Number(digits);return Number.isSafeInteger(n)?(str.startsWith("-")?-n:n):NaN}
function maskMoney(input){
 const raw=input.value,digits=raw.replace(/\D/g,""),negative=(input.id==="opening"||input.id==="scenarioOpening"||input.id==="baseOpeningInput")&&raw.includes("-");
 if(!digits){input.value=negative?"-":"";return}
 const n=Number(digits);if(!Number.isSafeInteger(n)){input.value=money(Number(digits.slice(0,15))*(negative?-1:1));return}
 input.value=money(n*(negative?-1:1));if(negative&&n===0)input.value="-"+money(0);
 if(input===document.activeElement)input.setSelectionRange(input.value.length,input.value.length)
}
document.addEventListener("input",e=>{if(e.target.matches?.("[data-money]"))maskMoney(e.target)},true);
document.addEventListener("focusin",e=>{if(e.target.matches?.("[data-money]")&&e.target.value)e.target.select()});
const persist=()=>{if(isOriginal()){originalBase=copy(state);originalBase.changes={};originalBase.openingBaseline=state.opening;originalBase.receiptBaseline=copy(state.receipts)}else{let idx=saved.findIndex(s=>s.id===state.id);if(idx>=0)saved[idx]=copy(state);else saved.push(copy(state))}return LocalDB.setItem(KEY,JSON.stringify({current:state,saved,original:originalBase})).then(()=>true).catch(()=>{toast("Não foi possível salvar neste navegador.");return false})};
function toast(msg){$("toast").textContent=msg;$("toast").style.display="block";clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>$("toast").style.display="none",3200)}
function dateAdd(date,n){let d=new Date(date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)}
function monthAdd(date,n){let d=new Date(date+"T12:00:00Z"),day=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+n);let last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(last,day));return d.toISOString().slice(0,10)}
function validDate(d){return dateValid(d)&&d>=startDate()}
const sum=a=>a.reduce((s,v)=>s+v,0), planFor=t=>state.changes[t.id]?.parts||[{date:t.date,amount:t.amount}];
function paymentRows(){return baseTitles().flatMap(t=>{const parts=planFor(t);return parts.map((p,i)=>({...t,...p,id:t.id+"::"+i,titleId:t.id,partIndex:i,partCount:parts.length}))})}
function rowsSelected(ids){return paymentRows().filter(r=>ids.includes(r.id))}
function saveTitleParts(t,parts){if(parts.length===1&&parts[0].date===t.date&&parts[0].amount===t.amount)delete state.changes[t.id];else state.changes[t.id]=manualConfig(t,parts)}
function applyRowPlans(plans){
 const replacements=new Map(plans.map(([id,plan])=>[id,plan.parts]));
 for(const t of baseTitles()){const current=planFor(t);if(!current.some((_,i)=>replacements.has(t.id+"::"+i)))continue;
 const parts=current.flatMap((p,i)=>replacements.get(t.id+"::"+i)||[p]);saveTitleParts(t,parts)}
}
function originalMap(){let m={};baseTitles().forEach(t=>m[t.date]=(m[t.date]||0)+t.amount);return m}
function planMap(){let m={};for(const t of baseTitles())for(const p of planFor(t))m[p.date]=(m[p.date]||0)+p.amount;return m}
function flow(end=state.end){let pays=planMap(),origMap=originalMap(),baseline=receiptBaseline(),result=[],bal=state.opening,orig=openingBaseline();for(let d=startDate();d<=end;d=dateAdd(d,1)){let op=origMap[d]||0,sp=pays[d]||0,rc=state.receipts[d]||0,orc=baseline[d]||0,opening=bal;bal+=rc-sp;orig+=orc-op;result.push({d,opening,rc,orc,op,sp,orig,bal,diff:bal-orig})}return result}

function totals(end=state.end){let f=flow(end),last=f.at(-1),low=f.reduce((a,b)=>a.bal<=b.bal?a:b),origLow=f.reduce((a,b)=>a.orig<=b.orig?a:b);return{f,last,low,origLow,pay:sum(f.map(x=>x.sp)),orc:sum(f.map(x=>x.rc)),originalPay:sum(f.map(x=>x.op)),outside:sum(baseTitles().flatMap(t=>planFor(t)).filter(p=>p.date>end).map(p=>p.amount))}}
function kpi(label,n,sub,cl=""){const glyph=label.includes("receber")||label.includes("Recebimentos")?"arrow-down-left":label.includes("pagar")||label.includes("pagamentos")?"arrow-up-right":label.includes("Títulos")||label.includes("títulos")?"file-text":label.includes("Período")?"calendar-days":"wallet";return '<div class="kpi"><span class="label"><span class="kpi-icon">'+icon(glyph)+'</span>'+label+'</span><div class="number '+cl+'">'+n+'</div><div class="sub">'+sub+'</div></div>'}
function sign(n){return n<0?"neg":n>0?"pos":""}
function cashResult(opening,receipts,payments){
 const available=opening+receipts, balance=available-payments, ratio=payments>0?balance/payments:null;
 return {available,balance,ratio,status:balance<0?"Déficit":balance>0?"Superávit":"Equilíbrio"};
}
function cashResultCard(a){
 const r=cashResult(state.opening,a.orc,a.pay),kind=sign(r.balance),percent=r.ratio===null?null:new Intl.NumberFormat("pt-BR",{style:"percent",minimumFractionDigits:2,maximumFractionDigits:2,signDisplay:r.balance===0?"never":"always"}).format(r.ratio);
 return '<div class="kpi result-kpi '+kind+'-result"><span class="label"><span class="kpi-icon">'+icon("wallet")+'</span>Resultado previsto</span><div class="number '+kind+'">'+money(r.balance)+'</div><div class="result-detail"><span class="result-status '+kind+'">'+r.status+'</span>'+(percent===null?'':'<strong class="result-percent '+kind+'" title="Resultado dividido pelo total a pagar">'+percent+'</strong>')+'</div><div class="sub">'+(percent===null?"Sem pagamentos no período":"Percentual sobre o total a pagar")+'</div></div>';
}
function renderDashboard(){let a=totals();$("end").value=state.end;
 $("cards").innerHTML=kpi("Saldo final",money(a.last.bal),"Até "+formatDate(state.end),sign(a.last.bal))+kpi("Déficit máximo",money(Math.max(0,-a.low.bal)),a.low.bal<0?"Menor saldo em "+formatDate(a.low.d):"Sem déficit no período",a.low.bal<0?"neg":"pos")+kpi("A pagar no período",money(a.pay),a.outside>0?"Após o período: "+money(a.outside):"Sem pagamentos após o período","neg")+kpi("A receber no período",money(a.orc),"Saldo inicial: "+money(state.opening),"pos")+cashResultCard(a);
 $("flowNote").textContent=isOriginal()?"Base Original · sem simulações":Object.keys(state.changes).length+" títulos renegociados · alterações salvas automaticamente";
 $("flow").innerHTML=a.f.map(x=>'<tr class="'+(x.bal<0?"negative-row":"")+'"><td>'+formatDate(x.d)+'</td><td>'+money(x.opening)+'</td><td>'+money(x.rc)+'</td><td>'+money(x.sp)+'</td><td class="'+sign(x.bal)+'"><strong>'+money(x.bal)+'</strong></td></tr>').join("");
 draw(a.f)}
function draw(f){let c=$("chart"),rect=c.getBoundingClientRect();if(!rect.width||!rect.height)return;let dpr=window.devicePixelRatio||1;c.width=rect.width*dpr;c.height=rect.height*dpr;let ctx=c.getContext("2d");ctx.scale(dpr,dpr);let w=rect.width,h=rect.height,l=68,r=16,t=12,b=27,max=Math.max(0,...f.map(x=>x.bal)),min=Math.min(0,...f.map(x=>x.bal));if(max===min)max=min+1;let span=max-min;max+=span*.06;min-=span*.06;const x=i=>l+(w-l-r)*i/Math.max(1,f.length-1),y=v=>t+(h-t-b)*(max-v)/(max-min);ctx.font="11px system-ui";ctx.textAlign="right";ctx.fillStyle="#758399";for(let i=0;i<=4;i++){let v=max-(max-min)*i/4,yy=y(v);ctx.strokeStyle="#e5ebf2";ctx.beginPath();ctx.moveTo(l,yy);ctx.lineTo(w-r,yy);ctx.stroke();ctx.fillText((v/100000000).toLocaleString("pt-BR",{maximumFractionDigits:1})+" mi",l-8,yy+4)}ctx.strokeStyle="#c5cedb";ctx.setLineDash([4,4]);ctx.beginPath();ctx.moveTo(l,y(0));ctx.lineTo(w-r,y(0));ctx.stroke();ctx.setLineDash([]);for(const [key,color] of [["bal","#146b62"]]){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=key==="bal"?2.7:2;f.forEach((v,i)=>i?ctx.lineTo(x(i),y(v[key])):ctx.moveTo(x(i),y(v[key])));ctx.stroke();if(f.length<35){f.forEach((v,i)=>{ctx.beginPath();ctx.arc(x(i),y(v[key]),2.5,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()})}}ctx.font="11px system-ui";ctx.textAlign="center";ctx.fillStyle="#758399";let step=Math.max(1,Math.ceil(f.length/Math.max(2,Math.floor((w-l-r)/65))));for(let i=0;i<f.length;i+=step)ctx.fillText(formatDate(f[i].d).slice(0,5),x(i),h-6)}
function paySummary(rows){return {titles:new Set(rows.map(t=>t.titleId)).size,payments:rows.length,total:sum(rows.map(t=>t.amount)),inPeriod:sum(rows.filter(t=>t.date<=state.end).map(t=>t.amount)),outside:sum(rows.filter(t=>t.date>state.end).map(t=>t.amount))}}
function renderPay(){
 let locked=isOriginal(),q=$("search").value.trim().toLocaleLowerCase("pt-BR"),day=$("dateFilter").value,status=$("stateFilter").value,sort=$("sort").value;
 const rows=paymentRows(),dates=[...new Set(rows.map(p=>p.date))].sort();$("dateFilter").innerHTML='<option value="">Todos os vencimentos</option>'+dates.map(d=>'<option value="'+d+'">'+formatDate(d)+'</option>').join("");$("dateFilter").value=dates.includes(day)?day:"";day=$("dateFilter").value;
 visibleBase=rows.filter(t=>(!q||[t.name,t.titleId,t.nota].join(" ").toLowerCase().includes(q))&&(!day||t.date===day)&&(!status||(status==="modified"?state.changes[t.titleId]:!state.changes[t.titleId]))).sort((a,b)=>sort==="value"?b.amount-a.amount:sort==="name"?a.name.localeCompare(b.name)||a.partIndex-b.partIndex:a.date.localeCompare(b.date)||b.amount-a.amount);
 $("payLock").classList.toggle("hidden",!locked);$("resetNegotiations").disabled=locked;$("businessAll").disabled=locked;$("all").disabled=false;
 document.querySelector(".selectionbar").classList.toggle("original-selection",locked);
 let summary=paySummary(visibleBase),filtered=Boolean(q||day||status);
 $("payCards").innerHTML=kpi(filtered?"Títulos encontrados":"Títulos em aberto",String(summary.titles),summary.payments+(summary.payments===1?" pagamento exibido":" pagamentos exibidos"))+kpi(filtered?"Total filtrado":"Total a pagar",money(summary.total),filtered?"Conforme os filtros ativos":"Inclui todos os vencimentos")+kpi("A pagar até "+formatDate(state.end),money(summary.inPeriod),"Após o período: "+money(summary.outside));
 $("titles").innerHTML=visibleBase.map(t=>{let mod=!!state.changes[t.titleId];return '<tr><td><input type="checkbox" data-select="'+esc(t.id)+'" '+(chosen.has(t.id)?"checked":"")+' aria-label="Selecionar '+esc(t.name)+' parcela '+(t.partIndex+1)+'"></td><td><div class="partner">'+esc(t.name)+'</div><small>Fin. '+esc(t.titleId)+' · NF '+esc(t.nota)+' · '+esc(t.type)+'</small></td><td>'+(t.partCount>1?'<span class="tag changed">'+(t.partIndex+1)+'/'+t.partCount+'</span>':'<span class="tag">Única</span>')+'</td><td>'+formatDate(t.date)+'</td><td><strong>'+money(t.amount)+'</strong></td><td><span class="tag '+(mod?"changed":"")+'">'+(mod?"Simulado":esc(t.status||"Pendente"))+'</span></td><td><div class="row-actions">'+(!locked?'<button class="textbtn" data-negotiate="'+esc(t.id)+'">'+(mod?"Editar":"Simular")+'</button> '+(t.partCount>1?'<button class="textbtn" data-recompose="'+esc(t.titleId)+'" title="Reunir todas as parcelas deste título">Recompor</button> ':'')+(mod?'<button class="textbtn danger" data-restore="'+esc(t.titleId)+'" title="Restaurar o título inteiro ao valor e vencimento originais">Desfazer título</button>':"")+(t.source?'<button class="textbtn danger" data-remove-title="'+esc(t.titleId)+'">Excluir</button>':""):'')+'</div></td></tr>'}).join("")||'<tr><td colspan="7" class="empty">Nenhum pagamento encontrado.</td></tr>';$("count").textContent=visibleBase.length+" pagamento(s) · "+new Set(visibleBase.map(t=>t.titleId)).size+" título(s) exibido(s)";renderSelection()}
function renderSelection(){let sel=paymentRows().filter(t=>chosen.has(t.id));$("selectedLabel").textContent=sel.length?sel.length+" pagamento(s) · "+money(sum(sel.map(p=>p.amount))):"Nenhum pagamento selecionado";for(const id of ["bulkAction","bulkDate","bulkBusiness"])$(id).disabled=isOriginal()||!sel.length;if($("bulkProposal"))$("bulkProposal").disabled=!sel.length;$("all").checked=visibleBase.length>0&&visibleBase.every(t=>chosen.has(t.id));$("all").indeterminate=visibleBase.some(t=>chosen.has(t.id))&&!$("all").checked}
function renderReceipts(){let locked=isOriginal();$("receiptLock").classList.toggle("hidden",!locked);$("opening").value=money(state.opening);for(let id of ["opening","newDate","newAmount","addReceipt","resetReceipts"])$(id).disabled=locked;
 let dates=[...new Set([...Object.keys(receiptBaseline()),...Object.keys(state.receipts)])].sort();
 $("receiptRows").innerHTML=dates.map(d=>'<tr><td>'+formatDate(d)+'</td><td><input type="text" inputmode="numeric" data-money autocomplete="off" aria-label="Valor a receber em reais" data-receipt="'+d+'" value="'+money(state.receipts[d]||0)+'" '+(locked?'disabled':'')+'></td><td>'+(!locked?'<button class="textbtn danger" data-delete-receipt="'+d+'">Zerar</button>':'')+'</td></tr>').join("");$("receiptsTotal").textContent=money(sum(Object.values(state.receipts)))}
function renderScenarios(){const all=[fresh(),...saved];$("scenarioList").innerHTML=all.map(v=>'<div class="scenario-item '+(v.id===state.id?'active-scenario':'')+'"><div class="scenario-name"><strong>'+esc(v.name)+'</strong>'+(v.id==="original"?'<span class="tag">Protegido</span>':'')+(v.id===state.id?'<span class="tag changed">Ativo</span>':'')+'<p>'+(v.id==="original"?'Base de pagamentos e recebimentos':Object.keys(v.changes).length+' títulos renegociados')+'</p></div><div class="buttons"><button class="btn outline" data-load="'+esc(v.id)+'" '+(v.id===state.id?'disabled':'')+'>Abrir</button>'+(v.id==="original"?'':'<button class="btn outline" data-remove="'+esc(v.id)+'">Excluir</button>')+'</div></div>').join("")}
function render(){syncPeriod();const all=[fresh(),...saved];$("currentScenario").innerHTML=all.map(v=>'<option value="'+esc(v.id)+'">'+esc(v.name)+'</option>').join("");$("currentScenario").value=state.id;if(activeTab==="dashboard")renderDashboard();if(activeTab==="pay")renderPay();if(activeTab==="receipts")renderReceipts();if(activeTab==="scenarios")renderScenarios();if(activeTab==="data"&&typeof renderDataPage==="function")renderDataPage();if(activeTab==="proposals"&&typeof renderProposals==="function")renderProposals()}
function changed(){persist();render()}
function tab(tab){activeTab=tab;document.querySelectorAll(".page").forEach(p=>p.classList.toggle("hidden",p.id!==tab));document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));$("title").textContent={dashboard:"Visão geral",pay:"Contas a pagar",receipts:"Recebimentos",scenarios:"Cenários",data:"Dados e lançamentos",proposals:"Propostas de negociação"}[tab];render()}
function generate(t){const d=$("negDate").value,fee=Number($("fee").value);if(!validDate(d)||!Number.isFinite(fee)||fee<0||fee>1000)throw Error("Informe um vencimento e acréscimo válidos.");let total=Math.round(t.amount*(1+fee/100));if(mode==="extend")return[{date:d,amount:total}];let n=Number($("parts").value),interval=$("interval").value,entry=Number($("entry").value),ed=$("entryDate").value;if(!Number.isInteger(n)||n<2||n>60||!Number.isFinite(entry)||entry<0||entry>=100)throw Error("Informe 2 a 60 parcelas e uma entrada entre 0 e 99,99%.");if(entry>0&&(!validDate(ed)||ed>d))throw Error("A data da entrada deve ser anterior ou igual à primeira parcela.");let initial=Math.round(total*entry/100),rest=total-initial,per=Math.floor(rest/n),remaining=rest-per*n,parts=Array.from({length:n},(_,i)=>({date:interval==="monthly"?monthAdd(d,i):dateAdd(d,i*Number(interval)),amount:per+(i<remaining?1:0)}));if(parts.some(p=>!validDate(p.date)||p.amount<=0))throw Error("As parcelas devem ter valor positivo e data válida.");if(initial>0)parts.unshift({date:ed,amount:initial});return parts}
function manualRow(date,amount=0){
 let row=document.createElement("div");row.className="manual-item";
 row.innerHTML='<div class="field"><label>Data de pagamento</label><input class="manual-date" type="date" min="'+startDate()+'" aria-label="Data de pagamento"></div><div class="field"><label>Valor (R$)</label><input class="manual-amount" type="text" inputmode="numeric" data-money autocomplete="off" placeholder="R$ 0,00" aria-label="Valor do pagamento"></div><button type="button" aria-label="Remover pagamento">×</button>';
 row.querySelector(".manual-date").value=date;row.querySelector(".manual-amount").value=amount?money(amount):"";
 row.querySelectorAll("input").forEach(e=>e.addEventListener("input",renderPlan));
 row.querySelector("button").onclick=()=>{row.remove();renderPlan()};$("manualRows").appendChild(row)
}
function manualPlans(){
 const selected=rowsSelected(negIds).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id)), base=sum(selected.map(t=>t.amount)),fee=readMoney($("manualFee").value||"0");
 if(!Number.isSafeInteger(fee)||fee<0)throw Error("Informe um acréscimo válido.");
 let total=base+fee, rows=[...document.querySelectorAll(".manual-item")].map(e=>({date:e.querySelector(".manual-date").value,amount:readMoney(e.querySelector(".manual-amount").value||"0")}));
 if(rows.some(p=>!Number.isSafeInteger(p.amount)||p.amount<0))throw Error("Informe valores de pagamento válidos.");
 const paid=sum(rows.map(p=>p.amount)),left=total-paid;
 $("manualRemaining").textContent=money(left);$("manualRemaining").className=left<0?"neg":"";
 $("remainderField").classList.toggle("hidden",left<=0);
 if(left<0)throw Error("Os valores informados ultrapassam o total da dívida.");
 let schedule=rows.filter(p=>p.amount>0);
 if(schedule.some(p=>!validDate(p.date)))throw Error("Informe uma data válida para cada pagamento.");
 if(left>0){const d=$("remainderDate").value;if(!validDate(d))throw Error("Informe o vencimento do saldo restante.");schedule.push({date:d,amount:left})}
 schedule.sort((a,b)=>a.date.localeCompare(b.date));
 // Rateia o acréscimo pelo valor original e aloca os pagamentos aos títulos mais antigos primeiro.
 let cap=selected.map(t=>t.amount+Math.floor(fee*t.amount/base)),last=cap.length-1;cap[last]+=total-sum(cap);
 const all=selected.map((t,i)=>({id:t.id,original:t.amount,fee:cap[i]-t.amount,parts:[]}));
 let i=0,remaining=cap[0];
 for(const p of schedule){let value=p.amount;while(value>0){if(i>=all.length)throw Error("Distribuição excede o total.");let alloc=Math.min(value,remaining);if(alloc>0){all[i].parts.push({date:p.date,amount:alloc})}remaining-=alloc;value-=alloc;if(remaining===0){i++;remaining=cap[i]||0}}}
 return all.map(t=>[t.id,{parts:t.parts,config:{mode:"values",manualFee:t.fee,manualRows:t.parts,remainderDate:t.parts.at(-1).date}}])
}
function allPlans(){let skip=$("skipNonBusiness").checked;
 let all;if(mode==="values")all=manualPlans();else{let config={mode,date:$("negDate").value,fee:$("fee").value,parts:$("parts").value,entry:$("entry").value,entryDate:$("entryDate").value,interval:$("interval").value,skip};all=rowsSelected(negIds).map(t=>[t.id,{parts:generate(t),config}])}
 if(skip)all=all.map(([id,v])=>{let parts=v.parts.map(p=>({...p,date:nextBusiness(p.date)}));let conf=v.config.mode==="values"?manualConfig(rowsSelected([id])[0],parts).config:v.config;return [id,{parts,config:{...conf,skip:true}}]});return all
}
function renderPlan(){try{let map={};for(let [,plan] of allPlans())for(let p of plan.parts)map[p.date]=(map[p.date]||0)+p.amount;let entries=Object.entries(map).sort();$("planRows").innerHTML=entries.map(([d,a])=>'<div class="plan-row"><span>'+formatDate(d)+'</span><strong>'+money(a)+'</strong></div>').join("");$("planTotal").textContent=money(sum(entries.map(x=>x[1])));$("negError").textContent="";$("applyNeg").disabled=false}catch(e){$("negError").textContent=e.message;$("planRows").innerHTML="";$("planTotal").textContent="—";$("applyNeg").disabled=true}}
function setMode(m){mode=m;$("modeValues").classList.toggle("active",m==="values");$("standardFields").classList.toggle("hidden",m==="values");$("valueFields").classList.toggle("hidden",m!=="values");$("modeExtend").classList.toggle("active",m==="extend");$("modeInstall").classList.toggle("active",m==="install");document.querySelectorAll(".installment").forEach(e=>e.classList.toggle("hidden",m!=="install"));$("dateLabel").textContent=m==="extend"?"Novo vencimento":"Vencimento da primeira parcela";renderPlan()}
function openNeg(ids){if(isOriginal())return saveOpen("pay");negIds=ids;let a=rowsSelected(ids);if(!a.length)return;$("skipNonBusiness").checked=false;$("negTitle").textContent=a.length===1?a[0].name+(a[0].partCount>1?" · Parcela "+(a[0].partIndex+1)+"/"+a[0].partCount:""):"Renegociar "+a.length+" pagamentos";$("negAmount").textContent=money(sum(a.map(t=>t.amount)));$("negCount").textContent=a.length+" pagamento(s)";$("negDate").value=a.map(t=>t.date).sort().at(-1);$("fee").value=0;$("parts").value=3;$("entry").value=0;$("entryDate").value=startDate();$("interval").value="monthly";$("manualRows").innerHTML="";$("manualFee").value=money(0);$("remainderDate").value=dateAdd(a.map(t=>t.date).sort().at(-1),30);manualRow(a.map(t=>t.date).sort().at(-1));setMode("extend");$("negDialog").showModal()}
function renderHolidayList(){
 $("holidayList").innerHTML=extraHolidays.slice().sort().map(d=>'<span class="holiday-chip">'+formatDate(d)+' <button type="button" data-remove-holiday="'+d+'" aria-label="Remover '+formatDate(d)+'">×</button></span>').join("")||'<p>Nenhuma data adicional cadastrada.</p>'
}
function dueChanges(){
 let list=rowsSelected(dueIds),d=$("dueDate").value;
 if(dueMode!=="business"&&!validDate(d))throw Error("Informe o novo vencimento.");
 let target=dueMode!=="business"&&$("dueSkip").checked?nextBusiness(d):d;
 let changes=[],preview={};
 for(const t of list){let nd=dueMode==="business"?nextBusiness(t.date):target;
 if(nd!==t.date||dueMode==="recompose"){let key=t.date+"|"+nd;preview[key]=(preview[key]||0)+t.amount;changes.push([t.id,{parts:[{date:nd,amount:t.amount}]}])}}
 return{changes,preview:Object.entries(preview).sort(),target}
}
function renderDue(){
 try{
 let {changes,preview}=dueChanges();$("duePreview").innerHTML=preview.length?preview.map(([k,v])=>{let [a,b]=k.split("|");return '<div class="due-row"><span>'+formatDate(a)+'<small>Data atual</small></span><span>'+formatDate(b)+'<small>Novo vencimento</small></span><strong>'+money(v)+'</strong></div>'}).join(""):'<div class="empty">Nenhum vencimento precisa ser alterado.</div>';
 $("dueMoved").textContent=money(sum(preview.map(p=>p[1])));$("dueError").textContent="";$("applyDue").disabled=!changes.length;$("applyDue").textContent=dueMode==="recompose"?"Recompor em um pagamento":changes.length?"Aplicar em "+changes.length+" pagamento(s)":"Sem alterações"
 }catch(e){$("dueError").textContent=e.message;$("duePreview").innerHTML="";$("dueMoved").textContent="—";$("applyDue").disabled=true}
}
function openDue(ids,type){
 if(isOriginal())return saveOpen("pay");dueIds=ids;dueMode=type;let items=rowsSelected(ids);if(!items.length)return;
 $("dueTitle").textContent=type==="recompose"?"Recompor título":type==="same"?"Definir mesmo vencimento":"Pular sábados, domingos e feriados";
 $("dueCount").textContent=items.length+" pagamento(s) selecionado(s)";$("dueAmount").textContent=money(sum(items.map(p=>p.amount)));
 $("dueDateField").classList.toggle("hidden",type==="business");$("dueSkipField").classList.toggle("hidden",type==="business");
 $("dueDate").value=items.map(p=>p.date).sort().at(-1)||startDate();$("dueSkip").checked=true;$("holidayDate").value="";renderHolidayList();renderDue();$("dueDialog").showModal()
}
$("bulkDate").onclick=()=>openDue([...chosen],"same");$("bulkBusiness").onclick=()=>openDue([...chosen],"business");$("businessAll").onclick=()=>openDue(paymentRows().map(t=>t.id),"business");
$("closeDue").onclick=$("cancelDue").onclick=()=>$("dueDialog").close();$("dueDate").oninput=$("dueSkip").onchange=renderDue;
$("addHoliday").onclick=()=>{let d=$("holidayDate").value;if(!validDate(d)){toast("Informe uma data válida.");return}if(!extraHolidays.includes(d)){extraHolidays.push(d);LocalDB.setItem(HOLIDAY_KEY,JSON.stringify(extraHolidays)).catch(()=>toast("Não foi possível salvar os feriados."))}$("holidayDate").value="";renderHolidayList();renderDue()};
$("holidayList").onclick=e=>{let d=e.target.dataset.removeHoliday;if(d){extraHolidays=extraHolidays.filter(x=>x!==d);LocalDB.setItem(HOLIDAY_KEY,JSON.stringify(extraHolidays)).catch(()=>toast("Não foi possível salvar os feriados."));renderHolidayList();renderDue()}};
$("dueForm").onsubmit=e=>{e.preventDefault();try{if(isOriginal())return;let {changes,target}=dueChanges();if(!changes.length)return;if(dueMode==="recompose"){const rows=rowsSelected(dueIds),t=baseTitles().find(b=>b.id===rows[0].titleId);saveTitleParts(t,[{date:target,amount:sum(planFor(t).map(p=>p.amount))}])}else applyRowPlans(changes);chosen.clear();$("dueDialog").close();changed();toast(dueMode==="recompose"?"Título recomposto.":changes.length+" pagamento(s) ajustados.")}catch(err){$("dueError").textContent=err.message}};
function saveOpen(target="dashboard"){createTab=target;$("scenarioName").value="";$("scenarioType").value="original";$("scenarioStart").value=startDate();$("scenarioEnd").value=state.end;$("scenarioOpening").value=money(0);$("emptyScenarioFields").classList.add("hidden");$("saveDialog").showModal()}
function loadScenario(id){if(id===state.id)return;persist();state=id==="original"?fresh():copy(saved.find(v=>v.id===id));chosen.clear();persist();render()}
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
$("newTop").onclick=()=>saveOpen();$("saveScenario").onclick=()=>saveOpen();$("newFromPay").onclick=()=>saveOpen("pay");$("newFromReceipts").onclick=()=>saveOpen("receipts");$("currentScenario").onchange=()=>loadScenario($("currentScenario").value);
$("end").onchange=()=>{let d=$("end").value;if(!validDate(d)||d>dateAdd(startDate(),730)){toast("Selecione uma data até 2 anos após o início.");$("end").value=state.end;return}state.end=d;changed()};

["search","dateFilter","stateFilter","sort"].forEach(id=>$(id).addEventListener(id==="search"?"input":"change",renderPay));
$("all").onchange=()=>{for(const t of visibleBase)$("all").checked?chosen.add(t.id):chosen.delete(t.id);renderPay()};$("clearSelection").onclick=()=>{chosen.clear();renderPay()};$("bulkAction").onclick=()=>openNeg([...chosen]);
$("titles").addEventListener("change",e=>{let id=e.target.dataset.select;if(id){e.target.checked?chosen.add(id):chosen.delete(id);renderSelection()}});
$("titles").addEventListener("click",e=>{if(isOriginal())return;let a=e.target.dataset.negotiate,b=e.target.dataset.restore,c=e.target.dataset.recompose;let remove=e.target.dataset.removeTitle;if(remove&&confirm("Excluir este lançamento e todas as suas parcelas deste cenário?")){state.base=baseTitles().filter(t=>t.id!==remove);delete state.changes[remove];chosen.clear();changed();toast("Lançamento excluído.");return}if(a)openNeg([a]);if(c)openDue(paymentRows().filter(r=>r.titleId===c).map(r=>r.id),"recompose");if(b&&confirm("Restaurar todas as parcelas deste título para o valor e vencimento originais?")){delete state.changes[b];chosen.clear();changed();toast("Título restaurado.")}});
$("resetNegotiations").onclick=()=>{if(isOriginal())return;if(confirm("Remover todas as simulações de pagamentos deste cenário?")){state.changes={};chosen.clear();changed();toast("Vencimentos restaurados.")}};
$("skipNonBusiness").onchange=renderPlan;$("modeExtend").onclick=()=>setMode("extend");$("modeInstall").onclick=()=>setMode("install");$("modeValues").onclick=()=>setMode("values");$("manualFee").oninput=$("remainderDate").oninput=renderPlan;$("addManual").onclick=()=>{let last=$("manualRows").querySelector(".manual-item:last-child .manual-date");manualRow(last?.value?dateAdd(last.value,30):startDate());renderPlan()};["negDate","fee","parts","interval","entry","entryDate"].forEach(id=>$(id).addEventListener("input",renderPlan));
$("closeNeg").onclick=$("cancelNeg").onclick=()=>$("negDialog").close();
$("negForm").onsubmit=e=>{e.preventDefault();try{if(isOriginal())return;let all=allPlans();applyRowPlans(all);chosen.clear();$("negDialog").close();changed();toast(all.length+" pagamento(s) simulados.")}catch(err){$("negError").textContent=err.message}};
$("opening").onchange=()=>{if(isOriginal())return;let n=readMoney($("opening").value);if(Number.isSafeInteger(n)){state.opening=n;changed()}else renderReceipts()};
$("receiptRows").addEventListener("change",e=>{if(isOriginal())return;let d=e.target.dataset.receipt;if(d){let n=readMoney(e.target.value);if(Number.isFinite(n)&&n>=0){state.receipts[d]=n;changed()}else renderReceipts()}});
$("receiptRows").addEventListener("click",e=>{if(isOriginal())return;let d=e.target.dataset.deleteReceipt;if(d){if(d in receiptBaseline())state.receipts[d]=0;else delete state.receipts[d];changed()}});
$("addReceipt").onclick=()=>{if(isOriginal())return;let d=$("newDate").value,n=readMoney($("newAmount").value);if(!validDate(d)||!Number.isFinite(n)||n<0||!$("newAmount").value){toast("Informe data e valor válidos.");return}state.receipts[d]=(state.receipts[d]||0)+n;changed();$("newDate").value="";$("newAmount").value="";toast("Recebimento adicionado.")};
$("resetReceipts").onclick=()=>{if(isOriginal())return;if(confirm("Restaurar o saldo inicial e recebimentos da planilha?")){state.opening=openingBaseline();state.receipts=copy(receiptBaseline());changed()}};
$("closeSave").onclick=$("cancelSave").onclick=()=>$("saveDialog").close();
$("saveForm").onsubmit=e=>{e.preventDefault();let name=$("scenarioName").value.trim();if(!name)return;if(name.toLocaleLowerCase("pt-BR")==="original"||saved.some(s=>s.name.toLocaleLowerCase("pt-BR")===name.toLocaleLowerCase("pt-BR"))){toast("Escolha outro nome para o cenário.");return}
 let empty=$("scenarioType").value==="empty",start=$("scenarioStart").value,end=$("scenarioEnd").value,opening=readMoney($("scenarioOpening").value||"0");if(empty&&(!dateValid(start)||!dateValid(end)||end<start||end>dateAdd(start,730)||!Number.isSafeInteger(opening))){toast("Informe período de até 2 anos e saldo inicial válido.");return}
 persist();state=empty?{id:uid(),name,start,end,opening,openingBaseline:opening,base:[],receipts:{},receiptBaseline:{},changes:{}}:{...fresh(),id:uid(),name};chosen.clear();persist();$("saveDialog").close();tab(createTab);toast(empty?"Cenário vazio criado.":"Cenário criado a partir do Original.")};
$("scenarioList").addEventListener("click",e=>{let l=e.target.dataset.load,r=e.target.dataset.remove;if(l!==undefined){loadScenario(l);tab("dashboard")}if(r!==undefined&&confirm("Excluir este cenário salvo?")){saved=saved.filter(v=>v.id!==r);if(state.id===r)state=fresh();chosen.clear();persist();render()}});
$("exportFlow").onclick=()=>{let f=flow(),fmt=n=>(n/100).toFixed(2).replace(".",",");let csv=["Data;Saldo inicial;A receber;A pagar;Saldo",...f.map(x=>[formatDate(x.d),...["opening","rc","sp","bal"].map(k=>fmt(x[k]))].join(";"))].join("\r\n");let link=document.createElement("a"),url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"}));link.href=url;link.download="fluxo_"+state.name.replace(/[^a-zA-Z0-9_-]+/g,"_")+".csv";link.click();setTimeout(()=>URL.revokeObjectURL(url),200)};
new ResizeObserver(()=>{if(activeTab==="dashboard")draw(flow())}).observe($("chart"));persist();render();
