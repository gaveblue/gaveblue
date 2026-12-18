"use strict";
// All monetary inputs and results are integer centavos. Nothing leaves this tab.
const CashAnalysis = (()=>{
  const total = rows => rows.reduce((n,r)=>n+r.amount,0);
  const minimum = days => days.reduce((a,b)=>a.bal<=b.bal?a:b);
  function stats(days){
    const low=minimum(days), red=days.filter(d=>d.bal<0);
    let run=0,longest=0;
    for(const day of days){run=day.bal<0?run+1:0;longest=Math.max(run,longest)}
    return {low,first:red[0],days:red.length,longest,need:Math.max(0,-low.bal),last:days.at(-1)};
  }
  // Local isolation forest. Short average paths signal uncommon daily movements.
  // Days with no activity don't set the reference distribution.
  function unusual(days){
    const sample=days.filter(d=>d.rc||d.sp);
    if(sample.length<8)return {count:sample.length,hits:[]};
    const x=sample.map(d=>[d.rc,d.sp,d.rc-d.sp]);
    const harmonic=[0];
    for(let i=1;i<=128;i++)harmonic.push(harmonic[i-1]+1/i);
    const c=n=>n<=1?0:2*(harmonic[n-1]-(n-1)/n);
    let seed=42617;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const size=Math.min(128,x.length), depth=Math.ceil(Math.log2(size));
    function grow(points,h){
      const leaf=h+c(points.length);
      if(points.length<2||h>=depth)return leaf;
      const ranges=[0,1,2].map(k=>{
        const values=points.map(p=>p[k]);
        return {k,min:Math.min(...values),max:Math.max(...values)};
      }).filter(r=>r.max>r.min);
      if(!ranges.length)return leaf;
      const {k,min,max}=ranges[Math.floor(random()*ranges.length)];
      const t=min+(max-min)*random();
      const l=[],r=[];
      for(const p of points)(p[k]<=t?l:r).push(p);
      if(!l.length||!r.length)return leaf;
      return {k,t,l:grow(l,h+1),r:grow(r,h+1)};
    }
    const paths=x.map(()=>0);
    for(let j=0;j<80;j++){
      const pool=x.slice();
      for(let i=0;i<size;i++){
        const other=i+Math.floor(random()*(x.length-i));
        [pool[i],pool[other]]=[pool[other],pool[i]];
      }
      const tree=grow(pool.slice(0,size),0);
      x.forEach((p,i)=>{
        let node=tree;
        while(typeof node!=="number")node=p[node.k]<=node.t?node.l:node.r;
        paths[i]+=node;
      });
    }
    const hits=sample.map((d,i)=>({...d,score:2**(-paths[i]/80/c(size))}))
      .filter(d=>d.score>=0.6).sort((a,b)=>b.score-a.score).slice(0,3);
    return {count:sample.length,hits};
  }
  function summarize(f,rows,allReceipts={}){
    const end=f.at(-1).d, start=f[0].d;
    const due=rows.filter(p=>p.date>=start&&p.date<=end&&p.amount>0).sort((a,b)=>b.amount-a.amount);
    const later=rows.filter(p=>p.date>end&&p.amount>0).sort((a,b)=>a.date.localeCompare(b.date));
    const groups=new Map();
    for(const p of due){
      const name=String(p.name||"Sem fornecedor").trim(),key=name.toLocaleUpperCase("pt-BR");
      if(!groups.has(key))groups.set(key,{name,amount:0,count:0});
      const group=groups.get(key);group.amount+=p.amount;group.count++;
    }
    const vendors=[...groups.values()].sort((a,b)=>b.amount-a.amount);
    const original=stats(f.map(d=>({d:d.d,bal:d.orig})));
    const different=f.some(d=>d.rc!==d.orc||d.sp!==d.op||d.bal!==d.orig);
    const payments=f.reduce((s,d)=>s+d.sp,0),receipts=f.reduce((s,d)=>s+d.rc,0);
    const peak=f.reduce((a,b)=>a.sp>=b.sp?a:b);
    const vulnerable=f.filter(d=>d.rc>0&&d.bal>=0&&d.opening<d.sp)
      .map(d=>({...d,required:d.sp-d.opening})).sort((a,b)=>b.required-a.required);
    const a={...stats(f),start,end,f,due,later,vendors,original,different,peak,vulnerable,
      payments,receipts,opening:f[0].opening,outside:total(later),anomaly:unusual(f)};
    a.empty=!a.opening&&!receipts&&!payments&&!later.length;
    // No extrapolation: follow commitments through the next 30 days, or to the next due date if later.
    if(later.length){
      const date=new Date(end+"T12:00:00Z");
      date.setUTCDate(date.getUTCDate()+30);
      const until=[date.toISOString().slice(0,10),later[0].date].sort().at(-1);
      let balance=a.last.bal,receiptsAfter=0,paidAfter=0;
      const changes=new Map();
      for(const p of later){
        if(p.date>until)break;
        paidAfter+=p.amount;
        changes.set(p.date,(changes.get(p.date)||0)-p.amount);
      }
      for(const [d,rc] of Object.entries(allReceipts))if(d>end&&d<=until&&rc){
        receiptsAfter+=rc;
        changes.set(d,(changes.get(d)||0)+rc);
      }
      const tail=[...changes.keys()].sort().map(d=>({d,bal:balance+=changes.get(d)}));
      a.after={...stats(tail),until,receiptsAfter,paidAfter};
    }
    a.top=vendors[0];a.net=receipts-payments;
    a.move=bridge(a);
    return a;
  }
  // Try moving just enough of a single obligation to bridge the trough.
  // Prefer the first later date that does not recreate a deficit.
  function bridge(a){
    if(!a.need)return null;
    const title=a.due.find(p=>p.date<=a.first.d)||a.due.find(p=>p.date<=a.low.d);
    if(!title)return null;
    const amount=Math.min(a.need,title.amount);
    const lastRed=a.f.findLastIndex(d=>d.bal<0);
    const target=a.f[lastRed+1]?.d||null;
    const trial=a.f.map(d=>({d:d.d,bal:d.bal+(d.d>=title.date&&(!target||d.d<target)?amount:0)}));
    const remaining=stats(trial).need;
    const repay=target?amount:Math.min(amount,Math.max(0,a.last.bal+amount));
    return {title,amount,target,remaining,relief:a.need-remaining,repay,carry:amount-repay};
  }
  // Calendar-day delay. Post-period amounts are carried forward, never written off.
  function stress(f,percent,lag){
    const shift=f.map(d=>Math.floor(d.rc/100)*percent+Math.round((d.rc%100)*percent/100));
    let bal=f[0].opening,carried=0;
    const days=f.map((d,i)=>{
      const rc=d.rc-shift[i]+(shift[i-lag]||0);
      if(i+lag>=f.length)carried+=shift[i];
      bal+=rc-d.sp;
      return {d:d.d,bal,rc,sp:d.sp,orig:d.bal};
    });
    return {...stats(days),carried,f:days};
  }
  function buckets(days,unit){
    const result=[];
    days.forEach((d,i)=>{
      const key=unit==="month"?d.d.slice(0,7):unit==="week"?Math.floor(i/7):d.d;
      if(result.at(-1)?.key!==key)result.push({key,d:d.d,rc:0,sp:0});
      const r=result.at(-1);
      r.to=d.d;r.rc+=d.rc;r.sp+=d.sp;
    });
    return result;
  }
  return {summarize,stress,buckets,stats,unusual};
})();

// Nearest-example classifier for Portuguese questions, using TF-IDF on words and character trigrams.
// The answer is always computed from the active ledger, never generated from model estimates.
const CashQuestion=(()=>{
  const training={
    summary:["resumo do fluxo","analise critica","como esta o caixa","avaliar minha situacao financeira","esse cenario e viavel","qual o risco do fluxo","diagnostico geral","como estou","o que acha da projecao","como esta a saude financeira"],
    low:["menor saldo","pior saldo","tenho deficit","tenho defict","pior dia de caixa","quando vai faltar dinheiro","quanto preciso de capital de giro","qual valor preciso captar","deficit maximo","ficar negativo","quando fico no vermelho","falta de caixa","dias criticos","quanto dinheiro falta","de quanto preciso para cobrir as contas","reserva necessaria","saldo minimo","risco de faltar dinheiro","preciso de quanto","dia mais apertado","qual a necessidade de caixa","qual a folga minima"],
    plan:["como posso melhorar","o que vc me sugere","quanto preciso renegociar","sugere algum ajuste","o que devo renegociar","que pagamento prorrogar","quais titulos adiar","sugestao de melhoria","quais as sugestoes","proposta de negociacao","aliviar o caixa","o que fazer","como evitar deficit","como sair do negativo","o que voce recomenda","qual conta parcelar","qual o plano de acao","melhorias","sugestoes","como resolver"],
    advance:["quanto posso pagar antecipado","quanto posso antecipar","quanto posso gastar","qual a margem para antecipacao","quanto posso pagar a mais","dinheiro livre","quanto posso desembolsar hoje","posso assumir compromissos"],
    pressure:["qual o maior pagamento","que dia pago mais","quanto tenho a pagar","maiores saidas","vencimentos mais altos","contas a pagar","maior despesa","quanto vou pagar","qual o dia de maior desembolso","gastos do periodo"],
    suppliers:["quais maiores fornecedores","quem recebe mais","para quem devo mais","maior credor","concentracao por fornecedor","quem pesa mais","quem concentra meus pagamentos","ranking de fornecedores"],
    receipts:["quanto tenho a receber","quem tem mais a receber","contas a receber","recebimentos por cliente","de quem tenho a receber","quem vai me pagar","maior cliente","recebimentos","maior entrada","receitas previstas","quando recebo mais","qual dia recebo","quanto vai entrar","qual a dependencia dos recebimentos","entradas previstas"],
    stress:["e se atrasar","atraso nos recebimentos","se nao receber no prazo","e se os clientes atrasarem","se atrasarem as entradas","simular atraso","teste de estresse","atraso de dias","adiar recebimentos","atrasar dias","cair depois"],
    end:["saldo final","como vou fechar o mes","fechamento","quanto vai sobrar","superavit","resultado","fluxo liquido","qual saldo previsto","qual meu saldo","sobra de caixa","quanto sobra no fim","qual saldo inicial e final"],
    future:["depois do periodo","o que tem fora do meu fluxo","proximo mes","o que ficou para depois","apos o fechamento","quanto ficou de fora","divida futura","quanto ficou para frente","parcelas futuras","quanto foi adiado","vencimentos futuros"],
    compare:["compare com o original","diferenca do cenario","melhorou em relacao a base","impacto das mudancas","versao original","quanto economizei","melhorou ou piorou","comparar cenarios","simulacao versus original","efeito da renegociacao"],
    anomalies:["dias atipicos","movimentos diferentes","anomalias detectadas","algo estranho","fora do padrao","dia incomum","o que chama atencao","outliers","movimentacoes anormais"]
  };
  const clean=q=>q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z]+/g," ").trim();
  function features(q){
    const tokens=clean(q).split(" ").filter(t=>t.length>1&&!/^(de|da|do|das|dos|um|uma|no|se|na|meu|minha|em|ao|as|os|que|pra|por|eu|para|qual|quais|me|com|vou|quanto|como|vai|este|essa|esse|foi)$/.test(t));
    const f=new Map();
    for(const t of tokens){
      f.set(t,2.2);
      const s="^"+t+"$";
      for(let j=0;j<s.length-2;j++)f.set("#"+s.slice(j,j+3),1);
    }
    return f;
  }
  const corpus=Object.entries(training).flatMap(([topic,phrases])=>phrases.map(q=>({topic,x:features(q)})));
  const freq=new Map();
  for(const {x} of corpus)for(const k of x.keys())freq.set(k,1+(freq.get(k)||0));
  function vector(x){
    let norm=0;
    for(const [k,v] of x){
      const w=v*(1+Math.log((1+corpus.length)/(1+(freq.get(k)||0))));
      x.set(k,w);norm+=w*w;
    }
    for(const [k,v] of x)x.set(k,v/Math.sqrt(norm));
    return x;
  }
  for(const {x} of corpus)vector(x);
  function topic(q){
    const x=vector(features(q));
    let highest=.27,best="unknown";
    for(const row of corpus){
      let similarity=0;
      for(const [k,v] of row.x)similarity+=v*(x.get(k)||0);
      if(similarity>highest){highest=similarity;best=row.topic}
    }
    return best;
  }
  return {topic};
})();
