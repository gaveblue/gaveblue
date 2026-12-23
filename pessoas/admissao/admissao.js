"use strict";
const $=id=>document.getElementById(id),form=$("admission"),config=window.PESSOAS_CONFIG;
const token=new URLSearchParams(location.hash.slice(1)).get("convite")||"";
const steps=[...form.querySelectorAll(".step")],names=["Dados pessoais","Identificação oficial","Contato","Endereço","Saúde","Recebimento salarial","Chave Pix","Conferência"];
const pixNames={cpf:"CPF",phone:"Celular",email:"E-mail",random:"Chave aleatória"};
let step=0,submitting=false,updating=false,selecting=null,restoreFocus=null,errorTarget=null;
const icons=(root=document)=>window.renderIcons?.(root);
function feedback(msg){$("message").textContent=msg;}
function popupError(msg,title="Confira as informações",target=null){
 const popup=$("error-popup");errorTarget=target;document.activeElement?.blur();$("error-title").textContent=title;$("error-text").textContent=msg;
 if(!popup.open)popup.showModal();$("error-ok").focus({preventScroll:true});
}
$("error-ok").onclick=()=>$("error-popup").close();
$("error-popup").addEventListener("close",()=>{const el=errorTarget;errorTarget=null;if(el?.isConnected){const display=el.sheetButton||el;display.scrollIntoView({block:"center",behavior:"instant"});if(!["file","text","email","tel","date","number","textarea"].includes(display.type||display.tagName.toLowerCase())||innerWidth>650)display.focus({preventScroll:true});}});
function validateFile(el,label,required=false){const file=el.files[0];if(!file)return required?invalid(el,"Anexe o "+label+"."):null;if(file.size<1||file.size>10485760||!(/\.(pdf|jpe?g|png)$/i.test(file.name)||window.pessoasIsHeic(file)))return invalid(el,"O "+label+" deve ser PDF, JPG, PNG, HEIC ou HEIF de até 10 MB.");return null;}
const fmtDate=s=>s?s.split("-").reverse().join("/"):"—";
function ownData(){const f=new FormData(form),r={};for(const [k,v] of f)if(typeof v==="string")r[k]=v.trim();for(const k of ["own_account","pix_own","health_ack","salary_term_read","privacy_ack","reviewed"])r[k]=form.elements[k].checked;r.term_version="cadastro-v5";r.privacy_notice_version="lgpd-v1";return r;}
function cpfValid(s){s=s.replace(/\D/g,"");if(!/^\d{11}$/.test(s)||/^([0-9])\1{10}$/.test(s))return false;for(let k=9;k<=10;k++){let t=0;for(let i=0;i<k;i++)t+=Number(s[i])*(k+1-i);if((t*10%11)%10!==Number(s[k]))return false;}return true;}
function toggleBank(){const show=form.elements.salary_method.value==="portability";$("bank-fields").hidden=!show;for(const n of ["bank_code","bank_name","account_type","agency","account_number","own_account"]){form.elements[n].required=show;form.elements[n].disabled=!show;}}
function togglePix(){const type=form.elements.pix_type.value,show=!!type;$("pix-fields").hidden=!show;for(const n of ["pix_key","pix_own"]){form.elements[n].required=show;form.elements[n].disabled=!show;}form.elements.pix_key.placeholder=({cpf:"000.000.000-00",phone:"+55 (00) 00000-0000",email:"nome@exemplo.com",random:"Chave aleatória registrada no banco"})[type]||"";if(!show){form.elements.pix_key.value="";form.elements.pix_own.checked=false;}}
function toggleHealth(){const d=ownData(),filled=!!(d.sus_card||d.blood_type||d.emergency_notes);$("health-check").hidden=!filled;form.elements.health_ack.required=filled;form.elements.health_ack.disabled=!filled;if(!filled)form.elements.health_ack.checked=false;}
const invalid=(el,msg)=>({el,msg});
function validate(index){const div=steps[index],d=ownData();for(const el of div.querySelectorAll("input,select,textarea"))if(el.type!=="file"&&!el.disabled&&!el.checkValidity())return invalid(el,el.type==="checkbox"?"Confirme a opção indicada.":"Preencha corretamente os campos obrigatórios.");
if(index===0&&!cpfValid(d.cpf||""))return invalid(form.elements.cpf,"Confira o número do CPF.");
if(index===1){if(d.issue_date<d.birth_date)return invalid(form.elements.issue_date,"A data de emissão não pode ser anterior ao nascimento.");const issue=validateFile(form.elements.document,"documento de identificação");if(issue)return issue;}
if(index===2&&(d.phone||"").replace(/\D/g,"").length<10)return invalid(form.elements.phone,"Informe o celular com DDD.");
if(index===3){const issue=validateFile(form.elements.residence,"comprovante de residência",true);if(issue)return issue;}
if(index===4&&d.sus_card&&d.sus_card.replace(/\D/g,"").length!==15)return invalid(form.elements.sus_card,"Confira os 15 dígitos do Cartão SUS.");
if(index===5&&d.salary_method==="portability"&&!/^\d{3}$/.test(d.bank_code||""))return invalid(form.elements.bank_code,"Informe o código de três dígitos do banco.");
if(index===6&&d.pix_type){const v=d.pix_key||"",n=v.replace(/\D/g,"");let ok=d.pix_type==="cpf"?n===String(d.cpf||"").replace(/\D/g,""):d.pix_type==="phone"?/^(?:55)?\d{10,11}$/.test(n):d.pix_type==="email"?/^\S+@\S+\.\S+$/.test(v):/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);if(!ok)return invalid(form.elements.pix_key,"Confira a chave Pix informada.");}
return null;}
function focusIssue(issue){if(!issue)return;popupError(issue.msg,"Confira as informações",issue.el);}
function showStep({scroll=true}={}){feedback("");steps.forEach((x,i)=>x.hidden=i!==step);$("step-count").textContent="Etapa "+(step+1)+" de "+steps.length;$("progress-text").textContent=Math.round((step+1)/steps.length*100)+"%";$("step-caption").textContent=names[step];Array.from($("progress").children).forEach((x,i)=>x.classList.toggle("on",i<=step));$("back").disabled=step===0;$("next").hidden=step===steps.length-1;$("send").hidden=step!==steps.length-1;if(step===steps.length-1)review();icons();if(scroll)window.scrollTo({top:0,behavior:"instant"});}
function review(){const d=ownData(),root=$("review");root.replaceChildren();const groups=[
["Dados pessoais",0,[["Nome completo",d.name],["CPF",d.cpf],["Nascimento",fmtDate(d.birth_date)],["Estado civil",d.marital_status]]],
["Documento",1,[["Identificação",[d.document_type,d.document_number].filter(Boolean).join(" · ")],["Órgão expedidor",d.issuer],["Data de emissão",fmtDate(d.issue_date)],["Arquivo",form.elements.document.files[0]?.name]]],
["Contato",2,[["E-mail",d.email],["Celular",d.phone]]],
["Endereço",3,[["Residência",[d.address,d.city,d.state,d.zip].filter(Boolean).join(" · ")],["Comprovante",form.elements.residence.files[0]?.name]]],
["Saúde",4,[["Cartão SUS",d.sus_card],["Tipo sanguíneo",d.blood_type],["Observações de emergência",d.emergency_notes]]],
["Recebimento",5,[["Modalidade",d.salary_method==="portability"?"Portabilidade salarial":"Conta-salário Sicoob"],...(d.salary_method==="portability"?[["Banco",d.bank_code+" - "+d.bank_name],["Tipo",d.account_type],["Agência",d.agency],["Conta",d.account_number]]:[])]],
["Chave Pix",6,[["Tipo",pixNames[d.pix_type]],["Chave",d.pix_key]]]];
for(const [title,index,pairs] of groups){const section=document.createElement("section");section.className="review-card";const head=document.createElement("div");head.className="spread";const h=document.createElement("h3");h.textContent=title;const edit=document.createElement("button");edit.type="button";edit.className="text-button";edit.textContent="Editar";edit.onclick=()=>{step=index;showStep();};head.append(h,edit);const dl=document.createElement("div");dl.className="grid";for(const [k,v] of pairs){const box=document.createElement("div");box.className="detail";const lab=document.createElement("small");lab.textContent=k;const val=document.createElement("strong");val.textContent=v||"Não informado";box.append(lab,val);dl.append(box);}section.append(head,dl);root.append(section);}}
function displaySelect(select){const opts=select.selectedOptions[0];const btn=select.sheetButton;if(btn){btn.querySelector(".select-value").textContent=opts?.textContent||"Selecione";btn.classList.toggle("placeholder",!select.value);}}
function openSelect(select){document.activeElement?.blur();selecting=select;restoreFocus=select.sheetButton;$("selection-title").textContent=select.dataset.sheet||"Selecione";const box=$("selection-options");box.replaceChildren();for(const o of select.options){if(o.disabled)continue;const b=document.createElement("button");b.type="button";b.className="sheet-option"+(o.selected?" selected":"");b.setAttribute("aria-pressed",String(o.selected));const t=document.createElement("span");t.textContent=o.textContent;const i=document.createElement("span");i.dataset.icon=o.selected?"check":"circle";b.append(t,i);b.onclick=()=>{select.value=o.value;displaySelect(select);select.dispatchEvent(new Event("change",{bubbles:true}));$("selection-sheet").close();};box.append(b);}icons(box);restoreFocus.setAttribute("aria-expanded","true");$("selection-sheet").showModal();box.querySelector(".selected")?.focus();}
function initSheets(){for(const select of form.querySelectorAll("select[data-sheet]")){const b=document.createElement("button");b.type="button";b.className="sheet-select";b.setAttribute("aria-haspopup","dialog");b.setAttribute("aria-controls","selection-sheet");b.setAttribute("aria-expanded","false");b.setAttribute("aria-label",select.dataset.sheet);b.innerHTML='<span class="select-value"></span><span data-icon="chevron-down"></span>';select.classList.add("sheet-native");select.tabIndex=-1;select.setAttribute("aria-hidden","true");select.after(b);select.sheetButton=b;displaySelect(select);b.onclick=()=>openSelect(select);select.addEventListener("change",()=>displaySelect(select));}}
$("selection-close").onclick=()=>$("selection-sheet").close();$("selection-sheet").addEventListener("close",()=>{restoreFocus?.setAttribute("aria-expanded","false");restoreFocus?.focus();selecting=null;restoreFocus=null;});
const openTerm=e=>{e?.preventDefault();e?.stopPropagation();document.activeElement?.blur();$("term-content").scrollTop=0;$("term-sheet").showModal();$("term-close").focus();};$("open-term-payment").onclick=openTerm;$("open-term-review").onclick=openTerm;$("term-close").onclick=$("term-done").onclick=()=>$("term-sheet").close();
const openPrivacy=e=>{e?.preventDefault();e?.stopPropagation();document.activeElement?.blur();$("privacy-content").scrollTop=0;$("privacy-sheet").showModal();$("privacy-close").focus();};$("open-privacy-header").onclick=openPrivacy;$("open-privacy-review").onclick=openPrivacy;$("privacy-close").onclick=$("privacy-done").onclick=()=>$("privacy-sheet").close();
async function call(action,data,documentFile,residenceFile){return window.withPessoasLoading(()=>callCore(action,data,documentFile,residenceFile));}
async function callCore(action,data,documentFile,residenceFile){const fd=new FormData();fd.append("token",token);fd.append("action",action);if(data){fd.append("data",JSON.stringify(data));if(documentFile)fd.append("document",documentFile);if(residenceFile)fd.append("residence",residenceFile);}let r;try{r=await fetch(config.url+"/functions/v1/pessoas-admission",{method:"POST",headers:{apikey:config.key},body:fd,cache:"no-store"});}catch{throw Error("Não foi possível conectar ao serviço. Confira a internet e tente novamente.");}let j={};try{j=await r.json();}catch{}if(!r.ok||!j.ok)throw Error(j.error||"Não foi possível acessar o serviço. Tente novamente.");return j;}
$("next").onclick=()=>{const issue=validate(step);if(issue){focusIssue(issue);return;}document.activeElement?.blur();step++;showStep();};$("back").onclick=()=>{if(step>0){document.activeElement?.blur();step--;showStep();}};
form.querySelectorAll("[name=salary_method]").forEach(el=>el.addEventListener("change",toggleBank));form.elements.pix_type.addEventListener("change",()=>{form.elements.pix_key.value="";form.elements.pix_own.checked=false;togglePix();});
for(const name of ["sus_card","blood_type","emergency_notes"])form.elements[name].addEventListener("input",toggleHealth),form.elements[name].addEventListener("change",toggleHealth);
form.elements.cpf.addEventListener("input",e=>{let v=e.target.value.replace(/\D/g,"").slice(0,11);e.target.value=v.replace(/^(\d{3})(\d)/,"$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/,"$1.$2.$3").replace(/(\.\d{3})(\d)/,"$1-$2");});
form.elements.sus_card.addEventListener("input",e=>{e.target.value=e.target.value.replace(/\D/g,"").slice(0,15);toggleHealth();});
form.elements.zip.addEventListener("input",e=>{e.target.value=e.target.value.replace(/\D/g,"").slice(0,8).replace(/^(\d{5})(\d)/,"$1-$2");});
for(const n of ["birth_date","issue_date"])form.elements[n].max=new Date().toISOString().slice(0,10);
function updateKeyboard(){const vv=window.visualViewport;const keyboard=vv&&window.innerHeight-vv.height>140;const editing=document.activeElement?.matches("input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea");document.body.classList.toggle("keyboard-open",!!keyboard||!!editing);if(keyboard&&document.activeElement?.matches("input:not([type=checkbox]):not([type=radio]),textarea"))document.activeElement.scrollIntoView({block:"center",behavior:"instant"});}
window.visualViewport?.addEventListener("resize",updateKeyboard);form.addEventListener("focusout",()=>setTimeout(updateKeyboard,160));form.addEventListener("focusin",e=>{if(e.target.matches("input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea"))setTimeout(updateKeyboard,180);});
function validateAll(){for(let i=0;i<steps.length;i++){const issue=validate(i);if(issue){step=i;showStep({scroll:false});focusIssue(issue);return false;}}return true;}
form.onsubmit=e=>{e.preventDefault();if(submitting||step!==steps.length-1||$("confirm-send").open)return;if(!validateAll())return;document.activeElement?.blur();$("confirm-send").showModal();$("cancel-send").focus({preventScroll:true});};
$("cancel-send").onclick=()=>$("confirm-send").close();
$("sending-popup").addEventListener("cancel",e=>e.preventDefault());
function sendingStatus(title,message){$("sending-title").textContent=title;$("sending-text").textContent=message;}
function showSuccess(protocol){
 $("wizard").hidden=true;const gate=$("gate");gate.hidden=false;gate.classList.add("submission-success");gate.replaceChildren();
 const mark=document.createElement("div");mark.className="hero-icon success submission-check";mark.dataset.icon="check";mark.setAttribute("aria-hidden","true");
 const h=document.createElement("h1");h.textContent="Dados enviados!";h.tabIndex=-1;
 const p=document.createElement("p");p.textContent="Sua atualização cadastral foi recebida. O RH irá conferir as informações.";
 const code=document.createElement("div");code.className="note success-protocol";code.textContent="Protocolo: "+protocol;
 gate.append(mark,h,p,code);form.reset();history.replaceState(null,"",location.pathname);icons(gate);window.scrollTo(0,0);h.focus({preventScroll:true});
}
$("confirm-send-button").onclick=async()=>{
 if(submitting||!$("confirm-send").open)return;
 $("confirm-send").close();if(!validateAll())return;
 submitting=true;$("send").disabled=true;$("back").disabled=true;
 sendingStatus("Preparando dados…","Conferindo os anexos antes de enviar.");$("sending-popup").showModal();
 const end=window.beginPessoasLoading();let fileTarget=null;
 try{
  const original=form.elements.document.files[0];fileTarget=form.elements.document;
  const documentFile=original?await window.preparePessoasDocument(original):null;
  fileTarget=form.elements.residence;
  sendingStatus("Preparando comprovante…","Conferindo o comprovante de residência.");
  const residenceFile=await window.preparePessoasDocument(form.elements.residence.files[0]);
  fileTarget=null;sendingStatus("Enviando atualização…","Seus dados e documentos estão sendo enviados ao RH. Não feche esta página.");
  const j=await callCore("submit",ownData(),documentFile,residenceFile);
  if(!j.protocol)throw Error("Não foi possível confirmar o recebimento. Procure o RH antes de tentar novamente.");
  $("sending-popup").close();showSuccess(j.protocol);
 }catch(e){
  $("sending-popup").close();
  if(fileTarget){step=fileTarget.name==="residence"?3:1;showStep({scroll:false});}
  popupError(e.message||"Não foi possível enviar a atualização. Tente novamente.","Não foi possível enviar",fileTarget);
 }finally{end();submitting=false;$("send").disabled=false;$("back").disabled=step===0;}
};
for(const name of ["document","residence"])form.elements[name].addEventListener("change",()=>{const el=form.elements[name];if(!el.files.length)return;const issue=validateFile(el,name==="residence"?"comprovante de residência":"documento de identificação",name==="residence");if(issue){el.value="";focusIssue(issue);}});
(async()=>{initSheets();icons();if(!/^[a-f0-9]{64}$/.test(token)){$("gate-text").textContent="Use o link individual enviado pelo RH. Não é necessário criar uma conta.";return;}try{const result=await call("check");updating=!!result.updating;$("gate").hidden=true;$("wizard").hidden=false;if(updating){const n=document.createElement("div");n.className="note";n.textContent="Preencha os dados atuais. Os campos opcionais deixados em branco não apagam informações anteriores; solicite alterações ao RH quando necessário.";steps[0].insertBefore(n,steps[0].querySelector(".grid"));}toggleBank();togglePix();toggleHealth();showStep();}catch(e){$("gate-text").textContent=e.message;popupError(e.message,"Não foi possível abrir o formulário");}})();
