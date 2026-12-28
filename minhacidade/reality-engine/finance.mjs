import {rules,phase,policy as P,sum} from './balance.mjs'
const {round,ceil,min,max,floor}=Math
export const setting=s=>rules[s.ec.mode]
export const debt=s=>s.debt+sum(Object.fromEntries(Object.entries(s.banks).map(([k,b])=>[k,b.loan])))
const balance=(s,k)=>k==='central'?s.debt:s.banks[k]?.loan||0
function setBalance(s,k,v){if(k==='central')s.debt=v;else s.banks[k].loan=v}
export function migrate(s,mode='Normal'){
 if(!s.ec){
  s.ec={schema:1,mode,tax:[s.tax,s.tax,s.tax],loans:{},budget:{},claimed:[],records:[],fees:{},start:s.coins,crisis:0,aidDay:-999,leave:{},contract:null,tariff:[2,3,5],trade:true,import:false,reset:0,loose:mode==='Criativo'}
  for(let k of ['central',...Object.keys(s.banks)])if(balance(s,k))s.ec.loans[k]={due:s.day+30,months:24,rate:setting(s).rate,last:s.day-120}
 }
 s.fares??=0;s.off??={};s.firms??={};s.gates??={};s.sold??={};s.reserves??={}
}
export function installment(v,l){let principal=ceil(v/l.months),interest=round(v*l.rate/100);return {principal,interest,total:principal+interest}}
export function schedule(s,horizon=90){
 let rows=[]
 for(let [k,l] of Object.entries(s.ec.loans)){
  let v=balance(s,k)
  for(let i=0;v>0&&i<l.months&&l.due+30*i<=s.day+horizon;i++){
   let p=installment(v,{...l,months:l.months-i})
   rows.push({k,day:l.due+i*30,...p});v-=p.principal
  }
 }
 return rows.sort((a,b)=>a.day-b.day)
}
export function capacity(s,a){
 let e=s.ec,history=e.records.slice(-30)
 let cash=min(a.core,history.length?history.reduce((n,v)=>n+v.core,0)/history.length:a.core)
 let budget=max(0,floor(cash*30*P.maxService))
 let committed=Object.entries(e.loans).reduce((n,[k,l])=>n+installment(balance(s,k),l).total,0)
 let limit=s.coins<0||s.day<e.crisis?0:max(0,100*floor((budget-committed)/(100/P.term+setting(s).rate)))
 while(limit>0&&installment(limit,{months:P.term,rate:setting(s).rate}).total>budget-committed)limit-=100
 return {budget,committed,limit}
}
export function borrow(s,a,k,n){
 if(s.ec.mode==='Criativo'||!Number.isSafeInteger(n)||n<=0||n>min(capacity(s,a).limit,k==='central'?2000:10000)||balance(s,k)||k!=='central'&&!s.banks[k])return false
 s.ec.receipts??={};s.ec.receipts.Crédito=(s.ec.receipts.Crédito||0)+n; s.ec.loans[k]={due:s.day+P.defer,months:P.term,rate:setting(s).rate,last:s.day-90}
 s.coins+=n;setBalance(s,k,n);return true
}
export function restructure(s,k,refinance=false){
 let l=s.ec.loans[k]
 if(!l||l.last+90>s.day||l.months>=36)return false
 l.months=min(36,l.months+(refinance?12:6));l.last=s.day
 if(refinance){l.due=max(l.due,s.day+30);l.rate=setting(s).rate+.25}
 return true
}
export function prepay(s,k,n){
 if(!Number.isSafeInteger(n)||n<=0||n>s.coins||n>balance(s,k))return false
 s.ec.receipts??={};s.ec.receipts.Quitação=(s.ec.receipts.Quitação||0)-n;s.coins-=n;setBalance(s,k,balance(s,k)-n);if(!balance(s,k))delete s.ec.loans[k];return true
}
export function recovery(s,a){
 let e=s.ec
 if(e.mode==='Criativo'||s.day-e.aidDay<180||s.coins>=0)return 0
 let grant=ceil((-s.coins+min(800,15*a.expenses))*setting(s).aid)
 grant=max(grant,-s.coins+100)
 e.aidDay=s.day;e.crisis=s.day+60;e.aid=grant;e.receipts??={};e.receipts.Auxílio=grant;s.coins+=grant
 for(let l of Object.values(e.loans))l.due+=60
 return grant
}
export function due(s){
 let cost={Juros:0,Amortização:0}
 for(let [k,l] of Object.entries(s.ec.loans))if(l.due<=s.day){
  let v=balance(s,k),p=installment(v,l)
  cost.Juros+=p.interest;cost.Amortização+=p.principal
  setBalance(s,k,v-p.principal);l.due+=30;l.months--
  if(v===p.principal)delete s.ec.loans[k]
 }
 return cost
}
export function factor(s,dept,day=s.day){return min(s.ec.budget[dept]??1,s.ec.crisis>day?.8:1)}
export function fiscal(s,a,day=s.day,tax=s.ec.tax){
 const d=setting(s),f=phase(day),p=a.pop,u=a.u
 let coverage=.5+.5*min(u.loss,u.wet)
 let base=p*P.wage*d.tax*coverage*(1+(a.tech||0)*.03)
 let revenue={IPTU:round(min(p,a.cap)*P.property*d.tax),Residencial:round(base*tax[0]/100),Repasses:min(p,P.baseSupport+ceil(Math.sqrt(p)*.8)),Fundação:p?ceil(P.grants*f):0,Tarifas:floor(p*.18*min(u.wet,u.loss)),Turismo:floor(min(a.parks,floor(p/12))*2*factor(s,'Lazer'))}
 let expenses={},items=[]
 for(let [k,n,dept,price] of a.services){
  let cost=s.off[k]?0:price*d.upkeep*factor(s,dept,day)
  expenses[dept]=(expenses[dept]||0)+cost
  items.push([k,n,dept,cost])
 }
 for(let k in expenses)expenses[k]=round(expenses[k])
 revenue.Subsídio=round(sum(expenses)*f*.72)
 let income=sum(revenue),bill=sum(expenses)
 return {revenue,charges:expenses,items,income,expenses:bill,net:income-bill,core:income-bill-revenue.Subsídio-revenue.Fundação}
}
export function population(s,a,random=Math.random){
 let e=s.ec,p=s.ages.length,d=setting(s)
 if(s.day%P.ageYear===0){
  s.ages=s.ages.map(y=>y+1).filter(y=>y<70+a.cover.Hospital*.05-max(0,80-a.life)*.2+random()*25)
  s.deaths+=p-s.ages.length
 }
 if(s.day%30===0){
  let babies=min(max(0,a.cap-s.ages.length),floor(s.ages.filter(y=>y>=20&&y<=42).length*P.birthRate+random()))
  s.ages.push(...Array(babies).fill(0));s.births+=babies
 }
 let reason=p>a.cap?'Moradia':e.tax[0]>23?'Tributos':a.health<30?'Serviços':null
 if(reason)e.criticalSince??=s.day;else delete e.criticalSince
 if(reason&&s.ages.length&&s.day%4===0&&s.day>(e.criticalSince??s.day)+6){s.ages.shift();s.left++;e.leave[reason]=(e.leave[reason]||0)+1}
 if(reason||a.cap<=s.ages.length)return
 let work=min(1,(a.jobs+2)/max(1,a.adult)),comfort=max(.05,(a.health-25)/55)
 let speed=d.migration*(1+phase(s.day)+Math.sqrt(p)/6)*work*comfort*min(a.u.loss,a.u.wet)*max(.12,1-(e.tax[0]-10)*.07)*max(.45,1-(e.tariff[0]-2)*Object.keys(s.gates).length*.018)
 if(a.life<40&&!e.loose)return
 let count=min(a.cap-s.ages.length,floor(speed+random()),24)
 for(let j=0;j<count;j++)s.ages.push(18+floor(random()*27))
 s.incoming+=count
}
export function settle(s,a,market,damage=0){
 let e=s.ec
 if(e.last===s.day)return
 let revenue={...a.revenue,...e.fees,Ônibus:s.fares,...market.income},expenses={...a.charges,...market.costs,Sinistros:damage,...due(s)}
 let rewards=0
 for(let [goal,ok,value] of missions(s,a))if(ok&&!e.claimed.includes(goal)){e.claimed.push(goal);rewards+=value}
 revenue.Missões=rewards
 let net=sum(revenue)-sum(expenses)
 if(e.mode!=='Criativo')s.coins+=net
 let other=s.coins-e.start-(e.mode==='Criativo'?0:net)
 let rec={day:s.day,variable:net-a.net-revenue.Missões+expenses.Juros+expenses.Amortização,revenue,expenses,net,other,core:a.core+market.stable,cash:s.coins,receipts:e.receipts||{},aid:e.aid||0,gdp:market.gdp,trade:market.exports-market.imports}
 e.records.push(rec);if(e.records.length>90)e.records.shift()
 s.log.push(net);if(s.log.length>30)s.log.shift()
 e.start=s.coins;e.last=s.day;e.fees={};e.aid=0;e.receipts={};s.fares=0;s.ridesToday=0
}
export function missions(s,a){return [['Primeiros 5 moradores',a.pop>=5,100],['10 vagas de trabalho',a.jobs>=10,150],['Vila com água e luz',a.pop>=30&&a.u.wet===1&&a.u.loss===1,250],['Primeira exportação',s.ec.market?.exports>0,120],['120 moradores',a.pop>=120,320]]}
export function forecast(s,a,n){
 let extras=s.ec.records.slice(-30),avg=extras.reduce((t,r)=>t+(r.variable||0),0)/max(1,extras.length)

 let v=s.coins-schedule(s,n-1).reduce((t,r)=>t+r.total,0)
 for(let i=0;i<n;i++)v+=fiscal(s,a,s.day+i).net+avg
 return round(v)
}
