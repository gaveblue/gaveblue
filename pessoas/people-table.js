"use strict";
const peopleColumns=[
 {id:"name",label:"Nome",value:e=>e.name||""},
 {id:"birth_date",label:"Nascimento",type:"date",value:e=>String(e.birth_date||"").slice(0,10),display:v=>isoDate(v)},
 {id:"cpf",label:"CPF",value:e=>e.cpf||"",display:v=>v?cpfFmt(v):"—"},
 {id:"department",label:"Setor",value:e=>e.department||""},
 {id:"job",label:"Cargo",value:e=>e.job||""},
 {id:"review_state",label:"Conferência",value:e=>e.review_state||"Pendente"},
 {id:"employment_status",label:"Situação",value:e=>statusName(e.employment_status)||""}
];
const peopleCollator=new Intl.Collator("pt-BR",{sensitivity:"base",numeric:true});
const peoplePrefs=new Map();
function peopleTablePrefs(){const key=view==="pending"?"pending":"people";if(!peoplePrefs.has(key))peoplePrefs.set(key,{sort:"name",direction:"asc",filters:{}});return peoplePrefs.get(key);}
function resetPeopleTable(){peoplePrefs.clear();}
const peopleColumnText=(c,v)=>c.display?c.display(v):(v||"—");
const cpfSearchText=v=>String(v??"").replace(/\D/g,"");
function peopleBaseRows(){
 const q=normalizeSearch(search);
 return employees.filter(e=>(view!=="pending"||(e.review_state!=="Conferido"&&e.employment_status!=="Arquivado"))&&(filter==="Todos"||e.employment_status===filter||e.review_state===filter)&&(!q||normalizeSearch([e.name,e.cpf,cpfFmt(e.cpf),e.job,e.department,e.employee_code,isoDate(e.birth_date)].join(" ")).includes(q)));
}
function peopleMatches(e,c,f){
 if(!f)return true;const v=c.value(e);
 if(c.type==="date"){
  if(f.presence==="missing")return !v;
  if(f.presence==="present"&&!v)return false;
  return (!f.from||v&&v>=f.from)&&(!f.to||v&&v<=f.to);
 }
 if(f.values!==null&&!f.values.includes(v))return false;
 if(!f.query)return true;
 return c.id==="cpf"?(cpfSearchText(f.query)!==""&&cpfSearchText(v).includes(cpfSearchText(f.query))):normalizeSearch(v).includes(normalizeSearch(f.query));
}
function peopleRows(exclude=null){const p=peopleTablePrefs();return peopleBaseRows().filter(e=>peopleColumns.every(c=>c.id===exclude||peopleMatches(e,c,p.filters[c.id])));}
function peopleSort(rows){const p=peopleTablePrefs(),c=peopleColumns.find(x=>x.id===p.sort)||peopleColumns[0];return [...rows].sort((a,b)=>{
 const x=c.value(a),y=c.value(b);if(!x&&y)return 1;if(x&&!y)return -1;
 const cmp=c.type==="date"||c.id==="cpf"?String(x).localeCompare(String(y)):peopleCollator.compare(x,y);
 return (cmp*(p.direction==="desc"?-1:1))||peopleCollator.compare(a.name||"",b.name||"")||String(a.id).localeCompare(String(b.id));
});}
function listPeople(){
 const filters=[["Todos","Todos"],["Pendente","Pendentes"],["Conferido","Conferidos"],["Em admissão","Em cadastro"],["Ativo","Ativos"],["Arquivado","Inativos"]];
 get("listing").innerHTML='<div class="spread"><h2>'+esc(navNames[view]||"Colaboradores")+'</h2><small id="people-count"></small></div><div class="row search people-toolbar"><input id="search" class="grow" type="search" placeholder="Buscar nome, CPF, cargo…" aria-label="Buscar colaboradores" value="'+esc(search)+'"><select aria-label="Filtro de colaboradores" id="filter" '+(view==="people"?"":"hidden")+'>'+filters.map(([v,l])=>'<option value="'+esc(v)+'"'+(v===filter?' selected':'')+'>'+esc(l)+'</option>').join("")+'</select><button type="button" id="people-clear-filters" hidden>'+icon("x")+' Limpar filtros</button></div><div class="people-table-wrap table-scroll"><table class="data-table people-table"><thead id="people-head"></thead><tbody id="rows"></tbody></table></div><div class="people-table-caption"><small>Duplo clique em uma linha para abrir a ficha.</small><small>Clique no título para ordenar; no funil, para filtrar.</small></div><dialog id="people-column-menu" class="people-column-menu" aria-label="Filtro por coluna"></dialog>';
 get("search").oninput=e=>{search=e.target.value;drawPeople();};get("filter").onchange=e=>{filter=e.target.value;drawPeople();};
 get("people-clear-filters").onclick=()=>{const p=peopleTablePrefs();p.filters={};p.sort="name";p.direction="asc";search="";filter="Todos";get("search").value="";get("filter").value="Todos";drawPeople();};
 drawPeople();
}
function drawPeople(){
 const p=peopleTablePrefs(),arr=peopleSort(peopleRows()),head=get("people-head"),body=get("rows");if(!head||!body)return;
 const active=Object.keys(p.filters).length;get("people-count").textContent=arr.length+" registro(s)"+(active?" · "+active+" filtro(s)":"");get("people-clear-filters").hidden=!(active||search||filter!=="Todos"||p.sort!=="name"||p.direction!=="asc");
 head.innerHTML='<tr>'+peopleColumns.map(c=>{
  const sorted=p.sort===c.id,filtered=!!p.filters[c.id],next=sorted&&p.direction==="asc"?"decrescente":"crescente";
  return '<th scope="col"'+(sorted?' aria-sort="'+(p.direction==="asc"?"ascending":"descending")+'"':'')+'><div class="people-head-controls"><button type="button" class="people-sort-button" data-sort-column="'+c.id+'" title="Ordenar '+esc(c.label)+' · '+next+'" aria-label="Ordenar '+esc(c.label)+' em ordem '+next+'"><span>'+esc(c.label)+'</span>'+(sorted?'<span class="column-sort-indicator">'+icon(p.direction==="asc"?"chevron-up":"chevron-down")+'</span>':'')+'</button><button type="button" class="people-filter-button'+(filtered?" filtered":"")+'" data-column="'+c.id+'" aria-haspopup="dialog" aria-expanded="false" aria-label="Filtrar '+esc(c.label)+(filtered?' (filtro ativo)':'')+'" title="Filtrar '+esc(c.label)+'">'+icon("filter")+'</button></div></th>';
 }).join("")+'<th scope="col" class="people-action-col"><span class="visually-hidden">Ficha</span></th></tr>';
 body.innerHTML=arr.length?arr.map(e=>'<tr class="people-data-row" data-person-row="'+esc(e.id)+'" tabindex="0" aria-label="Abrir ficha de '+esc(e.name)+'"><td><div class="people-name-cell"><span class="avatar">'+esc(e.name.split(/\s+/).slice(0,2).map(x=>x[0]).join(""))+'</span><span><strong>'+esc(e.name)+'</strong>'+(e.employee_code?'<small>'+esc(e.employee_code)+'</small>':'')+'</span></div></td><td class="people-date">'+esc(isoDate(e.birth_date))+'</td><td class="people-cpf">'+esc(e.cpf?cpfFmt(e.cpf):"—")+'</td><td>'+esc(e.department||"—")+'</td><td>'+esc(e.job||"—")+'</td><td>'+reviewBadge(e)+'</td><td><span class="pill '+employmentClass(e.employment_status)+'">'+esc(statusName(e.employment_status))+'</span></td><td class="people-action-col"><button type="button" class="table-action" data-open="'+esc(e.id)+'" aria-label="Abrir ficha de '+esc(e.name)+'">'+icon("chevron-right")+' Ficha</button></td></tr>').join(""):'<tr><td colspan="8" class="empty">Nenhum colaborador encontrado.</td></tr>';
 head.querySelectorAll("[data-sort-column]").forEach(b=>b.onclick=()=>{const id=b.dataset.sortColumn;p.direction=p.sort===id&&p.direction==="asc"?"desc":"asc";p.sort=id;drawPeople();head.querySelector('[data-sort-column="'+id+'"]')?.focus({preventScroll:true});});
 head.querySelectorAll("[data-column]").forEach(b=>b.onclick=()=>openPeopleColumnMenu(b.dataset.column,b));
 body.querySelectorAll("[data-person-row]").forEach(r=>{r.ondblclick=ev=>{if(!ev.target.closest("button"))openEmployee(r.dataset.personRow);};r.onkeydown=ev=>{if(ev.target===r&&ev.key==="Enter"){ev.preventDefault();openEmployee(r.dataset.personRow);}};});
 body.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>openEmployee(b.dataset.open));renderIcons(head);renderIcons(body);renderIcons(get("people-clear-filters"));
}
function openPeopleColumnMenu(id,button){
 const c=peopleColumns.find(x=>x.id===id),p=peopleTablePrefs(),menu=get("people-column-menu");if(!c||!menu)return;
 if(menu.open)menu.close();
 const old=p.filters[id]||{},isDate=c.type==="date";
 const available=[...new Set(peopleRows(id).map(c.value).concat(old.values||[]))].sort((a,b)=>a&&b?peopleCollator.compare(a,b):a?-1:b?1:0);
 let draft=new Set(old.values??available);
 menu.innerHTML='<div class="column-menu-title"><strong>Filtrar '+esc(c.label)+'</strong><button type="button" class="icon-button" id="column-close" aria-label="Fechar filtro">'+icon("x")+'</button></div><form id="column-filter-form">'+(isDate?'<label>De<input type="date" name="from" value="'+esc(old.from||"")+'"></label><label>Até<input type="date" name="to" value="'+esc(old.to||"")+'"></label><label>Preenchimento<select name="presence"><option value="">Todas as datas</option><option value="present"'+(old.presence==="present"?" selected":"")+'>Com nascimento</option><option value="missing"'+(old.presence==="missing"?" selected":"")+'>Sem nascimento</option></select></label>':'<label>Pesquisar / contém<input name="query" type="search" value="'+esc(old.query||"")+'" placeholder="Filtrar valores"></label><div class="column-selection-actions"><button type="button" id="column-select-all">Marcar todos</button><button type="button" id="column-select-none">Desmarcar todos</button></div><div class="column-values" id="column-values"></div>')+'<div class="status" role="status"></div><div class="column-menu-actions"><button type="button" id="column-clear">Limpar</button><button type="submit" class="primary">Aplicar</button></div></form>';
 menu.setAttribute("aria-label","Filtrar "+c.label);renderIcons(menu);
 const form=get("column-filter-form");
 const restoreFocus=()=>{button.setAttribute("aria-expanded","false");if(button.isConnected)button.focus({preventScroll:true});};
 const close=()=>{if(menu.open)menu.close();restoreFocus();};
 menu.onclose=()=>{if(!menu.open)restoreFocus();};
 menu.oncancel=ev=>{ev.preventDefault();close();};
 menu.onkeydown=ev=>{if(ev.key==="Escape"){ev.preventDefault();ev.stopPropagation();close();}};
 get("column-close").onclick=close;
 // A click on the blurred backdrop cancels the draft without applying it.
 menu.onclick=ev=>{if(ev.target!==menu)return;const r=menu.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)close();};
 get("column-clear").onclick=()=>{delete p.filters[id];close();drawPeople();get("people-head").querySelector('[data-column="'+id+'"]')?.focus({preventScroll:true});};
 if(!isDate){
  const list=get("column-values"),query=form.elements.query;
  const visible=()=>available.filter(v=>!query.value||(id==="cpf"?(cpfSearchText(query.value)!==""&&cpfSearchText(v).includes(cpfSearchText(query.value))):normalizeSearch(v||"Sem informação").includes(normalizeSearch(query.value))));
  const drawValues=()=>{const values=visible();list.innerHTML=values.length?values.map(v=>'<label class="column-value"><input type="checkbox" data-value="'+esc(v)+'"'+(draft.has(v)?" checked":"")+'><span>'+esc(v?peopleColumnText(c,v):"Sem informação")+'</span></label>').join(""):'<small>Nenhum valor encontrado.</small>';list.querySelectorAll("[data-value]").forEach(b=>b.onchange=()=>{if(b.checked)draft.add(b.dataset.value);else draft.delete(b.dataset.value);});};
  query.oninput=drawValues;get("column-select-all").onclick=()=>{visible().forEach(v=>draft.add(v));drawValues();};get("column-select-none").onclick=()=>{visible().forEach(v=>draft.delete(v));drawValues();};drawValues();
 }
 form.onsubmit=ev=>{ev.preventDefault();if(isDate){const from=form.elements.from.value,to=form.elements.to.value,presence=form.elements.presence.value;if(from&&to&&from>to){report("A data inicial deve ser anterior à final.",true,form);return;}if(from||to||presence)p.filters[id]={from,to,presence};else delete p.filters[id];}
 else{const query=form.elements.query.value.trim(),values=draft.size===available.length?null:[...draft];if(query||values!==null)p.filters[id]={query,values};else delete p.filters[id];}close();drawPeople();get("people-head").querySelector('[data-column="'+id+'"]')?.focus({preventScroll:true});};
 button.setAttribute("aria-expanded","true");
 menu.showModal();
 // Avoid opening the mobile keyboard until the user taps a field.
 (innerWidth>650?(form.querySelector("input")||get("column-close")):get("column-close"))?.focus({preventScroll:true});
}
