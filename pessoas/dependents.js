"use strict";
const dependentRelationships=["Cônjuge","Companheiro(a)","Filho(a)","Enteado(a)","Outro"];
function localTodayISO(){const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}
function planDependentsMarkup(){return '<section id="plan-dependents" class="plan-dependents"><div class="spread"><div><h3>'+icon("heart-pulse")+' Plano de saúde · Dependentes</h3><small id="dependent-count">Vinculados ao colaborador</small></div><button type="button" class="primary" id="new-dependent" disabled>'+icon("plus")+' Cadastrar dependente</button></div><div id="dependent-results"><p class="loading-inline">'+icon("loader-circle")+' Carregando dependentes…</p></div></section>';}
async function loadPlanDependents(employeeId=selected?.id){
 const section=get("plan-dependents"),generation=profileGeneration;
 if(!section||!employeeId)return;
 const alive=()=>access&&selected?.id===employeeId&&subview==="benefit"&&profileGeneration===generation&&get("plan-dependents")===section;
 const results=section.querySelector("#dependent-results"),add=section.querySelector("#new-dependent"),count=section.querySelector("#dependent-count");
 add.disabled=true;results.innerHTML='<p class="loading-inline">'+icon("loader-circle")+' Carregando dependentes…</p>';renderIcons(results);
 try{
  const rows=await allRows("pessoas_dependents","select=id,employee_id,name,birth_date,cpf,relationship&employee_id=eq."+encodeURIComponent(employeeId)+"&order=name.asc,id.asc");
  if(!alive())return;
  rows.sort((a,b)=>peopleCollator.compare(a.name,b.name));
  count.textContent=rows.length+" dependente(s) vinculado(s)";
  add.disabled=false;add.onclick=()=>editPlanDependent(employeeId,null,rows);
  if(!rows.length)results.innerHTML='<div class="dependent-empty"><p>Nenhum dependente cadastrado.</p><small>Use o botão acima para vincular um dependente a este colaborador.</small></div>';
  else results.innerHTML='<div class="table-scroll dependents-table-wrap"><table class="data-table dependents-table"><thead><tr><th scope="col">Nome</th><th scope="col">Nascimento</th><th scope="col">CPF</th><th scope="col">Parentesco</th><th scope="col">Ações</th></tr></thead><tbody>'+rows.map(d=>'<tr><td><strong>'+esc(d.name)+'</strong></td><td>'+esc(isoDate(d.birth_date))+'</td><td>'+esc(cpfFmt(d.cpf))+'</td><td>'+esc(d.relationship||"—")+'</td><td><div class="dependent-actions"><button type="button" class="icon-button" data-edit-dependent="'+esc(d.id)+'" title="Editar dependente" aria-label="Editar '+esc(d.name)+'">'+icon("pencil")+'</button><button type="button" class="icon-button danger" data-delete-dependent="'+esc(d.id)+'" title="Excluir dependente" aria-label="Excluir '+esc(d.name)+'">'+icon("trash-2")+'</button></div></td></tr>').join("")+'</tbody></table></div>';
  results.querySelectorAll("[data-edit-dependent]").forEach(b=>b.onclick=()=>editPlanDependent(employeeId,rows.find(d=>d.id===b.dataset.editDependent),rows));
  results.querySelectorAll("[data-delete-dependent]").forEach(b=>b.onclick=()=>deletePlanDependent(employeeId,rows.find(d=>d.id===b.dataset.deleteDependent)));
  renderIcons(section);
 }catch(e){if(alive()){count.textContent="Não foi possível consultar os dependentes";results.innerHTML='<div class="status error">'+esc(e.message)+'</div><button type="button" id="retry-dependents">'+icon("refresh-cw")+' Tentar novamente</button>';get("retry-dependents").onclick=()=>loadPlanDependents(employeeId);renderIcons(results);}}
}
function editPlanDependent(employeeId,record=null,rows=[]){
 if(!access||selected?.id!==employeeId||subview!=="benefit")return;
 const titular=selected,day=localTodayISO();
 modal(record?"Editar dependente":"Cadastrar dependente",'<p class="dependent-holder">Titular: <strong>'+esc(titular.name)+'</strong></p><div class="grid">'+field("Nome completo *","dependent_name",record?.name||"","text","required maxlength=150 autocomplete=off")+field("CPF *","dependent_cpf",cpfFmt(record?.cpf),"text","required maxlength=14 inputmode=numeric autocomplete=off")+field("Data de nascimento *","dependent_birth",record?.birth_date||"","date",'required min="1900-01-01" max="'+day+'"')+'<label>Parentesco (opcional)<select name="dependent_relationship"><option value="">Não informado</option>'+options(dependentRelationships,record?.relationship||"")+'</select></label></div>',async fd=>{
  if(!access||selected?.id!==employeeId||subview!=="benefit")throw Error("Ficha não disponível.");
  const name=String(fd.get("dependent_name")||"").trim(),cpf=String(fd.get("dependent_cpf")||"").replace(/\D/g,""),birth_date=String(fd.get("dependent_birth")||""),relationship=String(fd.get("dependent_relationship")||"")||null;
  if(name.length<2||name.length>150)throw Error("Informe o nome completo do dependente.");
  if(!importCpfValid(cpf))throw Error("CPF inválido. Confira os dígitos.");
  if(cpf===titular.cpf)throw Error("O CPF deve ser diferente do CPF do titular.");
  if(!birth_date||birth_date<"1900-01-01"||birth_date>localTodayISO())throw Error("Confira a data de nascimento.");
  if(rows.some(d=>d.cpf===cpf&&d.id!==record?.id))throw Error("Este CPF já está vinculado a este colaborador.");
  const data={name,cpf,birth_date,relationship};
  try{const saved=record?await rest("pessoas_dependents","id=eq."+encodeURIComponent(record.id)+"&employee_id=eq."+encodeURIComponent(employeeId),payload("PATCH",data)):await rest("pessoas_dependents","",payload("POST",{employee_id:employeeId,...data}));if(!saved?.length)throw Error("Não foi possível salvar o dependente.");}
  catch(e){if(/duplicate key|pessoas_dependents_employee_cpf_key/i.test(e.message))throw Error("Este CPF já está vinculado a este colaborador.");throw e;}
  dialog.close();await loadPlanDependents(employeeId);if(access)toast(record?"Dependente atualizado.":"Dependente cadastrado.");
 },"Salvar dependente");
 const input=get("modal-form").elements.dependent_cpf;input.addEventListener("input",()=>{const d=input.value.replace(/\D/g,"").slice(0,11);input.value=d.replace(/^(\d{3})(\d)/,"$1.$2").replace(/^(\d{3})\.(\d{3})(\d)/,"$1.$2.$3").replace(/(\.\d{3})(\d{1,2})$/,"$1-$2");});
}
function deletePlanDependent(employeeId,record){
 if(!record||!access||selected?.id!==employeeId||subview!=="benefit")return;
 modal("Excluir dependente",'<div class="delete-warning"><strong>'+esc(record.name)+'</strong><p>O dependente será removido do cadastro do plano de saúde deste titular. A ficha do colaborador não será excluída.</p></div>'+field("Digite EXCLUIR para confirmar","confirm_dependent","","text","required autocomplete=off autocapitalize=characters"),async fd=>{
  if(String(fd.get("confirm_dependent")).trim()!=="EXCLUIR")throw Error("Digite EXCLUIR para confirmar.");
  if(!access||selected?.id!==employeeId||subview!=="benefit")throw Error("Ficha não disponível.");
  const removed=await rest("pessoas_dependents","id=eq."+encodeURIComponent(record.id)+"&employee_id=eq."+encodeURIComponent(employeeId),payload("DELETE",undefined));
  if(!removed?.length)throw Error("Dependente não encontrado ou já excluído.");
  dialog.close();await loadPlanDependents(employeeId);if(access)toast("Dependente excluído.");
 },"Excluir dependente");
 const form=get("modal-form"),confirm=form.elements.confirm_dependent,btn=form.querySelector('[type="submit"]');btn.classList.add("danger-solid");btn.disabled=true;confirm.oninput=()=>{btn.disabled=confirm.value.trim()!=="EXCLUIR";};
}
async function openPlanDependents(id){await openEmployee(id);if(access&&selected?.id===id){switchProfileTab("benefit");get("plan-dependents")?.scrollIntoView({block:"start",behavior:"smooth"});}}
