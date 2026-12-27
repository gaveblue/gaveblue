window.probe=(speed,infra=true)=>{
 let random=Math.random,seed=9;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 mode='zero';worldKey='gb.city.09.zero.test';difficulty='Normal';init(false);rate=0
 Object.assign(s.map,{'-4,1':'Casa','-3,1':'Casa','-2,1':'Casa','-1,1':'Casa','0,1':'Loja','0,-1':'Escritório'})
 s.coins-=600
 if(infra){
  Object.assign(s.map,{'-1,-1':'Solar','-4,-1':'Poço','-5,-1':'Tratamento de esgoto','-5,1':'Reciclagem'})
  s.coins-=2400
 }
 refresh();let min=s.coins,samples=[],t=0
 let now=performance.now()
 while(s.day<=365){
  t=advance(t,.125*speed,cycle);min=Math.min(min,s.coins)
  if(!t&&[30,90,120,180,365].includes(s.day-1))samples.push([s.day-1,s.coins,stats.pop,stats.health])
 }
 Math.random=random
 return {min,samples,valid:valid(s),elapsed:performance.now()-now}
}
window.panels=()=>{
 mode='livre';worldKey='gb.city.09.livre.test';init(true);rate=0;refresh();cycle()
 for(let n of ['Bancos','Rodovias','Empresas','Finanças','Tributos','Metas','Mercado','Gestão','Orçamento','Produção','Vias','Construir','Redes','Zonas'])openPanel(n)
 close();return [valid(s),s.ec.market.loads.length]
}
window.freight=()=>{
 mode='zero';worldKey='gb.city.09.zero.freight';init(false);rate=0
 Object.assign(s.map,{'-4,1':'Prédio','-3,1':'Lavoura','-2,1':'Indústria alimentar','-1,1':'Loja','0,1':'Centro logístico','0,-1':'Pomar','-1,-1':'Solar','-4,-1':'Poço','-5,-1':'Tratamento de esgoto','-5,1':'Reciclagem','0,2':'Lago'})
 s.ages=Array(24).fill(23);refresh()
 s.gates['-5,0']={name:'Free Flow',gross:0,flow:0,concession:false};refresh()
 cycle()
 let seen=0
 for(let i=0;i<540;i++){time+=.05;move(.05);seen=Math.max(seen,cityUnits.filter(a=>a.service==='Carga'&&a.g.visible).length)}
 drawActors();r.render(scene,cam)
 $('#start').style.display='none';$('main').style.display='block';home()
 return {valid:valid(s),seen,loads:s.ec.market.loads.length,exp:s.ec.market.exports,fees:s.ec.fees,food:s.ec.market.eaten,traffic:s.gates['-5,0'],cash:s.coins}
}
window.soak=()=>{
 let seed=112,old=Math.random;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
 mode='progresso';worldKey='gb.city.09.progresso.year';difficulty='Normal';init(false);refresh()
 let initial=stats.pop,min=s.coins
 for(let i=0;i<365;i++){cycle();min=Math.min(min,s.coins);if(!valid(s))throw Error('save day '+i)}
 let village=[initial,stats.pop,s.coins,min,debt(s)]
 mode='zero';init(false);refresh()
 for(let i=0;i<365;i++)cycle()
 let idle=[stats.pop,s.coins]
 mode='livre';init(true);refresh()
 let ms=performance.now()
 for(let i=0;i<30;i++)cycle()
 let answer={village,idle,dense:[Object.keys(s.map).length,(performance.now()-ms)/30,JSON.stringify(s).length,valid(s)]}
 Math.random=old;return answer
}
