"use strict";
// All exports read the active scenario; the payables report uses the exact visible rows.
function reportData(section){
 const scenario=state.name,stamp=new Date().toLocaleDateString("pt-BR"),base={scenario,stamp};
 if(section==="pay"){
  renderPay();
  const list=visibleBase.slice(),s=paySummary(list),search=$("search").value.trim(),date=$("dateFilter").value,status=$("stateFilter").value;
  const filters=[search?"Busca: "+search:"",date?"Vencimento: "+formatDate(date):"",status?"Situação: "+(status==="modified"?"Simulados":"Sem alteração"):""].filter(Boolean);
  return {...base,title:"Contas a pagar",filename:"contas_a_pagar",subtitle:filters.length?"Filtros: "+filters.join(" | "):"Todos os pagamentos do cenário",
   summary:[["Títulos / pagamentos",s.titles+" / "+s.payments],["Total a pagar",money(s.total)],["Até "+formatDate(state.end),money(s.inPeriod)],["Após o período",money(s.outside)]],
   columns:[{name:"Fornecedor / financeiro",width:.40},{name:"Parcela",width:.09},{name:"Vencimento",width:.14},{name:"Valor a pagar",width:.21,right:true},{name:"Situação",width:.16}],
   rows:list.map(t=>[[t.name,"Fin. "+t.titleId+" | NF "+t.nota+" | "+t.type],t.partCount>1?(t.partIndex+1)+"/"+t.partCount:"Única",formatDate(t.date),money(t.amount),state.changes[t.titleId]?"Simulado":"Pendente"]),
   totalLabel:"Total dos pagamentos exibidos",total:money(s.total)};
 }
 if(section==="receipts"){
  const dates=[...new Set([...Object.keys(receiptBaseline()),...Object.keys(state.receipts)])].sort(),total=sum(Object.values(state.receipts));
  return {...base,title:"Previsão de recebimentos",filename:"recebimentos",subtitle:"Recebimentos e saldo inicial do cenário",
   summary:[["Saldo inicial",money(state.opening)],["Total a receber",money(total)]],
   columns:[{name:"Data",width:.5},{name:"Valor a receber",width:.5,right:true}],
   rows:dates.map(d=>[formatDate(d),money(state.receipts[d]||0)]),totalLabel:"Total previsto",total:money(total)};
 }
 const a=totals();
 return {...base,title:"Fluxo de caixa projetado",filename:"fluxo_de_caixa",subtitle:"Período de "+formatDate(startDate())+" a "+formatDate(state.end),
  summary:[["Saldo inicial",money(state.opening)],["A receber",money(a.orc)],["A pagar",money(a.pay)],["Saldo final",money(a.last.bal)]],
  columns:[{name:"Data",width:.16},{name:"Saldo inicial",width:.21,right:true},{name:"A receber",width:.21,right:true},{name:"A pagar",width:.21,right:true},{name:"Saldo",width:.21,right:true}],
  rows:a.f.map(t=>[formatDate(t.d),money(t.opening),money(t.rc),money(t.sp),money(t.bal)]),
  totalLabel:"Saldo final em "+formatDate(state.end),total:money(a.last.bal)};
}
function printMarkup(report){
 const cell=(value,i)=>'<td class="'+(report.columns[i].right?"report-num":"")+'">'+(Array.isArray(value)?value.map((part,j)=>j===0?'<strong>'+esc(part)+'</strong>':'<span class="report-detail">'+esc(part)+'</span>').join(""):esc(value))+'</td>';
 return '<header class="print-heading"><div class="print-brand">'+esc(companyName||"FINANCEIRO")+' • FINANCEIRO</div><h1>'+esc(report.title)+'</h1><p>Cenário: '+esc(report.scenario)+' · Emissão: '+esc(report.stamp)+'</p><p>'+esc(report.subtitle)+'</p></header><div class="print-summary">'+report.summary.map(([label,value])=>'<div><span>'+esc(label)+'</span><strong>'+esc(value)+'</strong></div>').join("")+'</div><table class="report-table"><colgroup>'+report.columns.map(c=>'<col style="width:'+(c.width*100)+'%">').join("")+'</colgroup><thead><tr>'+report.columns.map(c=>'<th class="'+(c.right?"report-num":"")+'">'+esc(c.name)+'</th>').join("")+'</tr></thead><tbody>'+(report.rows.length?report.rows.map(row=>'<tr>'+row.map(cell).join("")+'</tr>').join(""):'<tr><td colspan="'+report.columns.length+'">Nenhum registro encontrado.</td></tr>')+'</tbody></table><div class="print-total"><span>'+esc(report.totalLabel)+'</span><strong>'+esc(report.total)+'</strong></div><div class="print-note">Simulação financeira • Não altera o Sankhya.</div>';
}
// A dependency-free, paginated PDF with selectable text and embedded table totals.
// Convert to WinAnsi bytes and emit hex strings to keep accents and PDF syntax safe.
function pdfHex(value){
 const special={"€":128,"‚":130,"ƒ":131,"„":132,"…":133,"†":134,"‡":135,"ˆ":136,"‰":137,"Š":138,"‹":139,"Œ":140,"Ž":142,"‘":145,"’":146,"“":147,"”":148,"•":149,"–":150,"—":151,"˜":152,"™":153,"š":154,"›":155,"œ":156,"ž":158,"Ÿ":159};
 return Array.from(String(value).replace(/[\r\n\t]/g," ").replace(/\u00a0/g," ")).map(c=>(special[c]??(c.charCodeAt(0)<256?c.charCodeAt(0):63)).toString(16).padStart(2,"0")).join("");
}
function createReportPDF(report){
 const W=842,H=595,M=32,CW=W-2*M;
 const ctx=document.createElement("canvas").getContext("2d");
 const width=(s,size,bold=false)=>{ctx.font=(bold?"bold ":"")+size+"px Arial";return ctx.measureText(String(s).replace(/\u00a0/g," ")).width};
 function wrap(s,max,size,bold=false){
  let out=[],line="";
  for(const word of String(s).split(/\s+/)){
   if(width(word,size,bold)>max){
    if(line){out.push(line);line=""}
    let piece="";for(const ch of word){if(piece&&width(piece+ch,size,bold)>max){out.push(piece);piece=ch}else piece+=ch}line=piece;
   }else if(!line||width(line+" "+word,size,bold)<=max)line+=(line?" ":"")+word;
   else{out.push(line);line=word}
  }if(line||!out.length)out.push(line);return out;
 }
 const colors={navy:"0.08 0.17 0.30",muted:"0.31 0.39 0.48",line:"0.87 0.90 0.93",light:"0.94 0.96 0.98",white:"1 1 1",green:"0.06 0.40 0.30",red:"0.65 0.13 0.18"};
 let pages=[],cmd=[],y=0;
 function textAt(s,x,top,size=10,bold=false,color=colors.navy,right=false){
  const str=String(s),left=right?x-width(str,size,bold):x;
  cmd.push("BT /"+(bold?"F2":"F1")+" "+size+" Tf "+color+" rg 1 0 0 1 "+left.toFixed(2)+" "+(H-top-size).toFixed(2)+" Tm <"+pdfHex(str)+"> Tj ET");
 }
 function rect(x,top,w,h,color){cmd.push(color+" rg "+x.toFixed(2)+" "+(H-top-h).toFixed(2)+" "+w.toFixed(2)+" "+h.toFixed(2)+" re f")}
 function rule(top){cmd.push(colors.line+" RG 0.6 w "+M+" "+(H-top).toFixed(2)+" m "+(W-M)+" "+(H-top).toFixed(2)+" l S")}
 const cols=report.columns.map(c=>({...c,w:c.width*CW}));
 function heading(){
  rect(0,0,W,6,colors.navy);textAt((companyName?companyName+" / ":"")+"FINANCEIRO",M,20,10,true,colors.muted);
  textAt(report.title,M,36,23,true);textAt("Emissão: "+report.stamp,W-M,25,10,false,colors.muted,true);
  y=70;for(const line of wrap("Cenário: "+report.scenario,CW,11,true)){textAt(line,M,y,11,true);y+=14}
  for(const line of wrap(report.subtitle,CW,10)){textAt(line,M,y,10,false,colors.muted);y+=13}
  y+=9;
  let block=CW/report.summary.length;
  report.summary.forEach(([label,value],i)=>{const x=M+i*block;rect(x,y,block-5,47,colors.light);
   let labelSize=9;while(labelSize>7&&width(label,labelSize)>block-20)labelSize--;
   let valueSize=15;while(valueSize>8&&width(value,valueSize,true)>block-20)valueSize--;
   textAt(label,x+9,y+7,labelSize,false,colors.muted);textAt(value,x+9,y+22,valueSize,true)
  });y+=59;
 }
 function tableHead(){rect(M,y,CW,23,colors.navy);let x=M;for(const c of cols){textAt(c.name,c.right?x+c.w-9:x+9,y+6,10,true,colors.white,c.right);x+=c.w}y+=23}
 function finish(){pages.push(cmd);cmd=[]}
 function newPage(){if(cmd.length)finish();heading();tableHead()}
 function rowLines(row){return row.map((cell,i)=>{
  const vals=Array.isArray(cell)?cell:[cell],list=[];
  vals.forEach((v,j)=>wrap(v,cols[i].w-18,j===0?10:8.5,i===0&&Array.isArray(cell)&&j===0).forEach(s=>list.push({s,size:j===0?10:8.5,bold:i===0&&Array.isArray(cell)&&j===0,detail:j>0})));
  return list;
 })}
 newPage();
 if(!report.rows.length){textAt("Nenhum registro encontrado.",M+9,y+10,11,false,colors.muted);y+=34}
 for(let i=0;i<report.rows.length;i++){
  const row=report.rows[i],lines=rowLines(row),height=Math.max(25,...lines.map(list=>list.reduce((n,l)=>n+l.size+3,0)+10));
  if(y+height>H-72)newPage();
  if(i%2===1)rect(M,y,CW,height,colors.light);
  let x=M;for(let c=0;c<cols.length;c++){
   let top=y+5;const column=cols[c];
   for(const l of lines[c]){const negative=column.right&&l.s.startsWith("-");textAt(l.s,column.right?x+column.w-9:x+9,top,l.size,l.bold,l.detail?colors.muted:negative?colors.red:colors.navy,column.right);top+=l.size+3}
   x+=column.w
  }y+=height;rule(y);
 }
 if(y+32>H-45)newPage();
 rect(M,y+5,CW,31,colors.light);
 textAt(report.totalLabel,M+9,y+14,11,true);textAt(report.total,W-M-9,y+13,13,true,report.total.startsWith("-")?colors.red:colors.green,true);
 finish();
 // Page numbering and report disclaimer.
 pages.forEach((p,i)=>{cmd=p;textAt("Simulação financeira - Não altera o Sankhya.",M,H-26,9,false,colors.muted);textAt("Página "+(i+1)+" de "+pages.length,W-M,H-26,9,false,colors.muted,true)});
 const objects=[null,"<< /Type /Catalog /Pages 2 0 R >>",null,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"],kids=[];
 for(const p of pages){
  const pageNo=objects.length,streamNo=pageNo+1,stream=p.join("\n")+"\n";kids.push(pageNo+" 0 R");
  objects.push("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+W+" "+H+"] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents "+streamNo+" 0 R >>","<< /Length "+stream.length+" >>\nstream\n"+stream+"endstream");
 }
 objects[2]="<< /Type /Pages /Count "+kids.length+" /Kids ["+kids.join(" ")+"] >>";
 let pdf="%PDF-1.4\n",offsets=[0];for(let i=1;i<objects.length;i++){offsets.push(pdf.length);pdf+=i+" 0 obj\n"+objects[i]+"\nendobj\n"}
 const xref=pdf.length;pdf+="xref\n0 "+objects.length+"\n0000000000 65535 f \n"+offsets.slice(1).map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")+"trailer\n<< /Size "+objects.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n";
 return new Blob([pdf],{type:"application/pdf"});
}
function saveReportPDF(section){
 const report=reportData(section),url=URL.createObjectURL(createReportPDF(report)),a=document.createElement("a");
 const name=report.scenario.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9_-]+/g,"_").slice(0,72);
 a.href=url;a.download=report.filename+"_"+(name||"cenario")+".pdf";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function preparePrint(section){$("printReport").innerHTML=printMarkup(reportData(section));document.body.classList.add("printing")}
function printReport(section){preparePrint(section);window.print()}
document.querySelectorAll("[data-report]").forEach(button=>button.addEventListener("click",()=>{try{button.dataset.action==="pdf"?saveReportPDF(button.dataset.report):printReport(button.dataset.report)}catch(e){console.error(e);toast("Não foi possível gerar o relatório.")}}));
window.addEventListener("beforeprint",()=>{if($("exampleNote").classList.contains("hidden")&&!document.body.classList.contains("printing")&&activeTab!=="analysis"&&activeTab!=="scenarios"&&activeTab!=="data"&&activeTab!=="proposals")preparePrint(activeTab)});
window.addEventListener("afterprint",()=>{document.body.classList.remove("printing");$("printReport").innerHTML=""});
