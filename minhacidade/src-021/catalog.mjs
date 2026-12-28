import art from './cards.json'
import thumbs from './thumbs.json'
import {recipes,facilities} from './industry.mjs'
const groups={
 Infraestrutura:['Estação de água',{Energia:['Solar','Eólica','Térmica'],'Água e esgoto':['Poço','Estação de água','Tratamento de esgoto'],Resíduos:['Aterro','Reciclagem','Incinerador']}],
 'Serviços públicos':['Hospital',['Hospital','Polícia','Bombeiros','Banco']],
 Educação:['Escola',['Escola','Biblioteca','Universidade','Centro de pesquisa']],
 'Produção rural':['Pomar',['Lavoura','Pomar','Cafezal','Horta','Algodoal','Pastagem','Pesqueiro']],
 Indústrias:['Fábrica',{Extração:['Silvicultura','Mina','Pedreira','Poço de petróleo'],Processamento:['Serraria','Beneficiadora','Frigorífico','Indústria alimentar','Processadora','Tecelagem','Siderúrgica','Refinaria'],Transformação:['Marcenaria','Torrefação','Embaladora','Confecção','Metalúrgica','Concreteira'],'Zona industrial':['Industrial']}],
 Comércio:['Loja',['Comercial','Empresarial','Vender terreno']],
 Transporte:['Terminal de ônibus',['Terminal de ônibus','Ponto de ônibus','Estacionamento','Armazém','Centro logístico','Pedágio','Free Flow']],
 'Lazer e turismo':['Praça',['Praça','Bosque','Parque']],
 Habitação:['Casa',['Residencial']]
}
const labels={Beneficiadora:'Beneficiadora de café',Processadora:'Processadora de especiarias',Comercial:'Zona comercial',Industrial:'Zona industrial',Empresarial:'Zona empresarial',Residencial:'Zona residencial'}
const alias={'Vender terreno':'Loja',Pedágio:'Estacionamento','Free Flow':'Terminal de ônibus'}
const info={Banco:'Abre uma agência com crédito sujeito à capacidade de pagamento.',Hospital:'Recebe feridos e envia ambulâncias.',Polícia:'Organiza patrulhas e atende ocorrências.',Bombeiros:'Envia equipes para combater incêndios.',Escola:'Amplia a educação básica.',Biblioteca:'Complementa a formação dos moradores.',Universidade:'Expande o ensino superior.', 'Centro de pesquisa':'Converte educação em conhecimento e tecnologia.',Praça:'Cria uma área de convivência.',Parque:'Amplia o lazer e atrai visitantes.',Bosque:'Cria uma área arborizada.',Armazém:'Armazena até 100 unidades e amplia a capacidade de frete.', 'Centro logístico':'Amplia a capacidade de transporte de mercadorias.', 'Terminal de ônibus':'Cria uma linha circular com pontos conectados.', 'Ponto de ônibus':'Inclui uma parada na linha do terminal.', Estacionamento:'Disponibiliza vagas públicas para veículos.',Pedágio:'Cobra por passagem com parada na cabine.', 'Free Flow':'Cobra por passagem sem exigir parada.', 'Vender terreno':'Transfere um lote livre para uma loja privada.',Residencial:'Casas surgem automaticamente. Ocupam 2 × 2 lotes quando há espaço.',Industrial:'As fábricas privadas crescem automaticamente na zona.',Comercial:'Lojas privadas surgem automaticamente na zona.',Empresarial:'Escritórios surgem automaticamente na zona.'}
const count=n=>n+' '+(n===1?'opção':'opções')
const marks=['M4 7h16v12H4zM4 10h16m-6 4h6','M4 20l9-9a6 6 0 017-7l-4 4 1 2 4-1a6 6 0 01-7 5l-8 8z','M16 21v-3a6 6 0 00-12 0v3M6 7a4 4 0 108 0 4 4 0 10-8 0m12-2v6m-3-3h6','M12 2l9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10']
export function catalog({p,s,a,free,costs,services,utilities,zones,unlocks,money,select,openPanel,close,icon,tool}){
 const pic=n=>'<img alt="" src="'+(art[n]||thumbs[zones[n]||alias[n]||n])+'">'
 const lock=n=>!free&&!zones[n]&&s.best<(unlocks[n]||0)
 const price=n=>free?'Livre':n==='Vender terreno'?'+R$ 65':money(costs[n])
 let stack=[]
 function start(label,hint=''){
  p.replaceChildren();p.scrollTop=0
  let head=document.createElement('article');head.className='catHead';p.append(head)
  if(stack.length)button(head,icon('M15 18l-6-6 6-6'),()=>stack.pop()(),'circle','Voltar')
  let text=document.createElement('article');text.innerHTML='<strong>'+label+'</strong>'+(hint?'<small>'+hint+'</small>':'');head.append(text)
  button(head,icon('M6 6l12 12M18 6 6 18'),close,'circle','Fechar')
  let body=document.createElement('article');body.className='catGrid';p.append(body);return body
 }
 function button(parent,html,fn,cls,label){
  let b=document.createElement('button');b.type='button';b.className=cls;b.innerHTML=html;b.onclick=fn
  if(label)b.setAttribute('aria-label',label)
  parent.append(b);return b
 }
 function go(back,fn){let scroll=p.scrollTop;stack.push(()=>{back();p.scrollTop=scroll});fn()}
 function home(){
  let body=start('Construir','Selecione uma categoria')
  for(let [title,[n,items]] of Object.entries(groups)){
   let list=Object.values(items).flat()
   button(body,pic(n)+'<strong>'+title+'</strong><small>'+count(list.length)+'</small>',()=>go(home,()=>category(title)),'catCard',title)
  }
 }
 function category(title){
  let [,items]=groups[title]
  if(Array.isArray(items))return list(title,'',items)
  let body=start(title,Object.keys(items).join(' · '));body.className='catRows'
  for(let [sub,options] of Object.entries(items)){
   button(body,pic(options[0])+'<article><strong>'+sub+'</strong><small>'+count(options.length)+'</small></article><span>'+icon('M9 18l6-6-6-6')+'</span>',()=>go(()=>category(title),()=>list(title,sub,options)),'catRow',sub)
  }
 }
 function list(title,sub,items){
  let body=start(title,sub?'› '+sub:'Selecione uma opção')
  for(let n of items){
   let label=labels[n]||n
   button(body,pic(n)+'<strong>'+label+'</strong><small>'+(lock(n)?unlocks[n]+' hab.':price(n))+'</small>',()=>go(()=>list(title,sub,items),()=>detail(n)),'catCard product'+(tool===n?' picked':'')+(lock(n)?' gated':''),label)
  }
 }
 function detail(n){
  let r=recipes[n],u=utilities[n],v=services[n],zone=zones[n],sale=n==='Vender terreno',toll=['Pedágio','Free Flow'].includes(n)
  let body=start(labels[n]||n,zone?'Zoneamento automático':r?'Empresa municipal':'')
  body.className='catDetails'
  let maintenance=r?r[4]:u?.[1]??v?.cost??({Parque:2,Praça:1,Estacionamento:1,Armazém:1,'Centro logístico':1,Pedágio:2,'Free Flow':1}[n]||0)
  let help=r?(r[0]?'Transforma '+r[0].toLowerCase()+' em '+r[1].toLowerCase()+'.':'Produz '+r[1].toLowerCase()+' conforme o terreno.'):(u?.[4]||info[n])
  let metrics=[[sale?'Receita':zone?'Por lote':'Custo',price(n)],['Custo fixo',free?'Livre':money(maintenance)+'/dia']]
  if(r||facilities[n]||v)metrics.push(['Empregos',r?.[3]??(v?4:2)])
  if(r)metrics.push(['Máximo',r[2]+' un/dia'])
  let req=[]
  if(lock(n))req.push('Requer '+unlocks[n]+' habitantes')
  if(!free&&s.coins<costs[n])req.push('Saldo insuficiente')
  if(toll)req.push('Trecho livre a 5 quadras de outra praça')
  else if(!['Parque','Praça','Bosque'].includes(n))req.push(zone?'Via para funcionar':'Acesso viário')
  if(['Hospital','Polícia','Bombeiros'].includes(n))req.push('2 lotes adjacentes')
  if(r&&!s.ec.loose)req.push(a.u.loss===1?'Energia':'Energia limitada',a.u.wet===1?'Água':'Água limitada')
  if(r?.[0])req.push('Insumo · '+r[0])
  if(r&&!r[0])req.push(n==='Pesqueiro'?'Margem de água':r[6]?'Recurso renovável':'Depósito com reserva')
  body.innerHTML='<article class="vista">'+pic(n)+'</article><p>'+help+'</p><article class="figures">'+metrics.map(([k,x],i)=>'<article>'+icon(marks[i])+'<small>'+k+'</small><strong>'+x+'</strong></article>').join('')+'</article>'+(req.length?'<article class="requires"><strong>Requisitos</strong><p>'+req.join(' • ')+'</p></article>':'')+(r?'<small>Custo fixo sem salários e frete. A produção depende da equipe e dos insumos.</small>':'')
  let b=button(p,icon(pathsBuild())+(lock(n)?'Bloqueado':zone?'Zonear':sale?'Escolher terreno':n==='Banco'?'Escolher cor':'Construir'),()=>{
   close()
   if(n==='Banco')openPanel('Cor do banco')
   else select(n,zone?'Zonas':toll?'Vias':'Construir')
  },'place')
  b.disabled=lock(n)||(!free&&s.coins<costs[n])
 }
 function pathsBuild(){return 'M2 21h20M6 21V5l4-3v19M2 7h20l-12-5M19 7v6m-2 1h4v3h-4z'}
 home()
}
