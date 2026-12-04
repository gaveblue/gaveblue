(function(global){
  'use strict';
  const doc=global.document;
  const bridge=()=>global.WeFrotasReplacementBridge;
  const api=()=>global.WeFrotasSubstitutions;
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const money=v=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(Number(v)||0);
  const num=v=>v==null||v===''?'—':new Intl.NumberFormat('pt-BR').format(Number(v));
  const date=v=>/^\d{4}-\d{2}-\d{2}/.test(String(v||''))?String(v).slice(0,10).split('-').reverse().join('/'):'—';
  const osNum=v=>v==null||v===''?'—':String(v).padStart(4,'0');
  const reason=v=>({sinistro:'Sinistro',manutencao:'Manutenção',outro:'Indisponibilidade'})[v]||'Substituição';
  const statusLabel={active:'Em uso',pending:'Pendente',closed:'Encerrada',issue:'Revisar vínculo'};
  const labels={all:'Todas',active:'Em uso',pending:'Pendentes',closed:'Encerradas',issue:'Inconsistências'};
  const statusOrder={issue:0,active:1,pending:2,closed:3};
  let filter='all',query='',focusedOrder='',expanded=new Set(),tenant=null;
  const id=v=>String(v??'');
  function buildRows(vehicles=[],orders=[],records=[]){
    const vehicleMap=new Map(vehicles.map(v=>[id(v.id),v]));
    const orderMap=new Map(orders.map(o=>[id(o.id),o]));
    const byOrder=new Map(),byRecord=new Map();
    for(const o of orders){
      const sid=id(o.operationalIncident?.substitutionId);
      if(sid)byRecord.set(sid,o);
    }
    const rows=records.map(r=>{
      const direct=id(r.orderId),fallback=byRecord.get(id(r.id));
      const order=direct?orderMap.get(direct):fallback;
      const source=vehicleMap.get(id(r.sourceVehicleId)),reserve=vehicleMap.get(id(r.reserveVehicleId));
      let issue='';
      if(!source||!reserve)issue='Cadastro do titular ou do reserva não localizado.';
      else if(direct&&!order)issue='A OS de origem foi excluída ou não está disponível.';
      else if(order&&(id(order.vehicleId)!==id(r.sourceVehicleId)||
         (order.operationalIncident?.substitutionId&&id(order.operationalIncident.substitutionId)!==id(r.id))))
        issue='O vínculo da OS não corresponde à substituição.';
      if(order)byOrder.set(id(order.id),r);
      return {key:'record:'+r.id,record:r,order,source,reserve,issue,
        orderId:direct||id(order?.id),status:issue?'issue':r.endDate?'closed':'active',
        date:r.startDate||'',reason:r.reason};
    });
    for(const o of orders){
      const inc=o.operationalIncident;
      if(!inc||byOrder.has(id(o.id)))continue;
      const missing=Boolean(inc.substitutionId);
      const pending=inc.stopped&&!inc.restoredAt&&['aberta','andamento'].includes(o.status||'aberta');
      if(!missing&&!pending)continue;
      rows.push({key:'order:'+o.id,record:null,order:o,source:vehicleMap.get(id(o.vehicleId)),reserve:null,
        orderId:id(o.id),status:missing?'issue':'pending',issue:missing?'A OS aponta para uma substituição não localizada.':'',
        date:o.dataInicio||'',reason:o.tipoOs});
    }
    return rows.sort((a,b)=>statusOrder[a.status]-statusOrder[b.status]||String(b.date).localeCompare(String(a.date))||a.key.localeCompare(b.key));
  }
  function filterRows(rows,state='all',search='',orderId=''){
    const q=norm(search);
    return rows.filter(r=>(state==='all'||r.status===state)&&(!orderId||r.orderId===orderId)&&
      (!q||['Frota '+(r.source?.numeroFrota||''),'Frota '+(r.reserve?.numeroFrota||''),r.source?.numeroFrota,r.source?.placa,r.source?.modelo,r.reserve?.numeroFrota,r.reserve?.placa,r.reserve?.modelo,
        r.order?.numero,r.record?.orderNumber,osNum(r.order?.numero||r.record?.orderNumber),reason(r.reason),statusLabel[r.status]]
        .some(v=>norm(v).includes(q))||norm('OS '+osNum(r.order?.numero||r.record?.orderNumber)).includes(q)));
  }
  const getRows=()=>buildRows(bridge()?.vehicles?.()||[],bridge()?.orders?.()||[],api()?.all?.()||[]);
  const vehicle=(v,caption,empty)=>'<div class="wf-sc-vehicle"><span>'+esc(caption)+'</span><strong>'+esc(v?.placa||empty)+'</strong><small>'+esc(v?[v.numeroFrota?'Frota '+v.numeroFrota:'',v.modelo].filter(Boolean).join(' · '):'')+'</small></div>';
  function card(row,orders,canEdit){
    const r=row.record,o=row.order,source=row.source,reserve=row.reserve;
    let stats=null;try{if(r)stats=api().statistics(r);}catch(e){/* Leave other cards usable if reports are unavailable. */}
    const driver=bridge()?.drivers?.().find(d=>id(d.id)===id(r?.driverId||o?.driverId));
    const linkedOrders=[...new Set((stats?.fuel||[]).map(e=>id(e.orderId)).filter(Boolean))];
    const code=osNum(o?.numero||r?.orderNumber);
    const finance=(stats?.fuel||[]).map(e=>{
      const dest=orders.find(a=>id(a.id)===id(e.orderId));
      return '<tr><td>'+esc(date(e.dataAbastecimento||e.dataVencimento))+'</td><td>'+esc(num(e.km))+'</td><td>'+esc(dest?'OS '+osNum(dest.numero):e.orderId?'OS não localizada':'Pendente de OS')+'</td><td>'+esc(money(bridge()?.netCost?.(e)||0))+'</td></tr>';
    }).join('');
    const details=r?'<details class="wf-sc-details" data-sc-detail="'+esc(row.key)+'" '+(expanded.has(row.key)?'open':'')+'><summary>Abastecimentos e destinos ('+esc(stats?.fuel?.length??'—')+')</summary>'+
      '<p>Os abastecimentos continuam registrados pela placa física do reserva. O destino financeiro pode ser a OS mensal ou a OS de sinistro do titular, conforme a alocação existente.</p>'+
      (linkedOrders.length?'<div class="wf-sc-destinations">'+linkedOrders.map(oid=>{const d=orders.find(a=>id(a.id)===oid);return d?'<button type="button" data-sc-os="'+esc(oid)+'">OS '+esc(osNum(d.numero))+'</button>':'';}).join('')+'</div>':'')+
      (finance?'<div class="wf-sc-table"><table><thead><tr><th>Data</th><th>KM</th><th>Destino</th><th>Valor</th></tr></thead><tbody>'+finance+'</tbody></table></div>':'<p>'+(stats?'Nenhum abastecimento vinculado no período.':'Custos indisponíveis no momento.')+'</p>')+'</details>':'';
    return '<article class="wf-sc-card"><header class="wf-sc-card-top"><div><small>'+esc(reason(row.reason))+(code!=='—'?' · OS '+esc(code):' · Sem OS de origem')+'</small><h3>'+esc(driver?.nome||'Responsável não informado')+'</h3></div><span class="wf-sc-status '+esc(row.status)+'">'+esc(statusLabel[row.status])+'</span></header>'+
      '<div class="wf-sc-pair">'+vehicle(source,'Titular','Não localizado')+'<span class="wf-sc-arrow" aria-hidden="true">⇄</span>'+vehicle(reserve,'Reserva',r?'Não localizado':'A definir')+'</div>'+
      (row.issue?'<p class="wf-sc-alert">'+esc(row.issue)+(r&&!r.endDate?' Encerre a devolução antes de excluir.':'')+'</p>':'')+
      '<div class="wf-sc-facts"><div><span>Período</span><strong>'+esc(date(r?.startDate||o?.dataInicio))+(r?' — '+(r.endDate?esc(date(r.endDate)):'Em uso'):'')+'</strong></div>'+
      '<div><span>KM do reserva</span><strong>'+esc(r?num(r.startKm)+' → '+num(r.endKm):'—')+'</strong></div>'+
      '<div><span>Combustível</span><strong>'+esc(stats?money(stats.spent):'—')+'</strong></div>'+
      '<div><span>Custo operacional estimado</span><strong>'+esc(stats?money(stats.total):'—')+'</strong></div></div>'+
      (stats?'<p class="wf-sc-note">Distância: '+esc(stats.km==null?'aguardando leitura':num(stats.km)+' km')+' · Outros custos: '+esc(money(stats.other+stats.extra))+'</p>':'')+
      details+'<footer class="wf-sc-actions">'+
      (o?'<button type="button" data-sc-os="'+esc(o.id)+'">'+(canEdit?'Abrir OS':'Ver OS na lista')+'</button>':'')+
      (r&&canEdit?'<button type="button" class="wf-sc-primary" data-sc-source="'+esc(r.sourceVehicleId)+'" data-sc-record="'+esc(r.id)+'">Gerenciar substituição</button>':'')+
      (!r&&o&&canEdit&&row.status==='pending'?'<button type="button" class="wf-sc-primary" data-sc-os="'+esc(o.id)+'">Vincular pela OS</button>':'')+
      '</footer></article>';
  }
  function syncTenant(){
    const org=global.WeFrotasBackend?.getOrganizationContext?.()?.id||'';
    if(tenant!==org){tenant=org;filter='all';query='';focusedOrder='';expanded.clear();}
  }
  function render(){
    const root=doc?.getElementById('panel-substituicoes');
    if(!root?.classList.contains('active'))return;
    const backend=global.WeFrotasBackend, b=bridge();
    syncTenant();
    if(!b||!api()||!backend?.hasPermission?.('read')||doc.body.dataset.accessRole==='aprovador'){
      root.innerHTML='<p class="wf-sc-empty">Aguarde a sessão autorizada para consultar as substituições.</p>';return;
    }
    const rows=getRows(),orders=b.orders(),canEdit=b.canManage();
    const counts=Object.fromEntries(Object.keys(labels).map(k=>[k,k==='all'?rows.length:rows.filter(r=>r.status===k).length]));
    let shell=root.querySelector('.wf-sc-shell');
    if(!shell){
      root.innerHTML='<div class="wf-sc-shell"><header class="wf-sc-intro"><div><h2>Central de substituições</h2><p>Acompanhe o titular, o reserva, as ordens de serviço e os custos em um único lugar.</p></div><div id="wf-sc-create"></div></header><div id="wf-sc-stats" class="wf-sc-stats"></div><div class="wf-sc-toolbar"><label for="wf-sc-search">Pesquisar</label><input id="wf-sc-search" type="search" placeholder="Frota, placa, modelo ou OS" autocomplete="off"><button id="wf-sc-clear" type="button" data-sc-clear>Limpar filtros</button></div><div id="wf-sc-focus"></div><div id="wf-sc-list" class="wf-sc-list" aria-live="polite"></div></div>';
    }
    root.querySelector('#wf-sc-create').innerHTML=canEdit?'<button class="wf-sc-primary" type="button" data-sc-new>+ Nova OS de sinistro</button>':'';
    root.querySelector('#wf-sc-stats').innerHTML=Object.keys(labels).map(k=>'<button type="button" data-sc-filter="'+k+'" aria-pressed="'+(filter===k)+'" class="wf-sc-stat '+(filter===k?'selected':'')+'"><span>'+labels[k]+'</span><strong>'+counts[k]+'</strong></button>').join('');
    const input=root.querySelector('#wf-sc-search');if(input.value!==query)input.value=query;
    root.querySelector('#wf-sc-focus').innerHTML=focusedOrder?'<p class="wf-sc-note">Mostrando apenas a OS selecionada. <button type="button" data-sc-clear>Ver todas</button></p>':'';
    const visible=filterRows(rows,filter,query,focusedOrder);
    root.querySelector('#wf-sc-list').innerHTML=visible.length?visible.map(r=>card(r,orders,canEdit)).join(''):'<div class="wf-sc-empty"><strong>'+(rows.length?'Nenhuma substituição corresponde aos filtros.':'Nenhuma substituição registrada.')+'</strong><p>'+(rows.length?'Limpe os filtros para ver todas as ocorrências.':'Abra uma OS de sinistro e indique se haverá carro reserva.')+'</p></div>';
  }
  function openForOrder(orderId){
    syncTenant();filter='all';query='';focusedOrder=id(orderId);
    if(global.showModule)global.showModule('substituicoes');
    render();
  }
  // The OS dialog stops bubbling clicks. Capture only its explicit navigation link.
  doc?.addEventListener('click',e=>{
    const target=e.target.closest?.('#os-guide-linked [data-sc-focus]');
    if(!target)return;
    e.preventDefault();e.stopPropagation();
    bridge()?.openCenterFromOrder?.(target.dataset.scFocus);
  },true);
  doc?.addEventListener('click',e=>{
    const target=e.target.closest?.('[data-sc-filter],[data-sc-clear],[data-sc-os],[data-sc-source],[data-sc-new],[data-sc-focus]');
    if(!target)return;
    if(target.hasAttribute('data-sc-focus')){
      e.preventDefault();e.stopPropagation();bridge()?.openCenterFromOrder?.(target.dataset.scFocus);return;
    }
    if(!target.closest('#panel-substituicoes'))return;
    e.preventDefault();e.stopPropagation();
    if(target.hasAttribute('data-sc-filter')){filter=target.dataset.scFilter;focusedOrder='';render();}
    else if(target.hasAttribute('data-sc-clear')){filter='all';query='';focusedOrder='';render();}
    else if(target.hasAttribute('data-sc-os'))bridge()?.openOrder?.(target.dataset.scOs);
    else if(target.hasAttribute('data-sc-new'))bridge()?.newIncident?.();
    else if(target.hasAttribute('data-sc-source')&&bridge()?.canManage?.())api()?.open(target.dataset.scSource,target.dataset.scRecord);
  });
  doc?.addEventListener('input',e=>{if(e.target.id==='wf-sc-search'){query=e.target.value;render();}});
  doc?.addEventListener('toggle',e=>{const k=e.target.dataset?.scDetail;if(k){if(e.target.open)expanded.add(k);else expanded.delete(k);}},true);
  global.WeFrotasSubstitutionCenter={render,openForOrder,buildRows,filterRows};
})(typeof window!=='undefined'?window:globalThis);
