"use strict";
const MAX_IMPORT=5000;
let importedSheets=[],previewData=null,requestNo=0;
const normalized=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const aliases={
 date:["vencimento","data","data vencimento","dt vencimento","dtvenc","dt venc","data de vencimento","venc","data prevista","data recebimento","dt recebimento","data pagamento","dt pagamento"],
 payAmount:["pagar","a pagar","valor a pagar","vlr a pagar","contas a pagar"],receiptAmount:["receber","a receber","valor a receber","vlr a receber","contas a receber"],
 amount:["valor","valor total","valor previsto","saldo","valor original","vlr desdobramento","vlrdesdob","valor desdobramento","valor do titulo","valor financeiro","vlr titulo","vlr liquido","valor liquido","valor parcela","valor em aberto","vlrdesdobramento","vlr"],
 name:["fornecedor","nome fornecedor","nome do fornecedor","parceiro","nome parceiro","nome do parceiro","razao social","nome","favorecido","empresa","nome fantasia","razao social parceiro"],
 id:["financeiro","nro financeiro","nº financeiro","numero financeiro","nufin","id financeiro","id","numero titulo","nro titulo","número do título","titulo"],
 note:["nf","nota","nota fiscal","nro nota","num nota","numero nota","numero da nota","numnota","nro nota fiscal","documento"],
 company:["empresa","codempresa","codigo empresa"],status:["situacao","status"],provision:["provisao"],paidDate:["data pagamento","data da baixa","dt baixa"],
 type:["tipo","tipo titulo","tipo de titulo","tipo pagamento","forma pagamento","forma de pagamento","forma","tipo de pagamento"]
};
const aliasSets=Object.fromEntries(Object.entries(aliases).map(([k,v])=>[k,new Set(v.map(normalized))]));
function sheetDate(v,date1904=false){
 if(typeof v==="number"){if(!Number.isFinite(v)||v<1||v>100000)return "";return new Date(Date.UTC(date1904?1904:1899,date1904?0:11,date1904?1:30)+Math.floor(v)*86400000).toISOString().slice(0,10)}
 let s=String(v??"").trim(),m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T ].*)?$/);
 if(m)return m[1]+"-"+m[2].padStart(2,"0")+"-"+m[3].padStart(2,"0");
 m=s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2}|\d{4})(?:\s.*)?$/);
 if(m)return (m[3].length===2?"20"+m[3]:m[3])+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0");
 if(/^\d{5}(?:\.\d+)?$/.test(s))return sheetDate(Number(s),date1904);return ""
}
function sheetMoney(v){
 if(typeof v==="number")return Math.round(v*100);
 let s=String(v??"").trim().replace(/R\$/gi,"").replace(/\s/g,"");if(!s||!/^[-+]?\d[\d.,]*$/.test(s))return NaN;
 if(s.includes(",")){if(s.lastIndexOf(",")>s.lastIndexOf("."))s=s.replace(/\./g,"").replace(",",".");else s=s.replace(/,/g,"")}
 else if(/^[-+]?\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,"");
 return /^[-+]?\d+(?:\.\d+)?$/.test(s)?Math.round(Number(s)*100):NaN
}
function parseCSV(raw){
 raw=raw.replace(/^\uFEFF/,"");let explicit=raw.match(/^sep=(.)\r?\n/i);if(explicit)raw=raw.slice(explicit[0].length);
 const samples=raw.split(/\r?\n/).filter(x=>x.trim()).slice(0,10);let delim=explicit?.[1];
 if(!delim){let best=-1;for(const c of [";","\t",","]){const counts=samples.map(line=>{let q=false,n=0;for(let i=0;i<line.length;i++){if(line[i]==='"'){if(q&&line[i+1]==='"')i++;else q=!q}else if(!q&&line[i]===c)n++}return n});const score=counts.filter(n=>n>0).length*10+Math.min(8,Math.max(0,...counts));if(score>best){best=score;delim=c}}}
 let rows=[],row=[],field="",quoted=false;for(let i=0;i<raw.length;i++){let ch=raw[i];if(quoted){if(ch==='"'){if(raw[i+1]==='"'){field+='"';i++}else quoted=false}else field+=ch}else if(ch==='"'&&!field)quoted=true;else if(ch===delim){row.push(field);field=""}else if(ch==="\n"||ch==="\r"){if(ch==="\r"&&raw[i+1]==="\n")i++;row.push(field);rows.push(row);row=[];field=""}else field+=ch;if(rows.length>MAX_IMPORT+100)throw Error("Limite de "+MAX_IMPORT+" registros por importação.")}
 if(quoted)throw Error("O CSV contém aspas não fechadas.");if(field||row.length)rows.push([...row,field]);return rows
}
const xmlAll=(n,t)=>Array.from(n.getElementsByTagNameNS("*",t));
function xmlDocument(text){const doc=new DOMParser().parseFromString(text,"application/xml");if(doc.getElementsByTagName("parsererror").length)throw Error("XML inválido no Excel.");return doc}
function resolvePath(base,target){let out=[];for(const p of (target.startsWith("/")?target.slice(1):base+"/"+target).split("/")){if(p==="..")out.pop();else if(p&&p!==".")out.push(p)}return out.join("/")}
async function readXLSX(file){
 const buf=await file.arrayBuffer(),v=new DataView(buf),u=new Uint8Array(buf),decoder=new TextDecoder(),entries=new Map();
 let e=-1;for(let p=buf.byteLength-22;p>=Math.max(0,buf.byteLength-65557);p--)if(v.getUint32(p,true)===0x06054b50){e=p;break}
 if(e<0)throw Error("Arquivo .xlsx inválido.");let count=v.getUint16(e+10,true),pos=v.getUint32(e+16,true);
 if(count>3000)throw Error("Arquivo Excel muito complexo.");
 for(let i=0;i<count;i++){if(pos+46>buf.byteLength||v.getUint32(pos,true)!==0x02014b50)throw Error("Estrutura Excel inválida.");if(v.getUint16(pos+8,true)&1)throw Error("Excel protegido por senha não aceito.");
 const method=v.getUint16(pos+10,true),size=v.getUint32(pos+20,true),plain=v.getUint32(pos+24,true),nl=v.getUint16(pos+28,true),el=v.getUint16(pos+30,true),cl=v.getUint16(pos+32,true),offset=v.getUint32(pos+42,true),name=decoder.decode(u.slice(pos+46,pos+46+nl));entries.set(name,{method,size,plain,offset});pos+=46+nl+el+cl}
 async function read(name,required=true){
  const a=entries.get(name);if(!a){if(required)throw Error("Parte do arquivo Excel não encontrada.");return ""}
  if(a.plain>30*1024*1024||a.offset+30>buf.byteLength||v.getUint32(a.offset,true)!==0x04034b50)throw Error("Estrutura Excel grande demais ou inválida.");
  const start=a.offset+30+v.getUint16(a.offset+26,true)+v.getUint16(a.offset+28,true);if(start+a.size>buf.byteLength)throw Error("Excel truncado.");let bytes=u.subarray(start,start+a.size);
  if(a.method===0)return decoder.decode(bytes);if(a.method!==8||typeof DecompressionStream==="undefined")throw Error("Formato Excel não suportado pelo navegador. Salve como CSV.");
  const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();let chunks=[],len=0;
  while(true){const {value,done}=await reader.read();if(done)break;len+=value.length;if(len>30*1024*1024){await reader.cancel();throw Error("Aba descompactada grande demais.")}chunks.push(value)}
  bytes=new Uint8Array(len);let at=0;for(const chunk of chunks){bytes.set(chunk,at);at+=chunk.length}return decoder.decode(bytes)
 }
 const wb=xmlDocument(await read("xl/workbook.xml")),rels=xmlDocument(await read("xl/_rels/workbook.xml.rels")),relationships=xmlAll(rels,"Relationship");
 const byId=new Map(relationships.map(r=>[r.getAttribute("Id"),resolvePath("xl",r.getAttribute("Target")||"")]));
 const date1904=["1","true"].includes(xmlAll(wb,"workbookPr")[0]?.getAttribute("date1904"));
 const sp=relationships.find(r=>r.getAttribute("Type")?.endsWith("/sharedStrings"))?.getAttribute("Target"),ss=await read(sp?resolvePath("xl",sp):"xl/sharedStrings.xml",false),shared=ss?xmlAll(xmlDocument(ss),"si").map(n=>xmlAll(n,"t").map(t=>t.textContent).join("")):[];
 let sheets=[];
 for(const sheet of xmlAll(wb,"sheet")){
  const path=byId.get(sheet.getAttribute("r:id")||sheet.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id"));if(!entries.has(path))continue;
  sheets.push({name:sheet.getAttribute("name")||"Planilha",date1904,read:async()=>{
   const rows=[];for(const row of xmlAll(xmlDocument(await read(path)),"row")){
    if(rows.length>MAX_IMPORT+100)throw Error("Limite de "+MAX_IMPORT+" registros por aba.");
    let cells=[],previous=-1;for(const c of xmlAll(row,"c")){
     const ref=(c.getAttribute("r")||"").match(/^[A-Z]+/i)?.[0];let col=previous+1;if(ref){col=0;for(const ch of ref.toUpperCase())col=col*26+ch.charCodeAt(0)-64;col--}previous=col;if(col>300)continue;
     const kind=c.getAttribute("t"),val=xmlAll(c,"v")[0]?.textContent;
     if(kind==="s")cells[col]=shared[Number(val)]??"";else if(kind==="inlineStr")cells[col]=xmlAll(c,"t").map(t=>t.textContent).join("");else if(["str","d","e"].includes(kind))cells[col]=val??"";else cells[col]=val!==undefined&&val!==""&&Number.isFinite(Number(val))?Number(val):val??""
    }rows.push(cells)
   }return rows
  }})
 }if(!sheets.length)throw Error("Não há abas no Excel.");return sheets
}
async function readImportFile(file){
 if(file.size>15*1024*1024)throw Error("Arquivo acima de 15 MB. Divida a planilha.");
 if(/\.xlsx$/i.test(file.name))return readXLSX(file);
 if(!/\.(csv|tsv)$/i.test(file.name))throw Error("Use .xlsx ou CSV. Para .xls, salve como .xlsx.");
 const bytes=await file.arrayBuffer();let raw;try{raw=new TextDecoder("utf-8",{fatal:true}).decode(bytes)}catch{raw=new TextDecoder("windows-1252").decode(bytes)}return [{name:file.name,date1904:false,rows:parseCSV(raw)}]
}
function autoId(...parts){let v=parts.join("|"),n=2166136261;for(let i=0;i<v.length;i++){n^=v.charCodeAt(i);n=Math.imul(n,16777619)}return "IMP-"+(n>>>0).toString(36).toUpperCase()}
const invalidId=id=>Object.prototype.hasOwnProperty.call(Object.prototype,id);
// Receivables are consolidated immediately by due date. Individual customer/ticket details never leave the import preview or enter the saved scenario.
function mapReceipts(rows,mode,date1904){
 let header=-1,dateCol=-1,amountCol=-1,paidCol=-1,statusCol=-1,idCol=-1,netAmount=false;
 const dueHeaders=["vencimento","datavencimento","dtvencimento","dtvenc","datadevencimento","venc"];
 const netHeaders=["valoremaberto","saldoemaberto","saldoareceber","valorareceber","vlrareceber","areceber","receber","contasareceber","saldo"];
 const paidHeaders=["valorbaixa","valordabaixa","vlrbaixa","valorrecebido","valorbaixado","vlrbaixado","valorliquidado"];
 for(let i=0;i<Math.min(30,rows.length);i++){
  const names=Array.from(rows[i],normalized),priority=choices=>choices.map(h=>names.indexOf(h)).find(c=>c>=0)??-1;
  let d=priority(dueHeaders);if(d<0)d=names.findIndex(h=>aliasSets.date.has(h));
  let a=priority(netHeaders);const net=a>=0;if(a<0)a=names.indexOf("valor");if(a<0)a=names.findIndex(h=>aliasSets.amount.has(h)||aliasSets.receiptAmount.has(h));
  if(d<0||a<0)continue;
  header=i;dateCol=d;amountCol=a;netAmount=net;paidCol=priority(paidHeaders);statusCol=names.findIndex(h=>aliasSets.status.has(h));idCol=names.findIndex(h=>aliasSets.id.has(h));break
 }
 if(header<0)throw Error("Cabeçalho não encontrado. Use as colunas Vencimento e Valor (ou Data e A receber).");
 const byDay=new Map(),issues=[];let zero=0,closed=0,summary=0,records=0,scanned=0,partial=0;
 const completed=new Set(["pago","paga","pagos","pagas","recebido","recebida","recebidos","recebidas","baixado","baixada","liquidado","liquidada","quitado","quitada","cancelado","cancelada","estornado","estornada"]);
 const totalLabels=new Set(["total","subtotal","totalgeral","totalglobal","totaldoplanilha","totaldaplanilha","totalareceber","totaldodia"]);
 for(let i=header+1;i<rows.length;i++){
  const row=rows[i];if(!row.some(v=>v!==undefined&&String(v).trim()!==""))continue;
  const date=sheetDate(row[dateCol],date1904),first=row.find(v=>v!==undefined&&String(v).trim()!=="");
  if(totalLabels.has(normalized(idCol>=0?row[idCol]:first))||(!dateValid(date)&&totalLabels.has(normalized(first)))){summary++;continue}
  scanned++;if(scanned>MAX_IMPORT)throw Error("Limite de "+MAX_IMPORT+" títulos por aba.");
  const status=statusCol<0?"":normalized(row[statusCol]);
  if(completed.has(status)){closed++;continue}
  if(!dateValid(date)){issues.push("Linha "+(i+1)+": vencimento inválido");continue}
  if(!isOriginal()&&date<startDate()){issues.push("Linha "+(i+1)+": anterior ao início do cenário");continue}
  let amount=sheetMoney(row[amountCol]),paid=0;
  if(!netAmount&&paidCol>=0&&row[paidCol]!==undefined&&row[paidCol]!==null&&String(row[paidCol]).trim()!==""&&String(row[paidCol]).trim()!=="-")paid=sheetMoney(row[paidCol]);
  if(!Number.isSafeInteger(amount)||amount<0||amount>9999999999999||!Number.isSafeInteger(paid)||paid<0||paid>amount){issues.push("Linha "+(i+1)+": valor ou baixa inválida");continue}
  amount-=paid;if(paid>0)partial++;
  if(amount===0)zero++;else records++;
  const day=(byDay.get(date)||0)+amount;if(!Number.isSafeInteger(day)||day>9999999999999)throw Error("Total diário acima do limite de cálculo.");
  byDay.set(date,day)
 }
 const items=[...byDay].sort((a,b)=>a[0].localeCompare(b[0])).map(([date,amount])=>({date,amount})),total=sum(items.map(t=>t.amount));
 if(!Number.isSafeInteger(total))throw Error("Total acima do limite de cálculo.");
 if(isOriginal()&&items.length){const empty=baseTitles().length===0&&Object.keys(state.receipts).length===0&&state.opening===0,start=empty?items[0].date:[startDate(),items[0].date].sort()[0],end=empty?items.at(-1).date:[state.end,items.at(-1).date].sort().at(-1);if(end>dateAdd(start,730))throw Error("O período da importação supera dois anos. Ajuste as datas ou divida a planilha.")}
 return {items,issues,zeros:zero,closed,summary,records,partial,kind:"receipts",mode,total}
}
function mergeDailyReceipts(current,items,mode){
 const next=mode==="replace"?{}:copy(current);
 if(mode==="period"&&items.length){const first=items[0].date,last=items.at(-1).date;for(const d of Object.keys(next))if(d>=first&&d<=last)delete next[d]}
 for(const t of items){const value=(mode==="append"?(next[t.date]||0):0)+t.amount;if(!Number.isSafeInteger(value)||value<0||value>9999999999999)throw Error("Valor diário acima do limite de cálculo.");next[t.date]=value}
 return next;
}
function mapSheet(rows,kind,mode,date1904){
 if(kind==="receipts")return mapReceipts(rows,mode,date1904);
 let header=-1,map={};
 for(let i=0;i<Math.min(30,rows.length);i++){
  let t={};rows[i].forEach((v,c)=>{const h=normalized(v);for(const [key,values] of Object.entries(aliasSets))if(values.has(h)&&t[key]===undefined)t[key]=c});
  if(kind==="pay"&&t.payAmount!==undefined)t.amount=t.payAmount;if(kind==="receipts"&&t.receiptAmount!==undefined)t.amount=t.receiptAmount;
  if(kind==="pay"){const supplier=rows[i].findIndex(v=>["fornecedor","nomefornecedor","nomedofornecedor","parceiro","nomeparceiro","nomedoparceiro","razaosocialparceiro"].includes(normalized(v)));if(supplier>=0)t.name=supplier;const due=rows[i].findIndex(v=>["vencimento","datavencimento","dtvencimento","dtvenc","datadevencimento","venc"].includes(normalized(v)));if(due>=0)t.date=due;}
  if(t.date!==undefined&&t.amount!==undefined&&(kind!=="pay"||t.name!==undefined||t.payAmount!==undefined)){header=i;map=t;break}
 }
 if(header<0)throw Error("Cabeçalho não encontrado. Use "+(kind==="pay"?"Fornecedor, Vencimento e Valor (ou Data e A pagar).":"Data e Valor (ou A receber).")+" Baixe o modelo CSV.");
 const items=[],issues=[],used=new Set(kind==="pay"&&mode==="append"?baseTitles().map(t=>String(t.id)):[]);let zeros=0,closed=0;
 const get=(r,k)=>map[k]===undefined?"":r[map[k]]??"";
 for(let i=header+1;i<rows.length;i++){
  let r=rows[i];if(!r.some(v=>v!==undefined&&String(v).trim()!==""))continue;
  const status=String(get(r,"status")).trim(),company=String(get(r,"company")).trim(),provision=String(get(r,"provision")).trim();
  if(kind==="pay"&&["pago","paga","pagos","pagas","baixado","baixada","liquidado","liquidada","quitado","quitada","cancelado","cancelada"].includes(normalized(status))){closed++;continue}
  let date=sheetDate(get(r,"date"),date1904),amount=sheetMoney(get(r,"amount")),name=String(get(r,"name")).trim()||(kind==="pay"&&map.name===undefined&&dateValid(date)?"Contas a pagar - "+formatDate(date):""),nota=String(get(r,"note")).trim()||"—",type=String(get(r,"type")).trim()||"OUTROS",id=String(get(r,"id")).trim()||autoId(normalized(name),nota,date,amount,type),errors=[];
  if(amount===0&&dateValid(date)){zeros++;continue}
  if(!dateValid(date))errors.push("data inválida");else if(!isOriginal()&&date<startDate())errors.push("anterior ao início do cenário");
  if(!Number.isSafeInteger(amount)||amount<=0||amount>9999999999999)errors.push("valor inválido");
  if(kind==="pay"){if(!name)errors.push("fornecedor ausente");if(invalidId(id))errors.push("financeiro inválido");if(used.has(id))errors.push("financeiro duplicado: "+id)}
  if(errors.length){issues.push("Linha "+(i+1)+": "+errors.join("; "));continue}
  if(kind==="pay"){used.add(id);items.push({id,name:name.slice(0,160),nota:nota.slice(0,60),type:type.slice(0,60),date,amount,source:"import",company:company.slice(0,60),status:status.slice(0,60),provision:provision.slice(0,30)})}else items.push({date,amount})
 }
 if(items.length>MAX_IMPORT||(kind==="pay"&&mode==="append"&&baseTitles().length+items.length>MAX_IMPORT))throw Error("Limite de "+MAX_IMPORT+" títulos por cenário.");
 if(isOriginal()&&items.length){const dates=items.map(t=>t.date).sort(),empty=baseTitles().length===0&&Object.keys(state.receipts).length===0&&state.opening===0,start=empty?dates[0]:[startDate(),dates[0]].sort()[0],end=empty?dates.at(-1):[state.end,dates.at(-1)].sort().at(-1);if(end>dateAdd(start,730))throw Error("O período da importação supera dois anos. Ajuste as datas da base ou divida a planilha.")}
 return {items,issues,zeros,closed,kind,mode,total:sum(items.map(t=>t.amount))}
}
function safeTargetText(){return isOriginal()?"Destino: base Original. Os cenários já salvos não mudam.":"Destino: "+state.name}
function extendOriginalPeriod(dates){if(!isOriginal()||!dates.length)return;const all=dates.slice().sort(),empty=baseTitles().length===0&&Object.keys(state.receipts).length===0&&state.opening===0,start=empty?all[0]:[startDate(),all[0]].sort()[0],end=empty?all.at(-1):[state.end,all.at(-1)].sort().at(-1);if(end>dateAdd(start,730))throw Error("O período ultrapassa dois anos. Ajuste a base antes de continuar.");state.start=start;state.end=end}
function clearPayFilters(){$("search").value="";$("dateFilter").value="";$("stateFilter").value=""}
function updateLaunchKind(){const pay=$("launchKind").value==="pay";$("launchPayFields").classList.toggle("hidden",!pay);$("launchSupplier").required=pay;$("launchDateLabel").textContent=pay?"Vencimento":"Data prevista";$("launchTitle").textContent=pay?"Novo título a pagar":"Novo recebimento"}
function openLaunch(kind){$("launchForm").reset();$("launchKind").value=kind;$("launchTarget").textContent=safeTargetText();$("launchDate").min=isOriginal()?"2000-01-01":startDate();$("launchDate").value=startDate();$("launchError").textContent="";updateLaunchKind();$("launchDialog").showModal()}
$("launchKind").onchange=updateLaunchKind;
$("launchForm").onsubmit=e=>{e.preventDefault();try{
 const kind=$("launchKind").value,date=$("launchDate").value,amount=readMoney($("launchAmount").value),name=$("launchSupplier").value.trim(),id=$("launchId").value.trim()||"MAN-"+uid().toUpperCase();
 if(!dateValid(date)||(!isOriginal()&&!validDate(date))||!Number.isSafeInteger(amount)||amount<=0)throw Error("Informe data a partir do início do cenário e valor maior que zero.");
 if(kind==="pay"){if(!name)throw Error("Informe o fornecedor.");if(invalidId(id)||baseTitles().some(t=>t.id===id))throw Error("Número financeiro inválido ou duplicado.");if(baseTitles().length>=MAX_IMPORT)throw Error("Limite de títulos do cenário atingido.")}
 if(isOriginal()&&!confirm("Incluir este lançamento na base Original? Cenários salvos não serão alterados."))return;extendOriginalPeriod([date]);if(kind==="pay"){state.base=[...baseTitles(),{id,name,nota:$("launchNote").value.trim()||"—",type:$("launchType").value,date,amount,source:"manual"}];clearPayFilters()}else {state.receipts[date]=(state.receipts[date]||0)+amount;if(isOriginal())state.receiptBaseline=copy(state.receipts)}
 $("launchDialog").close();chosen.clear();changed();tab(kind);toast("Lançamento salvo neste cenário.")
 }catch(err){$("launchError").textContent=err.message}};
function configureImportModes(kind){const select=$("importMode");if(kind==="receipts"){select.innerHTML='<option value="period">Atualizar período do arquivo (sem duplicar)</option><option value="replace">Substituir todos os recebimentos</option><option value="append">Somar aos recebimentos existentes</option>';select.value="period"}else{select.innerHTML='<option value="append">Adicionar aos dados atuais</option><option value="replace">Substituir os dados deste tipo</option>';select.value=isOriginal()?"replace":"append"}}
function updateHints(){
 const pay=$("importKind").value==="pay",mode=$("importMode").value;
 $("importColumns").textContent=pay?"Compatível com o CSV do Sankhya: Empresa, Financeiro, Nota, Parceiro, Tipo, Vencimento, Valor, Provisão e Situação. Também aceita Fornecedor, Vencimento e Valor.":"Lê Vencimento e Valor do relatório de contas a receber, consolida por dia e não grava dados de clientes. Ignora totais gerais e títulos baixados; desconta Valor Baixa quando o valor original estiver informado.";
 $("replaceWarning").classList.toggle("hidden",mode==="append");$("replaceWarning").textContent=pay?"A substituição remove todos os títulos e negociações do cenário de destino.":mode==="period"?"Atualiza os valores entre o primeiro e o último vencimento do arquivo. Dias sem títulos nesse intervalo ficam zerados; datas fora dele são preservadas.":"A substituição troca todos os recebimentos, mantendo o saldo inicial.";
}
function openImport(kind){requestNo++;importedSheets=[];previewData=null;$("importKind").value=kind;configureImportModes(kind);$("importFile").value="";$("sheetField").classList.add("hidden");$("importPreview").classList.add("hidden");$("applyImport").disabled=true;$("importError").textContent="";$("importTarget").textContent=safeTargetText();updateHints();$("importDialog").showModal()}
function updateApply(){const p=previewData;$("applyImport").disabled=!p?.items.length||(p.issues.length>0&&!$("skipInvalid").checked);$("applyImport").textContent=p?.items.length?"Importar "+p.items.length+(p.kind==="receipts"?" data(s)":" registro(s)"):"Importar registros"}
function renderImportPreview(){
 const sheet=importedSheets[Number($("sheetSelect").value)||0],kind=$("importKind").value,mode=$("importMode").value;
 previewData=null;$("applyImport").disabled=true;$("importError").textContent="";$("importPreview").classList.add("hidden");$("skipInvalid").checked=false;if(!sheet?.rows)return;
 try{
  let p=mapSheet(sheet.rows,kind,mode,sheet.date1904);previewData=p;
  $("importSummary").innerHTML=kind==="receipts"?'<div><span>Datas consolidadas</span><strong>'+p.items.length+'</strong></div><div><span>Total a importar</span><strong>'+esc(money(p.total))+'</strong></div><div><span>Títulos somados</span><strong>'+p.records+'</strong></div>':'<div><span>Registros válidos</span><strong>'+p.items.length+'</strong></div><div><span>Total a importar</span><strong>'+esc(money(p.total))+'</strong></div><div class="'+(p.issues.length?"issue":"")+'"><span>Registros com problemas</span><strong>'+p.issues.length+'</strong></div>';
  const headers=kind==="pay"?["Fornecedor","Financeiro","Vencimento","Valor"]:["Vencimento","Total a receber"];
  $("importHead").innerHTML="<tr>"+headers.map(h=>"<th>"+h+"</th>").join("")+"</tr>";
  $("importRows").innerHTML=p.items.slice(0,40).map(t=>"<tr>"+(kind==="pay"?[t.name,t.id,formatDate(t.date),money(t.amount)]:[formatDate(t.date),money(t.amount)]).map(v=>"<td>"+esc(v)+"</td>").join("")+"</tr>").join("")||'<tr><td colspan="'+headers.length+'" class="empty">Nenhum registro válido.</td></tr>';
  $("importNotes").textContent=(p.items.length>40?"Prévia das primeiras 40 linhas; serão importados todos os registros válidos.":"Confira a prévia antes de importar.")+(p.zeros?" "+p.zeros+" registros de valor zero ignorados.":"")+(p.closed?" "+p.closed+" registros pagos/cancelados ignorados.":"")+(kind==="receipts"?" Uma linha por vencimento; nenhum detalhe de cliente será salvo.":"")+(p.summary?" "+p.summary+" linha(s) de total/subtotal ignoradas.":"")+(p.partial?" "+p.partial+" baixa(s) parcial(is) descontada(s).":"")+(p.issues.length?" "+p.issues.length+" linha(s) com problemas.":"")+(kind==="receipts"&&mode==="append"?" Os valores serão somados aos recebimentos já cadastrados.":"");
  $("importIssues").innerHTML=p.issues.slice(0,40).map(msg=>"<div>"+esc(msg)+"</div>").join("")+(p.issues.length>40?"<div>Mais "+(p.issues.length-40)+" problemas.</div>":"");
  $("skipInvalidField").classList.toggle("hidden",!p.issues.length);$("importPreview").classList.remove("hidden");updateApply()
 }catch(err){$("importError").textContent=err.message}
}
async function loadSheet(){const sheet=importedSheets[Number($("sheetSelect").value)||0],ticket=++requestNo;if(!sheet)return;$("applyImport").disabled=true;$("importPreview").classList.add("hidden");previewData=null;try{if(!sheet.rows){$("importError").textContent="Lendo aba...";sheet.rows=await sheet.read()}if(ticket===requestNo)renderImportPreview()}catch(err){if(ticket===requestNo)$("importError").textContent=err.message}}
$("importFile").onchange=async()=>{const file=$("importFile").files[0],ticket=++requestNo;importedSheets=[];previewData=null;$("importPreview").classList.add("hidden");$("sheetField").classList.add("hidden");$("applyImport").disabled=true;
 if(!file){$("importError").textContent="";return}$("importError").textContent="Lendo arquivo...";try{let sheets=await readImportFile(file);if(ticket!==requestNo)return;importedSheets=sheets;$("sheetSelect").innerHTML=sheets.map((s,i)=>'<option value="'+i+'">'+esc(s.name)+'</option>').join("");$("sheetField").classList.toggle("hidden",sheets.length===1);await loadSheet()}catch(err){if(ticket===requestNo)$("importError").textContent=err.message}};
$("sheetSelect").onchange=loadSheet;$("importKind").onchange=()=>{configureImportModes($("importKind").value);updateHints();renderImportPreview()};$("importMode").onchange=()=>{updateHints();renderImportPreview()};$("skipInvalid").onchange=updateApply;
$("templateDownload").onclick=()=>{const pay=$("importKind").value==="pay",d=formatDate(startDate()),csv=pay?"Fornecedor;Vencimento;Valor;Financeiro;Nota fiscal;Forma de pagamento\r\nFornecedor exemplo;"+d+";100,00;EX-001;123;PIX":"Data;Valor\r\n"+d+";100,00",url=URL.createObjectURL(new Blob(["\uFEFF",csv],{type:"text/csv;charset=utf-8"})),a=document.createElement("a");a.href=url;a.download=pay?"modelo_contas_a_pagar.csv":"modelo_recebimentos.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)};
$("applyImport").onclick=()=>{
 let p=previewData;if(!p?.items.length||p.issues.length&&!$("skipInvalid").checked)return;
 const confirmText=p.kind==="receipts"&&p.mode==="period"?"Atualizar os recebimentos de "+formatDate(p.items[0].date)+" a "+formatDate(p.items.at(-1).date)+"? Dias sem títulos nesse intervalo serão zerados. Datas fora do período serão mantidas.":p.mode==="replace"?"Substituir os dados deste tipo no cenário de destino?":null;
 if(isOriginal()){if(!confirm((confirmText||"Adicionar os dados à base Original?")+" Os demais cenários salvos não mudam."))return}else if(confirmText&&!confirm(confirmText))return;
 try{
  if(p.kind==="receipts"){const next=mergeDailyReceipts(state.receipts,p.items,p.mode),baseline=mergeDailyReceipts(receiptBaseline(),p.items,p.mode);extendOriginalPeriod(p.items.map(t=>t.date));state.receipts=next;state.receiptBaseline=baseline}
  else{extendOriginalPeriod(p.items.map(t=>t.date));if(p.mode==="replace"){state.base=p.items.map(t=>({...t}));state.changes={}}else state.base=[...baseTitles(),...p.items.map(t=>({...t}))];clearPayFilters()}
 }catch(e){$("importError").textContent=e.message;return}
 chosen.clear();$("importDialog").close();previewData=null;importedSheets=[];requestNo++;changed();tab(p.kind);toast(p.kind==="receipts"?p.items.length+" data(s) consolidadas · "+money(p.total):p.items.length+" registro(s) importado(s).")
};
function renderDataPage(){let p=paySummary(paymentRows());$("dataCards").innerHTML=kpi("Contas a pagar",money(p.total),p.titles+" títulos / "+p.payments+" pagamentos")+kpi("Recebimentos previstos",money(sum(Object.values(state.receipts))),Object.keys(state.receipts).length+" datas")+kpi("Período",formatDate(startDate()),"Até "+formatDate(state.end))}
document.querySelectorAll("[data-launch]").forEach(b=>b.onclick=()=>openLaunch(b.dataset.launch));document.querySelectorAll("[data-import]").forEach(b=>b.onclick=()=>openImport(b.dataset.import));document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$("scenarioType").onchange=()=>$("emptyScenarioFields").classList.toggle("hidden",$("scenarioType").value!=="empty");
$("newBlank").onclick=()=>{saveOpen("data");$("scenarioType").value="empty";$("emptyScenarioFields").classList.remove("hidden")};
