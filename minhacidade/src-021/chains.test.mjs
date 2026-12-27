import assert from 'node:assert/strict'
import {marketDay,sync} from './industry.mjs'
import {migrate} from './finance.mjs'
let s={map:{'0,0':'Lavoura','1,0':'Silvicultura','2,0':'Serraria','3,0':'Marcenaria','4,0':'Indústria alimentar','5,0':'Loja','6,0':'Centro logístico','7,0':'Loja','8,0':'Pomar','9,0':'Lavoura'},banks:{},tax:10,coins:5000,day:1}
migrate(s);sync(s)
const a={adult:45,pop:60,employed:20,u:{loss:1,wet:1,temporary:1}}
let old={},exports=0
for(;s.day<=60;s.day++){
 let m=marketDay(s,a,()=>['0,0','1,0'])
 for(let g in m.prices)assert.equal((old[g]||0)+(m.produced[g]||0)+(m.bought[g]||0)-(m.sent[g]||0)-(m.used[g]||0)-(m.eaten[g]||0),m.stock[g]||0,g)
 if(s.day===1)assert(m.eaten.Móveis&&m.eaten.Alimentos)
 exports+=m.exports;old=m.stock
}
assert(exports>0)
console.log('60 dias, balanço físico OK',exports)
