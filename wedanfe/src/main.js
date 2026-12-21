import {generateDanfeHtml} from 'browser-danfe-gen'
import {createIcons,CircleHelp,ShieldCheck,FileCode2,Barcode,Upload,Eye,Search,LockKeyhole,X,Printer} from 'lucide'
createIcons({icons:{CircleHelp,ShieldCheck,FileCode2,Barcode,Upload,Eye,Search,LockKeyhole,X,Printer}})
const $=id=>document.getElementById(id), notes=new Map(), frame=document.querySelector('iframe')
const digits=x=>x.replace(/\D/g,''), dv=k=> (11-[...k].reverse().reduce((a,c,i)=>a+(c.charCodeAt(0)-48)*(2+i%8),0)%11)%11%10
const valid=k=>/^\d{6}[A-Z0-9]{12}\d{26}$/.test(k)&&k.slice(20,22)==='55'&&dv(k.slice(0,-1))===+k[43]
function tab(key){if(!key){$('pass').value='';$('pfx').value=''}sync();$('error').textContent='';$('upload').hidden=key;$('lookup').hidden=!key;$('xml').classList.toggle('active',!key);$('key').classList.toggle('active',key);if(key)$('access').focus()}
$('xml').onclick=()=>tab(false);$('key').onclick=()=>tab(true)
function open(id,title){for(const i of ['info','preview'])$(i).hidden=i!==id;$('title').textContent=title;$('modal').classList.toggle('wide',id==='preview');$('modal').showModal()}
$('close').onclick=()=>$('modal').close()
$('modal').onclose=()=>{$('pass').value='';$('pfx').value='';frame.srcdoc=''}
$('help').onclick=()=>open('info','Como usar')
$('cert').onclick=()=>{tab(true);$('a1panel').open=true}
function parse(xml){
if(/<!DOCTYPE|<!ENTITY/i.test(xml))throw Error('XML com declaração não permitida.')
const d=new DOMParser().parseFromString(xml,'application/xml'),t=q=>d.querySelector(q)?.textContent.trim(), k=d.querySelector('infNFe')?.getAttribute('Id')?.slice(3)||''
if(d.querySelector('parsererror')||d.documentElement.localName!=='nfeProc'||d.querySelectorAll('infNFe').length!==1||t('ide mod')!=='55')throw Error('Selecione o XML processado da NF-e modelo 55 (nfeProc).')
if(!valid(k)||t('infProt chNFe')!==k||!['100','150'].includes(t('infProt cStat'))||!t('infProt nProt')||t('ide tpAmb')!==t('infProt tpAmb')||!['1','2'].includes(t('ide tpAmb')))throw Error('Chave ou protocolo de autorização inconsistente.')
if(!t('emit xNome')||!t('det prod xProd')||!t('ICMSTot vNF')||Number(t('ide nNF'))!==Number(k.slice(25,34)))throw Error('Dados incompletos ou número divergente.')
const h=generateDanfeHtml(xml)
return {k,h,name:'NF-e '+t('ide nNF')+' • '+t('emit xNome'),total:Number(t('ICMSTot vNF')).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}
}
function preview(arr){
const html=arr[0].h.replace(/<body[^>]*>[\s\S]*<\/body>/i,()=>'<body>'+arr.map(n=>n.h.match(/<body[^>]*>([\s\S]*)<\/body>/i)[1]).join('')+'</body>').replace(/<head>/i,`<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><style>@media screen{html body{padding:0;background:#dfe6f2}}</style>`)
open('preview',arr.length>1?'Impressão em lote':'Prévia da DANFE')
$('print').disabled=true
frame.onload=()=>{const count=frame.contentDocument?.querySelectorAll('.page').length;if(!count)return;frame.style.height=(count*1145+50)+'px';$('meta').textContent=arr.length+' NF-e • '+count+' pág. • A4';$('print').disabled=false;size()}
frame.srcdoc=html
}
function size(){if(!$('preview').hidden) frame.style.zoom=Math.min(1,$('paper').clientWidth/800)}
window.onresize=size
$('print').onclick=()=>frame.contentWindow.print()
function button(label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;return b}
function list(){sync();const l=$('list');l.hidden=!notes.size;l.replaceChildren();if(notes.size>1){let b=button('Imprimir todas ('+notes.size+')',()=>preview([...notes.values()]));b.className='primary';l.append(b)}
for(const n of notes.values()){let row=document.createElement('div'),span=document.createElement('span');row.className='item';span.textContent=n.name+' • '+n.total;row.append(span,button('Abrir',()=>preview([n])),button('Remover',()=>{notes.delete(n.k);list()}));l.append(row)}}
async function read(files){let ok=[],errors=[]
for(const f of files)try{if(f.size>8e6)throw Error('Limite de 8 MB por XML.');let n=parse(await f.text());if(notes.has(n.k)){errors.push(f.name+' já foi importado.');continue}notes.set(n.k,n);ok.push(n)}catch(e){errors.push(f.name+' — '+e.message)}
list();$('error').textContent=errors.join(' ');if(ok.length&&!errors.length)preview(ok);else if(notes.size)$('list').scrollIntoView()}
$('drop').onclick=()=>$('files').click()
$('files').onchange=e=>{read([...e.target.files]);e.target.value=''}
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('over')}
$('drop').ondragleave=()=>$('drop').classList.remove('over')
$('drop').ondrop=e=>{e.preventDefault();$('drop').ondragleave();read(e.dataTransfer.files)}
$('sample').onclick=async()=>{try{preview([parse(await (await fetch('exemplo.xml')).text())])}catch(e){$('error').textContent=e.message}}
const key=()=>$('access').value.toUpperCase().replace(/[\s.-]/g,'')
function sync(){
const known=notes.has(key());$('count').textContent=key().length+' / 44'
$('search').hidden=!known;$('a1').hidden=known
 }
$('access').oninput=()=>{sync();$('error').textContent='';$('status').textContent=''}
$('search').onclick=()=>{if(notes.has(key()))preview([notes.get(key())])}
$('native').onclick=()=>{
 const k=key();if(!valid(k)){fail('Confira a chave de acesso.');return}
 const url=new URL('https://www.nfe.fazenda.gov.br/portal/consultaRecaptcha.aspx')
 url.searchParams.set('nfe',k);url.searchParams.set('tipoConsulta','resumo');url.searchParams.set('tipoConteudo','7PhJ+gAVw2g=')
 window.open(url.href,'_blank','noopener,noreferrer')
}
let worker,timer,idle,ready=false,busy=false,pendingKey=''
function controls(){
 $('locked').hidden=ready;$('unlocked').hidden=!ready;$('send').hidden=!ready
 for(const id of ['access','pfx','pass','unlock','send','native'])$(id).disabled=busy
}
function resetIdle(){clearTimeout(idle);if(ready)idle=setTimeout(()=>{stop();$('status').textContent='Certificado bloqueado por inatividade.'},900000)}
function stop(){clearTimeout(timer);clearTimeout(idle);worker?.terminate();worker=null;ready=false;busy=false;$('pass').value='';$('pfx').value='';controls()}
function done(){clearTimeout(timer);busy=false;controls();resetIdle()}
function fail(message){$('status').className='problem';$('status').textContent=message}
$('lock').onclick=()=>{stop();$('status').textContent='Certificado bloqueado.'}
window.addEventListener('pagehide',stop)
function start(){clearTimeout(idle);busy=true;controls();$('status').className='';timer=setTimeout(()=>{stop();fail('Tempo esgotado. Desbloqueie o certificado novamente.')},55000)}
function init(){
 const w=worker=new Worker('a1-v3.js')
 w.onerror=()=>{stop();fail('Não foi possível iniciar o módulo seguro.')}
 w.onmessage=async({data})=>{
 if(worker!==w)return
 if(data.text){$('status').textContent=data.text;return}
 if(data.fatal){stop();fail(data.error);return}
 if('unlocked' in data){ready=data.unlocked;done();if(data.error){stop();fail(data.error);return}
 $('holder').textContent='Certificado desbloqueado • '+data.name;$('pfx').value='';$('status').textContent='Certificado pronto. Informe a chave e consulte.';return}
 if(data.error){done();fail(data.error);return}
 try{const n=await unpack(data.body);if(w!==worker)return;if(n.k!==pendingKey)throw Error('A chave do XML diverge da consulta.');notes.set(n.k,n);done();$('status').textContent='';list();preview([n])}catch(e){done();fail(e.message)}
 }
 return w
}
$('unlock').onclick=async()=>{
 if(busy)return
 const file=$('pfx').files[0];if(!file||file.size>500000)return fail('Selecione um A1 de até 500 KB.')
 const w=worker||init();start()
 try{const bytes=new Uint8Array(await file.arrayBuffer());if(w!==worker)return;w.postMessage({type:'unlock',data:bytes,pass:$('pass').value},[bytes.buffer]);$('pass').value=''}catch{stop();fail('Não foi possível ler o certificado.')}
}
async function unpack(body){
 const xml=new DOMParser().parseFromString(body,'application/xml')
 const tag=name=>xml.getElementsByTagNameNS('*',name)[0]?.textContent.trim()
 const docs=Array.from(xml.getElementsByTagNameNS('*','docZip'))
 const item=docs.find(el=>/^procNFe_v/i.test(el.getAttribute('schema')))
 if(!item||tag('cStat')!=='138')throw Error(docs.length?'A Sefaz retornou um resumo ou evento. Peça o XML autorizado ao emitente.':'Sefaz '+(tag('cStat')||'')+' — '+(tag('xMotivo')||'Nenhuma nota disponível.'))
 const bytes=Uint8Array.from(atob(item.textContent.trim()),c=>c.charCodeAt(0))
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
 const parts=[];let total=0
 while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>8000000){await reader.cancel();throw Error('XML maior que 8 MB.')}parts.push(value)}
 return parse(await new Blob(parts).text())
}
$('lookup').onsubmit=e=>{
 e.preventDefault()
 if(busy)return
 const k=key()
 if(notes.has(k))return preview([notes.get(k)])
 if(!valid(k))return fail('Confira a chave de acesso.')
 if(!ready){$('native').click();return}
 pendingKey=k;start();worker.postMessage({type:'query',key:k})
}
