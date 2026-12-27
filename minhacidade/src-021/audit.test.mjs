import assert from 'node:assert/strict'
import {migrate,settle,due,borrow,prepay,restructure,capacity,recovery,installment,debt,schedule,population,fiscal} from './finance.mjs'
import {rules,sum,advance} from './balance.mjs'
import {marketDay,sync,recipes} from './industry.mjs'
import {collect,routed} from './roads.mjs'
function town(mode='Normal'){
 let s={day:1,debt:0,coins:5000,banks:{x:{loan:0}},tax:10,map:{},ages:[],log:[],left:0,incoming:0,births:0,deaths:0}
 migrate(s,mode);return s
}
const a={pop:45,cap:55,employed:22,adult:26,health:80,life:80,jobs:28,parks:1,tech:0,sectors:{},services:[['2,1','Escola','Educação',6]],u:{loss:1,wet:1,temporary:1},cover:{Hospital:0}}
let s=town();Object.assign(a,fiscal(s,a))
assert(borrow(s,a,'central',1500));assert.equal(s.coins,6500)
assert(!borrow(s,a,'central',1500));assert(!borrow(s,a,'x',10000))
assert.equal(schedule(s)[0].day,31)
let total=0,interest=0
for(;s.day<=361;s.day++){
 let v=due(s);total+=v.Amortização;interest+=v.Juros
 if(s.day<31)assert.equal(total,0)
 assert.equal(sum(due(s)),0)
}
assert.equal(total,1500);assert.equal(debt(s),0)
console.log('12 parcelas',total,interest)
assert(borrow(s,a,'x',500));assert(restructure(s,'x'));assert.equal(s.ec.loans.x.months,18);assert(!restructure(s,'x',true))
s.day+=90;assert(restructure(s,'x',true));assert(prepay(s,'x',500));assert.equal(debt(s),0)
let old={...town(),coins:-4700,day:500,banks:{x:{loan:9700}},debt:2000};delete old.ec
migrate(old);assert.equal(debt(old),11700);assert.equal(capacity(old,a).limit,0)
let aid=recovery(old,a);assert(aid>4700);assert.equal(recovery(old,a),0);assert.equal(capacity(old,a).limit,0);assert.equal(schedule(old)[0].day,590)
for(let i=0;i<365;i++){
 let before=old.coins,b=fiscal(old,a);Object.assign(a,b)
 let m=marketDay(old,a,()=>true);settle(old,a,m)
 let r=old.ec.records.at(-1);assert.equal(old.coins,before+sum(r.revenue)-sum(r.expenses))
 let cash=old.coins;settle(old,a,m);assert.equal(cash,old.coins);old.day++
}
assert(old.coins>0);console.log('recuperação',aid,old.coins,debt(old))
const low=town(),high=town();high.ec.tax[0]=27
assert(fiscal(high,a).income>fiscal(low,a).income)
for(let k=0;k<20;k++){population(low,a,()=>.3);population(high,a,()=>.3)}
assert(low.ages.length>high.ages.length)
let road={a:['b','c'],b:['e'],c:['d'],d:['e']}
assert.deepEqual(routed('a','e',n=>road[n],()=>true,k=>k==='b'?8:0),['c','d','e'])
s.gates={b:{flow:0,gross:0},d:{flow:0,gross:0}};let car={}
assert.equal(collect(s,car,'b'),2);assert.equal(collect(s,car,'d'),0);s.day++;assert.equal(collect(s,car,'d'),2)
s.gates.b.concession=true;assert.equal(collect(s,{},'b',2),2)
console.log('tax, route, toll OK')
for(let n of Object.keys(rules)){
 let world=town(n),x=fiscal(world,a);assert(Number.isFinite(x.net))
}
let sim=town();sim.map={'0,0':'Lavoura','1,1':'Indústria alimentar','2,1':'Loja','3,1':'Armazém','4,1':'Fábrica'}
sync(sim);sim.ec.import=true;sim.ec.trade=false
let inv={},sold=0
for(;sim.day<=90;sim.day++){
 let initial=Object.fromEntries(Object.entries(sim.firms).map(([k,f])=>[k,f.cash]))
 let m=marketDay(sim,a,()=>['a','b'])
 assert.equal(m,marketDay(sim,a,()=>[]))
 for(let [k,f] of Object.entries(sim.firms))if(!f.pub)assert.equal(f.cash,initial[k]+f.sales-f.cost-f.tax)
 for(let g of Object.keys(m.prices))assert.equal((inv[g]||0)+(m.produced[g]||0)+(m.bought[g]||0)-(m.sent[g]||0)-(m.used[g]||0)-(m.eaten[g]||0),m.stock[g]||0)
 sold+=m.imports;inv=m.stock
}
assert(sold>0)
for(let change of [{adult:0},{u:{loss:0,wet:1}},{u:{loss:1,wet:0}}]){
 sim.day++;let m=marketDay(sim,{...a,...change},()=>['b']);assert.equal(sum(m.produced),0)
}
sim.day++;assert.equal(sum(marketDay(sim,a,()=>null).produced),0)
let mine=town();mine.map={'8,0':'Mina'};sync(mine)
let qty=0
for(;mine.day<=80;mine.day++)qty+=marketDay(mine,a,()=>['a']).produced.Minério||0
assert.equal(qty,160)
console.log('90 dias de inventário, importações',sold,'reserva extraída',qty)
for(let [n,[input,g]] of Object.entries(recipes)){
 let s=town(),x=n==='Pesqueiro'?20:n==='Poço de petróleo'?6:8,k=x+',0'
 s.map[k]=n;sync(s);s.ec.trade=false
 if(input)s.firms[k].stock[input]=8
 let r=marketDay(s,a,()=>['a'])
 assert(r.produced[g]>0,n)
 if(input)assert.equal(r.used[input],r.produced[g])
}
console.log(Object.keys(recipes).length,'receitas de produção')
let world=town()
world.map={'0,0':'Lavoura'};sync(world);world.ec.contract={g:'Grãos',price:12,end:30,filled:0};world.ec.trade=false
let m=marketDay(world,a,()=>['a']);assert.equal(m.exports,36);assert.equal(m.income['Vendas municipais'],36)
let metrics=[]
for(let speed of [1,2,4]){
 let elapsed=0,world=town(),count=0
 for(let i=0;i<365*8*30/speed;i++)elapsed=advance(elapsed,speed/30,()=>{let stats={...a,...fiscal(world,a)};let m=marketDay(world,stats,()=>true);settle(world,stats,m);world.day++;count++})
 assert.equal(count,365);metrics.push(world.coins)
}
assert.equal(new Set(metrics).size,1)
console.log('365 dias em três velocidades',metrics)
