/* Zero City — standalone city simulation, version 1.0.0 */
(function(root){'use strict';
const W=26,H=22,ENTRY=11*W,VERSION=2,START=35000,START_GEMS=25,BUILD_MS=5000,MAX_LEVEL=3;
const types={
 road:{name:'Rua',cost:100,upkeep:2,group:'Ruas',color:'#65717a',icon:'═',desc:'Conecta imóveis à entrada da cidade.'},
 house:{name:'Casa',cost:900,upkeep:0,group:'Zonas',color:'#83bd78',icon:'⌂',housing:10,desc:'Moradia pronta para até 10 moradores.'},
 residential:{name:'Residencial',cost:250,upkeep:0,group:'Zonas',color:'#80c478',icon:'R',housing:12,zone:true,desc:'Construa um prédio residencial; amplie até o nível 3.'},
 commercial:{name:'Comércio',cost:350,upkeep:0,group:'Zonas',color:'#60b1de',icon:'C',jobs:6,zone:true,desc:'Construa lojas e prédios comerciais; 6 vagas por nível.'},
 industrial:{name:'Fábrica',cost:450,upkeep:0,group:'Zonas',color:'#e7b76a',icon:'I',jobs:10,zone:true,desc:'Construa fábricas; 10 vagas por nível e poluição local.'},
 water:{name:'Estação de água',cost:2000,upkeep:90,group:'Infraestrutura',color:'#58bfe4',icon:'≈',capacity:160,desc:'Abastece até 160 unidades de demanda.'},
 power:{name:'Usina de energia',cost:3000,upkeep:120,group:'Infraestrutura',color:'#f4d36a',icon:'ϟ',capacity:200,desc:'Fornece até 200 unidades de energia.'},
 sewage:{name:'Tratamento de esgoto',cost:2200,upkeep:100,group:'Infraestrutura',color:'#77b5ba',icon:'≋',capacity:160,desc:'Trata até 160 unidades de esgoto.'},
 waste:{name:'Coleta e tratamento de lixo',cost:1800,upkeep:80,group:'Infraestrutura',color:'#a2bf78',icon:'♻',capacity:160,desc:'Atende até 160 unidades de resíduos.'},
 police:{name:'Delegacia',cost:2600,upkeep:100,group:'Serviços',color:'#79a8ec',icon:'P',radius:6,desc:'Segurança em um raio de 6 lotes.'},
 fire:{name:'Corpo de bombeiros',cost:2400,upkeep:95,group:'Serviços',color:'#f28e72',icon:'B',radius:6,desc:'Prevenção de incêndios em um raio de 6 lotes.'},
 hospital:{name:'Hospital',cost:3500,upkeep:140,group:'Serviços',color:'#e3e6e8',icon:'+',radius:7,desc:'Saúde em um raio de 7 lotes.'},
 school:{name:'Escola',cost:2100,upkeep:85,group:'Serviços',color:'#b9a3e8',icon:'E',radius:6,desc:'Educação e atratividade em um raio de 6 lotes.'},
 park:{name:'Praça',cost:500,upkeep:20,group:'Serviços',color:'#82bb8a',icon:'♣',radius:4,desc:'Lazer e bem-estar em um raio de 4 lotes.'}
};
const utilities=['water','power','sewage','waste'],services=['police','fire','hospital','school','park'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),coords=i=>[i%W,Math.floor(i/W)],dist=(a,b)=>{let [x,y]=coords(a),[u,v]=coords(b);return Math.abs(x-u)+Math.abs(y-v)};
function neighbors(i){let [x,y]=coords(i);return [x>0?i-1:-1,x<W-1?i+1:-1,y>0?i-W:-1,y<H-1?i+W:-1].filter(x=>x>=0)}
function terrain(i){let [x,y]=coords(i);return x>=23+(y%8<4?0:1)?'water':'land'}
function log(s,msg){s.events.unshift({day:s.day,msg});s.events=s.events.slice(0,80)}
function create(name='Nova Esperança'){let grid=Array(W*H).fill(null);for(let x=0;x<3;x++)grid[ENTRY+x]={type:'road',level:1};let s={schema:VERSION,gems:START_GEMS,name:String(name).trim().slice(0,60)||'Nova Esperança',day:1,cash:START,pop:10,tax:10,grid,events:[],lastMonth:null};log(s,'Dez pioneiros chegaram. Construa moradias e infraestrutura para recebê-los.');return s}
function connected(s){let roads=new Set,queue=[];if(s.grid[ENTRY]?.type==='road'){roads.add(ENTRY);queue.push(ENTRY)}for(let j=0;j<queue.length;j++)for(let n of neighbors(queue[j]))if(!roads.has(n)&&s.grid[n]?.type==='road'){roads.add(n);queue.push(n)}return roads}
function accessible(s,i,roads=connected(s)){return s.grid[i]?.type==='road'?roads.has(i):neighbors(i).some(n=>roads.has(n))}
function placement(s,type,i){if(!Number.isInteger(i)||i<0||i>=W*H)return 'Selecione um lote válido.';if(type==='bulldoze'){if(i===ENTRY)return 'A entrada da cidade é permanente.';return s.grid[i]?'':'Nada para demolir.'}if(!Object.hasOwn(types,type))return 'Construção inválida.';if(terrain(i)==='water')return 'Não é possível construir no rio.';if(s.grid[i])return 'Lote ocupado. Demola antes de construir.';if(s.cash<types[type].cost)return 'Saldo insuficiente.';return ''}
function build(s,type,i,now=Date.now()){let err=placement(s,type,i);if(err)return err;if(type==='bulldoze'){log(s,'Demolido: '+types[s.grid[i].type].name+'.');s.grid[i]=null;return ''}let t=types[type];s.cash-=t.cost;s.grid[i]=type==='road'?{type,level:1}:{type,level:0,readyAt:now+BUILD_MS,targetLevel:1};if(type!=='road')log(s,'Obra iniciada: '+t.name+'.');return ''}
function metrics(s){
 let roads=connected(s),active=[],unconnected=0,upkeep=0,rawJobs=0,housing=0,commercial=0,industrial=0,houses=[],capacity=Object.fromEntries(utilities.map(k=>[k,0]));
 for(let i=0;i<s.grid.length;i++){let b=s.grid[i];if(!b)continue;let t=types[b.type];upkeep+=t.upkeep;if(!accessible(s,i,roads)){unconnected++;continue}active.push(i);if(!b.level)continue;if(t.capacity)capacity[b.type]+=t.capacity;if(t.housing){housing+=t.housing*b.level;houses.push(i)}if(t.jobs){rawJobs+=t.jobs*b.level;if(b.type==='industrial')industrial++;else commercial++}}
 const employedPotential=Math.min(Math.floor(s.pop*.6),rawJobs),demand=Math.max(1,s.pop+rawJobs*2),ratios=Object.fromEntries(utilities.map(k=>[k,Math.min(1,capacity[k]/demand)])),utilityScore=utilities.reduce((a,k)=>a+ratios[k],0)/utilities.length;
 let coverage={};for(let k of services){let sites=active.filter(i=>s.grid[i].type===k&&s.grid[i].level>0);coverage[k]=houses.length?houses.filter(i=>sites.some(j=>dist(i,j)<=types[k].radius)).length/houses.length:0}
 let pollution=houses.length?houses.filter(i=>active.some(j=>s.grid[j].type==='industrial'&&s.grid[j].level&&dist(i,j)<=3)).length/houses.length:0;
 let jobs=Math.floor(rawJobs*Math.min(...Object.values(ratios))),employed=Math.min(Math.floor(s.pop*.6),jobs),unemployment=Math.floor(s.pop*.6)?1-employed/Math.floor(s.pop*.6):0;
 let housed=Math.min(s.pop,housing),satisfaction=clamp(Math.round(20+25*(s.pop?housed/s.pop:1)+30*utilityScore+5*coverage.police+5*coverage.fire+6*coverage.hospital+4*coverage.school+5*coverage.park-12*pollution-10*unemployment-Math.max(0,s.tax-10)*2),0,100);
 let taxRevenue=Math.round((housed*12+employed*20+commercial*15+industrial*25)*s.tax/10),grant=s.day<=360?700:0,income=taxRevenue+grant;
 return {roads,active,unconnected,upkeep,housing,housed,rawJobs,jobs,employed,unemployment,demand,capacity,ratios,utilityScore,coverage,pollution,satisfaction,taxRevenue,grant,income,balance:income-upkeep,commercial,industrial,developed:s.grid.filter(b=>b&&types[b.type].zone&&b.level).length}
}
function setTax(s,n){if(!Number.isInteger(n)||n<5||n>15)return false;s.tax=n;return true}
function tick(s,now=Date.now()){finishDue(s,now);
 s.day++;let p=metrics(s);
 // Private development: a connected vacant zone develops when its forecast load fits all four services.
 for(let i of p.active){let b=s.grid[i],t=types[b.type];if(!t.zone||b.level||b.readyAt)continue;
 let load=s.pop+(p.rawJobs+(t.jobs||0))*2;if(utilities.some(k=>p.capacity[k]<Math.max(1,load)))continue;
 if(b.type==='residential'&&p.housing>=s.pop+12)continue;
 if(b.type==='commercial'&&p.rawJobs>=Math.max(6,Math.floor(s.pop*.6)+6))continue;
 if(b.type==='industrial'&&p.rawJobs>=Math.max(10,Math.floor(s.pop*.6)+10))continue;
 b.readyAt=now+BUILD_MS;b.targetLevel=1;log(s,'Obra iniciada: '+t.name+'.');
 }
 if(s.day%7===0){
 p=metrics(s);let spare=p.housing-s.pop,fullyServed=utilities.every(k=>p.ratios[k]===1),jobSpace=p.jobs-Math.floor(s.pop*.6);
 if(spare>0&&fullyServed&&p.satisfaction>=60&&jobSpace>=0&&(s.pop>0||p.jobs>0)){let arrivals=Math.min(spare,s.pop===0?10:Math.max(1,Math.floor(s.pop*.08)),Math.max(1,Math.floor((jobSpace+1)/.6)),...utilities.map(k=>p.capacity[k]-p.demand));if(arrivals>0){s.pop+=arrivals;log(s,arrivals+' novos moradores chegaram.')}}else if(s.day>30&&s.pop>0&&(p.satisfaction<45||p.housed<s.pop||p.utilityScore<.5)){let leaving=Math.min(s.pop,Math.max(1,Math.ceil(s.pop*.05)));s.pop-=leaving;log(s,leaving+' moradores deixaram a cidade por falta de condições.')}
 }
 if(s.day%30===0){p=metrics(s);s.cash+=p.balance;s.lastMonth={day:s.day,income:p.income,upkeep:p.upkeep,balance:p.balance};log(s,'Fechamento mensal: '+(p.balance>=0?'+':'')+p.balance+' créditos.')}
 return s;
}
function validate(s){if(!s||s.schema!==VERSION||!Number.isSafeInteger(s.gems)||s.gems<0||typeof s.name!=='string'||!s.name.length||s.name.length>60||!Number.isSafeInteger(s.day)||s.day<1||!Number.isSafeInteger(s.cash)||!Number.isSafeInteger(s.pop)||s.pop<0||!Number.isInteger(s.tax)||s.tax<5||s.tax>15||!Array.isArray(s.grid)||s.grid.length!==W*H||s.grid[ENTRY]?.type!=='road'||!Array.isArray(s.events)||s.events.length>80||!s.events.every(e=>e&&Number.isSafeInteger(e.day)&&e.day>=1&&e.day<=s.day&&typeof e.msg==='string'&&e.msg.length<=400))return false;if(s.lastMonth!==null&&(!s.lastMonth||!['day','income','upkeep','balance'].every(k=>Number.isSafeInteger(s.lastMonth[k]))||s.lastMonth.day>s.day||s.lastMonth.income-s.lastMonth.upkeep!==s.lastMonth.balance))return false;return s.grid.every((b,i)=>b===null||b&&Object.hasOwn(types,b.type)&&terrain(i)==='land'&&Number.isInteger(b.level)&&b.level>=0&&b.level<=(types[b.type].zone?MAX_LEVEL:1)&&(b.type==='road'?b.level===1&&!Object.hasOwn(b,'readyAt'):b.readyAt!==undefined?Number.isSafeInteger(b.readyAt)&&b.readyAt>0&&b.targetLevel===b.level+1&&b.targetLevel<=(types[b.type].zone?MAX_LEVEL:1):b.level>0||types[b.type].zone))}

function migrate(s,now=Date.now()){if(!s||s.schema!==1)return s;let next={...s,schema:VERSION,gems:START_GEMS,grid:Array.isArray(s.grid)?s.grid.map(b=>b&&types[b.type]?.zone&&b.level===0?{type:b.type,level:0,readyAt:now+BUILD_MS,targetLevel:1}:b):s.grid};return next}
function finishDue(s,now=Date.now()){let done=0;for(let b of s.grid){if(!b||!b.readyAt||b.readyAt>now)continue;b.level=b.targetLevel;delete b.targetLevel;delete b.readyAt;done++;log(s,types[b.type].name+' concluída · nível '+b.level+'.')}return done}
function accelerate(s,i,now=Date.now()){let b=s.grid[i];if(!b?.readyAt)return 'Não há obra em andamento.';if(b.readyAt<=now){finishDue(s,now);return ''}if(s.gems<1)return 'Diamantes insuficientes.';s.gems--;b.readyAt=now;finishDue(s,now);return ''}
function upgradeCost(b){return Math.round(types[b.type].cost*(b.level+1)*2)}
function upgradeError(s,i){let b=s.grid[i];if(!b||!types[b.type]?.zone||!b.level)return 'Selecione um prédio concluído.';if(b.readyAt)return 'Aguarde a conclusão da obra.';if(b.level>=MAX_LEVEL)return 'Nível máximo atingido.';if(s.pop<(b.level===1?25:60))return 'Requer '+(b.level===1?25:60)+' moradores.';let p=metrics(s),extra=types[b.type].jobs||types[b.type].housing||0;if(!accessible(s,i,p.roads)||utilities.some(k=>p.capacity[k]<p.demand+extra*2))return 'Amplie a infraestrutura e conecte o prédio.';if(s.cash<upgradeCost(b))return 'Saldo insuficiente.';return ''}
function upgrade(s,i,now=Date.now()){let error=upgradeError(s,i);if(error)return error;let b=s.grid[i];s.cash-=upgradeCost(b);b.readyAt=now+BUILD_MS;b.targetLevel=b.level+1;log(s,'Ampliação iniciada: '+types[b.type].name+'.');return ''}
const api={W,H,ENTRY,VERSION,START,START_GEMS,BUILD_MS,MAX_LEVEL,types,utilities,services,terrain,coords,dist,neighbors,create,connected,accessible,placement,build,metrics,tick,setTax,validate,migrate,finishDue,accelerate,upgrade,upgradeCost,upgradeError};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ZeroCity=api;
})(globalThis);