import {sum} from './balance.mjs'
const {max,min,floor,ceil,round}=Math
// insumo, produto, capacidade, vagas, custo fixo, preço regional, regeneração
export const recipes={
 Silvicultura:[null,'Madeira',5,3,2,5,2],
 Lavoura:[null,'Grãos',6,3,2,4,4],
 Pomar:[null,'Frutas',4,2,2,6,3],
 Serraria:['Madeira','Tábuas',4,3,3,11],
 Marcenaria:['Tábuas','Móveis',3,4,4,23],
 'Indústria alimentar':['Grãos','Alimentos',5,3,3,10],
}
Object.assign(recipes,{
 Cafezal:[null,'Café',5,3,2,7,3],Beneficiadora:['Café','Café verde',4,3,3,12],Torrefação:['Café verde','Café torrado',4,3,4,19],
 Horta:[null,'Especiarias',4,2,2,8,2],Processadora:['Especiarias','Temperos',4,3,3,13],Embaladora:['Temperos','Condimentos',3,3,3,21],
 Algodoal:[null,'Algodão',5,3,2,6,3],Tecelagem:['Algodão','Tecido',4,3,3,12],Confecção:['Tecido','Roupas',4,3,4,20],
 Pastagem:[null,'Gado',3,3,3,10,2],Frigorífico:['Gado','Carnes',3,4,4,18],
 Pesqueiro:[null,'Peixe',5,2,2,6,3],Mina:[null,'Minério',5,5,5,9,0],Siderúrgica:['Minério','Aço',4,5,6,17],Metalúrgica:['Aço','Ferramentas',4,4,4,26],
 Pedreira:[null,'Areia e pedra',6,3,2,5,0],Concreteira:['Areia e pedra','Concreto',5,3,3,11],
 'Poço de petróleo':[null,'Petróleo',4,5,6,12,0],Refinaria:['Petróleo','Combustível',4,5,7,23]
})
export const facilities={Armazém:550,'Centro logístico':850}
export const prices=Object.fromEntries(Object.values(recipes).map(([,out,,,,p])=>[out,p]))
const raw=Object.keys(recipes).filter(n=>!recipes[n][0])
const terminal=Object.keys(prices).filter(n=>!Object.values(recipes).some(([i])=>i===n))
export function geography(s,k,n){
 let [x,z]=k.split(',').map(Number),d=max(Math.abs(x),Math.abs(z)),seed=Math.abs(x*17+z*31+x*z*7)
 let shore=d===20||[[1,0],[0,1],[-1,0],[0,-1]].some(([a,b])=>['Lago','Rio'].includes(s.map[[x+a,z+b]]))
 if(n==='Pesqueiro')return shore?1:0
 if(n==='Pedreira')return d>=4||shore?1:0
 if(n==='Mina'||n==='Poço de petróleo')return d>=5&&seed%4===(n==='Mina'?0:2)?1:0
 if(!raw.includes(n))return 1
 return shore||seed%3===raw.indexOf(n)%3?1:.62
}
export function sync(s){
 for(let k in s.firms)if(s.firms[k].type!==s.map[k])delete s.firms[k]
 for(let [k,n] of Object.entries(s.map)){
  if(n==='Loja'||n==='Escritório'||n==='Fábrica'||recipes[n]||facilities[n]){
   let pub=!!recipes[n]||!!facilities[n]
   s.firms[k]??={type:n,pub,recipe:n==='Fábrica'?'Indústria alimentar':recipes[n]?n:'',cash:pub?0:600,stock:{},sales:0,cost:0,staff:0}
  }
 }
}
export function rate(s,g){
 let p=prices[g],last=s.ec.market?.sold?.[g]||0,unsold=s.ec.market?.stock?.[g]||0
 return max(1,round(p*(1+.12*Math.sin(s.day/11+p)+min(.18,last*.012)-min(.25,unsold*.006))))
}
export const slots=f=>recipes[f.recipe]?.[3]??(f.type==='Loja'?3:f.type==='Escritório'?6:2)
export function marketDay(s,a,path){
 const e=s.ec
 if(e.market?.day===s.day)return e.market
 const m={day:s.day,income:{ISS:0,Comercial:0,Industrial:0,Concessões:0,'Vendas municipais':0,Energia:0,Água:0},costs:{Empresas:0},sold:{},stock:{},produced:{},used:{},eaten:{},sent:{},bought:{},exports:0,imports:0,gdp:0,stable:0,loads:[],prices:{},industrial:0,staff:0,freight:0}
 for(let g in prices)m.prices[g]=rate(s,g)
 const list=Object.entries(s.firms),cash=f=>f.pub?s.coins+m.income['Vendas municipais']-m.costs.Empresas:f.cash
 let staff=a.adult,shops=[],hubs=[],plants=[],processors=[]
 const pay=(f,v)=>{f.cost+=v;if(f.pub)m.costs.Empresas+=v;else f.cash-=v}
 const earn=(f,v)=>{f.sales+=v;if(f.pub)m.income['Vendas municipais']+=v;else f.cash+=v}
 const add=(o,k,q)=>o[k]=(o[k]||0)+q
 for(let [k,f] of list){
  f.sales=f.cost=f.staff=f.output=f.tax=0;f.status='Suspensa'
  if(s.off[k])continue
  let r=recipes[f.recipe],capacity=slots(f)
  let fixed=r?.[4]??1
  if(!path(k,null)){f.status='Sem acesso regional';continue}
  if(!e.loose&&cash(f)<fixed+1){f.status='Sem capital';continue}
  f.staff=e.loose?capacity:min(staff,capacity,max(0,cash(f)-fixed),ceil(capacity*min(1,1.22-e.tax[f.type==='Fábrica'?2:1]*.014)))
  staff-=f.staff;m.staff+=f.staff
  pay(f,fixed+f.staff)
  if(!f.staff){f.status='Sem equipe';continue}
  let ratio=e.loose?1:min(a.u.loss,a.u.wet)
  if(!ratio){f.status='Sem água ou energia';continue}
  f.speed=ratio*f.staff/capacity;f.status='Ativa'
  if(f.type==='Loja')shops.push([k,f])
  else if(facilities[f.type])hubs.push([k,f])
  else if(r)(r[0]?processors:plants).push([k,f])
  else if(f.type==='Escritório'){let v=round(f.speed*min(a.pop,18)*(1+.06*(a.tech||0)));earn(f,v);m.gdp+=v}
 }
 let limit=12+hubs.reduce((v,[,f])=>v+(f.type==='Armazém'?5:24),0)
 limit=floor(limit*(s.ec.budget.Vias??1))
 function haul(from,to,g,q,unit){
  if(q<1||limit<=0)return 0
  let source=s.firms[from],buyer=s.firms[to],road=path(from,to)
  if(!road)return 0
  let freight=1+floor(road.length/12)
  q=min(q,limit,source?source.stock[g]||0:Infinity,buyer?max(0,(facilities[buyer.type]?100:24)-sum(buyer.stock)):Infinity)
  if(buyer&&!e.loose&&!(buyer.pub&&source?.pub))q=min(q,floor((cash(buyer)-freight)/unit))
  if(!q||q<0||!buyer&&q*unit<=freight)return 0
  let value=q*unit
  let internal=source?.pub&&buyer?.pub; if(source){source.stock[g]-=q;if(!internal)earn(source,value)}
  else {m.imports+=value;add(m.bought,g,q)}
  if(buyer){pay(buyer,(internal?0:value)+freight);add(buyer.stock,g,q)}
  else {m.exports+=value;add(m.sent,g,q);pay(source,freight)}
  m.freight+=freight;limit-=q
  m.loads.push({from,to,g,q,road})
  return q
 }
 function make([k,f]){
  let [input,g,cap,,,price,regen]=recipes[f.recipe]
  let yieldRate=geography(s,k,f.recipe),key=k+'|'+g
  let reserve=Infinity
  if(!input){
   reserve=s.reserves[key]??(regen?36:160)
   if(regen)reserve=min(36,reserve+regen)
   s.reserves[key]=reserve
  }
  let q=min(floor(cap*f.speed*yieldRate),24-sum(f.stock),input?f.stock[input]||0:reserve)
  if(q<=0){f.status=!yieldRate?'Terreno inadequado':reserve===0?'Esgotada':sum(f.stock)>=24?'Estoque cheio':input&&!f.stock[input]?'Falta '+input:'Baixa capacidade';return}
  if(input){f.stock[input]-=q;add(m.used,input,q);m.industrial+=q}
  else s.reserves[key]-=q
  f.output=q;add(f.stock,g,q);add(m.produced,g,q)
  m.gdp+=q*max(0,price-(prices[input]||0))
 }
 for(let t of plants)make(t)
 let sources=[...hubs,...plants,...processors]
 function supply(k,f,g,q){
  let need=max(0,q-(f.stock[g]||0))
  for(let [id,b] of sources){
   if(!need||limit<=0)break
   if(id!==k&&b.stock[g])need-=haul(id,k,g,need,m.prices[g])
  }
  if(need&&e.import)haul(null,k,g,need,ceil(m.prices[g]*1.2))
 }
 for(let step=0;step<2;step++)for(let t of processors){
  let [k,f]=t,[input,,cap]=recipes[f.recipe]
  if(Number(Object.values(recipes).some(([i,o])=>i&&o===input))!==step)continue
  supply(k,f,input,cap);make(t)
 }
 let available=new Set(sources.flatMap(([,b])=>Object.keys(b.stock).filter(g=>b.stock[g])))
 let retail=[...terminal].sort((x,y)=>Number(!available.has(x))-Number(!available.has(y)))
 let demand=ceil(a.pop/5)
 for(let [k,f] of shops){
  let volume=min(demand,ceil(6*f.speed))
  for(let g of retail){
   if(!volume)break
   if(!available.has(g)&&!f.stock[g]&&!e.import)continue
   supply(k,f,g,volume)
   let q=min(volume,f.stock[g]||0)
   if(!q)continue
   f.stock[g]-=q;add(m.eaten,g,q);add(m.sold,g,q)
   let margin=ceil(m.prices[g]*.45)+2
   earn(f,(m.prices[g]+margin)*q);m.gdp+=margin*q;volume-=q;demand-=q
  }
  // Serviços de varejo locais sem movimentação de mercadorias.
  let fee=min(demand,f.staff)*4;earn(f,fee);m.gdp+=fee;demand-=fee/4
 }
 if(e.contract&&s.day>e.contract.end)e.contract=null
 let quota=e.contract?3:0
 for(let [k,f] of sources)for(let g of Object.keys(f.stock)){
  if(!f.stock[g]||f.type==='Loja')continue
  if(quota&&e.contract.g===g){let q=haul(k,null,g,min(quota,f.stock[g]),e.contract.price);quota-=q;e.contract.filled+=q}
  if(e.trade&&f.stock[g])haul(k,null,g,f.stock[g],m.prices[g])
  else if(!facilities[f.type])for(let [h] of hubs)if(f.stock[g])haul(k,h,g,f.stock[g],m.prices[g])
 }
 for(let [,f] of list){
  for(let [g,q] of Object.entries(f.stock))add(m.stock,g,q)
  if(f.pub)continue
  let category=f.type==='Fábrica'?2:1,bonus=category===2?'Industrial':'Comercial'
  let iss=f.type==="Escritório"?round(f.sales*.05):0,profit=max(0,f.sales-f.cost-iss),tax=round(profit*e.tax[category]/100),fee=f.sales>20?1:0
  m.income.ISS+=iss;f.tax=tax+fee+iss;f.cash-=f.tax;m.income[bonus]+=tax;m.income.Concessões+=fee
 }
 let u=a.u
 if(!u.temporary&&a.pop>0&&path('grid',null)){
  m.income.Energia=min(20,floor(max(0,u.power-max(10,u.need))*.07))
  m.income.Água=min(15,floor(max(0,u.water-max(10,a.pop))*.06))
 }
 m.stable=sum(m.income)-sum(m.costs)
 m.gdp+=a.employed*5
 let basket=sum(m.prices)
 m.inflation=100*(basket/(e.market?sum(e.market.prices):basket)-1)
 e.market=m;return m
}
