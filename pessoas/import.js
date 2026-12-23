"use strict";
/* Spreadsheet parsing runs locally. The original file is never uploaded. */
const importNorm=v=>String(v??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g," ").trim();
const importText=v=>String(v??"").trim().replace(/\s+/g," ");
const importDigits=v=>String(v??"").replace(/\D/g,"");
const importAbsent=v=>!importText(v)||/^(?:-|—|N\/A|NAO TEM|NÃO TEM|SEM (?:PIX|EMAIL|E-MAIL|CELULAR|TELEFONE)|NÃO INFORMADO|NAO INFORMADO)$/i.test(importText(v));
const importCpfValid=v=>{if(!/^\d{11}$/.test(v)||/^([0-9])\1{10}$/.test(v))return false;for(let k=9;k<=10;k++){let sum=0;for(let i=0;i<k;i++)sum+=Number(v[i])*(k+1-i);if((sum*10%11)%10!==Number(v[k]))return false;}return true;};
const importCpf=v=>{let d=importDigits(v);if(typeof v==="number"&&Number.isSafeInteger(v)&&v>=0)d=d.padStart(11,"0");return d;};
function importDate(v,XLSX,date1904=false){if(importAbsent(v))return null;let y,m,d;if(v instanceof Date&&!isNaN(v)){y=v.getFullYear();m=v.getMonth()+1;d=v.getDate();}else if(typeof v==="number"){const n=XLSX.SSF.parse_date_code(v,{date1904});if(n){y=n.y;m=n.m;d=n.d;}}else{let s=importText(v),a=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/),br=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);if(a){[,y,m,d]=a;}else if(br){[,d,m,y]=br;}}y=Number(y);m=Number(m);d=Number(d);const actual=new Date(y,m-1,d),now=new Date();if(!Number.isInteger(y)||y<1900||actual.getFullYear()!==y||actual.getMonth()!==m-1||actual.getDate()!==d||actual>now)return null;return [y,String(m).padStart(2,"0"),String(d).padStart(2,"0")].join("-");}
function importPhone(v){if(importAbsent(v))return null;const d=importDigits(v);return /^55\d{10,11}$/.test(d)?"+"+d:/^\d{10,11}$/.test(d)?"+55"+d:null;}
function importPix(v,cpf,phone){if(importAbsent(v))return null;const s=importText(v),d=importDigits(s);if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)&&s.length<=254)return {pix_type:"email",pix_key:s};if(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s))return {pix_type:"random",pix_key:s};if(d===cpf&&importCpfValid(cpf))return {pix_type:"cpf",pix_key:cpf};const ph=importPhone(v);if(ph&&(ph===phone||/^\+55/.test(s)||/^\(\d{2}\)/.test(s)))return {pix_type:"phone",pix_key:ph};return null;}
const importHeaderAliases={name:["NOME COMPLETO","NOME","COLABORADOR","FUNCIONARIO"],cpf:["CPF","CPF COLABORADOR"],birth_date:["DT NASCIMENTO","DATA DE NASCIMENTO","DATA NASCIMENTO","NASCIMENTO"],email:["EMAIL","E MAIL","CORREIO ELETRONICO"],phone:["CELULAR","TELEFONE","CONTATO"],department:["SETOR","DEPARTAMENTO"],pix:["CHAVE PIX","PIX"]};
const importFields=["name","birth_date","email","phone","department","pix_key"];
const importFieldLabels={name:"nome",birth_date:"nascimento",email:"e-mail",phone:"celular",department:"setor",pix_key:"Pix"};
const importComparable=(key,v)=>key==="name"||key==="department"?importNorm(v):key==="email"?String(v??"").toLowerCase():String(v??"");
function parseEmployeeWorkbook(workbook,XLSX){
 const groups=new Map(),invalid=[];let total=0,recognized=0;const date1904=!!workbook.Workbook?.WBProps?.date1904;
 for(const sheet of workbook.SheetNames){
  const ws=workbook.Sheets[sheet];if(ws["!fullref"]&&XLSX.utils.decode_range(ws["!fullref"]).e.r>=527)throw Error("Uma aba excede o limite de leitura. Divida a planilha em partes.");
  const array=XLSX.utils.sheet_to_json(ws,{header:1,defval:null,blankrows:true,raw:true,range:0});
  let header=-1,columns={};
  for(let i=0;i<Math.min(25,array.length);i++){const h=(array[i]||[]).map(importNorm),c={};for(const [key,aliases] of Object.entries(importHeaderAliases)){c[key]=h.findIndex(v=>aliases.includes(v));}if(c.name>=0&&c.cpf>=0){header=i;columns=c;break;}}
  if(header<0)continue;recognized++;
  for(let i=header+1;i<array.length;i++){
   const line=array[i]||[],at=k=>columns[k]>=0?line[columns[k]]:null,rawName=at("name"),rawCpf=at("cpf");
   if(importAbsent(rawName)&&importAbsent(rawCpf))continue;
   if(++total>500)throw Error("A planilha tem mais de 500 linhas. Divida o arquivo em partes.");
   const name=importText(rawName),cpf=importCpf(rawCpf),source=sheet+" · linha "+(i+1),warnings=[];
   if(name.length<2||name.length>150||!importCpfValid(cpf)){invalid.push({source,name:name||"Nome ausente",cpf,reason:name.length<2||name.length>150?"Nome inválido":"CPF inválido"});continue;}
   const birth_date=importDate(at("birth_date"),XLSX,date1904),emailRaw=importText(at("email")),email=!importAbsent(emailRaw)&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)&&emailRaw.length<=150?emailRaw:null;
   const phone=importPhone(at("phone")),deptRaw=importText(at("department")),department=!importAbsent(deptRaw)&&deptRaw.length<=150?deptRaw:null,pix=importPix(at("pix"),cpf,phone);
   if(!importAbsent(at("birth_date"))&&!birth_date)warnings.push("Nascimento não importado");
   if(!importAbsent(at("email"))&&!email)warnings.push("E-mail não importado");
   if(!importAbsent(at("phone"))&&!phone)warnings.push("Celular não importado");
   if(!importAbsent(at("department"))&&!department)warnings.push("Setor não importado");
   if(!importAbsent(at("pix"))&&!pix)warnings.push("Pix não identificado; revisar na ficha");
   const data={name,cpf,birth_date,email,phone,department,pix_type:pix?.pix_type||null,pix_key:pix?.pix_key||null};
   const record={source,data,warnings};
   if(!groups.has(cpf))groups.set(cpf,[]);groups.get(cpf).push(record);
  }
 }
 if(!recognized)throw Error("Não encontrei colunas NOME COMPLETO e CPF em nenhuma aba.");
 if(!total)throw Error("A planilha não contém registros abaixo do cabeçalho.");
 let result=[...groups.values()].map(records=>{
  records.sort((a,b)=>Object.values(b.data).filter(Boolean).length-Object.values(a.data).filter(Boolean).length);
  const conflicts=importFields.filter(k=>new Set(records.map(r=>importComparable(k,r.data[k])).filter(Boolean)).size>1);
  return {records,conflicts,choice:0,selected:false};
 });
 return {groups:result,invalid,total,recognized,duplicates:[...groups.values()].reduce((n,r)=>n+r.length-1,0)};
}
function importChosen(group){const chosen=group.records[group.choice],data={...chosen.data};if(!group.conflicts.length){for(const rec of group.records){for(const key of ["birth_date","email","phone","department"])if(!data[key]&&rec.data[key])data[key]=rec.data[key];if(!data.pix_type&&rec.data.pix_type){data.pix_type=rec.data.pix_type;data.pix_key=rec.data.pix_key;}}}return data;}
if(typeof module!=="undefined"&&module.exports)module.exports={parseEmployeeWorkbook,importChosen};
let pessoasXlsxPromise=null;
async function loadPessoasXlsx(){if(window.XLSX?.version==="0.20.3")return window.XLSX;if(pessoasXlsxPromise)return pessoasXlsxPromise;pessoasXlsxPromise=new Promise((resolve,reject)=>{const script=document.createElement("script");script.src="vendor/xlsx-0.20.3.mini.min.js";script.onload=()=>window.XLSX?.version==="0.20.3"?resolve(window.XLSX):reject(Error("Leitor de planilha indisponível."));script.onerror=()=>{script.remove();reject(Error("Não foi possível carregar o leitor de planilhas."));};document.head.append(script);}).catch(e=>{pessoasXlsxPromise=null;throw e;});return pessoasXlsxPromise;}
function openEmployeeImport(){
 let model=null,existing=new Map(),seq=0,busy=false;
 dialog.classList.add("import-dialog");
 dialog.innerHTML='<div class="spread"><h2>Importar colaboradores</h2><button type="button" id="import-close">Fechar</button></div><p>Selecione uma planilha Excel (.xlsx). A prévia identifica os CPFs e permite revisar os dados antes de importar.</p><div class="import-upload">'+icon("file-spreadsheet")+'<label>Planilha de colaboradores<input type="file" id="import-file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"><small>Nome e CPF obrigatórios. Nascimento, e-mail, celular, setor e Pix são opcionais.</small></label></div><div id="import-message" class="status" role="status"></div><div id="import-preview"></div>';
 dialog.showModal();renderIcons(dialog);
 const alive=()=>dialog.open&&!!get("import-file")&&dialog.classList.contains("import-dialog");
 const close=()=>{if(busy)return;seq++;dialog.close();dialog.classList.remove("import-dialog");};
 get("import-close").onclick=close;
 const cancel=ev=>{if(busy)ev.preventDefault();};dialog.addEventListener("cancel",cancel);dialog.addEventListener("close",()=>{dialog.removeEventListener("cancel",cancel);if(!dialog.open){dialog.classList.remove("import-dialog");if(get("import-file"))dialog.replaceChildren();model=null;existing.clear();}},{once:true});
 const msg=(m,error=false)=>{const e=get("import-message");if(e){e.textContent=m;e.className="status"+(error?" error":"");}};
 const hasMissing=(e,d)=>["birth_date","email","phone","department"].some(k=>!e[k]&&!!d[k])||(!e.pix_type&&!e.pix_key&&!!d.pix_key);
 const existingConflict=(e,d)=>!!e&&(importNorm(e.name)!==importNorm(d.name)||(e.birth_date&&d.birth_date&&e.birth_date!==d.birth_date));
 const getFill=()=>!!get("import-fill")?.checked;
 const eligible=g=>{const d=importChosen(g),e=existing.get(d.cpf);return !e||(getFill()&&e.employment_status!=="Arquivado"&&hasMissing(e,d));};
 const needsReview=g=>g.conflicts.length>0||existingConflict(existing.get(importChosen(g).cpf),importChosen(g));
 const refreshCount=()=>{const chosen=model.groups.filter(g=>g.selected&&eligible(g));get("import-count").textContent=chosen.length+" colaborador(es) selecionado(s)";get("import-submit").disabled=busy||!chosen.length;};
 const redraw=()=>{
  const rows=model.groups.map((g,i)=>{const d=importChosen(g),e=existing.get(d.cpf),usable=eligible(g),review=needsReview(g),warnings=g.records[g.choice].warnings,source=g.records[g.choice].source;let status=e?(e.employment_status==="Arquivado"?"Inativo · ignorado":getFill()&&hasMissing(e,d)?"Completar campos":"Já cadastrado"):"Novo";
  if(!usable)g.selected=false;
  const select=g.conflicts.length?'<select class="import-alternate" data-import-choice="'+i+'" aria-label="Escolher registro de '+esc(d.name)+'">'+g.records.map((r,j)=>'<option value="'+j+'"'+(j===g.choice?' selected':'')+'>'+esc(r.source+" · "+r.data.name+(r.data.birth_date?" · "+isoDate(r.data.birth_date):""))+'</option>').join("")+'</select>':"";
  return '<tr class="'+(!usable?"import-disabled":"")+'"><td><input type="checkbox" data-import-select="'+i+'" aria-label="Selecionar '+esc(d.name)+'" '+(g.selected?"checked ":"")+(usable?"":"disabled")+'></td><td><strong>'+esc(d.name)+'</strong><small>'+esc(source)+'</small>'+select+'</td><td>'+esc(cpfFmt(d.cpf))+'<small>'+esc(isoDate(d.birth_date))+'</small></td><td>'+esc(d.department||"—")+'<small>'+esc(d.email||"")+'</small><small>'+esc(d.phone||"")+'</small></td><td>'+esc(d.pix_type?pixNames[d.pix_type]:"—")+'</td><td><span class="pill '+(e?"status-inactive":"status-active")+'">'+esc(status)+'</span>'+(review?'<small class="import-review">'+esc([g.conflicts.length?"Divergência: "+g.conflicts.map(k=>importFieldLabels[k]).join(", "):"",existingConflict(e,d)?"Nome/nascimento difere da ficha existente":""].filter(Boolean).join(" · "))+'</small>':"")+(warnings.length?'<small class="import-review">'+esc(warnings.join(" · "))+'</small>':"")+'</td></tr>';
  }).join("");
  const bad=model.invalid.map(r=>'<tr class="import-disabled"><td>—</td><td>'+esc(r.name)+'<small>'+esc(r.source)+'</small></td><td>'+esc(cpfFmt(r.cpf))+'</td><td>—</td><td>—</td><td><span class="pill status-revoked">Não importável</span><small>'+esc(r.reason)+'</small></td></tr>').join("");
  get("import-rows").innerHTML=rows+bad;
  get("import-rows").querySelectorAll("[data-import-select]").forEach(b=>b.onchange=()=>{model.groups[Number(b.dataset.importSelect)].selected=b.checked;refreshCount();});
  get("import-rows").querySelectorAll("[data-import-choice]").forEach(b=>b.onchange=()=>{let g=model.groups[Number(b.dataset.importChoice)];g.choice=Number(b.value);g.selected=false;redraw();});
  refreshCount();
 };
 const makePreview=()=>{
  const existingCount=model.groups.filter(g=>existing.has(importChosen(g).cpf)).length,reviewCount=model.groups.filter(needsReview).length;
  get("import-preview").innerHTML='<div class="import-summary"><div><small>Linhas lidas</small><b>'+model.total+'</b></div><div><small>CPFs únicos válidos</small><b>'+model.groups.length+'</b></div><div><small>Já cadastrados</small><b>'+existingCount+'</b></div><div><small>Revisar divergências</small><b>'+reviewCount+'</b></div></div><p class="caption">'+model.recognized+' aba(s) reconhecida(s) · '+model.duplicates+' linha(s) duplicada(s) agrupada(s) · '+model.invalid.length+' linha(s) inválida(s). Confira as divergências e marque manualmente os registros que deseja importar. O número sequencial da planilha não é usado como matrícula.</p><div class="import-options"><label>Situação dos novos colaboradores<select id="import-status"><option value="Ativo">Ativo</option><option value="Em admissão">Em cadastro</option></select></label><label class="import-toggle"><input type="checkbox" id="import-fill"> Completar apenas campos vazios de fichas existentes (sem alterar dados já preenchidos)</label></div><div class="spread"><button type="button" id="import-select-safe">'+icon("check-circle")+' Selecionar registros sem divergências</button><button type="button" id="import-unselect">Desmarcar todos</button></div><div class="import-table-wrap"><table class="import-table"><thead><tr><th>Sel.</th><th>Nome / origem</th><th>CPF / nascimento</th><th>Setor / contato</th><th>Pix</th><th>Situação e revisão</th></tr></thead><tbody id="import-rows"></tbody></table></div><div class="import-actions"><small id="import-count"></small><button type="button" class="primary" id="import-submit">'+icon("upload")+' Importar selecionados</button></div>';
  get("import-select-safe").onclick=()=>{for(const g of model.groups)g.selected=eligible(g)&&!needsReview(g);redraw();};
  get("import-unselect").onclick=()=>{for(const g of model.groups)g.selected=false;redraw();};
  get("import-fill").onchange=()=>{for(const g of model.groups){if(existing.has(importChosen(g).cpf))g.selected=eligible(g)&&!needsReview(g);}redraw();};
  get("import-submit").onclick=async()=>{if(busy)return;const records=model.groups.filter(g=>g.selected&&eligible(g)).map(importChosen);if(!records.length)return;busy=true;const btn=get("import-submit");btn.disabled=true;btn.setAttribute("aria-busy","true");get("import-file").disabled=true;get("import-close").disabled=true;msg("Importando registros selecionados…");try{const status=get("import-status").value,fill=getFill();const result=await rest("rpc/pessoas_import_employees","",{method:"POST",body:{p_rows:records,p_status:status,p_fill_missing:fill}});if(!result||!Number.isInteger(result.inserted)||!Number.isInteger(result.updated)||!Number.isInteger(result.skipped))throw Error("Não foi possível confirmar o resultado.");if(!access)return;dialog.close();dialog.classList.remove("import-dialog");view="people";selected=null;filter="Todos";search="";await loadOverview();toast("Importação concluída: "+result.inserted+" novo(s), "+result.updated+" completado(s), "+result.skipped+" ignorado(s).");}catch(e){if(alive())msg(e.message,true);}finally{busy=false;if(alive()){btn.removeAttribute("aria-busy");get("import-file").disabled=false;get("import-close").disabled=false;refreshCount();}}};
  for(const g of model.groups)g.selected=eligible(g)&&!needsReview(g);
  redraw();renderIcons(dialog);
 };
 get("import-file").onchange=async ev=>{const file=ev.target.files[0],request=++seq;model=null;get("import-preview").innerHTML="";if(!file)return;if(!/\.xlsx$/i.test(file.name)||file.size>10*1024*1024){msg("Selecione um arquivo .xlsx de até 10 MB.",true);return;}msg("Lendo a planilha e comparando os CPFs…");try{await window.withPessoasLoading(async()=>{const XLSX=await loadPessoasXlsx(),buffer=await file.arrayBuffer(),bytes=new Uint8Array(buffer);if(bytes[0]!==80||bytes[1]!==75)throw Error("O arquivo não é uma planilha Excel válida.");const wb=XLSX.read(buffer,{type:"array",cellDates:true,sheetRows:527});if(wb.SheetNames.length>30)throw Error("Selecione um arquivo com até 30 abas.");const parsed=parseEmployeeWorkbook(wb,XLSX);const rows=await allRows("pessoas_employees","select=id,cpf,name,birth_date,email,phone,department,pix_type,pix_key,employment_status&order=id.asc");if(!alive()||request!==seq||!access)return;existing=new Map(rows.map(e=>[e.cpf,e]));model=parsed;msg("");makePreview();});}catch(e){if(alive()&&request===seq)msg(e.message||"Não foi possível ler a planilha.",true);}};
}
