"use strict";
const FinanceView=(()=>{
  let a=null, demo=false, lastState=null, group=null, stressResult=null;
  const short=d=>formatDate(d).slice(0,5);
  const amount=v=>'<strong class="'+sign(v)+'">'+money(v)+'</strong>';
  const plural=(n,one,many)=>n+" "+(n===1?one:many);
  const delta=n=>(n>0?"+":"")+money(n);
  const link=(text,attrs)=>'<button type="button" class="link-button" '+attrs+'>'+text+icon("arrow-right")+'</button>';
  const jumpToDay=d=>demo?"":link("Ver pagamentos de "+short(d),'data-day="'+d+'"');
  function example(){
    // Standalone illustration. Never assigned to state or passed to storage or export.
    const names=["Horizonte","Norte Sul","Vale Verde","Aurora","Central"];
    const start=todayISO();
    let bal=1850000;
    const rows=[];
    const f=[ [50,21],[42,18],[25,56],[62,19],[32,11],[18,63],[37,51],[29,34],[11,196],[52,49],[84,41],[114,38],[9,11],[85,39] ].map(([inflow,outflow],i)=>{
      const opening=bal,d=dateAdd(start,i),rc=inflow*10000,sp=outflow*10000;bal+=rc-sp;
      rows.push({date:d,amount:sp,name:names[i===8?0:i%5]});
      return {d,opening,rc,sp,bal,orig:bal,op:sp,orc:rc};
    });
    return CashAnalysis.summarize(f,rows);
  }
  function summary(){
    if(a.empty)return "Não há movimentos nem saldo inicial no intervalo selecionado.";
    if(a.need){
      const first="O primeiro saldo negativo aparece em "+formatDate(a.first.d)+". ";
      const close=a.last.bal>=0?"O fechamento pode esconder uma falta de caixa no período. ":"";
      return close+first+"A falta de caixa chega a "+money(a.need)+" em "+formatDate(a.low.d)+".";
    }
    if(a.after?.need)return "O período fecha com "+money(a.last.bal)+", mas os lançamentos já previstos indicam falta de "+money(a.after.need)+" em "+formatDate(a.after.low.d)+". Confira se todas as entradas futuras foram incluídas.";
    if(!a.receipts&&!a.payments)return "Só há saldo inicial neste período. Inclua as entradas e saídas para avaliar a liquidez.";
    if(a.vulnerable.length){
      const p=a.vulnerable[0];
      return "Em "+formatDate(p.d)+", você depende de "+money(p.required)+" das entradas do próprio dia para evitar saldo negativo. Confira os horários de crédito e débito.";
    }
    if(a.net<0)return "As saídas superam as entradas em "+money(-a.net)+". O saldo inicial cobre a diferença. Verifique os vencimentos seguintes antes de assumir novas despesas.";
    return "O caixa termina todos os dias no azul ou em equilíbrio. A menor folga é de "+money(a.low.bal)+" em "+formatDate(a.low.d)+".";
  }
  function actionPlan(){
    const m=a.move;
    if(a.need&&m){
      const keep=m.title.amount-m.amount;
      const schedule=[keep?money(keep)+" em "+short(m.title.date):"",m.repay?money(m.repay)+" em "+short(m.target||a.end):"",m.carry?money(m.carry)+" após "+formatDate(a.end):""].filter(Boolean);
      const effect=m.remaining?"O déficit máximo cairia para "+money(m.remaining)+".":"O saldo diário ficaria em zero ou acima.";
      return "Simule renegociar o pagamento de "+money(m.title.amount)+" a "+m.title.name+", com vencimento em "+formatDate(m.title.date)+". "+
        (schedule.length>1?"Divida o valor em ":"Teste pagar ")+new Intl.ListFormat("pt-BR").format(schedule)+". "+effect+
        (m.carry?" Confira o valor transferido para o período seguinte.":"")+" O cálculo pressupõe acordo sem juros.";
    }
    if(a.need)return "Para cobrir o menor saldo, simule uma entrada adicional de "+money(a.need)+" até "+formatDate(a.first.d)+". Não há pagamentos anteriores ao mínimo que possam cobrir essa falta.";
    if(a.after?.need)return "Amplie a projeção até "+formatDate(a.after.low.d)+" e confira as entradas a receber. Sem novos créditos, seria preciso cobrir "+money(a.after.need)+" nessa data.";
    if(a.vulnerable.length){
      const v=a.vulnerable[0];
      return "Confirme se pelo menos "+money(v.required)+" entram antes dos pagamentos de "+formatDate(v.d)+". Teste o atraso dessas entradas antes de antecipar despesas.";
    }
    if(a.outside)return "Amplie a projeção até "+formatDate(a.later[0].date)+" para incluir o próximo vencimento. Há "+money(a.outside)+" em pagamentos após a data de corte.";
    if(a.payments)return "O dia "+formatDate(a.peak.d)+" reúne "+money(a.peak.sp)+" em pagamentos. Confira essas saídas antes de antecipar novos compromissos.";
    return "Inclua os vencimentos previstos para avaliar quanto do caixa está disponível.";
  }
  function compareText(){
    if(!a.different)return "As alterações não mudam o fluxo diário neste intervalo. A referência é a base de títulos, saldo e entradas deste cenário.";
    const diff=a.last.bal-a.original.last.bal,buffer=a.original.need-a.need;
    return "Antes das alterações, o saldo final seria "+money(a.original.last.bal)+". A variação foi de "+delta(diff)+". "+
      (buffer===0?"A necessidade máxima de caixa não mudou.":"A necessidade máxima de caixa "+(buffer>0?"caiu ":"subiu ")+money(Math.abs(buffer))+".")+
      (diff>0&&a.outside?" Confira o que ficou para depois antes de considerar a diferença uma economia.":"");
  }
  function nextText(){
    if(!a.outside)return "Não há pagamentos cadastrados após "+formatDate(a.end)+".";
    const first=a.later[0].date,day=sum(a.later.filter(p=>p.date===first).map(p=>p.amount));
    const t=a.after;
    return "Há "+money(a.outside)+" a pagar fora do período. Em "+formatDate(first)+" vencem "+money(day)+". Até "+formatDate(t.until)+", constam "+money(t.receiptsAfter)+" em entradas e "+money(t.paidAfter)+" em saídas. O menor saldo nas datas com movimento seria "+money(t.low.bal)+" em "+formatDate(t.low.d)+".";
  }
  function anomalyText(){
    const m=a.anomaly;
    if(m.count<8)return "Há "+plural(m.count,"dia","dias")+" com movimento. O modelo precisa de pelo menos oito para identificar dias atípicos.";
    if(!m.hits.length)return "O modelo não sinalizou movimentos atípicos nos "+m.count+" dias com lançamentos.";
    return m.hits.map(d=>formatDate(d.d)+" · "+money(d.rc)+" em entradas e "+money(d.sp)+" em saídas.").join(" ")+" Confira os valores com os comprovantes.";
  }
  function supplierText(){
    if(!a.top)return "Não há pagamentos a fornecedores no período.";
    return a.top.name+" concentra "+CashCharts.pct(a.top.amount/a.payments)+" das saídas, ou "+money(a.top.amount)+" em "+plural(a.top.count,"pagamento","pagamentos")+".";
  }
  function peakText(){
    if(!a.payments)return "Não há pagamentos previstos neste período.";
    return "O pico de saídas é em "+formatDate(a.peak.d)+", com "+money(a.peak.sp)+" de um total de "+money(a.payments)+". Nesse dia, a previsão de entradas é de "+money(a.peak.rc)+".";
  }
  function title(){
    if(a.need)return a.last.bal>=0?"Falta caixa antes do fechamento":plural(a.days,"dia no vermelho","dias no vermelho");
    if(a.after?.need)return "Risco após o fechamento";
    if(!a.receipts&&!a.payments)return "Sem movimentos no período";
    if(a.vulnerable.length)return "Atenção às entradas do dia";
    if(a.net<0)return "O saldo inicial cobre a diferença";
    return a.low.bal===0?"Caixa no limite":"Caixa positivo em todo o período";
  }
  function card(label,glyph,n,cls,sub){
    return '<article class="cash-card surface '+cls+'"><div class="cash-label"><span>'+icon(glyph)+'</span>'+label+'</div><div class="cash-value'+(n<0?" negative-cash":"")+'">'+money(n)+'</div><div class="cash-sub">'+sub+'</div></article>';
  }
  function overview(){
    const r=cashResult(a.opening,a.receipts,a.payments);
    const ratio=r.ratio===null?"":'<span class="'+sign(r.balance)+'" title="Saldo final dividido pelo total a pagar">'+(r.ratio>0?"+":"")+r.ratio.toLocaleString("pt-BR",{style:"percent",maximumFractionDigits:2})+'</span>';
    $("cards").innerHTML=card("Saldo inicial","wallet",a.opening,"initial","Em "+formatDate(a.start))+
      card("A receber","arrow-down-left",a.receipts,"incoming",plural(a.f.filter(d=>d.rc>0).length,"dia de entradas","dias de entradas"))+
      card("A pagar","arrow-up-right",a.payments,"outgoing",a.outside?money(a.outside)+" após o período":plural(a.due.length,"pagamento","pagamentos"))+
      card("Saldo final","chart-no-axes-combined",a.last.bal,"closing "+(a.last.bal<0?"below":a.last.bal>0?"above":"flat"),'<span>'+r.status+'</span>'+ratio);
    $("compareLabel").classList.toggle("hidden",!a.different);
    $("briefText").innerHTML='<h4>'+title()+'</h4><p>'+esc(a.need?"O saldo fica negativo em "+formatDate(a.first.d)+". "+(a.last.bal>=0?"O caixa se recupera até o fechamento. ":"")+(a.payments?"O maior desembolso é de "+money(a.peak.sp)+" em "+short(a.peak.d)+".":"Confira o saldo inicial."):summary())+'</p>'+
      '<div class="trough"><span>'+(a.need?"Déficit máximo":"Menor saldo")+' · '+short(a.low.d)+'</span>'+amount(a.low.bal)+'</div>';
    $("vendorChart").innerHTML=CashCharts.vendors(a);
    if(a.top)showVendor(0);
    $("flowNote").textContent=demo?"Demonstração com valores fictícios":isOriginal()?"Base original · "+plural(a.f.length,"dia","dias"):plural(Object.keys(state.changes).length,"título renegociado","títulos renegociados");
    $("flowTable").querySelector(".report-actions").classList.toggle("hidden",demo);
    $("flow").innerHTML=a.f.map(x=>'<tr class="'+(x.bal<0?"negative-row":"")+'"><td>'+formatDate(x.d)+'</td><td>'+money(x.opening)+'</td><td>'+money(x.rc)+'</td><td>'+money(x.sp)+'</td><td class="'+sign(x.bal)+'"><strong>'+money(x.bal)+'</strong></td></tr>').join("");
    balance();
    const key=[a.start,a.end,state.id,demo].join("|");
    if(group!==key){group=key;$("grain").value=a.f.length>120?"month":a.f.length>30?"week":"day"}
    volumes();
  }
  function showVendor(i){
    const other=i===4,rows=other?a.vendors.slice(4):[a.vendors[i]],v=rows[0];
    const total=sum(rows.map(p=>p.amount));
    const name=other?"Outros ("+rows.length+")":v.name;
    $("vendorFooter").innerHTML='<div><span>'+esc(name)+'</span><strong>'+money(total)+'</strong></div>'+(!demo&&!other?link("Ver títulos",'data-filter="'+i+'"'):"");
    $("vendorChart").querySelectorAll("[data-vendor]").forEach(b=>b.setAttribute("aria-pressed",Number(b.dataset.vendor)===i));
  }
  function balance(){
    const compare=a.different&&$("compareBase").checked;
    $("baseLegend").classList.toggle("hidden",!compare);
    CashCharts.paint($("balanceChart"),{data:a.f,compare});
  }
  function volumes(){
    const unit=$("grain").value;
    CashCharts.paint($("volumeChart"),{data:CashAnalysis.buckets(a.f,unit),bars:true,unit});
  }

  function point(label,copy,action=""){
    return '<div class="observation"><h4>'+label+'</h4><p>'+esc(copy)+'</p>'+action+'</div>';
  }
  function planPanel(){
    const m=a.move;
    if(!m)return point("Próximo passo",actionPlan(),a.payments?jumpToDay(a.vulnerable[0]?.d||a.peak.d):"");
    const row=(label,n)=>n?'<div><span>'+label+'</span><strong>'+money(n)+'</strong></div>':"";
    const note=m.remaining?"O déficit máximo cairia para "+money(m.remaining)+".":"O caixa fecharia todos os dias em zero ou acima.";
    return '<div class="observation"><h4>Alternativa de renegociação</h4><p>'+esc(m.title.name)+' · '+money(m.title.amount)+' em '+formatDate(m.title.date)+'</p>'+
      '<div class="plan-rows">'+row(formatDate(m.title.date),m.title.amount-m.amount)+row(formatDate(m.target||a.end),m.repay)+row("Após "+formatDate(a.end),m.carry)+'</div>'+
      '<p>'+note+' Simulação sem juros. Confirme as datas e os custos com o fornecedor.</p>'+
      (demo?"":link("Revisar pagamento",'data-title-review="true"'))+'</div>';
  }
  function renderAnalysis(){
    const risk=a.need>0;
    const heading=risk?"Falta de caixa":"Menor saldo";
    $("diagnosis").innerHTML='<h2>'+title()+'</h2><p>'+esc(summary())+'</p>'+
      '<div class="pair"><div><small>'+heading+' em '+short(a.low.d)+'</small>'+amount(a.low.bal)+'</div><div><small>Saldo em '+short(a.end)+'</small>'+amount(a.last.bal)+'</div></div>'+
      planPanel();
    $("observations").innerHTML=point("Dias atípicos",anomalyText(),a.anomaly.hits[0]?.sp?jumpToDay(a.anomaly.hits[0].d):"")+
      point("Concentração",supplierText(),!demo&&a.top?link("Ver títulos do fornecedor",'data-filter="0"'):"")+
      point("Após o período",nextText(),a.outside?jumpToDay(a.later[0].date):"")+
      point("Efeito das alterações",compareText());
    $("reply").innerHTML=point("Maior saída",peakText());
    $("ask").value="";
    resetStress();
  }
  function resetStress(){
    $("delayRate").value=20;$("delayDays").value=5;simulate();
  }
  function simulate(){
    const percent=+$("delayRate").value,lag=+$("delayDays").value;
    $("rateLabel").textContent=percent+"%";$("lagLabel").textContent=plural(lag,"dia","dias");
    const test=stressResult=CashAnalysis.stress(a.f,percent,lag);
    CashCharts.paint($("trialChart"),{data:test.f,compare:true,trial:true});
    $("testResult").innerHTML='<div class="pair"><div><small>Menor saldo · '+short(test.low.d)+'</small>'+amount(test.low.bal)+'</div><div><small>Saldo final</small>'+amount(test.last.bal)+'</div></div><p>'+esc(stressText(test))+'</p>';
  }
  function stressText(t){
    if(!a.receipts)return "Não há recebimentos no período para adiar.";
    return (t.carried?money(t.carried)+" ficam para depois do período. ":"Todos os recebimentos continuam dentro do período. ")+
      (t.need?"O caixa fica negativo em "+formatDate(t.first.d)+". O déficit máximo é de "+money(t.need)+".":"Nenhum dia fecha no vermelho.")+
      (t.need>a.need?" A necessidade adicional é de "+money(t.need-a.need)+".":"");
  }
  function respond(q){
    const date=q.match(/\b(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2}|\d{4}))?\b/);
    if(date){
      const [,day,month,year]=date;
      const stamp=month.padStart(2,"0")+"-"+day.padStart(2,"0");
      const matches=a.f.filter(d=>d.d.endsWith(stamp)&&(!year||d.d.slice(0,4)===year.padStart(4,"20")));
      if(matches.length!==1)return matches.length?"Informe também o ano para identificar a data.":"Não encontrei essa data entre "+formatDate(a.start)+" e "+formatDate(a.end)+".";
      const r=matches[0];
      return "Em "+formatDate(r.d)+", o saldo inicial é "+money(r.opening)+". Com entradas de "+money(r.rc)+" e saídas de "+money(r.sp)+", o dia fecha em "+money(r.bal)+"."+(r.bal<0?" Faltam "+money(-r.bal)+" para zerar o saldo.":"");
    }
    const topic=CashQuestion.topic(q);
    switch(topic){
      case "low":return "O menor saldo é "+money(a.low.bal)+" em "+formatDate(a.low.d)+". "+(a.need?"O déficit começa em "+formatDate(a.first.d)+" e a maior sequência no vermelho dura "+plural(a.longest,"dia","dias")+".":"Nenhum dia termina negativo.");
      case "plan":return actionPlan();
      case "summary":return summary();
      case "future":return nextText();
      case "compare":return compareText();
      case "advance":return a.low.bal>0?"Uma saída extra de "+money(a.low.bal)+" no início levaria o menor saldo a zero em "+formatDate(a.low.d)+". Esse é o limite matemático do período, sem reserva para imprevistos. "+(a.after?.need?"Há risco de déficit depois do fechamento.":""):"Não há folga para uma nova saída no início sem ficar no vermelho ou ampliar o déficit. "+summary();
      case "pressure":return peakText();
      case "suppliers":return supplierText();
      case "anomalies":return anomalyText();
      case "end":return "O saldo inicial de "+money(a.opening)+" mais o fluxo líquido de "+money(a.net)+" resulta em "+money(a.last.bal)+" no dia "+formatDate(a.end)+".";
      case "receipts":{
        const peak=a.f.reduce((x,y)=>x.rc>=y.rc?x:y);
        if(/\b(quem|clientes?)\b/i.test(q))return "Os recebimentos estão consolidados por dia, sem identificação de clientes. "+(a.receipts?"O maior total a receber é "+money(peak.rc)+" em "+formatDate(peak.d)+". ":"")+"Nas contas a pagar, "+supplierText();
        return a.receipts?"Entradas de "+money(a.receipts)+" no período. O maior recebimento diário é de "+money(peak.rc)+" em "+formatDate(peak.d)+". "+(a.vulnerable.length?"Em "+plural(a.vulnerable.length,"dia","dias")+", o fechamento depende de entradas na própria data.":""):"Não há recebimentos previstos no período.";
      }
      case "stress":{
        const rate=q.match(/(-?\d+(?:[.,]\d+)?)\s*(?:%|por cento)/i), lag=q.match(/(-?\d+(?:[.,]\d+)?)\s*dias?/i);
        const p=rate?Number(rate[1].replace(",",".")):+$("delayRate").value;
        const l=lag?Number(lag[1].replace(",",".")):+$("delayDays").value;
        if(!Number.isInteger(p)||!Number.isInteger(l)||p<0||p>100||l<1||l>90)return "Informe um percentual inteiro de 0 a 100% e um atraso de 1 a 90 dias.";
        $("delayRate").value=p;$("delayDays").value=l;simulate();
        return "Com "+p+"% das entradas atrasadas por "+plural(l,"dia","dias")+", o saldo final seria "+money(stressResult.last.bal)+". "+stressText(stressResult);
      }
      default:return "Não reconheci esse tema. Pergunte sobre saldo, fornecedores, vencimentos, dias atípicos ou atrasos. Também posso consultar uma data como "+short(a.start)+".";
    }
  }
  function answer(q){
    if(!q.trim())return;
    $("reply").innerHTML=point(esc(q),respond(q));
    $("ask").value="";
  }
  function render(view){
    const relevant=view==="analysis"||view==="dashboard";
    if(state!==lastState||!relevant){demo=false;lastState=state}
    $("periodFilter").classList.toggle("hidden",!relevant);
    $("exampleNote").classList.toggle("hidden",!demo);
    $("firstUse").classList.add("hidden");
    $("periodStart").disabled=demo;
    $("end").disabled=demo;
    $("newTop").disabled=demo;
    if(!relevant){a=null;return}
    a=demo?example():CashAnalysis.summarize(projectionFlow(),paymentRows(),state.receipts);
    $("periodStart").min=demo?a.start:startDate();$("periodStart").max=a.end;$("periodStart").value=a.start;
    $("startDisplay").textContent=formatDate(a.start);$("end").min=a.start;
    $("end").value=a.end;$("endDisplay").textContent=formatDate(a.end);
    $("ask").placeholder="Ex. Qual o saldo em "+short(a.low.d)+"?";
    const blank=a.empty&&!demo;
    for(const id of ["overview","analysisContent","flowTable"])$(id).classList.toggle("hidden",blank);
    if(blank){
      $("firstUse").classList.remove("hidden");
      const hasData=baseTitles().length||Object.keys(state.receipts).length;
      $("firstUseTitle").textContent=hasData?"Sem movimentos neste período":"Seu fluxo de caixa começa aqui";
      $("firstUseCopy").textContent=hasData?"Ajuste as datas do período para incluir outros vencimentos ou registre novos valores.":"Importe uma planilha ou faça um lançamento para ver o saldo diário e identificar os dias de maior pressão no caixa.";
      CashCharts.paint($("sampleGraph"),{data:example().f,mini:true});return;
    }
    if(view==="dashboard")overview();else renderAnalysis();
  }
  function init(){

    $("grain").onchange=volumes;
    $("compareBase").onchange=balance;
    $("delayRate").oninput=$("delayDays").oninput=simulate;
    $("resetStress").onclick=resetStress;
    $("askForm").onsubmit=e=>{e.preventDefault();answer($("ask").value)};
    $("tryExample").onclick=()=>{demo=true;render(activeTab)};
    $("leaveExample").onclick=()=>{demo=false;render(activeTab)};
    document.addEventListener("click",e=>{
      const button=e.target.closest("button");
      if(!button)return;
      const d=button.dataset;
      if(d.go)tab(d.go);
      if(d.ask)answer(d.ask);
      if(d.vendor!==undefined)showVendor(+d.vendor);
      if(!demo&&(d.day||d.filter!==undefined||d.titleReview)){
        const row=d.titleReview?a.move.title:null;
        clearPayFilters();chosen.clear();$("sort").value="value";
        if(row)$("search").value=row.titleId;
        if(d.filter!==undefined)$("search").value=a.vendors[+d.filter].name;
        const due=d.day||row?.date;
        tab("pay");
        if(due){$("dateFilter").value=due;renderPay()}
      }
    });
  }
  return {init,render};
})();
