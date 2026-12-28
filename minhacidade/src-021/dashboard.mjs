import {rank,levels,policy as P,sum,unlock} from './balance.mjs'
import {borrow,restructure,prepay,recovery,capacity,installment,schedule,debt,forecast,missions,fiscal,setting} from './finance.mjs'
import {slots,rate,prices,recipes,facilities,geography} from './industry.mjs'
export function dashboard({name,s,a,row,title,btn,add,money:$,openPanel:open,select,tip,confirmUI,act,p}){
 const e=s.ec,m=e.market,creative=e.mode==='Criativo',r=e.records.at(-1),month=e.records.slice(-30),round=Math.round
 const link=t=>btn(t,()=>open(t)),ask=(label,question,fn)=>btn(label,async()=>{if(await confirmUI(question,{title:label,action:"Confirmar"})){if(fn()===false)return tip('Operação indisponível');act()}})
 function picker(values,label){
  let b=document.createElement('select');b.ariaLabel=label
  for(let v of values)b.add(new Option(v,v))
  p.append(b);return b
 }
 function slider(label,value,min,max){
  let b=document.createElement('input');b.type='range';b.ariaLabel=label;b.min=min;b.max=max;b.value=value
  let l=document.createElement('label');l.textContent=label+' · '+value;p.append(l,b)
  b.oninput=()=>l.textContent=label+' · '+b.value;return b
 }
 if(name==='Finanças'){
  row('Caixa',creative?'∞':$(s.coins));row('Dívida pública',$(debt(s)))
  if(r){
   title('Dia '+r.day)
   for(let [n,b] of [['Receitas','revenue'],['Despesas','expenses']]){
    row(n,$(sum(r[b])));for(let [t,v] of Object.entries(r[b]))if(v)row('· '+t,$(v))
    row(n+' · '+month.length+' dias',$(month.reduce((v,h)=>v+sum(h[b]),0)))
   }
   row('Operacional sem missões e dívida',$(r.net-r.revenue.Missões+r.expenses.Amortização+r.expenses.Juros))
   row('Obras, crédito e outros',$(r.other));for(let [t,v] of Object.entries(r.receipts||{}))row('· '+t,$(v));row('Resultado diário',$(r.net))
  }
  title('Caixa projetado')
  for(let n of [30,60,90])row(n+' dias',creative?'∞':$(forecast(s,a,n)))
  add('<p>Estimativa com população e rede atuais, média variável recente e vencimentos. Exclui novas obras e missões.</p>')
  link('Bancos');link('Tributos');link('Orçamento')
  title('Histórico · saldo e fluxo')
  for(let h of month.reverse())row('Dia '+h.day+' · '+$(h.cash),$(h.net+h.other))
 }else if(name==='Tributos'){
  let fields=['Residencial','Comercial','Industrial'].map((t,i)=>slider(t+' (%)',e.tax[i],3,28))
  let note=document.createElement('p');p.append(note)
  function preview(){
   let tax=fields.map(b=>+b.value),v=fiscal(s,a,s.day,tax).revenue.Residencial
   for(let f of Object.values(s.firms))if(!f.pub)v+=round(Math.max(0,f.sales-f.cost)*tax[f.type==='Fábrica'?2:1]/100)
   note.textContent='Estimativa dos três tributos por dia '+$(v)+'. '+(tax[0]>23?'Risco de êxodo. ':tax[0]>10?'Imigração menor. ':'Imigração favorecida. ')+(Math.max(...tax.slice(1))>16?'Menos contratações nas empresas.':'Equipe regular.')
  }
  fields.forEach(b=>b.addEventListener('input',preview));preview()
  btn('Aplicar alíquotas',async()=>{preview();if(await confirmUI(note.textContent,{title:'Alterar impostos',action:'Aplicar'})){e.tax=fields.map(b=>+b.value);s.tax=e.tax[0];act()}})
 }else if(name==='Orçamento'){
  add('<p>O orçamento reduz capacidade ou qualidade. Toque em um serviço no mapa para suspender a operação.</p>')
  for(let [d,v] of Object.entries(a.charges)){
   row(d,$(v)+'/dia')
   let x=slider(d+' (%)',(e.budget[d]??1)*100,50,100);x.step=10;x.onchange=()=>{e.budget[d]=+x.value/100;act()}
  }
  title('Manutenção por imóvel · diária')
  for(let [k,n,,v] of a.items)row(n+' · '+k,'R$ '+v.toFixed(2).replace('.',','))
 }else if(name==='Bancos'){
  let {committed,budget,limit}=capacity(s,a)
  row('Principal',$(debt(s)));row('Parcelas mensais',$(committed));row('Teto mensal',$(budget))
  if(s.day<e.crisis)row('Ajuste fiscal até','Dia '+e.crisis)
  if(s.coins<0&&!creative&&s.day-e.aidDay>=180)ask('Aderir à recuperação','Auxílio emergencial, 60 dias sem novos empréstimos, parcelas adiadas e orçamento limitado a 80%.',()=>recovery(s,a))
  if(!creative)for(let k of ['central',...Object.keys(s.banks)]){
   let v=k==='central'?s.debt:s.banks[k].loan,l=e.loans[k]
   title(k==='central'?'Crédito municipal':'Agência '+k)
   if(l){
    row('Saldo · '+l.months+' parcelas',$(v));row('Juros mensais',l.rate+'%')
    for(let t of schedule(s).filter(t=>t.k===k))row('Dia '+t.day+' · juros '+$(t.interest),$(t.total))
    if(l.last+90<=s.day&&l.months<36)for(let ref of [false,true]){
     let months=Math.min(36,l.months+(ref?12:6)),rate=ref?setting(s).rate+.25:l.rate
     ask(ref?'Refinanciar':'Renegociar',months+' parcelas · '+rate+'% ao mês · primeira '+$(installment(v,{months,rate}).total)+' no dia '+(ref?Math.max(l.due,s.day+30):l.due)+'?',()=>restructure(s,k,ref))
    }
    ask('Quitar '+$(v),'Quitar o saldo sem juros futuros?',()=>prepay(s,k,v))
    if(v>100)btn('Amortizar R$ 100',()=>{if(prepay(s,k,100))act();else tip('Saldo insuficiente')})
   }else{
    let max=Math.min(limit,k==='central'?2000:10000)
    row('Limite atual',$(max))
    for(let n of new Set([Math.min(max,500),max]))if(n>0){
     let rate=setting(s).rate,total=installment(n,{rate,months:P.term}).total
     ask('Contratar '+$(n),P.term+' meses · '+rate+'% ao mês sobre saldo devedor. Primeira parcela '+$(total)+' no dia '+(s.day+P.defer)+'. Comprometimento inicial '+$(total+committed)+' de '+$(budget)+'.',()=>borrow(s,a,k,n))
    }
   }
  }
  btn('Construir banco',()=>open('Cor do banco'))
 }else if(name==='Metas'){
  row(rank(a.pop),e.mode);row('Fundação restante',Math.max(0,91-s.day)+' dias')
  if(creative)btn(e.loose?'Ativar restrições produtivas':'Ignorar equipe, água e energia',()=>{e.loose=!e.loose;act()})
  for(let [t,,v] of missions(s,a))row(t,e.claimed.includes(t)?'Concluída':$(v))
  title('Categorias');for(let [n,t] of levels)row(t,n+' hab.')
  title('Serviços');for(let [t,n] of Object.entries(unlock))row(t,s.best>=n?'Disponível':n+' hab.')
  row('Capacidade',a.cap);row('Nascimentos / óbitos',s.births+' / '+s.deaths);row('Chegadas / saídas',s.incoming+' / '+s.left)
  for(let [n,v] of Object.entries(e.leave))row(n,v)
 }else if(name==='Produção'){
  add('<p>Empresas municipais precisam de estrada ligada à entrada. A pesca exige margem. Minas e poços ficam em depósitos externos ao centro. Procure o terreno com a ferramenta ativa.</p>')
  link('Mercado');link('Empresas')
  for(let [label,group] of [['Extração e cultivo',Object.keys(recipes).filter(k=>!recipes[k][0])],['Indústria',Object.keys(recipes).filter(k=>recipes[k][0])],['Logística',Object.keys(facilities)]]){
   title(label)
   for(let n of group){
    let t=recipes[n],lock=!creative&&s.best<(unlock[n]||0)
    let b=btn(n+' · '+(lock?unlock[n]+' hab.':creative?'Livre':$((t?t[0]?550+t[4]*50:250+t[4]*40:facilities[n]))),()=>select(n,'Construir'));b.disabled=lock
    if(t)row((t[0]?t[0]+' → ':'')+t[1],t[2]+'/dia · '+t[3]+' vagas')
   }
  }
  btn('Vender lote para comércio · R$ 65',()=>select('Vender terreno','Construir'))
 }else if(name==='Empresas'){
  link('Produção');link('Mercado')
  for(let [k,f] of Object.entries(s.firms)){
   title(f.type+' · '+k+' · '+(f.pub?'municipal':'privada'))
   row(f.status||'Instalação',f.staff+' / '+slots(f))
   if(!f.pub)row('Capital',$(f.cash))
   row('Vendas / custos',$(f.sales)+' / '+$(f.cost));row('Tributos e concessões',$(f.tax));row('Resultado',$(f.sales-f.cost-f.tax))
   if(f.recipe){let g=recipes[f.recipe][1];row(g,f.output||0);if(!recipes[f.recipe][0])row('Reserva · rendimento '+round(geography(s,k,f.recipe)*100)+'%',s.reserves[k+'|'+g]??'Inicial')}
   for(let [g,v] of Object.entries(f.stock))if(v)row(g,v+' un.')
   if(f.type==='Fábrica'){let q=picker(Object.keys(recipes).filter(n=>recipes[n][0]),'Linha de produção');q.value=f.recipe;q.onchange=()=>{f.recipe=q.value;act()}}
   btn(s.off[k]?'Reativar':'Suspender',()=>{if(s.off[k])delete s.off[k];else s.off[k]=true;act()})
  }
 }else if(name==='Mercado'){
  row('Ocupados / vagas',a.employed+' / '+a.jobs);row('Desemprego',round(100*(a.adult-a.employed)/Math.max(1,a.adult))+'%')
  row('Renda média estimada',$(round(a.employed*P.wage/Math.max(1,a.pop))))
  if(m){
   row('PIB diário estimado',$(m.gdp));row('Por habitante',$(round(m.gdp/Math.max(1,a.pop))))
   row('Inflação da cesta diária',m.inflation.toFixed(2)+'%');row('Produção industrial',m.industrial)
   row('Importações',$(m.imports));row('Exportações',$(m.exports));row('Balança',$(m.exports-m.imports))
   row('Resultado municipal das empresas',$(m.income['Vendas municipais']-m.costs.Empresas));row('Fretes',$(m.freight))
  }
  for(let [flag,n] of [['trade','Exportação de sobras'],['import','Importação automática']])btn(n+' · '+(e[flag]?'sim':'não'),()=>{e[flag]=!e[flag];act()})
  if(e.contract)row(e.contract.g+' · até dia '+e.contract.end,e.contract.filled+' un. · '+$(e.contract.price))
  else{
   let g=picker(Object.keys(prices),'Contrato')
   btn('Fixar preço por 30 dias',async()=>{let price=rate(s,g.value);if(await confirmUI('Exportar até 3 un. de '+g.value+' por dia a '+$(price)+' cada, após consumo local?',{title:'Contrato comercial',action:'Contratar'})){e.contract={g:g.value,price,filled:0,end:s.day+29};act()}})
  }
  title('Cotação · estoque')
  for(let g in prices)row(g+' · '+$(rate(s,g)),(m?.stock[g]||0)+' un.')
 }else if(name==='Rodovias'){
  add('<p>Um pagamento por veículo por dia. Cabines custam R$ 2/dia e exigem parada. Free Flow custa R$ 1/dia. Concessão transfere a manutenção e repassa 40% arredondados para baixo.</p>')
  for(let [n,v] of [['Pedágio',260],['Free Flow',460]])btn(n+' · '+$(v),()=>select(n,'Vias'))
  ;['Carros','Ônibus','Cargas'].forEach((n,i)=>{let x=slider(n+' R$',e.tariff[i],0,15);x.onchange=()=>{e.tariff[i]=+x.value;act()}})
  for(let [k,g] of Object.entries(s.gates)){
   row(g.name+' · '+k,g.flow+' passagens · '+$(g.gross))
   btn(g.concession?'Retomar gestão':'Conceder operação',()=>{g.concession=!g.concession;act()})
   ask('Remover praça','Retirar sem reembolso?',()=>{delete s.gates[k]})
  }
 }else return false
 if(name!=='Finanças')link('Finanças')
 link('Gestão');return true
}
